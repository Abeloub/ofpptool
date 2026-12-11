import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FREE_STORAGE_QUOTA_BYTES } from "@/lib/constants";
import { formatStorage } from "@/modules/storage/quota";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");

  const features = [
    { key: "search", title: t("features.search.title"), body: t("features.search.body") },
    { key: "files", title: t("features.files.title"), body: t("features.files.body") },
    { key: "storage", title: t("features.storage.title"), body: t("features.storage.body") },
  ] as const;

  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="py-16 sm:py-24">
        <p className="mb-3 inline-flex rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          {t("eyebrow")}
        </p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{t("subtitle")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="rounded-md bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            {t("primaryCta")}
          </Link>
          <Link
            href="#features"
            className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {t("secondaryCta")}
          </Link>
        </div>
      </section>

      <section id="features" aria-labelledby="features-title" className="pb-16">
        <h2 id="features-title" className="text-2xl font-bold tracking-tight text-slate-900">
          {t("featuresTitle")}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.key} className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{feature.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">{t("featuresNote")}</p>
      </section>

      <section
        aria-labelledby="storage-title"
        className="mb-16 rounded-lg border border-amber-200 bg-amber-50 p-6"
      >
        <h2 id="storage-title" className="text-lg font-semibold text-amber-950">
          {t("storageTitle")}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-amber-900">
          {t("storageBody", { quota: formatStorage(FREE_STORAGE_QUOTA_BYTES) })}
        </p>
      </section>
    </div>
  );
}
