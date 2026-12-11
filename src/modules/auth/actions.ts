"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getLocale } from "next-intl/server";
import { auth } from "./auth";

export type AuthErrorCode = "invalid_input" | "invalid_credentials" | "register_failed";

export interface AuthActionState {
  error?: AuthErrorCode;
}

const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(10).max(128);

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
});

const loginSchema = z.object({ email, password });

export async function registerAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "invalid_input" };
  }

  try {
    await auth.api.signUpEmail({
      body: parsed.data,
      headers: await headers(),
    });
  } catch {
    // Generic on purpose: do not reveal whether an account exists.
    return { error: "register_failed" };
  }

  redirect(`/${await getLocale()}/dashboard`);
}

export async function loginAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "invalid_credentials" };
  }

  try {
    await auth.api.signInEmail({
      body: parsed.data,
      headers: await headers(),
    });
  } catch {
    return { error: "invalid_credentials" };
  }

  redirect(`/${await getLocale()}/dashboard`);
}

export async function logoutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect(`/${await getLocale()}/`);
}
