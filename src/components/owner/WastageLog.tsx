import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import { Trash2, Plus, Calendar } from "lucide-react";

interface WastageLogProps {
  shopId: string;
}

export function WastageLog({ shopId }: WastageLogProps) {
  const { t } = useI18n();
  const [logs, setLogs] = useState<any[]>([]);
  const [estimatedCost, setEstimatedCost] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [shopId]);

  async function fetchLogs() {
    const { data, error } = await supabase
      .from("wastage_log")
      .select("*")
      .eq("shop_id", shopId)
      .order("logged_at", { ascending: false });

    if (error) console.error(error);
    else setLogs(data || []);
  }

  async function handleAddWastage(e: React.FormEvent) {
    e.preventDefault();
    if (!estimatedCost || !note.trim()) return;

    setLoading(true);
    const { data: user } = await supabase.auth.getUser();

    const { error } = await supabase.from("wastage_log").insert({
      shop_id: shopId,
      estimated_cost: parseFloat(estimatedCost),
      note: note.trim(),
      logged_by_user_id: user.user?.id || null,
    });

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Wastage logged successfully!");
      setEstimatedCost("");
      setNote("");
      fetchLogs();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">{t("owner.wastage")}</h2>
      </div>

      {/* Log Wastage Form */}
      <form
        onSubmit={handleAddWastage}
        className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm"
      >
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
          <Trash2 className="h-4 w-4 text-primary" /> Log New Food/Item Wastage
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">
              Estimated Cost (₹)
            </label>
            <input
              type="number"
              value={estimatedCost}
              onChange={(e) => setEstimatedCost(e.target.value)}
              placeholder="e.g. 500"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">
              Description / Notes
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Spilled 5L milk / Spoiled gravy"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              required
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95 disabled:opacity-50"
        >
          {loading ? "..." : "Log Wastage"}
        </button>
      </form>

      {/* Wastage history log list */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
          Wastage Records History
        </h3>
        <div className="space-y-3">
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">{t("generic.empty")}</p>
          ) : (
            logs.map((log) => {
              const dateStr = new Date(log.logged_at).toLocaleDateString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={log.id}
                  className="flex justify-between items-center p-4 rounded-xl border border-border bg-card shadow-sm"
                >
                  <div>
                    <div className="font-semibold text-sm text-foreground">{log.note}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Calendar className="h-3.5 w-3.5" /> {dateStr}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Loss</div>
                    <div className="font-bold text-sm text-rose-600">
                      {formatINR(log.estimated_cost)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
