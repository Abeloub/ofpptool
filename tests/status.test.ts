import { RESOURCE_STATUSES } from "@/db/schema/enums";
import { canTransition, type ResourceStatus } from "@/modules/resources/status";
import { describe, expect, it } from "vitest";

const allowed: Array<[ResourceStatus, ResourceStatus, "author" | "moderator" | "admin"]> = [
  ["draft", "pending_review", "author"],
  ["draft", "published", "author"],
  ["pending_review", "published", "moderator"],
  ["pending_review", "rejected", "admin"],
  ["rejected", "draft", "author"],
  ["published", "archived", "author"],
  ["published", "quarantined", "admin"],
  ["quarantined", "published", "moderator"],
  ["quarantined", "archived", "admin"],
  ["archived", "draft", "author"],
];

const denied: Array<[ResourceStatus, ResourceStatus, "author" | "moderator" | "admin"]> = [
  ["draft", "rejected", "author"],
  ["pending_review", "draft", "moderator"],
  ["rejected", "published", "author"],
  ["published", "draft", "author"],
  ["archived", "published", "author"],
  ["quarantined", "draft", "author"],
  ["published", "archived", "moderator"],
];

describe("resource status machine", () => {
  it.each(allowed)("allows %s -> %s for %s", (from, to, actor) => {
    expect(canTransition(from, to, actor)).toBe(true);
  });

  it.each(denied)("denies %s -> %s for %s", (from, to, actor) => {
    expect(canTransition(from, to, actor)).toBe(false);
  });

  it.each(RESOURCE_STATUSES)("never allows a no-op transition from %s", (status: ResourceStatus) => {
    expect(canTransition(status, status, "admin")).toBe(false);
  });
});
