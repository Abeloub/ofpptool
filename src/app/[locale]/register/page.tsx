import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthForm } from "@/components/auth-form";
import { registerAction } from "@/modules/auth/actions";

interface RegisterPageProps {
  params: Promise<{ locale: string }>;
}

export default async function RegisterPage({ params }: RegisterPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Auth");

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t("registerTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t("registerSubtitle")}</p>
      <AuthForm
        mode="register"
        action={registerAction}
        alternateText={t("haveAccount")}
        alternateLabel={t("loginTitle")}
        alternateHref={`/${locale}/login`}
        labels={{
          name: t("name"),
          email: t("email"),
          password: t("password"),
          passwordHint: t("passwordHint"),
          submit: t("submitRegister"),
          legal: t("legal"),
          errors: {
            invalid_input: t("errorInvalidInput"),
            invalid_credentials: t("errorInvalidCredentials"),
            register_failed: t("errorRegisterFailed"),
          },
        }}
      />
    </div>
  );
}
