"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, Lock, ArrowRight, CheckCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [phone, setPhone] = useState("9876543210");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
    }, 600);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login(`+91 ${phone}`, "Rajesh Patil");
      router.push("/");
    }, 600);
  };

  return (
    <div className="max-w-md mx-auto py-6 sm:py-10 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-primary">Login to YojanaMitra</h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Enter your mobile number to receive a one-time password (OTP)
        </p>
      </div>

      <div className="bg-card border border-border p-5 sm:p-8 rounded-2xl shadow-sm space-y-4">
        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary block">
                Mobile Number
              </label>
              <div className="flex items-center gap-2 bg-muted/60 border border-border rounded-xl px-3.5 py-2.5 focus-within:border-accent">
                <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="text-sm font-semibold text-secondary">+91</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none font-mono"
                  maxLength={10}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || phone.length < 10}
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-accent text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm hover:bg-accent/90 disabled:opacity-50 transition-all"
            >
              <span>{loading ? "Sending OTP..." : "Get OTP Code"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary block">
                Enter 6-Digit OTP sent to +91 {phone}
              </label>
              <div className="flex items-center gap-2 bg-muted/60 border border-border rounded-xl px-3.5 py-2.5 focus-within:border-accent">
                <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full bg-transparent text-sm text-foreground focus:outline-none font-mono tracking-widest text-center"
                  maxLength={6}
                  required
                />
              </div>
              <p className="text-[11px] text-muted-foreground text-center pt-1">
                Demo OTP Code: <span className="font-bold text-accent font-mono">123456</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length < 4}
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-accent text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm hover:bg-accent/90 disabled:opacity-50 transition-all"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{loading ? "Verifying..." : "Verify OTP & Continue"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
