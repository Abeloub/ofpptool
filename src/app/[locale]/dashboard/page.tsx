import { eq } from "drizzle-orm";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getDb } from "@/db/client";
import { teacherProfiles } from "@/db/schema";
import { FREE_STORAGE_QUOTA_BYTES } from "@/lib/constants";
import { requireUser } from "@/modules/auth/session";
import { formatStorage } from "@/modules/storage/quota";

interface DashboardPageProps {
  params: Promise<{ locale: string }>;
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await requireUser();
  const t = await getTranslations("Dashboard");

  const profile = await getDb().query.teacherProfiles.findFirst({
    where: eq(teacherProfiles.userId, session.user.id),
  });

  const usedBytes = profile?.storageUsedBytes ?? 0;
  const quotaBytes = profile?.storageQuotaBytes ?? FREE_STORAGE_QUOTA_BYTES;
  const percent = quotaBytes > 0 ? Math.min(100, Math.round((usedBytes / quotaBytes) * 100)) : 0;
  const used = formatStorage(usedBytes);
  const quota = formatStorage(quotaBytes);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        {t("welcome", { name: session.user.name })}
      </h1>
      <p className="mt-1 text-sm text-slate-600">{t("title")}</p>

      <section
        aria-labelledby="storage-title"
        className="mt-8 rounded-lg border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="storage-title" className="text-lg font-semibold text-slate-900">
            {t("storageTitle")}
          </h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {t("freePlan")}
          </span>
        </div>

        <p className="mt-3 text-sm text-slate-700">{t("storageUsage", { used, quota })}</p>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${used} / ${quota}`}
        >
          <div
            className={`h-full rounded-full ${percent >= 90 ? "bg-amber-600" : "bg-teal-700"}`}
            style={{ width: `${percent}%` }}
          />
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-700">{t("storageUpgrade")}</p>
        <Link
          href="/dashboard/storage"
          className="mt-4 inline-flex rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          {t("storageUpgradeCta")}
        </Link>
      </section>

      <section aria-labelledby="resources-title" className="mt-8">
        <h2 id="resources-title" className="text-lg font-semibold text-slate-900">
          {t("resourcesTitle")}
        </h2>
        <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
          <p>{t("empty")}</p>
          <p className="mt-1 text-slate-500">{t("comingSoon")}</p>
        </div>
      </section>
    </div>
  );
}
