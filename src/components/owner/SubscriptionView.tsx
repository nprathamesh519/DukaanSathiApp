import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import { Check, ShieldAlert, Sparkles, Award } from "lucide-react";

interface SubscriptionViewProps {
  shopId: string;
}

export function SubscriptionView({ shopId }: SubscriptionViewProps) {
  const { t } = useI18n();
  const [currentPlan, setCurrentPlan] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(`dukaansathi.plan.${shopId}`) || "Free Trial";
    }
    return "Free Trial";
  });

  const [trialStart, setTrialStart] = useState<string | null>(null);

  useEffect(() => {
    fetchShopTrial();
  }, [shopId]);

  async function fetchShopTrial() {
    const { data } = await supabase
      .from("shops")
      .select("trial_started_at")
      .eq("id", shopId)
      .maybeSingle();
    if (data) {
      setTrialStart(data.trial_started_at);
    }
  }

  const trialDaysLeft = trialStart
    ? Math.max(
        0,
        14 - Math.floor((Date.now() - new Date(trialStart).getTime()) / (1000 * 60 * 60 * 24)),
      )
    : 14;

  const plans = [
    {
      name: "Free Trial",
      price: "₹0",
      duration: "14 Days",
      features: [
        "Max 5 Menu Items",
        "Max 3 Physical Tables",
        "Basic POS Counter Billing",
        "No AI Insights",
      ],
    },
    {
      name: "Basic",
      price: "₹499",
      duration: "Month",
      features: [
        "Max 20 Menu Items",
        "Max 10 Physical Tables",
        "UPI & Cash Billing",
        "No AI Insights",
      ],
    },
    {
      name: "Professional",
      price: "₹999",
      duration: "Month",
      features: [
        "Unlimited Menu Items",
        "Unlimited Tables",
        "Voice Billing & Offline POS",
        "AI Insights Dashboard",
        "Thermal Printer Tickets",
      ],
    },
    {
      name: "Enterprise",
      price: "₹2499",
      duration: "Month",
      features: [
        "Unlimited Everything",
        "Premium Dedicated Printing Support",
        "Multilingual Voice Control",
        "Priority 24/7 Support Manager",
      ],
    },
  ];

  function handleSelectPlan(planName: string) {
    localStorage.setItem(`dukaansathi.plan.${shopId}`, planName);
    setCurrentPlan(planName);
    toast.success(`Upgraded to ${planName} successfully!`);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">Subscription Plans</h2>
      </div>

      {/* Plan Status Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.5_0.18_25)] p-5 text-primary-foreground shadow-lg flex justify-between items-center">
        <div className="space-y-1">
          <div className="text-xs uppercase font-extrabold tracking-wider opacity-90">
            Current Active Plan
          </div>
          <div className="text-2xl font-bold flex items-center gap-2">
            <Award className="h-6 w-6 text-amber-300 animate-bounce" /> {currentPlan}
          </div>
          {currentPlan === "Free Trial" && (
            <p className="text-xs text-white/80 font-medium">
              Your 14-day trial has {trialDaysLeft} days left.
            </p>
          )}
        </div>
        <div className="bg-white/10 px-4 py-2 rounded-xl text-center">
          <div className="text-xs font-semibold uppercase">Status</div>
          <div className="text-sm font-bold text-emerald-300">Active</div>
        </div>
      </div>

      {/* List of pricing options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plans.map((p) => {
          const isActive = currentPlan === p.name;
          return (
            <div
              key={p.name}
              className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 shadow-sm bg-card transition hover:shadow-md ${
                isActive ? "border-primary ring-2 ring-primary/20" : "border-border"
              }`}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-extrabold text-lg text-foreground flex items-center gap-1.5">
                    {p.name} {isActive && <Sparkles className="h-4 w-4 text-primary" />}
                  </h3>
                  {isActive && (
                    <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-bold">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-foreground">{p.price}</span>
                  <span className="text-xs text-muted-foreground">/ {p.duration}</span>
                </div>
                <ul className="space-y-2 pt-2 text-xs text-muted-foreground font-medium">
                  {p.features.map((feat, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => handleSelectPlan(p.name)}
                disabled={isActive}
                className={`w-full h-10 rounded-xl font-bold text-xs transition active:scale-98 ${
                  isActive
                    ? "bg-secondary text-muted-foreground cursor-default"
                    : "bg-primary text-primary-foreground hover:opacity-90"
                }`}
              >
                {isActive ? "Active Plan" : `Upgrade to ${p.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
