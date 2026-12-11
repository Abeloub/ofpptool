import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { serverEnv } from "@/lib/env";
import * as schema from "./schema";

let db: PostgresJsDatabase<typeof schema> | undefined;

// Lazy so that `next build` does not require a live database or secrets.
export function getDb(): PostgresJsDatabase<typeof schema> {
  if (!db) {
    const client = postgres(serverEnv().DATABASE_URL, {
      prepare: false, // required by transaction-pooling proxies such as Neon's pooler
      max: 5,
    });
    db = drizzle(client, { schema });
  }
  return db;
}
