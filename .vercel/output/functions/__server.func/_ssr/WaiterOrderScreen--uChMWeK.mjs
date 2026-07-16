import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as localizedName, r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { t as formatINR } from "./format-DGU1ZL_C.mjs";
import { E as Receipt, at as ClipboardCheck, i as Utensils, it as ClipboardList, n as X, st as CircleCheck, ut as ChefHat, v as Sparkles, vt as BellRing, w as Search } from "../_libs/lucide-react.mjs";
import { t as VoiceInput } from "./VoiceInput-rQ8RQ4Ka.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/WaiterOrderScreen--uChMWeK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function WaiterTables({ shopId, onSelectTable }) {
	const { t } = useI18n();
	const [tables, setTables] = (0, import_react.useState)([]);
	const [currentUserId, setCurrentUserId] = (0, import_react.useState)(null);
	const [activeFilter, setActiveFilter] = (0, import_react.useState)("all");
	(0, import_react.useEffect)(() => {
		supabase.auth.getUser().then(({ data }) => {
			setCurrentUserId(data.user?.id || null);
		});
		fetchTables();
		const channel = supabase.channel("waiter-tables-realtime").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "tables"
		}, () => fetchTables()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "table_orders"
		}, () => fetchTables()).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [shopId]);
	async function fetchTables() {
		const { data, error } = await supabase.from("tables").select(`
        *,
        table_orders(
          id, status, waiter_user_id, opened_at,
          waiter:profiles(full_name),
          table_order_items(id, status)
        )
      `).eq("shop_id", shopId).order("table_number", { ascending: true });
		if (error) console.error(error);
		else setTables(data || []);
	}
	const stats = (0, import_react.useMemo)(() => {
		let myTablesCount = 0;
		let activeOrdersCount = 0;
		let kitchenReadyCount = 0;
		let billRequestsCount = 0;
		tables.forEach((table) => {
			const openOrder = table.table_orders?.find((o) => o.status !== "completed");
			if (openOrder) {
				activeOrdersCount++;
				if (openOrder.waiter_user_id === currentUserId) myTablesCount++;
				if (openOrder.table_order_items?.some((i) => i.status === "ready")) kitchenReadyCount++;
			}
			if (table.status === "bill_requested") billRequestsCount++;
		});
		return {
			myTablesCount,
			activeOrdersCount,
			kitchenReadyCount,
			billRequestsCount
		};
	}, [tables, currentUserId]);
	const filteredTables = (0, import_react.useMemo)(() => {
		return tables.filter((table) => {
			const openOrder = table.table_orders?.find((o) => o.status !== "completed");
			if (activeFilter === "assigned") return openOrder && openOrder.waiter_user_id === currentUserId;
			if (activeFilter === "ready") return openOrder && openOrder.table_order_items?.some((i) => i.status === "ready");
			if (activeFilter === "bill_requests") return table.status === "bill_requested";
			return true;
		});
	}, [
		tables,
		activeFilter,
		currentUserId
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveFilter("assigned"),
						className: `p-4 rounded-2xl border text-left transition ${activeFilter === "assigned" ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-foreground hover:bg-muted/30"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] uppercase font-bold tracking-wider opacity-90",
								children: "My Assigned"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-4 w-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-black mt-2",
							children: stats.myTablesCount
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveFilter("all"),
						className: `p-4 rounded-2xl border text-left transition ${activeFilter === "all" ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-foreground hover:bg-muted/30"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] uppercase font-bold tracking-wider opacity-90",
								children: "Active Tables"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "h-4 w-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-black mt-2",
							children: stats.activeOrdersCount
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveFilter("ready"),
						className: `p-4 rounded-2xl border text-left transition ${activeFilter === "ready" ? "bg-primary text-primary-foreground border-primary animate-pulse" : "bg-card border-border text-foreground hover:bg-muted/30"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] uppercase font-bold tracking-wider opacity-90",
								children: "Kitchen Ready"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChefHat, { className: "h-4 w-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-black mt-2",
							children: stats.kitchenReadyCount
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveFilter("bill_requests"),
						className: `p-4 rounded-2xl border text-left transition ${activeFilter === "bill_requests" ? "bg-rose-600 text-white border-rose-600" : "bg-card border-border text-foreground hover:bg-muted/30"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] uppercase font-bold tracking-wider opacity-90",
								children: "Bill Requests"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, { className: "h-4 w-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-black mt-2",
							children: stats.billRequestsCount
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
					className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
					children: [
						"Showing",
						" ",
						activeFilter === "all" ? "All Tables" : activeFilter === "assigned" ? "My Tables" : activeFilter === "ready" ? "Kitchen Ready" : "Bill Requests",
						" ",
						"(",
						filteredTables.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setActiveFilter("all"),
					className: "text-xs text-primary font-bold hover:underline",
					children: "Reset Filters"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4",
				children: filteredTables.map((table) => {
					const status = table.status || "available";
					const openOrder = table.table_orders?.find((o) => o.status !== "completed");
					const isAssignedToMe = openOrder && openOrder.waiter_user_id === currentUserId;
					const itemsCount = openOrder?.table_order_items?.length || 0;
					const statusStyles = {
						available: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/20",
						occupied: "bg-blue-500/10 border-blue-500/30 text-blue-700 hover:bg-blue-500/20",
						ordering: "bg-sky-500/10 border-sky-500/30 text-sky-700 hover:bg-sky-500/20",
						preparing: "bg-amber-500/10 border-amber-500/30 text-amber-700 hover:bg-amber-500/20",
						ready_to_serve: "bg-violet-500/10 border-violet-500/30 text-violet-700 hover:bg-violet-500/20",
						ready: "bg-violet-500/10 border-violet-500/30 text-violet-700 hover:bg-violet-500/20",
						eating: "bg-indigo-500/10 border-indigo-500/30 text-indigo-700 hover:bg-indigo-500/20",
						bill_requested: "bg-rose-500/10 border-rose-500/30 text-rose-700 animate-pulse border-rose-500",
						cleaning: "bg-zinc-500/10 border-zinc-500/30 text-zinc-700 hover:bg-zinc-500/20"
					};
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => onSelectTable(table),
						className: `flex flex-col items-center justify-between p-5 rounded-2xl border-2 ${statusStyles[status] || statusStyles.available} text-center shadow-sm relative h-36 active:scale-98 transition`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-2 right-2 text-[9px] font-bold uppercase opacity-75",
								children: table.section || "Indoor"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-3xl",
								children: "🪑"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-extrabold text-sm text-foreground",
								children: ["Table ", table.table_number]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] opacity-85",
								children: ["Cap: ", table.capacity || "Any"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex flex-wrap gap-1 items-center justify-center",
								children: [
									isAssignedToMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded font-black uppercase",
										children: "Mine"
									}),
									openOrder?.waiter && !isAssignedToMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] bg-foreground/5 px-2 py-0.5 rounded font-bold",
										children: openOrder.waiter.full_name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] uppercase font-black bg-foreground/10 px-1.5 py-0.5 rounded",
										children: status
									}),
									itemsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[9px] bg-indigo-500 text-white px-1.5 py-0.5 rounded font-bold",
										children: [itemsCount, " items"]
									})
								]
							})
						]
					}, table.id);
				})
			})
		]
	});
}
function WaiterOrderScreen({ shopId, table, onBack }) {
	const { t, lang } = useI18n();
	const [menuItems, setMenuItems] = (0, import_react.useState)([]);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("All");
	const [vegFilter, setVegFilter] = (0, import_react.useState)("all");
	const [order, setOrder] = (0, import_react.useState)(null);
	const [orderItems, setOrderItems] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [activePanelTab, setActivePanelTab] = (0, import_react.useState)("cart");
	const [customerMode, setCustomerMode] = (0, import_react.useState)("walk-in");
	const [searchCustomerQuery, setSearchCustomerQuery] = (0, import_react.useState)("");
	const [matchedCustomer, setMatchedCustomer] = (0, import_react.useState)(null);
	const [newCustomerName, setNewCustomerName] = (0, import_react.useState)("");
	const [newCustomerPhone, setNewCustomerPhone] = (0, import_react.useState)("");
	const [guestsCount, setGuestsCount] = (0, import_react.useState)(2);
	const [specialNotes, setSpecialNotes] = (0, import_react.useState)("");
	const [selectedItemForInstruction, setSelectedItemForInstruction] = (0, import_react.useState)(null);
	const [itemQuantity, setItemQuantity] = (0, import_react.useState)(1);
	const [specialInstruction, setSpecialInstruction] = (0, import_react.useState)("None");
	const [customInstruction, setCustomInstruction] = (0, import_react.useState)("");
	const [paymentMode, setPaymentMode] = (0, import_react.useState)("Cash");
	const [splitPayments, setSplitPayments] = (0, import_react.useState)([]);
	const [newSplitMode, setNewSplitMode] = (0, import_react.useState)("Cash");
	const [newSplitAmount, setNewSplitAmount] = (0, import_react.useState)("");
	const [discountType, setDiscountType] = (0, import_react.useState)("none");
	const [discountValue, setDiscountValue] = (0, import_react.useState)("");
	const [dueDate, setDueDate] = (0, import_react.useState)("");
	const [creditRemarks, setCreditRemarks] = (0, import_react.useState)("");
	const [activeRequests, setActiveRequests] = (0, import_react.useState)([]);
	const [tablesList, setTablesList] = (0, import_react.useState)([]);
	const [moveDestTableId, setMoveDestTableId] = (0, import_react.useState)("");
	const [mergeDestTableId, setMergeDestTableId] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		fetchMenuItems();
		fetchActiveOrder();
		fetchTablesList();
		fetchActiveRequests();
		const orderItemsSubscription = supabase.channel(`table-orders-${table.id}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "table_order_items"
		}, () => {
			fetchActiveOrder();
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "notifications_log"
		}, () => {
			fetchActiveRequests();
		}).subscribe();
		return () => {
			supabase.removeChannel(orderItemsSubscription);
		};
	}, [shopId, table.id]);
	async function fetchMenuItems() {
		const { data } = await supabase.from("menu_items").select("*").eq("shop_id", shopId).eq("is_active", true).eq("is_available", true);
		setMenuItems(data || []);
	}
	async function fetchTablesList() {
		const { data } = await supabase.from("tables").select("*").eq("shop_id", shopId);
		setTablesList(data || []);
	}
	async function fetchActiveRequests() {
		const { data } = await supabase.from("notifications_log").select("*").eq("shop_id", shopId).eq("read", false);
		const matched = (data || []).filter((n) => n.type?.toLowerCase().includes(`table ${table.table_number}`));
		setActiveRequests(matched);
	}
	async function fetchActiveOrder() {
		const { data: openOrders } = await supabase.from("table_orders").select("*").eq("table_id", table.id).neq("status", "completed");
		const activeOrd = openOrders?.[0] || null;
		setOrder(activeOrd);
		if (activeOrd) {
			const cached = localStorage.getItem(`dukaansathi.table_cust.${activeOrd.id}`);
			const dataLocal = cached ? JSON.parse(cached) : null;
			setNewCustomerName(activeOrd.customer_name || dataLocal?.customerName || "");
			setNewCustomerPhone(activeOrd.customer_phone || dataLocal?.customerPhone || "");
			setGuestsCount(activeOrd.guests_count || dataLocal?.guestsCount || 2);
			setSpecialNotes(activeOrd.special_notes || dataLocal?.specialNotes || "");
			const { data: itemsData } = await supabase.from("table_order_items").select(`
          *,
          menu_item:menu_items(item_name_en, item_name_hi, item_name_mr, price, category, image_url, is_veg)
        `).eq("table_order_id", activeOrd.id).order("added_at", { ascending: true });
			setOrderItems(itemsData || []);
		} else {
			setOrderItems([]);
			setNewCustomerName("");
			setNewCustomerPhone("");
			setGuestsCount(2);
			setSpecialNotes("");
		}
	}
	const categories = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		menuItems.forEach((it) => {
			if (it.category) set.add(it.category.trim());
		});
		return ["All", ...Array.from(set)];
	}, [menuItems]);
	const filteredItems = (0, import_react.useMemo)(() => {
		return menuItems.filter((it) => {
			const matchesSearch = localizedName(lang, {
				en: it.item_name_en,
				hi: it.item_name_hi,
				mr: it.item_name_mr
			}).toLowerCase().includes(searchQuery.toLowerCase());
			const matchesCat = selectedCategory === "All" || it.category?.trim() === selectedCategory;
			const matchesVeg = vegFilter === "all" || (vegFilter === "veg" ? it.is_veg : !it.is_veg);
			return matchesSearch && matchesCat && matchesVeg;
		});
	}, [
		menuItems,
		searchQuery,
		selectedCategory,
		vegFilter,
		lang
	]);
	async function handleOpenOrder() {
		setBusy(true);
		const { data: user } = await supabase.auth.getUser();
		const { data: newOrd, error } = await supabase.from("table_orders").insert({
			table_id: table.id,
			shop_id: shopId,
			waiter_user_id: user.user?.id || null,
			status: "open",
			customer_name: customerMode === "existing" && matchedCustomer ? matchedCustomer.full_name : newCustomerName || null,
			customer_phone: customerMode === "existing" && matchedCustomer ? matchedCustomer.phone : newCustomerPhone || null,
			guests_count: guestsCount,
			special_notes: specialNotes
		}).select().single();
		if (error) {
			toast.error(error.message);
			setBusy(false);
			return null;
		}
		await supabase.from("tables").update({ status: "occupied" }).eq("id", table.id);
		localStorage.setItem(`dukaansathi.table_cust.${newOrd.id}`, JSON.stringify({
			customerName: newCustomerName,
			customerPhone: newCustomerPhone,
			guestsCount,
			specialNotes
		}));
		setOrder(newOrd);
		setBusy(false);
		toast.success("Table order opened!");
		return newOrd;
	}
	async function handleSelectFoodForModifier(foodItem) {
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
		const note = specialInstruction === "Other" && customInstruction ? customInstruction : specialInstruction !== "None" ? specialInstruction : null;
		const { error } = await supabase.from("table_order_items").insert({
			table_order_id: currentOrder.id,
			menu_item_id: selectedItemForInstruction.id,
			quantity: itemQuantity,
			status: "pending",
			special_note: note,
			added_by_user_id: user.user?.id || null
		});
		if (error) toast.error(error.message);
		else {
			await supabase.from("tables").update({ status: "ordering" }).eq("id", table.id);
			toast.success("Item Added Successfully!");
			setSelectedItemForInstruction(null);
			fetchActiveOrder();
		}
	}
	async function handleSearchCustomer() {
		if (!searchCustomerQuery) return;
		const { data, error } = await supabase.from("profiles").select("*").or(`phone.ilike.%${searchCustomerQuery}%,full_name.ilike.%${searchCustomerQuery}%`).limit(1);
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
	async function handleUpdateQuantity(lineId, nextQty) {
		if (nextQty <= 0) {
			if (confirm("Remove this item?")) await supabase.from("table_order_items").delete().eq("id", lineId);
			fetchActiveOrder();
			return;
		}
		await supabase.from("table_order_items").update({ quantity: nextQty }).eq("id", lineId);
		fetchActiveOrder();
	}
	async function handleUpdateItemStatus(lineId, nextStatus) {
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
		const { error } = await supabase.from("table_order_items").update({ status: "preparing" }).in("id", pendingIds);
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
			const { error } = await supabase.from("table_orders").update({
				customer_name: newCustomerName,
				customer_phone: newCustomerPhone,
				guests_count: guestsCount,
				special_notes: specialNotes
			}).eq("id", order.id);
			if (error) throw error;
			toast.success("Customer details updated!");
			fetchActiveOrder();
		} catch (err) {
			localStorage.setItem(`dukaansathi.table_cust.${order.id}`, JSON.stringify({
				customerName: newCustomerName,
				customerPhone: newCustomerPhone,
				guestsCount,
				specialNotes
			}));
			toast.success("Saved details locally!");
		}
	}
	async function handleDismissRequest(requestId) {
		await supabase.from("notifications_log").update({ read: true }).eq("id", requestId);
		toast.success("Request completed.");
		fetchActiveRequests();
	}
	async function handleMoveTable() {
		if (!order || !moveDestTableId) return;
		await supabase.from("table_orders").update({ table_id: moveDestTableId }).eq("id", order.id);
		await supabase.from("tables").update({ status: "occupied" }).eq("id", moveDestTableId);
		await supabase.from("tables").update({ status: "available" }).eq("id", table.id);
		toast.success("Order moved successfully!");
		onBack();
	}
	async function handleMergeTables() {
		if (!order || !mergeDestTableId) return;
		const destOrder = tablesList.find((t) => t.id === mergeDestTableId)?.table_orders?.find((o) => o.status !== "completed");
		if (!destOrder) {
			toast.error("Destination table has no active order to merge into.");
			return;
		}
		await supabase.from("table_order_items").update({ table_order_id: destOrder.id }).eq("table_order_id", order.id);
		await supabase.from("table_orders").delete().eq("id", order.id);
		await supabase.from("tables").update({ status: "available" }).eq("id", table.id);
		toast.success("Orders merged successfully!");
		onBack();
	}
	async function handleCancelOrder() {
		if (!order) return;
		if (!confirm("Are you sure you want to cancel the entire order ticket? All mapped items will be deleted.")) return;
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
	async function handleCheckoutOrder() {
		if (!order || orderItems.length === 0) return;
		const subtotal = orderItems.reduce((sum, item) => {
			return sum + (item.menu_item?.price || 0) * item.quantity;
		}, 0);
		const gstAmount = subtotal * .05;
		const serviceCharge = subtotal * .05;
		let discountAmount = 0;
		if (discountType === "percent" && discountValue) discountAmount = subtotal * (parseFloat(discountValue) / 100);
		else if (discountType === "fixed" && discountValue) discountAmount = parseFloat(discountValue);
		const grandTotal = Math.max(0, subtotal + gstAmount + serviceCharge - discountAmount);
		setBusy(true);
		const { data: finalOrder, error: finalOrderErr } = await supabase.from("orders").insert({
			shop_id: shopId,
			table_order_id: order.id,
			total_amount: grandTotal,
			payment_mode: paymentMode,
			order_number: Math.floor(1e3 + Math.random() * 9e3)
		}).select().single();
		if (finalOrderErr) {
			toast.error(finalOrderErr.message);
			setBusy(false);
			return;
		}
		const oItems = orderItems.map((item) => ({
			order_id: finalOrder.id,
			menu_item_id: item.menu_item_id,
			quantity: item.quantity,
			price_at_order: item.menu_item?.price || 0
		}));
		await supabase.from("order_items").insert(oItems);
		await supabase.from("table_orders").update({
			status: "completed",
			closed_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", order.id);
		for (const item of orderItems) {
			const { data: recipes } = await supabase.from("recipe_ingredients").select("ingredient_id, quantity_used, ingredients(current_stock)").eq("menu_item_id", item.menu_item_id);
			if (recipes) for (const recipe of recipes) {
				const currentStock = Number(recipe.ingredients?.current_stock || 0);
				const usedQty = Number(recipe.quantity_used) * item.quantity;
				const newStock = Math.max(0, currentStock - usedQty);
				await supabase.from("ingredients").update({ current_stock: newStock }).eq("id", recipe.ingredient_id);
			}
		}
		const custName = newCustomerName || order?.customer_name;
		const custPhone = newCustomerPhone || order?.customer_phone;
		if (custPhone) {
			let normalizedPhone = custPhone.trim();
			if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;
			const { data: existingCust } = await supabase.from("customers").select("id, loyalty_points").eq("shop_id", shopId).eq("phone", normalizedPhone).maybeSingle();
			const earnedPoints = Math.floor(grandTotal / 100);
			if (existingCust) await supabase.from("customers").update({ loyalty_points: (existingCust.loyalty_points || 0) + earnedPoints }).eq("id", existingCust.id);
			else await supabase.from("customers").insert({
				shop_id: shopId,
				full_name: custName || "Walk-In Customer",
				phone: normalizedPhone,
				loyalty_points: earnedPoints
			});
		}
		await supabase.from("tables").update({ status: "available" }).eq("id", table.id);
		setBusy(false);
		toast.success("Checkout & Settle completed successfully! Table is now available.");
		onBack();
	}
	function handleVoiceInput(transcript) {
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
			[
				it.item_name_en?.toLowerCase() || "",
				it.item_name_hi?.toLowerCase() || "",
				it.item_name_mr?.toLowerCase() || ""
			].forEach((n) => {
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
		} else toast.error("Voice input didn't match menu items. Try again.");
	}
	const subtotal = orderItems.reduce((sum, item) => {
		return sum + (item.menu_item?.price || 0) * item.quantity;
	}, 0);
	const gstAmount = subtotal * .05;
	const serviceCharge = subtotal * .05;
	let discountAmount = 0;
	if (discountType === "percent" && discountValue) discountAmount = subtotal * (parseFloat(discountValue) / 100);
	else if (discountType === "fixed" && discountValue) discountAmount = parseFloat(discountValue);
	const grandTotal = Math.max(0, subtotal + gstAmount + serviceCharge - discountAmount);
	const timelineEvents = (0, import_react.useMemo)(() => {
		if (!order) return [];
		const events = [];
		const openTime = new Date(order.opened_at);
		events.push({
			time: openTime.toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			}),
			text: "Table Opened by Waiter",
			icon: "🍽️"
		});
		orderItems.forEach((it) => {
			const addedTime = new Date(it.added_at || order.opened_at);
			const name = localizedName(lang, {
				en: it.menu_item?.item_name_en,
				hi: it.menu_item?.item_name_hi,
				mr: it.menu_item?.item_name_mr
			});
			events.push({
				time: addedTime.toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}),
				text: `${name} x${it.quantity} added (${it.status})`,
				icon: it.status === "ready" ? "🟣" : it.status === "preparing" ? "🔵" : "🟡"
			});
		});
		if (table.status === "bill_requested") events.push({
			time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			}),
			text: "Bill Settle Requested",
			icon: "🔴"
		});
		return events.sort((a, b) => a.time.localeCompare(b.time));
	}, [
		order,
		orderItems,
		table,
		lang
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col h-[calc(100vh-140px)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onBack,
					className: "text-xs font-bold text-primary bg-secondary px-3 py-1.5 rounded-lg active:scale-95",
					children: "← Back"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-extrabold text-foreground text-sm",
						children: ["Table ", table.table_number]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] bg-foreground/10 px-2 py-0.5 rounded font-black uppercase text-muted-foreground",
						children: table.section || "Indoor"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 flex flex-col space-y-3 min-h-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Search food by name / item...",
									className: "h-9 w-full bg-transparent text-xs text-foreground outline-none"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceInput, { onTranscript: handleVoiceInput })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 border-b border-border/55 pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1 bg-muted p-0.5 rounded-lg text-[10px] font-bold",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setVegFilter("all"),
										className: `px-2.5 py-1 rounded transition ${vegFilter === "all" ? "bg-card text-foreground" : "text-muted-foreground"}`,
										children: "All"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setVegFilter("veg"),
										className: `px-2.5 py-1 rounded transition ${vegFilter === "veg" ? "bg-emerald-600 text-white" : "text-muted-foreground"}`,
										children: "🟢 Veg"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setVegFilter("non-veg"),
										className: `px-2.5 py-1 rounded transition ${vegFilter === "non-veg" ? "bg-rose-600 text-white" : "text-muted-foreground"}`,
										children: "🔴 Non-Veg"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1 overflow-x-auto scrollbar-none max-w-[60%]",
								children: categories.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSelectedCategory(cat),
									className: `rounded-lg px-3 py-1 text-[10px] font-bold whitespace-nowrap transition ${selectedCategory === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
									children: cat
								}, cat))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-0.5",
							children: filteredItems.map((item) => {
								const matchesVeg = item.is_veg;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => handleSelectFoodForModifier(item),
									className: "flex flex-col justify-between rounded-xl border border-border bg-card p-3 text-left active:scale-98 hover:shadow transition relative group overflow-hidden",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute top-2 right-2 text-[9px]",
											children: matchesVeg ? "🟢 Veg" : "🔴 Non-Veg"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-3xl mb-2",
											children: "🍛"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-bold text-xs text-foreground truncate group-hover:text-primary transition",
												children: localizedName(lang, item)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between items-center mt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-primary font-extrabold",
													children: formatINR(item.price)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-muted-foreground",
													children: "Prep: ~10m"
												})]
											})]
										})
									]
								}, item.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-border bg-card flex flex-col overflow-hidden shadow-lg h-full",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-4 gap-0.5 bg-muted p-1 text-[10px] font-black uppercase text-center border-b border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setActivePanelTab("cart"),
									className: `py-2 rounded transition-all ${activePanelTab === "cart" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`,
									children: [
										"Cart (",
										orderItems.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setActivePanelTab("customer"),
									className: `py-2 rounded transition-all ${activePanelTab === "customer" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`,
									children: "Cust"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setActivePanelTab("ops"),
									className: `py-2 rounded transition-all ${activePanelTab === "ops" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`,
									children: "Ops"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setActivePanelTab("timeline"),
									className: `py-2 rounded transition-all ${activePanelTab === "timeline" ? "bg-card text-foreground font-extrabold" : "text-muted-foreground"}`,
									children: [
										"Logs (",
										activeRequests.length,
										")"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto p-4 space-y-4 min-h-0",
							children: [
								activePanelTab === "cart" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
										children: "Active Items Ticket"
									}), orderItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-center py-10 text-xs text-muted-foreground italic border border-dashed border-border rounded-xl",
										children: "Order is empty. Select items on the left to add."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "divide-y divide-border/50",
										children: orderItems.map((oi) => {
											oi.menu_item?.is_veg;
											const itPrice = oi.menu_item?.price || 0;
											const statusColor = oi.status === "ready" ? "bg-violet-100 text-violet-700" : oi.status === "preparing" ? "bg-blue-100 text-blue-700" : oi.status === "served" ? "bg-emerald-100 text-emerald-700" : oi.status === "cancelled" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700";
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "py-2.5 flex items-center justify-between text-xs gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "font-semibold text-foreground flex items-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate",
															children: localizedName(lang, oi.menu_item)
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `text-[8px] px-1 py-0.2 rounded font-black ${statusColor} uppercase`,
															children: oi.status
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-muted-foreground text-[10px] mt-0.5",
														children: [
															formatINR(itPrice),
															" x ",
															oi.quantity,
															" =",
															" ",
															formatINR(itPrice * oi.quantity),
															oi.special_note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-primary italic ml-1",
																children: [
																	"(",
																	oi.special_note,
																	")"
																]
															})
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => handleUpdateQuantity(oi.id, oi.quantity - 1),
															className: "h-5 w-5 bg-muted text-foreground font-black text-center flex items-center justify-center rounded",
															children: "-"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => handleUpdateQuantity(oi.id, oi.quantity + 1),
															className: "h-5 w-5 bg-muted text-foreground font-black text-center flex items-center justify-center rounded",
															children: "+"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: oi.status,
															onChange: (e) => handleUpdateItemStatus(oi.id, e.target.value),
															className: "h-5 text-[9px] border border-border bg-background rounded px-0.5",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "pending",
																	children: "Pending"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "preparing",
																	children: "Prep"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "ready",
																	children: "Ready"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "served",
																	children: "Served"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "cancelled",
																	children: "Cancel"
																})
															]
														})
													]
												})]
											}, oi.id);
										})
									})]
								}),
								activePanelTab === "customer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-1 bg-muted p-0.5 rounded-lg text-[9px] font-bold text-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => setCustomerMode("walk-in"),
													className: `py-1 rounded ${customerMode === "walk-in" ? "bg-card text-foreground" : "text-muted-foreground"}`,
													children: "Walk-in"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => setCustomerMode("existing"),
													className: `py-1 rounded ${customerMode === "existing" ? "bg-card text-foreground" : "text-muted-foreground"}`,
													children: "Search CRM"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => setCustomerMode("new"),
													className: `py-1 rounded ${customerMode === "new" ? "bg-card text-foreground" : "text-muted-foreground"}`,
													children: "New Profile"
												})
											]
										}),
										customerMode === "existing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: searchCustomerQuery,
												onChange: (e) => setSearchCustomerQuery(e.target.value),
												placeholder: "Enter Customer Name or Phone...",
												className: "h-9 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: handleSearchCustomer,
												className: "px-3 bg-secondary text-foreground text-xs font-bold rounded-lg border border-border",
												children: "Find"
											})]
										}),
										customerMode === "existing" && matchedCustomer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-xl bg-primary/5 border border-primary/20 space-y-1.5 text-xs text-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold flex items-center gap-1 text-primary",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }),
														" ",
														matchedCustomer.full_name || "Premium Member"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[10px] text-muted-foreground",
													children: ["Phone: ", matchedCustomer.phone || "N/A"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-2 gap-2 pt-1.5 text-[10px] uppercase font-bold text-muted-foreground",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Loyalty Points: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-foreground",
															children: "250 pts"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Credit Limit: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-rose-600",
															children: "₹0 due"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Visits: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-foreground",
															children: "12 visits"
														})] })
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-2 gap-2 text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														value: newCustomerName,
														onChange: (e) => setNewCustomerName(e.target.value),
														placeholder: "Customer Name",
														className: "h-9 rounded-lg border border-input bg-background px-3 outline-none"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "tel",
														value: newCustomerPhone,
														onChange: (e) => setNewCustomerPhone(e.target.value),
														placeholder: "Phone Number",
														className: "h-9 rounded-lg border border-input bg-background px-3 outline-none"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-2 gap-2 text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center border border-input bg-background rounded-lg px-2 h-9",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-muted-foreground mr-1.5 font-bold uppercase",
															children: "Guests"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "number",
															value: guestsCount,
															onChange: (e) => setGuestsCount(parseInt(e.target.value) || 2),
															className: "w-full text-xs bg-transparent outline-none font-bold",
															min: 1
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														value: specialNotes,
														onChange: (e) => setSpecialNotes(e.target.value),
														placeholder: "Allergies / Special notes...",
														className: "h-9 rounded-lg border border-input bg-background px-3 outline-none"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: handleSaveCustomerDetails,
													className: "w-full h-9 bg-primary text-primary-foreground text-xs font-bold rounded-lg",
													children: "Save Seating Profile"
												})
											]
										})
									]
								}),
								activePanelTab === "ops" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-muted/20 border border-border rounded-xl space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[9px] uppercase font-bold text-muted-foreground",
												children: "Move Entire Order"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: moveDestTableId,
													onChange: (e) => setMoveDestTableId(e.target.value),
													className: "flex-1 h-9 rounded-lg border border-input bg-background px-2 text-xs outline-none",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Destination Table..."
													}), tablesList.filter((t) => t.id !== table.id && t.status === "available").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
														value: t.id,
														children: ["Table ", t.table_number]
													}, t.id))]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: handleMoveTable,
													disabled: !moveDestTableId,
													className: "h-9 px-3 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50",
													children: "Move"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-muted/20 border border-border rounded-xl space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[9px] uppercase font-bold text-muted-foreground",
												children: "Merge current bill into Table"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: mergeDestTableId,
													onChange: (e) => setMergeDestTableId(e.target.value),
													className: "flex-1 h-9 rounded-lg border border-input bg-background px-2 text-xs outline-none",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Destination Table..."
													}), tablesList.filter((t) => t.id !== table.id && t.status !== "available").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
														value: t.id,
														children: ["Table ", t.table_number]
													}, t.id))]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: handleMergeTables,
													disabled: !mergeDestTableId,
													className: "h-9 px-3 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50",
													children: "Merge"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: handleCancelOrder,
												className: "flex-1 h-10 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 font-bold text-xs rounded-xl",
												children: "Cancel Ticket"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: handleReserveTable,
												className: "flex-1 h-10 bg-zinc-800 text-white font-bold text-xs rounded-xl",
												children: table.status === "reserved" ? "Release Reserved" : "Reserve Table"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-xl border border-border bg-card space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[9px] uppercase font-bold text-muted-foreground",
												children: "Discount (Requires Cashier/Owner Pin)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: discountType,
													onChange: (e) => {
														setDiscountType(e.target.value);
														setDiscountValue("");
													},
													className: "h-9 border border-border bg-background rounded text-xs px-2 outline-none",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "none",
															children: "No Discount"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "percent",
															children: "Percent (%)"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "fixed",
															children: "Flat (₹)"
														})
													]
												}), discountType !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													value: discountValue,
													onChange: (e) => setDiscountValue(e.target.value),
													placeholder: "Val",
													className: "h-9 border border-border bg-background rounded text-xs px-2 w-16 outline-none"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-xl border border-border bg-card space-y-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[9px] uppercase font-bold text-muted-foreground",
												children: "Bill Splitting"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => {
														const num = prompt("Divide bill equally between how many customers?");
														if (!num || isNaN(parseInt(num))) return;
														const count = parseInt(num);
														const val = grandTotal / count;
														toast.success(`Equal split: ${count} splits of ${formatINR(val)} each.`);
													},
													className: "flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted",
													children: "Equal Split"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => {
														toast.info("Split by item selected. Mark payments against lines.");
													},
													className: "flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted",
													children: "Split by Item"
												})]
											})]
										})
									]
								}),
								activePanelTab === "timeline" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
											children: "Active Table QR Requests"
										}), activeRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground py-4 text-center border border-dashed border-border bg-muted/5 rounded-xl",
											children: "No active table calls or assistant requests."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1.5",
											children: activeRequests.map((req) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between items-center p-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-rose-950",
													children: ["🔔 ", req.type]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => handleDismissRequest(req.id),
													className: "px-2 py-0.5 bg-rose-600 text-white rounded text-[9px] active:scale-95",
													children: "Complete"
												})]
											}, req.id))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
											children: "Order Milestone logs"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "relative border-l border-border pl-4 ml-2 space-y-4",
											children: timelineEvents.map((ev, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "absolute -left-6 bg-card border border-border rounded-full h-5 w-5 flex items-center justify-center text-[10px]",
														children: ev.icon
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[9px] font-bold text-muted-foreground",
														children: ev.time
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "font-semibold text-foreground mt-0.5",
														children: ev.text
													})
												]
											}, idx))
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 border-t border-border bg-muted/20 space-y-3 mt-auto",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-y-1.5 text-xs border-b border-border/50 pb-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-muted-foreground",
											children: "Subtotal:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-right font-bold text-foreground",
											children: formatINR(subtotal)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-muted-foreground",
											children: "GST (5%):"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-right font-bold text-foreground",
											children: formatINR(gstAmount)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-muted-foreground",
											children: "Service Charge (5%):"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-right font-bold text-foreground",
											children: formatINR(serviceCharge)
										}),
										discountAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-rose-600 font-semibold",
											children: "Discount:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right font-bold text-rose-600",
											children: ["-", formatINR(discountAmount)]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-black text-foreground pt-1 border-t border-border/30",
											children: "Grand Total:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-right text-sm font-black text-primary pt-1 border-t border-border/30",
											children: formatINR(grandTotal)
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-1 mb-2",
									children: [
										"Cash",
										"UPI",
										"Credit"
									].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setPaymentMode(mode),
										className: `h-9 rounded-lg text-xs font-bold transition border ${paymentMode === mode ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-background text-foreground border-border hover:bg-muted"}`,
										children: mode
									}, mode))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: handleSendToKitchen,
										disabled: busy || orderItems.length === 0,
										className: "flex-1 h-11 bg-primary text-primary-foreground font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-95 transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "h-4.5 w-4.5" }), " Send to Kitchen"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: handleRequestBill,
										disabled: busy || !order,
										className: "flex-1 h-11 bg-amber-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-4.5 w-4.5" }), " Settle/Request Bill"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleCheckoutOrder,
									disabled: busy || orderItems.length === 0,
									className: "w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5" }), " Quick Settle Checkout"]
								})
							]
						})
					]
				})]
			}),
			selectedItemForInstruction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-extrabold text-sm text-foreground",
								children: localizedName(lang, selectedItemForInstruction)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-primary font-bold",
								children: formatINR(selectedItemForInstruction.price)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedItemForInstruction(null),
								className: "p-1 hover:bg-muted rounded",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5 text-muted-foreground" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[10px] font-black text-muted-foreground uppercase",
								children: "Quantity"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setItemQuantity(Math.max(1, itemQuantity - 1)),
										className: "h-9 w-9 bg-muted hover:bg-muted/80 text-foreground font-bold rounded flex items-center justify-center",
										children: "-"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: itemQuantity,
										onChange: (e) => setItemQuantity(Math.max(1, parseInt(e.target.value) || 1)),
										className: "h-9 w-16 text-center border border-border rounded text-xs bg-background outline-none font-bold",
										min: 1
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setItemQuantity(itemQuantity + 1),
										className: "h-9 w-9 bg-muted hover:bg-muted/80 text-foreground font-bold rounded flex items-center justify-center",
										children: "+"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] font-black text-muted-foreground uppercase",
									children: "Special instructions modifier"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: specialInstruction,
									onChange: (e) => setSpecialInstruction(e.target.value),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "None",
											children: "None"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Less Sugar",
											children: "Less Sugar"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Extra Sugar",
											children: "Extra Sugar"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Less Oil",
											children: "Less Oil"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Extra Spicy",
											children: "Extra Spicy"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "No Onion",
											children: "No Onion"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "No Garlic",
											children: "No Garlic"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Extra Cheese",
											children: "Extra Cheese"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Other",
											children: "Other Write-in Instructions..."
										})
									]
								}),
								specialInstruction === "Other" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: customInstruction,
									onChange: (e) => setCustomInstruction(e.target.value),
									placeholder: "Enter custom cooking instructions...",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none mt-2"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handleConfirmAddFood,
							className: "w-full h-11 bg-primary text-primary-foreground font-black text-xs rounded-xl active:scale-95 transition",
							children: "Add To Order"
						})
					]
				})
			})
		]
	});
}
//#endregion
export { WaiterTables as n, WaiterOrderScreen as t };
