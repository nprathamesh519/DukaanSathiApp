import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMyShops } from "@/hooks/use-my-shops";
import { useI18n, type dict as Dict } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";
import { formatINR } from "@/lib/format";
import {
  Sparkles,
  Award,
  AlertCircle,
  LayoutDashboard,
  DollarSign,
  Utensils,
  Receipt,
  BookOpen,
  Users,
  Truck,
  Trash2,
  Package,
  BookMarked,
  BarChart3,
  UserPlus,
  LogOut,
  ChevronRight,
  TrendingUp,
  Settings,
  ClipboardList,
  Landmark,
  ShieldCheck,
} from "lucide-react";

// Import Owner components
import { HomeBilling } from "@/components/owner/HomeBilling";
import { TablesView } from "@/components/owner/TablesView";
import { OrdersLedger } from "@/components/owner/OrdersLedger";
import { CreditLedger } from "@/components/owner/CreditLedger";
import { StaffManagement } from "@/components/owner/StaffManagement";
import { VendorManagement } from "@/components/owner/VendorManagement";
import { WastageLog } from "@/components/owner/WastageLog";
import { IngredientsManagement } from "@/components/owner/IngredientsManagement";
import { MenuManager } from "@/components/owner/MenuManager";
import { ProfitReports } from "@/components/owner/ProfitReports";
import { WaitersInvite } from "@/components/owner/WaitersInvite";
import { ExpensesLedger } from "@/components/owner/ExpensesLedger";
import { SubscriptionView } from "@/components/owner/SubscriptionView";
import { OwnerDashboardHome } from "@/components/owner/OwnerDashboardHome";
import { RecipeBuilder } from "@/components/owner/RecipeBuilder";
import { SettingsPanel } from "@/components/owner/SettingsPanel";
import { AdvancedMarketing } from "@/components/owner/AdvancedMarketing";
import { QADashboard } from "@/components/owner/QADashboard";

export const Route = createFileRoute("/_authenticated/owner")({
  component: OwnerHome,
});

interface SidebarItem {
  name: string;
  view: string;
  emoji: string;
  icon: React.ComponentType<any>;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { name: "Dashboard", view: "dashboard", emoji: "📊", icon: LayoutDashboard },
  { name: "Counter Billing", view: "billing", emoji: "💵", icon: DollarSign },
  { name: "Tables Status", view: "tables", emoji: "🍽️", icon: Utensils },
  { name: "Menu & QR Codes", view: "menu", emoji: "📱", icon: BookMarked },
  { name: "Today's Orders", view: "orders", emoji: "🧾", icon: Receipt },
  { name: "Credit / Udhaar", view: "credit", emoji: "📒", icon: BookOpen },
  { name: "Staff Payroll", view: "staff", emoji: "👥", icon: Users },
  { name: "Vendors Log", view: "vendors", emoji: "🚚", icon: Truck },
  { name: "Wastage Book", view: "wastage", emoji: "🗑️", icon: Trash2 },
  { name: "Inventory & Recipes", view: "inventory", emoji: "📦", icon: Package },
  { name: "Profit & Reports", view: "reports", emoji: "📈", icon: BarChart3 },
  { name: "Expenses Tracker", view: "expenses", emoji: "💸", icon: Landmark },
  { name: "Advanced & AI", view: "advanced", emoji: "🤖", icon: Sparkles },
];

const ACTIVE_SHOP_KEY = "dukaansathi.activeShop";

function OwnerHome() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { data: memberships } = useMyShops();
  const [activeView, setActiveView] = useState<string>("dashboard");
  const [ownerName, setOwnerName] = useState("Owner");
  const [inventorySubTab, setInventorySubTab] = useState<"ingredients" | "recipes">("ingredients");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        const name =
          data.user.user_metadata?.full_name || data.user.email?.split("@")[0] || "Owner";
        setOwnerName(name);
      }
    });
  }, []);

  // Dashboard KPI metrics states
  const [salesToday, setSalesToday] = useState(0);
  const [ordersToday, setOrdersToday] = useState(0);
  const [expensesToday, setExpensesToday] = useState(0);
  const [creditToday, setCreditToday] = useState(0);
  const [pendingBillsCount, setPendingBillsCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [activeWaitersCount, setActiveWaitersCount] = useState(0);
  const [vendorDueCount, setVendorDueCount] = useState(0);
  const [aiInsights, setAiInsights] = useState<string[]>([]);
  const [currentPlan, setCurrentPlan] = useState("Free Trial");

  const shop = useMemo(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(ACTIVE_SHOP_KEY) : null;
    const asOwner = (memberships ?? []).filter((m) => m.role === "owner" && m.accepted_at);
    return asOwner.find((m) => m.shop_id === saved)?.shop ?? asOwner[0]?.shop ?? null;
  }, [memberships]);

  const trialDaysLeft = useMemo(() => {
    if (!shop) return 14;
    return Math.max(
      0,
      14 -
        Math.floor(
          (Date.now() - new Date(shop.trial_started_at).getTime()) / (1000 * 60 * 60 * 24),
        ),
    );
  }, [shop]);

  useEffect(() => {
    if (shop) {
      fetchDashboardKPIs();
      const savedPlan = localStorage.getItem(`dukaansathi.plan.${shop.id}`) || "Free Trial";
      setCurrentPlan(savedPlan);
    }
  }, [shop, activeView]);

  async function fetchDashboardKPIs() {
    if (!shop) return;

    const today = new Date().toISOString().split("T")[0];
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    // 1. Fetch Today's Sales & Orders
    const { data: ordersData } = await supabase
      .from("orders")
      .select("total_amount, payment_mode")
      .eq("shop_id", shop.id)
      .gte("created_at", todayStart.toISOString());

    const totalSales = ordersData?.reduce((s, o) => s + Number(o.total_amount), 0) || 0;
    const countOrders = ordersData?.length || 0;
    setSalesToday(totalSales);
    setOrdersToday(countOrders);

    // Today's Credit sales
    const totalCredit =
      ordersData
        ?.filter((o) => o.payment_mode === "Credit")
        .reduce((s, o) => s + Number(o.total_amount), 0) || 0;
    setCreditToday(totalCredit);

    // 2. Fetch Today's Expenses
    const { data: expData } = await supabase
      .from("expenses" as any)
      .select("amount")
      .eq("shop_id", shop.id)
      .eq("date", today);
    const totalExp = expData?.reduce((s, e) => s + Number(e.amount), 0) || 0;
    setExpensesToday(totalExp);

    // 3. Fetch Pending table orders
    const { count: pendingCount } = await supabase
      .from("table_orders")
      .select("*", { count: "exact", head: true })
      .eq("shop_id", shop.id)
      .eq("status", "bill_requested");
    setPendingBillsCount(pendingCount || 0);

    // 4. Fetch low stock count
    const { data: ingredients } = await supabase
      .from("ingredients")
      .select("id, current_stock, low_stock_alert_threshold, ingredient_name_en")
      .eq("shop_id", shop.id);

    const lowStock =
      ingredients?.filter((ing) => {
        return (
          ing.low_stock_alert_threshold &&
          Number(ing.current_stock) <= Number(ing.low_stock_alert_threshold)
        );
      }) || [];
    setLowStockCount(lowStock.length);

    // 5. Fetch Active Waiters
    const { count: waitersCount } = await supabase
      .from("shop_members")
      .select("*", { count: "exact", head: true })
      .eq("shop_id", shop.id)
      .eq("role", "waiter")
      .eq("is_active", true);
    setActiveWaitersCount(waitersCount || 0);

    // 6. Fetch Vendor Due
    const { data: vendors } = await supabase
      .from("vendors")
      .select("total_outstanding")
      .eq("shop_id", shop.id);
    const totalVendorDue = vendors?.reduce((s, v) => s + Number(v.total_outstanding), 0) || 0;
    setVendorDueCount(totalVendorDue);

    // Generate dynamic AI Insights
    const insights: string[] = ["Friday evenings are busiest. Prepare extra staff."];
    if (totalSales > 1000) insights.push("Chai generated the highest profit today.");
    if (lowStock.length > 0) {
      insights.push(
        `You should reorder: ${lowStock
          .map((l) => l.ingredient_name_en)
          .slice(0, 2)
          .join(", ")}`,
      );
    } else {
      insights.push("Stock levels are healthy.");
    }
    setAiInsights(insights);
  }

  const profitToday = salesToday - expensesToday;

  if (!shop) {
    return <div className="p-5 text-center text-muted-foreground">{t("generic.loading")}</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* PERSISTENT DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border h-screen sticky top-0">
        <div className="p-6 border-b border-border flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white text-lg font-bold">
            D
          </div>
          <div>
            <div className="text-sm font-bold text-foreground">DukaanSathi</div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wide">
              {shop.shop_name}
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isSelected = activeView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => setActiveView(item.view)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4.5 w-4.5 ${isSelected ? "text-primary-foreground" : "text-primary"}`}
                  />
                  <span>{item.name}</span>
                </div>
                <ChevronRight
                  className={`h-3.5 w-3.5 opacity-60 ${isSelected ? "text-primary-foreground" : "text-muted-foreground"}`}
                />
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/" });
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{t("cta.logout")}</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {activeView !== "dashboard" && (
              <button
                onClick={() => setActiveView("dashboard")}
                className="md:hidden text-primary font-bold text-sm bg-secondary px-2.5 py-1 rounded-lg"
              >
                ← Back
              </button>
            )}
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                {t("role.owner")}
              </div>
              <div className="text-lg font-bold text-primary">{shop.shop_name}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                navigate({ to: "/" });
              }}
              className="md:hidden rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
            >
              {t("cta.logout")}
            </button>
          </div>
        </header>

        {/* CONTENT AREA */}
        <main className="flex-1 p-5 md:p-8 max-w-7xl mx-auto w-full">
          {activeView === "dashboard" ? (
            <OwnerDashboardHome
              shopId={shop.id}
              shopName={shop.shop_name}
              ownerName={ownerName}
              onNavigate={(view) => setActiveView(view)}
            />
          ) : (
            <div className="py-2">
              {activeView === "billing" && <HomeBilling shopId={shop.id} />}
              {activeView === "tables" && <TablesView shopId={shop.id} />}
              {activeView === "orders" && <OrdersLedger shopId={shop.id} />}
              {activeView === "credit" && <CreditLedger shopId={shop.id} />}
              {activeView === "staff" && <StaffManagement shopId={shop.id} />}
              {activeView === "vendors" && <VendorManagement shopId={shop.id} />}
              {activeView === "wastage" && <WastageLog shopId={shop.id} />}
              {activeView === "inventory" && (
                <div className="space-y-4">
                  {/* Tab Selector */}
                  <div className="flex border-b border-border gap-2">
                    <button
                      onClick={() => setInventorySubTab("ingredients")}
                      className={`h-10 px-4 text-xs font-black border-b-2 transition-all ${
                        inventorySubTab === "ingredients"
                          ? "border-primary text-primary font-black"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Raw Stock / Ingredients
                    </button>
                    <button
                      onClick={() => setInventorySubTab("recipes")}
                      className={`h-10 px-4 text-xs font-black border-b-2 transition-all ${
                        inventorySubTab === "recipes"
                          ? "border-primary text-primary font-black"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Recipe Builder
                    </button>
                  </div>
                  {inventorySubTab === "ingredients" ? (
                    <IngredientsManagement shopId={shop.id} />
                  ) : (
                    <RecipeBuilder shopId={shop.id} />
                  )}
                </div>
              )}
              {activeView === "menu" && (
                <MenuManager shopId={shop.id} slug={shop.public_menu_slug} />
              )}
              {activeView === "reports" && <ProfitReports shopId={shop.id} />}
              {activeView === "expenses" && <ExpensesLedger shopId={shop.id} />}
              {activeView === "advanced" && <AdvancedMarketing shopId={shop.id} />}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
