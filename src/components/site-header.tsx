import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { logoutAction } from "@/modules/auth/actions";
import { getSession } from "@/modules/auth/session";

async function AuthNav() {
  const t = await getTranslations("Common");
  const session = await getSession();

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          {t("login")}
        </Link>
        <Link
          href="/register"
          className="rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          {t("register")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/dashboard"
        className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
      >
        {t("dashboard")}
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          {t("logout")}
        </button>
      </form>
    </div>
  );
}

async function LocaleSwitcher() {
  const locale = await getLocale();
  const t = await getTranslations("Common");

  return (
    <div
      className="flex items-center gap-1 rounded-md border border-slate-200 p-1 text-xs font-semibold"
      aria-label={t("language")}
    >
      <Link
        href="/"
        locale="fr"
        aria-current={locale === "fr" ? "true" : undefined}
        className={`rounded px-2 py-1 ${locale === "fr" ? "bg-slate-900 text-white" : "text-slate-600"}`}
      >
        FR
      </Link>
      <Link
        href="/"
        locale="ar"
        aria-current={locale === "ar" ? "true" : undefined}
        className={`rounded px-2 py-1 ${locale === "ar" ? "bg-slate-900 text-white" : "text-slate-600"}`}
      >
        AR
      </Link>
    </div>
  );
}

export async function SiteHeader() {
  const t = await getTranslations("Common");

  return (
    <header className="border-b border-slate-200 bg-white/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-base font-bold tracking-tight text-slate-900">
          {t("appName")}
        </Link>
        <nav className="flex items-center gap-2">
          <Suspense fallback={<div className="h-9 w-36" aria-hidden="true" />}>
            <AuthNav />
          </Suspense>
          <LocaleSwitcher />
        </nav>
      </div>
    </header>
  );
}
