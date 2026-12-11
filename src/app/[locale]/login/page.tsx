import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthForm } from "@/components/auth-form";
import { loginAction } from "@/modules/auth/actions";

interface LoginPageProps {
  params: Promise<{ locale: string }>;
}

export default async function LoginPage({ params }: LoginPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Auth");

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t("loginTitle")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t("loginSubtitle")}</p>
      <AuthForm
        mode="login"
        action={loginAction}
        alternateText={t("noAccount")}
        alternateLabel={t("registerTitle")}
        alternateHref={`/${locale}/register`}
        labels={{
          name: t("name"),
          email: t("email"),
          password: t("password"),
          passwordHint: t("passwordHint"),
          submit: t("submitLogin"),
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
