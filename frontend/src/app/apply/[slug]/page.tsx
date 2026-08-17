"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Upload, FileText, Send } from "lucide-react";

interface DocChecklistItem {
  id: string;
  name: string;
  explanation: string;
  uploaded: boolean;
}

export default function SchemeApplyPage({ params }: { params: { slug: string } }) {
  const [submitted, setSubmitted] = useState(false);

  const [checklist, setChecklist] = useState<DocChecklistItem[]>([
    {
      id: "doc-1",
      name: "Aadhaar Card",
      explanation: "Required for identity & biometric verification.",
      uploaded: true,
    },
    {
      id: "doc-2",
      name: "Income Certificate",
      explanation: "Issued by Tehsildar/Local Revenue Officer confirming annual family income.",
      uploaded: false,
    },
    {
      id: "doc-3",
      name: "Bank Passbook First Page",
      explanation: "Showing Account Number & IFSC code for Direct Benefit Transfer (DBT).",
      uploaded: false,
    },
    {
      id: "doc-4",
      name: "Ration Card (NFSA)",
      explanation: "Confirms household membership & BPL/APL category.",
      uploaded: true,
    },
  ]);

  const schemeTitle = params.slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const toggleUpload = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, uploaded: !item.uploaded } : item))
    );
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-2">
      {/* Back button */}
      <Link
        href="/results"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent rounded p-1"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to results</span>
      </Link>

      {/* Scheme Header */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-sm space-y-3">
        <span className="inline-block px-2.5 py-1 rounded-md bg-accent/10 text-accent text-xs font-semibold uppercase tracking-wide">
          Official Government Benefit
        </span>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-primary">{schemeTitle}</h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Follow the checklist below to submit your application. All documents will be verified by the district nodal officer.
        </p>
      </div>

      {submitted ? (
        <div className="bg-status-approved-bg border border-status-approved-fg/30 p-6 sm:p-8 rounded-2xl text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-status-approved-fg text-white flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-primary">Application Submitted Successfully!</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
            Your application reference ID is <span className="font-mono font-bold">YM-2026-8841</span>. Track status anytime on your dashboard.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-accent text-white font-semibold text-xs sm:text-sm shadow-sm hover:bg-accent/90 transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      ) : (
        /* Document Checklist */
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-primary flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" />
            Required Document Checklist
          </h2>

          <div className="space-y-3">
            {checklist.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border border-border/80 bg-background/50 hover:bg-background transition-colors"
              >
                <div className="space-y-1 sm:max-w-[70%]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm sm:text-base text-primary">{doc.name}</span>
                    {doc.uploaded && (
                      <span className="text-[10px] bg-status-approved-bg text-status-approved-fg font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Ready
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{doc.explanation}</p>
                </div>

                <button
                  onClick={() => toggleUpload(doc.id)}
                  className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all focus-visible:ring-2 focus-visible:ring-accent shrink-0 ${
                    doc.uploaded
                      ? "bg-muted text-secondary hover:bg-border"
                      : "bg-accent text-white hover:bg-accent/90 shadow-sm"
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{doc.uploaded ? "Re-upload" : "Upload"}</span>
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            className="w-full min-h-[48px] mt-4 px-4 py-3 rounded-2xl bg-accent text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md hover:bg-accent/90 transition-all focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>Submit Application Now</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
