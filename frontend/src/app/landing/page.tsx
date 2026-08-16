"use client";

import Link from "next/link";
import { SlidersHorizontal, ShieldCheck, Send, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import BenefitCard from "@/components/landing/BenefitCard";
import LanguageSelector from "@/components/landing/LanguageSelector";

export default function LandingPage() {
  const { t } = useLanguage();

  return (
    <div className="max-w-[480px] mx-auto space-y-6 py-2">
      {/* Header section */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary leading-tight">
          {t("findSchemesTitle")}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
          {t("findSchemesSub")}
        </p>
      </div>

      {/* 3 Stacked Benefit Cards */}
      <div className="space-y-3">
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
      <div className="space-y-4 pt-2">
        <Link
          href="/intake"
          className="w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-accent text-white font-semibold text-base flex items-center justify-center gap-2 shadow-md hover:bg-accent/90 transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent"
        >
          <span>{t("startInLanguage")}</span>
          <ArrowRight className="w-5 h-5" />
        </Link>

        <LanguageSelector />
      </div>
    </div>
  );
}
