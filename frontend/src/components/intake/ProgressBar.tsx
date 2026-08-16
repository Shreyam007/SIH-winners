"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export default function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const { t } = useLanguage();
  const percentage = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));

  return (
    <div className="w-full space-y-1.5 py-1">
      <div className="flex justify-between items-center text-xs text-muted-foreground font-medium">
        <span>
          {t("step")} {currentStep} {t("of")} {totalSteps}
        </span>
        <span>{Math.round(percentage)}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-500 ease-out rounded-full motion-reduce:transition-none"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
