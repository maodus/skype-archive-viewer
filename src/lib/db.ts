import initSqlJs from "sql.js";
import type { SqlJsDatabase, SqlValue } from "../types";

const SQLJS_DIST = "https://sql.js.org/dist";

/**
 * Loads sql.js (WASM) in the browser.
 */
export async function loadSqlJs(): Promise<Awaited<ReturnType<typeof initSqlJs>>> {
  return initSqlJs({
    locateFile: (file) => `${SQLJS_DIST}/${file}`,
  });
}

/**
 * Creates a sql.js Database from a File.
 */
export async function openDatabaseFromFile(file: File): Promise<SqlJsDatabase> {
  const SQL = await loadSqlJs();
  const buffer = await file.arrayBuffer();
  const db = new SQL.Database(new Uint8Array(buffer));
  return db as unknown as SqlJsDatabase;
}

/**
 * Convenience to safely run a query that returns 0..1 rows.
 */
export function querySingle<T>(
  db: SqlJsDatabase,
  sql: string,
  params: SqlValue[] = [],
  mapper?: (row: SqlValue[]) => T
): T | null {
  const res = db.exec(sql, params)[0]?.values?.[0];
  if (!res) return null;
  return mapper ? mapper(res) : (res as unknown as T);
}
