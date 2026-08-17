"use client";

import React from "react";
import { CheckCircle, CircleEllipsis, Send, History } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export interface Application {
  id: string;
  schemeName: string;
  category: string;
  status: "approved" | "under_review" | "submitted";
  updatedAt: string;
  applicationId: string;
}

export default function ApplicationCard({ application }: { application: Application }) {
  const { t } = useLanguage();

  const getStatusBadge = () => {
    switch (application.status) {
      case "approved":
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-approved-bg text-status-approved-fg text-xs font-semibold shrink-0">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{t("approved")}</span>
          </div>
        );
      case "under_review":
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-review-bg text-status-review-fg text-xs font-semibold shrink-0">
            <CircleEllipsis className="w-4 h-4 shrink-0" />
            <span>{t("underReview")}</span>
          </div>
        );
      case "submitted":
      default:
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-submitted-bg text-status-submitted-fg text-xs font-semibold shrink-0">
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span>{t("submitted")}</span>
          </div>
        );
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-3 flex flex-col justify-between h-full hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
            {application.category}
          </span>
          <h3 className="text-base font-bold text-primary leading-snug line-clamp-2 mt-1">
            {application.schemeName}
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Ref ID: <span className="font-mono">{application.applicationId}</span>
          </p>
        </div>

        {/* Top-right Status Pill */}
        {getStatusBadge()}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted-foreground mt-auto">
        <div className="flex items-center gap-1.5">
          <History className="w-3.5 h-3.5 text-accent" />
          <span>
            {t("updated")} {application.updatedAt}
          </span>
        </div>

        <button className="text-accent font-semibold hover:underline text-xs focus-visible:ring-2 focus-visible:ring-accent rounded p-0.5">
          View details
        </button>
      </div>
    </div>
  );
}
