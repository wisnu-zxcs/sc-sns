import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

let db: NodePgDatabase<typeof schema> | undefined;

/** Lazy, so that `next build` does not need a database. */
export function getDb() {
  if (!db) {
    // "require" means full verification in pg today; say so, so a future version cannot weaken it.
    const connectionString = process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full");
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    const pool = new Pool({ connectionString, max: Number(process.env.DATABASE_POOL_MAX ?? 5) });
    attachDatabasePool(pool);
    db = drizzle(pool, { schema });
  }
  return db;
}
