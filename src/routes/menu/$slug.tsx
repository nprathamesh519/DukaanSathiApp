import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName, type Lang } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";
import { formatINR } from "@/lib/format";
import { toast, Toaster } from "sonner";
import {
  Bell,
  Receipt,
  Star,
  Search,
  Filter,
  X,
  ShoppingCart,
  ShoppingBag,
  Plus,
  Minus,
  Grid,
  GlassWater,
  Info,
  Trash2,
} from "lucide-react";

interface Shop {
  id: string;
  shop_name: string;
  public_menu_slug: string;
}

interface MenuItem {
  id: string;
  item_name_en: string;
  item_name_hi: string | null;
  item_name_mr: string | null;
  price: number;
  category: string | null;
  photo_url: string | null;
  is_available: boolean;
  display_order: number;
  description: string | null;
  is_veg: boolean;
  spicy_level: string;
}

export const Route = createFileRoute("/menu/$slug")({
  ssr: false,
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — Menu` },
      { name: "description", content: `Menu — powered by DukaanSathi` },
      { name: "robots", content: "index,follow" },
    ],
  }),
  component: PublicMenu,
});

function PublicMenu() {
  const { slug } = Route.useParams();
  const { t, lang } = useI18n();
  const [shop, setShop] = useState<Shop | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Table state from URL
  const [tableId, setTableId] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<string | null>(null);

  // Search & Veg filter
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  // Feedback states
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");

  const [servicePanelOpen, setServicePanelOpen] = useState(false);
  const [restaurantInfoOpen, setRestaurantInfoOpen] = useState(false);

  // Customer Self Ordering Cart State
  const [cart, setCart] = useState<{ [itemId: string]: number }>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    // Parse table query parameter
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tblId = params.get("table");
      if (tblId) {
        setTableId(tblId);
        fetchTableNumber(tblId);
      }
    }
  }, []);

  async function fetchTableNumber(tblId: string) {
    const { data } = await supabase
      .from("tables")
      .select("table_number")
      .eq("id", tblId)
      .maybeSingle();
    if (data) setTableNumber(data.table_number);
  }

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: shopData, error: shopErr } = await supabase
        .from("shops")
        .select("id, shop_name, public_menu_slug")
        .eq("public_menu_slug", slug)
        .maybeSingle();
      if (shopErr || !shopData) {
        setError(t("generic.error"));
        setLoading(false);
        return;
      }
      setShop(shopData as Shop);
      const { data: menuData, error: menuErr } = await supabase
        .from("menu_items")
        .select(
          "id, item_name_en, item_name_hi, item_name_mr, price, category, photo_url, is_available, display_order, description, is_veg, spicy_level",
        )
        .eq("shop_id", shopData.id)
        .eq("is_active", true)
        .order("display_order", { ascending: true });
      if (menuErr) {
        setError(t("generic.error"));
      } else {
        setItems((menuData ?? []) as MenuItem[]);
      }
      setLoading(false);
    })();
  }, [slug, t]);

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      const name = localizedName(lang, {
        en: it.item_name_en,
        hi: it.item_name_hi,
        mr: it.item_name_mr,
      }).toLowerCase();
      const matchesSearch = name.includes(searchQuery.toLowerCase());
      const matchesVeg = !vegOnly || it.is_veg;
      return matchesSearch && matchesVeg;
    });
  }, [items, searchQuery, vegOnly, lang]);

  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filteredItems) {
      const cat = item.category?.trim() || "Menu";
      const arr = map.get(cat) ?? [];
      arr.push(item);
      map.set(cat, arr);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  async function handleServiceRequest(requestType: string) {
    if (!shop) return;
    let label = requestType;
    if (tableNumber) {
      label = `${requestType} - Table ${tableNumber}`;
    } else {
      const num = prompt("Please enter your Table Number / टेबल नंबर डालें:");
      if (!num) return;
      label = `${requestType} - Table ${num}`;
    }

    const { error: alertErr } = await supabase.from("notifications_log").insert({
      shop_id: shop.id,
      type: label,
      read: false,
    });

    if (alertErr) {
      toast.error(alertErr.message);
    } else {
      toast.success(`${requestType} sent successfully! / अनुरोध भेजा गया।`);
    }
  }

  async function handleCallWaiter() {
    await handleServiceRequest("Call Waiter");
  }

  async function handleRequestBill() {
    await handleServiceRequest("Request Bill");
  }

  async function handleSubmitFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!shop) return;

    // Log to feedback table
    const { error: fErr } = await supabase.from("feedback" as any).insert({
      shop_id: shop.id,
      rating_food: rating,
      rating_service: rating,
      rating_cleanliness: rating,
      comments: feedbackText.trim() || null,
    });

    if (fErr) {
      toast.error(fErr.message);
      return;
    }

    // Alert notifications
    await supabase.from("notifications_log").insert({
      shop_id: shop.id,
      type: `Feedback - Rating: ${rating} Star(s). Message: ${feedbackText}`,
      read: false,
    });

    toast.success("Thank you for your feedback! / आपकी प्रतिक्रिया के लिए धन्यवाद!");
    setFeedbackText("");
    setFeedbackOpen(false);
  }

  // Cart operations
  const cartItemsList = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const item = items.find((it) => it.id === id);
        return item ? { item, qty } : null;
      })
      .filter((c): c is { item: MenuItem; qty: number } => c !== null);
  }, [cart, items]);

  const cartTotal = useMemo(() => {
    return cartItemsList.reduce((sum, c) => sum + c.item.price * c.qty, 0);
  }, [cartItemsList]);

  async function handlePlaceOrder() {
    if (!shop || cartItemsList.length === 0) return;

    // Need table info
    let finalTableId = tableId;
    let finalTableNumber = tableNumber;

    if (!finalTableNumber) {
      const num = prompt("Please enter your Table Number to place order / टेबल नंबर डालें:");
      if (!num) return;
      finalTableNumber = num;

      // Attempt to resolve table ID from table number
      const { data: tblData } = await supabase
        .from("tables")
        .select("id")
        .eq("shop_id", shop.id)
        .eq("table_number", num)
        .maybeSingle();
      if (tblData) finalTableId = tblData.id;
    }

    setPlacingOrder(true);

    if (finalTableId) {
      // 1. Check for active table order
      const { data: openOrd } = await supabase
        .from("table_orders")
        .select("id")
        .eq("table_id", finalTableId)
        .neq("status", "completed")
        .maybeSingle();

      let tableOrderId = openOrd?.id;
      if (!tableOrderId) {
        const { data: newTblOrd, error: errTbl } = await supabase
          .from("table_orders")
          .insert({
            shop_id: shop.id,
            table_id: finalTableId,
            status: "open",
          })
          .select()
          .single();
        if (errTbl) {
          toast.error(errTbl.message);
          setPlacingOrder(false);
          return;
        }
        tableOrderId = newTblOrd.id;
      }

      // 2. Insert items
      const tableOrderItems = cartItemsList.map((c) => ({
        table_order_id: tableOrderId,
        menu_item_id: c.item.id,
        quantity: c.qty,
        price_at_order: c.item.price,
        notes: "Self-ordered via QR Menu",
      }));

      const { error: itemsErr } = await supabase.from("table_order_items").insert(tableOrderItems);
      if (itemsErr) {
        toast.error(itemsErr.message);
        setPlacingOrder(false);
        return;
      }

      await supabase.from("tables").update({ status: "preparing" }).eq("id", finalTableId);
    } else {
      // 1. Create fallback order
      const { data: orderData, error: orderErr } = await supabase
        .from("orders")
        .insert({
          shop_id: shop.id,
          order_type: "Dine-In",
          total_amount: cartTotal,
          status: "new",
          payment_status: "pending",
        })
        .select()
        .single();

      if (orderErr) {
        toast.error(orderErr.message);
        setPlacingOrder(false);
        return;
      }

      // 2. Insert order items
      const orderItemsRows = cartItemsList.map((c) => ({
        order_id: orderData.id,
        menu_item_id: c.item.id,
        quantity: c.qty,
        price: c.item.price,
      }));

      const { error: itemsErr } = await supabase.from("order_items").insert(orderItemsRows);

      if (itemsErr) {
        toast.error(itemsErr.message);
        setPlacingOrder(false);
        return;
      }
    }

    // 3. Add to notifications log for kitchen realtime display alert!
    await supabase.from("notifications_log").insert({
      shop_id: shop.id,
      type: `New Self-Order - Table ${finalTableNumber} (Total: ${formatINR(cartTotal)})`,
      read: false,
    });

    toast.success("Order placed successfully! Sent to kitchen. / ऑर्डर सफलतापूर्वक भेजा गया!");
    setCart({});
    setCartOpen(false);
    setPlacingOrder(false);
  }

  function updateQty(itemId: string, diff: number) {
    setCart((prev) => {
      const next = { ...prev };
      const current = next[itemId] || 0;
      const nextVal = current + diff;
      if (nextVal <= 0) delete next[itemId];
      else next[itemId] = nextVal;
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-background pb-28">
      <Toaster position="top-center" />

      {/* Sticky App Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-black">
              Digital Menu
            </div>
            <div className="text-base font-extrabold text-primary">{shop?.shop_name ?? "…"}</div>
            {tableNumber && (
              <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black uppercase mt-1 inline-block">
                Table {tableNumber}
              </span>
            )}
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Main Catalog Menu List */}
      <main className="mx-auto max-w-2xl px-5 pt-4 space-y-4">
        {/* Search & filters */}
        <div className="flex gap-2 items-center">
          <div className="flex-1 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes... / खोजें..."
              className="h-9 w-full bg-transparent text-xs text-foreground outline-none"
            />
          </div>
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`h-9 px-3 rounded-xl border text-[10px] font-black uppercase flex items-center gap-1 transition ${
              vegOnly
                ? "bg-emerald-500/10 border-emerald-500 text-emerald-600"
                : "bg-card border-border text-muted-foreground"
            }`}
          >
            <Filter className="h-3.5 w-3.5" /> Veg Only
          </button>
        </div>

        {loading && (
          <p className="py-10 text-center text-muted-foreground">{t("generic.loading")}</p>
        )}
        {error && <p className="py-10 text-center text-destructive">{error}</p>}

        {grouped.map(([cat, list]) => (
          <section key={cat} className="mb-6">
            <h2 className="mb-2 text-xs font-black uppercase tracking-wider text-muted-foreground">
              {cat}
            </h2>
            <ul className="space-y-2">
              {list.map((item) => (
                <MenuRow
                  key={item.id}
                  item={item}
                  lang={lang}
                  qty={cart[item.id] || 0}
                  onAdd={() => updateQty(item.id, 1)}
                  onRemove={() => updateQty(item.id, -1)}
                />
              ))}
            </ul>
          </section>
        ))}
      </main>

      {/* Dynamic bottom self-ordering cart triggers */}
      {cartItemsList.length > 0 && (
        <div className="fixed bottom-20 inset-x-4 z-40 max-w-md mx-auto bg-primary text-primary-foreground shadow-2xl rounded-2xl flex items-center justify-between p-3.5 transition-transform">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 animate-bounce" />
            <div className="text-left">
              <div className="text-xs font-bold">{cartItemsList.length} Items Selected</div>
              <div className="text-[10px] opacity-90 font-black">Total: {formatINR(cartTotal)}</div>
            </div>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="bg-white text-primary px-4 py-1.5 rounded-lg text-xs font-bold active:scale-95 transition"
          >
            Review Cart
          </button>
        </div>
      )}

      {/* Floating Action Bar */}
      {shop && (
        <div className="fixed bottom-4 inset-x-4 z-40 max-w-md mx-auto bg-card/90 backdrop-blur border border-border/80 shadow-2xl rounded-2xl flex items-center justify-around p-3 gap-2">
          <button
            onClick={() => setServicePanelOpen(true)}
            className="flex-1 flex flex-col items-center gap-0.5 text-[10px] font-bold text-foreground py-1 bg-secondary rounded-lg active:scale-95 transition"
          >
            <Grid className="h-5 w-5 text-primary" />
            Service Desk
          </button>
          <button
            onClick={handleCallWaiter}
            className="flex-1 flex flex-col items-center gap-0.5 text-[10px] font-bold text-foreground py-1 bg-secondary rounded-lg active:scale-95 transition"
          >
            <Bell className="h-5 w-5 text-primary" />
            Call Waiter
          </button>
          <button
            onClick={() => setFeedbackOpen(true)}
            className="flex-1 flex flex-col items-center gap-0.5 text-[10px] font-bold text-foreground py-1 bg-secondary rounded-lg active:scale-95 transition"
          >
            <Star className="h-5 w-5 text-primary" />
            Feedback
          </button>
        </div>
      )}

      {/* Service Request Drawer Modal */}
      {servicePanelOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-5 shadow-2xl space-y-4 relative flex flex-col">
            <button
              onClick={() => {
                setServicePanelOpen(false);
                setRestaurantInfoOpen(false);
              }}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 border-b border-border pb-2">
              <Grid className="h-4.5 w-4.5 text-primary" /> Service Requests
            </h3>

            {restaurantInfoOpen ? (
              <div className="space-y-3 text-xs bg-muted/20 p-4 rounded-xl border border-border text-left">
                <h4 className="font-extrabold text-foreground flex items-center gap-1">
                  <Info className="h-4 w-4 text-primary" /> {shop?.shop_name}
                </h4>
                <div className="space-y-1.5 text-muted-foreground">
                  <div>
                    <span className="font-bold">Address:</span> Pune, Maharashtra, India
                  </div>
                  <div>
                    <span className="font-bold">Hours:</span> 11:00 AM - 11:00 PM
                  </div>
                  <div>
                    <span className="font-bold">Platform:</span> Powered by DukaanSathi
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRestaurantInfoOpen(false)}
                  className="w-full h-8 bg-secondary text-foreground text-[10px] font-bold rounded-lg mt-2 active:scale-95"
                >
                  Back to Services
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleCallWaiter();
                    setServicePanelOpen(false);
                  }}
                  className="h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground"
                >
                  <Bell className="h-4.5 w-4.5 text-orange-500" />
                  Call Waiter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleServiceRequest("Request Water");
                    setServicePanelOpen(false);
                  }}
                  className="h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground"
                >
                  <GlassWater className="h-4.5 w-4.5 text-sky-500" />
                  Request Water
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleServiceRequest("Request Tissue");
                    setServicePanelOpen(false);
                  }}
                  className="h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground"
                >
                  <Grid className="h-4.5 w-4.5 text-zinc-500" />
                  Request Tissue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleServiceRequest("Request Spoon");
                    setServicePanelOpen(false);
                  }}
                  className="h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground"
                >
                  <Plus className="h-4.5 w-4.5 text-amber-500" />
                  Request Spoon
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleServiceRequest("Request Cleaning");
                    setServicePanelOpen(false);
                  }}
                  className="h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground"
                >
                  <Trash2 className="h-4.5 w-4.5 text-rose-500" />
                  Request Cleaning
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleRequestBill();
                    setServicePanelOpen(false);
                  }}
                  className="h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground"
                >
                  <Receipt className="h-4.5 w-4.5 text-emerald-500" />
                  Request Bill
                </button>
                <button
                  type="button"
                  onClick={() => setRestaurantInfoOpen(true)}
                  className="col-span-2 h-10 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 flex items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground"
                >
                  <Info className="h-4 w-4 text-primary" />
                  View Restaurant Information
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cart Dialog Review Panel */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-5 shadow-2xl space-y-4 relative flex flex-col">
            <button
              onClick={() => setCartOpen(false)}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1">
              <ShoppingBag className="h-4.5 w-4.5 text-primary" /> Review Order Items
            </h3>

            {/* List */}
            <div className="divide-y divide-border overflow-y-auto max-h-48">
              {cartItemsList.map(({ item, qty }) => (
                <div key={item.id} className="flex justify-between items-center py-2 text-xs">
                  <div>
                    <div className="font-semibold text-foreground">
                      {localizedName(lang, {
                        en: item.item_name_en,
                        hi: item.item_name_hi,
                        mr: item.item_name_mr,
                      })}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {formatINR(item.price)} each
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="p-1 rounded bg-secondary"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="font-bold w-4 text-center">{qty}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="p-1 rounded bg-secondary"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-border text-xs">
              <span className="font-bold">Estimated Grand Total:</span>
              <span className="font-black text-primary text-sm">{formatINR(cartTotal)}</span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placingOrder}
              className="w-full h-11 bg-primary text-primary-foreground font-black text-xs rounded-xl active:scale-95 disabled:opacity-50"
            >
              {placingOrder ? "Placing Order..." : "Confirm & Send to Kitchen"}
            </button>
          </div>
        </div>
      )}

      {/* Feedback Dialog */}
      {feedbackOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 relative flex flex-col items-center text-center">
            <button
              onClick={() => setFeedbackOpen(false)}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-sm font-bold text-foreground">Share Your Feedback</h3>

            <div className="flex gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="text-2xl transition transform active:scale-125"
                >
                  <Star
                    className={`h-8 w-8 ${star <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`}
                  />
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmitFeedback} className="w-full space-y-3">
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="What did you like? Any recommendations?"
                className="w-full h-24 rounded-lg border border-input bg-background p-3 text-xs outline-none resize-none text-left"
                required
              />
              <button
                type="submit"
                className="w-full h-10 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-95"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuRow({
  item,
  lang,
  qty,
  onAdd,
  onRemove,
}: {
  item: MenuItem;
  lang: Lang;
  qty: number;
  onAdd: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      {item.photo_url ? (
        <img
          src={item.photo_url}
          alt=""
          className="h-14 w-14 flex-shrink-0 rounded-lg object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-secondary text-2xl relative">
          🍽️
          <span className="absolute bottom-0.5 right-0.5 text-[9px]">
            {item.is_veg ? "🟢" : "🔴"}
          </span>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold text-card-foreground flex items-center gap-1.5">
          {localizedName(lang, {
            en: item.item_name_en,
            hi: item.item_name_hi,
            mr: item.item_name_mr,
          })}
          <span className="text-[10px] opacity-75">
            {item.spicy_level === "mild" ? "🌶️" : item.spicy_level === "spicy" ? "🌶️🌶️🌶️" : "🌶️🌶️"}
          </span>
        </div>
        {item.description && (
          <div className="text-xs text-muted-foreground mt-0.5 leading-tight line-clamp-2">
            {item.description}
          </div>
        )}
        {!item.is_available && <div className="text-xs text-destructive mt-0.5">Not available</div>}
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="font-bold text-primary text-xs">{formatINR(item.price)}</div>
        {item.is_available && (
          <div>
            {qty === 0 ? (
              <button
                onClick={onAdd}
                className="h-7 px-3 bg-primary text-primary-foreground text-[10px] font-black uppercase rounded-lg active:scale-95"
              >
                Add
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={onRemove} className="p-1 rounded bg-secondary">
                  <Minus className="h-3 w-3" />
                </button>
                <span className="font-bold text-xs w-4 text-center">{qty}</span>
                <button onClick={onAdd} className="p-1 rounded bg-secondary">
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
