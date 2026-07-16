import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-6">
        <div
          className="text-xl font-bold text-primary"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {t("app.name")}
        </div>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-md px-5 pb-10 pt-10">
        <div className="rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.5_0.18_25)] p-6 text-primary-foreground shadow-lg">
          <h1 className="text-2xl leading-tight font-bold">{t("app.name")}</h1>
          <p className="mt-2 text-sm opacity-90">{t("app.tagline")}</p>
        </div>

        <ul className="mt-6 space-y-3">
          <FeatureRow emoji="📱" title="फोन OTP लॉगिन" desc="मालिक और वेटर दोनों के लिए" />
          <FeatureRow emoji="🍽️" title="टेबल + किचन ऑर्डर" desc="वेटर सीधे किचन में भेजें" />
          <FeatureRow emoji="📊" title="मुनाफा और स्टॉक" desc="सिर्फ मालिक देख सकता है" />
          <FeatureRow emoji="🔗" title="QR मेन्यू" desc="ग्राहक फोन से देखें" />
        </ul>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            to="/auth"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-sm active:scale-[0.98]"
          >
            {t("cta.getStarted")}
          </Link>
        </div>
      </main>
    </div>
  );
}

function FeatureRow({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
  return (
    <li className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
      <div className="text-2xl">{emoji}</div>
      <div>
        <div className="font-semibold text-card-foreground">{title}</div>
        <div className="text-sm text-muted-foreground">{desc}</div>
      </div>
    </li>
  );
}
