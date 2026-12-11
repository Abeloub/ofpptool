import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  char,
  check,
  index,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { resourceRelationshipType, resourceStatus, uploadStatus } from "./enums";
import { disciplines, languages, levels, modules, resourceTypes, specialties, tags } from "./taxonomy";

export const resources = pgTable(
  "resources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    resourceTypeId: uuid("resource_type_id")
      .notNull()
      .references(() => resourceTypes.id, { onDelete: "restrict" }),
    disciplineId: uuid("discipline_id")
      .notNull()
      .references(() => disciplines.id, { onDelete: "restrict" }),
    specialtyId: uuid("specialty_id").references(() => specialties.id, { onDelete: "restrict" }),
    moduleId: uuid("module_id").references(() => modules.id, { onDelete: "restrict" }),
    levelId: uuid("level_id").references(() => levels.id, { onDelete: "restrict" }),
    languageCode: text("language_code")
      .notNull()
      .references(() => languages.code, { onDelete: "restrict" }),
    trainingYear: smallint("training_year"),
    status: resourceStatus("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    downloadCount: bigint("download_count", { mode: "number" }).notNull().default(0),
    idempotencyKey: text("idempotency_key"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check("resources_title_not_blank", sql`length(btrim(${table.title})) > 0`),
    check(
      "resources_training_year_range",
      sql`${table.trainingYear} IS NULL OR (${table.trainingYear} BETWEEN 1 AND 5)`,
    ),
    check(
      "resources_published_has_date",
      sql`${table.status} <> 'published' OR ${table.publishedAt} IS NOT NULL`,
    ),
    uniqueIndex("resources_author_idempotency_unique").on(table.authorId, table.idempotencyKey),
    index("resources_public_idx").on(table.status, table.publishedAt),
    index("resources_author_status_idx").on(table.authorId, table.status, table.updatedAt),
    index("resources_discipline_status_idx").on(table.disciplineId, table.status),
    index("resources_type_status_idx").on(table.resourceTypeId, table.status),
    index("resources_level_status_idx").on(table.levelId, table.status),
  ],
);

export const resourceFiles = pgTable(
  "resource_files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    resourceId: uuid("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull().unique(),
    originalName: text("original_name").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    sha256: char("sha256", { length: 64 }).notNull(),
    isCurrent: boolean("is_current").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    check("resource_files_size_positive", sql`${table.sizeBytes} > 0`),
    check("resource_files_sha256_hex", sql`${table.sha256} ~ '^[0-9a-f]{64}$'`),
    index("resource_files_sha256_idx").on(table.sha256),
    uniqueIndex("resource_files_current_unique")
      .on(table.resourceId)
      .where(sql`${table.isCurrent} AND ${table.deletedAt} IS NULL`),
  ],
);

export const uploadSessions = pgTable(
  "upload_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    resourceId: uuid("resource_id").references(() => resources.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull().unique(),
    expectedSizeBytes: bigint("expected_size_bytes", { mode: "number" }).notNull(),
    contentType: text("content_type").notNull(),
    status: uploadStatus("status").notNull().default("pending"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("upload_sessions_size_positive", sql`${table.expectedSizeBytes} > 0`),
    index("upload_sessions_user_status_idx").on(table.userId, table.status),
  ],
);

export const resourceTags = pgTable(
  "resource_tags",
  {
    resourceId: uuid("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.resourceId, table.tagId] })],
);

export const resourceRelationships = pgTable(
  "resource_relationships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    resourceId: uuid("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    relatedResourceId: uuid("related_resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    relationshipType: resourceRelationshipType("relationship_type").notNull(),
  },
  (table) => [
    check("resource_relationships_no_self_link", sql`${table.resourceId} <> ${table.relatedResourceId}`),
    uniqueIndex("resource_relationships_unique").on(
      table.resourceId,
      table.relatedResourceId,
      table.relationshipType,
    ),
    index("resource_relationships_related_idx").on(table.relatedResourceId),
  ],
);
