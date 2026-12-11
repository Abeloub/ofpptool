import { RESOURCE_STATUSES } from "@/db/schema/enums";

export type ResourceStatus = (typeof RESOURCE_STATUSES)[number];
export type ResourceActor = "author" | "moderator" | "admin";

const allowedTransitions: Record<ResourceStatus, Partial<Record<ResourceStatus, readonly ResourceActor[]>>> = {
  draft: {
    pending_review: ["author"],
    // Auto-publish after email verification and file validation (decision D2).
    published: ["author"],
  },
  pending_review: {
    draft: ["author"],
    published: ["moderator", "admin"],
    rejected: ["moderator", "admin"],
  },
  rejected: {
    draft: ["author"],
  },
  published: {
    archived: ["author", "admin"],
    quarantined: ["moderator", "admin"],
  },
  archived: {
    draft: ["author", "admin"],
  },
  quarantined: {
    published: ["moderator", "admin"],
    archived: ["moderator", "admin"],
  },
};

export function canTransition(from: ResourceStatus, to: ResourceStatus, actor: ResourceActor): boolean {
  return allowedTransitions[from][to]?.includes(actor) ?? false;
}
