"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthActionState, AuthErrorCode } from "@/modules/auth/actions";

export interface AuthFormLabels {
  name: string;
  email: string;
  password: string;
  passwordHint: string;
  submit: string;
  legal: string;
  errors: Record<AuthErrorCode, string>;
}

interface AuthFormProps {
  mode: "register" | "login";
  action: (state: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  labels: AuthFormLabels;
  alternateText: string;
  alternateLabel: string;
  alternateHref: string;
}

const inputClass =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none";

export function AuthForm({
  mode,
  action,
  labels,
  alternateText,
  alternateLabel,
  alternateHref,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const error = state.error ? labels.errors[state.error] : undefined;

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {mode === "register" ? (
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700">
            {labels.name}
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className={inputClass}
          />
        </div>
      ) : null}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
          {labels.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700">
          {labels.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={mode === "register" ? 10 : undefined}
          maxLength={128}
          autoComplete={mode === "register" ? "new-password" : "current-password"}
          aria-describedby={mode === "register" ? "password-hint" : undefined}
          className={inputClass}
        />
        {mode === "register" ? (
          <p id="password-hint" className="mt-1 text-xs text-slate-500">
            {labels.passwordHint}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "…" : labels.submit}
      </button>

      {mode === "register" ? <p className="text-xs leading-5 text-slate-500">{labels.legal}</p> : null}

      <p className="text-sm text-slate-600">
        {alternateText}{" "}
        <Link href={alternateHref} className="font-semibold text-teal-700 hover:underline">
          {alternateLabel}
        </Link>
      </p>
    </form>
  );
}
