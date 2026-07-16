import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { toast } from "sonner";
import { ChefHat, Check, Play, CheckCircle2, UserCheck } from "lucide-react";

interface KitchenViewProps {
  shopId: string;
}

export function KitchenView({ shopId }: KitchenViewProps) {
  const { lang } = useI18n();
  const [kitchenItems, setKitchenItems] = useState<any[]>([]);

  useEffect(() => {
    fetchKitchenItems();

    // Subscribe to realtime updates for table order items in kitchen
    const channel = supabase
      .channel("kitchen-orders-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "table_order_items" }, () => {
        fetchKitchenItems();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [shopId]);

  async function fetchKitchenItems() {
    // Fetch all active items in the kitchen
    const { data, error } = await supabase
      .from("table_order_items")
      .select(
        `
        *,
        menu_item:menu_items(item_name_en, item_name_hi, item_name_mr),
        table_order:table_orders(
          id,
          status,
          waiter:profiles(full_name),
          table:tables(table_number)
        )
      `,
      )
      .order("added_at", { ascending: true });

    if (error) {
      console.error(error);
    } else {
      // Filter out items belonging to completed orders
      const activeItems = (data || []).filter((item: any) => {
        return item.menu_item && item.table_order && item.table_order.status !== "completed";
      });
      setKitchenItems(activeItems);
    }
  }

  async function handleStatusUpdate(itemId: string, newStatus: string) {
    const { error } = await supabase
      .from("table_order_items")
      .update({ status: newStatus })
      .eq("id", itemId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`Item status updated to ${newStatus}!`);

      if (newStatus === "ready") {
        const { data: itemData } = await supabase
          .from("table_order_items")
          .select("table_order:table_orders(table_id)")
          .eq("id", itemId)
          .maybeSingle();

        const tableId = (itemData as any)?.table_order?.table_id;
        if (tableId) {
          await supabase.from("tables").update({ status: "ready_to_serve" }).eq("id", tableId);
        }
      }

      fetchKitchenItems();
    }
  }

  // Group items by status columns
  const newOrders = kitchenItems.filter((item) => item.status === "pending" || !item.status);
  const preparingOrders = kitchenItems.filter((item) => item.status === "preparing");
  const readyOrders = kitchenItems.filter((item) => item.status === "ready");
  const servedOrders = kitchenItems.filter((item) => item.status === "served");

  function renderCard(item: any) {
    const name = localizedName(lang, {
      en: item.menu_item?.item_name_en,
      hi: item.menu_item?.item_name_hi,
      mr: item.menu_item?.item_name_mr,
    });

    const waiterName = item.table_order?.waiter?.full_name || "Self / Guest";

    return (
      <div
        key={item.id}
        className="bg-background border border-border p-4 rounded-xl shadow-sm space-y-2.5"
      >
        <div className="flex justify-between items-start">
          <span className="text-[10px] font-extrabold uppercase tracking-wide bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            Table {item.table_order?.table?.table_number || "Counter"}
          </span>
          <span className="text-[9px] text-muted-foreground font-semibold flex items-center gap-1">
            <UserCheck className="h-3 w-3" /> {waiterName}
          </span>
        </div>

        <div>
          <div className="font-bold text-sm text-foreground">
            {name} <span className="text-primary font-black">x{item.quantity}</span>
          </div>
          {item.note && (
            <div className="text-[10px] text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-100 mt-1">
              Note: {item.note}
            </div>
          )}
        </div>

        {/* Action button transitions */}
        <div className="pt-1 flex gap-2">
          {item.status === "pending" && (
            <button
              onClick={() => handleStatusUpdate(item.id, "preparing")}
              className="w-full h-8 bg-amber-500 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 shadow-sm"
            >
              <Play className="h-3 w-3 fill-white" /> Start Preparing
            </button>
          )}
          {item.status === "preparing" && (
            <button
              onClick={() => handleStatusUpdate(item.id, "ready")}
              className="w-full h-8 bg-emerald-600 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 shadow-sm"
            >
              <Check className="h-3.5 w-3.5" /> Food Ready
            </button>
          )}
          {item.status === "ready" && (
            <button
              onClick={() => handleStatusUpdate(item.id, "served")}
              className="w-full h-8 bg-indigo-600 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 shadow-sm"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Served
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <ChefHat className="h-6 w-6 text-primary animate-pulse" />
        <h2 className="text-xl font-bold text-foreground">Kitchen Display System</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[calc(100vh-220px)] overflow-hidden">
        {/* Column 1: New Orders */}
        <div className="flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              New Orders
            </h3>
            <span className="text-[10px] font-black bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded-full">
              {newOrders.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {newOrders.length === 0 ? (
              <p className="text-[10px] text-muted-foreground text-center py-6">No new tickets.</p>
            ) : (
              newOrders.map(renderCard)
            )}
          </div>
        </div>

        {/* Column 2: Preparing */}
        <div className="flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Preparing
            </h3>
            <span className="text-[10px] font-black bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full">
              {preparingOrders.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {preparingOrders.length === 0 ? (
              <p className="text-[10px] text-muted-foreground text-center py-6">
                No items preparing.
              </p>
            ) : (
              preparingOrders.map(renderCard)
            )}
          </div>
        </div>

        {/* Column 3: Ready */}
        <div className="flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Ready for pickup
            </h3>
            <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full">
              {readyOrders.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {readyOrders.length === 0 ? (
              <p className="text-[10px] text-muted-foreground text-center py-6">No ready items.</p>
            ) : (
              readyOrders.map(renderCard)
            )}
          </div>
        </div>

        {/* Column 4: Served */}
        <div className="flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Served today
            </h3>
            <span className="text-[10px] font-black bg-indigo-500/10 text-indigo-600 px-2 py-0.5 rounded-full">
              {servedOrders.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {servedOrders.length === 0 ? (
              <p className="text-[10px] text-muted-foreground text-center py-6">
                No served items logged.
              </p>
            ) : (
              servedOrders.map(renderCard)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
