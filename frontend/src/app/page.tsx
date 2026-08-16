"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Radio, Zap } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import ApplicationCard, { Application } from "@/components/dashboard/ApplicationCard";
import LandingPage from "@/app/landing/page";
import { useApplicationStream } from "@/hooks/useApplicationStream";

const INITIAL_APPLICATIONS: Application[] = [
  {
    id: "app-101",
    applicationId: "YM-2026-9042",
    schemeName: "National Health Protection Scheme",
    category: "Health",
    status: "approved",
    updatedAt: "Just now",
  },
  {
    id: "app-102",
    applicationId: "YM-2026-8841",
    schemeName: "Farmer Income Support (PM-KISAN)",
    category: "Agriculture",
    status: "under_review",
    updatedAt: "14 Aug 2026",
  },
  {
    id: "app-103",
    applicationId: "YM-2026-7219",
    schemeName: "Pre-Matric Scholarship Scheme",
    category: "Education",
    status: "submitted",
    updatedAt: "10 Aug 2026",
  },
];

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [hasApplications, setHasApplications] = useState(true);
  const [triggering, setTriggering] = useState(false);

  const { applications, isLiveConnected } = useApplicationStream(
    user?.id || "default_user",
    INITIAL_APPLICATIONS
  );

  const handleAdminStatusFlip = async () => {
    setTriggering(true);
    try {
      await fetch("http://127.0.0.1:8000/api/admin/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user?.id || "default_user",
          app_id: "app-102",
          new_status: "approved",
        }),
      });
    } catch (err) {
      console.warn("Status trigger error:", err);
    } finally {
      setTimeout(() => setTriggering(false), 500);
    }
  };

  if (!hasApplications) {
    return <LandingPage />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-2 relative pb-20">
      {/* Header section */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">
            {t("welcomeBack")}, {user?.name || "Rajesh"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Track and manage your government scheme applications.
          </p>
        </div>

        {/* Toggle demo button */}
        <button
          onClick={() => setHasApplications(false)}
          className="text-[10px] text-muted-foreground hover:text-accent underline font-mono"
          title="Toggle preview between new user & returning user"
        >
          [Switch to Landing]
        </button>
      </div>

      {/* Section Divider & Live SSE Connection Badge */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2 flex-wrap gap-2">
          <h2 className="text-sm font-bold tracking-wider text-secondary uppercase">
            {t("yourApplications")} ({applications.length})
          </h2>

          <div className="flex items-center gap-3">
            {/* Live SSE status indicator */}
            <div className="flex items-center gap-1.5 text-xs text-status-approved-fg font-semibold">
              <Radio className="w-3.5 h-3.5 animate-pulse motion-reduce:animate-none" />
              <span>{isLiveConnected ? "SSE Stream Connected" : "Local Sync Active"}</span>
            </div>

            {/* Admin Live Trigger for Demo Q&A */}
            <button
              onClick={handleAdminStatusFlip}
              disabled={triggering}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent/10 border border-accent/30 text-accent text-[11px] font-bold hover:bg-accent hover:text-white transition-all shadow-xs focus-visible:ring-2 focus-visible:ring-accent"
              title="Click to simulate officer approving application live via SSE stream"
            >
              <Zap className="w-3 h-3" />
              <span>{triggering ? "Approving..." : "Demo: Approve #102 Live"}</span>
            </button>
          </div>
        </div>

        {/* Stacked Application Cards */}
        <div className="space-y-3">
          {applications.map((app) => (
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      </div>

      {/* Floating Action Button (FAB) */}
      <Link
        href="/landing"
        className="fixed bottom-20 lg:bottom-8 right-6 z-40 w-14 h-14 rounded-full bg-accent text-white flex items-center justify-center shadow-lg hover:bg-accent/90 transition-all transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-accent"
        aria-label="Find new schemes"
        title="Check eligibility for new schemes"
      >
        <Plus className="w-7 h-7" />
      </Link>
    </div>
  );
}
