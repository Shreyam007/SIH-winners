"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Send, Bot, Volume2, Mic, AlertCircle, X, Loader2 } from "lucide-react";
import { useLanguage, SupportedLanguage } from "@/context/LanguageContext";
import ProgressBar from "@/components/intake/ProgressBar";
import MicButton from "@/components/intake/MicButton";
import { sendChatMessage } from "@/lib/api";
import { useVoiceInput } from "@/hooks/useVoiceInput";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
}

const MULTILINGUAL_QUESTIONS: Array<{
  key: string;
  question: Record<SupportedLanguage, string>;
  subtext: Record<SupportedLanguage, string>;
  quickOptions: Record<SupportedLanguage, string[]>;
}> = [
  {
    key: "income",
    question: {
      en: "What is your monthly household income?",
      hi: "आपकी मासिक घरेलू आय क्या है?",
      mr: "तुमचे कौटुंबिक मासिक उत्पन्न किती आहे?",
    },
    subtext: {
      en: "Include total earnings from all working family members.",
      hi: "परिवार के सभी कमाने वाले सदस्यों की कुल आय शामिल करें।",
      mr: "कुटुंबातील सर्व कमावत्या सदस्यांचे एकूण उत्पन्न समाविष्ट करा.",
    },
    quickOptions: {
      en: ["Under ₹10,000", "₹10,000 - ₹25,000", "₹25,000 - ₹50,000", "Above ₹50,000"],
      hi: ["₹10,000 से कम", "₹10,000 - ₹25,000", "₹25,000 - ₹50,000", "₹50,000 से अधिक"],
      mr: ["₹10,000 पेक्षा कमी", "₹10,000 - ₹25,000", "₹25,000 - ₹50,000", "₹50,000 पेक्षा जास्त"],
    },
  },
  {
    key: "members",
    question: {
      en: "How many members are in your household?",
      hi: "आपके परिवार में कितने सदस्य हैं?",
      mr: "तुमच्या कुटुंबात किती सदस्य आहेत?",
    },
    subtext: {
      en: "Count adults and dependent children living together.",
      hi: "एक साथ रहने वाले वयस्कों और बच्चों की गिनती करें।",
      mr: "एकत्र राहणाऱ्या प्रौढ आणि अवलंबून असलेल्या मुलांची गणना करा.",
    },
    quickOptions: {
      en: ["1-2 members", "3-4 members", "5+ members"],
      hi: ["1-2 सदस्य", "3-4 सदस्य", "5+ सदस्य"],
      mr: ["1-2 सदस्य", "3-4 सदस्य", "5+ सदस्य"],
    },
  },
  {
    key: "student",
    question: {
      en: "Are you or a family member currently a student?",
      hi: "क्या आप या आपके परिवार का कोई सदस्य छात्र है?",
      mr: "तुम्ही किंवा तुमच्या कुटुंबातील कोणतीही व्यक्ती विद्यार्थी आहे का?",
    },
    subtext: {
      en: "Enrolled in school, college, or vocational training.",
      hi: "स्कूल, कॉलेज या व्यावसायिक प्रशिक्षण में नामांकित।",
      mr: "शाळा, कॉलेज किंवा व्यावसायिक प्रशिक्षणात नोंदणीकृत.",
    },
    quickOptions: {
      en: ["Yes, school student", "Yes, college student", "No students in family"],
      hi: ["हाँ, स्कूल छात्र", "हाँ, कॉलेज छात्र", "परिवार में कोई छात्र नहीं"],
      mr: ["होय, शालेय विद्यार्थी", "होय, महाविद्यालयीन विद्यार्थी", "कुटुंबात विद्यार्थी नाही"],
    },
  },
  {
    key: "land",
    question: {
      en: "Do you own agricultural land?",
      hi: "क्या आपके पास कृषि भूमि है?",
      mr: "तुमच्याकडे शेतजमीन आहे का?",
    },
    subtext: {
      en: "Any farmland or cultivated land owned by family.",
      hi: "परिवार के स्वामित्व वाली कोई भी कृषि भूमि।",
      mr: "कुटुंबाच्या मालकीची कोणतीही शेतजमीन.",
    },
    quickOptions: {
      en: ["Yes, small farm (< 2 hectares)", "Yes, large farm", "No land owned"],
      hi: ["हाँ, छोटा खेत (< 2 हेक्टेयर)", "हाँ, बड़ा खेत", "कोई ज़मीन नहीं"],
      mr: ["होय, छोटे शेत (< 2 हेक्टर)", "होय, मोठे शेत", "जमीन नाही"],
    },
  },
  {
    key: "state",
    question: {
      en: "Which state do you live in?",
      hi: "आप किस राज्य में रहते हैं?",
      mr: "तुम्ही कोणत्या राज्यात राहता?",
    },
    subtext: {
      en: "Your current state of residence in India.",
      hi: "भारत में आपका वर्तमान निवास राज्य।",
      mr: "भारतातील तुमचे सध्याचे वास्तव्याचे राज्य.",
    },
    quickOptions: {
      en: ["Maharashtra", "Uttar Pradesh", "Bihar", "Karnataka", "Other"],
      hi: ["महाराष्ट्र", "उत्तर प्रदेश", "बिहार", "कर्नाटक", "अन्य"],
      mr: ["महाराष्ट्र", "उत्तर प्रदेश", "बिहार", "कर्नाटक", "इतर"],
    },
  },
];

export default function IntakePage() {
  const router = useRouter();
  const { language, t } = useLanguage();

  const [sessionId] = useState(() => `session-${Date.now()}`);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const qObj = MULTILINGUAL_QUESTIONS[0];
    const initialQText = qObj.question[language] || qObj.question.en;
    setMessages([
      {
        id: "q-0",
        sender: "bot",
        text: initialQText,
      },
    ]);
  }, [language]);

  const handleTranscript = useCallback((text: string) => {
    setInputValue(text);
  }, []);

  const {
    isListening,
    isTranscribing,
    isSupported,
    errorMsg,
    isSpeaking,
    toggleListening,
    speakText,
    clearError,
  } = useVoiceInput({
    language,
    onTranscript: handleTranscript,
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentStepIndex, isLoading, isListening, isTranscribing]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isLoading) return;

    clearError();
    const userMsgId = `user-${Date.now()}`;
    const newMessages: ChatMessage[] = [
      ...messages,
      { id: userMsgId, sender: "user", text },
    ];

    setMessages(newMessages);
    setInputValue("");
    setIsLoading(true);

    try {
      const res = await sendChatMessage(sessionId, text, language);

      if (res.is_complete || currentStepIndex >= MULTILINGUAL_QUESTIONS.length - 1) {
        setIsLoading(false);
        setTimeout(() => {
          router.push("/results");
        }, 500);
      } else {
        const nextIndex = currentStepIndex + 1;
        setCurrentStepIndex(nextIndex);
        const nextQObj = MULTILINGUAL_QUESTIONS[nextIndex];
        const nextText =
          res.response_text || nextQObj.question[language] || nextQObj.question.en;

        setMessages([
          ...newMessages,
          {
            id: `q-${nextIndex}`,
            sender: "bot",
            text: nextText,
          },
        ]);
        setIsLoading(false);
      }
    } catch {
      setIsLoading(false);
      const nextIndex = Math.min(MULTILINGUAL_QUESTIONS.length - 1, currentStepIndex + 1);
      setCurrentStepIndex(nextIndex);
      if (nextIndex === MULTILINGUAL_QUESTIONS.length - 1) {
        router.push("/results");
      }
    }
  };

  const currentQ = MULTILINGUAL_QUESTIONS[currentStepIndex];
  const langLabelMap: Record<SupportedLanguage, string> = {
    en: "English",
    hi: "Hindi (हिंदी)",
    mr: "Marathi (मराठी)",
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-5.5rem)] max-w-3xl mx-auto relative pb-36 sm:pb-32 w-full overflow-x-hidden">
      {/* Top Progress bar */}
      <div className="sticky top-14 sm:top-16 z-30 bg-background/95 backdrop-blur-md py-2 border-b border-border mb-4 w-full">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <ProgressBar currentStep={currentStepIndex + 1} totalSteps={MULTILINGUAL_QUESTIONS.length} />
          </div>
          <div className="text-[10px] sm:text-[11px] font-bold text-accent px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-accent/10 shrink-0 border border-accent/20">
            Gemini Audio
          </div>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 space-y-4 px-0.5 overflow-y-auto w-full">
        {messages.map((msg) => {
          if (msg.sender === "user") {
            return (
              <div key={msg.id} className="flex justify-end w-full">
                <div className="max-w-[85%] sm:max-w-[75%] bg-accent text-white px-3.5 sm:px-4 py-2.5 rounded-2xl rounded-tr-none text-sm font-medium shadow-sm break-words">
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex gap-2 sm:gap-3 items-start w-full overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                <Bot className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0 max-w-[calc(100%-2.5rem)] bg-card border border-border p-3 sm:p-4 rounded-2xl rounded-tl-none shadow-sm space-y-2 relative group">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-primary text-sm sm:text-base leading-snug break-words">{msg.text}</p>
                  <button
                    onClick={() => speakText(msg.text)}
                    className="p-1.5 rounded-lg bg-muted text-secondary hover:bg-accent hover:text-white transition-colors shrink-0"
                    title={`Listen in ${langLabelMap[language]}`}
                    aria-label="Read question aloud"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {currentQ && msg.text.includes(currentQ.question[language]?.substring(0, 10) || "") && (
                  <p className="text-xs text-muted-foreground break-words">{currentQ.subtext[language] || currentQ.subtext.en}</p>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-2 sm:gap-3 items-start w-full">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              <Bot className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0 bg-card border border-border px-4 py-3 rounded-2xl rounded-tl-none shadow-sm text-xs text-muted-foreground animate-pulse">
              Analyzing criteria with YojanaMitra LangGraph agent in {langLabelMap[language]}...
            </div>
          </div>
        )}

        {/* Quick Option Pills */}
        {!isLoading && currentQ && (
          <div className="pl-0 sm:pl-10 pt-1 flex flex-wrap gap-1.5 sm:gap-2 w-full">
            {(currentQ.quickOptions[language] || currentQ.quickOptions.en).map((opt) => (
              <button
                key={opt}
                onClick={() => handleSend(opt)}
                className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-card border border-accent/40 text-accent text-xs font-semibold hover:bg-accent hover:text-white transition-all shadow-sm focus-visible:ring-2 focus-visible:ring-accent"
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Non-blocking Dismissible Status & Error Notice */}
      {(isListening || isTranscribing || errorMsg) && (
        <div className="fixed bottom-24 lg:bottom-20 left-0 right-0 z-40 px-3 sm:px-4 pointer-events-none">
          <div className="max-w-2xl mx-auto space-y-2 pointer-events-auto">
            {errorMsg && (
              <div className="bg-card border border-destructive/40 text-destructive text-xs p-3 rounded-xl flex items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-destructive" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  onClick={clearError}
                  className="p-1 rounded-md hover:bg-muted text-muted-foreground shrink-0"
                  aria-label="Dismiss notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {isTranscribing && (
              <div className="bg-accent text-white text-xs p-3 rounded-xl flex items-center gap-2 shadow-lg animate-pulse motion-reduce:animate-none">
                <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none shrink-0" />
                <span className="font-semibold">Transcribing audio via Gemini 2.0 Flash ({langLabelMap[language]})...</span>
              </div>
            )}

            {isListening && !isTranscribing && (
              <div className="bg-destructive text-white text-xs p-3 rounded-xl flex items-center justify-between gap-3 shadow-lg animate-pulse motion-reduce:animate-none">
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 shrink-0" />
                  <span className="font-semibold">Recording audio ({langLabelMap[language]})... Tap mic to stop</span>
                </div>
                <button
                  onClick={toggleListening}
                  className="text-[11px] font-bold underline px-2 py-0.5 rounded bg-white/20 hover:bg-white/30 shrink-0"
                >
                  Stop
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fixed Bottom Input Bar using dvh and pb-safe */}
      <div className="fixed bottom-16 lg:bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-md border-t border-border p-2.5 sm:p-3 pb-safe w-full max-w-full overflow-hidden">
        <div className="max-w-3xl mx-auto flex items-center gap-2 w-full px-1">
          {isSupported ? (
            <MicButton
              isListening={isListening}
              isTranscribing={isTranscribing}
              isSpeaking={isSpeaking}
              onToggle={toggleListening}
            />
          ) : (
            <div className="text-[11px] text-muted-foreground bg-muted px-2.5 py-1 rounded-lg">
              Voice input unavailable — please type your answer
            </div>
          )}

          <div className="flex-1 flex items-center gap-2 bg-muted/60 border border-border rounded-xl px-3 py-1.5 focus-within:border-accent">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={
                isTranscribing
                  ? "Transcribing with Gemini..."
                  : isListening
                  ? "Recording audio... Tap mic when done"
                  : t("speakOrType")
              }
              className="w-full bg-transparent text-sm text-foreground focus:outline-none placeholder:text-muted-foreground min-h-[40px]"
              disabled={isLoading || isTranscribing}
            />
            <button
              onClick={() => handleSend()}
              disabled={!inputValue.trim() || isLoading || isTranscribing}
              className="w-10 h-10 rounded-xl bg-accent text-white flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent/90 transition-colors focus-visible:ring-2 focus-visible:ring-accent shadow-sm"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
