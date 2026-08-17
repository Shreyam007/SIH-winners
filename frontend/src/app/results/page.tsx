"use client";

import React, { useState } from "react";
import FilterPills from "@/components/results/FilterPills";
import SchemeCard, { Scheme } from "@/components/results/SchemeCard";

const MOCK_SCHEMES: Scheme[] = [
  {
    id: "sch-1",
    slug: "national-health-protection-scheme",
    name: "National Health Protection Scheme",
    category: "Health",
    description: "Financial coverage up to ₹5 Lakh per family per year for secondary and tertiary hospitalization care across empaneled hospitals.",
    status: "eligible",
    benefitAmount: "Up to ₹5,00,000 / year",
  },
  {
    id: "sch-2",
    slug: "farmer-income-support",
    name: "Farmer Income Support",
    category: "Agriculture",
    description: "Direct income support of ₹6,000 per year transferred directly into the bank accounts of land-holding farmer families.",
    status: "eligible",
    benefitAmount: "₹6,000 / year (3 installments)",
  },
  {
    id: "sch-3",
    slug: "rural-employment-guarantee",
    name: "Rural Employment Guarantee",
    category: "Employment",
    description: "Guarantees 100 days of wage employment in a financial year to at least one member of every rural household whose adult members volunteer to do unskilled manual work.",
    status: "check_details",
    benefitAmount: "100 days guaranteed wage labor",
  },
  {
    id: "sch-4",
    slug: "pre-matric-scholarship-scheme",
    name: "Pre-Matric Scholarship Scheme",
    category: "Education",
    description: "Financial assistance for minority and economically weaker section students studying in classes 1 to 10 to encourage school attendance.",
    status: "eligible",
    benefitAmount: "Tuition fee waiver + stipend",
  },
];

export default function ResultsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Health", "Agriculture", "Employment", "Education"];

  const filteredSchemes =
    selectedCategory === "All"
      ? MOCK_SCHEMES
      : MOCK_SCHEMES.filter((s) => s.category === selectedCategory);

  const eligibleCount = filteredSchemes.filter((s) => s.status === "eligible").length;

  return (
    <div className="w-full space-y-6 py-2">
      {/* Header text */}
      <div className="space-y-1 bg-card border border-border p-4 sm:p-6 rounded-2xl shadow-sm">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-primary">
          You may be eligible for {eligibleCount} schemes
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Based on your answers, we found these government support options for you.
        </p>
      </div>

      {/* Filter Row */}
      <FilterPills
        categories={categories}
        activeCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Responsive Scheme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pt-1">
        {filteredSchemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} />
        ))}
      </div>
    </div>
  );
}
