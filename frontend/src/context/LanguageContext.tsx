"use client";

import React, { createContext, useContext, useState } from "react";

export type SupportedLanguage = "en" | "hi" | "mr";

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
}

const translations: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    appName: "YojanaMitra",
    appSubhead: "Government Scheme & Benefit Assistant",
    startInLanguage: "Start in your language",
    selectLanguage: "SELECT PREFERRED LANGUAGE",
    english: "English",
    hindi: "Hindi हिन्दी",
    marathi: "Marathi मराठी",
    home: "Home",
    schemes: "Schemes",
    saved: "Saved",
    support: "Support",
    findSchemesTitle: "Find government schemes you qualify for",
    findSchemesSub: "A simplified way to discover public benefits.",
    personalizedResults: "Personalized results",
    personalizedResultsSub: "Tailored options based on your family profile.",
    secureData: "Secure data",
    secureDataSub: "Your info is private and protected.",
    directApp: "Direct applications",
    directAppSub: "Step-by-step guidance to apply effortlessly.",
    welcomeBack: "Welcome back",
    yourApplications: "Your Applications",
    updated: "Updated",
    seeHowToApply: "See how to apply",
    eligible: "Eligible",
    checkDetails: "Check details",
    approved: "Approved",
    underReview: "Under Review",
    submitted: "Submitted",
    step: "Step",
    of: "of",
    typeYourAnswer: "Type your answer...",
    speakOrType: "Tap mic or type answer...",
  },
  hi: {
    appName: "योजनामित्र",
    appSubhead: "सरकारी योजना एवं लाभ सहायक",
    startInLanguage: "अपनी भाषा में शुरू करें",
    selectLanguage: "अपनी पसंदीदा भाषा चुनें",
    english: "English",
    hindi: "हिंदी हिन्दी",
    marathi: "मराठी मराठी",
    home: "मुख्य पृष्ठ",
    schemes: "योजनाएं",
    saved: "सहेजे गए",
    support: "सहायता",
    findSchemesTitle: "वे सरकारी योजनाएं खोजें जिनके आप पात्र हैं",
    findSchemesSub: "सार्वजनिक लाभ प्राप्त करने का एक सरल तरीका।",
    personalizedResults: "व्यक्तिगत परिणाम",
    personalizedResultsSub: "आपके परिवार के प्रोफ़ाइल के आधार पर अनुकूलित।",
    secureData: "सुरक्षित डेटा",
    secureDataSub: "आपकी जानकारी निजी और सुरक्षित है।",
    directApp: "प्रत्यक्ष आवेदन",
    directAppSub: "बिना किसी परेशानी के आवेदन करने के लिए चरण-दर-चरण मार्गदर्शन।",
    welcomeBack: "पुनः स्वागत है",
    yourApplications: "आपके आवेदन",
    updated: "अद्यतन तिथि",
    seeHowToApply: "आवेदन कैसे करें देखें",
    eligible: "पात्र",
    checkDetails: "विवरण जांचें",
    approved: "स्वीकृत",
    underReview: "समीक्षाधीन",
    submitted: "जमा किया गया",
    step: "चरण",
    of: "का",
    typeYourAnswer: "अपना उत्तर लिखें...",
    speakOrType: "माइक दबाएं या उत्तर लिखें...",
  },
  mr: {
    appName: "योजनामित्र",
    appSubhead: "शासकीय योजना व लाभ सहाय्यक",
    startInLanguage: "तुमच्या भाषेत सुरू करा",
    selectLanguage: "तुमची पसंतीची भाषा निवडा",
    english: "English",
    hindi: "हिंदी हिन्दी",
    marathi: "मराठी मराठी",
    home: "मुख्यपृष्ठ",
    schemes: "योजना",
    saved: "जतन केलेले",
    support: "मदत",
    findSchemesTitle: "तुम्ही पात्र असलेल्या शासकीय योजना शोधा",
    findSchemesSub: "सार्वजनिक लाभ शोधण्याचा सोपा मार्ग.",
    personalizedResults: "वैयक्तिकृत निकाल",
    personalizedResultsSub: "तुमच्या कौटुंबिक प्रोफाईलवर आधारित पर्याय.",
    secureData: "सुरक्षित डेटा",
    secureDataSub: "तुमची माहिती खाजगी आणि सुरक्षित आहे.",
    directApp: "थेट अर्ज",
    directAppSub: "सहज अर्ज करण्यासाठी टप्प्याटप्प्याने मार्गदर्शन.",
    welcomeBack: "पुन्हा स्वागत आहे",
    yourApplications: "तुमचे अर्ज",
    updated: "अद्यतनित",
    seeHowToApply: "अर्ज कसा करावा ते पहा",
    eligible: "पात्र",
    checkDetails: "तपशील तपासा",
    approved: "मंजूर",
    underReview: "पुनरावलोकनाधीन",
    submitted: "सादर केले",
    step: "टप्पा",
    of: "पैकी",
    typeYourAnswer: "तुमचे उत्तर लिहा...",
    speakOrType: "माईक दाबा किंवा उत्तर लिहा...",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<SupportedLanguage>("en");

  const t = (key: string): string => {
    return translations[language]?.[key] || translations["en"]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
