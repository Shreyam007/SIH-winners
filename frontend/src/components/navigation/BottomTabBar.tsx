"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ClipboardList, Bookmark, HelpCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function BottomTabBar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const tabs = [
    { name: t("home"), href: "/", icon: Home },
    { name: t("schemes"), href: "/results", icon: ClipboardList },
    { name: t("saved"), href: "#saved", icon: Bookmark },
    { name: t("support"), href: "#support", icon: HelpCircle },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border shadow-lg lg:hidden pb-safe"
      aria-label="Mobile Navigation"
    >
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-1 sm:px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2 py-1 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-accent ${
                isActive
                  ? "text-accent font-bold bg-accent/10"
                  : "text-muted-foreground hover:text-secondary hover:bg-muted/50"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-accent" : "text-muted-foreground"}`} />
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
