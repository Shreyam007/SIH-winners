"use client";

import React from "react";
import { Mic, AudioWaveform, Volume2, Loader2 } from "lucide-react";

interface MicButtonProps {
  isListening: boolean;
  isTranscribing?: boolean;
  isSpeaking?: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export default function MicButton({
  isListening,
  isTranscribing,
  isSpeaking,
  onToggle,
  disabled,
}: MicButtonProps) {
  return (
    <div className="relative flex items-center justify-center shrink-0">
      {/* Animated pulse rings when recording audio */}
      {isListening && (
        <>
          <span className="absolute w-16 h-16 rounded-full bg-accent/40 animate-ping motion-reduce:hidden pointer-events-none" />
          <span className="absolute w-20 h-20 rounded-full bg-accent/20 animate-pulse motion-reduce:hidden pointer-events-none" />
        </>
      )}

      <button
        type="button"
        onClick={onToggle}
        disabled={disabled || isTranscribing}
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-all transform active:scale-95 focus-visible:ring-4 focus-visible:ring-accent ${
          isTranscribing
            ? "bg-accent/80 scale-105 cursor-wait"
            : isListening
            ? "bg-destructive scale-105 shadow-destructive/40"
            : isSpeaking
            ? "bg-status-approved-fg animate-bounce motion-reduce:animate-none"
            : "bg-accent hover:bg-accent/90 shadow-accent/30"
        } ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
        aria-label={
          isTranscribing
            ? "Transcribing audio..."
            : isListening
            ? "Recording audio... Tap to stop"
            : "Tap to record voice answer"
        }
        title={
          isTranscribing
            ? "Transcribing with Gemini 2.0 Flash..."
            : isListening
            ? "Recording audio... Tap to stop & transcribe"
            : "Tap mic to speak your answer"
        }
      >
        {isTranscribing ? (
          <Loader2 className="w-7 h-7 animate-spin motion-reduce:animate-none" />
        ) : isListening ? (
          <AudioWaveform className="w-7 h-7 animate-pulse motion-reduce:animate-none" />
        ) : isSpeaking ? (
          <Volume2 className="w-7 h-7" />
        ) : (
          <Mic className="w-7 h-7" />
        )}
      </button>
    </div>
  );
}
