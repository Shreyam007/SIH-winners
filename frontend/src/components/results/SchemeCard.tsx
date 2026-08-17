"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle, Info, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export interface Scheme {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  status: "eligible" | "check_details";
  reason?: string;
  benefitAmount?: string;
}

export default function SchemeCard({ scheme }: { scheme: Scheme }) {
  const { t } = useLanguage();

  const isEligible = scheme.status === "eligible";

  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-accent/40 transition-all flex flex-col justify-between space-y-4 h-full">
      <div className="space-y-3">
        {/* Top bar: Category + Status Badge */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-md bg-muted text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
            {scheme.category}
          </span>

          {/* Status badge: Icon + Color + Text together */}
          {isEligible ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-approved-bg text-status-approved-fg text-xs font-semibold">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{t("eligible")}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-review-bg text-status-review-fg text-xs font-semibold">
              <Info className="w-4 h-4 shrink-0" />
              <span>{t("checkDetails")}</span>
            </div>
          )}
        </div>

        {/* Scheme Name & Description */}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-primary leading-snug">{scheme.name}</h2>
          <p className="text-xs text-muted-foreground line-clamp-3 mt-1.5 leading-relaxed">
            {scheme.description}
          </p>
        </div>

        {scheme.benefitAmount && (
          <div className="text-xs font-semibold text-accent bg-accent/5 px-2.5 py-1.5 rounded-lg border border-accent/15">
            Benefit: {scheme.benefitAmount}
          </div>
        )}
      </div>

      {/* Full width action button */}
      <Link
        href={`/apply/${scheme.slug}`}
        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-accent text-white font-semibold text-xs flex items-center justify-center gap-2 hover:bg-accent/90 transition-all focus-visible:ring-2 focus-visible:ring-accent mt-auto"
      >
        <span>{t("seeHowToApply")}</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
