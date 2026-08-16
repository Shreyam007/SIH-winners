"use client";

import React from "react";
import { useLanguage, SupportedLanguage } from "@/context/LanguageContext";
import { Check } from "lucide-react";

export default function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();

  const options: { id: SupportedLanguage; label: string }[] = [
    { id: "en", label: t("english") },
    { id: "hi", label: t("hindi") },
    { id: "mr", label: t("marathi") },
  ];

  return (
    <div className="w-full space-y-2.5">
      <label className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase block text-center">
        {t("selectLanguage")}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {options.map((opt) => {
          const isSelected = language === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setLanguage(opt.id)}
              className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all focus-visible:ring-2 focus-visible:ring-accent ${
                isSelected
                  ? "bg-accent/10 border-accent text-accent shadow-xs"
                  : "bg-card border-border text-secondary hover:bg-muted/50"
              }`}
              aria-pressed={isSelected}
            >
              {isSelected && <Check className="w-3.5 h-3.5 text-accent shrink-0" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
