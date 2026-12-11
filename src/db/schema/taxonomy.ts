import { boolean, integer, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const disciplines = pgTable("disciplines", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const specialties = pgTable(
  "specialties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    disciplineId: uuid("discipline_id")
      .notNull()
      .references(() => disciplines.id, { onDelete: "restrict" }),
    slug: text("slug").notNull(),
    nameFr: text("name_fr").notNull(),
    nameAr: text("name_ar"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [uniqueIndex("specialties_discipline_slug_unique").on(table.disciplineId, table.slug)],
);

export const modules = pgTable(
  "modules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    disciplineId: uuid("discipline_id")
      .notNull()
      .references(() => disciplines.id, { onDelete: "restrict" }),
    specialtyId: uuid("specialty_id").references(() => specialties.id, { onDelete: "restrict" }),
    code: text("code").notNull(),
    nameFr: text("name_fr").notNull(),
    nameAr: text("name_ar"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [uniqueIndex("modules_specialty_code_unique").on(table.specialtyId, table.code)],
);

export const levels = pgTable("levels", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const languages = pgTable("languages", {
  code: text("code").primaryKey(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar"),
});

export const resourceTypes = pgTable("resource_types", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameFr: text("name_fr").notNull(),
  nameAr: text("name_ar"),
});
