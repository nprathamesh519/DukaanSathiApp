import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import { UserPlus, Trash2, Check, X, ShieldCheck } from "lucide-react";

import { QRCodeSVG } from "qrcode.react";

interface WaitersInviteProps {
  shopId: string;
  slug: string;
}

export function WaitersInvite({ shopId, slug }: WaitersInviteProps) {
  const { t } = useI18n();
  const [phone, setPhone] = useState("");
  const [waiters, setWaiters] = useState<any[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWaiters();
    fetchPendingApprovals();
  }, [shopId]);

  async function fetchWaiters() {
    const { data, error } = await supabase
      .from("shop_members")
      .select("id, invited_phone, accepted_at, is_active, user_id, staff:staff(staff_name)")
      .eq("shop_id", shopId)
      .eq("role", "waiter")
      .eq("is_active", true);

    if (error) {
      console.error(error);
    } else {
      setWaiters(data || []);
    }
  }

  async function fetchPendingApprovals() {
    const { data, error } = await supabase
      .from("shop_members")
      .select("id, invited_phone, accepted_at, is_active, staff:staff(id, staff_name)")
      .eq("shop_id", shopId)
      .eq("role", "waiter")
      .is("accepted_at", null)
      .eq("is_active", false);

    if (error) {
      console.error(error);
    } else {
      setPendingApprovals(data || []);
    }
  }

  function normalizePhone(raw: string): string | null {
    const digits = raw.replace(/\D/g, "");
    if (digits.length === 10) return "+91" + digits;
    if (digits.length === 12 && digits.startsWith("91")) return "+" + digits;
    if (digits.length === 13 && digits.startsWith("91")) return "+" + digits.slice(0, 12);
    return null;
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    const normalized = normalizePhone(phone);
    if (!normalized) {
      toast.error(t("auth.invalidPhone"));
      return;
    }

    setLoading(true);
    const { error } = await supabase.from("shop_members").insert({
      shop_id: shopId,
      invited_phone: normalized,
      role: "waiter",
      is_active: true,
      accepted_at: new Date().toISOString(), // Invited by owner is pre-approved
    });

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Waiter added directly!");
      setPhone("");
      fetchWaiters();
    }
  }

  async function handleApprove(memberId: string) {
    const { error } = await supabase
      .from("shop_members")
      .update({
        accepted_at: new Date().toISOString(),
        is_active: true,
      })
      .eq("id", memberId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Waiter request approved!");
      fetchWaiters();
      fetchPendingApprovals();
    }
  }

  async function handleDecline(memberId: string) {
    if (!confirm("Decline and remove this registration request?")) return;
    const { error } = await supabase.from("shop_members").delete().eq("id", memberId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Request declined.");
      fetchPendingApprovals();
    }
  }

  async function handleRemove(memberId: string) {
    if (!confirm("Are you sure you want to remove this waiter?")) return;
    const { error } = await supabase.from("shop_members").delete().eq("id", memberId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Waiter removed.");
      fetchWaiters();
    }
  }

  return (
    <div className="space-y-6">
      {/* Pending waiter registration approvals */}
      {pendingApprovals.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 space-y-3">
          <h2 className="text-sm font-bold text-amber-800 flex items-center gap-1.5">
            <ShieldCheck className="h-5 w-5 text-amber-600" /> Waiter Approval Requests (
            {pendingApprovals.length})
          </h2>
          <ul className="divide-y divide-amber-200/30">
            {pendingApprovals.map((app) => (
              <li key={app.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-semibold text-amber-950">
                    {app.staff?.staff_name || "Self Registered Waiter"}
                  </div>
                  <div className="text-xs text-amber-700/80">{app.invited_phone}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(app.id)}
                    className="h-8 w-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center active:scale-95 shadow-sm"
                    title="Approve"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDecline(app.id)}
                    className="h-8 w-8 bg-rose-600 text-white rounded-lg flex items-center justify-center active:scale-95 shadow-sm"
                    title="Decline"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Invite/Add directly */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-primary" />
          Add Waiter Directly
        </h2>
        <form onSubmit={handleInvite} className="mt-4 flex gap-2">
          <div className="flex-1 flex items-center gap-2 rounded-xl border border-input bg-background px-3">
            <span className="text-muted-foreground">+91</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98765 43210"
              className="h-10 w-full bg-transparent text-sm text-foreground outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "..." : "Add Waiter"}
          </button>
        </form>
      </div>

      {/* Active waiters list */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
          Active Waiters
        </h3>
        {waiters.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">{t("generic.empty")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {waiters.map((w) => (
              <li key={w.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium text-foreground">
                    {w.staff?.staff_name || "Active Waiter"}
                  </div>
                  <div className="text-xs text-muted-foreground">{w.invited_phone}</div>
                </div>
                <button
                  onClick={() => handleRemove(w.id)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Staff Portal Invite QR Code */}
      <div className="rounded-xl border border-border bg-card p-5 max-w-sm mx-auto text-center space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Staff Portal QR Code
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Show this QR code to new staff members so they can register. You must approve them on this
          page after they register.
        </p>
        <div className="flex justify-center p-3 border-2 border-primary border-dashed rounded-xl bg-white">
          <QRCodeSVG
            value={
              typeof window !== "undefined"
                ? `${window.location.origin}/staff/${slug}`
                : `https://dukaansathi.in/staff/${slug}`
            }
            size={176}
          />
        </div>
        <div className="text-[10px] text-zinc-400 font-bold uppercase">
          Staff Portal Registration Only
        </div>
      </div>
    </div>
  );
}
