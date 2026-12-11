declare module "node:sqlite" {
  type Value = string | number | bigint | Uint8Array | null;
  export class DatabaseSync {
    constructor(filename: string);
    exec(sql: string): void;
    prepare(sql: string): {
      all(...params: Value[]): Record<string, Value>[];
      get(...params: Value[]): Record<string, Value> | undefined;
      run(...params: Value[]): { changes: number | bigint };
    };
  }
}
