import React from "react";
import { LucideIcon } from "lucide-react";

interface BenefitCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export default function BenefitCard({ icon: Icon, title, description }: BenefitCardProps) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border shadow-sm hover:border-accent/40 transition-colors">
      <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h3 className="font-semibold text-primary text-base leading-snug">{title}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed mt-1">{description}</p>
      </div>
    </div>
  );
}
