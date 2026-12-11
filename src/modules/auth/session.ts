import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { USER_ROLES } from "@/db/schema/enums";
import { auth } from "./auth";

export type UserRole = (typeof USER_ROLES)[number];

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value);
}

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireUser() {
  const session = await getSession();
  if (!session) {
    redirect(`/${await getLocale()}/login`);
  }
  return session;
}

/** Require one of the given roles; unauthorized callers get a 404. */
export async function requireRole(roles: readonly UserRole[]) {
  const session = await requireUser();
  const role = session.user.role;
  if (!isUserRole(role) || !roles.includes(role)) {
    notFound();
  }
  return session;
}
