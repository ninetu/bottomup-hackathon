"use client";

import React, { useEffect, useState } from "react";
import { IconSparkles, IconTrendingUp, IconCpu, IconToolsKitchen2 } from "@tabler/icons-react";

interface PlanSparkleAnimationProps {
  spend: number;
  onComplete: () => void;
  durationMs?: number;
}

export function PlanSparkleAnimation({
  spend,
  onComplete,
  durationMs = 1500,
}: PlanSparkleAnimationProps) {
  const [phase, setPhase] = useState<number>(0);

  useEffect(() => {
    const p1 = setTimeout(() => setPhase(1), durationMs * 0.3);
    const p2 = setTimeout(() => setPhase(2), durationMs * 0.65);
    const finish = setTimeout(() => onComplete(), durationMs);

    return () => {
      clearTimeout(p1);
      clearTimeout(p2);
      clearTimeout(finish);
    };
  }, [durationMs, onComplete]);

  // Multiple spark particles radiating around center
  const sparks = [
    { top: "25%", left: "30%", delay: "0ms", scale: "scale-100", size: 18, color: "text-amber-400" },
    { top: "20%", left: "65%", delay: "150ms", scale: "scale-125", size: 24, color: "text-emerald-400" },
    { top: "68%", left: "22%", delay: "300ms", scale: "scale-90", size: 16, color: "text-primary" },
    { top: "72%", left: "75%", delay: "100ms", scale: "scale-110", size: 20, color: "text-amber-300" },
    { top: "42%", left: "15%", delay: "200ms", scale: "scale-75", size: 14, color: "text-emerald-300" },
    { top: "38%", left: "82%", delay: "250ms", scale: "scale-95", size: 18, color: "text-amber-400" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-md p-6 select-none animate-in fade-in duration-300">
      {/* Ambient glowing bursts */}
      <div className="absolute w-72 h-72 rounded-full bg-primary/20 blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute w-60 h-60 rounded-full bg-emerald-500/20 blur-3xl animate-pulse pointer-events-none delay-150" />
      <div className="absolute w-48 h-48 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />

      {/* Sparkling Floating Particles */}
      {sparks.map((s, idx) => (
        <div
          key={idx}
          className={`absolute ${s.color} animate-bounce transition-all`}
          style={{
            top: s.top,
            left: s.left,
            animationDuration: "1.2s",
            animationDelay: s.delay,
          }}
        >
          <IconSparkles size={s.size} className="animate-spin" style={{ animationDuration: "3s" }} />
        </div>
      ))}

      {/* Central Sparkling Core */}
      <div className="relative flex flex-col items-center text-center max-w-xs space-y-5">
        {/* Animated Rings & Icon Mark */}
        <div className="relative flex items-center justify-center">
          {/* Outer glowing pulsing halo */}
          <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-amber-400 via-primary to-emerald-400 opacity-30 blur-md animate-ping" style={{ animationDuration: "1.8s" }} />

          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-primary via-primary/90 to-emerald-500 flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/40 border border-primary-foreground/20">
            <IconSparkles size={52} stroke={2.2} className="animate-pulse text-amber-300" />
          </div>

          <div className="absolute -bottom-1 -right-1 w-9 h-9 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center shadow-lg animate-bounce">
            <IconToolsKitchen2 size={20} stroke={2.5} />
          </div>
        </div>

        {/* Dynamic Status Text */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/80 border border-border/80 text-xs font-mono font-bold text-foreground">
            <span>Budget:</span>
            <span className="text-primary font-bold">฿{spend.toLocaleString()}</span>
          </div>

          <h3 className="text-xl font-extrabold tracking-tight text-foreground">
            {phase === 0 && "Simulating Commuter Rush..."}
            {phase === 1 && "Running OR-Tools Knapsack..."}
            {phase === 2 && "Strategies Ready! ✨"}
          </h3>

          <p className="text-xs text-muted-foreground min-h-[1.5rem] transition-all duration-300">
            {phase === 0 && "Checking BTS Ari morning footfall & weather trends..."}
            {phase === 1 && "Optimizing pork batches, sticky rice & cash protection..."}
            {phase === 2 && "Calculated Safe, Smart, and Max morning plans!"}
          </p>
        </div>

        {/* Shimmering Progress Bar */}
        <div className="w-48 bg-muted/60 rounded-full h-1.5 overflow-hidden border border-border/60">
          <div
            className="bg-gradient-to-r from-amber-400 via-primary to-emerald-400 h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: phase === 0 ? "35%" : phase === 1 ? "75%" : "100%" }}
          />
        </div>
      </div>
    </div>
  );
}
