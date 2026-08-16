"use client";

import Link from "next/link";
import { Landmark, Globe } from "lucide-react";
import { useLanguage, SupportedLanguage } from "@/context/LanguageContext";

export default function TopNav() {
  const { language, setLanguage, t } = useLanguage();

  const handleLangToggle = () => {
    const nextLang: Record<SupportedLanguage, SupportedLanguage> = {
      en: "hi",
      hi: "mr",
      mr: "en",
    };
    setLanguage(nextLang[language]);
  };

  const langLabels: Record<SupportedLanguage, string> = {
    en: "EN",
    hi: "हिंदी",
    mr: "मराठी",
  };

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-primary hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-accent rounded-md p-1"
          aria-label="YojanaMitra Home"
        >
          <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center text-white shadow-sm">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight block text-primary leading-none">
              {t("appName")}
            </span>
            <span className="text-xs text-muted-foreground hidden sm:block mt-0.5">
              {t("appSubhead")}
            </span>
          </div>
        </Link>

        {/* Language selector toggle */}
        <button
          onClick={handleLangToggle}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-secondary hover:bg-border transition-colors text-xs font-semibold focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="Change language"
        >
          <Globe className="w-3.5 h-3.5 text-accent" />
          <span>{langLabels[language]}</span>
        </button>
      </div>
    </header>
  );
}
