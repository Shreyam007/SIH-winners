"use client";

import React from "react";

interface FilterPillsProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
}

export default function FilterPills({
  categories,
  activeCategory,
  onSelectCategory,
}: FilterPillsProps) {
  return (
    <div className="w-full overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-1">
      <div className="flex items-center gap-2 min-w-full w-max pb-1">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`snap-start min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-accent ${
                isSelected
                  ? "bg-primary text-white shadow-sm"
                  : "bg-card border border-border text-secondary hover:bg-muted"
              }`}
              aria-pressed={isSelected}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
