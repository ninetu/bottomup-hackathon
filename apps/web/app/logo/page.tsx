"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconSparkles, IconArrowRight, IconTrendingUp } from "@tabler/icons-react";

export default function LogoSplashPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // 2 second total duration as requested by user
    const durationMs = 2000;
    const intervalMs = 50;
    const step = (intervalMs / durationMs) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + step);
      });
    }, intervalMs);

    const redirectTimer = setTimeout(() => {
      router.replace("/plan");
    }, durationMs);

    return () => {
      clearInterval(timer);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  const handleSkip = () => {
    router.replace("/plan");
  };

  return (
    <div
      onClick={handleSkip}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-background p-6 select-none cursor-pointer overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top skip affordance */}
      <div className="w-full flex justify-end pt-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1 px-3 py-1.5 rounded-full bg-muted/40 border border-border/50 transition-colors"
        >
          <span>Skip</span>
          <IconArrowRight size={13} />
        </button>
      </div>

      {/* Center Brand Hero */}
      <div className="flex flex-col items-center text-center max-w-xs space-y-4 animate-in fade-in zoom-in-95 duration-700">
        {/* Logo Icon Mark */}
        <div className="relative">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-primary via-primary to-emerald-500 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/25">
            <IconTrendingUp size={44} stroke={2.5} />
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-500 text-amber-950 flex items-center justify-center shadow-md">
            <IconSparkles size={16} stroke={2.5} />
          </div>
        </div>

        {/* Brand Name & Tagline */}
        <div className="space-y-1.5">
          <h1 className="text-3xl font-black tracking-tight text-foreground font-mono">
            BottomUp
          </h1>
          <p className="text-sm font-semibold text-foreground/90 leading-snug">
            Simulate tomorrow. Decide what matters today.
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Smart morning planning & live rush assistance for street food vendors.
          </p>
        </div>
      </div>

      {/* Bottom Progress & Loading Indicator */}
      <div className="w-full max-w-xs space-y-2 pb-6">
        <div className="w-full bg-muted/50 rounded-full h-1.5 overflow-hidden border border-border/40">
          <div
            className="bg-gradient-to-r from-primary to-emerald-500 h-full rounded-full transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] font-mono text-muted-foreground">
          <span>Starting up...</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>
    </div>
  );
}
