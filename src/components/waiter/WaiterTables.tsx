import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { ClipboardList, ChefHat, BellRing, ClipboardCheck } from "lucide-react";

interface WaiterTablesProps {
  shopId: string;
  onSelectTable: (table: any) => void;
}

export function WaiterTables({ shopId, onSelectTable }: WaiterTablesProps) {
  const { t } = useI18n();
  const [tables, setTables] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<"all" | "assigned" | "ready" | "bill_requests">(
    "all",
  );

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id || null);
    });

    fetchTables();

    // Subscribe to realtime updates for tables and table orders
    const channel = supabase
      .channel("waiter-tables-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "tables" }, () =>
        fetchTables(),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "table_orders" }, () =>
        fetchTables(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [shopId]);

  async function fetchTables() {
    // Select tables and nesting table orders and their ready items count
    const { data, error } = await supabase
      .from("tables")
      .select(
        `
        *,
        table_orders(
          id, status, waiter_user_id, opened_at,
          waiter:profiles(full_name),
          table_order_items(id, status)
        )
      `,
      )
      .eq("shop_id", shopId)
      .order("table_number", { ascending: true });

    if (error) console.error(error);
    else setTables(data || []);
  }

  // Dashboard Stats Calculations
  const stats = useMemo(() => {
    let myTablesCount = 0;
    let activeOrdersCount = 0;
    let kitchenReadyCount = 0;
    let billRequestsCount = 0;

    tables.forEach((table) => {
      const openOrder = table.table_orders?.find((o: any) => o.status !== "completed");
      if (openOrder) {
        activeOrdersCount++;
        if (openOrder.waiter_user_id === currentUserId) {
          myTablesCount++;
        }
        const hasReadyItem = openOrder.table_order_items?.some((i: any) => i.status === "ready");
        if (hasReadyItem) {
          kitchenReadyCount++;
        }
      }
      if (table.status === "bill_requested") {
        billRequestsCount++;
      }
    });

    return {
      myTablesCount,
      activeOrdersCount,
      kitchenReadyCount,
      billRequestsCount,
    };
  }, [tables, currentUserId]);

  // Filtering Mapped Tables
  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      const openOrder = table.table_orders?.find((o: any) => o.status !== "completed");

      if (activeFilter === "assigned") {
        return openOrder && openOrder.waiter_user_id === currentUserId;
      }
      if (activeFilter === "ready") {
        return openOrder && openOrder.table_order_items?.some((i: any) => i.status === "ready");
      }
      if (activeFilter === "bill_requests") {
        return table.status === "bill_requested";
      }
      return true;
    });
  }, [tables, activeFilter, currentUserId]);

  return (
    <div className="space-y-6">
      {/* Step 1 Stats Dashboard Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveFilter("assigned")}
          className={`p-4 rounded-2xl border text-left transition ${
            activeFilter === "assigned"
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-card border-border text-foreground hover:bg-muted/30"
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">
              My Assigned
            </span>
            <ClipboardList className="h-4 w-4" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.myTablesCount}</div>
        </button>

        <button
          onClick={() => setActiveFilter("all")}
          className={`p-4 rounded-2xl border text-left transition ${
            activeFilter === "all"
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-card border-border text-foreground hover:bg-muted/30"
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">
              Active Tables
            </span>
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.activeOrdersCount}</div>
        </button>

        <button
          onClick={() => setActiveFilter("ready")}
          className={`p-4 rounded-2xl border text-left transition ${
            activeFilter === "ready"
              ? "bg-primary text-primary-foreground border-primary animate-pulse"
              : "bg-card border-border text-foreground hover:bg-muted/30"
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">
              Kitchen Ready
            </span>
            <ChefHat className="h-4 w-4" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.kitchenReadyCount}</div>
        </button>

        <button
          onClick={() => setActiveFilter("bill_requests")}
          className={`p-4 rounded-2xl border text-left transition ${
            activeFilter === "bill_requests"
              ? "bg-rose-600 text-white border-rose-600"
              : "bg-card border-border text-foreground hover:bg-muted/30"
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">
              Bill Requests
            </span>
            <BellRing className="h-4 w-4" />
          </div>
          <div className="text-2xl font-black mt-2">{stats.billRequestsCount}</div>
        </button>
      </div>

      {/* Filter Tabs Header */}
      <div className="flex justify-between items-center border-b border-border pb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Showing{" "}
          {activeFilter === "all"
            ? "All Tables"
            : activeFilter === "assigned"
              ? "My Tables"
              : activeFilter === "ready"
                ? "Kitchen Ready"
                : "Bill Requests"}{" "}
          ({filteredTables.length})
        </h4>
        <button
          onClick={() => setActiveFilter("all")}
          className="text-xs text-primary font-bold hover:underline"
        >
          Reset Filters
        </button>
      </div>

      {/* Tables Grid Layout */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {filteredTables.map((table) => {
          const status = table.status || "available";
          const openOrder = table.table_orders?.find((o: any) => o.status !== "completed");
          const isAssignedToMe = openOrder && openOrder.waiter_user_id === currentUserId;
          const itemsCount = openOrder?.table_order_items?.length || 0;

          const statusStyles = {
            available:
              "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/20",
            occupied: "bg-blue-500/10 border-blue-500/30 text-blue-700 hover:bg-blue-500/20",
            ordering: "bg-sky-500/10 border-sky-500/30 text-sky-700 hover:bg-sky-500/20",
            preparing: "bg-amber-500/10 border-amber-500/30 text-amber-700 hover:bg-amber-500/20",
            ready_to_serve:
              "bg-violet-500/10 border-violet-500/30 text-violet-700 hover:bg-violet-500/20",
            ready: "bg-violet-500/10 border-violet-500/30 text-violet-700 hover:bg-violet-500/20",
            eating: "bg-indigo-500/10 border-indigo-500/30 text-indigo-700 hover:bg-indigo-500/20",
            bill_requested:
              "bg-rose-500/10 border-rose-500/30 text-rose-700 animate-pulse border-rose-500",
            cleaning: "bg-zinc-500/10 border-zinc-500/30 text-zinc-700 hover:bg-zinc-500/20",
          };

          const styleClass =
            statusStyles[status as keyof typeof statusStyles] || statusStyles.available;

          return (
            <button
              key={table.id}
              onClick={() => onSelectTable(table)}
              className={`flex flex-col items-center justify-between p-5 rounded-2xl border-2 ${styleClass} text-center shadow-sm relative h-36 active:scale-98 transition`}
            >
              <span className="absolute top-2 right-2 text-[9px] font-bold uppercase opacity-75">
                {table.section || "Indoor"}
              </span>

              <div className="text-3xl">🪑</div>
              <div className="font-extrabold text-sm text-foreground">
                Table {table.table_number}
              </div>
              <div className="text-[10px] opacity-85">Cap: {table.capacity || "Any"}</div>

              <div className="mt-1 flex flex-wrap gap-1 items-center justify-center">
                {isAssignedToMe && (
                  <span className="text-[9px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded font-black uppercase">
                    Mine
                  </span>
                )}
                {openOrder?.waiter && !isAssignedToMe && (
                  <span className="text-[9px] bg-foreground/5 px-2 py-0.5 rounded font-bold">
                    {openOrder.waiter.full_name}
                  </span>
                )}
                <span className="text-[9px] uppercase font-black bg-foreground/10 px-1.5 py-0.5 rounded">
                  {status}
                </span>
                {itemsCount > 0 && (
                  <span className="text-[9px] bg-indigo-500 text-white px-1.5 py-0.5 rounded font-bold">
                    {itemsCount} items
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
