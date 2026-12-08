import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { Globe, Eye, EyeOff } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/Card";
import { loginSchema, type LoginFormData } from "@/utils/validation";
import { useLogin } from "@/features/auth/useAuth";
import { PwaReloadBanner } from "@/components/layout/PwaReloadBanner";
import { usePwaDisplay } from "../../../app/hooks/use-pwa-display";

export default function LoginPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [apiError, setApiError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: login, isPending } = useLogin();
  const isPwa = usePwaDisplay();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    setApiError(null);
    login(data, {
      onSuccess: () => {
        // Retour vers la page demandée avant l'authentification (lien e-mail)
        const from = (location.state as { from?: { pathname: string; search?: string; hash?: string } } | null)?.from;
        navigate(
          from && from.pathname !== "/login"
            ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`
            : "/dashboard",
          { replace: true },
        );
      },
      onError: (error: unknown) => {
        const err = error as { response?: { data?: { message?: string } } };
        const key = err?.response?.data?.message ?? "incorrect_credentials";
        setApiError(t(`errors.${key}`));
      },
    });
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === "fr" ? "mg" : "fr");
  };

  return (
    <div
      className="login-page relative min-h-screen flex flex-col bg-white"
      data-pwa={isPwa ? "true" : "false"}
    >
      <img
        src="/images/login-bg.webp?v=4"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-bottom opacity-90"
      />
      <PwaReloadBanner />
      <div className="relative z-10 flex justify-end px-4 pt-4 md:absolute md:right-[8%] md:top-8 md:p-0">
        <img
          src="/images/toa-logo.webp"
          alt="TOA"
          className="h-12 w-auto object-contain md:h-24"
        />
      </div>
      <div className="relative z-10 min-h-0 flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="mb-4 flex justify-center">
            <img
              src="/images/te-aro-logo.svg"
              alt="T-eARO"
              className="h-40 w-auto object-contain"
            />
          </div>

          <Card className="bg-[#94959a] border-[#94959a]">
            <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
              <CardDescription className="min-w-0 flex-1 text-xl font-semibold leading-snug tracking-tight text-gray-900 sm:text-2xl">
                {t("auth.title")}
              </CardDescription>
              <div className="flex shrink-0 items-center gap-2">
                <div className="flex items-center gap-1 rounded bg-white px-1.5 py-1">
                  <img
                    src="/images/iso-45001.webp"
                    alt="ISO 45001"
                    className="h-9 w-auto object-contain"
                  />
                  <img
                    src="/images/iso-14001.webp"
                    alt="ISO 14001"
                    className="h-9 w-auto object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <Globe className="h-5 w-5" />
                  <span className="font-medium">
                    {i18n.language === "fr" ? "FR" : "MG"}
                  </span>
                </button>
              </div>
            </CardHeader>

            <CardContent>
              {apiError && (
                <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {apiError}
                </div>
              )}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                  label={t("auth.email")}
                  type="email"
                  autoComplete="email"
                  placeholder="exemple@toa.mg"
                  error={errors.email?.message}
                  className="bg-white"
                  {...register("email")}
                />

                <div className="space-y-1">
                  <Input
                    label={t("auth.password")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    error={errors.password?.message}
                    className="bg-white"
                    {...register("password")}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-gray-400 hover:text-gray-600 focus:outline-none"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    }
                  />
                  <div className="flex justify-end">
                    <a
                      href="#"
                      className="text-sm text-gray-900 hover:text-white transition-colors underline"
                    >
                      {t("auth.forgotPassword")}
                    </a>
                  </div>
                </div>

                <Button type="submit" className="w-full" isLoading={isPending}>
                  {t("auth.login")}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
