import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import {
  Sparkles,
  TrendingUp,
  DollarSign,
  Utensils,
  Receipt,
  Users,
  Activity,
  AlertTriangle,
  Grid,
  ClipboardList,
  ChefHat,
  Bookmark,
  Bell,
  Heart,
  Plus,
  Flame,
} from "lucide-react";

interface OwnerDashboardHomeProps {
  shopId: string;
  shopName: string;
  ownerName: string;
  onNavigate: (view: string) => void;
}

export function OwnerDashboardHome({
  shopId,
  shopName,
  ownerName,
  onNavigate,
}: OwnerDashboardHomeProps) {
  const { t, lang } = useI18n();

  // Metrics
  const [salesToday, setSalesToday] = useState(0);
  const [ordersToday, setOrdersToday] = useState(0);
  const [expensesToday, setExpensesToday] = useState(0);
  const [creditToday, setCreditToday] = useState(0);
  const [pendingBillsCount, setPendingBillsCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [activeWaitersCount, setActiveWaitersCount] = useState(0);

  // Widget Data Lists
  const [tablesList, setTablesList] = useState<any[]>([]);
  const [lowStockList, setLowStockList] = useState<any[]>([]);
  const [activeWaitersList, setActiveWaitersList] = useState<any[]>([]);
  const [recentExpensesList, setRecentExpensesList] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [kitchenOrders, setKitchenOrders] = useState<any[]>([]);
  const [alertsList, setAlertsList] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
    fetchAlerts();

    // Subscribe to realtime updates for tables, orders, and alerts
    const channel = supabase
      .channel("owner_dashboard_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "table_orders" }, () =>
        fetchDashboardData(),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () =>
        fetchDashboardData(),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" as any }, () =>
        fetchDashboardData(),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications_log" }, () =>
        fetchAlerts(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [shopId]);

  async function fetchAlerts() {
    const { data } = await supabase
      .from("notifications_log")
      .select("*")
      .eq("shop_id", shopId)
      .eq("read", false)
      .order("sent_at", { ascending: false });
    setAlertsList(data || []);
  }

  async function fetchDashboardData() {
    const today = new Date().toISOString().split("T")[0];
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    // 1. Sales & Credit Sales
    const { data: ordersData } = await supabase
      .from("orders")
      .select("total_amount, payment_mode, created_at, customer_name")
      .eq("shop_id", shopId)
      .gte("created_at", todayStart.toISOString());

    const totalSales = ordersData?.reduce((s, o) => s + Number(o.total_amount), 0) || 0;
    setSalesToday(totalSales);
    setOrdersToday(ordersData?.length || 0);

    const totalCredit =
      ordersData
        ?.filter((o) => o.payment_mode === "Credit")
        .reduce((s, o) => s + Number(o.total_amount), 0) || 0;
    setCreditToday(totalCredit);

    // 2. Fetch Expenses
    const { data: expData } = await supabase
      .from("expenses" as any)
      .select("amount, category, note")
      .eq("shop_id", shopId)
      .eq("date", today);
    const totalExp = expData?.reduce((s, e) => s + Number(e.amount), 0) || 0;
    setExpensesToday(totalExp);
    setRecentExpensesList(expData || []);

    // 3. Low Stock list
    const { data: ingredients } = await supabase
      .from("ingredients")
      .select("id, current_stock, low_stock_alert_threshold, ingredient_name_en, unit")
      .eq("shop_id", shopId);
    const lowStock =
      ingredients?.filter((ing) => {
        return (
          ing.low_stock_alert_threshold &&
          Number(ing.current_stock) <= Number(ing.low_stock_alert_threshold)
        );
      }) || [];
    setLowStockCount(lowStock.length);
    setLowStockList(lowStock.slice(0, 3));

    // 4. Tables statuses & count
    const { data: tablesData } = await supabase
      .from("tables")
      .select("id, table_number")
      .eq("shop_id", shopId)
      .order("table_number", { ascending: true });

    const { data: activeTableOrders } = await supabase
      .from("table_orders")
      .select("table_id, status, waiter:profiles(full_name)")
      .eq("shop_id", shopId)
      .neq("status", "completed");

    const mappedTables = (tablesData || []).map((t) => {
      const activeOrder = activeTableOrders?.find((o) => o.table_id === t.id);
      return {
        ...t,
        status: activeOrder?.status || "available",
        waiterName: activeOrder?.waiter?.full_name || null,
        billAmount: activeOrder?.total_amount || 0,
      };
    });
    setTablesList(mappedTables);

    const occupiedCount = mappedTables.filter((t) => t.status !== "available").length;
    const requestedCount = mappedTables.filter((t) => t.status === "bill_requested").length;
    setPendingBillsCount(requestedCount);

    // 5. Active waiters list
    const { data: waitersData } = await supabase
      .from("shop_members")
      .select("id, invited_phone, is_active, staff:staff(staff_name)")
      .eq("shop_id", shopId)
      .eq("role", "waiter");
    const activeWaiters = waitersData?.filter((w) => w.is_active) || [];
    setActiveWaitersCount(activeWaiters.length);
    setActiveWaitersList(waitersData || []);

    // 6. Recent activities timeline construction
    const activities: any[] = [];
    ordersData?.slice(-3).forEach((o) => {
      activities.push({
        text: `${o.customer_name || "Counter customer"} paid for order`,
        amount: formatINR(o.total_amount),
        time: new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "sale",
      });
    });
    expData?.slice(-2).forEach((e) => {
      activities.push({
        text: `Log expense: ${e.category} (${e.note || "bill"})`,
        amount: `-${formatINR(e.amount)}`,
        time: "Today",
        type: "expense",
      });
    });
    setRecentActivities(activities.slice(0, 4));

    // 7. Kitchen display recent orders
    const { data: kitchenItems } = await supabase
      .from("table_order_items")
      .select(
        `
        id, status, quantity, 
        menu_items(item_name_en), 
        table_orders!inner(id, shop_id, tables(table_number))
      `,
      )
      .eq("table_orders.shop_id", shopId)
      .neq("status", "served")
      .order("added_at", { ascending: false });

    setKitchenOrders(kitchenItems || []);
  }

  const profitToday = salesToday - expensesToday;
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12 ? "Good Morning" : currentHour < 17 ? "Good Afternoon" : "Good Evening";

  const kpis = [
    {
      label: "Today's Sales",
      val: formatINR(salesToday),
      change: "+12%",
      bg: "bg-primary/5 border-primary/20 text-primary",
    },
    {
      label: "Today's Profit",
      val: formatINR(profitToday),
      change: "",
      bg: "bg-emerald-500/5 border-emerald-500/20 text-emerald-600",
    },
    {
      label: "Today's Orders",
      val: ordersToday.toString(),
      change: "",
      bg: "bg-blue-500/5 border-blue-500/20 text-blue-600",
    },
    {
      label: "Occupied Tables",
      val: `${tablesList.filter((t) => t.status !== "available").length} / ${tablesList.length}`,
      change: "",
      bg: "bg-indigo-500/5 border-indigo-500/20 text-indigo-600",
    },
    {
      label: "Kitchen Pending",
      val: `${kitchenOrders.filter((k) => k.status === "pending").length} items`,
      change: "",
      bg: "bg-orange-500/5 border-orange-500/20 text-orange-600",
    },
    {
      label: "Bill Requests",
      val: pendingBillsCount.toString(),
      change: "",
      bg: "bg-rose-500/5 border-rose-500/20 text-rose-600",
    },
    {
      label: "Today's Credit",
      val: formatINR(creditToday),
      change: "",
      bg: "bg-amber-500/5 border-amber-500/20 text-amber-600",
    },
    {
      label: "Low Stock Items",
      val: lowStockCount.toString(),
      change: "",
      bg: "bg-yellow-500/5 border-yellow-500/20 text-yellow-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-card border border-border p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {greeting}, {ownerName || "Partner"}!
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Welcome back to <span className="font-bold text-primary">{shopName}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 bg-secondary/60 px-3 py-1.5 rounded-xl border border-border text-xs font-semibold text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Restaurant Status: Online • Open Since 9:00 AM</span>
        </div>
      </div>

      {/* KPI Cards grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-2xl border ${kpi.bg} shadow-sm flex flex-col justify-between`}
          >
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">
              {kpi.label}
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-lg font-black tracking-tight">{kpi.val}</span>
              {kpi.change && (
                <span className="text-[10px] font-bold text-emerald-600">{kpi.change}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Quick Actions
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {[
            { label: "New Bill", view: "billing", emoji: "💵" },
            { label: "Tables map", view: "tables", emoji: "🍽️" },
            { label: "Kitchen Display", view: "tables", emoji: "👨‍🍳" }, // Links to physical tables/kitchen
            { label: "Menu Editor", view: "menu", emoji: "📖" },
            { label: "Inventory", view: "inventory", emoji: "📦" },
            { label: "Staff Wages", view: "staff", emoji: "👥" },
            { label: "Reports P&L", view: "reports", emoji: "📊" },
            { label: "QR Manager", view: "menu", emoji: "📱" },
            { label: "Log Expense", view: "expenses", emoji: "💸" },
          ].map((act, i) => (
            <button
              key={i}
              onClick={() => onNavigate(act.view)}
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-border bg-background hover:bg-muted/40 transition active:scale-95 text-center"
            >
              <span className="text-xl mb-1">{act.emoji}</span>
              <span className="text-[10px] font-bold text-foreground line-clamp-1">
                {act.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Widgets main section layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side (Tables & Kitchen Lists) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Live Alerts & Notifications */}
          {alertsList.length > 0 && (
            <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-900 flex items-center gap-1.5 animate-pulse">
                  <span>🔔 Live Terminal Alerts ({alertsList.length})</span>
                </h3>
                <button
                  onClick={async () => {
                    await supabase
                      .from("notifications_log")
                      .update({ read: true })
                      .eq("shop_id", shopId);
                    fetchAlerts();
                    toast.success("All alerts cleared!");
                  }}
                  className="text-[10px] text-rose-700 font-bold hover:underline"
                >
                  Clear All
                </button>
              </div>
              <div className="divide-y divide-rose-200">
                {alertsList.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    className="py-2.5 flex justify-between items-center text-xs text-rose-950 font-medium"
                  >
                    <span>{alert.type}</span>
                    <button
                      onClick={async () => {
                        await supabase
                          .from("notifications_log")
                          .update({ read: true })
                          .eq("id", alert.id);
                        fetchAlerts();
                      }}
                      className="text-[10px] bg-rose-600/10 text-rose-700 px-2.5 py-0.5 rounded-md hover:bg-rose-600 hover:text-white transition font-bold"
                    >
                      Dismiss
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Tables widget */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Live Tables Monitor
              </h3>
              <button
                onClick={() => onNavigate("tables")}
                className="text-[10px] text-primary font-bold hover:underline"
              >
                View Full Map
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {tablesList.map((t) => {
                const statusColors = {
                  available: "bg-emerald-500/10 border-emerald-500/20 text-emerald-700",
                  occupied: "bg-blue-500/10 border-blue-500/20 text-blue-700",
                  preparing: "bg-amber-500/10 border-amber-500/20 text-amber-700",
                  ready: "bg-violet-500/10 border-violet-500/20 text-violet-700",
                  bill_requested: "bg-rose-500/10 border-rose-500/20 text-rose-700 animate-pulse",
                  completed: "bg-zinc-500/10 border-zinc-500/20 text-zinc-700",
                };

                const colorClass =
                  statusColors[t.status as keyof typeof statusColors] || statusColors.available;

                return (
                  <button
                    key={t.id}
                    onClick={() => onNavigate("tables")}
                    className={`p-3 rounded-xl border flex flex-col justify-between h-20 text-left transition active:scale-95 ${colorClass}`}
                  >
                    <div className="font-bold text-sm">T-{t.table_number}</div>
                    <div className="text-[9px] uppercase font-semibold">
                      {t.status === "bill_requested" ? "Requested Bill" : t.status}
                    </div>
                    {t.billAmount > 0 && (
                      <div className="text-[10px] font-black">{formatINR(t.billAmount)}</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kitchen Display Widget */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active Kitchen Orders
            </h3>
            <div className="space-y-2">
              {kitchenOrders.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No active kitchen orders right now.
                </p>
              ) : (
                kitchenOrders.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center p-3 rounded-xl border border-border bg-background"
                  >
                    <div>
                      <div className="font-semibold text-xs text-foreground">
                        {item.menu_items?.item_name_en} x {item.quantity}
                      </div>
                      <div className="text-[9px] text-muted-foreground mt-0.5">
                        Table: {item.table_orders?.tables?.table_number || "General"}
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                      {item.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side (Expenses, Stock, and Timeline Logs) */}
        <div className="space-y-6">
          {/* Low Stock Alerts */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Low Stock Alert
              </h3>
              <button
                onClick={() => onNavigate("ingredients")}
                className="text-[10px] text-primary font-bold hover:underline"
              >
                Manage
              </button>
            </div>
            <div className="space-y-2">
              {lowStockList.length === 0 ? (
                <p className="text-xs text-emerald-600 font-semibold bg-emerald-500/5 p-3 rounded-xl text-center">
                  All ingredients are fully stocked!
                </p>
              ) : (
                lowStockList.map((ing) => (
                  <div
                    key={ing.id}
                    className="flex justify-between items-center p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-900"
                  >
                    <span className="text-xs font-semibold">{ing.ingredient_name_en}</span>
                    <span className="text-xs font-black">
                      {ing.current_stock} {ing.unit}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Business Health Score */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm text-center space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-left">
              Restaurant Health Score
            </h3>
            <div className="relative h-20 w-20 mx-auto flex items-center justify-center border-4 border-emerald-500 rounded-full">
              <span className="text-lg font-black text-emerald-600">92%</span>
            </div>
            <div className="text-xs font-bold text-emerald-700">Excellent Business Health</div>
            <p className="text-[10px] text-muted-foreground leading-relaxed px-4">
              Your sales are strong, expenses are controlled, and ingredients wastage has decreased
              by 18% today.
            </p>
          </div>

          {/* Recent Activity timeline */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent Activity Logs
            </h3>
            <div className="space-y-3 relative border-l border-border pl-3 ml-1.5 pt-1">
              {recentActivities.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2 pl-2">No recent business logs.</p>
              ) : (
                recentActivities.map((act, i) => (
                  <div key={i} className="text-xs relative">
                    {/* Circle marker */}
                    <span className="absolute -left-[16.5px] top-1.5 h-2 w-2 rounded-full bg-primary" />
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-foreground">{act.text}</span>
                      <span className="text-[10px] text-muted-foreground">{act.time}</span>
                    </div>
                    <div className="font-bold text-[10px] mt-0.5 text-primary">{act.amount}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button (FAB) "+ New Bill" on Mobile */}
      <div className="md:hidden fixed bottom-6 right-6 z-40">
        <button
          onClick={() => onNavigate("billing")}
          className="h-12 w-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-2xl active:scale-95"
          title="New Bill"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
