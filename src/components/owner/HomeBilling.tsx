import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast, Toaster } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import {
  Search,
  ShoppingCart,
  WifiOff,
  CheckCircle2,
  Mic,
  Percent,
  Receipt,
  QrCode,
  Printer,
  ChevronDown,
  Trash2,
  Plus,
  Minus,
  Sparkles,
  Save,
  Pause,
  Play,
  Scissors,
  X,
} from "lucide-react";
import { VoiceInput } from "@/components/ui/VoiceInput";

interface HomeBillingProps {
  shopId: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  note?: string;
}

interface HeldBill {
  id: string;
  label: string;
  cart: CartItem[];
  orderType: string;
  tableId?: string;
  customerName: string;
  customerPhone: string;
}

export function HomeBilling({ shopId }: HomeBillingProps) {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Cart & Order details
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<"Counter" | "Dine-In" | "Takeaway" | "Delivery">(
    "Counter",
  );
  const [selectedTableId, setSelectedTableId] = useState<string>("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState<string>("Cash");
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [busy, setBusy] = useState(false);

  // Billing configuration
  const [discountInput, setDiscountInput] = useState(""); // flat number e.g. 50, or percentage e.g. 10%
  const [gstEnabled, setGstEnabled] = useState(true);

  // Modals & Held bills list
  const [heldBills, setHeldBills] = useState<HeldBill[]>(() => {
    try {
      const saved = localStorage.getItem(`dukaansathi.held_bills.${shopId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showHoldsDialog, setShowHoldsDialog] = useState(false);
  const [upiQrOpen, setUpiQrOpen] = useState(false);
  const [printInvoice, setPrintInvoice] = useState<any | null>(null);

  // Load offline queue
  const [offlineQueue, setOfflineQueue] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem(`dukaansathi.offline_orders.${shopId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [shopSlug, setShopSlug] = useState("");
  const publicUrl = useMemo(() => {
    return `${typeof window !== "undefined" ? window.location.origin : ""}/menu/${shopSlug || shopId}`;
  }, [shopSlug, shopId]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      syncOfflineOrders();
    };
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    fetchMenuItems();
    fetchTables();

    supabase
      .from("shops")
      .select("public_menu_slug")
      .eq("id", shopId)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.public_menu_slug) {
          setShopSlug(data.public_menu_slug);
        }
      });

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [shopId]);

  useEffect(() => {
    localStorage.setItem(`dukaansathi.offline_orders.${shopId}`, JSON.stringify(offlineQueue));
  }, [offlineQueue, shopId]);

  useEffect(() => {
    localStorage.setItem(`dukaansathi.held_bills.${shopId}`, JSON.stringify(heldBills));
  }, [heldBills, shopId]);

  async function fetchMenuItems() {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_active", true)
      .eq("is_available", true)
      .order("display_order", { ascending: true });

    if (error) console.error(error);
    else setItems(data || []);
  }

  async function fetchTables() {
    const { data } = await supabase
      .from("tables")
      .select("id, table_number")
      .eq("shop_id", shopId)
      .order("table_number", { ascending: true });
    setTables(data || []);
  }

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => {
      if (it.category) set.add(it.category.trim());
    });
    return ["All", ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      const name = localizedName(lang, {
        en: it.item_name_en,
        hi: it.item_name_hi,
        mr: it.item_name_mr,
      }).toLowerCase();
      const matchesSearch = name.includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === "All" || it.category?.trim() === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [items, searchQuery, selectedCategory, lang]);

  // Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!discountInput) return 0;
    if (discountInput.endsWith("%")) {
      const pct = parseFloat(discountInput.replace("%", ""));
      return isNaN(pct) ? 0 : (subtotal * pct) / 100;
    }
    const flat = parseFloat(discountInput);
    return isNaN(flat) ? 0 : flat;
  }, [discountInput, subtotal]);

  const gstAmount = useMemo(() => {
    if (!gstEnabled) return 0;
    // 5% GST split into 2.5% CGST, 2.5% SGST
    return (subtotal - discountAmount) * 0.05;
  }, [gstEnabled, subtotal, discountAmount]);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal - discountAmount + gstAmount);
  }, [subtotal, discountAmount, gstAmount]);

  function addToCart(item: any, qty = 1) {
    const name = localizedName(lang, {
      en: item.item_name_en,
      hi: item.item_name_hi,
      mr: item.item_name_mr,
    });

    setCart((prev) => {
      const idx = prev.findIndex((it) => it.id === item.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { id: item.id, name, price: item.price, quantity: qty, note: "" }];
    });
  }

  function updateCartQty(id: string, delta: number) {
    setCart((prev) => {
      return prev
        .map((it) => {
          if (it.id === id) {
            return { ...it, quantity: it.quantity + delta };
          }
          return it;
        })
        .filter((it) => it.quantity > 0);
    });
  }

  function updateItemNote(id: string, noteText: string) {
    setCart((prev) => {
      return prev.map((it) => (it.id === id ? { ...it, note: noteText } : it));
    });
  }

  // Voice Command parser
  function handleVoiceInput(transcript: string) {
    toast.info(`Voice input: "${transcript}"`);
    let quantity = 1;
    const matchQty = transcript.match(/(?:एक|दो|तीन|चार|पांच|सहा|सात|आठ|नऊ|दहा|\d+)/i);
    if (matchQty) {
      const q = matchQty[0];
      if (q === "एक" || q.toLowerCase() === "one") quantity = 1;
      else if (q === "दो" || q === "दोन" || q.toLowerCase() === "two") quantity = 2;
      else if (q === "तीन" || q.toLowerCase() === "three") quantity = 3;
      else if (q === "चार" || q.toLowerCase() === "four") quantity = 4;
      else if (q === "पांच" || q === "पाच" || q.toLowerCase() === "five") quantity = 5;
      else if (!isNaN(parseInt(q))) quantity = parseInt(q);
    }

    let matchedItem = null;
    let maxScore = 0;

    items.forEach((it) => {
      const names = [
        it.item_name_en?.toLowerCase() || "",
        it.item_name_hi?.toLowerCase() || "",
        it.item_name_mr?.toLowerCase() || "",
      ];

      names.forEach((n) => {
        if (n && transcript.toLowerCase().includes(n)) {
          const score = n.length;
          if (score > maxScore) {
            maxScore = score;
            matchedItem = it;
          }
        }
      });
    });

    if (matchedItem) {
      addToCart(matchedItem, quantity);
      const matchedName = localizedName(lang, matchedItem);
      toast.success(`Added ${quantity} x ${matchedName}`);
    } else {
      toast.error("Could not match item name. Speak clearly!");
    }
  }

  // Hold / Resume order
  function handleHoldBill() {
    if (cart.length === 0) return;
    const label =
      orderType === "Dine-In" && selectedTableId
        ? `Table ${tables.find((t) => t.id === selectedTableId)?.table_number || ""}`
        : customerName || `Order #${heldBills.length + 1}`;

    const newHold: HeldBill = {
      id: genUniqueId(),
      label,
      cart,
      orderType,
      tableId: selectedTableId,
      customerName,
      customerPhone,
    };

    setHeldBills((prev) => [...prev, newHold]);
    toast.success("Bill held successfully!");
    clearCart();
  }

  function handleResumeBill(hb: HeldBill) {
    setCart(hb.cart);
    setOrderType(hb.orderType as any);
    setSelectedTableId(hb.tableId || "");
    setCustomerName(hb.customerName);
    setCustomerPhone(hb.customerPhone);
    setHeldBills((prev) => prev.filter((b) => b.id !== hb.id));
    setShowHoldsDialog(false);
    toast.success("Bill resumed!");
  }

  // Database Order commit
  async function processOrderDatabase(orderData: any) {
    const orderNum = Math.floor(Math.random() * 9000) + 1000;

    // 1. Create order
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        shop_id: shopId,
        total_amount: orderData.total_amount,
        payment_mode: orderData.payment_mode,
        customer_name: orderData.customer_name || null,
        customer_phone: orderData.customer_phone || null,
        order_number: orderNum,
      })
      .select()
      .single();

    if (orderErr) return { error: orderErr };

    // 2. Insert items
    const itemsToInsert = orderData.items.map((it: any) => ({
      order_id: order.id,
      menu_item_id: it.id,
      quantity: it.quantity,
      price_at_order: it.price,
    }));

    const { error: itemsErr } = await supabase.from("order_items").insert(itemsToInsert);
    if (itemsErr) return { error: itemsErr };

    // 3. If credit payment
    if (orderData.payment_mode === "Credit" && orderData.customer_name) {
      const { data: creditRow } = await supabase
        .from("customer_credit")
        .select("id, total_outstanding")
        .eq("shop_id", shopId)
        .eq("customer_name", orderData.customer_name)
        .maybeSingle();

      if (creditRow) {
        await supabase
          .from("customer_credit")
          .update({
            total_outstanding: Number(creditRow.total_outstanding) + orderData.total_amount,
          })
          .eq("id", creditRow.id);
      } else {
        await supabase.from("customer_credit").insert({
          shop_id: shopId,
          customer_name: orderData.customer_name,
          customer_phone: orderData.customer_phone || null,
          total_outstanding: orderData.total_amount,
        });
      }
    }

    // 4. Update low stock recipe mapping
    for (const cartIt of orderData.items) {
      const { data: recipes } = await supabase
        .from("recipe_ingredients")
        .select("ingredient_id, quantity_used, ingredients(current_stock)")
        .eq("menu_item_id", cartIt.id);

      if (recipes) {
        for (const recipe of recipes) {
          const currentStock = Number((recipe as any).ingredients?.current_stock || 0);
          const usedQty = Number(recipe.quantity_used) * cartIt.quantity;
          const newStock = Math.max(0, currentStock - usedQty);

          await supabase
            .from("ingredients")
            .update({ current_stock: newStock })
            .eq("id", recipe.ingredient_id);
        }
      }
    }

    // 5. If Dine-In table was set, update table status to completed/available
    if (orderData.tableId) {
      await supabase
        .from("table_orders")
        .update({ status: "completed" })
        .eq("table_id", orderData.tableId);

      await supabase.from("tables").update({ status: "available" }).eq("id", orderData.tableId);
    }

    // 6. Update Customer CRM / Loyalty Points
    if (orderData.customer_phone) {
      let normalizedPhone = orderData.customer_phone.trim();
      if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;

      const { data: existingCust } = await supabase
        .from("customers" as any)
        .select("id, loyalty_points")
        .eq("shop_id", shopId)
        .eq("phone", normalizedPhone)
        .maybeSingle();

      const earnedPoints = Math.floor(orderData.total_amount / 100);

      if (existingCust) {
        await supabase
          .from("customers" as any)
          .update({
            loyalty_points: (existingCust.loyalty_points || 0) + earnedPoints,
          })
          .eq("id", existingCust.id);
      } else {
        await supabase.from("customers" as any).insert({
          shop_id: shopId,
          full_name: orderData.customer_name || "Walk-In Customer",
          phone: normalizedPhone,
          loyalty_points: earnedPoints,
        });
      }
    }

    return { error: null, order };
  }

  async function handleCheckout() {
    if (cart.length === 0) return;

    // Check plan restriction for Dine-In Tables limit
    const savedPlan = localStorage.getItem(`dukaansathi.plan.${shopId}`) || "Free Trial";
    if (savedPlan === "Free Trial" && orderType === "Dine-In") {
      const occupiedTables = tables.filter((t) => t.status === "occupied").length;
      if (occupiedTables >= 3) {
        toast.error(
          "Free Trial Limit reached: Max 3 active Dine-In Tables. Upgrade to Professional to unlock!",
        );
        return;
      }
    }

    const orderData = {
      shop_id: shopId,
      total_amount: grandTotal,
      payment_mode: paymentMode,
      customer_name: customerName,
      customer_phone: customerPhone,
      items: cart,
      tableId: selectedTableId || null,
      timestamp: new Date().toISOString(),
    };

    setBusy(true);

    if (isOffline) {
      setOfflineQueue((prev) => [...prev, orderData]);
      toast.success("Order saved offline in local storage sync queue!");
      clearCart();
      setBusy(false);
      return;
    }

    const result = await processOrderDatabase(orderData);
    setBusy(false);

    if (result.error) {
      toast.error(result.error.message);
    } else {
      toast.success("POS order billed!");

      // WhatsApp share trigger
      if (customerPhone) {
        const text = encodeURIComponent(
          `*${t("app.name")} Invoice*\n` +
            `Order Type: ${orderType}\n` +
            `Grand Total: ${formatINR(grandTotal)}\n` +
            `Payment Mode: ${paymentMode}\n` +
            `Thank you for your patronage!`,
        );
        window.open(`https://wa.me/91${customerPhone}?text=${text}`, "_blank");
      }

      // Show print preview dialog
      setPrintInvoice({
        billNumber: `INV-${result.order?.order_number || "0001"}`,
        cart,
        subtotal,
        discountAmount,
        gstAmount,
        grandTotal,
        paymentMode,
      });

      clearCart();
    }
  }

  function handleSplitBill() {
    const num = prompt("Divide bill equally between how many customers?");
    if (!num || isNaN(parseInt(num))) return;
    const count = parseInt(num);
    const splitVal = grandTotal / count;
    toast.success(`Split Value: ${count} Customer(s) x ${formatINR(splitVal)} each.`);
  }

  function clearCart() {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setDiscountInput("");
    setSelectedTableId("");
  }

  async function syncOfflineOrders() {
    if (offlineQueue.length === 0) return;
    toast.info("Offline connection restored. Syncing offline orders database...");

    for (const offlineOrd of offlineQueue) {
      await processOrderDatabase(offlineOrd);
    }
    setOfflineQueue([]);
    toast.success("All offline sync queue orders committed successfully!");
  }

  function genUniqueId() {
    return Math.random().toString(36).substring(2, 9);
  }

  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  return (
    <>
      <Toaster position="top-center" />
      <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 h-full lg:h-[calc(100vh-140px)] relative">
        {/* Left Columns (Menu & Products Catalog) */}
        <div className="lg:col-span-2 flex flex-col space-y-5 h-full overflow-y-auto pb-24 lg:pb-0 scrollbar-none">
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between sticky top-0 z-10 bg-background/95 backdrop-blur py-2">
            <div className="flex-1 flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2.5 shadow-sm transition-all focus-within:ring-2 ring-primary/20">
              <Search className="h-4.5 w-4.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search menu items..."
                className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center gap-2">
              <VoiceInput onTranscript={handleVoiceInput} placeholder="Voice" />
              <button
                onClick={() => setShowHoldsDialog(true)}
                className="h-10 px-4 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold flex items-center gap-2 hover:bg-primary/10 transition-colors"
              >
                <Pause className="h-4 w-4" /> Saved ({heldBills.length})
              </button>
            </div>
          </div>

          {/* Segmented Order Type Controls */}
          <div className="flex bg-muted/50 p-1.5 rounded-xl overflow-x-auto scrollbar-none">
            {(["Counter", "Dine-In", "Takeaway", "Delivery"] as const).map((type) => (
              <button
                key={type}
                onClick={() => {
                  setOrderType(type);
                  if (type !== "Dine-In") setSelectedTableId("");
                }}
                className={`flex-1 min-w-[100px] h-10 rounded-lg text-xs font-semibold transition-all ${
                  orderType === type
                    ? "bg-white text-foreground shadow-md font-bold scale-100"
                    : "text-muted-foreground hover:bg-white/50 scale-95"
                }`}
              >
                {type === "Takeaway" ? "Parcel" : type}
              </button>
            ))}
          </div>

          {/* Dine-In Table Selector */}
          {orderType === "Dine-In" && (
            <div className="flex gap-3 items-center bg-card border border-border p-3.5 rounded-xl shadow-sm animate-in fade-in slide-in-from-top-2">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Table:</span>
              <select
                value={selectedTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="flex-1 h-9 rounded-md border border-input bg-background px-3 text-sm outline-none font-bold text-primary focus:ring-2 ring-primary/20"
              >
                <option value="">Select a table...</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    Table {t.table_number}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Categories Sticky Row */}
          <div className="flex gap-2.5 overflow-x-auto pb-1 sticky top-[72px] sm:top-[60px] z-10 bg-background pt-1 scrollbar-none mask-edges">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-5 py-2 text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground shadow-md scale-105"
                    : "bg-muted text-muted-foreground border border-border hover:bg-muted/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Premium Item Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col group rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative"
              >
                {item.photo_url ? (
                  <div className="h-32 w-full overflow-hidden">
                    <img
                      src={item.photo_url}
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                      alt=""
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="h-32 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center text-4xl">
                    🍽️
                  </div>
                )}
                <div className="absolute top-2 left-2 bg-background/90 backdrop-blur-md rounded-full px-2 py-1 flex items-center shadow-sm">
                  <span className="text-[10px] font-black tracking-wider uppercase">
                    {item.is_veg ? "🟢 Veg" : "🔴 Non"}
                  </span>
                </div>
                
                <div className="p-3.5 flex-1 flex flex-col justify-between bg-card">
                  <div>
                    <div className="font-bold text-sm leading-tight text-foreground line-clamp-2">
                      {localizedName(lang, {
                        en: item.item_name_en,
                        hi: item.item_name_hi,
                        mr: item.item_name_mr,
                      })}
                    </div>
                    <div className="text-[10px] opacity-70 mt-1">
                      {item.spicy_level === "mild"
                        ? "🌶️ Mild"
                        : item.spicy_level === "spicy"
                          ? "🌶️🌶️🌶️ Spicy"
                          : "🌶️🌶️ Medium"}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-primary font-black text-lg tracking-tight">
                      {formatINR(item.price)}
                    </div>
                    <button
                      onClick={() => addToCart(item)}
                      className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold active:scale-90 hover:bg-primary hover:text-white transition-colors"
                    >
                      <Plus className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Floating Cart Button */}
        <div className="lg:hidden fixed bottom-4 left-4 right-4 z-40">
          <button
            onClick={() => setIsMobileCartOpen(true)}
            className="w-full h-14 bg-primary text-primary-foreground rounded-2xl shadow-2xl flex items-center justify-between px-6 font-bold text-sm active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-white/20 rounded-full flex items-center justify-center">
                <ShoppingCart className="h-4 w-4" />
              </div>
              <span>View Cart ({cart.reduce((s, c) => s + c.quantity, 0)} items)</span>
            </div>
            <span className="text-lg">{formatINR(grandTotal)}</span>
          </button>
        </div>

        {/* Right Column (Live Cart / Receipt) - Bottom Sheet on Mobile, Sticky Column on Desktop */}
        <div 
          className={`
            fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ease-in-out lg:static lg:block
            ${isMobileCartOpen ? "translate-y-0" : "translate-y-full lg:translate-y-0"}
          `}
        >
          {/* Mobile Overlay Backdrop */}
          {isMobileCartOpen && (
            <div 
              className="fixed inset-0 bg-black/40 backdrop-blur-sm -z-10 lg:hidden"
              onClick={() => setIsMobileCartOpen(false)}
            />
          )}

          <div className="rounded-t-3xl lg:rounded-2xl border border-border/50 bg-white dark:bg-zinc-950 flex flex-col overflow-hidden h-[85vh] lg:h-full shadow-2xl relative">
            
            {/* Receipt Header */}
            <div className="p-4 border-b border-border border-dashed bg-muted/10 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2 font-black text-foreground text-lg tracking-tight">
                <Receipt className="h-5 w-5 text-primary" />
                Current Order
              </div>
              <div className="flex items-center gap-2">
                {isOffline && (
                  <span className="flex items-center gap-1 text-[10px] bg-amber-500/10 text-amber-600 px-2 py-1 rounded-full font-bold">
                    <WifiOff className="h-3 w-3" /> Offline
                  </span>
                )}
                <button 
                  onClick={() => setIsMobileCartOpen(false)}
                  className="lg:hidden h-8 w-8 bg-muted rounded-full flex items-center justify-center text-muted-foreground"
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Cart Listing */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[100px] scrollbar-thin">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-3 opacity-50">
                  <ShoppingCart className="h-12 w-12" />
                  <p className="text-sm font-semibold">Your cart is empty.</p>
                </div>
              ) : (
                cart.map((it) => (
                  <div key={it.id} className="group space-y-1.5 pb-4 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                    <div className="flex justify-between items-start text-sm">
                      <div className="min-w-0 flex-1 pr-3">
                        <div className="font-bold text-foreground leading-tight">{it.name}</div>
                        <div className="text-xs text-muted-foreground mt-1 font-semibold text-primary/80">
                          {formatINR(it.price)} <span className="text-muted-foreground font-normal">x {it.quantity}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1 border border-border/50">
                        <button
                          onClick={() => updateCartQty(it.id, -1)}
                          className="h-7 w-7 rounded-md bg-white dark:bg-zinc-900 shadow-sm flex items-center justify-center text-foreground hover:text-rose-500 transition-colors"
                        >
                          {it.quantity === 1 ? <Trash2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                        </button>
                        <span className="w-6 text-center text-xs font-black">{it.quantity}</span>
                        <button
                          onClick={() => addToCart({ id: it.id, price: it.price }, 1)}
                          className="h-7 w-7 rounded-md bg-white dark:bg-zinc-900 shadow-sm flex items-center justify-center text-foreground hover:text-primary transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={it.note || ""}
                      onChange={(e) => updateItemNote(it.id, e.target.value)}
                      placeholder="+ Add special instructions..."
                      className="w-full bg-muted/30 border border-transparent focus:border-border rounded-md px-2 py-1 text-[11px] text-muted-foreground outline-none transition-colors"
                    />
                  </div>
                ))
              )}
            </div>

            {/* Collapsible Order Details & Taxes */}
            <div className="shrink-0 bg-muted/5 border-t border-border border-dashed">
              <button 
                onClick={() => setShowOrderDetails(!showOrderDetails)}
                className="w-full flex items-center justify-between p-3 text-xs font-bold text-muted-foreground hover:bg-muted/30 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-primary" /> 
                  Order Details & Discounts
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${showOrderDetails ? "rotate-180" : ""}`} />
              </button>
              
              {showOrderDetails && (
                <div className="p-4 pt-0 space-y-3 animate-in slide-in-from-top-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Customer Name</label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Rahul"
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus:ring-1 ring-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Phone Number</label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="WhatsApp No."
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus:ring-1 ring-primary"
                        maxLength={10}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Discount</label>
                      <div className="flex items-center bg-background rounded-lg border border-input px-2 focus-within:ring-1 ring-primary">
                        <Percent className="h-3.5 w-3.5 text-muted-foreground" />
                        <input
                          type="text"
                          value={discountInput}
                          onChange={(e) => setDiscountInput(e.target.value)}
                          placeholder="Amount or %"
                          className="h-9 w-full bg-transparent text-xs px-2 outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-1 flex flex-col justify-end">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 mb-1">Tax (5% GST)</label>
                      <div className="h-9 flex items-center justify-between bg-background rounded-lg border border-input px-3">
                        <span className="text-xs font-semibold text-foreground">Apply GST</span>
                        <button
                          type="button"
                          onClick={() => setGstEnabled(!gstEnabled)}
                          className={`h-5 w-9 rounded-full transition-colors relative flex items-center ${
                            gstEnabled ? "bg-primary" : "bg-muted"
                          }`}
                        >
                          <span
                            className={`h-3.5 w-3.5 bg-white rounded-full absolute transition-transform ${
                              gstEnabled ? "translate-x-5" : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Modes */}
            <div className="px-4 pb-3 pt-3 border-t border-border bg-white dark:bg-zinc-950 shrink-0">
              <label className="text-[10px] uppercase font-bold text-muted-foreground block mb-2">Payment Method</label>
              <div className="flex gap-2">
                {["Cash", "UPI", "Credit"].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setPaymentMode(mode)}
                    className={`flex-1 h-9 rounded-lg text-xs font-bold transition-all border-2 ${
                      paymentMode === mode
                        ? "bg-primary/5 text-primary border-primary shadow-sm"
                        : "bg-background text-muted-foreground border-transparent hover:bg-muted"
                    }`}
                  >
                    {mode === "Credit" ? "Udhaar" : mode}
                  </button>
                ))}
              </div>
              {/* UPI dynamic QR button */}
              {paymentMode === "UPI" && (
                <button
                  onClick={() => setUpiQrOpen(true)}
                  className="w-full mt-2 h-9 rounded-lg border border-primary/30 bg-primary/5 text-primary text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/10 transition-colors"
                >
                  <QrCode className="h-4 w-4" /> Show UPI QR Code
                </button>
              )}
            </div>

            {/* Grand Totals & Actions */}
            <div className="p-4 pt-3 border-t border-border border-dashed bg-muted/10 shrink-0">
              <div className="space-y-1 mb-4">
                <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-xs font-bold text-rose-500">
                    <span>Discount applied</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                {gstEnabled && (
                  <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                    <span>GST (5%)</span>
                    <span>{formatINR(gstAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-end pt-2 mt-2 border-t border-border">
                  <span className="text-sm font-black text-foreground">Grand Total</span>
                  <span className="text-3xl font-black text-primary tracking-tighter leading-none">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex gap-2">
                  <button
                    onClick={handleHoldBill}
                    disabled={cart.length === 0}
                    className="flex-1 h-10 bg-background text-foreground rounded-xl border border-border text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-muted active:scale-95 disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" /> Save
                  </button>
                  <button
                    onClick={handleSplitBill}
                    disabled={cart.length === 0}
                    className="flex-1 h-10 bg-background text-foreground rounded-xl border border-border text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-muted active:scale-95 disabled:opacity-50"
                  >
                    <Scissors className="h-3.5 w-3.5" /> Split
                  </button>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={cart.length === 0 || busy || (orderType === "Dine-In" && !selectedTableId)}
                  className="w-full h-14 rounded-xl bg-gradient-to-r from-primary to-primary/80 text-white font-black text-sm shadow-lg shadow-primary/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none active:scale-[0.98] transition-all"
                >
                  <CheckCircle2 className="h-5 w-5" /> 
                  Billed Checkout
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Holds view dialog overlay */}
        {showHoldsDialog && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 relative flex flex-col">
              <button
                onClick={() => setShowHoldsDialog(false)}
                className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="text-lg font-bold text-foreground">Saved / Draft Bills</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {heldBills.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    No held bills found.
                  </p>
                ) : (
                  heldBills.map((hb) => (
                    <div
                      key={hb.id}
                      className="flex justify-between items-center p-3 rounded-xl border border-border bg-background"
                    >
                      <div>
                        <div className="font-semibold text-xs text-foreground">{hb.label}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {hb.cart.length} items • Type: {hb.orderType}
                        </div>
                      </div>
                      <button
                        onClick={() => handleResumeBill(hb)}
                        className="h-8 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-lg flex items-center gap-1 active:scale-95"
                      >
                        <Play className="h-3.5 w-3.5 fill-white" /> Resume
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Dynamic UPI QR Code Dialog overlay */}
        {upiQrOpen && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 relative flex flex-col items-center text-center">
              <button
                onClick={() => setUpiQrOpen(false)}
                className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="text-lg font-bold text-foreground">Scan UPI to Pay</h3>
              <div className="bg-white p-4 rounded-xl border border-border flex justify-center">
                <QRCodeSVG
                  value={`upi://pay?pa=dukaansathi@upi&pn=DukaanSathi&am=${grandTotal.toFixed(2)}&cu=INR`}
                  size={176}
                />
              </div>
              <div className="text-xl font-black text-primary">{formatINR(grandTotal)}</div>
              <div className="text-[10px] text-muted-foreground leading-relaxed">
                Once paid, tap final Billed Checkout to record the receipt.
              </div>
            </div>
          </div>
        )}

        {/* Thermal Invoice Print Preview overlay */}
        {printInvoice && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-xs bg-white text-black p-6 shadow-2xl relative border border-zinc-200 rounded-xl space-y-4 my-8">
              <button
                onClick={() => setPrintInvoice(null)}
                className="absolute top-4 right-4 p-1.5 text-zinc-500 hover:bg-zinc-100 rounded"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Thermal Slip Print layout */}
              <div
                id="thermal-invoice-receipt"
                className="text-center font-mono text-[11px] space-y-3 text-zinc-950"
              >
                <div className="text-sm font-bold tracking-tight">DukaanSathi Restaurant</div>
                <div className="text-[10px] text-zinc-600">Pune, Maharashtra</div>
                <div className="text-left space-y-0.5 border-y border-zinc-300 py-2 my-1">
                  <div>Bill Number: {printInvoice.billNumber}</div>
                  <div>Date: {new Date().toLocaleDateString()}</div>
                  <div>Payment: {printInvoice.paymentMode}</div>
                </div>

                {/* Items listing */}
                <div className="space-y-1">
                  {printInvoice.cart.map((it: any) => (
                    <div key={it.id} className="flex justify-between">
                      <span className="truncate pr-1">
                        {it.name} x{it.quantity}
                      </span>
                      <span>{formatINR(it.price * it.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-zinc-300 pt-2 space-y-1 font-bold">
                  <div className="flex justify-between font-normal text-zinc-700">
                    <span>Subtotal:</span>
                    <span>{formatINR(printInvoice.subtotal)}</span>
                  </div>
                  {printInvoice.discountAmount > 0 && (
                    <div className="flex justify-between font-normal text-rose-700">
                      <span>Discount:</span>
                      <span>-{formatINR(printInvoice.discountAmount)}</span>
                    </div>
                  )}
                  {printInvoice.gstAmount > 0 && (
                    <div className="flex justify-between font-normal text-zinc-700">
                      <span>GST (5%):</span>
                      <span>{formatINR(printInvoice.gstAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs pt-1 border-t border-zinc-300 font-extrabold">
                    <span>Grand Total:</span>
                    <span>{formatINR(printInvoice.grandTotal)}</span>
                  </div>
                </div>

                <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider pt-3">
                  Scan to pay & connect with us
                </div>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                    `${typeof window !== "undefined" ? window.location.origin : ""}/connect/${shopSlug || shopId}?bill=${printInvoice.grandTotal}`
                  )}`}
                  alt="Receipt Smart QR"
                  className="h-24 w-24 mx-auto"
                />
                <div className="text-[9px] text-zinc-400 font-bold uppercase pt-1">
                  Thank you! Visit again!
                </div>
              </div>

              <button
                onClick={() => window.print()}
                className="w-full h-10 bg-zinc-950 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 text-xs active:scale-95"
              >
                <Printer className="h-4.5 w-4.5" /> Print Receipt
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
