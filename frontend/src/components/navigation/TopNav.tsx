"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Landmark, Globe, Home, ClipboardList, Bookmark, HelpCircle, User } from "lucide-react";
import { useLanguage, SupportedLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";

export default function TopNav() {
  const { language, setLanguage, t } = useLanguage();
  const { user } = useAuth();
  const pathname = usePathname();

  const handleLangToggle = () => {
    const nextLang: Record<SupportedLanguage, SupportedLanguage> = {
      en: "hi",
      hi: "mr",
      mr: "en",
    };
    setLanguage(nextLang[language]);
  };

  const langLabels: Record<SupportedLanguage, string> = {
    en: "EN",
    hi: "हिंदी",
    mr: "मराठी",
  };

  const navItems = [
    { name: t("home"), href: "/", icon: Home },
    { name: t("schemes"), href: "/results", icon: ClipboardList },
    { name: t("saved"), href: "/#saved", icon: Bookmark },
    { name: t("support"), href: "/#support", icon: HelpCircle },
  ];

  return (
    <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border shadow-sm w-full max-w-full overflow-hidden">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 w-full">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-primary hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-accent rounded-md p-1 shrink-0"
          aria-label="YojanaMitra Home"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-accent flex items-center justify-center text-white shadow-sm shrink-0">
            <Landmark className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
          <div className="shrink-0">
            <span className="font-bold text-base sm:text-lg tracking-tight block text-primary leading-none">
              {t("appName")}
            </span>
            <span className="text-[11px] text-muted-foreground hidden sm:block mt-0.5">
              {t("appSubhead")}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links (Visible on lg >= 1024px) */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Desktop Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? "bg-accent/10 text-accent font-bold"
                    : "text-secondary hover:bg-muted hover:text-primary"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-accent" : "text-muted-foreground"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Action Controls: Language Toggle & User Profile */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            onClick={handleLangToggle}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-muted text-secondary hover:bg-border transition-colors text-xs font-semibold focus-visible:ring-2 focus-visible:ring-accent min-h-[36px] shrink-0"
            aria-label="Change language"
            title="Switch Language (EN / HI / MR)"
          >
            <Globe className="w-3.5 h-3.5 text-accent shrink-0" />
            <span>{langLabels[language]}</span>
          </button>

          <Link
            href="/login"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors text-xs font-semibold shadow-sm focus-visible:ring-2 focus-visible:ring-accent min-h-[36px] shrink-0"
            aria-label="User Account"
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{user?.name ? user.name.split(" ")[0] : t("login")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

