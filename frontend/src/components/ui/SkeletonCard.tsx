import React from "react";

export default function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-sm animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 bg-muted rounded-md" />
        <div className="h-6 w-24 bg-muted rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-6 w-3/4 bg-muted rounded-md" />
        <div className="h-4 w-full bg-muted rounded-md" />
        <div className="h-4 w-2/3 bg-muted rounded-md" />
      </div>
      <div className="h-10 w-full bg-muted rounded-xl" />
    </div>
  );
}
