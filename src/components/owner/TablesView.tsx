import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import {
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  X,
  UserCheck,
  Move,
  Merge,
  Split,
  Layers,
  MapPin,
  ClipboardList,
  MessageSquare,
  MoreVertical,
  Camera,
  QrCode,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

const getTableStatusDetails = (table: any, orderItems: any[]) => {
  if (table.status === "reserved")
    return { label: "Reserved", color: "bg-zinc-800 text-white", emoji: "⚫" };
  if (table.status === "cleaning")
    return { label: "Cleaning", color: "bg-zinc-500 text-white", emoji: "🧹" };
  if (table.status === "bill_requested")
    return { label: "Bill Requested", color: "bg-rose-600 text-white animate-pulse", emoji: "🔴" };

  const openOrder = table.table_orders?.find((o: any) => o.status !== "completed");
  if (!openOrder) return { label: "Available", color: "bg-emerald-600 text-white", emoji: "🟢" };

  if (orderItems.length === 0)
    return { label: "Waiting for Order", color: "bg-amber-500 text-white", emoji: "🟡" };

  const statuses = orderItems.map((i) => i.status);
  if (statuses.includes("ready"))
    return { label: "Ready to Serve", color: "bg-violet-600 text-white", emoji: "🟣" };
  if (statuses.includes("preparing") || statuses.includes("pending"))
    return { label: "Preparing", color: "bg-blue-600 text-white", emoji: "🔵" };

  return { label: "Eating", color: "bg-orange-500 text-white", emoji: "🟠" };
};

interface TablesViewProps {
  shopId: string;
}

export function TablesView({ shopId }: TablesViewProps) {
  const { t, lang } = useI18n();
  const [tables, setTables] = useState<any[]>([]);
  const [selectedTable, setSelectedTable] = useState<any | null>(null);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [activeOrder, setActiveOrder] = useState<any | null>(null);
  const [activeOrderItems, setActiveOrderItems] = useState<any[]>([]);
  const [waiters, setWaiters] = useState<any[]>([]);

  // Add Table states
  const [newTableName, setNewTableName] = useState("");
  const [newTableCapacity, setNewTableCapacity] = useState("");
  const [newTableSection, setNewTableSection] = useState("Indoor");
  const [showAddForm, setShowAddForm] = useState(false);

  const [shopSlug, setShopSlug] = useState("");
  const [qrModalTable, setQrModalTable] = useState<any | null>(null);

  // Edit Table states
  const [editingTableId, setEditingTableId] = useState<string | null>(null);
  const [editTableName, setEditTableName] = useState("");
  const [editTableCapacity, setEditTableCapacity] = useState("");
  const [editTableSection, setEditTableSection] = useState("Indoor");

  // Operations
  const [selectedItemToAdd, setSelectedItemToAdd] = useState("");
  const [itemQuantity, setItemQuantity] = useState(1);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [selectedAssigneeWaiterId, setSelectedAssigneeWaiterId] = useState("");
  const [moveDestinationTableId, setMoveDestinationTableId] = useState("");
  const [mergeDestinationTableId, setMergeDestinationTableId] = useState("");

  // Revamped Table Management Details states
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [guestsCount, setGuestsCount] = useState(2);
  const [specialNotes, setSpecialNotes] = useState("");

  const [specialInstruction, setSpecialInstruction] = useState("None");
  const [customInstruction, setCustomInstruction] = useState("");

  const [splitPayments, setSplitPayments] = useState<{ mode: string; amount: number }[]>([
    { mode: "Cash", amount: 0 },
  ]);
  const [newSplitMode, setNewSplitMode] = useState("Cash");
  const [newSplitAmount, setNewSplitAmount] = useState("");

  const [discountType, setDiscountType] = useState<"none" | "percent" | "fixed">("none");
  const [discountValue, setDiscountValue] = useState("");

  const [dueDate, setDueDate] = useState("");
  const [creditRemarks, setCreditRemarks] = useState("");

  const [activeTableRequests, setActiveTableRequests] = useState<any[]>([]);
  const [detailsTab, setDetailsTab] = useState<"order" | "actions" | "customer" | "checkout">(
    "order",
  );

  // Map alignment coordinates
  const [isDragMode, setIsDragMode] = useState(false);

  useEffect(() => {
    fetchTables();
    fetchMenuItems();
    fetchWaiters();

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
  }, [shopId]);

  async function fetchTables() {
    const { data, error } = await supabase
      .from("tables")
      .select(
        `
        *,
        table_orders(
          id, status, waiter_user_id, opened_at,
          waiter:profiles(full_name)
        )
      `,
      )
      .eq("shop_id", shopId)
      .order("table_number", { ascending: true });

    if (error) console.error(error);
    else setTables(data || []);
  }

  async function fetchMenuItems() {
    const { data } = await supabase
      .from("menu_items")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_active", true)
      .eq("is_available", true);
    setMenuItems(data || []);
  }

  async function fetchWaiters() {
    const { data } = await supabase
      .from("shop_members")
      .select("user_id, staff:staff(staff_name)")
      .eq("shop_id", shopId)
      .eq("role", "waiter")
      .eq("is_active", true);
    setWaiters(data || []);
  }

  async function handleAddTable(e: React.FormEvent) {
    e.preventDefault();
    if (!newTableName.trim()) return;

    const { error } = await supabase.from("tables").insert({
      shop_id: shopId,
      table_number: newTableName.trim(),
      capacity: newTableCapacity ? parseInt(newTableCapacity) : null,
      section: newTableSection,
      status: "available",
      x_pos: 100 + Math.floor(Math.random() * 200),
      y_pos: 100 + Math.floor(Math.random() * 200),
    } as any);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Table added!");
      setNewTableName("");
      setNewTableCapacity("");
      setShowAddForm(false);
      fetchTables();
    }
  }

  async function handleDeleteTable(id: string) {
    if (!confirm("Are you sure you want to delete this table?")) return;
    const { error } = await supabase.from("tables").delete().eq("id", id);
    if (error) {
      if (error.code === '23503') {
        toast.error("Cannot delete table because it has associated past orders.");
      } else {
        toast.error(error.message);
      }
    } else {
      toast.success("Table deleted.");
      setSelectedTable(null);
      fetchTables();
    }
  }

  async function handleEditTableSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTableName.trim() || !editingTableId) return;

    const { error } = await supabase
      .from("tables")
      .update({
        table_number: editTableName.trim(),
        capacity: editTableCapacity ? parseInt(editTableCapacity) : null,
        section: editTableSection,
      })
      .eq("id", editingTableId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Table updated!");
      setEditingTableId(null);
      fetchTables();
      if (selectedTable?.id === editingTableId) {
        setSelectedTable({
          ...selectedTable,
          table_number: editTableName.trim(),
          capacity: editTableCapacity ? parseInt(editTableCapacity) : null,
          section: editTableSection,
        });
      }
    }
  }

  async function handleSelectTable(table: any) {
    setSelectedTable(table);
    setDetailsTab("order");

    // Fetch notifications matching this table
    const { data: alerts } = await supabase
      .from("notifications_log")
      .select("*")
      .eq("shop_id", shopId)
      .eq("read", false);

    const tableRequests = (alerts || []).filter((a) =>
      a.type?.toLowerCase().includes(`table ${table.table_number}`),
    );
    setActiveTableRequests(tableRequests);

    const openOrder = table.table_orders?.find((o: any) => o.status !== "completed");
    if (openOrder) {
      setActiveOrder(openOrder);

      // Load details from DB properties, falling back to localStorage cache if DB isn't migrated yet
      const savedLocal = localStorage.getItem(`dukaansathi.table_cust.${openOrder.id}`);
      const cached = savedLocal ? JSON.parse(savedLocal) : null;

      setCustomerName(openOrder.customer_name || cached?.customerName || "");
      setCustomerPhone(openOrder.customer_phone || cached?.customerPhone || "");
      setGuestsCount(openOrder.guests_count || cached?.guestsCount || 2);
      setSpecialNotes(openOrder.special_notes || cached?.specialNotes || "");

      const { data } = await supabase
        .from("table_order_items")
        .select(
          `
          *,
          menu_item:menu_items(item_name_en, item_name_hi, item_name_mr, price)
        `,
        )
        .eq("table_order_id", openOrder.id);
      setActiveOrderItems(data || []);
    } else {
      setActiveOrder(null);
      setActiveOrderItems([]);
      setCustomerName("");
      setCustomerPhone("");
      setGuestsCount(2);
      setSpecialNotes("");
    }
  }

  async function handleOpenOrder() {
    if (!selectedTable) return;

    // Create table order
    const { data: order, error: orderErr } = await supabase
      .from("table_orders")
      .insert({
        table_id: selectedTable.id,
        shop_id: shopId,
        status: "open",
      })
      .select()
      .single();

    if (orderErr) {
      toast.error(orderErr.message);
      return;
    }

    // Update table status
    await supabase.from("tables").update({ status: "occupied" }).eq("id", selectedTable.id);

    toast.success("Table opened!");
    fetchTables();
    handleSelectTable({ ...selectedTable, status: "occupied", table_orders: [order] });
  }

  async function handleAssignWaiter() {
    if (!activeOrder || !selectedAssigneeWaiterId) return;

    const { error } = await supabase
      .from("table_orders")
      .update({ waiter_user_id: selectedAssigneeWaiterId })
      .eq("id", activeOrder.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Waiter assigned successfully!");
      fetchTables();
      handleSelectTable(selectedTable);
    }
  }

  async function handleMoveTable() {
    if (!selectedTable || !moveDestinationTableId) return;

    // 1. Update order mapping to point to new table
    if (activeOrder) {
      await supabase
        .from("table_orders")
        .update({ table_id: moveDestinationTableId })
        .eq("id", activeOrder.id);
    }

    // 2. Set source status to available
    await supabase.from("tables").update({ status: "available" }).eq("id", selectedTable.id);

    // 3. Set destination status to occupied / source status
    await supabase
      .from("tables")
      .update({ status: selectedTable.status })
      .eq("id", moveDestinationTableId);

    toast.success("Table order moved successfully!");
    setMoveDestinationTableId("");
    setSelectedTable(null);
    fetchTables();
  }

  async function handleMergeTables() {
    if (!activeOrder || !mergeDestinationTableId) return;

    // Find destination open order
    const destTable = tables.find((t) => t.id === mergeDestinationTableId);
    const destOpenOrder = destTable?.table_orders?.find((o: any) => o.status !== "completed");

    if (!destOpenOrder) {
      toast.error("Destination table has no active order to merge into! Open it first.");
      return;
    }

    // Transfer all items of activeOrder to destOpenOrder
    const { error } = await supabase
      .from("table_order_items")
      .update({ table_order_id: destOpenOrder.id })
      .eq("table_order_id", activeOrder.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    // Close the source table order
    await supabase.from("table_orders").update({ status: "completed" }).eq("id", activeOrder.id);

    await supabase.from("tables").update({ status: "available" }).eq("id", selectedTable.id);

    toast.success("Tables merged successfully!");
    setMergeDestinationTableId("");
    setSelectedTable(null);
    fetchTables();
  }

  async function handleAddItemToOrder() {
    if (!activeOrder || !selectedItemToAdd) return;
    const menuItem = menuItems.find((m) => m.id === selectedItemToAdd);
    if (!menuItem) return;

    const { error } = await supabase.from("table_order_items").insert({
      table_order_id: activeOrder.id,
      menu_item_id: menuItem.id,
      quantity: itemQuantity,
      status: "pending",
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Item added!");
      setSelectedItemToAdd("");
      setItemQuantity(1);

      // Update table status to preparing
      await supabase.from("tables").update({ status: "preparing" }).eq("id", selectedTable.id);

      handleSelectTable(selectedTable);
    }
  }

  async function handleCheckoutOrder() {
    if (!activeOrder || activeOrderItems.length === 0) return;

    const total = activeOrderItems.reduce((sum, item) => {
      const price = item.menu_item?.price || 0;
      return sum + price * item.quantity;
    }, 0);

    const { data: finalOrder, error: finalOrderErr } = await supabase
      .from("orders")
      .insert({
        shop_id: shopId,
        table_order_id: activeOrder.id,
        total_amount: total,
        payment_mode: paymentMode,
        order_number: Math.floor(1000 + Math.random() * 9000),
      })
      .select()
      .single();

    if (finalOrderErr) {
      toast.error(finalOrderErr.message);
      return;
    }

    // Insert order items
    const orderItems = activeOrderItems.map((item) => ({
      order_id: finalOrder.id,
      menu_item_id: item.menu_item_id,
      quantity: item.quantity,
      price_at_order: item.menu_item?.price || 0,
    }));

    await supabase.from("order_items").insert(orderItems);

    // Complete table order
    await supabase
      .from("table_orders")
      .update({ status: "completed", closed_at: new Date().toISOString() })
      .eq("id", activeOrder.id);

    // Reset table status to cleaning
    await supabase.from("tables").update({ status: "cleaning" }).eq("id", selectedTable.id);

    toast.success("Bill settled! Table is now in cleaning state.");
    setSelectedTable(null);
    fetchTables();
  }

  async function handleClearCleaningState(tableId: string) {
    await supabase.from("tables").update({ status: "available" }).eq("id", tableId);
    toast.success("Table is now Available!");
    fetchTables();
  }

  // Update table position coords on layout drag save
  async function updateTablePosition(tableId: string, x: number, y: number) {
    await supabase
      .from("tables")
      .update({ x_pos: x, y_pos: y } as any)
      .eq("id", tableId);
  }

  async function handleSaveCustomerDetails() {
    if (!activeOrder) return;
    try {
      const { error } = await supabase
        .from("table_orders")
        .update({
          customer_name: customerName,
          customer_phone: customerPhone,
          guests_count: guestsCount,
          special_notes: specialNotes,
        } as any)
        .eq("id", activeOrder.id);

      if (error) throw error;
      toast.success("Customer details updated!");
      fetchTables();
    } catch (err: any) {
      // Fallback local storage state
      localStorage.setItem(
        `dukaansathi.table_cust.${activeOrder.id}`,
        JSON.stringify({
          customerName,
          customerPhone,
          guestsCount,
          specialNotes,
        }),
      );
      toast.success("Customer details saved locally!");
    }
  }

  async function handleUpdateItemQuantity(lineId: string, nextQty: number) {
    if (nextQty <= 0) {
      handleRemoveItem(lineId);
      return;
    }
    const { error } = await supabase
      .from("table_order_items")
      .update({ quantity: nextQty })
      .eq("id", lineId);
    if (error) toast.error(error.message);
    else {
      fetchTables();
      handleSelectTable(selectedTable);
    }
  }

  async function handleUpdateItemStatus(lineId: string, nextStatus: string) {
    const { error } = await supabase
      .from("table_order_items")
      .update({ status: nextStatus })
      .eq("id", lineId);
    if (error) toast.error(error.message);
    else {
      toast.success(`Status updated to ${nextStatus}!`);
      fetchTables();
      handleSelectTable(selectedTable);
    }
  }

  async function handleRemoveItem(lineId: string) {
    if (!confirm("Are you sure you want to remove this item?")) return;
    const { error } = await supabase.from("table_order_items").delete().eq("id", lineId);
    if (error) toast.error(error.message);
    else {
      toast.success("Item removed.");
      fetchTables();
      handleSelectTable(selectedTable);
    }
  }

  async function handleTransferItem(lineId: string, destTableId: string) {
    if (!destTableId) return;

    const destTable = tables.find((t) => t.id === destTableId);
    let destOpenOrder = destTable?.table_orders?.find((o: any) => o.status !== "completed");

    if (!destOpenOrder) {
      const { data: newOrder, error: orderErr } = await supabase
        .from("table_orders")
        .insert({
          table_id: destTableId,
          shop_id: shopId,
          status: "open",
        })
        .select()
        .single();

      if (orderErr) {
        toast.error(orderErr.message);
        return;
      }
      destOpenOrder = newOrder;

      await supabase.from("tables").update({ status: "occupied" }).eq("id", destTableId);
    }

    const { error } = await supabase
      .from("table_order_items")
      .update({ table_order_id: destOpenOrder.id })
      .eq("id", lineId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Item transferred successfully!");
      fetchTables();
      setSelectedTable(null);
    }
  }

  async function handleCancelOrder() {
    if (!activeOrder) return;
    if (
      !confirm(
        "Are you sure you want to cancel the entire order ticket? All items will be deleted.",
      )
    )
      return;

    await supabase.from("table_order_items").delete().eq("table_order_id", activeOrder.id);
    await supabase.from("table_orders").delete().eq("id", activeOrder.id);
    await supabase.from("tables").update({ status: "available" }).eq("id", selectedTable.id);

    toast.success("Order ticket cancelled.");
    setSelectedTable(null);
    fetchTables();
  }

  async function handleReserveTable() {
    if (!selectedTable) return;
    const nextStatus = selectedTable.status === "reserved" ? "available" : "reserved";
    const { error } = await supabase
      .from("tables")
      .update({ status: nextStatus })
      .eq("id", selectedTable.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`Table is now ${nextStatus === "reserved" ? "Reserved" : "Available"}!`);
      setSelectedTable(null);
      fetchTables();
    }
  }

  async function handleDismissTableRequest(requestId: string) {
    const { error } = await supabase
      .from("notifications_log")
      .update({ read: true })
      .eq("id", requestId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Request dismissed.");
      setActiveTableRequests((prev) => prev.filter((r) => r.id !== requestId));
    }
  }

  function handleAddPaymentSplit() {
    const amt = parseFloat(newSplitAmount);
    if (isNaN(amt) || amt <= 0) return;

    setSplitPayments((prev) => {
      if (prev.length === 1 && prev[0].mode === "Cash" && prev[0].amount === 0) {
        return [{ mode: newSplitMode, amount: amt }];
      }
      return [...prev, { mode: newSplitMode, amount: amt }];
    });
    setNewSplitAmount("");
  }

  function handleRemovePaymentSplit(idx: number) {
    setSplitPayments((prev) => prev.filter((_, i) => i !== idx));
  }

  const timelineEvents = useMemo(() => {
    if (!activeOrder) return [];
    const events = [];
    const openTime = new Date(activeOrder.opened_at);
    events.push({
      time: openTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: "Table Order Ticket Opened",
      icon: "🍽️",
    });

    activeOrderItems.forEach((it) => {
      const addedTime = new Date(it.added_at || activeOrder.opened_at);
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

    if (selectedTable?.status === "bill_requested") {
      events.push({
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: "Bill Requested by Customer",
        icon: "🔴",
      });
    }

    return events.sort((a, b) => a.time.localeCompare(b.time));
  }, [activeOrder, activeOrderItems, selectedTable, lang]);

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">{t("owner.tables")}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setIsDragMode(!isDragMode)}
            className={`flex items-center gap-1 border text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
              isDragMode
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground"
            }`}
          >
            <Move className="h-4 w-4" /> {isDragMode ? "Save Layout" : "Arrange Tables"}
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg active:scale-95"
          >
            <Plus className="h-4 w-4" /> Add Table
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddTable}
          className="bg-card border border-border rounded-xl p-5 space-y-3 shadow"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Table Name / Number
              </label>
              <input
                type="text"
                value={newTableName}
                onChange={(e) => setNewTableName(e.target.value)}
                placeholder="e.g. Table 5"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Capacity (Seats)
              </label>
              <input
                type="number"
                value={newTableCapacity}
                onChange={(e) => setNewTableCapacity(e.target.value)}
                placeholder="e.g. 4"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Section</label>
              <select
                value={newTableSection}
                onChange={(e) => setNewTableSection(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="Indoor">Indoor Section</option>
                <option value="Outdoor">Outdoor Section</option>
                <option value="VIP">VIP Lounge</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="h-10 bg-primary text-primary-foreground text-sm font-semibold px-5 rounded-lg active:scale-95"
            >
              Save Table
            </button>
          </div>
        </form>
      )}

      {/* Grid mapping table layout cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {tables.map((table) => {
          const status = table.status || "available";
          const openOrder = table.table_orders?.find((o: any) => o.status !== "completed");
          const waiterName = openOrder?.waiter?.full_name || null;

          // Status colors
          const statusStyles = {
            available: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700",
            occupied: "bg-blue-500/10 border-blue-500/30 text-blue-700",
            ordering: "bg-sky-500/10 border-sky-500/30 text-sky-700",
            preparing: "bg-amber-500/10 border-amber-500/30 text-amber-700",
            ready_to_serve: "bg-violet-500/10 border-violet-500/30 text-violet-700",
            ready: "bg-violet-500/10 border-violet-500/30 text-violet-700",
            eating: "bg-indigo-500/10 border-indigo-500/30 text-indigo-700",
            bill_requested: "bg-rose-500/10 border-rose-500/30 text-rose-700 animate-pulse",
            cleaning: "bg-zinc-500/10 border-zinc-500/30 text-zinc-700",
          };

          const styleClass =
            statusStyles[status as keyof typeof statusStyles] || statusStyles.available;

          return (
            <div
              key={table.id}
              className={`flex flex-col items-center justify-between p-5 rounded-2xl border-2 ${styleClass} text-center shadow-sm relative h-36`}
            >
              <div className="absolute top-2 right-2 flex items-center gap-1">
                <span className="text-[9px] font-bold uppercase opacity-75">
                  {table.section || "Indoor"}
                </span>
              </div>

              <div className="text-3xl mt-3">🪑</div>
              <div className="font-bold text-sm text-foreground">T-{table.table_number}</div>
              <div className="text-[10px] opacity-85">Cap: {table.capacity || "Any"}</div>

              <div className="mt-1 flex gap-1 items-center justify-center">
                {waiterName && (
                  <span className="text-[9px] bg-foreground/5 px-2 py-0.5 rounded font-bold">
                    {waiterName}
                  </span>
                )}
                <span className="text-[9px] uppercase font-black bg-foreground/10 px-1.5 py-0.5 rounded">
                  {status}
                </span>
              </div>

              {/* Action buttons inside table square */}
              <div className="mt-2 w-full flex gap-1">
                {status === "cleaning" ? (
                  <button
                    onClick={() => handleClearCleaningState(table.id)}
                    className="w-full text-[9px] bg-zinc-700 text-white font-bold py-1 rounded"
                  >
                    Mark Cleaned
                  </button>
                ) : (
                  <button
                    onClick={() => handleSelectTable(table)}
                    className="w-full text-[9px] bg-primary text-primary-foreground font-bold py-1 rounded"
                  >
                    Manage
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Details slide dialog */}
      {selectedTable &&
        (() => {
          const subtotal = activeOrderItems.reduce((sum, item) => {
            const price = item.menu_item?.price || 0;
            return sum + price * item.quantity;
          }, 0);
          const gstAmount = subtotal * 0.05;
          let discountAmount = 0;
          if (discountType === "percent" && discountValue) {
            discountAmount = subtotal * (parseFloat(discountValue) / 100);
          } else if (discountType === "fixed" && discountValue) {
            discountAmount = parseFloat(discountValue);
          }
          const grandTotal = Math.max(0, subtotal + gstAmount - discountAmount);

          const currentSplitTotal = splitPayments.reduce((s, p) => s + p.amount, 0);

          const statusInfo = getTableStatusDetails(selectedTable, activeOrderItems);

          return (
            <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end">
              <div className="w-full max-w-xl bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-start pb-4 border-b border-border">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-foreground">
                        Table {selectedTable.table_number}
                      </h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusInfo.color}`}
                      >
                        {statusInfo.emoji} {statusInfo.label}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1">
                      <span>Section: {selectedTable.section}</span>
                      <span>• Capacity: {selectedTable.capacity || "Any"} Guests</span>
                      {activeOrder && (
                        <span>
                          • Opened:{" "}
                          {new Date(activeOrder.opened_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingTableId(selectedTable.id);
                        setEditTableName(selectedTable.table_number || "");
                        setEditTableCapacity(selectedTable.capacity?.toString() || "");
                        setEditTableSection(selectedTable.section || "Indoor");
                      }}
                      className="p-2 text-muted-foreground hover:text-blue-500 hover:bg-blue-50 rounded-lg"
                      title="Edit Table"
                    >
                      <ClipboardList className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setQrModalTable(selectedTable)}
                      className="p-2 text-muted-foreground hover:text-green-500 hover:bg-green-50 rounded-lg"
                      title="Print Table QR"
                    >
                      <QrCode className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedTable(null);
                        setEditingTableId(null);
                      }}
                      className="p-2 text-muted-foreground hover:bg-muted rounded-lg"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Edit Form */}
                {editingTableId === selectedTable.id && (
                  <form onSubmit={handleEditTableSubmit} className="bg-muted/30 border border-border p-4 rounded-xl space-y-3 mb-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted-foreground">Table Name / Number</label>
                      <input
                        type="text"
                        value={editTableName}
                        onChange={(e) => setEditTableName(e.target.value)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground">Capacity</label>
                        <input
                          type="number"
                          value={editTableCapacity}
                          onChange={(e) => setEditTableCapacity(e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-muted-foreground">Section</label>
                        <select
                          value={editTableSection}
                          onChange={(e) => setEditTableSection(e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                        >
                          <option value="Indoor">Indoor</option>
                          <option value="Outdoor">Outdoor</option>
                          <option value="VIP">VIP</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingTableId(null)}
                        className="h-8 px-3 text-xs font-semibold text-muted-foreground hover:text-foreground"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="h-8 px-4 bg-primary text-primary-foreground text-xs font-semibold rounded-lg"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                )}

                {/* Unoccupied State */}
                {!activeOrder ? (
                  <div className="flex-1 flex flex-col justify-center items-center text-center p-6 space-y-4">
                    <div className="text-5xl">🍽️</div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-base text-foreground">Table is Available</h4>
                      <p className="text-xs text-muted-foreground">
                        Open a new ticket order to start billing.
                      </p>
                    </div>
                    <button
                      onClick={handleOpenOrder}
                      className="w-full max-w-xs h-11 bg-primary text-primary-foreground font-bold rounded-xl active:scale-[0.98]"
                    >
                      Open Order Ticket
                    </button>
                    <button
                      onClick={handleReserveTable}
                      className="w-full max-w-xs h-11 border border-border bg-card text-foreground font-bold rounded-xl active:scale-[0.98]"
                    >
                      {selectedTable.status === "reserved" ? "Cancel Reservation" : "Reserve Table"}
                    </button>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col min-h-0 mt-4 space-y-4">
                    {/* Tab selector */}
                    <div className="grid grid-cols-4 gap-1 bg-muted p-1 rounded-xl text-xs font-semibold">
                      <button
                        onClick={() => setDetailsTab("order")}
                        className={`h-9 rounded-lg transition-all ${
                          detailsTab === "order"
                            ? "bg-card text-foreground shadow font-bold"
                            : "text-muted-foreground"
                        }`}
                      >
                        Items & Add
                      </button>
                      <button
                        onClick={() => setDetailsTab("actions")}
                        className={`h-9 rounded-lg transition-all ${
                          detailsTab === "actions"
                            ? "bg-card text-foreground shadow font-bold"
                            : "text-muted-foreground"
                        }`}
                      >
                        Table Ops
                      </button>
                      <button
                        onClick={() => setDetailsTab("customer")}
                        className={`h-9 rounded-lg transition-all ${
                          detailsTab === "customer"
                            ? "bg-card text-foreground shadow font-bold"
                            : "text-muted-foreground"
                        }`}
                      >
                        Cust & Log
                      </button>
                      <button
                        onClick={() => setDetailsTab("checkout")}
                        className={`h-9 rounded-lg transition-all ${
                          detailsTab === "checkout"
                            ? "bg-card text-foreground shadow font-bold"
                            : "text-muted-foreground"
                        }`}
                      >
                        Checkout
                      </button>
                    </div>

                    {/* Tab content area */}
                    <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-1">
                      {/* Tab 1: Mapped items and insertion modifiers */}
                      {detailsTab === "order" && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Active Order Items ({activeOrderItems.length})
                            </h4>
                            {activeOrderItems.length === 0 ? (
                              <p className="text-xs text-muted-foreground py-6 text-center border border-dashed border-border rounded-xl bg-muted/10">
                                No items added to this ticket yet.
                              </p>
                            ) : (
                              <div className="divide-y divide-border">
                                {activeOrderItems.map((it) => {
                                  const price = it.menu_item?.price || 0;
                                  const itemTotal = price * it.quantity;
                                  const statusColor =
                                    it.status === "ready"
                                      ? "bg-violet-100 text-violet-700"
                                      : it.status === "preparing"
                                        ? "bg-blue-100 text-blue-700"
                                        : it.status === "served"
                                          ? "bg-emerald-100 text-emerald-700"
                                          : it.status === "cancelled"
                                            ? "bg-rose-100 text-rose-700"
                                            : "bg-amber-100 text-amber-700";

                                  return (
                                    <div
                                      key={it.id}
                                      className="py-3 flex items-center justify-between text-xs gap-3"
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                                          <span className="truncate">
                                            {localizedName(lang, {
                                              en: it.menu_item?.item_name_en,
                                              hi: it.menu_item?.item_name_hi,
                                              mr: it.menu_item?.item_name_mr,
                                            })}
                                          </span>
                                          <span
                                            className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${statusColor}`}
                                          >
                                            {it.status}
                                          </span>
                                        </div>
                                        <div className="text-muted-foreground mt-0.5 flex gap-2">
                                          <span>
                                            {formatINR(price)} x {it.quantity} ={" "}
                                            <strong>{formatINR(itemTotal)}</strong>
                                          </span>
                                          {it.special_note && (
                                            <span className="text-primary italic font-medium">
                                              ({it.special_note})
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {/* Action modifier controls */}
                                      <div className="flex items-center gap-1 flex-shrink-0">
                                        <button
                                          onClick={() =>
                                            handleUpdateItemQuantity(it.id, it.quantity - 1)
                                          }
                                          className="h-6 w-6 border border-border hover:bg-muted font-bold rounded flex items-center justify-center"
                                        >
                                          -
                                        </button>
                                        <button
                                          onClick={() =>
                                            handleUpdateItemQuantity(it.id, it.quantity + 1)
                                          }
                                          className="h-6 w-6 border border-border hover:bg-muted font-bold rounded flex items-center justify-center"
                                        >
                                          +
                                        </button>

                                        {/* Status toggle cycles */}
                                        <select
                                          value={it.status}
                                          onChange={(e) =>
                                            handleUpdateItemStatus(it.id, e.target.value)
                                          }
                                          className="h-6 text-[10px] border border-border bg-background rounded px-1 outline-none"
                                        >
                                          <option value="pending">Pending</option>
                                          <option value="preparing">Preparing</option>
                                          <option value="ready">Ready</option>
                                          <option value="served">Served</option>
                                          <option value="cancelled">Cancelled</option>
                                        </select>

                                        <button
                                          onClick={() => handleRemoveItem(it.id)}
                                          className="p-1 hover:bg-rose-50 text-rose-600 rounded"
                                          title="Delete"
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Add Item form card */}
                          <div className="p-4 rounded-2xl border border-border bg-muted/10 space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                              <Plus className="h-4.5 w-4.5 text-primary" /> Add Item Modifier
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <div className="sm:col-span-2">
                                <select
                                  value={selectedItemToAdd}
                                  onChange={(e) => setSelectedItemToAdd(e.target.value)}
                                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                                >
                                  <option value="">Select menu item...</option>
                                  {menuItems.map((m) => (
                                    <option key={m.id} value={m.id}>
                                      {localizedName(lang, {
                                        en: m.item_name_en,
                                        hi: m.item_name_hi,
                                        mr: m.item_name_mr,
                                      })}{" "}
                                      - {formatINR(m.price)}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <input
                                type="number"
                                value={itemQuantity}
                                onChange={(e) =>
                                  setItemQuantity(Math.max(1, parseInt(e.target.value) || 1))
                                }
                                placeholder="Qty"
                                className="h-10 w-full rounded-lg border border-input bg-background text-center text-xs outline-none"
                                min={1}
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase">
                                Special Note modifier
                              </label>
                              <div className="flex gap-2">
                                <select
                                  value={specialInstruction}
                                  onChange={(e) => setSpecialInstruction(e.target.value)}
                                  className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                                >
                                  <option value="None">No instructions</option>
                                  <option value="Less Sugar">Less Sugar</option>
                                  <option value="Extra Spicy">Extra Spicy</option>
                                  <option value="No Onion">No Onion</option>
                                  <option value="No Garlic">No Garlic</option>
                                  <option value="Extra Cheese">Extra Cheese</option>
                                  <option value="Other">Custom Write-in...</option>
                                </select>
                                {specialInstruction === "Other" && (
                                  <input
                                    type="text"
                                    value={customInstruction}
                                    onChange={(e) => setCustomInstruction(e.target.value)}
                                    placeholder="Enter note..."
                                    className="h-10 flex-[2] rounded-lg border border-input bg-background px-3 text-xs outline-none"
                                  />
                                )}
                              </div>
                            </div>

                            <button
                              onClick={handleAddItemToOrder}
                              disabled={!selectedItemToAdd}
                              className="w-full h-10 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50 active:scale-95 transition"
                            >
                              Add & Send to Kitchen
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Tab 2: Table Operations & Alerts */}
                      {detailsTab === "actions" && (
                        <div className="space-y-4">
                          {/* Customer Requests notifications */}
                          <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Active Customer QR Requests
                            </h4>
                            {activeTableRequests.length === 0 ? (
                              <p className="text-xs text-muted-foreground py-4 text-center border border-dashed border-border bg-muted/5 rounded-xl">
                                No active table calls or assistant requests.
                              </p>
                            ) : (
                              <div className="space-y-1.5">
                                {activeTableRequests.map((req) => (
                                  <div
                                    key={req.id}
                                    className="flex justify-between items-center p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs"
                                  >
                                    <span className="font-bold text-rose-950">🔔 {req.type}</span>
                                    <button
                                      onClick={() => handleDismissTableRequest(req.id)}
                                      className="px-2 py-0.5 bg-rose-600 text-white rounded text-[10px] active:scale-95"
                                    >
                                      Dismiss
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Move table */}
                          <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Move Order Ticket
                            </h4>
                            <div className="flex gap-2">
                              <select
                                value={moveDestinationTableId}
                                onChange={(e) => setMoveDestinationTableId(e.target.value)}
                                className="flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                              >
                                <option value="">Destination Table...</option>
                                {tables
                                  .filter(
                                    (t) => t.id !== selectedTable.id && t.status === "available",
                                  )
                                  .map((t) => (
                                    <option key={t.id} value={t.id}>
                                      Table {t.table_number} ({t.section})
                                    </option>
                                  ))}
                              </select>
                              <button
                                onClick={handleMoveTable}
                                disabled={!moveDestinationTableId}
                                className="h-10 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50"
                              >
                                Move
                              </button>
                            </div>
                          </div>

                          {/* Merge tables */}
                          <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Merge Ticket
                            </h4>
                            <div className="flex gap-2">
                              <select
                                value={mergeDestinationTableId}
                                onChange={(e) => setMergeDestinationTableId(e.target.value)}
                                className="flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                              >
                                <option value="">Destination Table...</option>
                                {tables
                                  .filter(
                                    (t) => t.id !== selectedTable.id && t.status !== "available",
                                  )
                                  .map((t) => (
                                    <option key={t.id} value={t.id}>
                                      Table {t.table_number}
                                    </option>
                                  ))}
                              </select>
                              <button
                                onClick={handleMergeTables}
                                disabled={!mergeDestinationTableId}
                                className="h-10 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50"
                              >
                                Merge
                              </button>
                            </div>
                          </div>

                          {/* Single item transfer */}
                          <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Transfer selected Item
                            </h4>
                            {activeOrderItems.length === 0 ? (
                              <p className="text-xs text-muted-foreground">
                                Add items to allow transfers.
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {activeOrderItems.map((it) => (
                                  <div
                                    key={it.id}
                                    className="flex gap-2 items-center justify-between text-xs border-b border-border/40 pb-2"
                                  >
                                    <span className="truncate">
                                      {localizedName(lang, {
                                        en: it.menu_item?.item_name_en,
                                        hi: it.menu_item?.item_name_hi,
                                        mr: it.menu_item?.item_name_mr,
                                      })}
                                    </span>
                                    <select
                                      onChange={(e) => handleTransferItem(it.id, e.target.value)}
                                      className="h-8 border border-border bg-background rounded text-[10px] outline-none"
                                    >
                                      <option value="">Transfer to...</option>
                                      {tables
                                        .filter((t) => t.id !== selectedTable.id)
                                        .map((t) => (
                                          <option key={t.id} value={t.id}>
                                            Table {t.table_number}
                                          </option>
                                        ))}
                                    </select>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Cancel / Reserve actions */}
                          <div className="flex gap-2">
                            <button
                              onClick={handleCancelOrder}
                              className="flex-1 h-11 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 font-bold text-xs rounded-xl"
                            >
                              Cancel Ticket
                            </button>
                            <button
                              onClick={handleReserveTable}
                              className="flex-1 h-11 bg-zinc-800 text-white font-bold text-xs rounded-xl"
                            >
                              {selectedTable.status === "reserved"
                                ? "Release Reserved"
                                : "Reserve Table"}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Tab 3: Customer profile and activity timeline logs */}
                      {detailsTab === "customer" && (
                        <div className="space-y-4">
                          {/* Customer details info card */}
                          <div className="p-4 rounded-2xl border border-border bg-card space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Customer Information
                            </h4>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <input
                                type="text"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Name (e.g. Rahul)"
                                className="h-10 rounded-lg border border-input bg-background px-3 outline-none"
                              />
                              <input
                                type="tel"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                                placeholder="Phone (e.g. 9876543210)"
                                className="h-10 rounded-lg border border-input bg-background px-3 outline-none"
                              />
                              <div className="flex items-center border border-input bg-background rounded-lg px-3 h-10">
                                <span className="text-[10px] text-muted-foreground mr-2 font-bold uppercase">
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
                                placeholder="Special Notes (VIP, peanut allergy)"
                                className="h-10 rounded-lg border border-input bg-background px-3 outline-none"
                              />
                            </div>

                            <button
                              onClick={handleSaveCustomerDetails}
                              className="w-full h-10 bg-primary text-primary-foreground font-bold text-xs rounded-lg active:scale-95"
                            >
                              Update Profile details
                            </button>
                          </div>

                          {/* Waiter assignment */}
                          <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Waiter Staff Assignment
                            </h4>
                            <div className="flex gap-2">
                              <select
                                value={selectedAssigneeWaiterId}
                                onChange={(e) => setSelectedAssigneeWaiterId(e.target.value)}
                                className="flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                              >
                                <option value="">Select waiter staff...</option>
                                {waiters
                                  .filter((w) => w.user_id)
                                  .map((w) => (
                                    <option key={w.user_id} value={w.user_id}>
                                      {w.staff?.staff_name || "Waiter"}
                                    </option>
                                  ))}
                              </select>
                              <button
                                onClick={handleAssignWaiter}
                                disabled={!selectedAssigneeWaiterId}
                                className="h-10 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-lg"
                              >
                                Assign
                              </button>
                            </div>
                          </div>

                          {/* Order Activity Timeline */}
                          <div className="p-4 rounded-2xl border border-border bg-card space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Order Timeline logs
                            </h4>
                            <div className="relative border-l border-border pl-4 ml-2 space-y-4">
                              {timelineEvents.map((ev, idx) => (
                                <div key={idx} className="relative text-xs">
                                  <span className="absolute -left-6 bg-card border border-border rounded-full h-5 w-5 flex items-center justify-center text-[10px]">
                                    {ev.icon}
                                  </span>
                                  <div className="text-[10px] font-bold text-muted-foreground">
                                    {ev.time}
                                  </div>
                                  <div className="font-semibold text-foreground mt-0.5">
                                    {ev.text}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Tab 4: Checkout billing settlements */}
                      {detailsTab === "checkout" && (
                        <div className="space-y-4">
                          {/* Discounts */}
                          <div className="p-4 rounded-2xl border border-border bg-card space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Discount Manager
                            </h4>
                            <div className="flex gap-2">
                              <select
                                value={discountType}
                                onChange={(e) => {
                                  setDiscountType(e.target.value as any);
                                  setDiscountValue("");
                                }}
                                className="h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                              >
                                <option value="none">No Discount</option>
                                <option value="percent">Percentage (%)</option>
                                <option value="fixed">Fixed Cash (₹)</option>
                              </select>
                              {discountType !== "none" && (
                                <input
                                  type="number"
                                  value={discountValue}
                                  onChange={(e) => setDiscountValue(e.target.value)}
                                  placeholder={
                                    discountType === "percent" ? "% e.g. 10" : "Cash e.g. 50"
                                  }
                                  className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                                />
                              )}
                            </div>
                          </div>

                          {/* Payment Split logs list */}
                          <div className="p-4 rounded-2xl border border-border bg-card space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Multiple Payments Splits
                            </h4>
                            <div className="flex gap-2">
                              <select
                                value={newSplitMode}
                                onChange={(e) => setNewSplitMode(e.target.value)}
                                className="h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                              >
                                <option value="Cash">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="Card">Card</option>
                                <option value="Credit">Credit (Udhaar)</option>
                              </select>
                              <input
                                type="number"
                                value={newSplitAmount}
                                onChange={(e) => setNewSplitAmount(e.target.value)}
                                placeholder="Amount (₹)"
                                className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                              />
                              <button
                                onClick={handleAddPaymentSplit}
                                className="h-10 px-3 bg-secondary text-foreground text-xs font-bold rounded-lg border border-border"
                              >
                                Add Split
                              </button>
                            </div>

                            <div className="space-y-1 bg-muted/20 p-2 rounded-xl border border-border">
                              <div className="text-[10px] text-muted-foreground font-bold uppercase">
                                Recorded Splits:
                              </div>
                              {splitPayments.length === 1 && splitPayments[0].amount === 0 ? (
                                <p className="text-[11px] text-muted-foreground italic">
                                  Full single payment settlement (default).
                                </p>
                              ) : (
                                <div className="space-y-1">
                                  {splitPayments.map((p, idx) => (
                                    <div
                                      key={idx}
                                      className="flex justify-between items-center text-xs p-1.5 border-b border-border/40"
                                    >
                                      <span>
                                        {p.mode}: <strong>{formatINR(p.amount)}</strong>
                                      </span>
                                      <button
                                        onClick={() => handleRemovePaymentSplit(idx)}
                                        className="text-rose-500 font-bold"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  ))}
                                  <div className="text-xs pt-1 flex justify-between font-bold text-foreground">
                                    <span>Total splits recorded:</span>
                                    <span
                                      className={
                                        Math.abs(currentSplitTotal - grandTotal) < 0.1
                                          ? "text-emerald-600"
                                          : "text-rose-600"
                                      }
                                    >
                                      {formatINR(currentSplitTotal)} of {formatINR(grandTotal)}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Credit billing if outstanding */}
                          {paymentMode === "Credit" && (
                            <div className="p-4 rounded-2xl border border-border bg-card space-y-3 animate-fade-in">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground text-rose-700">
                                Udhaar Details (Pay Later)
                              </h4>
                              <div className="grid grid-cols-1 gap-2 text-xs">
                                <div className="flex flex-col space-y-1">
                                  <label className="text-[9px] font-bold text-muted-foreground uppercase">
                                    Due Date
                                  </label>
                                  <input
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    className="h-10 rounded-lg border border-input bg-background px-3 outline-none"
                                  />
                                </div>
                                <input
                                  type="text"
                                  value={creditRemarks}
                                  onChange={(e) => setCreditRemarks(e.target.value)}
                                  placeholder="Remarks (e.g. VIP client, payable next Monday)"
                                  className="h-10 rounded-lg border border-input bg-background px-3 outline-none"
                                />
                              </div>
                            </div>
                          )}

                          {/* Split Bill controls */}
                          <div className="p-4 rounded-xl bg-muted/20 border border-border space-y-2 text-xs">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                              Bill Splitting
                            </h4>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const num = prompt(
                                    "Divide bill equally between how many customers?",
                                  );
                                  if (!num || isNaN(parseInt(num))) return;
                                  const count = parseInt(num);
                                  const splitVal = grandTotal / count;
                                  toast.success(
                                    `Equal Split: ${count} x ${formatINR(splitVal)} each.`,
                                  );
                                }}
                                className="flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted"
                              >
                                Equal Split
                              </button>
                              <button
                                onClick={() => {
                                  toast.info(
                                    "Split by Item enabled. Assign split payments to checkout items.",
                                  );
                                }}
                                className="flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted"
                              >
                                Split by Item
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Live Bill Summary always visible footer */}
                    <div className="border-t border-border pt-4 mt-auto bg-muted/30 -mx-6 px-6 pb-2 space-y-3">
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs border-b border-border/60 pb-3">
                        <div className="text-muted-foreground">Subtotal:</div>
                        <div className="text-right font-bold text-foreground">
                          {formatINR(subtotal)}
                        </div>
                        <div className="text-muted-foreground">GST (5%):</div>
                        <div className="text-right font-bold text-foreground">
                          {formatINR(gstAmount)}
                        </div>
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

                      {/* Standard cash, upi, credit selectors */}
                      {detailsTab === "checkout" && (
                        <div className="flex gap-2">
                          {["Cash", "UPI", "Credit"].map((mode) => (
                            <button
                              key={mode}
                              onClick={() => setPaymentMode(mode)}
                              className={`flex-1 h-10 rounded-xl text-xs font-bold transition border ${
                                paymentMode === mode
                                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                  : "bg-background text-foreground border-border hover:bg-muted"
                              }`}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={handleCheckoutOrder}
                        disabled={activeOrderItems.length === 0}
                        className="w-full h-12 bg-emerald-600 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 shadow-md"
                      >
                        <CheckCircle2 className="h-5 w-5" /> Checkout & Settle Bill
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

      {/* QR Code Print Modal */}
      {qrModalTable && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl flex flex-col p-6 items-center space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-foreground">Table {qrModalTable.table_number}</h3>
              <p className="text-sm text-muted-foreground">Scan to order from Smart Menu</p>
            </div>
            
            <div className="p-4 bg-white rounded-2xl relative" id={`qr-code-${qrModalTable.id}`}>
              <QRCodeSVG
                value={`${typeof window !== "undefined" ? window.location.origin : ""}/menu/${shopSlug || shopId}?table=${qrModalTable.id}`}
                size={220}
                bgColor="#ffffff"
                fgColor="#000000"
                level="Q"
                includeMargin={false}
              />
            </div>

            <button
              onClick={() => {
                const svg = document.querySelector(`#qr-code-${qrModalTable.id} svg`) as any;
                if (svg) {
                  const svgData = new XMLSerializer().serializeToString(svg);
                  const canvas = document.createElement("canvas");
                  const ctx = canvas.getContext("2d");
                  const img = new Image();
                  img.onload = () => {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx?.drawImage(img, 0, 0);
                    const pngFile = canvas.toDataURL("image/png");
                    const downloadLink = document.createElement("a");
                    downloadLink.download = `Table_${qrModalTable.table_number}_QR.png`;
                    downloadLink.href = `${pngFile}`;
                    downloadLink.click();
                  };
                  img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
                }
              }}
              className="w-full h-11 bg-primary text-primary-foreground font-bold rounded-xl active:scale-[0.98]"
            >
              Download QR Code
            </button>
            <button
              onClick={() => setQrModalTable(null)}
              className="w-full h-11 border border-border bg-transparent text-foreground font-bold rounded-xl active:scale-[0.98]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
