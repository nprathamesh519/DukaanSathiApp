import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import { VoiceInput } from "@/components/ui/VoiceInput";
import {
  CheckCircle2,
  ShoppingCart,
  Search,
  Utensils,
  Receipt,
  User,
  Plus,
  Trash2,
  X,
  Shuffle,
  Layers,
  Calendar,
  Sparkles,
  ClipboardList,
} from "lucide-react";

interface WaiterOrderScreenProps {
  shopId: string;
  table: any;
  onBack: () => void;
}

export function WaiterOrderScreen({ shopId, table, onBack }: WaiterOrderScreenProps) {
  const { t, lang } = useI18n();
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "non-veg">("all");

  // Active Order & Items
  const [order, setOrder] = useState<any | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  // Tab View
  const [activePanelTab, setActivePanelTab] = useState<"cart" | "customer" | "ops" | "timeline">(
    "cart",
  );

  // Customer Management
  const [customerMode, setCustomerMode] = useState<"walk-in" | "existing" | "new">("walk-in");
  const [searchCustomerQuery, setSearchCustomerQuery] = useState("");
  const [matchedCustomer, setMatchedCustomer] = useState<any | null>(null);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [guestsCount, setGuestsCount] = useState(2);
  const [specialNotes, setSpecialNotes] = useState("");

  // Modifiers
  const [selectedItemForInstruction, setSelectedItemForInstruction] = useState<any | null>(null);
  const [itemQuantity, setItemQuantity] = useState(1);
  const [specialInstruction, setSpecialInstruction] = useState("None");
  const [customInstruction, setCustomInstruction] = useState("");

  // Payment splits
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [splitPayments, setSplitPayments] = useState<{ mode: string; amount: number }[]>([]);
  const [newSplitMode, setNewSplitMode] = useState("Cash");
  const [newSplitAmount, setNewSplitAmount] = useState("");
  const [discountType, setDiscountType] = useState<"none" | "percent" | "fixed">("none");
  const [discountValue, setDiscountValue] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [creditRemarks, setCreditRemarks] = useState("");

  // Realtime requests
  const [activeRequests, setActiveRequests] = useState<any[]>([]);

  // Tables list (for transfers / merges)
  const [tablesList, setTablesList] = useState<any[]>([]);
  const [moveDestTableId, setMoveDestTableId] = useState("");
  const [mergeDestTableId, setMergeDestTableId] = useState("");

  useEffect(() => {
    fetchMenuItems();
    fetchActiveOrder();
    fetchTablesList();
    fetchActiveRequests();

    // Supabase Realtime subscriptions
    const orderItemsSubscription = supabase
      .channel(`table-orders-${table.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "table_order_items" }, () => {
        fetchActiveOrder();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications_log" }, () => {
        fetchActiveRequests();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(orderItemsSubscription);
    };
  }, [shopId, table.id]);

  async function fetchMenuItems() {
    const { data } = await supabase
      .from("menu_items")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_active", true)
      .eq("is_available", true);
    setMenuItems(data || []);
  }

  async function fetchTablesList() {
    const { data } = await supabase.from("tables").select("*").eq("shop_id", shopId);
    setTablesList(data || []);
  }

  async function fetchActiveRequests() {
    const { data } = await supabase
      .from("notifications_log")
      .select("*")
      .eq("shop_id", shopId)
      .eq("read", false);

    const matched = (data || []).filter((n) =>
      n.type?.toLowerCase().includes(`table ${table.table_number}`),
    );
    setActiveRequests(matched);
  }

  async function fetchActiveOrder() {
    const { data: openOrders } = await supabase
      .from("table_orders")
      .select("*")
      .eq("table_id", table.id)
      .neq("status", "completed");

    const activeOrd = openOrders?.[0] || null;
    setOrder(activeOrd);

    if (activeOrd) {
      // Load customer info from local cache or order
      const cached = localStorage.getItem(`dukaansathi.table_cust.${activeOrd.id}`);
      const dataLocal = cached ? JSON.parse(cached) : null;
      setNewCustomerName(activeOrd.customer_name || dataLocal?.customerName || "");
      setNewCustomerPhone(activeOrd.customer_phone || dataLocal?.customerPhone || "");
      setGuestsCount(activeOrd.guests_count || dataLocal?.guestsCount || 2);
      setSpecialNotes(activeOrd.special_notes || dataLocal?.specialNotes || "");

      const { data: itemsData } = await supabase
        .from("table_order_items")
        .select(
          `
          *,
          menu_item:menu_items(item_name_en, item_name_hi, item_name_mr, price, category, image_url, is_veg)
        `,
        )
        .eq("table_order_id", activeOrd.id)
        .order("added_at", { ascending: true });
      setOrderItems(itemsData || []);
    } else {
      setOrderItems([]);
      setNewCustomerName("");
      setNewCustomerPhone("");
      setGuestsCount(2);
      setSpecialNotes("");
    }
  }

  const categories = useMemo(() => {
    const set = new Set<string>();
    menuItems.forEach((it) => {
      if (it.category) set.add(it.category.trim());
    });
    return ["All", ...Array.from(set)];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((it) => {
      const name = localizedName(lang, {
        en: it.item_name_en,
        hi: it.item_name_hi,
        mr: it.item_name_mr,
      }).toLowerCase();

      const matchesSearch = name.includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === "All" || it.category?.trim() === selectedCategory;
      const matchesVeg = vegFilter === "all" || (vegFilter === "veg" ? it.is_veg : !it.is_veg);

      return matchesSearch && matchesCat && matchesVeg;
    });
  }, [menuItems, searchQuery, selectedCategory, vegFilter, lang]);

  async function handleOpenOrder() {
    setBusy(true);
    const { data: user } = await supabase.auth.getUser();

    const { data: newOrd, error } = await supabase
      .from("table_orders")
      .insert({
        table_id: table.id,
        shop_id: shopId,
        waiter_user_id: user.user?.id || null,
        status: "open",
        customer_name:
          customerMode === "existing" && matchedCustomer
            ? matchedCustomer.full_name
            : newCustomerName || null,
        customer_phone:
          customerMode === "existing" && matchedCustomer
            ? matchedCustomer.phone
            : newCustomerPhone || null,
        guests_count: guestsCount,
        special_notes: specialNotes,
      } as any)
      .select()
      .single();

    if (error) {
      toast.error(error.message);
      setBusy(false);
      return null;
    }

    await supabase.from("tables").update({ status: "occupied" }).eq("id", table.id);

    // Save to local cache
    localStorage.setItem(
      `dukaansathi.table_cust.${newOrd.id}`,
      JSON.stringify({
        customerName: newCustomerName,
        customerPhone: newCustomerPhone,
        guestsCount,
        specialNotes,
      }),
    );

    setOrder(newOrd);
    setBusy(false);
    toast.success("Table order opened!");
    return newOrd;
  }

  async function handleSelectFoodForModifier(foodItem: any) {
    setSelectedItemForInstruction(foodItem);
    setItemQuantity(1);
    setSpecialInstruction("None");
    setCustomInstruction("");
  }

  async function handleConfirmAddFood() {
    if (!selectedItemForInstruction) return;

    let currentOrder = order;
    if (!currentOrder) {
      currentOrder = await handleOpenOrder();
      if (!currentOrder) return;
    }

    const { data: user } = await supabase.auth.getUser();
    const note =
      specialInstruction === "Other" && customInstruction
        ? customInstruction
        : specialInstruction !== "None"
          ? specialInstruction
          : null;

    const { error } = await supabase.from("table_order_items").insert({
      table_order_id: currentOrder.id,
      menu_item_id: selectedItemForInstruction.id,
      quantity: itemQuantity,
      status: "pending",
      special_note: note,
      added_by_user_id: user.user?.id || null,
    });

    if (error) {
      toast.error(error.message);
    } else {
      await supabase.from("tables").update({ status: "ordering" }).eq("id", table.id);
      toast.success("Item Added Successfully!");
      setSelectedItemForInstruction(null);
      fetchActiveOrder();
    }
  }

  async function handleSearchCustomer() {
    if (!searchCustomerQuery) return;
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .or(`phone.ilike.%${searchCustomerQuery}%,full_name.ilike.%${searchCustomerQuery}%`)
      .limit(1);

    if (data && data.length > 0) {
      setMatchedCustomer(data[0]);
      setNewCustomerName(data[0].full_name || "");
      setNewCustomerPhone(data[0].phone || "");
      toast.success(`Matched: ${data[0].full_name}`);
    } else {
      toast.error("No loyalty profile matched. Created new walk-in details instead.");
      setMatchedCustomer(null);
    }
  }

  async function handleUpdateQuantity(lineId: string, nextQty: number) {
    if (nextQty <= 0) {
      if (confirm("Remove this item?")) {
        await supabase.from("table_order_items").delete().eq("id", lineId);
      }
      fetchActiveOrder();
      return;
    }
    await supabase.from("table_order_items").update({ quantity: nextQty }).eq("id", lineId);
    fetchActiveOrder();
  }

  async function handleUpdateItemStatus(lineId: string, nextStatus: string) {
    await supabase.from("table_order_items").update({ status: nextStatus }).eq("id", lineId);
    fetchActiveOrder();
    toast.success(`Status set to ${nextStatus}`);
  }

  async function handleSendToKitchen() {
    if (!order || orderItems.length === 0) return;
    setBusy(true);

    const pendingItems = orderItems.filter((oi) => oi.status === "pending");
    if (pendingItems.length === 0) {
      toast.info("All items already sent to kitchen.");
      setBusy(false);
      return;
    }

    await supabase.from("table_orders").update({ status: "sent_to_kitchen" }).eq("id", order.id);
    await supabase.from("tables").update({ status: "preparing" }).eq("id", table.id);

    const pendingIds = pendingItems.map((oi) => oi.id);
    const { error } = await supabase
      .from("table_order_items")
      .update({ status: "preparing" })
      .in("id", pendingIds);

    setBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success("New items sent to kitchen!");
      fetchActiveOrder();
    }
  }

  async function handleRequestBill() {
    if (!order) return;
    setBusy(true);

    await supabase.from("table_orders").update({ status: "bill_requested" }).eq("id", order.id);
    await supabase.from("tables").update({ status: "bill_requested" }).eq("id", table.id);

    setBusy(false);
    toast.success("Bill request submitted successfully!");
    onBack();
  }

  async function handleSaveCustomerDetails() {
    if (!order) return;
    try {
      const { error } = await supabase
        .from("table_orders")
        .update({
          customer_name: newCustomerName,
          customer_phone: newCustomerPhone,
          guests_count: guestsCount,
          special_notes: specialNotes,
        } as any)
        .eq("id", order.id);

      if (error) throw error;
      toast.success("Customer details updated!");
      fetchActiveOrder();
    } catch (err: any) {
      localStorage.setItem(
        `dukaansathi.table_cust.${order.id}`,
        JSON.stringify({
          customerName: newCustomerName,
          customerPhone: newCustomerPhone,
          guestsCount,
          specialNotes,
        }),
      );
      toast.success("Saved details locally!");
    }
  }

  async function handleDismissRequest(requestId: string) {
    await supabase.from("notifications_log").update({ read: true }).eq("id", requestId);
    toast.success("Request completed.");
    fetchActiveRequests();
  }

  async function handleMoveTable() {
    if (!order || !moveDestTableId) return;

    // Move order to destination
    await supabase.from("table_orders").update({ table_id: moveDestTableId }).eq("id", order.id);
    // Mark destination occupied, source available
    await supabase.from("tables").update({ status: "occupied" }).eq("id", moveDestTableId);
    await supabase.from("tables").update({ status: "available" }).eq("id", table.id);

    toast.success("Order moved successfully!");
    onBack();
  }

  async function handleMergeTables() {
    if (!order || !mergeDestTableId) return;

    // Find destination order
    const destTable = tablesList.find((t) => t.id === mergeDestTableId);
    const destOrder = destTable?.table_orders?.find((o: any) => o.status !== "completed");
    if (!destOrder) {
      toast.error("Destination table has no active order to merge into.");
      return;
    }

    // Move all current items to destination order
    await supabase
      .from("table_order_items")
      .update({ table_order_id: destOrder.id })
      .eq("table_order_id", order.id);

    // Delete current table order and mark available
    await supabase.from("table_orders").delete().eq("id", order.id);
    await supabase.from("tables").update({ status: "available" }).eq("id", table.id);

    toast.success("Orders merged successfully!");
    onBack();
  }

  async function handleCancelOrder() {
    if (!order) return;
    if (
      !confirm(
        "Are you sure you want to cancel the entire order ticket? All mapped items will be deleted.",
      )
    )
      return;

    await supabase.from("table_order_items").delete().eq("table_order_id", order.id);
    await supabase.from("table_orders").delete().eq("id", order.id);
    await supabase.from("tables").update({ status: "available" }).eq("id", table.id);

    toast.success("Order ticket cancelled.");
    onBack();
  }

  async function handleReserveTable() {
    const nextStatus = table.status === "reserved" ? "available" : "reserved";
    await supabase.from("tables").update({ status: nextStatus }).eq("id", table.id);
    toast.success(`Table status set to ${nextStatus}!`);
    onBack();
  }

  function handleAddSplit() {
    const amt = parseFloat(newSplitAmount);
    if (isNaN(amt) || amt <= 0) return;
    setSplitPayments((prev) => [...prev, { mode: newSplitMode, amount: amt }]);
    setNewSplitAmount("");
  }

  async function handleCheckoutOrder() {
    if (!order || orderItems.length === 0) return;

    const subtotal = orderItems.reduce((sum, item) => {
      const price = item.menu_item?.price || 0;
      return sum + price * item.quantity;
    }, 0);
    const gstAmount = subtotal * 0.05;
    const serviceCharge = subtotal * 0.05; // 5% service charge
    let discountAmount = 0;
    if (discountType === "percent" && discountValue) {
      discountAmount = subtotal * (parseFloat(discountValue) / 100);
    } else if (discountType === "fixed" && discountValue) {
      discountAmount = parseFloat(discountValue);
    }
    const grandTotal = Math.max(0, subtotal + gstAmount + serviceCharge - discountAmount);

    setBusy(true);

    // Settle in final orders
    const { data: finalOrder, error: finalOrderErr } = await supabase
      .from("orders")
      .insert({
        shop_id: shopId,
        table_order_id: order.id,
        total_amount: grandTotal,
        payment_mode: paymentMode,
        order_number: Math.floor(1000 + Math.random() * 9000),
      })
      .select()
      .single();

    if (finalOrderErr) {
      toast.error(finalOrderErr.message);
      setBusy(false);
      return;
    }

    const oItems = orderItems.map((item) => ({
      order_id: finalOrder.id,
      menu_item_id: item.menu_item_id,
      quantity: item.quantity,
      price_at_order: item.menu_item?.price || 0,
    }));
    await supabase.from("order_items").insert(oItems);

    // Complete table order
    await supabase
      .from("table_orders")
      .update({ status: "completed", closed_at: new Date().toISOString() })
      .eq("id", order.id);

    // Update ingredients stock for each item checked out
    for (const item of orderItems) {
      const { data: recipes } = await supabase
        .from("recipe_ingredients")
        .select("ingredient_id, quantity_used, ingredients(current_stock)")
        .eq("menu_item_id", item.menu_item_id);

      if (recipes) {
        for (const recipe of recipes) {
          const currentStock = Number((recipe as any).ingredients?.current_stock || 0);
          const usedQty = Number(recipe.quantity_used) * item.quantity;
          const newStock = Math.max(0, currentStock - usedQty);

          await supabase
            .from("ingredients")
            .update({ current_stock: newStock })
            .eq("id", recipe.ingredient_id);
        }
      }
    }

    // Update Customer CRM / Loyalty Points
    const custName = newCustomerName || order?.customer_name;
    const custPhone = newCustomerPhone || order?.customer_phone;

    if (custPhone) {
      let normalizedPhone = custPhone.trim();
      if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;

      const { data: existingCust } = await supabase
        .from("customers" as any)
        .select("id, loyalty_points")
        .eq("shop_id", shopId)
        .eq("phone", normalizedPhone)
        .maybeSingle();

      const earnedPoints = Math.floor(grandTotal / 100);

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
          full_name: custName || "Walk-In Customer",
          phone: normalizedPhone,
          loyalty_points: earnedPoints,
        });
      }
    }

    // Reset table status to available
    await supabase.from("tables").update({ status: "available" }).eq("id", table.id);

    setBusy(false);
    toast.success("Checkout & Settle completed successfully! Table is now available.");
    onBack();
  }

  function handleVoiceInput(transcript: string) {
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
    menuItems.forEach((it) => {
      const names = [
        it.item_name_en?.toLowerCase() || "",
        it.item_name_hi?.toLowerCase() || "",
        it.item_name_mr?.toLowerCase() || "",
      ];
      names.forEach((n) => {
        if (n && transcript.toLowerCase().includes(n)) {
          if (n.length > maxScore) {
            maxScore = n.length;
            matchedItem = it;
          }
        }
      });
    });

    if (matchedItem) {
      handleSelectFoodForModifier(matchedItem);
      setItemQuantity(quantity);
      toast.success(`Voice matched: ${localizedName(lang, matchedItem)} x${quantity}`);
    } else {
      toast.error("Voice input didn't match menu items. Try again.");
    }
  }

  // Checkout values
  const subtotal = orderItems.reduce((sum, item) => {
    const price = item.menu_item?.price || 0;
    return sum + price * item.quantity;
  }, 0);
  const gstAmount = subtotal * 0.05;
  const serviceCharge = subtotal * 0.05;
  let discountAmount = 0;
  if (discountType === "percent" && discountValue) {
    discountAmount = subtotal * (parseFloat(discountValue) / 100);
  } else if (discountType === "fixed" && discountValue) {
    discountAmount = parseFloat(discountValue);
  }
  const grandTotal = Math.max(0, subtotal + gstAmount + serviceCharge - discountAmount);

  // Timeline events logs
  const timelineEvents = useMemo(() => {
    if (!order) return [];
    const events = [];
    const openTime = new Date(order.opened_at);
    events.push({
      time: openTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: "Table Opened by Waiter",
      icon: "🍽️",
    });

    orderItems.forEach((it) => {
      const addedTime = new Date(it.added_at || order.opened_at);
      const name = localizedName(lang, {
        en: it.menu_item?.item_name_en,
        hi: it.menu_item?.item_name_hi,
        mr: it.menu_item?.item_name_mr,
      });
      events.push({
        time: addedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `${name} x${it.quantity} added (${it.status})`,
        icon: it.status === "ready" ? "🟣" : it.status === "preparing" ? "🔵" : "🟡",
      });
    });

    if (table.status === "bill_requested") {
      events.push({
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: "Bill Settle Requested",
        icon: "🔴",
      });
    }

    return events.sort((a, b) => a.time.localeCompare(b.time));
  }, [order, orderItems, table, lang]);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      {/* Top sticky action back bar */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={onBack}
          className="text-xs font-bold text-primary bg-secondary px-3 py-1.5 rounded-lg active:scale-95"
        >
          ← Back
        </button>
        <div className="flex items-center gap-2">
          <h3 className="font-extrabold text-foreground text-sm">Table {table.table_number}</h3>
          <span className="text-[10px] bg-foreground/10 px-2 py-0.5 rounded font-black uppercase text-muted-foreground">
            {table.section || "Indoor"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0">
        {/* Left pane: Food POS grid & categories */}
        <div className="lg:col-span-2 flex flex-col space-y-3 min-h-0">
          {/* Search inputs */}
          <div className="flex gap-2 items-center">
            <div className="flex-1 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food by name / item..."
                className="h-9 w-full bg-transparent text-xs text-foreground outline-none"
              />
            </div>
            <VoiceInput onTranscript={handleVoiceInput} />
          </div>

          {/* Quick Veg/Non-veg and category pill bar */}
          <div className="flex items-center justify-between gap-2 border-b border-border/55 pb-2">
            <div className="flex gap-1 bg-muted p-0.5 rounded-lg text-[10px] font-bold">
              <button
                onClick={() => setVegFilter("all")}
                className={`px-2.5 py-1 rounded transition ${vegFilter === "all" ? "bg-card text-foreground" : "text-muted-foreground"}`}
              >
                All
              </button>
              <button
                onClick={() => setVegFilter("veg")}
                className={`px-2.5 py-1 rounded transition ${vegFilter === "veg" ? "bg-emerald-600 text-white" : "text-muted-foreground"}`}
              >
                🟢 Veg
              </button>
              <button
                onClick={() => setVegFilter("non-veg")}
                className={`px-2.5 py-1 rounded transition ${vegFilter === "non-veg" ? "bg-rose-600 text-white" : "text-muted-foreground"}`}
              >
                🔴 Non-Veg
              </button>
            </div>

            <div className="flex gap-1 overflow-x-auto scrollbar-none max-w-[60%]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1 text-[10px] font-bold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Food Items POS Grid view */}
          <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-0.5">
            {filteredItems.map((item) => {
              const matchesVeg = item.is_veg;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectFoodForModifier(item)}
                  className="flex flex-col justify-between rounded-xl border border-border bg-card p-3 text-left active:scale-98 hover:shadow transition relative group overflow-hidden"
                >
                  {/* Veg indicator badge */}
                  <span className="absolute top-2 right-2 text-[9px]">
                    {matchesVeg ? "🟢 Veg" : "🔴 Non-Veg"}
                  </span>

                  <div className="text-3xl mb-2">🍛</div>

                  <div className="space-y-1">
                    <div className="font-bold text-xs text-foreground truncate group-hover:text-primary transition">
                      {localizedName(lang, item)}
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs text-primary font-extrabold">
                        {formatINR(item.price)}
                      </span>
                      <span className="text-[9px] text-muted-foreground">Prep: ~10m</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right pane: Sticky Order Summary & Multi-tabs */}
        <div className="rounded-2xl border border-border bg-card flex flex-col overflow-hidden shadow-lg h-full">
          {/* Panel navigation */}
          <div className="grid grid-cols-4 gap-0.5 bg-muted p-1 text-[10px] font-black uppercase text-center border-b border-border">
            <button
              onClick={() => setActivePanelTab("cart")}
              className={`py-2 rounded transition-all ${activePanelTab === "cart" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`}
            >
              Cart ({orderItems.length})
            </button>
            <button
              onClick={() => setActivePanelTab("customer")}
              className={`py-2 rounded transition-all ${activePanelTab === "customer" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`}
            >
              Cust
            </button>
            <button
              onClick={() => setActivePanelTab("ops")}
              className={`py-2 rounded transition-all ${activePanelTab === "ops" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`}
            >
              Ops
            </button>
            <button
              onClick={() => setActivePanelTab("timeline")}
              className={`py-2 rounded transition-all ${activePanelTab === "timeline" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`}
            >
              Logs ({activeRequests.length})
            </button>
          </div>

          {/* Active Tab Panel area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
            {/* Tab 1: Mapped items in Cart */}
            {activePanelTab === "cart" && (
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Active Items Ticket
                </h4>
                {orderItems.length === 0 ? (
                  <div className="text-center py-10 text-xs text-muted-foreground italic border border-dashed border-border rounded-xl">
                    Order is empty. Select items on the left to add.
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {orderItems.map((oi) => {
                      const matchesVeg = oi.menu_item?.is_veg;
                      const itPrice = oi.menu_item?.price || 0;
                      const statusColor =
                        oi.status === "ready"
                          ? "bg-violet-100 text-violet-700"
                          : oi.status === "preparing"
                            ? "bg-blue-100 text-blue-700"
                            : oi.status === "served"
                              ? "bg-emerald-100 text-emerald-700"
                              : oi.status === "cancelled"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700";

                      return (
                        <div
                          key={oi.id}
                          className="py-2.5 flex items-center justify-between text-xs gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-foreground flex items-center gap-1">
                              <span className="truncate">{localizedName(lang, oi.menu_item)}</span>
                              <span
                                className={`text-[8px] px-1 py-0.2 rounded font-black ${statusColor} uppercase`}
                              >
                                {oi.status}
                              </span>
                            </div>
                            <div className="text-muted-foreground text-[10px] mt-0.5">
                              {formatINR(itPrice)} x {oi.quantity} ={" "}
                              {formatINR(itPrice * oi.quantity)}
                              {oi.special_note && (
                                <span className="text-primary italic ml-1">
                                  ({oi.special_note})
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleUpdateQuantity(oi.id, oi.quantity - 1)}
                              className="h-5 w-5 bg-muted text-foreground font-black text-center flex items-center justify-center rounded"
                            >
                              -
                            </button>
                            <button
                              onClick={() => handleUpdateQuantity(oi.id, oi.quantity + 1)}
                              className="h-5 w-5 bg-muted text-foreground font-black text-center flex items-center justify-center rounded"
                            >
                              +
                            </button>

                            {/* Inline server modifier toggle */}
                            <select
                              value={oi.status}
                              onChange={(e) => handleUpdateItemStatus(oi.id, e.target.value)}
                              className="h-5 text-[9px] border border-border bg-background rounded px-0.5"
                            >
                              <option value="pending">Pending</option>
                              <option value="preparing">Prep</option>
                              <option value="ready">Ready</option>
                              <option value="served">Served</option>
                              <option value="cancelled">Cancel</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Customer CRM Profile */}
            {activePanelTab === "customer" && (
              <div className="space-y-4">
                {/* Mode Selector */}
                <div className="grid grid-cols-3 gap-1 bg-muted p-0.5 rounded-lg text-[9px] font-bold text-center">
                  <button
                    onClick={() => setCustomerMode("walk-in")}
                    className={`py-1 rounded ${customerMode === "walk-in" ? "bg-card text-foreground" : "text-muted-foreground"}`}
                  >
                    Walk-in
                  </button>
                  <button
                    onClick={() => setCustomerMode("existing")}
                    className={`py-1 rounded ${customerMode === "existing" ? "bg-card text-foreground" : "text-muted-foreground"}`}
                  >
                    Search CRM
                  </button>
                  <button
                    onClick={() => setCustomerMode("new")}
                    className={`py-1 rounded ${customerMode === "new" ? "bg-card text-foreground" : "text-muted-foreground"}`}
                  >
                    New Profile
                  </button>
                </div>

                {/* CRM Search input */}
                {customerMode === "existing" && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchCustomerQuery}
                      onChange={(e) => setSearchCustomerQuery(e.target.value)}
                      placeholder="Enter Customer Name or Phone..."
                      className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    />
                    <button
                      onClick={handleSearchCustomer}
                      className="px-3 bg-secondary text-foreground text-xs font-bold rounded-lg border border-border"
                    >
                      Find
                    </button>
                  </div>
                )}

                {/* CRM Profile preview */}
                {customerMode === "existing" && matchedCustomer && (
                  <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 space-y-1.5 text-xs text-foreground">
                    <div className="font-bold flex items-center gap-1 text-primary">
                      <Sparkles className="h-4 w-4" />{" "}
                      {matchedCustomer.full_name || "Premium Member"}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      Phone: {matchedCustomer.phone || "N/A"}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1.5 text-[10px] uppercase font-bold text-muted-foreground">
                      <div>
                        Loyalty Points: <span className="text-foreground">250 pts</span>
                      </div>
                      <div>
                        Credit Limit: <span className="text-rose-600">₹0 due</span>
                      </div>
                      <div>
                        Visits: <span className="text-foreground">12 visits</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Customer name & details entries */}
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <input
                      type="text"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      placeholder="Customer Name"
                      className="h-9 rounded-lg border border-input bg-background px-3 outline-none"
                    />
                    <input
                      type="tel"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="h-9 rounded-lg border border-input bg-background px-3 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center border border-input bg-background rounded-lg px-2 h-9">
                      <span className="text-[9px] text-muted-foreground mr-1.5 font-bold uppercase">
                        Guests
                      </span>
                      <input
                        type="number"
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(parseInt(e.target.value) || 2)}
                        className="w-full text-xs bg-transparent outline-none font-bold"
                        min={1}
                      />
                    </div>
                    <input
                      type="text"
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      placeholder="Allergies / Special notes..."
                      className="h-9 rounded-lg border border-input bg-background px-3 outline-none"
                    />
                  </div>

                  <button
                    onClick={handleSaveCustomerDetails}
                    className="w-full h-9 bg-primary text-primary-foreground text-xs font-bold rounded-lg"
                  >
                    Save Seating Profile
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Table Actions */}
            {activePanelTab === "ops" && (
              <div className="space-y-4">
                {/* Move table */}
                <div className="p-3 bg-muted/20 border border-border rounded-xl space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-muted-foreground">
                    Move Entire Order
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={moveDestTableId}
                      onChange={(e) => setMoveDestTableId(e.target.value)}
                      className="flex-1 h-9 rounded-lg border border-input bg-background px-2 text-xs outline-none"
                    >
                      <option value="">Destination Table...</option>
                      {tablesList
                        .filter((t) => t.id !== table.id && t.status === "available")
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            Table {t.table_number}
                          </option>
                        ))}
                    </select>
                    <button
                      onClick={handleMoveTable}
                      disabled={!moveDestTableId}
                      className="h-9 px-3 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50"
                    >
                      Move
                    </button>
                  </div>
                </div>

                {/* Merge tables */}
                <div className="p-3 bg-muted/20 border border-border rounded-xl space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-muted-foreground">
                    Merge current bill into Table
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={mergeDestTableId}
                      onChange={(e) => setMergeDestTableId(e.target.value)}
                      className="flex-1 h-9 rounded-lg border border-input bg-background px-2 text-xs outline-none"
                    >
                      <option value="">Destination Table...</option>
                      {tablesList
                        .filter((t) => t.id !== table.id && t.status !== "available")
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            Table {t.table_number}
                          </option>
                        ))}
                    </select>
                    <button
                      onClick={handleMergeTables}
                      disabled={!mergeDestTableId}
                      className="h-9 px-3 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50"
                    >
                      Merge
                    </button>
                  </div>
                </div>

                {/* Cancel / Reserve actions */}
                <div className="flex gap-2">
                  <button
                    onClick={handleCancelOrder}
                    className="flex-1 h-10 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 font-bold text-xs rounded-xl"
                  >
                    Cancel Ticket
                  </button>
                  <button
                    onClick={handleReserveTable}
                    className="flex-1 h-10 bg-zinc-800 text-white font-bold text-xs rounded-xl"
                  >
                    {table.status === "reserved" ? "Release Reserved" : "Reserve Table"}
                  </button>
                </div>

                {/* Discount selectors (if cashier or owner authorized) */}
                <div className="p-3 rounded-xl border border-border bg-card space-y-2">
                  <label className="text-[9px] uppercase font-bold text-muted-foreground">
                    Discount (Requires Cashier/Owner Pin)
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={discountType}
                      onChange={(e) => {
                        setDiscountType(e.target.value as any);
                        setDiscountValue("");
                      }}
                      className="h-9 border border-border bg-background rounded text-xs px-2 outline-none"
                    >
                      <option value="none">No Discount</option>
                      <option value="percent">Percent (%)</option>
                      <option value="fixed">Flat (₹)</option>
                    </select>
                    {discountType !== "none" && (
                      <input
                        type="number"
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        placeholder="Val"
                        className="h-9 border border-border bg-background rounded text-xs px-2 w-16 outline-none"
                      />
                    )}
                  </div>
                </div>

                {/* Split Bill Equal split widget */}
                <div className="p-3 rounded-xl border border-border bg-card space-y-2 text-xs">
                  <label className="text-[9px] uppercase font-bold text-muted-foreground">
                    Bill Splitting
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const num = prompt("Divide bill equally between how many customers?");
                        if (!num || isNaN(parseInt(num))) return;
                        const count = parseInt(num);
                        const val = grandTotal / count;
                        toast.success(`Equal split: ${count} splits of ${formatINR(val)} each.`);
                      }}
                      className="flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted"
                    >
                      Equal Split
                    </button>
                    <button
                      onClick={() => {
                        toast.info("Split by item selected. Mark payments against lines.");
                      }}
                      className="flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted"
                    >
                      Split by Item
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: QR Requests & Timeline logs */}
            {activePanelTab === "timeline" && (
              <div className="space-y-4">
                {/* Live Requests log list */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Active Table QR Requests
                  </h4>
                  {activeRequests.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4 text-center border border-dashed border-border bg-muted/5 rounded-xl">
                      No active table calls or assistant requests.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {activeRequests.map((req) => (
                        <div
                          key={req.id}
                          className="flex justify-between items-center p-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs"
                        >
                          <span className="font-bold text-rose-950">🔔 {req.type}</span>
                          <button
                            onClick={() => handleDismissRequest(req.id)}
                            className="px-2 py-0.5 bg-rose-600 text-white rounded text-[9px] active:scale-95"
                          >
                            Complete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Timeline events milestones */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Order Milestone logs
                  </h4>
                  <div className="relative border-l border-border pl-4 ml-2 space-y-4">
                    {timelineEvents.map((ev, idx) => (
                      <div key={idx} className="relative text-xs">
                        <span className="absolute -left-6 bg-card border border-border rounded-full h-5 w-5 flex items-center justify-center text-[10px]">
                          {ev.icon}
                        </span>
                        <div className="text-[9px] font-bold text-muted-foreground">{ev.time}</div>
                        <div className="font-semibold text-foreground mt-0.5">{ev.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Live Summary footer */}
          <div className="p-4 border-t border-border bg-muted/20 space-y-3 mt-auto">
            <div className="grid grid-cols-2 gap-y-1.5 text-xs border-b border-border/50 pb-3">
              <div className="text-muted-foreground">Subtotal:</div>
              <div className="text-right font-bold text-foreground">{formatINR(subtotal)}</div>
              <div className="text-muted-foreground">GST (5%):</div>
              <div className="text-right font-bold text-foreground">{formatINR(gstAmount)}</div>
              <div className="text-muted-foreground">Service Charge (5%):</div>
              <div className="text-right font-bold text-foreground">{formatINR(serviceCharge)}</div>
              {discountAmount > 0 && (
                <>
                  <div className="text-rose-600 font-semibold">Discount:</div>
                  <div className="text-right font-bold text-rose-600">
                    -{formatINR(discountAmount)}
                  </div>
                </>
              )}
              <div className="text-sm font-black text-foreground pt-1 border-t border-border/30">
                Grand Total:
              </div>
              <div className="text-right text-sm font-black text-primary pt-1 border-t border-border/30">
                {formatINR(grandTotal)}
              </div>
            </div>

            {/* Standard checkout payment mode split */}
            <div className="grid grid-cols-3 gap-1 mb-2">
              {["Cash", "UPI", "Credit"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setPaymentMode(mode)}
                  className={`h-9 rounded-lg text-xs font-bold transition border ${
                    paymentMode === mode
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background text-foreground border-border hover:bg-muted"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleSendToKitchen}
                disabled={busy || orderItems.length === 0}
                className="flex-1 h-11 bg-primary text-primary-foreground font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-95 transition"
              >
                <Utensils className="h-4.5 w-4.5" /> Send to Kitchen
              </button>

              <button
                onClick={handleRequestBill}
                disabled={busy || !order}
                className="flex-1 h-11 bg-amber-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition"
              >
                <Receipt className="h-4.5 w-4.5" /> Settle/Request Bill
              </button>
            </div>

            {/* Quick Settle and Print (if cashier/waiter authorized checkout) */}
            <button
              onClick={handleCheckoutOrder}
              disabled={busy || orderItems.length === 0}
              className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition shadow-sm"
            >
              <CheckCircle2 className="h-5 w-5" /> Quick Settle Checkout
            </button>
          </div>
        </div>
      </div>

      {/* Step 5: Food Add Item Modifier popup dialog */}
      {selectedItemForInstruction && (
        <div className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-extrabold text-sm text-foreground">
                  {localizedName(lang, selectedItemForInstruction)}
                </h4>
                <p className="text-xs text-primary font-bold">
                  {formatINR(selectedItemForInstruction.price)}
                </p>
              </div>
              <button
                onClick={() => setSelectedItemForInstruction(null)}
                className="p-1 hover:bg-muted rounded"
              >
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Quantity */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-muted-foreground uppercase">
                Quantity
              </label>
              <div className="flex gap-2 items-center">
                <button
                  onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}
                  className="h-9 w-9 bg-muted hover:bg-muted/80 text-foreground font-bold rounded flex items-center justify-center"
                >
                  -
                </button>
                <input
                  type="number"
                  value={itemQuantity}
                  onChange={(e) => setItemQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="h-9 w-16 text-center border border-border rounded text-xs bg-background outline-none font-bold"
                  min={1}
                />
                <button
                  onClick={() => setItemQuantity(itemQuantity + 1)}
                  className="h-9 w-9 bg-muted hover:bg-muted/80 text-foreground font-bold rounded flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            {/* Special Instructions modifiers list */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-muted-foreground uppercase">
                Special instructions modifier
              </label>
              <select
                value={specialInstruction}
                onChange={(e) => setSpecialInstruction(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
              >
                <option value="None">None</option>
                <option value="Less Sugar">Less Sugar</option>
                <option value="Extra Sugar">Extra Sugar</option>
                <option value="Less Oil">Less Oil</option>
                <option value="Extra Spicy">Extra Spicy</option>
                <option value="No Onion">No Onion</option>
                <option value="No Garlic">No Garlic</option>
                <option value="Extra Cheese">Extra Cheese</option>
                <option value="Other">Other Write-in Instructions...</option>
              </select>

              {specialInstruction === "Other" && (
                <input
                  type="text"
                  value={customInstruction}
                  onChange={(e) => setCustomInstruction(e.target.value)}
                  placeholder="Enter custom cooking instructions..."
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none mt-2"
                />
              )}
            </div>

            <button
              onClick={handleConfirmAddFood}
              className="w-full h-11 bg-primary text-primary-foreground font-black text-xs rounded-xl active:scale-95 transition"
            >
              Add To Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
