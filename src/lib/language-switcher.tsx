import { useI18n, type Lang } from "./i18n";

const LANGS: { code: Lang; label: string }[] = [
  { code: "hi", label: "हिं" },
  { code: "mr", label: "मरा" },
  { code: "en", label: "EN" },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  return (
    <div className="inline-flex rounded-full border border-border bg-card p-1 text-xs">
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => setLang(l.code)}
          className={
            "rounded-full px-3 py-1 font-medium transition-colors " +
            (lang === l.code
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground")
          }
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
