"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  IconSparkles,
  IconTrendingUp,
  IconCoin,
  IconFlame,
  IconAlertTriangle,
  IconShieldCheck,
  IconBuildingStore,
  IconSettings,
} from "@tabler/icons-react";
import { MerchantProfile } from "@/lib/api";
import { useMerchant } from "@/lib/MerchantContext";
import { MerchantSettingsModal } from "./MerchantSettingsModal";

interface PlanGoalDialogProps {
  open: boolean;
  initialSpend?: number;
  profile?: MerchantProfile;
  onUpdateProfile?: (updated: MerchantProfile) => void;
  onOpenChange?: (open: boolean) => void;
  onSubmit: (spend: number, targetType: "spend" | "revenue") => void;
}

export function PlanGoalDialog({
  open,
  initialSpend = 3400,
  profile: propProfile,
  onUpdateProfile: propOnUpdateProfile,
  onOpenChange,
  onSubmit,
}: PlanGoalDialogProps) {
  const merchant = useMerchant();
  const profile = propProfile ?? merchant.profile;
  const onUpdateProfile = propOnUpdateProfile ?? merchant.updateProfile;

  const [targetType, setTargetType] = useState<"spend" | "revenue">("spend");
  const [value, setValue] = useState<string>(String(initialSpend));

  // Moo Ping unit economics: ~1.7x revenue multiplier, ฿5,000 spend / 40kg pork limit (~฿125/kg)
  const smartRatio = 1.7;
  const demandCeilingSpend = 5000;
  const demandCeilingSales = 9000;

  useEffect(() => {
    if (open) {
      setValue(String(initialSpend));
      setTargetType("spend");
    }
  }, [open, initialSpend]);

  const numericValue = parseInt(value, 10) || 0;

  // Real-time bidirectional conversion
  const projectedRevenue =
    targetType === "spend"
      ? numericValue <= demandCeilingSpend
        ? Math.round(numericValue * smartRatio)
        : Math.round(demandCeilingSales + Math.sqrt(numericValue - demandCeilingSpend) * 15)
      : numericValue;

  const derivedSpend =
    targetType === "revenue"
      ? Math.max(500, Math.min(demandCeilingSpend, Math.round(numericValue / smartRatio)))
      : Math.min(demandCeilingSpend, numericValue);

  const effectiveSpend = targetType === "spend" ? numericValue : derivedSpend;
  const porkKg = Math.max(5, Math.round(effectiveSpend / 125));

  // Area demand guard detection
  const isExceedingDemand =
    targetType === "spend"
      ? numericValue > demandCeilingSpend
      : numericValue > demandCeilingSales;

  const handleSelectPreset = (spendAmount: number) => {
    if (targetType === "spend") {
      setValue(String(spendAmount));
    } else {
      const sales = Math.round(spendAmount * smartRatio);
      setValue(String(sales));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isExceedingDemand) {
      // Guard: strictly cap to area demand limit to protect vendor from food spoilage
      onSubmit(demandCeilingSpend, targetType);
    } else {
      const finalSpend = Math.max(500, Math.min(demandCeilingSpend, effectiveSpend || initialSpend));
      onSubmit(finalSpend, targetType);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        // Prevent closing the dialog without submitting
        if (!nextOpen) return;
        onOpenChange?.(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md p-5 rounded-3xl" showCloseButton={false}>
        <div className="space-y-4">
          <DialogHeader className="text-left space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
                <IconSparkles size={12} className="text-amber-500" />
                <span>AI Suggested</span>
              </span>

              <MerchantSettingsModal
                profile={profile}
                onSave={onUpdateProfile}
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5 text-xs px-2.5 rounded-full border-border/80 hover:bg-muted font-medium shrink-0 max-w-[170px]"
                    title="View & edit shop profile"
                  >
                    <IconBuildingStore size={13} className="text-primary shrink-0" />
                    <span className="truncate">{profile.name}</span>
                    <IconSettings size={12} className="text-muted-foreground shrink-0 ml-0.5" />
                  </Button>
                }
              />
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight">
              What is your goal for today?
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Defaulted to <strong className="text-foreground">Smart - 27 kg (฿3,400)</strong> based on past sales performance and morning commuter train rush.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Toggle Type: Spend vs Expected Sales */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-muted/60 rounded-2xl border border-border/60">
            <button
              type="button"
              onClick={() => {
                setTargetType("spend");
                setValue(String(effectiveSpend || 3400));
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                targetType === "spend"
                  ? "bg-card text-foreground shadow-xs font-bold border border-border/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <IconCoin size={14} />
              <span>Spend Budget</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetType("revenue");
                setValue(String(projectedRevenue || 5800));
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                targetType === "revenue"
                  ? "bg-card text-emerald-600 dark:text-emerald-400 shadow-xs font-bold border border-border/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <IconTrendingUp size={14} />
              <span>Expected Sales</span>
            </button>
          </div>

          {/* Big Number Input Field */}
          <div className="rounded-2xl border border-border/80 bg-muted/20 p-4 text-center space-y-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
              {targetType === "spend" ? "Today's Ingredient Budget" : "Today's Target Revenue"}
            </span>

            <div className="flex items-center justify-center gap-1">
              <span className="font-mono text-2xl font-bold text-muted-foreground">฿</span>
              <input
                type="number"
                min={500}
                max={targetType === "spend" ? 10000 : 18000}
                step={100}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoFocus
                className="font-mono text-3xl sm:text-4xl font-extrabold text-foreground bg-transparent text-center focus:outline-none w-36 sm:w-44"
              />
            </div>

            {/* Cross-calculated preview & Kitchen Reality */}
            <div className="pt-1 space-y-0.5">
              {targetType === "spend" ? (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  → Est. Revenue: <span className="font-mono font-bold">฿{projectedRevenue.toLocaleString()}</span> (~1.7x return)
                </p>
              ) : (
                <p className="text-xs text-primary font-medium">
                  → Required Budget: <span className="font-mono font-bold">฿{derivedSpend.toLocaleString()}</span>
                </p>
              )}
              <p className="text-[11px] text-muted-foreground font-mono">
                🍢 Preps ~<strong className="text-foreground">{porkKg} kg</strong> pork (~{porkKg * 22} skewers)
              </p>
            </div>

            {/* Real-time Area Demand Guard Alert */}
            {isExceedingDemand && (
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-left space-y-1 animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                    <IconAlertTriangle size={15} className="text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Area Demand Guard</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setValue(String(targetType === "spend" ? demandCeilingSpend : demandCeilingSales));
                    }}
                    className="text-[10px] font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 px-2 py-0.5 rounded-md shadow-2xs transition-colors shrink-0"
                  >
                    Cap to ฿{(targetType === "spend" ? demandCeilingSpend : demandCeilingSales).toLocaleString()}
                  </button>
                </div>
                <p className="text-[11px] text-amber-900/90 dark:text-amber-200/90 leading-snug">
                  {targetType === "spend"
                    ? `Station morning footfall caps at ฿${demandCeilingSpend.toLocaleString()} spend (~140 commuters / 40kg pork limit). Prepping more risks leftover spoilage!`
                    : `Station demand ceiling is ฿${demandCeilingSales.toLocaleString()} sales (~140 commuters during 06:00–10:00). Targeting higher exceeds local rush!`}
                </p>
              </div>
            )}
          </div>

          {/* 1-Tap Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground font-semibold px-0.5">
              <span>Quick Presets</span>
              <span className="text-[10px] text-muted-foreground/80">Tap to select</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleSelectPreset(2500)}
                className={`py-2 px-2 rounded-xl text-center border transition-all text-xs ${
                  effectiveSpend === 2500
                    ? "border-primary bg-primary/10 font-bold"
                    : "border-border/60 bg-card hover:bg-muted/40"
                }`}
              >
                <div className="font-mono font-bold">฿2,500</div>
                <div className="text-[10px] text-muted-foreground font-medium">Safe - 20 kg</div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset(3400)}
                className={`py-2 px-2 rounded-xl text-center border transition-all text-xs relative ${
                  effectiveSpend === 3400
                    ? "border-amber-500 bg-amber-500/10 font-bold ring-1 ring-amber-500/40 shadow-xs"
                    : "border-border/60 bg-card hover:bg-muted/40"
                }`}
              >
                <div className="font-mono font-bold text-amber-700 dark:text-amber-400 flex items-center justify-center gap-0.5">
                  <span>฿3,400</span>
                  <span className="text-[9px]">⭐</span>
                </div>
                <div className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Smart - 27 kg</div>
                <div className="text-[9px] text-muted-foreground leading-none mt-0.5">AI Suggest</div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset(5000)}
                className={`py-2 px-2 rounded-xl text-center border transition-all text-xs ${
                  effectiveSpend === 5000
                    ? "border-primary bg-primary/10 font-bold"
                    : "border-border/60 bg-card hover:bg-muted/40"
                }`}
              >
                <div className="font-mono font-bold flex items-center justify-center gap-0.5">
                  <IconFlame size={11} className="text-amber-500" />
                  <span>฿5,000</span>
                </div>
                <div className="text-[10px] text-muted-foreground font-medium">Max - 40 kg</div>
              </button>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-col gap-2 pt-2">
            <Button
              type="submit"
              className={`w-full h-11 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-md transition-all text-sm ${
                isExceedingDemand
                  ? "bg-amber-500 hover:bg-amber-600 text-amber-950 shadow-amber-500/25"
                  : "shadow-primary/20"
              }`}
            >
              {isExceedingDemand ? (
                <>
                  <IconShieldCheck size={16} />
                  <span>Cap to Area Max (฿5,000 · 40 kg) & Continue</span>
                </>
              ) : (
                <>
                  <IconSparkles size={16} />
                  <span>Generate Plans (Smart - {porkKg} kg)</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </div>
    </DialogContent>
    </Dialog>
  );
}
