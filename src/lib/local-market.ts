import "server-only";

import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_CATEGORIES, DEFAULT_TOOLS, roundCommission, type ToolListing } from "./demo-data";
import { normalizeRecoveryAnswer } from "./account-recovery";
import type { RentalRange } from "./catalog-filters";

export type Role = "renter" | "owner" | "delivery" | "admin";
export type Vehicle = ToolListing["vehicleRequirement"];
export type Actor = { id: string; name: string; email: string; role: Role; status: "active" | "pending" | "rejected"; city: string; vehicle: Vehicle | null };
type ListingStatus = "pending" | "approved" | "rejected";
type MarketTool = ToolListing & { status: ListingStatus; pickupDetails: string; deliveryFee: number };
type BookingStatus = "waiting" | "confirmed" | "rejected" | "cancelled" | "completed";
type DeliveryState = "open" | "assigned" | "delivered" | "returned";

export type Booking = {
  id: string; toolName: string; startDate: string; endDate: string; city: string; pickupArea: string; destinationArea: string;
  method: "pickup" | "delivery"; status: BookingStatus; deliveryState: DeliveryState | null; vehicle: Vehicle;
  rental: number; fee: number; courierNet: number;
};
export type AssignedBooking = Booking & { customerName: string | null; phone: string | null; address: string | null; pickupDetails: string | null };

const demoAccounts: { name: string; email: string; role: Role; vehicle?: Vehicle }[] = [
  { name: "زبون تجريبي", email: "customer@mahzam.local", role: "renter" },
  { name: "تاجر تجريبي", email: "merchant@mahzam.local", role: "owner" },
  { name: "موصل تجريبي", email: "driver@mahzam.local", role: "delivery", vehicle: "small-car" },
  { name: "إدارة عدة محزم", email: "admin@mahzam.local", role: "admin" },
  { name: "إدارة عدة محزم ٢", email: "admin2@mahzam.local", role: "admin" },
];
export const SESSION_SECONDS = 7 * 24 * 60 * 60;
let connection: DatabaseSync | undefined;
const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('renter','owner','delivery','admin')),
    status TEXT NOT NULL CHECK (status IN ('active','pending','rejected')), city TEXT NOT NULL, vehicle TEXT
  );
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS login_attempts (email TEXT PRIMARY KEY, count INTEGER NOT NULL, since INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS account_recovery (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, answer_hash TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS recovery_attempts (email TEXT PRIMARY KEY, count INTEGER NOT NULL, since INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS tools (
    id TEXT PRIMARY KEY, owner_id TEXT REFERENCES users(id), status TEXT NOT NULL CHECK (status IN ('pending','approved','rejected')),
    details TEXT NOT NULL, pickup_details TEXT NOT NULL, fee INTEGER NOT NULL CHECK (fee >= 0)
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY, renter_id TEXT NOT NULL REFERENCES users(id), tool_id TEXT NOT NULL REFERENCES tools(id), owner_id TEXT REFERENCES users(id),
    courier_id TEXT REFERENCES users(id), status TEXT NOT NULL CHECK (status IN ('waiting','confirmed','rejected','cancelled','completed')),
    delivery_state TEXT CHECK (delivery_state IN ('open','assigned','delivered','returned')), method TEXT NOT NULL CHECK (method IN ('pickup','delivery')),
    start_date TEXT NOT NULL, end_date TEXT NOT NULL, rental INTEGER NOT NULL, fee INTEGER NOT NULL, courier_net INTEGER NOT NULL,
    city TEXT NOT NULL, pickup_area TEXT NOT NULL, destination_area TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL,
    vehicle TEXT NOT NULL, tool_name TEXT NOT NULL, pickup_details TEXT NOT NULL, created INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS bookings_tool_dates ON bookings(tool_id, start_date, end_date);
  CREATE INDEX IF NOT EXISTS bookings_deliveries ON bookings(city, delivery_state, courier_id);
`;

function passwordHash(password: string, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

function matchesHash(value: string, hash?: string) {
  const [salt, stored] = (hash ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  const check = scryptSync(value, salt, 64);
  return timingSafeEqual(Buffer.from(stored, "hex"), check) && Boolean(hash);
}

function demoSecrets(file: string, emails: string[]) {
  const values = new Map<string, string>();
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const [email, secret] = line.split("\t");
      if (email && secret) values.set(email, secret);
    }
  }
  const missing = emails.filter((email) => !values.has(email));
  for (const email of missing) values.set(email, randomBytes(16).toString("base64url"));
  if (missing.length) writeFileSync(file, [...values].map(([email, secret]) => `${email}\t${secret}`).join("\r\n") + "\r\n", { mode: 0o600 });
  return values;
}

function atomic<T>(database: DatabaseSync, operation: () => T): T {
  database.exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    database.exec("COMMIT");
    return result;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

function db() {
  if (connection) return connection;
  const folder = process.env.EDDAT_MAHZAM_DATA_DIR ?? join(process.cwd(), ".local-data");
  mkdirSync(folder, { recursive: true });
  const database = new DatabaseSync(join(folder, "mahzam.sqlite"));
  database.exec("PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
  database.exec(schema);
  atomic(database, () => {
    const exists = database.prepare("SELECT id FROM users WHERE email = ?");
    const missing = demoAccounts.filter(({ email }) => !exists.get(email));
    if (missing.length) {
      const passwords = demoSecrets(join(folder, "demo-logins.txt"), missing.map(({ email }) => email));
      const insert = database.prepare("INSERT INTO users VALUES (?, ?, ?, ?, ?, 'active', ?, ?)");
      for (const entry of missing) insert.run(randomUUID(), entry.name, entry.email, passwordHash(passwords.get(entry.email)!), entry.role, "بيت لحم", entry.vehicle ?? null);
    }
    const findDemoWithoutRecovery = database.prepare("SELECT id FROM users WHERE email = ? AND role = ? AND NOT EXISTS (SELECT 1 FROM account_recovery WHERE user_id = users.id)");
    const unenrolled = demoAccounts.flatMap(({ email, role }) => {
      const account = findDemoWithoutRecovery.get(email, role);
      return account ? [{ id: String(account.id), email }] : [];
    });
    if (unenrolled.length) {
      const answers = demoSecrets(join(folder, "demo-recovery.txt"), unenrolled.map(({ email }) => email));
      const insert = database.prepare("INSERT INTO account_recovery VALUES (?, ?)");
      for (const { id, email } of unenrolled) insert.run(id, passwordHash(normalizeRecoveryAnswer(answers.get(email)!)));
    }
    const seed = database.prepare("INSERT OR IGNORE INTO tools VALUES (?, NULL, 'approved', ?, ?, ?)");
    for (const tool of DEFAULT_TOOLS) {
      seed.run(tool.id, JSON.stringify(tool), `موقع استلام تجريبي في ${tool.area}`, tool.vehicleRequirement === "large-vehicle" ? 6000 : 3000);
    }
  });
  connection = database;
  return database;
}

const actorFields = "id, name, email, role, status, city, vehicle";
const sessionHash = (token: string) => createHash("sha256").update(token).digest("hex");

export function register(input: { name: string; email: string; password: string; role: Exclude<Role, "admin">; city: string; vehicle: Vehicle | null; recoveryAnswer?: string }) {
  const id = randomUUID();
  const status = input.role === "renter" ? "active" : "pending";
  const database = db();
  const password = passwordHash(input.password);
  const answer = input.recoveryAnswer ? passwordHash(normalizeRecoveryAnswer(input.recoveryAnswer)) : null;
  return atomic(database, () => {
    const result = database.prepare("INSERT OR IGNORE INTO users VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(id, input.name, input.email, password, input.role, status, input.city, input.vehicle);
    if (!result.changes) return null;
    if (answer) database.prepare("INSERT INTO account_recovery VALUES (?, ?)").run(id, answer);
    return id;
  });
}

type AttemptTable = "login_attempts" | "recovery_attempts";
const attemptWindowMs = 15 * 60_000;

function limited(database: DatabaseSync, table: AttemptTable, email: string, max: number, now: number) {
  const attempts = database.prepare(`SELECT count, since FROM ${table} WHERE email = ?`).get(email);
  return Number(attempts?.since) > now - attemptWindowMs && Number(attempts?.count) >= max;
}

function failAttempt(database: DatabaseSync, table: AttemptTable, email: string, now: number) {
  database.prepare(`DELETE FROM ${table} WHERE since <= ?`).run(now - attemptWindowMs);
  database.prepare(`INSERT INTO ${table} VALUES (?, 1, ?) ON CONFLICT(email) DO UPDATE SET count = count + 1`).run(email, now);
}

type LoginResult = { status: "ok"; id: string; credential: string } | { status: "incorrect" | "limited" };

export function authenticate(email: string, password: string): LoginResult {
  const database = db();
  const now = Date.now();
  if (limited(database, "login_attempts", email, 8, now)) return { status: "limited" };
  const user = database.prepare("SELECT id, password FROM users WHERE email = ?").get(email);
  const matches = matchesHash(password, user ? String(user.password) : undefined);
  if (matches && user) {
    database.prepare("DELETE FROM login_attempts WHERE email = ?").run(email);
    return { status: "ok", id: String(user.id), credential: String(user.password) };
  }
  failAttempt(database, "login_attempts", email, now);
  return { status: "incorrect" };
}

export function hasRecoveryAnswer(id: string) {
  return Boolean(db().prepare("SELECT 1 FROM account_recovery WHERE user_id = ?").get(id));
}

export function setRecoveryAnswer(id: string, answer: string, credential: string) {
  return !!db().prepare(`INSERT INTO account_recovery SELECT id, ? FROM users WHERE id = ? AND password = ?
    ON CONFLICT(user_id) DO UPDATE SET answer_hash = excluded.answer_hash`)
    .run(passwordHash(normalizeRecoveryAnswer(answer)), id, credential).changes;
}

export function recoverPassword(email: string, answer: string, newPassword: string): "ok" | "incorrect" | "limited" {
  const database = db();
  return atomic(database, () => {
    const now = Date.now();
    if (limited(database, "recovery_attempts", email, 5, now)) return "limited";
    const row = database.prepare("SELECT id, answer_hash FROM users JOIN account_recovery ON account_recovery.user_id = users.id WHERE email = ?").get(email);
    const confirmed = matchesHash(normalizeRecoveryAnswer(answer), row ? String(row.answer_hash) : undefined);
    if (!confirmed || !row) {
      failAttempt(database, "recovery_attempts", email, now);
      return "incorrect";
    }
    database.prepare("UPDATE users SET password = ? WHERE id = ?").run(passwordHash(newPassword), row.id);
    database.prepare("DELETE FROM sessions WHERE user_id = ?").run(row.id);
    database.prepare("DELETE FROM login_attempts WHERE email = ?").run(email);
    database.prepare("DELETE FROM recovery_attempts WHERE email = ?").run(email);
    return "ok";
  });
}

export function newSession(id: string, credential?: string) {
  const token = randomBytes(32).toString("base64url");
  const database = db();
  const now = Date.now();
  database.prepare("DELETE FROM sessions WHERE expires <= ?").run(now);
  const result = database.prepare("INSERT INTO sessions SELECT ?, id, ? FROM users WHERE id = ? AND (? IS NULL OR password = ?)")
    .run(sessionHash(token), now + SESSION_SECONDS * 1000, id, credential ?? null, credential ?? null);
  return result.changes ? token : null;
}

export function endSession(token: string) {
  db().prepare("DELETE FROM sessions WHERE token = ?").run(sessionHash(token));
}

export function sessionActor(token: string): Actor | null {
  return (db().prepare(`SELECT ${actorFields} FROM users WHERE id = (SELECT user_id FROM sessions WHERE token = ? AND expires > unixepoch('subsec') * 1000)`)
    .get(sessionHash(token)) as unknown as Actor | undefined) ?? null;
}

function readTool(row: Record<string, unknown>): MarketTool {
  return { ...JSON.parse(String(row.details)) as ToolListing, status: row.status as ListingStatus, pickupDetails: String(row.pickup_details), deliveryFee: Number(row.fee) };
}

function publicFields(tool: MarketTool): ToolListing & { deliveryFee: number } {
  const { status, pickupDetails, ...visible } = tool;
  void status;
  void pickupDetails;
  return visible;
}

const bookedInRange = "status IN ('confirmed','completed') AND start_date <= ? AND end_date >= ?";

export function publicCatalog(range?: RentalRange) {
  const database = db();
  const rows = range ? database.prepare(`SELECT * FROM tools WHERE status = 'approved'
    AND NOT EXISTS (SELECT 1 FROM bookings WHERE tool_id = tools.id AND ${bookedInRange}) ORDER BY rowid`).all(range.end, range.start)
    : database.prepare("SELECT * FROM tools WHERE status = 'approved' ORDER BY rowid").all();
  return rows.map(readTool).map(publicFields);
}

export function publicTool(id: string) {
  const row = db().prepare("SELECT * FROM tools WHERE id = ? AND status = 'approved'").get(id);
  return row ? publicFields(readTool(row)) : null;
}

export function ownerTools(id: string) {
  return db().prepare("SELECT * FROM tools WHERE owner_id = ? ORDER BY rowid DESC").all(id).map(readTool);
}

export function submitTool(actor: Actor, input: Pick<ToolListing, "name" | "description" | "categoryId" | "dailyPriceAgorot" | "area" | "vehicleRequirement" | "imageUrl"> & { pickupDetails: string }) {
  const category = DEFAULT_CATEGORIES.find(({ id }) => id === input.categoryId);
  if (actor.role !== "owner" || actor.status !== "active" || !category) return false;
  const { pickupDetails, ...fields } = input;
  const tool: ToolListing = { ...fields, id: randomUUID(), city: actor.city, ownerId: actor.id, ownerName: actor.name, rating: 0, reviews: 0, available: true, icon: category.icon, tone: "mint" };
  db().prepare("INSERT INTO tools VALUES (?, ?, 'pending', ?, ?, ?)")
    .run(tool.id, actor.id, JSON.stringify(tool), pickupDetails, tool.vehicleRequirement === "large-vehicle" ? 0 : 3000);
  return true;
}

export function adminQueue() {
  return {
    accounts: db().prepare(`SELECT ${actorFields} FROM users WHERE status = 'pending' ORDER BY rowid`).all() as unknown as Actor[],
    listings: db().prepare("SELECT * FROM tools WHERE status = 'pending' ORDER BY rowid").all().map(readTool),
  };
}

export function reviewAccount(id: string, approve: boolean) {
  return !!db().prepare("UPDATE users SET status = ? WHERE id = ? AND status = 'pending' AND role IN ('owner','delivery')").run(approve ? "active" : "rejected", id).changes;
}

export function reviewTool(id: string, approve: boolean, largeFee: number) {
  const database = db();
  const row = database.prepare("SELECT * FROM tools WHERE id = ? AND status = 'pending'").get(id);
  if (!row) return false;
  const tool = readTool(row);
  const fee = tool.vehicleRequirement === "large-vehicle" ? largeFee : tool.deliveryFee;
  if (approve && fee <= 0) return false;
  return !!database.prepare("UPDATE tools SET status = ?, fee = ? WHERE id = ? AND status = 'pending'").run(approve ? "approved" : "rejected", Math.max(0, fee), id).changes;
}

const bookingFields = `id, tool_name AS toolName, start_date AS startDate, end_date AS endDate, city, pickup_area AS pickupArea,
  destination_area AS destinationArea, method, status, delivery_state AS deliveryState, vehicle, rental, fee, courier_net AS courierNet`;

export function renterBookings(id: string) {
  return db().prepare(`SELECT ${bookingFields} FROM bookings WHERE renter_id = ? ORDER BY created DESC`).all(id) as unknown as Booking[];
}

export function ownerBookings(id: string) {
  return db().prepare(`SELECT ${bookingFields} FROM bookings WHERE owner_id = ? ORDER BY created DESC`).all(id) as unknown as Booking[];
}

function occupied(database: DatabaseSync, toolId: string, start: string, end: string) {
  return database.prepare(`SELECT id FROM bookings WHERE tool_id = ? AND ${bookedInRange} LIMIT 1`).get(toolId, end, start);
}

export function hasBookingOverlap(toolId: string, range: RentalRange) {
  return Boolean(occupied(db(), toolId, range.start, range.end));
}

export function bookTool(actor: Actor, input: { toolId: string; start: string; end: string; days: number; method: "pickup" | "delivery"; area: string; address: string; phone: string }) {
  if (actor.role !== "renter" || actor.status !== "active") return false;
  const database = db();
  return atomic(database, () => {
    const row = database.prepare("SELECT * FROM tools WHERE id = ? AND status = 'approved'").get(input.toolId);
    if (!row || occupied(database, input.toolId, input.start, input.end)) return false;
    const tool = readTool(row);
    if (!tool.available || database.prepare("SELECT id FROM bookings WHERE renter_id = ? AND tool_id = ? AND status = 'waiting' AND start_date <= ? AND end_date >= ?").get(actor.id, tool.id, input.end, input.start)) return false;
    const fee = input.method === "delivery" ? tool.deliveryFee : 0;
    const confirmed = !row.owner_id;
    database.prepare(`INSERT INTO bookings (id, renter_id, tool_id, owner_id, status, delivery_state, method, start_date, end_date, rental, fee, courier_net,
      city, pickup_area, destination_area, phone, address, vehicle, tool_name, pickup_details, created) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(randomUUID(), actor.id, tool.id, row.owner_id, confirmed ? "confirmed" : "waiting", confirmed && input.method === "delivery" ? "open" : null,
        input.method, input.start, input.end, tool.dailyPriceAgorot * input.days, fee, fee - roundCommission(fee), tool.city, tool.area,
        input.area, input.phone, input.address, tool.vehicleRequirement, tool.name, tool.pickupDetails, Date.now());
    return true;
  });
}

export function decideBooking(actor: string, id: string, decision: "accept" | "reject" | "pickup-completed") {
  const database = db();
  return atomic(database, () => {
    const booking = database.prepare("SELECT * FROM bookings WHERE id = ? AND owner_id = ?").get(id, actor);
    if (!booking) return false;
    if (decision === "pickup-completed") {
      return !!database.prepare("UPDATE bookings SET status = 'completed' WHERE id = ? AND status = 'confirmed' AND method = 'pickup'").run(id).changes;
    }
    if (booking.status !== "waiting") return false;
    if (decision === "accept" && occupied(database, String(booking.tool_id), String(booking.start_date), String(booking.end_date))) return false;
    if (decision === "reject") return !!database.prepare("UPDATE bookings SET status = 'rejected', phone = '', address = '' WHERE id = ? AND status = 'waiting'").run(id).changes;
    return !!database.prepare("UPDATE bookings SET status = 'confirmed', delivery_state = ? WHERE id = ? AND status = 'waiting'")
      .run(booking.method === "delivery" ? "open" : null, id).changes;
  });
}

export function cancelRequest(actor: string, id: string) {
  return !!db().prepare("UPDATE bookings SET status = 'cancelled', phone = '', address = '' WHERE id = ? AND renter_id = ? AND status = 'waiting'").run(id, actor).changes;
}

const vehicleRank: Record<Vehicle, number> = { motorcycle: 1, "small-car": 2, "large-vehicle": 3 };
const vehicleSql = "CASE vehicle WHEN 'motorcycle' THEN 1 WHEN 'small-car' THEN 2 WHEN 'large-vehicle' THEN 3 ELSE 4 END";

export function courierDashboard(actor: Actor) {
  const database = db();
  const open = database.prepare(`SELECT ${bookingFields} FROM bookings WHERE status = 'confirmed' AND delivery_state = 'open'
    AND courier_id IS NULL AND city = ? AND COALESCE(owner_id, '') <> ? AND (${vehicleSql}) <= ? ORDER BY created DESC`)
    .all(actor.city, actor.id, vehicleRank[actor.vehicle ?? "motorcycle"]) as unknown as Booking[];
  const assigned = database.prepare(`SELECT ${bookingFields},
    CASE WHEN delivery_state <> 'returned' THEN (SELECT name FROM users WHERE users.id = renter_id) END AS customerName,
    CASE WHEN delivery_state <> 'returned' THEN phone END AS phone,
    CASE WHEN delivery_state <> 'returned' THEN address END AS address,
    CASE WHEN delivery_state <> 'returned' THEN pickup_details END AS pickupDetails
    FROM bookings WHERE courier_id = ? ORDER BY created DESC`).all(actor.id) as unknown as AssignedBooking[];
  return { open, assigned };
}

export function courierStep(actor: Actor, id: string, step: "claim" | "delivered" | "returned") {
  if (actor.status !== "active" || actor.role !== "delivery" || !actor.vehicle) return false;
  if (step === "claim") {
    return !!db().prepare(`UPDATE bookings SET courier_id = ?, delivery_state = 'assigned' WHERE id = ? AND status = 'confirmed'
      AND delivery_state = 'open' AND courier_id IS NULL AND city = ? AND COALESCE(owner_id, '') <> ? AND (${vehicleSql}) <= ?`)
      .run(actor.id, id, actor.city, actor.id, vehicleRank[actor.vehicle]).changes;
  }
  if (step === "returned") {
    return !!db().prepare("UPDATE bookings SET delivery_state = 'returned', status = 'completed', phone = '', address = '' WHERE id = ? AND courier_id = ? AND status = 'confirmed' AND delivery_state = 'delivered'").run(id, actor.id).changes;
  }
  return !!db().prepare("UPDATE bookings SET delivery_state = 'delivered' WHERE id = ? AND courier_id = ? AND status = 'confirmed' AND delivery_state = 'assigned'").run(id, actor.id).changes;
}
