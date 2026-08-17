"use client";

import React from "react";
import Link from "next/link";
import { SlidersHorizontal, ShieldCheck, Send, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import BenefitCard from "@/components/landing/BenefitCard";
import LanguageSelector from "@/components/landing/LanguageSelector";

export default function LandingContent() {
  const { t } = useLanguage();

  return (
    <div className="max-w-md md:max-w-3xl lg:max-w-5xl mx-auto space-y-6 sm:space-y-8 py-2">
      {/* Header section */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary leading-tight">
          {t("findSchemesTitle")}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {t("findSchemesSub")}
        </p>
      </div>

      {/* Responsive Benefit Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <BenefitCard
          icon={SlidersHorizontal}
          title={t("personalizedResults")}
          description={t("personalizedResultsSub")}
        />
        <BenefitCard
          icon={ShieldCheck}
          title={t("secureData")}
          description={t("secureDataSub")}
        />
        <BenefitCard
          icon={Send}
          title={t("directApp")}
          description={t("directAppSub")}
        />
      </div>

      {/* CTA + Language Pills */}
      <div className="max-w-md mx-auto space-y-4 pt-2">
        <Link
          href="/intake"
          className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-accent text-white font-semibold text-base flex items-center justify-center gap-2 shadow-md hover:bg-accent/90 transition-all transform hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent"
        >
          <span>{t("startInLanguage")}</span>
          <ArrowRight className="w-5 h-5" />
        </Link>

        <LanguageSelector />
      </div>
    </div>
  );
}
