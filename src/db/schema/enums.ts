import { pgEnum } from "drizzle-orm/pg-core";

export const USER_ROLES = ["teacher", "moderator", "admin"] as const;
export const RESOURCE_STATUSES = [
  "draft",
  "pending_review",
  "published",
  "rejected",
  "archived",
  "quarantined",
] as const;
export const UPLOAD_STATUSES = ["pending", "confirmed", "aborted", "expired"] as const;
export const STORAGE_GRANT_SOURCES = ["admin", "payment"] as const;
export const RESOURCE_RELATIONSHIP_TYPES = [
  "correction_of",
  "exercise_of",
  "part_of_package",
  "related",
] as const;

export const userRole = pgEnum("user_role", USER_ROLES);
export const resourceStatus = pgEnum("resource_status", RESOURCE_STATUSES);
export const uploadStatus = pgEnum("upload_status", UPLOAD_STATUSES);
export const storageGrantSource = pgEnum("storage_grant_source", STORAGE_GRANT_SOURCES);
export const resourceRelationshipType = pgEnum(
  "resource_relationship_type",
  RESOURCE_RELATIONSHIP_TYPES,
);
