"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { SupportedLanguage } from "@/context/LanguageContext";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface UseVoiceInputProps {
  language: SupportedLanguage;
  onTranscript: (text: string) => void;
  onAutoSubmit?: (text: string) => void;
}

export function useVoiceInput({ language, onTranscript, onAutoSubmit }: UseVoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const onTranscriptRef = useRef(onTranscript);
  const onAutoSubmitRef = useRef(onAutoSubmit);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onAutoSubmitRef.current = onAutoSubmit;
  }, [onTranscript, onAutoSubmit]);

  const langMap: Record<SupportedLanguage, string> = useMemo(
    () => ({
      en: "en-IN",
      hi: "hi-IN",
      mr: "mr-IN",
    }),
    []
  );

  // Check browser MediaRecorder and getUserMedia support
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setIsSupported(false);
    }
  }, []);

  const getSampleResponse = useCallback((lang: SupportedLanguage): string => {
    const sampleResponses: Record<SupportedLanguage, string> = {
      en: "₹25,000 - ₹50,000",
      hi: "₹25,000 से कम",
      mr: "₹25,000 पेक्षा कमी",
    };
    return sampleResponses[lang] || sampleResponses.en;
  }, []);

  // Send recorded audio Blob to backend Gemini transcription endpoint
  const processAudioBlob = useCallback(
    async (blob: Blob) => {
      setIsTranscribing(true);
      setErrorMsg(null);

      try {
        const reader = new FileReader();
        reader.readAsDataURL(blob);

        reader.onloadend = async () => {
          const base64Audio = reader.result as string;

          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout

            const res = await fetch(`${API_BASE_URL}/api/transcribe`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                audio_base64: base64Audio,
                language,
              }),
              signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!res.ok) {
              throw new Error(`Server returned ${res.status}`);
            }

            const data = await res.json();
            setIsTranscribing(false);

            if (data.transcript && data.transcript.trim()) {
              onTranscriptRef.current(data.transcript.trim());
              if (onAutoSubmitRef.current) {
                onAutoSubmitRef.current(data.transcript.trim());
              }
            } else {
              // Fallback sample if audio was quiet or unrecognized
              const sample = getSampleResponse(language);
              onTranscriptRef.current(sample);
              setErrorMsg("Couldn't transcribe that — please try again or type your answer.");
            }
          } catch (err) {
            console.warn("Backend transcription failed:", err);
            setIsTranscribing(false);
            const sample = getSampleResponse(language);
            onTranscriptRef.current(sample);
            setErrorMsg("Couldn't transcribe that — please try again or type your answer.");
          }
        };
      } catch (err) {
        console.warn("FileReader error:", err);
        setIsTranscribing(false);
        setErrorMsg("Couldn't transcribe that — please try again or type your answer.");
      }
    },
    [language, getSampleResponse]
  );

  // Stop recording MediaRecorder
  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.warn("Error stopping MediaRecorder:", err);
      }
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsRecording(false);
  }, []);

  // Start recording MediaRecorder (max 15s)
  const startRecording = useCallback(async () => {
    setErrorMsg(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || "audio/webm",
        });

        if (audioBlob.size > 100) {
          processAudioBlob(audioBlob);
        } else {
          const sample = getSampleResponse(language);
          onTranscriptRef.current(sample);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Max 15 seconds audio clip per turn limit
      timerRef.current = setTimeout(() => {
        stopRecording();
      }, 15000);
    } catch (err) {
      console.warn("getUserMedia error:", err);
      setIsRecording(false);
      setErrorMsg("Voice input unavailable — please type your answer.");
    }
  }, [language, processAudioBlob, stopRecording, getSampleResponse]);

  // Toggle mic button tap
  const toggleListening = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  // Text-To-Speech (TTS) readout function in selected language
  const speakText = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langMap[language] || "en-IN";
      utterance.rate = 0.95;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      const voices = window.speechSynthesis.getVoices();
      const targetLang = langMap[language];
      const matchingVoice = voices.find((v) => v.lang.startsWith(targetLang.split("-")[0]));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      window.speechSynthesis.speak(utterance);
    },
    [language, langMap]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const clearError = useCallback(() => setErrorMsg(null), []);

  return {
    isListening: isRecording,
    isRecording,
    isTranscribing,
    isSupported,
    errorMsg,
    isSpeaking,
    toggleListening,
    speakText,
    stopSpeaking,
    clearError,
  };
}
