import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";
import { toast } from "sonner";
import { Toaster } from "sonner";
import { claimPendingInvites } from "@/hooks/use-my-shops";
import { createConfirmedEmailUser } from "@/lib/auth.functions";

export const Route = createFileRoute("/auth")({
  ssr: false,
  component: AuthPage,
});

type Method = "phone" | "email";
type Step = "input" | "otp";
type EmailMode = "login" | "signup";

function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return "+91" + digits;
  if (digits.length === 12 && digits.startsWith("91")) return "+" + digits;
  if (digits.length === 13 && digits.startsWith("91")) return "+" + digits.slice(0, 12);
  return null;
}

function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

function AuthPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const createConfirmedUser = useServerFn(createConfirmedEmailUser);
  const [method, setMethod] = useState<Method>("phone");
  const [step, setStep] = useState<Step>("input");
  const [phoneInput, setPhoneInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [emailMode, setEmailMode] = useState<EmailMode>("login");
  const [identifier, setIdentifier] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  async function sendPhoneOtp() {
    setBusy(true);
    const normalized = normalizePhone(phoneInput);
    if (!normalized) {
      setBusy(false);
      toast.error(t("auth.invalidPhone"));
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({ phone: normalized });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setIdentifier(normalized);
    setStep("otp");
    toast.success(t("auth.otpSent"));
  }

  async function submitEmail() {
    const email = emailInput.trim();
    const password = passwordInput;
    if (!isValidEmail(email)) {
      toast.error(t("auth.invalidEmail"));
      return;
    }
    if (password.length < 6) {
      toast.error(t("auth.invalidPassword"));
      return;
    }

    setBusy(true);
    if (emailMode === "signup") {
      const created = await createConfirmedUser({ data: { email, password } });
      if (!created.ok) {
        setBusy(false);
        toast.error(created.message);
        return;
      }
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    if (data.session) {
      navigate({ to: "/dashboard" });
      return;
    }
    toast.success(t("auth.signupCheckEmail"));
  }

  async function verifyOtp() {
    if (!identifier) return;
    setBusy(true);
    const { data, error } = await supabase.auth.verifyOtp({
      phone: identifier,
      token: otp.trim(),
      type: "sms",
    });
    setBusy(false);
    if (error) {
      toast.error(t("auth.otpFailed"));
      return;
    }
    if (data.user) {
      if (method === "phone" && identifier) {
        await claimPendingInvites(identifier);
      }
      navigate({ to: "/dashboard" });
    }
  }

  function switchMethod(m: Method) {
    setMethod(m);
    setStep("input");
    setOtp("");
    setIdentifier(null);
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" />
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-6">
        <div className="text-lg font-bold text-primary">{t("app.name")}</div>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-md px-5 pb-10 pt-10">
        <h1 className="mb-6 text-2xl font-bold text-foreground">
          {method === "phone" ? t("auth.title") : t("auth.emailTitle")}
        </h1>

        {step === "input" && (
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
            <button
              onClick={() => switchMethod("phone")}
              className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                method === "phone" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t("auth.tabPhone")}
            </button>
            <button
              onClick={() => switchMethod("email")}
              className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                method === "email" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t("auth.tabEmail")}
            </button>
          </div>
        )}

        {step === "input" ? (
          <div className="space-y-4">
            {method === "phone" ? (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  {t("auth.phoneLabel")}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-input bg-card px-3">
                  <span className="text-muted-foreground">+91</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="h-12 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
                    placeholder="98765 43210"
                    maxLength={10}
                  />
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    {t("auth.emailLabel")}
                  </label>
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    {t("auth.passwordLabel")}
                  </label>
                  <input
                    type="password"
                    autoComplete={emailMode === "login" ? "current-password" : "new-password"}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
                    placeholder="••••••••"
                  />
                </div>
              </>
            )}
            <button
              onClick={method === "phone" ? sendPhoneOtp : submitEmail}
              disabled={busy}
              className="h-12 w-full rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-sm disabled:opacity-60 active:scale-[0.98]"
            >
              {busy
                ? "…"
                : method === "phone"
                  ? t("auth.sendOtp")
                  : emailMode === "login"
                    ? t("auth.loginAction")
                    : t("auth.signupAction")}
            </button>
            {method === "email" && (
              <button
                onClick={() => setEmailMode(emailMode === "login" ? "signup" : "login")}
                className="w-full text-sm text-muted-foreground underline"
              >
                {emailMode === "login" ? t("auth.needAccount") : t("auth.haveAccount")}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {identifier}{" "}
              <button
                className="text-primary underline"
                onClick={() => {
                  setStep("input");
                  setOtp("");
                }}
              >
                {t("auth.changeNumber")}
              </button>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                {t("auth.otpLabel")}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="h-14 w-full rounded-xl border border-input bg-card px-4 text-center text-2xl tracking-[0.4em] text-foreground outline-none focus:border-ring"
                placeholder="000000"
                maxLength={6}
              />
            </div>
            <button
              onClick={verifyOtp}
              disabled={busy || otp.length < 4}
              className="h-12 w-full rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-sm disabled:opacity-60 active:scale-[0.98]"
            >
              {busy ? "…" : t("auth.verify")}
            </button>
            <button
              onClick={sendPhoneOtp}
              disabled={busy}
              className="w-full text-sm text-muted-foreground underline"
            >
              {t("auth.resend")}
            </button>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          {method === "phone"
            ? "Phone OTP requires an SMS provider configured in Supabase Auth."
            : emailMode === "login"
              ? t("auth.emailLogin")
              : t("auth.emailSignup")}
        </p>
      </main>
    </div>
  );
}
