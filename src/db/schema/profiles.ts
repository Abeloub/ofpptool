import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { storageGrantSource } from "./enums";
import { specialties } from "./taxonomy";
import { FREE_STORAGE_QUOTA_BYTES } from "@/lib/constants";

export const teacherProfiles = pgTable(
  "teacher_profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    bio: text("bio"),
    specialtyId: uuid("specialty_id").references(() => specialties.id, { onDelete: "restrict" }),
    centerName: text("center_name"),
    centerPublic: boolean("center_public").notNull().default(false),
    avatarKey: text("avatar_key"),
    storageQuotaBytes: bigint("storage_quota_bytes", { mode: "number" })
      .notNull()
      .default(FREE_STORAGE_QUOTA_BYTES),
    storageUsedBytes: bigint("storage_used_bytes", { mode: "number" }).notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check("teacher_profiles_quota_non_negative", sql`${table.storageQuotaBytes} >= 0`),
    check("teacher_profiles_used_non_negative", sql`${table.storageUsedBytes} >= 0`),
  ],
);

export const storageGrants = pgTable(
  "storage_grants",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bytes: bigint("bytes", { mode: "number" }).notNull(),
    source: storageGrantSource("source").notNull(),
    paymentReference: text("payment_reference"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("storage_grants_bytes_positive", sql`${table.bytes} > 0`),
    index("storage_grants_user_idx").on(table.userId),
  ],
);
