import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";
import { toast, Toaster } from "sonner";
import {
  ClipboardList,
  CheckCircle,
  ShieldAlert,
  Sparkles,
  Home,
  User,
  Coffee,
  ChefHat,
  Bell,
  CheckSquare,
  Play,
  CheckCircle2,
  Lock,
} from "lucide-react";

// Import waiter components
import { WaiterTables } from "@/components/waiter/WaiterTables";
import { WaiterOrderScreen } from "@/components/waiter/WaiterOrderScreen";

export const Route = createFileRoute("/staff/join/$role/$slug")({
  ssr: false,
  component: StaffJoinPortal,
});

interface Shop {
  id: string;
  shop_name: string;
  public_menu_slug: string;
  logo_url?: string;
}

function StaffJoinPortal() {
  const { role, slug } = Route.useParams();
  const { t, lang } = useI18n();
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(`dukaansathi.staff.phone.${role}`) || "";
    }
    return "";
  });
  const [address, setAddress] = useState("");
  const [experience, setExperience] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  // Membership Status
  const [status, setStatus] = useState<"unregistered" | "pending" | "approved">("unregistered");
  const [memberRecord, setMemberRecord] = useState<any>(null);

  // Waiter Tabs
  const [waiterActiveTab, setWaiterActiveTab] = useState<
    "tables" | "requests" | "kitchen" | "profile"
  >("tables");
  const [selectedTable, setSelectedTable] = useState<any | null>(null);

  // Chef state
  const [kitchenItems, setKitchenItems] = useState<any[]>([]);

  useEffect(() => {
    fetchShopAndStatus();
  }, [slug, phone, role]);

  // Realtime subscription for Chef and Waiter dashboards
  useEffect(() => {
    if (status !== "approved" || !shop) return;

    const channel = supabase
      .channel("staff-dashboard-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "table_order_items" }, () => {
        if (role === "chef") fetchKitchenItems(shop.id);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications_log" }, () => {
        if (role === "chef") fetchKitchenItems(shop.id);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [status, shop, role]);

  useEffect(() => {
    if (status !== "approved" || role !== "waiter" || !shop) return;

    const readyChannel = supabase
      .channel("waiter-food-ready-toast")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "table_order_items" },
        async (payload: any) => {
          if (payload.new && payload.new.status === "ready" && payload.old?.status !== "ready") {
            const { data: itemData } = await supabase
              .from("table_order_items")
              .select(
                `
                quantity,
                menu_item:menu_items(item_name_en),
                table_order:table_orders(
                  table:tables(table_number)
                )
              `,
              )
              .eq("id", payload.new.id)
              .maybeSingle();

            if (itemData) {
              const itemName = (itemData as any).menu_item?.item_name_en || "Food Item";
              const tableNum = (itemData as any).table_order?.table?.table_number || "Counter";
              toast.success(
                `🍳 Food Ready: Table ${tableNum} - ${itemData.quantity}x ${itemName} is ready!`,
                {
                  duration: 6000,
                },
              );
            }
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(readyChannel);
    };
  }, [status, shop, role]);

  async function fetchShopAndStatus() {
    setLoading(true);
    // Fetch shop details
    const { data: shopData } = await supabase
      .from("shops")
      .select("id, shop_name, public_menu_slug")
      .eq("public_menu_slug", slug)
      .maybeSingle();

    if (!shopData) {
      toast.error("Shop not found!");
      setLoading(false);
      return;
    }
    setShop(shopData as Shop);

    if (phone) {
      // Check pending/active status in shop_members
      const { data: membership } = await supabase
        .from("shop_members")
        .select("id, accepted_at, is_active, role, staff_id")
        .eq("shop_id", shopData.id)
        .eq("invited_phone", phone)
        .eq("role", role)
        .maybeSingle();

      if (membership) {
        setMemberRecord(membership);
        if (membership.accepted_at && membership.is_active) {
          setStatus("approved");
          if (role === "chef") fetchKitchenItems(shopData.id);
        } else {
          setStatus("pending");
        }
      } else {
        setStatus("unregistered");
      }
    } else {
      setStatus("unregistered");
    }
    setLoading(false);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !shop) return;

    let normalizedPhone = phone.trim();
    if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;

    setLoading(true);

    // 1. Create entry in staff list ledger
    const { data: staffRow, error: staffErr } = await supabase
      .from("staff")
      .insert({
        shop_id: shop.id,
        staff_name: name.trim(),
        role: role.charAt(0).toUpperCase() + role.slice(1),
        phone: normalizedPhone,
      })
      .select()
      .single();

    if (staffErr) {
      toast.error(staffErr.message);
      setLoading(false);
      return;
    }

    // 2. Request membership request entry (is_active = false)
    const { error: memErr } = await supabase.from("shop_members").insert({
      shop_id: shop.id,
      invited_phone: normalizedPhone,
      role: role as any,
      staff_id: staffRow.id,
      is_active: false,
      accepted_at: null,
    });

    if (memErr) {
      toast.error(memErr.message);
      setLoading(false);
      return;
    }

    localStorage.setItem(`dukaansathi.staff.phone.${role}`, normalizedPhone);
    setPhone(normalizedPhone);
    setStatus("pending");
    setLoading(false);
    toast.success("Application request sent successfully!");
  }

  // Chef state loaders
  async function fetchKitchenItems(shopIdStr: string) {
    const { data } = await supabase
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

    const activeItems = (data || []).filter((item: any) => {
      return item.menu_item && item.table_order && item.table_order.status !== "completed";
    });
    setKitchenItems(activeItems);
  }

  async function handleChefStatusUpdate(itemId: string, newStatus: string, tableNum: string) {
    const { error } = await supabase
      .from("table_order_items")
      .update({ status: newStatus })
      .eq("id", itemId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`Food set to ${newStatus}!`);

      // If food is ready, push a real-time waiter alert notification log entry
      if (newStatus === "ready" && shop) {
        await supabase.from("notifications_log").insert({
          shop_id: shop.id,
          type: `Table ${tableNum} Food Ready`,
          read: false,
        });
      }

      if (shop) fetchKitchenItems(shop.id);
    }
  }

  function handleReset() {
    localStorage.removeItem(`dukaansathi.staff.phone.${role}`);
    setPhone("");
    setName("");
    setAddress("");
    setExperience("");
    setStatus("unregistered");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm font-bold animate-pulse">
        Connecting to DukaanSathi Server...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Toaster position="top-center" />

      {/* Dynamic header display */}
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-6">
        <div>
          <div className="text-[10px] uppercase font-black tracking-widest text-primary flex items-center gap-1">
            <Lock className="h-3 w-3" /> Staff Secure Node
          </div>
          <h2 className="text-lg font-bold text-foreground">{shop?.shop_name}</h2>
        </div>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-md px-5 pt-6">
        {/* Onboarding registration view */}
        {status === "unregistered" && (
          <form
            onSubmit={handleRegister}
            className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-lg"
          >
            <div className="text-center space-y-1">
              <Sparkles className="h-10 w-10 text-primary mx-auto animate-bounce" />
              <h2 className="text-lg font-black text-foreground capitalize">Join as {role}</h2>
              <p className="text-xs text-muted-foreground">
                Register your details. Access will unlock upon owner approval.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ramesh Kumar"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Mobile Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                maxLength={10}
                required
              />
            </div>

            {role === "chef" ? (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Experience (in years)
                </label>
                <input
                  type="text"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. 5 Years in Tandoor"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                />
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Address Details
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, Local area details"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 bg-primary text-primary-foreground font-black text-xs uppercase rounded-xl active:scale-98 transition shadow"
            >
              Request Portal Approval
            </button>
          </form>
        )}

        {/* Pending Screen */}
        {status === "pending" && (
          <div className="bg-card border border-border rounded-2xl p-6 text-center space-y-4 shadow-lg">
            <Sparkles className="h-12 w-12 text-amber-500 mx-auto animate-pulse" />
            <h2 className="text-lg font-black text-foreground">Pending Approval</h2>
            <p className="text-xs text-muted-foreground px-4">
              Your registration is sent. Once the owner approves your staff role inside the
              dashboard, your workspace will activate.
            </p>
            <div className="text-xs font-bold text-muted-foreground py-2.5 border-y border-border">
              Phone: {phone} | Role: <span className="capitalize">{role}</span>
            </div>
            <button
              onClick={handleReset}
              className="text-xs text-rose-600 underline font-bold active:scale-95 transition"
            >
              Reset / Cancel request
            </button>
          </div>
        )}

        {/* Approved Staff Workspace Dashboards */}
        {status === "approved" && shop && (
          <div className="space-y-4">
            {/* ROLE WAITER WORKSPACE */}
            {role === "waiter" && (
              <div className="space-y-4">
                {selectedTable ? (
                  <WaiterOrderScreen
                    shopId={shop.id}
                    table={selectedTable}
                    onBack={() => setSelectedTable(null)}
                  />
                ) : (
                  <div className="space-y-4">
                    {/* Waiter Tab panels */}
                    {waiterActiveTab === "tables" && (
                      <div className="space-y-3">
                        <WaiterTables shopId={shop.id} onSelectTable={setSelectedTable} />
                      </div>
                    )}

                    {waiterActiveTab === "requests" && (
                      <div className="space-y-3">
                        <WaiterRequestsList shopId={shop.id} tableNumber={null} />
                      </div>
                    )}

                    {waiterActiveTab === "kitchen" && (
                      <div className="space-y-3">
                        <WaiterKitchenStatus shopId={shop.id} />
                      </div>
                    )}

                    {waiterActiveTab === "profile" && (
                      <div className="bg-card border border-border rounded-2xl p-5 text-center space-y-4 shadow-sm">
                        <div className="h-12 w-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center text-lg font-bold">
                          W
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground">Waiter Dashboard Terminal</h4>
                          <p className="text-xs text-muted-foreground">{phone}</p>
                        </div>
                        <button
                          onClick={handleReset}
                          className="w-full h-10 border border-rose-500/20 text-rose-600 font-bold text-xs rounded-xl hover:bg-rose-50 active:scale-95"
                        >
                          Logout Staff Profile
                        </button>
                      </div>
                    )}

                    {/* Waiter Mobile-first Bottom Navigation Bar */}
                    <div className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border flex justify-around items-center h-16 shadow-lg">
                      <button
                        onClick={() => setWaiterActiveTab("tables")}
                        className={`flex flex-col items-center justify-center w-full h-full transition ${
                          waiterActiveTab === "tables"
                            ? "text-primary font-black scale-105"
                            : "text-muted-foreground"
                        }`}
                      >
                        <Home className="h-5 w-5" />
                        <span className="text-[9px] mt-0.5">My Tables</span>
                      </button>

                      <button
                        onClick={() => setWaiterActiveTab("requests")}
                        className={`flex flex-col items-center justify-center w-full h-full transition relative ${
                          waiterActiveTab === "requests"
                            ? "text-primary font-black scale-105"
                            : "text-muted-foreground"
                        }`}
                      >
                        <Bell className="h-5 w-5" />
                        <span className="text-[9px] mt-0.5">Calls</span>
                      </button>

                      <button
                        onClick={() => setWaiterActiveTab("kitchen")}
                        className={`flex flex-col items-center justify-center w-full h-full transition ${
                          waiterActiveTab === "kitchen"
                            ? "text-primary font-black scale-105"
                            : "text-muted-foreground"
                        }`}
                      >
                        <Coffee className="h-5 w-5" />
                        <span className="text-[9px] mt-0.5">Kitchen</span>
                      </button>

                      <button
                        onClick={() => setWaiterActiveTab("profile")}
                        className={`flex flex-col items-center justify-center w-full h-full transition ${
                          waiterActiveTab === "profile"
                            ? "text-primary font-black scale-105"
                            : "text-muted-foreground"
                        }`}
                      >
                        <User className="h-5 w-5" />
                        <span className="text-[9px] mt-0.5">Profile</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ROLE CHEF WORKSPACE */}
            {role === "chef" && (
              <ChefWorkspaceView
                kitchenItems={kitchenItems}
                onStatusUpdate={handleChefStatusUpdate}
                onLogout={handleReset}
                lang={lang}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

// Chef Dashboard UI component
function ChefWorkspaceView({ kitchenItems, onStatusUpdate, onLogout, lang }: any) {
  const newOrders = kitchenItems.filter((i: any) => i.status === "pending" || !i.status);
  const preparingOrders = kitchenItems.filter((i: any) => i.status === "preparing");
  const readyOrders = kitchenItems.filter((i: any) => i.status === "ready");
  const completedOrders = kitchenItems.filter(
    (i: any) => i.status === "served" || i.status === "completed",
  );

  const [chefTab, setChefTab] = useState<"new" | "preparing" | "ready" | "completed">("new");

  return (
    <div className="space-y-4">
      {/* Chef tab select */}
      <div className="grid grid-cols-4 gap-1 bg-muted p-1 rounded-xl text-[10px] font-black uppercase text-center">
        <button
          onClick={() => setChefTab("new")}
          className={`py-2 rounded transition-all ${chefTab === "new" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`}
        >
          New ({newOrders.length})
        </button>
        <button
          onClick={() => setChefTab("preparing")}
          className={`py-2 rounded transition-all ${chefTab === "preparing" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`}
        >
          Prep ({preparingOrders.length})
        </button>
        <button
          onClick={() => setChefTab("ready")}
          className={`py-2 rounded transition-all ${chefTab === "ready" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`}
        >
          Ready ({readyOrders.length})
        </button>
        <button
          onClick={() => setChefTab("completed")}
          className={`py-2 rounded transition-all ${chefTab === "completed" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`}
        >
          Done
        </button>
      </div>

      <div className="space-y-3">
        {chefTab === "new" &&
          renderChefList(
            newOrders,
            "Accept",
            "preparing",
            "bg-rose-500/5 border-rose-500/20 text-rose-950",
          )}
        {chefTab === "preparing" &&
          renderChefList(
            preparingOrders,
            "Set Ready",
            "ready",
            "bg-blue-500/5 border-blue-500/20 text-blue-950",
          )}
        {chefTab === "ready" &&
          renderChefList(
            readyOrders,
            "Mark Served",
            "served",
            "bg-violet-500/5 border-violet-500/20 text-violet-950",
          )}
        {chefTab === "completed" && (
          <div className="space-y-2">
            {completedOrders.slice(-5).map((item: any) => (
              <div
                key={item.id}
                className="p-3 bg-muted/10 border border-border rounded-xl text-xs flex justify-between"
              >
                <span>
                  {item.menu_item?.item_name_en} x{item.quantity}
                </span>
                <span className="text-emerald-600 font-bold uppercase text-[9px]">Completed</span>
              </div>
            ))}
            <button
              onClick={onLogout}
              className="w-full h-10 mt-6 border border-rose-500/20 text-rose-600 font-bold text-xs rounded-xl active:scale-95"
            >
              Logout Chef Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );

  function renderChefList(
    list: any[],
    buttonLabel: string,
    targetStatus: string,
    styleCard: string,
  ) {
    if (list.length === 0) {
      return (
        <div className="text-center py-10 text-xs text-muted-foreground border border-dashed border-border rounded-2xl bg-card">
          No food tickets in this section.
        </div>
      );
    }

    return list.map((item) => {
      const name = localizedName(lang, {
        en: item.menu_item?.item_name_en,
        hi: item.menu_item?.item_name_hi,
        mr: item.menu_item?.item_name_mr,
      });

      return (
        <div key={item.id} className={`p-4 rounded-2xl border ${styleCard} space-y-3 shadow-sm`}>
          <div className="flex justify-between items-center text-xs">
            <span className="font-extrabold text-sm uppercase">
              Table {item.table_order?.table?.table_number || "Counter"}
            </span>
            <span className="text-[10px] opacity-75">
              By: {item.table_order?.waiter?.full_name || "Self"}
            </span>
          </div>

          <div className="border-t border-border/30 pt-2 flex justify-between items-center">
            <div className="font-bold text-sm">
              {name} <span className="text-primary font-black">x{item.quantity}</span>
            </div>
          </div>

          {item.special_note && (
            <div className="text-[10px] font-bold bg-rose-500/10 text-rose-700 px-2 py-0.5 rounded border border-rose-500/20">
              Note: {item.special_note}
            </div>
          )}

          <button
            onClick={() =>
              onStatusUpdate(
                item.id,
                targetStatus,
                item.table_order?.table?.table_number || "Counter",
              )
            }
            className="w-full h-9 bg-primary text-primary-foreground font-black text-xs uppercase rounded-lg active:scale-95 transition shadow-sm"
          >
            {buttonLabel}
          </button>
        </div>
      );
    });
  }
}

// Realtime active waiter calls list
function WaiterRequestsList({ shopId }: { shopId: string }) {
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(fetchRequests, 8000);
    return () => clearInterval(interval);
  }, [shopId]);

  async function fetchRequests() {
    const { data } = await supabase
      .from("notifications_log")
      .select("*")
      .eq("shop_id", shopId)
      .eq("read", false)
      .order("sent_at", { ascending: false });
    setRequests(data || []);
  }

  async function handleDismiss(id: string) {
    await supabase.from("notifications_log").update({ read: true }).eq("id", id);
    toast.success("Request processed successfully!");
    fetchRequests();
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-10 text-xs text-muted-foreground border border-dashed border-border rounded-2xl bg-card">
        No active calls or requests.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {requests.map((r) => (
        <div
          key={r.id}
          className="p-4 rounded-xl border border-rose-500/25 bg-rose-500/5 text-xs flex justify-between items-center"
        >
          <div>
            <div className="font-extrabold text-rose-950">🔔 {r.type}</div>
            <div className="text-[10px] text-rose-700/80 mt-0.5">
              Received:{" "}
              {new Date(r.sent_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
          <button
            onClick={() => handleDismiss(r.id)}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg active:scale-95 transition"
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}

// Waiter Kitchen pickup ready alerts & active KOT states tracker
function WaiterKitchenStatus({ shopId }: { shopId: string }) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    fetchKitchenStatusItems();
    const interval = setInterval(fetchKitchenStatusItems, 8000);
    return () => clearInterval(interval);
  }, [shopId]);

  async function fetchKitchenStatusItems() {
    const { data } = await supabase
      .from("table_order_items")
      .select(
        `
        *,
        menu_item:menu_items(item_name_en),
        table_order:table_orders(
          status,
          table_id,
          table:tables(table_number)
        )
      `,
      )
      .neq("status", "served")
      .order("added_at", { ascending: false });

    const active = (data || []).filter(
      (item: any) => item.table_order && item.table_order.status !== "completed",
    );
    setItems(active);
  }

  async function handleServe(item: any) {
    const { error } = await supabase
      .from("table_order_items")
      .update({ status: "served" })
      .eq("id", item.id);

    if (!error) {
      // Transition table status to eating
      if (item.table_order?.table_id) {
        await supabase
          .from("tables")
          .update({ status: "eating" })
          .eq("id", item.table_order.table_id);
      }
      toast.success("Food served!");
      fetchKitchenStatusItems();
    } else {
      toast.error(error.message);
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-10 text-xs text-muted-foreground border border-dashed border-border rounded-2xl bg-card">
        No active orders cooking or waiting in the kitchen.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-card border border-border p-4 rounded-xl">
        <h4 className="text-xs font-bold text-foreground mb-1">Kitchen Status Tracker Guide</h4>
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Follow your active table items through each kitchen preparation phase:
          <span className="block mt-1 font-semibold text-primary">
            KOT Sent ➡️ Preparing ➡️ Ready for Pickup
          </span>
        </p>
      </div>

      <div className="space-y-2">
        {items.map((it) => {
          const status = it.status || "pending";
          return (
            <div
              key={it.id}
              className="p-4 rounded-2xl border border-border bg-card shadow-sm space-y-3 text-xs"
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-extrabold text-foreground">
                    Table {it.table_order?.table?.table_number}: {it.menu_item?.item_name_en}{" "}
                    <span className="text-primary font-black">x{it.quantity}</span>
                  </div>
                  {it.special_note && (
                    <div className="text-[9px] text-rose-600 font-bold mt-0.5">
                      Note: {it.special_note}
                    </div>
                  )}
                </div>
                {status === "ready" && (
                  <button
                    onClick={() => handleServe(it)}
                    className="px-3 h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg active:scale-95 transition shadow-sm"
                  >
                    Mark Served
                  </button>
                )}
              </div>

              {/* Steps Progress Visual Indicators */}
              <div className="grid grid-cols-3 gap-1 pt-1">
                {[
                  { key: "pending", label: "KOT Sent", color: "bg-orange-500 text-white" },
                  { key: "preparing", label: "Preparing", color: "bg-amber-500 text-white" },
                  { key: "ready", label: "Ready", color: "bg-violet-600 text-white" },
                ].map((step, idx) => {
                  const isCurrent = status === step.key;
                  const isPassed =
                    (status === "preparing" && idx < 1) || (status === "ready" && idx < 2);
                  return (
                    <div
                      key={step.key}
                      className={`py-1 rounded text-center text-[9px] font-bold ${
                        isCurrent
                          ? step.color
                          : isPassed
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "bg-muted text-muted-foreground border border-border"
                      }`}
                    >
                      {step.label}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
