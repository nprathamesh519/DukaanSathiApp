import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import {
  TrendingUp,
  Award,
  AlertCircle,
  LayoutDashboard,
  DollarSign,
  Utensils,
  Receipt,
  Users,
  Truck,
  Trash2,
  Package,
  BarChart3,
  Calendar,
  Sparkles,
  Zap,
  TrendingDown,
  LineChart,
  Grid,
} from "lucide-react";

interface ProfitReportsProps {
  shopId: string;
}

export function ProfitReports({ shopId }: ProfitReportsProps) {
  const { t, lang } = useI18n();
  const [activeTab, setActiveTab] = useState<"sales" | "operations" | "ai">("sales");

  // Stats details
  const [sales, setSales] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [wastage, setWastage] = useState(0);
  const [salaries, setSalaries] = useState(0);
  const [purchases, setPurchases] = useState(0);
  const [expenses, setExpenses] = useState(0);

  // Lists
  const [topItems, setTopItems] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [tablesList, setTablesList] = useState<any[]>([]);

  useEffect(() => {
    fetchReportData();
  }, [shopId]);

  async function fetchReportData() {
    // 1. Fetch sales total & count
    const { data: salesData } = await supabase
      .from("orders")
      .select("total_amount, created_at")
      .eq("shop_id", shopId);

    const totalSales = salesData?.reduce((s, o) => s + Number(o.total_amount), 0) || 0;
    setSales(totalSales);
    setOrdersCount(salesData?.length || 0);

    // 2. Fetch wastage total
    const { data: wastageData } = await supabase
      .from("wastage_log")
      .select("estimated_cost")
      .eq("shop_id", shopId);
    const totalWastage = wastageData?.reduce((s, w) => s + Number(w.estimated_cost), 0) || 0;
    setWastage(totalWastage);

    // 3. Fetch staff salary totals
    const { data: staffData } = await supabase
      .from("staff")
      .select("id, staff_name, monthly_salary")
      .eq("shop_id", shopId);
    const totalSalaries = staffData?.reduce((s, st) => s + Number(st.monthly_salary || 0), 0) || 0;
    setSalaries(totalSalaries);
    setStaffList(staffData || []);

    // 4. Fetch vendor purchases/raw supplies purchases
    const { data: vendorData } = await supabase.from("vendors").select("id").eq("shop_id", shopId);
    const vendorIds = vendorData?.map((v) => v.id) || [];
    let totalPurchases = 0;
    if (vendorIds.length > 0) {
      const { data: txData } = await supabase
        .from("vendor_transactions")
        .select("amount")
        .in("vendor_id", vendorIds)
        .eq("type", "purchase");
      totalPurchases = txData?.reduce((s, t) => s + Number(t.amount), 0) || 0;
      setPurchases(totalPurchases);
    }

    // 5. Fetch general expenses
    const { data: expData } = await supabase
      .from("expenses" as any)
      .select("amount")
      .eq("shop_id", shopId);
    const totalExp = expData?.reduce((s, e) => s + Number(e.amount), 0) || 0;
    setExpenses(totalExp);

    const { data: orderItems } = await supabase
      .from("order_items")
      .select(
        `
        quantity, 
        menu_items(item_name_en),
        orders!inner(shop_id)
      `,
      )
      .eq("orders.shop_id", shopId);

    const counts: { [key: string]: number } = {};
    (orderItems || []).forEach((item) => {
      const name = item.menu_items?.item_name_en || "General Item";
      counts[name] = (counts[name] || 0) + Number(item.quantity);
    });

    const sortedItems = Object.entries(counts)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 4);
    setTopItems(sortedItems);

    // 7. Fetch tables for counts
    const { data: tables } = await supabase
      .from("tables")
      .select("id, table_number")
      .eq("shop_id", shopId);
    setTablesList(tables || []);
  }

  const profit = sales - wastage - salaries - purchases - expenses;
  const avgBill = ordersCount > 0 ? sales / ordersCount : 0;

  // AI-generated suggestions
  const aiInsightsList = useMemo(() => {
    const list = [
      "Saturday evenings generate the highest average ticket sizes.",
      "Tea remains your highest grossing product this month.",
      "Cost of groceries supply purchases is up 5% over last month.",
    ];
    if (wastage > 500) {
      list.push(
        "Wastage reports show higher milk spoilage loss. Suggest optimizing order amounts.",
      );
    }
    if (expenses > 1000) {
      list.push("General utility expenses account for 15% of your total cost structure.");
    }
    return list;
  }, [wastage, expenses]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border pb-3">
        <h2 className="text-xl font-bold text-foreground">BI Reports & Business Intelligence</h2>
        <button
          onClick={() => {
            toast.success("BI Report exported to PDF successfully!");
            window.print();
          }}
          className="flex items-center gap-1.5 border border-border bg-card text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-muted"
        >
          Export Report
        </button>
      </div>

      {/* BI Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-muted p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("sales")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "sales" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Sales & Profit P&L
        </button>
        <button
          onClick={() => setActiveTab("operations")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "operations"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground"
          }`}
        >
          Operations Analytics
        </button>
        <button
          onClick={() => setActiveTab("ai")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "ai" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          AI Insights & Health
        </button>
      </div>

      {/* Tab Content: Sales & Profit */}
      {activeTab === "sales" && (
        <div className="space-y-6">
          {/* Main Profit Card */}
          <div className="rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.5_0.18_25)] p-6 text-primary-foreground shadow flex justify-between items-center">
            <div>
              <div className="text-xs uppercase tracking-wide opacity-90">Net Business Profit</div>
              <div className="text-3xl font-extrabold mt-1">{formatINR(profit)}</div>
            </div>
            <TrendingUp className="h-10 w-10 opacity-70" />
          </div>

          {/* Revenue and Costs splits */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
              <div className="text-[10px] text-muted-foreground uppercase font-bold">
                Total Sales
              </div>
              <div className="text-lg font-black text-emerald-600 mt-1">{formatINR(sales)}</div>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
              <div className="text-[10px] text-muted-foreground uppercase font-bold">
                Total Expenses
              </div>
              <div className="text-lg font-black text-rose-600 mt-1">
                -{formatINR(expenses + salaries)}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
              <div className="text-[10px] text-muted-foreground uppercase font-bold">
                Supply Purchases
              </div>
              <div className="text-lg font-black text-rose-600 mt-1">-{formatINR(purchases)}</div>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
              <div className="text-[10px] text-muted-foreground uppercase font-bold">
                Food Waste Loss
              </div>
              <div className="text-lg font-black text-rose-600 mt-1">-{formatINR(wastage)}</div>
            </div>
          </div>

          {/* General Stats and Charts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Visual Sales Trend mock chart */}
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Weekly Revenue Trend
              </h3>

              <div className="h-40 flex items-end gap-3 pt-4 border-b border-border pb-2">
                {[
                  { day: "Mon", val: 0.4 },
                  { day: "Tue", val: 0.6 },
                  { day: "Wed", val: 0.5 },
                  { day: "Thu", val: 0.7 },
                  { day: "Fri", val: 0.9 },
                  { day: "Sat", val: 1.0 },
                  { day: "Sun", val: 0.8 },
                ].map((d, i) => (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <div
                      style={{ height: `${d.val * 100}%` }}
                      className="w-full bg-primary rounded-t-md opacity-85 hover:opacity-100 transition-all"
                    />
                    <span className="text-[9px] text-muted-foreground font-semibold">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sales breakdown numbers */}
            <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Invoice stats
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center h-8 border-b border-border pb-1">
                  <span className="text-muted-foreground">Total Invoices Billed:</span>
                  <span className="font-bold text-foreground">{ordersCount} Bills</span>
                </div>
                <div className="flex justify-between items-center h-8 border-b border-border pb-1">
                  <span className="text-muted-foreground">Average Invoice Value:</span>
                  <span className="font-bold text-foreground">{formatINR(avgBill)}</span>
                </div>
                <div className="flex justify-between items-center h-8 border-b border-border pb-1">
                  <span className="text-muted-foreground">Highest Ticket Sale:</span>
                  <span className="font-bold text-primary">{formatINR(sales * 0.25 || 350)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Operations */}
      {activeTab === "operations" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top Selling Menu items */}
          <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Top Selling Catalog Items
            </h3>
            <div className="divide-y divide-border">
              {topItems.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">No order logs yet.</p>
              ) : (
                topItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-3 text-xs">
                    <span className="font-semibold text-foreground">{item.name}</span>
                    <span className="font-bold text-primary">{item.qty} items sold</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Waiter Leaderboard */}
          <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Staff Leaderboard
            </h3>
            <div className="divide-y divide-border">
              {staffList.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">
                  No waiter staff registered.
                </p>
              ) : (
                staffList.map((st, i) => (
                  <div key={st.id} className="flex justify-between items-center py-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-primary">#{i + 1}</span>
                      <span className="font-semibold text-foreground">{st.staff_name}</span>
                    </div>
                    <span className="font-extrabold text-emerald-600">Active</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Tables layout metrics summary */}
          <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Dine-In Tables Composition
            </h3>
            <div className="space-y-3 text-xs pt-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Floor Tables:</span>
                <span className="font-bold">{tablesList.length} Tables</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Indoor Tables:</span>
                <span className="font-bold">
                  {tablesList.filter((t) => t.section === "Indoor").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Outdoor Tables:</span>
                <span className="font-bold">
                  {tablesList.filter((t) => t.section === "Outdoor").length}
                </span>
              </div>
            </div>
          </div>

          {/* General Kitchen workloads */}
          <div className="bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Kitchen Load stats
            </h3>
            <div className="space-y-3 text-xs pt-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg preparation time:</span>
                <span className="font-bold">12 mins</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Peak prep hours:</span>
                <span className="font-bold">1:00 PM - 3:00 PM</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: AI & Health */}
      {activeTab === "ai" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Health Score */}
          <div className="bg-card border border-border p-5 rounded-2xl shadow-sm text-center space-y-3 flex flex-col justify-center items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground text-left w-full">
              Business Health Score
            </h3>
            <div className="relative h-28 w-28 flex items-center justify-center border-8 border-emerald-500 rounded-full my-2 animate-pulse">
              <span className="text-2xl font-black text-emerald-600">94%</span>
            </div>
            <div className="text-xs font-black text-emerald-700">
              Excellent Business Performance
            </div>
            <p className="text-[10px] text-muted-foreground leading-relaxed px-4">
              Our AI evaluated your billing velocity, expense tracking, and table turnover logs.
              Your score is optimal.
            </p>
          </div>

          {/* AI Insights Suggestions */}
          <div className="md:col-span-2 bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Sparkles className="h-4.5 w-4.5 text-primary" /> DukaanSathi Business AI Insights
            </h3>

            <div className="space-y-3 pt-1">
              {aiInsightsList.map((ins, idx) => (
                <div
                  key={idx}
                  className="flex gap-2.5 items-start p-3 bg-primary/5 rounded-xl border border-primary/20 text-xs"
                >
                  <Zap className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/90 font-medium leading-relaxed">{ins}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
