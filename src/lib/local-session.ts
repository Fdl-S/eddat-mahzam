import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { endSession, newSession, SESSION_SECONDS, sessionActor } from "./local-market";

const cookieName = "mahzam_mvp_session";

export async function currentActor() {
  await connection();
  const token = (await cookies()).get(cookieName)?.value;
  return token ? sessionActor(token) : null;
}

export async function startSession(id: string, credential?: string) {
  const jar = await cookies();
  const token = newSession(id, credential);
  if (!token) return false;
  const previousToken = jar.get(cookieName)?.value;
  if (previousToken) endSession(previousToken);
  jar.set(cookieName, token, { httpOnly: true, path: "/", sameSite: "lax", maxAge: SESSION_SECONDS });
  return true;
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) endSession(token);
  jar.delete(cookieName);
}
