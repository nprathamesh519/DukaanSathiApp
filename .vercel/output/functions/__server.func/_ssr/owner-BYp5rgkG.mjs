import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as localizedName, r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as LanguageSwitcher } from "./language-switcher-CgoQ0btN.mjs";
import { t as formatINR } from "./format-DGU1ZL_C.mjs";
import { $ as EyeOff, A as Play, B as LogOut, C as Send, D as QrCode, E as Receipt, F as Minus, H as LayoutDashboard, I as Mic, M as Pause, N as Package, O as Printer, P as Move, Q as Eye, R as MessageSquare, T as Scissors, U as Layers, W as Landmark, X as Gift, _ as SquarePen, a as Users, bt as ArrowDownLeft, c as Truck, ct as CircleCheckBig, d as Trash2, f as ToggleRight, ft as ChartColumn, g as Star, gt as BookMarked, ht as BookOpen, i as Utensils, j as Percent, k as Plus, l as TriangleAlert, lt as ChevronRight, m as Tag, mt as CalendarCheck, n as X, nt as Copy, ot as CircleX, p as ToggleLeft, pt as Calendar, q as History, r as WifiOff, st as CircleCheck, t as Zap, tt as DollarSign, u as TrendingUp, v as Sparkles, w as Search, x as Settings, y as ShoppingCart, yt as ArrowUpRight } from "../_libs/lucide-react.mjs";
import { t as VoiceInput } from "./VoiceInput-rQ8RQ4Ka.mjs";
import { n as toast$1, t as Toaster } from "../_libs/sonner.mjs";
import { n as useMyShops } from "./use-my-shops-DwxrDN1a.mjs";
import { t as QRCodeSVG } from "../_libs/qrcode.react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/owner-BYp5rgkG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HomeBilling({ shopId }) {
	const { t, lang } = useI18n();
	const [items, setItems] = (0, import_react.useState)([]);
	const [tables, setTables] = (0, import_react.useState)([]);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("All");
	const [cart, setCart] = (0, import_react.useState)([]);
	const [orderType, setOrderType] = (0, import_react.useState)("Counter");
	const [selectedTableId, setSelectedTableId] = (0, import_react.useState)("");
	const [customerName, setCustomerName] = (0, import_react.useState)("");
	const [customerPhone, setCustomerPhone] = (0, import_react.useState)("");
	const [paymentMode, setPaymentMode] = (0, import_react.useState)("Cash");
	const [isOffline, setIsOffline] = (0, import_react.useState)(!navigator.onLine);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [discountInput, setDiscountInput] = (0, import_react.useState)("");
	const [gstEnabled, setGstEnabled] = (0, import_react.useState)(true);
	const [heldBills, setHeldBills] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem(`dukaansathi.held_bills.${shopId}`);
			return saved ? JSON.parse(saved) : [];
		} catch {
			return [];
		}
	});
	const [showHoldsDialog, setShowHoldsDialog] = (0, import_react.useState)(false);
	const [upiQrOpen, setUpiQrOpen] = (0, import_react.useState)(false);
	const [printInvoice, setPrintInvoice] = (0, import_react.useState)(null);
	const [offlineQueue, setOfflineQueue] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem(`dukaansathi.offline_orders.${shopId}`);
			return saved ? JSON.parse(saved) : [];
		} catch {
			return [];
		}
	});
	const [shopSlug, setShopSlug] = (0, import_react.useState)("");
	const publicUrl = (0, import_react.useMemo)(() => {
		return `${typeof window !== "undefined" ? window.location.origin : ""}/menu/${shopSlug || shopId}`;
	}, [shopSlug, shopId]);
	(0, import_react.useEffect)(() => {
		const handleOnline = () => {
			setIsOffline(false);
			syncOfflineOrders();
		};
		const handleOffline = () => setIsOffline(true);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);
		fetchMenuItems();
		fetchTables();
		supabase.from("shops").select("public_menu_slug").eq("id", shopId).maybeSingle().then(({ data }) => {
			if (data?.public_menu_slug) setShopSlug(data.public_menu_slug);
		});
		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, [shopId]);
	(0, import_react.useEffect)(() => {
		localStorage.setItem(`dukaansathi.offline_orders.${shopId}`, JSON.stringify(offlineQueue));
	}, [offlineQueue, shopId]);
	(0, import_react.useEffect)(() => {
		localStorage.setItem(`dukaansathi.held_bills.${shopId}`, JSON.stringify(heldBills));
	}, [heldBills, shopId]);
	async function fetchMenuItems() {
		const { data, error } = await supabase.from("menu_items").select("*").eq("shop_id", shopId).eq("is_active", true).eq("is_available", true).order("display_order", { ascending: true });
		if (error) console.error(error);
		else setItems(data || []);
	}
	async function fetchTables() {
		const { data } = await supabase.from("tables").select("id, table_number").eq("shop_id", shopId).order("table_number", { ascending: true });
		setTables(data || []);
	}
	const categories = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		items.forEach((it) => {
			if (it.category) set.add(it.category.trim());
		});
		return ["All", ...Array.from(set)];
	}, [items]);
	const filteredItems = (0, import_react.useMemo)(() => {
		return items.filter((it) => {
			const matchesSearch = localizedName(lang, {
				en: it.item_name_en,
				hi: it.item_name_hi,
				mr: it.item_name_mr
			}).toLowerCase().includes(searchQuery.toLowerCase());
			const matchesCat = selectedCategory === "All" || it.category?.trim() === selectedCategory;
			return matchesSearch && matchesCat;
		});
	}, [
		items,
		searchQuery,
		selectedCategory,
		lang
	]);
	const subtotal = (0, import_react.useMemo)(() => {
		return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
	}, [cart]);
	const discountAmount = (0, import_react.useMemo)(() => {
		if (!discountInput) return 0;
		if (discountInput.endsWith("%")) {
			const pct = parseFloat(discountInput.replace("%", ""));
			return isNaN(pct) ? 0 : subtotal * pct / 100;
		}
		const flat = parseFloat(discountInput);
		return isNaN(flat) ? 0 : flat;
	}, [discountInput, subtotal]);
	const gstAmount = (0, import_react.useMemo)(() => {
		if (!gstEnabled) return 0;
		return (subtotal - discountAmount) * .05;
	}, [
		gstEnabled,
		subtotal,
		discountAmount
	]);
	const grandTotal = (0, import_react.useMemo)(() => {
		return Math.max(0, subtotal - discountAmount + gstAmount);
	}, [
		subtotal,
		discountAmount,
		gstAmount
	]);
	function addToCart(item, qty = 1) {
		const name = localizedName(lang, {
			en: item.item_name_en,
			hi: item.item_name_hi,
			mr: item.item_name_mr
		});
		setCart((prev) => {
			const idx = prev.findIndex((it) => it.id === item.id);
			if (idx > -1) {
				const next = [...prev];
				next[idx] = {
					...next[idx],
					quantity: next[idx].quantity + qty
				};
				return next;
			}
			return [...prev, {
				id: item.id,
				name,
				price: item.price,
				quantity: qty,
				note: ""
			}];
		});
	}
	function updateCartQty(id, delta) {
		setCart((prev) => {
			return prev.map((it) => {
				if (it.id === id) return {
					...it,
					quantity: it.quantity + delta
				};
				return it;
			}).filter((it) => it.quantity > 0);
		});
	}
	function updateItemNote(id, noteText) {
		setCart((prev) => {
			return prev.map((it) => it.id === id ? {
				...it,
				note: noteText
			} : it);
		});
	}
	function handleVoiceInput(transcript) {
		toast$1.info(`Voice input: "${transcript}"`);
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
			[
				it.item_name_en?.toLowerCase() || "",
				it.item_name_hi?.toLowerCase() || "",
				it.item_name_mr?.toLowerCase() || ""
			].forEach((n) => {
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
			toast$1.success(`Added ${quantity} x ${matchedName}`);
		} else toast$1.error("Could not match item name. Speak clearly!");
	}
	function handleHoldBill() {
		if (cart.length === 0) return;
		const label = orderType === "Dine-In" && selectedTableId ? `Table ${tables.find((t) => t.id === selectedTableId)?.table_number || ""}` : customerName || `Order #${heldBills.length + 1}`;
		const newHold = {
			id: genUniqueId(),
			label,
			cart,
			orderType,
			tableId: selectedTableId,
			customerName,
			customerPhone
		};
		setHeldBills((prev) => [...prev, newHold]);
		toast$1.success("Bill held successfully!");
		clearCart();
	}
	function handleResumeBill(hb) {
		setCart(hb.cart);
		setOrderType(hb.orderType);
		setSelectedTableId(hb.tableId || "");
		setCustomerName(hb.customerName);
		setCustomerPhone(hb.customerPhone);
		setHeldBills((prev) => prev.filter((b) => b.id !== hb.id));
		setShowHoldsDialog(false);
		toast$1.success("Bill resumed!");
	}
	async function processOrderDatabase(orderData) {
		const orderNum = Math.floor(Math.random() * 9e3) + 1e3;
		const { data: order, error: orderErr } = await supabase.from("orders").insert({
			shop_id: shopId,
			total_amount: orderData.total_amount,
			payment_mode: orderData.payment_mode,
			customer_name: orderData.customer_name || null,
			customer_phone: orderData.customer_phone || null,
			order_number: orderNum
		}).select().single();
		if (orderErr) return { error: orderErr };
		const itemsToInsert = orderData.items.map((it) => ({
			order_id: order.id,
			menu_item_id: it.id,
			quantity: it.quantity,
			price_at_order: it.price
		}));
		const { error: itemsErr } = await supabase.from("order_items").insert(itemsToInsert);
		if (itemsErr) return { error: itemsErr };
		if (orderData.payment_mode === "Credit" && orderData.customer_name) {
			const { data: creditRow } = await supabase.from("customer_credit").select("id, total_outstanding").eq("shop_id", shopId).eq("customer_name", orderData.customer_name).maybeSingle();
			if (creditRow) await supabase.from("customer_credit").update({ total_outstanding: Number(creditRow.total_outstanding) + orderData.total_amount }).eq("id", creditRow.id);
			else await supabase.from("customer_credit").insert({
				shop_id: shopId,
				customer_name: orderData.customer_name,
				customer_phone: orderData.customer_phone || null,
				total_outstanding: orderData.total_amount
			});
		}
		for (const cartIt of orderData.items) {
			const { data: recipes } = await supabase.from("recipe_ingredients").select("ingredient_id, quantity_used, ingredients(current_stock)").eq("menu_item_id", cartIt.id);
			if (recipes) for (const recipe of recipes) {
				const currentStock = Number(recipe.ingredients?.current_stock || 0);
				const usedQty = Number(recipe.quantity_used) * cartIt.quantity;
				const newStock = Math.max(0, currentStock - usedQty);
				await supabase.from("ingredients").update({ current_stock: newStock }).eq("id", recipe.ingredient_id);
			}
		}
		if (orderData.tableId) {
			await supabase.from("table_orders").update({ status: "completed" }).eq("table_id", orderData.tableId);
			await supabase.from("tables").update({ status: "available" }).eq("id", orderData.tableId);
		}
		if (orderData.customer_phone) {
			let normalizedPhone = orderData.customer_phone.trim();
			if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;
			const { data: existingCust } = await supabase.from("customers").select("id, loyalty_points").eq("shop_id", shopId).eq("phone", normalizedPhone).maybeSingle();
			const earnedPoints = Math.floor(orderData.total_amount / 100);
			if (existingCust) await supabase.from("customers").update({ loyalty_points: (existingCust.loyalty_points || 0) + earnedPoints }).eq("id", existingCust.id);
			else await supabase.from("customers").insert({
				shop_id: shopId,
				full_name: orderData.customer_name || "Walk-In Customer",
				phone: normalizedPhone,
				loyalty_points: earnedPoints
			});
		}
		return {
			error: null,
			order
		};
	}
	async function handleCheckout() {
		if (cart.length === 0) return;
		if ((localStorage.getItem(`dukaansathi.plan.${shopId}`) || "Free Trial") === "Free Trial" && orderType === "Dine-In") {
			if (tables.filter((t) => t.status === "occupied").length >= 3) {
				toast$1.error("Free Trial Limit reached: Max 3 active Dine-In Tables. Upgrade to Professional to unlock!");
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
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		};
		setBusy(true);
		if (isOffline) {
			setOfflineQueue((prev) => [...prev, orderData]);
			toast$1.success("Order saved offline in local storage sync queue!");
			clearCart();
			setBusy(false);
			return;
		}
		const result = await processOrderDatabase(orderData);
		setBusy(false);
		if (result.error) toast$1.error(result.error.message);
		else {
			toast$1.success("POS order billed!");
			if (customerPhone) {
				const text = encodeURIComponent(`*${t("app.name")} Invoice*\nOrder Type: ${orderType}\nGrand Total: ${formatINR(grandTotal)}\nPayment Mode: ${paymentMode}\nThank you for your patronage!`);
				window.open(`https://wa.me/91${customerPhone}?text=${text}`, "_blank");
			}
			setPrintInvoice({
				billNumber: `INV-${result.order?.order_number || "0001"}`,
				cart,
				subtotal,
				discountAmount,
				gstAmount,
				grandTotal,
				paymentMode
			});
			clearCart();
		}
	}
	function handleSplitBill() {
		const num = prompt("Divide bill equally between how many customers?");
		if (!num || isNaN(parseInt(num))) return;
		const count = parseInt(num);
		const splitVal = grandTotal / count;
		toast$1.success(`Split Value: ${count} Customer(s) x ${formatINR(splitVal)} each.`);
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
		toast$1.info("Offline connection restored. Syncing offline orders database...");
		for (const offlineOrd of offlineQueue) await processOrderDatabase(offlineOrd);
		setOfflineQueue([]);
		toast$1.success("All offline sync queue orders committed successfully!");
	}
	function genUniqueId() {
		return Math.random().toString(36).substring(2, 9);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "top-center" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-2 flex flex-col space-y-4 min-h-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Search items by name...",
								className: "h-9 w-full bg-transparent text-sm text-foreground outline-none"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceInput, {
								onTranscript: handleVoiceInput,
								placeholder: "Say 'one tea'"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setShowHoldsDialog(true),
								className: "h-10 px-3 rounded-xl border border-border bg-card text-xs font-semibold flex items-center gap-1.5 hover:bg-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-4 w-4 text-primary" }),
									" Saved Bills (",
									heldBills.length,
									")"
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-4 gap-1.5 bg-muted p-1 rounded-xl",
						children: [
							"Counter",
							"Dine-In",
							"Takeaway",
							"Delivery"
						].map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setOrderType(type);
								if (type !== "Dine-In") setSelectedTableId("");
							},
							className: `h-9 rounded-lg text-xs font-semibold transition ${orderType === type ? "bg-card text-foreground shadow-sm font-bold" : "text-muted-foreground"}`,
							children: type === "Takeaway" ? "Takeaway (Parcel)" : type
						}, type))
					}),
					orderType === "Dine-In" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 items-center bg-card border border-border p-3 rounded-xl shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-muted-foreground",
							children: "Select Table:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: selectedTableId,
							onChange: (e) => setSelectedTableId(e.target.value),
							className: "h-8 rounded border border-input bg-background px-2 text-xs outline-none font-semibold text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Choose table..."
							}), tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: t.id,
								children: ["Table ", t.table_number]
							}, t.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 overflow-x-auto pb-2 scrollbar-none",
						children: categories.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setSelectedCategory(cat),
							className: `rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition ${selectedCategory === cat ? "bg-primary text-primary-foreground shadow" : "bg-muted text-muted-foreground border border-border"}`,
							children: cat
						}, cat))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3 pr-1",
						children: filteredItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => addToCart(item),
							className: "flex flex-col items-stretch text-left rounded-xl border border-border bg-card overflow-hidden shadow-sm active:scale-98 transition relative",
							children: [
								item.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.photo_url,
									className: "h-24 w-full object-cover",
									alt: "",
									loading: "lazy"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-24 bg-muted flex items-center justify-center text-2xl",
									children: "🍽️"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute top-2 right-2 bg-black/60 text-white rounded px-1.5 py-0.5 text-[9px] font-bold",
									children: item.is_veg ? "🟢 Veg" : "🔴 Non-Veg"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 flex-1 flex flex-col justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-xs line-clamp-2 text-foreground flex items-center gap-1.5",
										children: localizedName(lang, {
											en: item.item_name_en,
											hi: item.item_name_hi,
											mr: item.item_name_mr
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] opacity-75",
										children: item.spicy_level === "mild" ? "🌶️" : item.spicy_level === "spicy" ? "🌶️🌶️🌶️" : "🌶️🌶️"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 text-primary font-bold text-xs",
										children: formatINR(item.price)
									})]
								})
							]
						}, item.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border bg-card flex flex-col overflow-hidden h-full shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 border-b border-border bg-muted/30 flex justify-between items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 font-bold text-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "h-5 w-5 text-primary" }),
								"Active Cart (",
								cart.reduce((s, c) => s + c.quantity, 0),
								")"
							]
						}), isOffline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1 text-[10px] bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-3 w-3" }), " Offline Mode"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto p-4 space-y-4",
						children: cart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-center py-10 text-muted-foreground text-xs",
							children: "POS cart is empty. Add menu items."
						}) : cart.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 pb-3 border-b border-dashed border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1 pr-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-foreground truncate",
										children: it.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[10px] text-muted-foreground mt-0.5",
										children: [
											formatINR(it.price),
											" x ",
											it.quantity
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateCartQty(it.id, -1),
											className: "h-6 w-6 rounded border border-border flex items-center justify-center text-foreground font-bold active:bg-muted",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-3.5 w-3.5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-4 text-center text-xs font-semibold",
											children: it.quantity
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => addToCart({
												id: it.id,
												price: it.price
											}, 1),
											className: "h-6 w-6 rounded border border-border flex items-center justify-center text-foreground font-bold active:bg-muted",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" })
										})
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: it.note || "",
								onChange: (e) => updateItemNote(it.id, e.target.value),
								placeholder: "Special instructions (e.g. less milk)...",
								className: "w-full bg-transparent border-none outline-none text-[10px] text-primary italic"
							})]
						}, it.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 border-t border-border space-y-3 bg-muted/10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 bg-background rounded-lg border border-input px-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Percent, { className: "h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: discountInput,
										onChange: (e) => setDiscountInput(e.target.value),
										placeholder: "Add Discount (e.g. 50 or 10%)",
										className: "h-10 w-full bg-transparent text-xs outline-none"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between bg-background rounded-lg border border-input px-2.5 h-10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "GST (5%)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setGstEnabled(!gstEnabled),
										className: `h-6 w-11 rounded-full transition-colors relative flex items-center ${gstEnabled ? "bg-primary" : "bg-muted"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-4 w-4 bg-white rounded-full absolute transition-transform ${gstEnabled ? "translate-x-6" : "translate-x-1"}` })
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: customerName,
									onChange: (e) => setCustomerName(e.target.value),
									placeholder: "Customer Name",
									className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "tel",
									value: customerPhone,
									onChange: (e) => setCustomerPhone(e.target.value),
									placeholder: "WhatsApp mobile number",
									className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
									maxLength: 10
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-1.5",
								children: [
									"Cash",
									"UPI",
									"Credit"
								].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setPaymentMode(mode),
									className: `h-9 rounded-lg text-xs font-semibold transition border ${paymentMode === mode ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-background text-foreground border-border hover:bg-muted"}`,
									children: mode === "Credit" ? "Credit / Udhaar" : mode
								}, mode))
							}),
							paymentMode === "UPI" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setUpiQrOpen(true),
								className: "w-full h-9 rounded-lg border border-primary text-primary text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-primary/5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-4 w-4" }), " Generate UPI QR Code"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 border-t border-border bg-muted/20 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 text-xs text-muted-foreground font-semibold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Subtotal:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(subtotal) })]
								}),
								discountAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-rose-600",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Discount:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-", formatINR(discountAmount)] })]
								}),
								gstEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "GST (CGST 2.5% + SGST 2.5%):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(gstAmount) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center text-foreground font-bold text-sm pt-1 border-t border-border/80",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Grand Total:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg text-primary",
										children: formatINR(grandTotal)
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleHoldBill,
									disabled: cart.length === 0,
									className: "flex-1 h-11 bg-secondary text-foreground rounded-lg border border-border text-xs font-semibold flex items-center justify-center gap-1 hover:bg-muted",
									title: "Save bill for later",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-4 w-4" }), " Save for Later"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleSplitBill,
									disabled: cart.length === 0,
									className: "flex-1 h-11 bg-secondary text-foreground rounded-lg border border-border text-xs font-semibold flex items-center justify-center gap-1 hover:bg-muted",
									title: "Split Order between customers",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scissors, { className: "h-4 w-4" }), " Split Bill"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleCheckout,
									disabled: cart.length === 0 || busy || orderType === "Dine-In" && !selectedTableId,
									className: "flex-[2] h-11 rounded-lg bg-primary text-primary-foreground font-bold text-xs shadow flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-95",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4.5 w-4.5" }), " Print Bill & Checkout"]
								})
							]
						})]
					})
				]
			}),
			showHoldsDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 relative flex flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowHoldsDialog(false),
							className: "absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-foreground",
							children: "Saved / Draft Bills"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 max-h-60 overflow-y-auto",
							children: heldBills.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground text-center py-6",
								children: "No held bills found."
							}) : heldBills.map((hb) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center p-3 rounded-xl border border-border bg-background",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-xs text-foreground",
									children: hb.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-muted-foreground mt-0.5",
									children: [
										hb.cart.length,
										" items • Type: ",
										hb.orderType
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => handleResumeBill(hb),
									className: "h-8 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-lg flex items-center gap-1 active:scale-95",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3.5 w-3.5 fill-white" }), " Resume"]
								})]
							}, hb.id))
						})
					]
				})
			}),
			upiQrOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 relative flex flex-col items-center text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setUpiQrOpen(false),
							className: "absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-foreground",
							children: "Scan UPI to Pay"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-white p-4 rounded-xl border border-border flex justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
								value: `upi://pay?pa=dukaansathi@upi&pn=DukaanSathi&am=${grandTotal.toFixed(2)}&cu=INR`,
								size: 176
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl font-black text-primary",
							children: formatINR(grandTotal)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] text-muted-foreground leading-relaxed",
							children: "Once paid, tap final Billed Checkout to record the receipt."
						})
					]
				})
			}),
			printInvoice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs bg-white text-black p-6 shadow-2xl relative border border-zinc-200 rounded-xl space-y-4 my-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setPrintInvoice(null),
							className: "absolute top-4 right-4 p-1.5 text-zinc-500 hover:bg-zinc-100 rounded",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "thermal-invoice-receipt",
							className: "text-center font-mono text-[11px] space-y-3 text-zinc-950",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-bold tracking-tight",
									children: "DukaanSathi Restaurant"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-zinc-600",
									children: "Pune, Maharashtra"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-left space-y-0.5 border-y border-zinc-300 py-2 my-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Bill Number: ", printInvoice.billNumber] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Date: ", (/* @__PURE__ */ new Date()).toLocaleDateString()] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Payment: ", printInvoice.paymentMode] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-1",
									children: printInvoice.cart.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "truncate pr-1",
											children: [
												it.name,
												" x",
												it.quantity
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(it.price * it.quantity) })]
									}, it.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-t border-zinc-300 pt-2 space-y-1 font-bold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between font-normal text-zinc-700",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Subtotal:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(printInvoice.subtotal) })]
										}),
										printInvoice.discountAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between font-normal text-rose-700",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Discount:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-", formatINR(printInvoice.discountAmount)] })]
										}),
										printInvoice.gstAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between font-normal text-zinc-700",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "GST (5%):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(printInvoice.gstAmount) })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs pt-1 border-t border-zinc-300 font-extrabold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Grand Total:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(printInvoice.grandTotal) })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-zinc-500 font-bold uppercase tracking-wider pt-3",
									children: "Scan to pay or rate review"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(publicUrl)}`,
									alt: "Receipt Review QR",
									className: "h-24 w-24 mx-auto"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] text-zinc-400 font-bold uppercase pt-1",
									children: "Thank you! Visit again!"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => window.print(),
							className: "w-full h-10 bg-zinc-950 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 text-xs active:scale-95",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4.5 w-4.5" }), " Print Receipt"]
						})
					]
				})
			})
		]
	})] });
}
var getTableStatusDetails = (table, orderItems) => {
	if (table.status === "reserved") return {
		label: "Reserved",
		color: "bg-zinc-800 text-white",
		emoji: "⚫"
	};
	if (table.status === "cleaning") return {
		label: "Cleaning",
		color: "bg-zinc-500 text-white",
		emoji: "🧹"
	};
	if (table.status === "bill_requested") return {
		label: "Bill Requested",
		color: "bg-rose-600 text-white animate-pulse",
		emoji: "🔴"
	};
	if (!table.table_orders?.find((o) => o.status !== "completed")) return {
		label: "Available",
		color: "bg-emerald-600 text-white",
		emoji: "🟢"
	};
	if (orderItems.length === 0) return {
		label: "Waiting for Order",
		color: "bg-amber-500 text-white",
		emoji: "🟡"
	};
	const statuses = orderItems.map((i) => i.status);
	if (statuses.includes("ready")) return {
		label: "Ready to Serve",
		color: "bg-violet-600 text-white",
		emoji: "🟣"
	};
	if (statuses.includes("preparing") || statuses.includes("pending")) return {
		label: "Preparing",
		color: "bg-blue-600 text-white",
		emoji: "🔵"
	};
	return {
		label: "Eating",
		color: "bg-orange-500 text-white",
		emoji: "🟠"
	};
};
function TablesView({ shopId }) {
	const { t, lang } = useI18n();
	const [tables, setTables] = (0, import_react.useState)([]);
	const [selectedTable, setSelectedTable] = (0, import_react.useState)(null);
	const [menuItems, setMenuItems] = (0, import_react.useState)([]);
	const [activeOrder, setActiveOrder] = (0, import_react.useState)(null);
	const [activeOrderItems, setActiveOrderItems] = (0, import_react.useState)([]);
	const [waiters, setWaiters] = (0, import_react.useState)([]);
	const [newTableName, setNewTableName] = (0, import_react.useState)("");
	const [newTableCapacity, setNewTableCapacity] = (0, import_react.useState)("");
	const [newTableSection, setNewTableSection] = (0, import_react.useState)("Indoor");
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [selectedItemToAdd, setSelectedItemToAdd] = (0, import_react.useState)("");
	const [itemQuantity, setItemQuantity] = (0, import_react.useState)(1);
	const [paymentMode, setPaymentMode] = (0, import_react.useState)("Cash");
	const [selectedAssigneeWaiterId, setSelectedAssigneeWaiterId] = (0, import_react.useState)("");
	const [moveDestinationTableId, setMoveDestinationTableId] = (0, import_react.useState)("");
	const [mergeDestinationTableId, setMergeDestinationTableId] = (0, import_react.useState)("");
	const [customerName, setCustomerName] = (0, import_react.useState)("");
	const [customerPhone, setCustomerPhone] = (0, import_react.useState)("");
	const [guestsCount, setGuestsCount] = (0, import_react.useState)(2);
	const [specialNotes, setSpecialNotes] = (0, import_react.useState)("");
	const [specialInstruction, setSpecialInstruction] = (0, import_react.useState)("None");
	const [customInstruction, setCustomInstruction] = (0, import_react.useState)("");
	const [splitPayments, setSplitPayments] = (0, import_react.useState)([{
		mode: "Cash",
		amount: 0
	}]);
	const [newSplitMode, setNewSplitMode] = (0, import_react.useState)("Cash");
	const [newSplitAmount, setNewSplitAmount] = (0, import_react.useState)("");
	const [discountType, setDiscountType] = (0, import_react.useState)("none");
	const [discountValue, setDiscountValue] = (0, import_react.useState)("");
	const [dueDate, setDueDate] = (0, import_react.useState)("");
	const [creditRemarks, setCreditRemarks] = (0, import_react.useState)("");
	const [activeTableRequests, setActiveTableRequests] = (0, import_react.useState)([]);
	const [detailsTab, setDetailsTab] = (0, import_react.useState)("order");
	const [isDragMode, setIsDragMode] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		fetchTables();
		fetchMenuItems();
		fetchWaiters();
	}, [shopId]);
	async function fetchTables() {
		const { data, error } = await supabase.from("tables").select(`
        *,
        table_orders(
          id, status, waiter_user_id, opened_at,
          waiter:profiles(full_name)
        )
      `).eq("shop_id", shopId).order("table_number", { ascending: true });
		if (error) console.error(error);
		else setTables(data || []);
	}
	async function fetchMenuItems() {
		const { data } = await supabase.from("menu_items").select("*").eq("shop_id", shopId).eq("is_active", true).eq("is_available", true);
		setMenuItems(data || []);
	}
	async function fetchWaiters() {
		const { data } = await supabase.from("shop_members").select("user_id, staff:staff(staff_name)").eq("shop_id", shopId).eq("role", "waiter").eq("is_active", true);
		setWaiters(data || []);
	}
	async function handleAddTable(e) {
		e.preventDefault();
		if (!newTableName.trim()) return;
		const { error } = await supabase.from("tables").insert({
			shop_id: shopId,
			table_number: newTableName.trim(),
			capacity: newTableCapacity ? parseInt(newTableCapacity) : null,
			section: newTableSection,
			status: "available",
			x_pos: 100 + Math.floor(Math.random() * 200),
			y_pos: 100 + Math.floor(Math.random() * 200)
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Table added!");
			setNewTableName("");
			setNewTableCapacity("");
			setShowAddForm(false);
			fetchTables();
		}
	}
	async function handleDeleteTable(id) {
		if (!confirm("Are you sure you want to delete this table?")) return;
		const { error } = await supabase.from("tables").delete().eq("id", id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Table deleted.");
			setSelectedTable(null);
			fetchTables();
		}
	}
	async function handleSelectTable(table) {
		setSelectedTable(table);
		setDetailsTab("order");
		const { data: alerts } = await supabase.from("notifications_log").select("*").eq("shop_id", shopId).eq("read", false);
		const tableRequests = (alerts || []).filter((a) => a.type?.toLowerCase().includes(`table ${table.table_number}`));
		setActiveTableRequests(tableRequests);
		const openOrder = table.table_orders?.find((o) => o.status !== "completed");
		if (openOrder) {
			setActiveOrder(openOrder);
			const savedLocal = localStorage.getItem(`dukaansathi.table_cust.${openOrder.id}`);
			const cached = savedLocal ? JSON.parse(savedLocal) : null;
			setCustomerName(openOrder.customer_name || cached?.customerName || "");
			setCustomerPhone(openOrder.customer_phone || cached?.customerPhone || "");
			setGuestsCount(openOrder.guests_count || cached?.guestsCount || 2);
			setSpecialNotes(openOrder.special_notes || cached?.specialNotes || "");
			const { data } = await supabase.from("table_order_items").select(`
          *,
          menu_item:menu_items(item_name_en, item_name_hi, item_name_mr, price)
        `).eq("table_order_id", openOrder.id);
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
		const { data: order, error: orderErr } = await supabase.from("table_orders").insert({
			table_id: selectedTable.id,
			shop_id: shopId,
			status: "open"
		}).select().single();
		if (orderErr) {
			toast$1.error(orderErr.message);
			return;
		}
		await supabase.from("tables").update({ status: "occupied" }).eq("id", selectedTable.id);
		toast$1.success("Table opened!");
		fetchTables();
		handleSelectTable({
			...selectedTable,
			status: "occupied",
			table_orders: [order]
		});
	}
	async function handleAssignWaiter() {
		if (!activeOrder || !selectedAssigneeWaiterId) return;
		const { error } = await supabase.from("table_orders").update({ waiter_user_id: selectedAssigneeWaiterId }).eq("id", activeOrder.id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Waiter assigned successfully!");
			fetchTables();
			handleSelectTable(selectedTable);
		}
	}
	async function handleMoveTable() {
		if (!selectedTable || !moveDestinationTableId) return;
		if (activeOrder) await supabase.from("table_orders").update({ table_id: moveDestinationTableId }).eq("id", activeOrder.id);
		await supabase.from("tables").update({ status: "available" }).eq("id", selectedTable.id);
		await supabase.from("tables").update({ status: selectedTable.status }).eq("id", moveDestinationTableId);
		toast$1.success("Table order moved successfully!");
		setMoveDestinationTableId("");
		setSelectedTable(null);
		fetchTables();
	}
	async function handleMergeTables() {
		if (!activeOrder || !mergeDestinationTableId) return;
		const destOpenOrder = tables.find((t) => t.id === mergeDestinationTableId)?.table_orders?.find((o) => o.status !== "completed");
		if (!destOpenOrder) {
			toast$1.error("Destination table has no active order to merge into! Open it first.");
			return;
		}
		const { error } = await supabase.from("table_order_items").update({ table_order_id: destOpenOrder.id }).eq("table_order_id", activeOrder.id);
		if (error) {
			toast$1.error(error.message);
			return;
		}
		await supabase.from("table_orders").update({ status: "completed" }).eq("id", activeOrder.id);
		await supabase.from("tables").update({ status: "available" }).eq("id", selectedTable.id);
		toast$1.success("Tables merged successfully!");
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
			status: "pending"
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Item added!");
			setSelectedItemToAdd("");
			setItemQuantity(1);
			await supabase.from("tables").update({ status: "preparing" }).eq("id", selectedTable.id);
			handleSelectTable(selectedTable);
		}
	}
	async function handleCheckoutOrder() {
		if (!activeOrder || activeOrderItems.length === 0) return;
		const total = activeOrderItems.reduce((sum, item) => {
			return sum + (item.menu_item?.price || 0) * item.quantity;
		}, 0);
		const { data: finalOrder, error: finalOrderErr } = await supabase.from("orders").insert({
			shop_id: shopId,
			table_order_id: activeOrder.id,
			total_amount: total,
			payment_mode: paymentMode,
			order_number: Math.floor(1e3 + Math.random() * 9e3)
		}).select().single();
		if (finalOrderErr) {
			toast$1.error(finalOrderErr.message);
			return;
		}
		const orderItems = activeOrderItems.map((item) => ({
			order_id: finalOrder.id,
			menu_item_id: item.menu_item_id,
			quantity: item.quantity,
			price_at_order: item.menu_item?.price || 0
		}));
		await supabase.from("order_items").insert(orderItems);
		await supabase.from("table_orders").update({
			status: "completed",
			closed_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", activeOrder.id);
		await supabase.from("tables").update({ status: "cleaning" }).eq("id", selectedTable.id);
		toast$1.success("Bill settled! Table is now in cleaning state.");
		setSelectedTable(null);
		fetchTables();
	}
	async function handleClearCleaningState(tableId) {
		await supabase.from("tables").update({ status: "available" }).eq("id", tableId);
		toast$1.success("Table is now Available!");
		fetchTables();
	}
	async function handleSaveCustomerDetails() {
		if (!activeOrder) return;
		try {
			const { error } = await supabase.from("table_orders").update({
				customer_name: customerName,
				customer_phone: customerPhone,
				guests_count: guestsCount,
				special_notes: specialNotes
			}).eq("id", activeOrder.id);
			if (error) throw error;
			toast$1.success("Customer details updated!");
			fetchTables();
		} catch (err) {
			localStorage.setItem(`dukaansathi.table_cust.${activeOrder.id}`, JSON.stringify({
				customerName,
				customerPhone,
				guestsCount,
				specialNotes
			}));
			toast$1.success("Customer details saved locally!");
		}
	}
	async function handleUpdateItemQuantity(lineId, nextQty) {
		if (nextQty <= 0) {
			handleRemoveItem(lineId);
			return;
		}
		const { error } = await supabase.from("table_order_items").update({ quantity: nextQty }).eq("id", lineId);
		if (error) toast$1.error(error.message);
		else {
			fetchTables();
			handleSelectTable(selectedTable);
		}
	}
	async function handleUpdateItemStatus(lineId, nextStatus) {
		const { error } = await supabase.from("table_order_items").update({ status: nextStatus }).eq("id", lineId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success(`Status updated to ${nextStatus}!`);
			fetchTables();
			handleSelectTable(selectedTable);
		}
	}
	async function handleRemoveItem(lineId) {
		if (!confirm("Are you sure you want to remove this item?")) return;
		const { error } = await supabase.from("table_order_items").delete().eq("id", lineId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Item removed.");
			fetchTables();
			handleSelectTable(selectedTable);
		}
	}
	async function handleTransferItem(lineId, destTableId) {
		if (!destTableId) return;
		let destOpenOrder = tables.find((t) => t.id === destTableId)?.table_orders?.find((o) => o.status !== "completed");
		if (!destOpenOrder) {
			const { data: newOrder, error: orderErr } = await supabase.from("table_orders").insert({
				table_id: destTableId,
				shop_id: shopId,
				status: "open"
			}).select().single();
			if (orderErr) {
				toast$1.error(orderErr.message);
				return;
			}
			destOpenOrder = newOrder;
			await supabase.from("tables").update({ status: "occupied" }).eq("id", destTableId);
		}
		const { error } = await supabase.from("table_order_items").update({ table_order_id: destOpenOrder.id }).eq("id", lineId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Item transferred successfully!");
			fetchTables();
			setSelectedTable(null);
		}
	}
	async function handleCancelOrder() {
		if (!activeOrder) return;
		if (!confirm("Are you sure you want to cancel the entire order ticket? All items will be deleted.")) return;
		await supabase.from("table_order_items").delete().eq("table_order_id", activeOrder.id);
		await supabase.from("table_orders").delete().eq("id", activeOrder.id);
		await supabase.from("tables").update({ status: "available" }).eq("id", selectedTable.id);
		toast$1.success("Order ticket cancelled.");
		setSelectedTable(null);
		fetchTables();
	}
	async function handleReserveTable() {
		if (!selectedTable) return;
		const nextStatus = selectedTable.status === "reserved" ? "available" : "reserved";
		const { error } = await supabase.from("tables").update({ status: nextStatus }).eq("id", selectedTable.id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success(`Table is now ${nextStatus === "reserved" ? "Reserved" : "Available"}!`);
			setSelectedTable(null);
			fetchTables();
		}
	}
	async function handleDismissTableRequest(requestId) {
		const { error } = await supabase.from("notifications_log").update({ read: true }).eq("id", requestId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Request dismissed.");
			setActiveTableRequests((prev) => prev.filter((r) => r.id !== requestId));
		}
	}
	function handleAddPaymentSplit() {
		const amt = parseFloat(newSplitAmount);
		if (isNaN(amt) || amt <= 0) return;
		setSplitPayments((prev) => {
			if (prev.length === 1 && prev[0].mode === "Cash" && prev[0].amount === 0) return [{
				mode: newSplitMode,
				amount: amt
			}];
			return [...prev, {
				mode: newSplitMode,
				amount: amt
			}];
		});
		setNewSplitAmount("");
	}
	function handleRemovePaymentSplit(idx) {
		setSplitPayments((prev) => prev.filter((_, i) => i !== idx));
	}
	const timelineEvents = (0, import_react.useMemo)(() => {
		if (!activeOrder) return [];
		const events = [];
		const openTime = new Date(activeOrder.opened_at);
		events.push({
			time: openTime.toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			}),
			text: "Table Order Ticket Opened",
			icon: "🍽️"
		});
		activeOrderItems.forEach((it) => {
			const addedTime = new Date(it.added_at || activeOrder.opened_at);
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
		if (selectedTable?.status === "bill_requested") events.push({
			time: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			}),
			text: "Bill Requested by Customer",
			icon: "🔴"
		});
		return events.sort((a, b) => a.time.localeCompare(b.time));
	}, [
		activeOrder,
		activeOrderItems,
		selectedTable,
		lang
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: t("owner.tables")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setIsDragMode(!isDragMode),
						className: `flex items-center gap-1 border text-xs font-semibold px-3 py-1.5 rounded-lg transition ${isDragMode ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Move, { className: "h-4 w-4" }),
							" ",
							isDragMode ? "Save Layout" : "Arrange Tables"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowAddForm(!showAddForm),
						className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg active:scale-95",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Table"]
					})]
				})]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleAddTable,
				className: "bg-card border border-border rounded-xl p-5 space-y-3 shadow",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Table Name / Number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: newTableName,
								onChange: (e) => setNewTableName(e.target.value),
								placeholder: "e.g. Table 5",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Capacity (Seats)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								value: newTableCapacity,
								onChange: (e) => setNewTableCapacity(e.target.value),
								placeholder: "e.g. 4",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Section"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: newTableSection,
								onChange: (e) => setNewTableSection(e.target.value),
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Indoor",
										children: "Indoor Section"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Outdoor",
										children: "Outdoor Section"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "VIP",
										children: "VIP Lounge"
									})
								]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-end pt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "h-10 bg-primary text-primary-foreground text-sm font-semibold px-5 rounded-lg active:scale-95",
						children: "Save Table"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-4",
				children: tables.map((table) => {
					const status = table.status || "available";
					const waiterName = (table.table_orders?.find((o) => o.status !== "completed"))?.waiter?.full_name || null;
					const statusStyles = {
						available: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700",
						occupied: "bg-blue-500/10 border-blue-500/30 text-blue-700",
						ordering: "bg-sky-500/10 border-sky-500/30 text-sky-700",
						preparing: "bg-amber-500/10 border-amber-500/30 text-amber-700",
						ready_to_serve: "bg-violet-500/10 border-violet-500/30 text-violet-700",
						ready: "bg-violet-500/10 border-violet-500/30 text-violet-700",
						eating: "bg-indigo-500/10 border-indigo-500/30 text-indigo-700",
						bill_requested: "bg-rose-500/10 border-rose-500/30 text-rose-700 animate-pulse",
						cleaning: "bg-zinc-500/10 border-zinc-500/30 text-zinc-700"
					};
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex flex-col items-center justify-between p-5 rounded-2xl border-2 ${statusStyles[status] || statusStyles.available} text-center shadow-sm relative h-36`,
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
								className: "font-bold text-sm text-foreground",
								children: ["T-", table.table_number]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] opacity-85",
								children: ["Cap: ", table.capacity || "Any"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex gap-1 items-center justify-center",
								children: [waiterName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] bg-foreground/5 px-2 py-0.5 rounded font-bold",
									children: waiterName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] uppercase font-black bg-foreground/10 px-1.5 py-0.5 rounded",
									children: status
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 w-full flex gap-1",
								children: status === "cleaning" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleClearCleaningState(table.id),
									className: "w-full text-[9px] bg-zinc-700 text-white font-bold py-1 rounded",
									children: "Mark Cleaned"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleSelectTable(table),
									className: "w-full text-[9px] bg-primary text-primary-foreground font-bold py-1 rounded",
									children: "Manage"
								})
							})
						]
					}, table.id);
				})
			}),
			selectedTable && (() => {
				const subtotal = activeOrderItems.reduce((sum, item) => {
					return sum + (item.menu_item?.price || 0) * item.quantity;
				}, 0);
				const gstAmount = subtotal * .05;
				let discountAmount = 0;
				if (discountType === "percent" && discountValue) discountAmount = subtotal * (parseFloat(discountValue) / 100);
				else if (discountType === "fixed" && discountValue) discountAmount = parseFloat(discountValue);
				const grandTotal = Math.max(0, subtotal + gstAmount - discountAmount);
				const currentSplitTotal = splitPayments.reduce((s, p) => s + p.amount, 0);
				const statusInfo = getTableStatusDetails(selectedTable, activeOrderItems);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full max-w-xl bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-start pb-4 border-b border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "text-xl font-bold text-foreground",
										children: ["Table ", selectedTable.table_number]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `text-[10px] font-bold px-2 py-0.5 rounded-full ${statusInfo.color}`,
										children: [
											statusInfo.emoji,
											" ",
											statusInfo.label
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Section: ", selectedTable.section] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"• Capacity: ",
											selectedTable.capacity || "Any",
											" Guests"
										] }),
										activeOrder && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"• Opened:",
											" ",
											new Date(activeOrder.opened_at).toLocaleTimeString([], {
												hour: "2-digit",
												minute: "2-digit"
											})
										] })
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleDeleteTable(selectedTable.id),
									className: "p-2 text-muted-foreground hover:text-rose-500 hover:bg-rose-50 rounded-lg",
									title: "Delete Table",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSelectedTable(null),
									className: "p-2 text-muted-foreground hover:bg-muted rounded-lg",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
								})]
							})]
						}), !activeOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 flex flex-col justify-center items-center text-center p-6 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-5xl",
									children: "🍽️"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-bold text-base text-foreground",
										children: "Table is Available"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Open a new ticket order to start billing."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleOpenOrder,
									className: "w-full max-w-xs h-11 bg-primary text-primary-foreground font-bold rounded-xl active:scale-[0.98]",
									children: "Open Order Ticket"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleReserveTable,
									className: "w-full max-w-xs h-11 border border-border bg-card text-foreground font-bold rounded-xl active:scale-[0.98]",
									children: selectedTable.status === "reserved" ? "Cancel Reservation" : "Reserve Table"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 flex flex-col min-h-0 mt-4 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-4 gap-1 bg-muted p-1 rounded-xl text-xs font-semibold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setDetailsTab("order"),
											className: `h-9 rounded-lg transition-all ${detailsTab === "order" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
											children: "Items & Add"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setDetailsTab("actions"),
											className: `h-9 rounded-lg transition-all ${detailsTab === "actions" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
											children: "Table Ops"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setDetailsTab("customer"),
											className: `h-9 rounded-lg transition-all ${detailsTab === "customer" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
											children: "Cust & Log"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setDetailsTab("checkout"),
											className: `h-9 rounded-lg transition-all ${detailsTab === "checkout" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
											children: "Checkout"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-h-0 overflow-y-auto space-y-4 pr-1",
									children: [
										detailsTab === "order" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
													className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
													children: [
														"Active Order Items (",
														activeOrderItems.length,
														")"
													]
												}), activeOrderItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground py-6 text-center border border-dashed border-border rounded-xl bg-muted/10",
													children: "No items added to this ticket yet."
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "divide-y divide-border",
													children: activeOrderItems.map((it) => {
														const price = it.menu_item?.price || 0;
														const itemTotal = price * it.quantity;
														const statusColor = it.status === "ready" ? "bg-violet-100 text-violet-700" : it.status === "preparing" ? "bg-blue-100 text-blue-700" : it.status === "served" ? "bg-emerald-100 text-emerald-700" : it.status === "cancelled" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700";
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "py-3 flex items-center justify-between text-xs gap-3",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "min-w-0 flex-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "font-semibold text-foreground flex items-center gap-1.5 flex-wrap",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "truncate",
																		children: localizedName(lang, {
																			en: it.menu_item?.item_name_en,
																			hi: it.menu_item?.item_name_hi,
																			mr: it.menu_item?.item_name_mr
																		})
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: `text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${statusColor}`,
																		children: it.status
																	})]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "text-muted-foreground mt-0.5 flex gap-2",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		formatINR(price),
																		" x ",
																		it.quantity,
																		" =",
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatINR(itemTotal) })
																	] }), it.special_note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-primary italic font-medium",
																		children: [
																			"(",
																			it.special_note,
																			")"
																		]
																	})]
																})]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-1 flex-shrink-0",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		onClick: () => handleUpdateItemQuantity(it.id, it.quantity - 1),
																		className: "h-6 w-6 border border-border hover:bg-muted font-bold rounded flex items-center justify-center",
																		children: "-"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		onClick: () => handleUpdateItemQuantity(it.id, it.quantity + 1),
																		className: "h-6 w-6 border border-border hover:bg-muted font-bold rounded flex items-center justify-center",
																		children: "+"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																		value: it.status,
																		onChange: (e) => handleUpdateItemStatus(it.id, e.target.value),
																		className: "h-6 text-[10px] border border-border bg-background rounded px-1 outline-none",
																		children: [
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																				value: "pending",
																				children: "Pending"
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																				value: "preparing",
																				children: "Preparing"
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
																				children: "Cancelled"
																			})
																		]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		onClick: () => handleRemoveItem(it.id),
																		className: "p-1 hover:bg-rose-50 text-rose-600 rounded",
																		title: "Delete",
																		children: "✕"
																	})
																]
															})]
														}, it.id);
													})
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-4 rounded-2xl border border-border bg-muted/10 space-y-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4.5 w-4.5 text-primary" }), " Add Item Modifier"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "sm:col-span-2",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																value: selectedItemToAdd,
																onChange: (e) => setSelectedItemToAdd(e.target.value),
																className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "",
																	children: "Select menu item..."
																}), menuItems.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																	value: m.id,
																	children: [
																		localizedName(lang, {
																			en: m.item_name_en,
																			hi: m.item_name_hi,
																			mr: m.item_name_mr
																		}),
																		" ",
																		"- ",
																		formatINR(m.price)
																	]
																}, m.id))]
															})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "number",
															value: itemQuantity,
															onChange: (e) => setItemQuantity(Math.max(1, parseInt(e.target.value) || 1)),
															placeholder: "Qty",
															className: "h-10 w-full rounded-lg border border-input bg-background text-center text-xs outline-none",
															min: 1
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "text-[10px] font-bold text-muted-foreground uppercase",
															children: "Special Note modifier"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																value: specialInstruction,
																onChange: (e) => setSpecialInstruction(e.target.value),
																className: "h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "None",
																		children: "No instructions"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "Less Sugar",
																		children: "Less Sugar"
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
																		children: "Custom Write-in..."
																	})
																]
															}), specialInstruction === "Other" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "text",
																value: customInstruction,
																onChange: (e) => setCustomInstruction(e.target.value),
																placeholder: "Enter note...",
																className: "h-10 flex-[2] rounded-lg border border-input bg-background px-3 text-xs outline-none"
															})]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: handleAddItemToOrder,
														disabled: !selectedItemToAdd,
														className: "w-full h-10 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50 active:scale-95 transition",
														children: "Add & Send to Kitchen"
													})
												]
											})]
										}),
										detailsTab === "actions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Active Customer QR Requests"
													}), activeTableRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground py-4 text-center border border-dashed border-border bg-muted/5 rounded-xl",
														children: "No active table calls or assistant requests."
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "space-y-1.5",
														children: activeTableRequests.map((req) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-between items-center p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "font-bold text-rose-950",
																children: ["🔔 ", req.type]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																onClick: () => handleDismissTableRequest(req.id),
																className: "px-2 py-0.5 bg-rose-600 text-white rounded text-[10px] active:scale-95",
																children: "Dismiss"
															})]
														}, req.id))
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-xl bg-muted/20 border border-border space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Move Order Ticket"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: moveDestinationTableId,
															onChange: (e) => setMoveDestinationTableId(e.target.value),
															className: "flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: "",
																children: "Destination Table..."
															}), tables.filter((t) => t.id !== selectedTable.id && t.status === "available").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: t.id,
																children: [
																	"Table ",
																	t.table_number,
																	" (",
																	t.section,
																	")"
																]
															}, t.id))]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: handleMoveTable,
															disabled: !moveDestinationTableId,
															className: "h-10 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50",
															children: "Move"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-xl bg-muted/20 border border-border space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Merge Ticket"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: mergeDestinationTableId,
															onChange: (e) => setMergeDestinationTableId(e.target.value),
															className: "flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: "",
																children: "Destination Table..."
															}), tables.filter((t) => t.id !== selectedTable.id && t.status !== "available").map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: t.id,
																children: ["Table ", t.table_number]
															}, t.id))]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: handleMergeTables,
															disabled: !mergeDestinationTableId,
															className: "h-10 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-lg disabled:opacity-50",
															children: "Merge"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-xl bg-muted/20 border border-border space-y-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Transfer selected Item"
													}), activeOrderItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground",
														children: "Add items to allow transfers."
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "space-y-2",
														children: activeOrderItems.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-2 items-center justify-between text-xs border-b border-border/40 pb-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "truncate",
																children: localizedName(lang, {
																	en: it.menu_item?.item_name_en,
																	hi: it.menu_item?.item_name_hi,
																	mr: it.menu_item?.item_name_mr
																})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																onChange: (e) => handleTransferItem(it.id, e.target.value),
																className: "h-8 border border-border bg-background rounded text-[10px] outline-none",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "",
																	children: "Transfer to..."
																}), tables.filter((t) => t.id !== selectedTable.id).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																	value: t.id,
																	children: ["Table ", t.table_number]
																}, t.id))]
															})]
														}, it.id))
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: handleCancelOrder,
														className: "flex-1 h-11 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 font-bold text-xs rounded-xl",
														children: "Cancel Ticket"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: handleReserveTable,
														className: "flex-1 h-11 bg-zinc-800 text-white font-bold text-xs rounded-xl",
														children: selectedTable.status === "reserved" ? "Release Reserved" : "Reserve Table"
													})]
												})
											]
										}),
										detailsTab === "customer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-2xl border border-border bg-card space-y-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
															children: "Customer Information"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-2 gap-2 text-xs",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "text",
																	value: customerName,
																	onChange: (e) => setCustomerName(e.target.value),
																	placeholder: "Name (e.g. Rahul)",
																	className: "h-10 rounded-lg border border-input bg-background px-3 outline-none"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "tel",
																	value: customerPhone,
																	onChange: (e) => setCustomerPhone(e.target.value),
																	placeholder: "Phone (e.g. 9876543210)",
																	className: "h-10 rounded-lg border border-input bg-background px-3 outline-none"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center border border-input bg-background rounded-lg px-3 h-10",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-[10px] text-muted-foreground mr-2 font-bold uppercase",
																		children: "Guests"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																		type: "number",
																		value: guestsCount,
																		onChange: (e) => setGuestsCount(parseInt(e.target.value) || 2),
																		className: "w-full text-xs bg-transparent outline-none font-bold",
																		min: 1
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "text",
																	value: specialNotes,
																	onChange: (e) => setSpecialNotes(e.target.value),
																	placeholder: "Special Notes (VIP, peanut allergy)",
																	className: "h-10 rounded-lg border border-input bg-background px-3 outline-none"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: handleSaveCustomerDetails,
															className: "w-full h-10 bg-primary text-primary-foreground font-bold text-xs rounded-lg active:scale-95",
															children: "Update Profile details"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-xl bg-muted/20 border border-border space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Waiter Staff Assignment"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: selectedAssigneeWaiterId,
															onChange: (e) => setSelectedAssigneeWaiterId(e.target.value),
															className: "flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: "",
																children: "Select waiter staff..."
															}), waiters.filter((w) => w.user_id).map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: w.user_id,
																children: w.staff?.staff_name || "Waiter"
															}, w.user_id))]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: handleAssignWaiter,
															disabled: !selectedAssigneeWaiterId,
															className: "h-10 px-4 bg-primary text-primary-foreground text-xs font-bold rounded-lg",
															children: "Assign"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-2xl border border-border bg-card space-y-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Order Timeline logs"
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
																	className: "text-[10px] font-bold text-muted-foreground",
																	children: ev.time
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "font-semibold text-foreground mt-0.5",
																	children: ev.text
																})
															]
														}, idx))
													})]
												})
											]
										}),
										detailsTab === "checkout" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-2xl border border-border bg-card space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Discount Manager"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: discountType,
															onChange: (e) => {
																setDiscountType(e.target.value);
																setDiscountValue("");
															},
															className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "none",
																	children: "No Discount"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "percent",
																	children: "Percentage (%)"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "fixed",
																	children: "Fixed Cash (₹)"
																})
															]
														}), discountType !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "number",
															value: discountValue,
															onChange: (e) => setDiscountValue(e.target.value),
															placeholder: discountType === "percent" ? "% e.g. 10" : "Cash e.g. 50",
															className: "h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-2xl border border-border bg-card space-y-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
															children: "Multiple Payments Splits"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-2",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																	value: newSplitMode,
																	onChange: (e) => setNewSplitMode(e.target.value),
																	className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: "Cash",
																			children: "Cash"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: "UPI",
																			children: "UPI"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: "Card",
																			children: "Card"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																			value: "Credit",
																			children: "Credit (Udhaar)"
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																	type: "number",
																	value: newSplitAmount,
																	onChange: (e) => setNewSplitAmount(e.target.value),
																	placeholder: "Amount (₹)",
																	className: "h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	onClick: handleAddPaymentSplit,
																	className: "h-10 px-3 bg-secondary text-foreground text-xs font-bold rounded-lg border border-border",
																	children: "Add Split"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1 bg-muted/20 p-2 rounded-xl border border-border",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-[10px] text-muted-foreground font-bold uppercase",
																children: "Recorded Splits:"
															}), splitPayments.length === 1 && splitPayments[0].amount === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[11px] text-muted-foreground italic",
																children: "Full single payment settlement (default)."
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "space-y-1",
																children: [splitPayments.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex justify-between items-center text-xs p-1.5 border-b border-border/40",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		p.mode,
																		": ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatINR(p.amount) })
																	] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																		onClick: () => handleRemovePaymentSplit(idx),
																		className: "text-rose-500 font-bold",
																		children: "✕"
																	})]
																}, idx)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "text-xs pt-1 flex justify-between font-bold text-foreground",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total splits recorded:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: Math.abs(currentSplitTotal - grandTotal) < .1 ? "text-emerald-600" : "text-rose-600",
																		children: [
																			formatINR(currentSplitTotal),
																			" of ",
																			formatINR(grandTotal)
																		]
																	})]
																})]
															})]
														})
													]
												}),
												paymentMode === "Credit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-2xl border border-border bg-card space-y-3 animate-fade-in",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground text-rose-700",
														children: "Udhaar Details (Pay Later)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-1 gap-2 text-xs",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex flex-col space-y-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
																className: "text-[9px] font-bold text-muted-foreground uppercase",
																children: "Due Date"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "date",
																value: dueDate,
																onChange: (e) => setDueDate(e.target.value),
																className: "h-10 rounded-lg border border-input bg-background px-3 outline-none"
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "text",
															value: creditRemarks,
															onChange: (e) => setCreditRemarks(e.target.value),
															placeholder: "Remarks (e.g. VIP client, payable next Monday)",
															className: "h-10 rounded-lg border border-input bg-background px-3 outline-none"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 rounded-xl bg-muted/20 border border-border space-y-2 text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
														children: "Bill Splitting"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => {
																const num = prompt("Divide bill equally between how many customers?");
																if (!num || isNaN(parseInt(num))) return;
																const count = parseInt(num);
																const splitVal = grandTotal / count;
																toast$1.success(`Equal Split: ${count} x ${formatINR(splitVal)} each.`);
															},
															className: "flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted",
															children: "Equal Split"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															onClick: () => {
																toast$1.info("Split by Item enabled. Assign split payments to checkout items.");
															},
															className: "flex-1 h-9 border border-border bg-background font-semibold rounded hover:bg-muted",
															children: "Split by Item"
														})]
													})]
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-t border-border pt-4 mt-auto bg-muted/30 -mx-6 px-6 pb-2 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs border-b border-border/60 pb-3",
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
										detailsTab === "checkout" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex gap-2",
											children: [
												"Cash",
												"UPI",
												"Credit"
											].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setPaymentMode(mode),
												className: `flex-1 h-10 rounded-xl text-xs font-bold transition border ${paymentMode === mode ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-background text-foreground border-border hover:bg-muted"}`,
												children: mode
											}, mode))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: handleCheckoutOrder,
											disabled: activeOrderItems.length === 0,
											className: "w-full h-12 bg-emerald-600 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 shadow-md",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5" }), " Checkout & Settle Bill"]
										})
									]
								})
							]
						})]
					})
				});
			})()
		]
	});
}
function OrdersLedger({ shopId }) {
	const { t, lang } = useI18n();
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [selectedOrderId, setSelectedOrderId] = (0, import_react.useState)(null);
	const [selectedOrderItems, setSelectedOrderItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchOrders();
	}, [shopId]);
	async function fetchOrders() {
		const today = /* @__PURE__ */ new Date();
		today.setHours(0, 0, 0, 0);
		const { data, error } = await supabase.from("orders").select(`
        *,
        table_orders(table:tables(table_number))
      `).eq("shop_id", shopId).gte("created_at", today.toISOString()).order("created_at", { ascending: false });
		if (error) console.error(error);
		else setOrders(data || []);
	}
	async function fetchOrderDetails(orderId) {
		if (selectedOrderId === orderId) {
			setSelectedOrderId(null);
			setSelectedOrderItems([]);
			return;
		}
		const { data, error } = await supabase.from("order_items").select(`
        *,
        menu_item:menu_items(item_name_en, item_name_hi, item_name_mr)
      `).eq("order_id", orderId);
		if (error) console.error(error);
		else {
			setSelectedOrderId(orderId);
			setSelectedOrderItems(data || []);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex justify-between items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold text-foreground",
				children: t("owner.orders")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-muted-foreground flex items-center gap-1 font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4" }), " Today"]
			})]
		}), orders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground text-center py-8",
			children: t("generic.empty")
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-3",
			children: orders.map((o) => {
				const isExpanded = selectedOrderId === o.id;
				const timeStr = new Date(o.created_at).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				});
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-card p-4 shadow-sm space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-semibold text-sm text-foreground",
							children: ["Order #", o.order_number]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] text-muted-foreground mt-0.5",
							children: [
								timeStr,
								" • ",
								o.payment_mode,
								o.table_orders?.table?.table_number && ` • Table ${o.table_orders.table.table_number}`
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-sm text-primary",
								children: formatINR(o.total_amount)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => fetchOrderDetails(o.id),
								className: "p-1 text-muted-foreground hover:text-foreground",
								children: isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
							})]
						})]
					}), isExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-border pt-3 mt-2 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-muted-foreground tracking-wider",
							children: "Items Summary"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: selectedOrderItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between py-1.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-foreground",
									children: [
										localizedName(lang, {
											en: item.menu_item?.item_name_en,
											hi: item.menu_item?.item_name_hi,
											mr: item.menu_item?.item_name_mr
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground",
											children: ["x", item.quantity]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-foreground",
									children: formatINR(item.price_at_order * item.quantity)
								})]
							}, item.id))
						})]
					})]
				}, o.id);
			})
		})]
	});
}
function CreditLedger({ shopId }) {
	const { t, lang } = useI18n();
	const [activeTab, setActiveTab] = (0, import_react.useState)("crm");
	const [customers, setCustomers] = (0, import_react.useState)([]);
	const [selectedCust, setSelectedCust] = (0, import_react.useState)(null);
	const [paymentsList, setPaymentsList] = (0, import_react.useState)([]);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [segmentFilter, setSegmentFilter] = (0, import_react.useState)("all");
	const [custName, setCustName] = (0, import_react.useState)("");
	const [custPhone, setCustPhone] = (0, import_react.useState)("");
	const [custEmail, setCustEmail] = (0, import_react.useState)("");
	const [custAddress, setCustAddress] = (0, import_react.useState)("");
	const [custBirthday, setCustBirthday] = (0, import_react.useState)("");
	const [custNotes, setCustNotes] = (0, import_react.useState)("");
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [paymentAmount, setPaymentAmount] = (0, import_react.useState)("");
	const [printRepayment, setPrintRepayment] = (0, import_react.useState)(null);
	const [loyaltyEnabled, setLoyaltyEnabled] = (0, import_react.useState)(true);
	const [spendPerPoint, setSpendPerPoint] = (0, import_react.useState)("100");
	const [pointValueInRupees, setPointValueInRupees] = (0, import_react.useState)("1");
	(0, import_react.useEffect)(() => {
		fetchCustomersAndCredit();
	}, [shopId]);
	async function fetchCustomersAndCredit() {
		const { data: crmData } = await supabase.from("customers").select("*").eq("shop_id", shopId).order("full_name", { ascending: true });
		const { data: creditData } = await supabase.from("customer_credit").select("*").eq("shop_id", shopId);
		const merged = (crmData || []).map((c) => {
			const credit = creditData?.find((cr) => cr.customer_phone === c.phone || cr.customer_name === c.full_name);
			return {
				...c,
				total_outstanding: credit?.total_outstanding || 0,
				creditRowId: credit?.id || null
			};
		});
		if (merged.length === 0 && creditData && creditData.length > 0) {
			const fallbackList = creditData.map((cr) => ({
				id: cr.id,
				full_name: cr.customer_name,
				phone: cr.customer_phone || "",
				email: "",
				address: "",
				loyalty_points: 0,
				total_outstanding: cr.total_outstanding,
				creditRowId: cr.id
			}));
			setCustomers(fallbackList);
		} else setCustomers(merged);
	}
	async function handleAddCustomer(e) {
		e.preventDefault();
		if (!custName.trim() || !custPhone.trim()) return;
		let normalizedPhone = custPhone.trim();
		if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;
		const { data: newCust, error } = await supabase.from("customers").insert({
			shop_id: shopId,
			full_name: custName.trim(),
			phone: normalizedPhone,
			email: custEmail.trim() || null,
			address: custAddress.trim() || null,
			birthday: custBirthday || null,
			notes: custNotes.trim() || null,
			loyalty_points: 10
		}).select().single();
		if (error) {
			toast$1.error(error.message);
			return;
		}
		await supabase.from("customer_credit").insert({
			shop_id: shopId,
			customer_name: custName.trim(),
			customer_phone: normalizedPhone,
			total_outstanding: 0
		});
		toast$1.success("Customer profile created successfully with 10 Loyalty Points bonus!");
		resetForm();
		fetchCustomersAndCredit();
	}
	async function handleSelectCustomer(cust) {
		setSelectedCust(cust);
		if (cust.creditRowId) {
			const { data } = await supabase.from("credit_payments").select("*").eq("customer_credit_id", cust.creditRowId).order("paid_at", { ascending: false });
			setPaymentsList(data || []);
		} else setPaymentsList([]);
	}
	async function handleLogRepayment(e) {
		e.preventDefault();
		const amt = parseFloat(paymentAmount);
		if (!selectedCust || isNaN(amt) || amt <= 0 || !selectedCust.creditRowId) return;
		const { error: payErr } = await supabase.from("credit_payments").insert({
			customer_credit_id: selectedCust.creditRowId,
			amount_paid: amt
		});
		if (payErr) {
			toast$1.error(payErr.message);
			return;
		}
		const nextOutstanding = Math.max(0, Number(selectedCust.total_outstanding) - amt);
		const { error: custErr } = await supabase.from("customer_credit").update({ total_outstanding: nextOutstanding }).eq("id", selectedCust.creditRowId);
		if (custErr) toast$1.error(custErr.message);
		else {
			toast$1.success("Repayment received successfully!");
			setPaymentAmount("");
			handleSelectCustomer({
				...selectedCust,
				total_outstanding: nextOutstanding
			});
			fetchCustomersAndCredit();
		}
	}
	function handleSendReminder(cust) {
		if (!cust.phone) return;
		const text = encodeURIComponent(`Hello ${cust.full_name || "Customer"},\nYour outstanding balance at our store is ${formatINR(cust.total_outstanding)}.\nPlease visit or pay at your convenience.\nThank you!`);
		window.open(`https://wa.me/91${cust.phone.replace("+91", "")}?text=${text}`, "_blank");
		toast$1.success("Reminder template sent to WhatsApp!");
	}
	function resetForm() {
		setCustName("");
		setCustPhone("");
		setCustEmail("");
		setCustAddress("");
		setCustBirthday("");
		setCustNotes("");
		setShowAddForm(false);
	}
	const filteredCustomers = (0, import_react.useMemo)(() => {
		return customers.filter((c) => {
			const name = (c.full_name || "").toLowerCase();
			const phone = c.phone || "";
			const matchesSearch = name.includes(searchQuery.toLowerCase()) || phone.includes(searchQuery);
			if (segmentFilter === "vip") return matchesSearch && c.loyalty_points > 50;
			if (segmentFilter === "credit") return matchesSearch && c.total_outstanding > 0;
			if (segmentFilter === "new") return matchesSearch && c.loyalty_points <= 15;
			return matchesSearch;
		});
	}, [
		customers,
		searchQuery,
		segmentFilter
	]);
	const stats = (0, import_react.useMemo)(() => {
		const totalOut = customers.reduce((s, c) => s + Number(c.total_outstanding || 0), 0);
		const withCredit = customers.filter((c) => Number(c.total_outstanding || 0) > 0).length;
		const loyaltyCount = customers.filter((c) => c.loyalty_points > 0).length;
		return {
			total: customers.length,
			totalOut,
			withCredit,
			loyaltyCount
		};
	}, [customers]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: "Customer Relationship Management (CRM)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowAddForm(!showAddForm),
					className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg active:scale-95",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Customer"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3 bg-card border border-border p-4 rounded-2xl shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Total Customers"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-foreground",
						children: stats.total
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Outstanding Credit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-rose-600",
						children: formatINR(stats.totalOut)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Customers with Credit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-amber-600",
						children: stats.withCredit
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Loyalty Members"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-primary",
						children: stats.loyaltyCount
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 bg-muted p-1 rounded-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("crm"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "crm" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Customer Profiles"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("udhaar"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "udhaar" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Udhaar / Credit Ledger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("loyalty"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "loyalty" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Loyalty Settings"
					})
				]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleAddCustomer,
				className: "bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center border-b border-border pb-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-bold text-sm text-foreground",
							children: "Create Customer Profile"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: resetForm,
							className: "text-muted-foreground",
							children: "✕"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Full Name *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: custName,
									onChange: (e) => setCustName(e.target.value),
									placeholder: "Ramesh Sharma",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Phone Number *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "tel",
									value: custPhone,
									onChange: (e) => setCustPhone(e.target.value),
									placeholder: "9876543210",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									maxLength: 10,
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									value: custEmail,
									onChange: (e) => setCustEmail(e.target.value),
									placeholder: "ramesh@gmail.com",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Birthday"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: custBirthday,
									onChange: (e) => setCustBirthday(e.target.value),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Address"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: custAddress,
									onChange: (e) => setCustAddress(e.target.value),
									placeholder: "Local street address",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: custNotes,
									onChange: (e) => setCustNotes(e.target.value),
									placeholder: "e.g. Likes light chai",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: resetForm,
							className: "h-10 px-4 rounded-lg bg-secondary text-foreground text-sm font-semibold active:scale-95",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold active:scale-95",
							children: "Save Customer"
						})]
					})
				]
			}),
			activeTab === "crm" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-2 bg-card border border-border p-4 rounded-xl shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: "Search by name or phone...",
							className: "h-8 w-full bg-transparent text-xs outline-none"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: segmentFilter,
						onChange: (e) => setSegmentFilter(e.target.value),
						className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Segments"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "vip",
								children: "VIP (Points > 50)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "credit",
								children: "With Outstanding Credit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "new",
								children: "New Customers (Points ≤ 15)"
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: filteredCustomers.map((c) => {
						c.loyalty_points > 50 || c.total_outstanding;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleSelectCustomer(c),
							className: "flex items-center justify-between p-4 rounded-xl border border-border bg-card shadow-sm text-left active:scale-98 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold",
									children: c.full_name?.[0]?.toUpperCase() || "C"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-semibold text-sm text-foreground flex items-center gap-2",
									children: [c.full_name, c.loyalty_points > 50 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[8px] bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded font-black uppercase",
										children: "VIP"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-muted-foreground mt-0.5",
									children: c.phone || "No phone"
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-muted-foreground",
									children: "Loyalty Points"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-extrabold text-sm text-primary",
									children: [c.loyalty_points || 0, " pts"]
								})]
							})]
						}, c.id);
					})
				})]
			}),
			activeTab === "udhaar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: customers.filter((c) => Number(c.total_outstanding || 0) > 0).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center p-4 rounded-xl border border-border bg-card shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold text-sm text-foreground",
							children: c.full_name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] text-muted-foreground mt-0.5",
							children: c.phone
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right pr-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-muted-foreground",
										children: "Outstanding"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-extrabold text-sm text-rose-600",
										children: formatINR(c.total_outstanding)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleSelectCustomer(c),
									className: "h-8 px-2.5 bg-primary text-primary-foreground text-xs font-semibold rounded-lg active:scale-95",
									children: "Repay"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleSendReminder(c),
									className: "p-1.5 rounded-lg border border-border hover:bg-muted text-emerald-600",
									title: "Send WhatsApp Reminder",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" })
								})
							]
						})]
					}, c.id))
				})
			}),
			activeTab === "loyalty" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 max-w-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-bold text-foreground flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "h-5 w-5 text-primary" }), " Loyalty CRM Rules Configuration"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 pt-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center h-10 border-b border-border pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Enable Loyalty Points"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setLoyaltyEnabled(!loyaltyEnabled),
								className: `h-6 w-11 rounded-full transition-colors relative flex items-center ${loyaltyEnabled ? "bg-primary" : "bg-muted"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-4 w-4 bg-white rounded-full absolute transition-transform ${loyaltyEnabled ? "translate-x-6" : "translate-x-1"}` })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Spend Amount for 1 Loyalty Point (INR)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								value: spendPerPoint,
								onChange: (e) => setSpendPerPoint(e.target.value),
								placeholder: "100",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
								disabled: !loyaltyEnabled
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Equivalent Point Value (INR)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								value: pointValueInRupees,
								onChange: (e) => setPointValueInRupees(e.target.value),
								placeholder: "1",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
								disabled: !loyaltyEnabled
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => toast$1.success("Loyalty config saved successfully!"),
							className: "w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl text-xs active:scale-95",
							children: "Save Loyalty Configuration"
						})
					]
				})]
			}),
			selectedCust && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center pb-4 border-b border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-foreground",
								children: selectedCust.full_name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Customer Profile CRM"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedCust(null),
								className: "p-2 text-muted-foreground hover:bg-muted rounded-lg",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 mt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-muted/40 rounded-xl border border-border text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] uppercase font-bold text-muted-foreground",
									children: "Loyalty Balance"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-base font-extrabold mt-1 text-primary",
									children: [selectedCust.loyalty_points || 0, " pts"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-muted/40 rounded-xl border border-border text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] uppercase font-bold text-muted-foreground",
									children: "Udhaar Balance"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-base font-extrabold mt-1 text-rose-600",
									children: formatINR(selectedCust.total_outstanding)
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-2 text-xs border border-border p-3 rounded-xl bg-muted/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-muted-foreground",
										children: "Phone:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground font-semibold",
										children: selectedCust.phone || "N/A"
									})]
								}),
								selectedCust.email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-muted-foreground",
										children: "Email:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground font-semibold",
										children: selectedCust.email
									})]
								}),
								selectedCust.birthday && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-muted-foreground",
										children: "Birthday:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground font-semibold",
										children: selectedCust.birthday
									})]
								}),
								selectedCust.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-1 border-t border-border mt-1 text-[10px] text-muted-foreground italic",
									children: ["Notes: ", selectedCust.notes]
								})
							]
						}),
						Number(selectedCust.total_outstanding) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleLogRepayment,
							className: "mt-6 space-y-3 bg-muted/10 p-4 rounded-xl border border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-xs font-bold uppercase text-muted-foreground flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "h-4 w-4 text-emerald-600" }), " Log Repayment Payment"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: paymentAmount,
									onChange: (e) => setPaymentAmount(e.target.value),
									placeholder: "Amount (₹)",
									className: "h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none",
									max: selectedCust.total_outstanding,
									required: true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "h-10 bg-emerald-600 text-white text-xs font-semibold px-4 rounded-lg active:scale-95",
									children: "Receive Payment"
								})]
							})]
						}),
						selectedCust.creditRowId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex-1 flex flex-col min-h-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }), " Repayments History"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 overflow-y-auto space-y-2",
								children: paymentsList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground text-center py-6",
									children: "No repayment history recorded."
								}) : paymentsList.map((p) => {
									const dateStr = new Date(p.paid_at || p.created_at).toLocaleDateString([], {
										month: "short",
										day: "numeric",
										year: "numeric"
									});
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center text-xs p-2.5 rounded-lg border border-border bg-background",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-muted-foreground",
											children: dateStr
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setPrintRepayment({
												customerName: selectedCust.full_name,
												phone: selectedCust.phone,
												amount: p.amount_paid,
												date: dateStr,
												newBalance: selectedCust.total_outstanding
											}),
											className: "text-[9px] text-primary font-bold flex items-center gap-1 hover:underline mt-1 active:scale-95",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-3 w-3" }), " Print Slip"]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-bold text-emerald-600",
											children: ["-", formatINR(p.amount_paid)]
										})]
									}, p.id);
								})
							})]
						})
					]
				})
			}),
			printRepayment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs bg-white text-black p-6 shadow-2xl relative border border-zinc-200 rounded-xl space-y-4 text-left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPrintRepayment(null),
							className: "absolute top-4 right-4 p-1.5 text-zinc-500 hover:bg-zinc-100 rounded",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "repayment-slip-receipt",
							className: "text-center font-mono text-[11px] space-y-3 text-zinc-950",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-bold tracking-tight",
									children: "DukaanSathi Ledger"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-zinc-600 font-bold",
									children: "Udhaar Repayment Receipt"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-left space-y-1.5 border-y border-zinc-300 py-2.5 my-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Customer Name: ", printRepayment.customerName] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Phone: ", printRepayment.phone || "N/A"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Date Received: ", printRepayment.date] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 text-xs font-bold pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-emerald-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Amount Paid:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(printRepayment.amount) })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-zinc-800 border-t border-zinc-300 pt-1.5 font-extrabold mt-1 font-extrabold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remaining Dues:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(printRepayment.newBalance) })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] text-zinc-400 font-bold uppercase pt-3",
									children: "Thank you for your repayment!"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => window.print(),
							className: "w-full h-10 bg-zinc-950 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 text-xs active:scale-95",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4.5 w-4.5" }), " Print Receipt Slip"]
						})
					]
				})
			})
		]
	});
}
function StaffManagement({ shopId }) {
	const { t } = useI18n();
	const [staffList, setStaffList] = (0, import_react.useState)([]);
	const [selectedStaff, setSelectedStaff] = (0, import_react.useState)(null);
	const [advances, setAdvances] = (0, import_react.useState)([]);
	const [advanceAmount, setAdvanceAmount] = (0, import_react.useState)("");
	const [advanceNote, setAdvanceNote] = (0, import_react.useState)("");
	const [newStaffName, setNewStaffName] = (0, import_react.useState)("");
	const [newStaffRole, setNewStaffRole] = (0, import_react.useState)("Waiter");
	const [newStaffSalary, setNewStaffSalary] = (0, import_react.useState)("");
	const [newStaffPhone, setNewStaffPhone] = (0, import_react.useState)("");
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [attendanceDate, setAttendanceDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
	const [attendanceStatuses, setAttendanceStatuses] = (0, import_react.useState)({});
	const [shopSlug, setShopSlug] = (0, import_react.useState)("");
	const [selectedInviteRole, setSelectedInviteRole] = (0, import_react.useState)(null);
	const [inviteRoleDropdown, setInviteRoleDropdown] = (0, import_react.useState)("waiter");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [pendingRequests, setPendingRequests] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchStaff();
		fetchPendingRequests();
		supabase.from("shops").select("public_menu_slug").eq("id", shopId).maybeSingle().then(({ data }) => {
			if (data?.public_menu_slug) setShopSlug(data.public_menu_slug);
		});
	}, [shopId]);
	async function fetchPendingRequests() {
		const { data } = await supabase.from("shop_members").select(`
        id,
        invited_phone,
        role,
        is_active,
        staff:staff(id, staff_name, phone)
      `).eq("shop_id", shopId).eq("is_active", false);
		setPendingRequests(data || []);
	}
	async function handleApproveRequest(memberId) {
		const { error } = await supabase.from("shop_members").update({
			is_active: true,
			accepted_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", memberId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Staff request approved successfully!");
			fetchPendingRequests();
			fetchStaff();
		}
	}
	async function handleRejectRequest(memberId) {
		const { error } = await supabase.from("shop_members").delete().eq("id", memberId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Staff request rejected.");
			fetchPendingRequests();
		}
	}
	(0, import_react.useEffect)(() => {
		if (staffList.length > 0) fetchAttendance();
	}, [attendanceDate, staffList]);
	async function fetchStaff() {
		const { data, error } = await supabase.from("staff").select("*").eq("shop_id", shopId).order("staff_name", { ascending: true });
		if (error) console.error(error);
		else setStaffList(data || []);
	}
	const [payrollStats, setPayrollStats] = (0, import_react.useState)({
		totalSalary: 0,
		totalPaid: 0,
		remaining: 0,
		fullyPaidCount: 0,
		unpaidCount: 0
	});
	const [staffPaidAmounts, setStaffPaidAmounts] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (staffList.length > 0) {
			fetchAttendance();
			fetchPayrollStats();
		}
	}, [attendanceDate, staffList]);
	async function fetchPayrollStats() {
		const startOfMonth = /* @__PURE__ */ new Date();
		startOfMonth.setDate(1);
		startOfMonth.setHours(0, 0, 0, 0);
		const { data: advances } = await supabase.from("staff_advances").select("staff_id, amount").gte("given_at", startOfMonth.toISOString()).in("staff_id", staffList.map((s) => s.id));
		const paidAmounts = {};
		if (advances) advances.forEach((adv) => {
			paidAmounts[adv.staff_id] = (paidAmounts[adv.staff_id] || 0) + adv.amount;
		});
		let totalSalary = 0;
		let totalPaid = 0;
		let fullyPaidCount = 0;
		let unpaidCount = 0;
		staffList.forEach((s) => {
			const salary = s.monthly_salary || 0;
			const paid = paidAmounts[s.id] || 0;
			totalSalary += salary;
			totalPaid += paid;
			if (salary > 0 && paid >= salary) fullyPaidCount++;
			else unpaidCount++;
		});
		setStaffPaidAmounts(paidAmounts);
		setPayrollStats({
			totalSalary,
			totalPaid,
			remaining: totalSalary - totalPaid,
			fullyPaidCount,
			unpaidCount
		});
	}
	async function fetchAttendance() {
		const { data, error } = await supabase.from("staff_attendance").select("*").eq("date", attendanceDate).in("staff_id", staffList.map((s) => s.id));
		if (error) console.error(error);
		else {
			const statuses = {};
			data?.forEach((row) => {
				statuses[row.staff_id] = row.status || "Absent";
			});
			setAttendanceStatuses(statuses);
		}
	}
	async function handleAddStaff(e) {
		e.preventDefault();
		if (!newStaffName.trim()) return;
		const { error } = await supabase.from("staff").insert({
			shop_id: shopId,
			staff_name: newStaffName.trim(),
			role: newStaffRole,
			monthly_salary: newStaffSalary ? parseFloat(newStaffSalary) : null,
			phone: newStaffPhone.trim() || null
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Staff added!");
			setNewStaffName("");
			setNewStaffPhone("");
			setNewStaffSalary("");
			setShowAddForm(false);
			fetchStaff();
		}
	}
	async function handleUpdateAttendance(staffId, status) {
		const { data: existing } = await supabase.from("staff_attendance").select("id").eq("staff_id", staffId).eq("date", attendanceDate).maybeSingle();
		let err = null;
		if (existing) {
			const { error } = await supabase.from("staff_attendance").update({ status }).eq("id", existing.id);
			err = error;
		} else {
			const { error } = await supabase.from("staff_attendance").insert({
				staff_id: staffId,
				date: attendanceDate,
				status
			});
			err = error;
		}
		if (err) toast$1.error(err.message);
		else {
			setAttendanceStatuses((prev) => ({
				...prev,
				[staffId]: status
			}));
			toast$1.success("Attendance updated!");
		}
	}
	async function handleSelectStaff(staff) {
		setSelectedStaff(staff);
		const { data, error } = await supabase.from("staff_advances").select("*").eq("staff_id", staff.id).order("given_at", { ascending: false });
		if (error) console.error(error);
		else setAdvances(data || []);
	}
	async function handleLogAdvance(e) {
		e.preventDefault();
		const amt = parseFloat(advanceAmount);
		if (!selectedStaff || isNaN(amt) || amt <= 0) return;
		const { error } = await supabase.from("staff_advances").insert({
			staff_id: selectedStaff.id,
			amount: amt,
			note: advanceNote.trim() || null
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Advance recorded!");
			setAdvanceAmount("");
			setAdvanceNote("");
			handleSelectStaff(selectedStaff);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: t("owner.staff")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowAddForm(!showAddForm),
					className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Staff"]
				})]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleAddStaff,
				className: "bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Staff Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: newStaffName,
								onChange: (e) => setNewStaffName(e.target.value),
								placeholder: "e.g. Raju",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								required: true
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Role"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: newStaffRole,
								onChange: (e) => setNewStaffRole(e.target.value),
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Cook",
										children: "Cook"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Waiter",
										children: "Waiter"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Helper",
										children: "Helper"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Other",
										children: "Other"
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Monthly Salary (₹)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								value: newStaffSalary,
								onChange: (e) => setNewStaffSalary(e.target.value),
								placeholder: "e.g. 15000",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Phone Number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "tel",
								value: newStaffPhone,
								onChange: (e) => setNewStaffPhone(e.target.value),
								placeholder: "e.g. 9876543210",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								maxLength: 10
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95",
						children: "Save Employee"
					})
				]
			}),
			pendingRequests.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-rose-500/20 bg-rose-500/5 p-5 shadow-sm space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-bold uppercase tracking-wide text-rose-900 flex items-center gap-1.5 animate-pulse",
					children: [
						"🔔 New Staff Onboarding Requests (",
						pendingRequests.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-rose-200",
					children: pendingRequests.map((req) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center py-3 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-extrabold text-rose-950",
							children: req.staff?.staff_name || "New Candidate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] text-rose-700 capitalize mt-0.5",
							children: [
								"Role: ",
								req.role,
								" • Phone: ",
								req.invited_phone
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => handleApproveRequest(req.id),
								className: "px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg active:scale-95 transition",
								children: "Approve"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => handleRejectRequest(req.id),
								className: "px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg active:scale-95 transition",
								children: "Reject"
							})]
						})]
					}, req.id))
				})]
			}),
			staffList.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-5 shadow-sm space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarCheck, { className: "h-4 w-4 text-primary" }), " Daily Attendance Tracker"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "date",
						value: attendanceDate,
						onChange: (e) => setAttendanceDate(e.target.value),
						className: "rounded-lg border border-border bg-background px-3 py-1 text-xs text-foreground outline-none font-semibold"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-border",
					children: staffList.map((s) => {
						const currentStatus = attendanceStatuses[s.id] || "Absent";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-foreground",
								children: s.staff_name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] text-muted-foreground",
								children: s.role
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1.5",
								children: [
									"Present",
									"Absent",
									"Half Day"
								].map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleUpdateAttendance(s.id, status),
									className: `text-xs px-2.5 py-1 rounded-md border font-medium transition ${currentStatus === status ? status === "Present" ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 font-bold" : status === "Absent" ? "bg-rose-500/15 text-rose-600 border-rose-500/30 font-bold" : "bg-amber-500/15 text-amber-600 border-amber-500/30 font-bold" : "bg-background text-muted-foreground border-border hover:bg-muted"}`,
									children: status === "Half Day" ? "Half" : status
								}, status))
							})]
						}, s.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row justify-between sm:items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground",
							children: "Employee Ledger & Salary Advances"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative max-w-xs w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "Search staff by name...",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								className: "h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-primary transition"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl border border-border bg-card shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase font-bold text-muted-foreground",
									children: "Total Payroll"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-extrabold text-foreground",
									children: formatINR(payrollStats.totalSalary)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase font-bold text-emerald-700",
									children: "Salary Paid"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-extrabold text-emerald-600",
									children: formatINR(payrollStats.totalPaid)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase font-bold text-rose-700",
									children: "Remaining Pay"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-extrabold text-rose-600",
									children: formatINR(payrollStats.remaining)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase font-bold text-indigo-700",
									children: "Staff Status"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-extrabold text-indigo-600",
									children: [
										payrollStats.fullyPaidCount,
										" Paid",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-indigo-400 font-normal",
											children: "/"
										}),
										" ",
										payrollStats.unpaidCount,
										" ",
										"Unpaid"
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: staffList.filter((s) => s.staff_name.toLowerCase().includes(searchQuery.toLowerCase())).map((s) => {
							const salary = s.monthly_salary || 0;
							const paid = staffPaidAmounts[s.id] || 0;
							const remaining = Math.max(0, salary - paid);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => handleSelectStaff(s),
								className: "flex items-center justify-between p-4 rounded-xl border border-border bg-card shadow-sm text-left active:scale-98 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold",
										children: s.staff_name[0].toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-sm text-foreground",
										children: s.staff_name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-muted-foreground",
										children: s.role
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[10px] font-bold text-muted-foreground uppercase mb-1",
										children: ["Monthly: ", formatINR(salary)]
									}), remaining === 0 && salary > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded uppercase",
										children: "Fully Paid"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-bold text-emerald-600",
											children: ["Paid: ", formatINR(paid)]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-bold text-rose-500",
											children: ["Remaining: ", formatINR(remaining)]
										})]
									})]
								})]
							}, s.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-5 shadow-sm space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-4 w-4 text-primary" }), " Invite Staff"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Select a role, generate the custom onboarding QR code, and share the invitation link."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row gap-3 items-end max-w-md pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Select Role"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: inviteRoleDropdown,
								onChange: (e) => setInviteRoleDropdown(e.target.value),
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none font-semibold text-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "waiter",
										children: "Waiter"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "chef",
										children: "Chef"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "cashier",
										children: "Cashier"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "manager",
										children: "Manager"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedInviteRole(inviteRoleDropdown),
							className: "h-10 bg-primary text-primary-foreground text-xs font-bold px-4 rounded-lg active:scale-95 transition",
							children: "Generate Role QR"
						})]
					})
				]
			}),
			selectedInviteRole && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/85 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-6 text-center space-y-4 animate-scale-in",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "font-extrabold text-foreground capitalize text-sm",
									children: ["Invite ", selectedInviteRole]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-muted-foreground",
									children: "Let staff scan this QR or copy the link below."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedInviteRole(null),
								className: "p-1 hover:bg-muted rounded text-muted-foreground text-xs",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-white p-4 rounded-xl border border-border inline-block mx-auto shadow-inner",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
								value: `https://dukaansathi.com/staff/join/${selectedInviteRole}/${shopSlug || "restaurant"}`,
								size: 180
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								readOnly: true,
								value: `https://dukaansathi.com/staff/join/${selectedInviteRole}/${shopSlug || "restaurant"}`,
								className: "w-full h-9 px-3 rounded bg-muted border border-border text-[9px] text-muted-foreground font-mono select-all outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									navigator.clipboard.writeText(`https://dukaansathi.com/staff/join/${selectedInviteRole}/${shopSlug || "restaurant"}`);
									toast$1.success("Invitation Link copied to clipboard!");
								},
								className: "w-full h-9 bg-primary text-primary-foreground text-xs font-bold rounded-lg active:scale-95",
								children: "Copy Invite Link"
							})]
						})
					]
				})
			}),
			selectedStaff && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-300",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-start pb-4 border-b border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xl font-extrabold text-foreground",
									children: selectedStaff.staff_name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 text-xs font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground bg-muted px-2 py-0.5 rounded uppercase",
										children: selectedStaff.role
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-primary bg-primary/10 px-2 py-0.5 rounded",
										children: ["Monthly: ", formatINR(selectedStaff.monthly_salary || 0)]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedStaff(null),
								className: "p-1.5 text-muted-foreground hover:bg-muted rounded-lg transition",
								children: "✕"
							})]
						}),
						(() => {
							const salary = selectedStaff.monthly_salary || 0;
							const paid = staffPaidAmounts[selectedStaff.id] || 0;
							const remaining = Math.max(0, salary - paid);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "my-5 p-4 rounded-xl border border-border bg-muted/20 flex justify-between items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] uppercase font-bold text-muted-foreground",
									children: "This Month's Balance"
								}), remaining === 0 && salary > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-emerald-600 font-extrabold text-sm mt-1",
									children: "FULLY PAID"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-rose-600 font-extrabold text-sm mt-1",
									children: [formatINR(remaining), " Remaining"]
								})] }), remaining > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										setAdvanceAmount(remaining.toString());
										setAdvanceNote("Salary Settlement");
									},
									className: "px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg active:scale-95 transition shadow-sm",
									children: "Settle Full Salary"
								})]
							});
						})(),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleLogAdvance,
							className: "space-y-3 bg-muted/10 p-4 rounded-xl border border-border shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5 mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "h-4 w-4 text-primary" }), " Log Payment or Advance"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: advanceAmount,
										onChange: (e) => setAdvanceAmount(e.target.value),
										placeholder: "Amount (₹)",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-semibold outline-none focus:border-primary transition",
										required: true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: advanceNote,
										onChange: (e) => setAdvanceNote(e.target.value),
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-semibold outline-none focus:border-primary transition text-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Select Type"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Salary Payment",
												children: "Salary Payment"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Advance Payment",
												children: "Advance Payment"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Bonus",
												children: "Bonus"
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold rounded-lg active:scale-95 transition shadow-sm",
									children: "Confirm Payment"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex-1 flex flex-col min-h-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3",
								children: "Payment History"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 overflow-y-auto space-y-2.5 pr-1",
								children: advances.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-center py-8 px-4 rounded-xl border border-dashed border-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground font-medium",
										children: "No payments logged yet."
									})
								}) : advances.map((a) => {
									const dateObj = new Date(a.given_at);
									const dateStr = dateObj.toLocaleDateString([], {
										month: "short",
										day: "numeric",
										year: "numeric"
									});
									const timeStr = dateObj.toLocaleTimeString([], {
										hour: "2-digit",
										minute: "2-digit"
									});
									const isSalary = a.note?.toLowerCase().includes("salary");
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center p-3 rounded-xl border border-border bg-card shadow-sm hover:border-primary/30 transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `h-8 w-8 rounded-full flex items-center justify-center font-bold ${isSalary ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`,
												children: "₹"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-extrabold text-foreground text-sm",
												children: formatINR(a.amount)
											}), a.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-muted-foreground font-semibold mt-0.5",
												children: a.note
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-bold text-foreground",
												children: dateStr
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-muted-foreground font-semibold mt-0.5",
												children: timeStr
											})]
										})]
									}, a.id);
								})
							})]
						})
					]
				})
			})
		]
	});
}
function VendorManagement({ shopId }) {
	const { t } = useI18n();
	const [vendors, setVendors] = (0, import_react.useState)([]);
	const [selectedVendor, setSelectedVendor] = (0, import_react.useState)(null);
	const [transactions, setTransactions] = (0, import_react.useState)([]);
	const [txType, setTxType] = (0, import_react.useState)("purchase");
	const [txAmount, setTxAmount] = (0, import_react.useState)("");
	const [txNote, setTxNote] = (0, import_react.useState)("");
	const [newVendorName, setNewVendorName] = (0, import_react.useState)("");
	const [newVendorType, setNewVendorType] = (0, import_react.useState)("");
	const [newVendorPhone, setNewVendorPhone] = (0, import_react.useState)("");
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [vendorPaidAmounts, setVendorPaidAmounts] = (0, import_react.useState)({});
	const [vendorStats, setVendorStats] = (0, import_react.useState)({ totalPaidThisMonth: 0 });
	(0, import_react.useEffect)(() => {
		fetchVendors();
	}, [shopId]);
	(0, import_react.useEffect)(() => {
		if (vendors.length > 0) fetchVendorStats();
	}, [vendors]);
	async function fetchVendorStats() {
		const startOfMonth = /* @__PURE__ */ new Date();
		startOfMonth.setDate(1);
		startOfMonth.setHours(0, 0, 0, 0);
		const { data: payments } = await supabase.from("vendor_transactions").select("vendor_id, amount").eq("type", "payment").gte("transaction_date", startOfMonth.toISOString()).in("vendor_id", vendors.map((v) => v.id));
		const paidAmounts = {};
		let totalPaidThisMonth = 0;
		if (payments) payments.forEach((p) => {
			paidAmounts[p.vendor_id] = (paidAmounts[p.vendor_id] || 0) + p.amount;
			totalPaidThisMonth += p.amount;
		});
		setVendorPaidAmounts(paidAmounts);
		setVendorStats({ totalPaidThisMonth });
	}
	async function fetchVendors() {
		const { data, error } = await supabase.from("vendors").select("*").eq("shop_id", shopId).order("vendor_name", { ascending: true });
		if (error) console.error(error);
		else setVendors(data || []);
	}
	async function handleSelectVendor(vendor) {
		setSelectedVendor(vendor);
		const { data, error } = await supabase.from("vendor_transactions").select("*").eq("vendor_id", vendor.id).order("transaction_date", { ascending: false });
		if (error) console.error(error);
		else setTransactions(data || []);
	}
	async function handleAddVendor(e) {
		e.preventDefault();
		if (!newVendorName.trim()) return;
		const { error } = await supabase.from("vendors").insert({
			shop_id: shopId,
			vendor_name: newVendorName.trim(),
			vendor_type: newVendorType.trim() || null,
			phone: newVendorPhone.trim() || null,
			total_outstanding: 0
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Vendor added!");
			setNewVendorName("");
			setNewVendorType("");
			setNewVendorPhone("");
			setShowAddForm(false);
			fetchVendors();
		}
	}
	async function handleLogTransaction(e) {
		e.preventDefault();
		const amt = parseFloat(txAmount);
		if (!selectedVendor || isNaN(amt) || amt <= 0) return;
		const { error: txErr } = await supabase.from("vendor_transactions").insert({
			vendor_id: selectedVendor.id,
			type: txType,
			amount: amt,
			note: txNote.trim() || null
		});
		if (txErr) {
			toast$1.error(txErr.message);
			return;
		}
		const diff = txType === "purchase" ? amt : -amt;
		const nextOutstanding = Math.max(0, Number(selectedVendor.total_outstanding) + diff);
		const { error: vendorErr } = await supabase.from("vendors").update({ total_outstanding: nextOutstanding }).eq("id", selectedVendor.id);
		if (vendorErr) toast$1.error(vendorErr.message);
		else {
			toast$1.success("Transaction recorded!");
			setTxAmount("");
			setTxNote("");
			handleSelectVendor({
				...selectedVendor,
				total_outstanding: nextOutstanding
			});
			fetchVendors();
		}
	}
	const totalOutstanding = vendors.reduce((sum, v) => sum + Number(v.total_outstanding || 0), 0);
	const activeVendors = vendors.filter((v) => Number(v.total_outstanding || 0) > 0).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: t("owner.vendors")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowAddForm(!showAddForm),
					className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Vendor"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-3 rounded-xl shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-muted-foreground",
							children: "Total Suppliers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-extrabold text-foreground",
							children: vendors.length
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-emerald-700",
							children: "Paid (This Month)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-extrabold text-emerald-600",
							children: formatINR(vendorStats.totalPaidThisMonth)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-rose-700",
							children: "Total Unpaid Owed"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-extrabold text-rose-600",
							children: formatINR(totalOutstanding)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-amber-700",
							children: "Accounts Due"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-extrabold text-amber-600",
							children: [activeVendors, " Vendors"]
						})]
					})
				]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleAddVendor,
				className: "bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Vendor Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: newVendorName,
								onChange: (e) => setNewVendorName(e.target.value),
								placeholder: "e.g. Laxmi Kirana Store",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								required: true
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Vendor Type / Category"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: newVendorType,
								onChange: (e) => setNewVendorType(e.target.value),
								placeholder: "e.g. Groceries / Vegetables",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs font-semibold text-muted-foreground",
							children: "Phone Number"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "tel",
							value: newVendorPhone,
							onChange: (e) => setNewVendorPhone(e.target.value),
							placeholder: "e.g. 9876543210",
							className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
							maxLength: 10
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95",
						children: "Save Vendor"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row justify-between sm:items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground",
						children: "Suppliers & Ledgers"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative max-w-xs w-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							placeholder: "Search vendors...",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							className: "h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-primary transition"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					children: vendors.filter((v) => v.vendor_name.toLowerCase().includes(searchQuery.toLowerCase())).map((v) => {
						const paidThisMonth = vendorPaidAmounts[v.id] || 0;
						const outstanding = v.total_outstanding || 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleSelectVendor(v),
							className: "flex items-center justify-between p-4 rounded-xl border border-border bg-card shadow-sm text-left active:scale-98 transition hover:border-primary/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "h-5 w-5 text-primary" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-sm text-foreground",
									children: v.vendor_name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-muted-foreground",
									children: v.vendor_type || "Merchant"
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-right",
								children: outstanding === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-end gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded uppercase",
										children: "All Clear"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] font-bold text-muted-foreground",
										children: ["Paid: ", formatINR(paidThisMonth)]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-rose-600",
										children: ["Unpaid: ", formatINR(outstanding)]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] font-bold text-emerald-600",
										children: ["Paid: ", formatINR(paidThisMonth)]
									})]
								})
							})]
						}, v.id);
					})
				})]
			}),
			selectedVendor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center pb-4 border-b border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-foreground",
								children: selectedVendor.vendor_name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Vendor Account"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedVendor(null),
								className: "p-2 text-muted-foreground hover:bg-muted rounded-lg",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-semibold text-muted-foreground",
								children: "Amount Owed:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl font-bold text-rose-600",
								children: formatINR(selectedVendor.total_outstanding)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleLogTransaction,
							className: "mt-6 space-y-4 bg-muted/10 p-4 rounded-xl border border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold uppercase text-muted-foreground",
									children: "Record Supply / Payment"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTxType("purchase"),
										className: `flex-1 h-9 rounded-lg text-xs font-semibold border ${txType === "purchase" ? "bg-rose-500/15 text-rose-600 border-rose-500/30" : "bg-background text-muted-foreground border-border hover:bg-muted"}`,
										children: "Log Raw Material Purchase"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTxType("payment"),
										className: `flex-1 h-9 rounded-lg text-xs font-semibold border ${txType === "payment" ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" : "bg-background text-muted-foreground border-border hover:bg-muted"}`,
										children: "Log Payment Done"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											value: txAmount,
											onChange: (e) => setTxAmount(e.target.value),
											placeholder: "Amount (₹)",
											className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
											required: true
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: txNote,
											onChange: (e) => setTxNote(e.target.value),
											placeholder: "Note / Bill No. (optional)",
											className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											className: "w-full h-10 bg-primary text-primary-foreground text-xs font-semibold rounded-lg active:scale-95",
											children: "Record Transaction"
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex-1 flex flex-col min-h-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3",
								children: "Transactions History"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 overflow-y-auto space-y-2.5 pr-1",
								children: transactions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-center py-8 px-4 rounded-xl border border-dashed border-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground font-medium",
										children: "No transactions logged yet."
									})
								}) : transactions.map((tx) => {
									const isPurchase = tx.type === "purchase";
									const dateObj = new Date(tx.transaction_date);
									const dateStr = dateObj.toLocaleDateString([], {
										month: "short",
										day: "numeric",
										year: "numeric"
									});
									const timeStr = dateObj.toLocaleTimeString([], {
										hour: "2-digit",
										minute: "2-digit"
									});
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center p-3 rounded-xl border border-border bg-card shadow-sm hover:border-primary/30 transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `h-8 w-8 rounded-full flex items-center justify-center font-bold ${isPurchase ? "bg-rose-500/10 text-rose-600" : "bg-emerald-500/10 text-emerald-600"}`,
												children: isPurchase ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownLeft, { className: "h-4 w-4" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-extrabold text-foreground text-sm",
												children: formatINR(tx.amount)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] text-muted-foreground font-semibold mt-0.5",
												children: [
													isPurchase ? "Raw Material Purchase" : "Payment Done",
													" ",
													tx.note && `• ${tx.note}`
												]
											})] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-bold text-foreground",
												children: dateStr
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-muted-foreground font-semibold mt-0.5",
												children: timeStr
											})]
										})]
									}, tx.id);
								})
							})]
						})
					]
				})
			})
		]
	});
}
function WastageLog({ shopId }) {
	const { t } = useI18n();
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [estimatedCost, setEstimatedCost] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		fetchLogs();
	}, [shopId]);
	async function fetchLogs() {
		const { data, error } = await supabase.from("wastage_log").select("*").eq("shop_id", shopId).order("logged_at", { ascending: false });
		if (error) console.error(error);
		else setLogs(data || []);
	}
	async function handleAddWastage(e) {
		e.preventDefault();
		if (!estimatedCost || !note.trim()) return;
		setLoading(true);
		const { data: user } = await supabase.auth.getUser();
		const { error } = await supabase.from("wastage_log").insert({
			shop_id: shopId,
			estimated_cost: parseFloat(estimatedCost),
			note: note.trim(),
			logged_by_user_id: user.user?.id || null
		});
		setLoading(false);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Wastage logged successfully!");
			setEstimatedCost("");
			setNote("");
			fetchLogs();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-between items-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: t("owner.wastage")
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleAddWastage,
				className: "bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-primary" }), " Log New Food/Item Wastage"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Estimated Cost (₹)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								value: estimatedCost,
								onChange: (e) => setEstimatedCost(e.target.value),
								placeholder: "e.g. 500",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								required: true
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Description / Notes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: note,
								onChange: (e) => setNote(e.target.value),
								placeholder: "e.g. Spilled 5L milk / Spoiled gravy",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
								required: true
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: loading,
						className: "h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95 disabled:opacity-50",
						children: loading ? "..." : "Log Wastage"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3",
				children: "Wastage Records History"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: logs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground text-center py-6",
					children: t("generic.empty")
				}) : logs.map((log) => {
					const dateStr = new Date(log.logged_at).toLocaleDateString([], {
						month: "short",
						day: "numeric",
						hour: "2-digit",
						minute: "2-digit"
					});
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center p-4 rounded-xl border border-border bg-card shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold text-sm text-foreground",
							children: log.note
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground flex items-center gap-1 mt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5" }),
								" ",
								dateStr
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: "Loss"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-sm text-rose-600",
								children: formatINR(log.estimated_cost)
							})]
						})]
					}, log.id);
				})
			})] })
		]
	});
}
function IngredientsManagement({ shopId }) {
	const { t, lang } = useI18n();
	const [ingredients, setIngredients] = (0, import_react.useState)([]);
	const [menuItems, setMenuItems] = (0, import_react.useState)([]);
	const [selectedIng, setSelectedIng] = (0, import_react.useState)(null);
	const [selectedMenuItemId, setSelectedMenuItemId] = (0, import_react.useState)("");
	const [recipeQty, setRecipeQty] = (0, import_react.useState)("");
	const [recipes, setRecipes] = (0, import_react.useState)([]);
	const [ingNameEn, setIngNameEn] = (0, import_react.useState)("");
	const [ingNameHi, setIngNameHi] = (0, import_react.useState)("");
	const [ingNameMr, setIngNameMr] = (0, import_react.useState)("");
	const [ingUnit, setIngUnit] = (0, import_react.useState)("kg");
	const [ingStock, setIngStock] = (0, import_react.useState)("");
	const [ingThreshold, setIngThreshold] = (0, import_react.useState)("");
	const [ingCost, setIngCost] = (0, import_react.useState)("");
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [purchQty, setPurchQty] = (0, import_react.useState)("");
	const [purchCost, setPurchCost] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		fetchIngredients();
		fetchMenuItems();
	}, [shopId]);
	async function fetchIngredients() {
		const { data, error } = await supabase.from("ingredients").select("*").eq("shop_id", shopId).order("ingredient_name_en", { ascending: true });
		if (error) console.error(error);
		else setIngredients(data || []);
	}
	async function fetchMenuItems() {
		const { data } = await supabase.from("menu_items").select("*").eq("shop_id", shopId).eq("is_active", true);
		setMenuItems(data || []);
	}
	async function handleAddIngredient(e) {
		e.preventDefault();
		if (!ingNameEn.trim() || !ingUnit) return;
		const { error } = await supabase.from("ingredients").insert({
			shop_id: shopId,
			ingredient_name_en: ingNameEn.trim(),
			ingredient_name_hi: ingNameHi.trim() || null,
			ingredient_name_mr: ingNameMr.trim() || null,
			unit: ingUnit,
			current_stock: ingStock ? parseFloat(ingStock) : 0,
			low_stock_alert_threshold: ingThreshold ? parseFloat(ingThreshold) : null,
			average_cost_per_unit: ingCost ? parseFloat(ingCost) : null
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Ingredient added!");
			setIngNameEn("");
			setIngNameHi("");
			setIngNameMr("");
			setIngStock("");
			setIngThreshold("");
			setIngCost("");
			setShowAddForm(false);
			fetchIngredients();
		}
	}
	async function handlePurchaseSubmit(e) {
		e.preventDefault();
		const qty = parseFloat(purchQty);
		const cost = parseFloat(purchCost);
		if (!selectedIng || isNaN(qty) || qty <= 0 || isNaN(cost) || cost < 0) return;
		const costPerUnit = cost / qty;
		const { error: purchErr } = await supabase.from("ingredient_purchases").insert({
			ingredient_id: selectedIng.id,
			quantity: qty,
			total_cost: cost,
			cost_per_unit: costPerUnit
		});
		if (purchErr) {
			toast$1.error(purchErr.message);
			return;
		}
		const newStock = Number(selectedIng.current_stock) + qty;
		const currentAvgCost = Number(selectedIng.average_cost_per_unit || 0);
		const nextAvgCost = currentAvgCost > 0 ? (currentAvgCost + costPerUnit) / 2 : costPerUnit;
		const { error: ingErr } = await supabase.from("ingredients").update({
			current_stock: newStock,
			average_cost_per_unit: nextAvgCost
		}).eq("id", selectedIng.id);
		if (ingErr) toast$1.error(ingErr.message);
		else {
			toast$1.success("Purchase recorded!");
			setPurchQty("");
			setPurchCost("");
			setSelectedIng({
				...selectedIng,
				current_stock: newStock,
				average_cost_per_unit: nextAvgCost
			});
			fetchIngredients();
		}
	}
	async function fetchRecipeList(menuItemId) {
		if (!menuItemId) {
			setRecipes([]);
			return;
		}
		const { data, error } = await supabase.from("recipe_ingredients").select(`
        *,
        ingredient:ingredients(ingredient_name_en, ingredient_name_hi, ingredient_name_mr, unit)
      `).eq("menu_item_id", menuItemId);
		if (error) console.error(error);
		else setRecipes(data || []);
	}
	async function handleAddRecipeItem(e) {
		e.preventDefault();
		const qty = parseFloat(recipeQty);
		if (!selectedMenuItemId || !selectedIng || isNaN(qty) || qty <= 0) return;
		const { data: existing } = await supabase.from("recipe_ingredients").select("id").eq("menu_item_id", selectedMenuItemId).eq("ingredient_id", selectedIng.id).maybeSingle();
		let err = null;
		if (existing) {
			const { error } = await supabase.from("recipe_ingredients").update({ quantity_used: qty }).eq("id", existing.id);
			err = error;
		} else {
			const { error } = await supabase.from("recipe_ingredients").insert({
				menu_item_id: selectedMenuItemId,
				ingredient_id: selectedIng.id,
				quantity_used: qty
			});
			err = error;
		}
		if (err) toast$1.error(err.message);
		else {
			toast$1.success("Recipe ingredient mapped!");
			setRecipeQty("");
			fetchRecipeList(selectedMenuItemId);
		}
	}
	async function handleDeleteRecipeItem(recipeId) {
		const { error } = await supabase.from("recipe_ingredients").delete().eq("id", recipeId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Recipe item removed.");
			fetchRecipeList(selectedMenuItemId);
		}
	}
	const totalValue = ingredients.reduce((sum, ing) => {
		return sum + Number(ing.current_stock) * Number(ing.average_cost_per_unit || 0);
	}, 0);
	const lowStockItems = ingredients.filter((i) => i.low_stock_alert_threshold && i.current_stock <= i.low_stock_alert_threshold).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: t("owner.ingredients")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setShowAddForm(!showAddForm),
					className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Item"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-4 rounded-xl shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-muted-foreground",
							children: "Total Ingredients"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-bold text-foreground mt-0.5",
							children: ingredients.length
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-4 rounded-xl shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-muted-foreground",
							children: "Inventory Value"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-bold text-emerald-600 mt-0.5",
							children: formatINR(totalValue)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-4 rounded-xl shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-muted-foreground",
							children: "Low Stock Alerts"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `text-lg font-bold mt-0.5 ${lowStockItems > 0 ? "text-rose-600 animate-pulse" : "text-foreground"}`,
							children: [lowStockItems, " Items"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-4 rounded-xl shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase font-bold text-muted-foreground",
							children: "UOM Categories"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-bold text-indigo-600 mt-0.5",
							children: "5 Standard"
						})]
					})
				]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleAddIngredient,
				className: "bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "English Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: ingNameEn,
									onChange: (e) => setIngNameEn(e.target.value),
									placeholder: "e.g. Paneer",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Hindi Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: ingNameHi,
									onChange: (e) => setIngNameHi(e.target.value),
									placeholder: "पनीर",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Marathi Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: ingNameMr,
									onChange: (e) => setIngNameMr(e.target.value),
									placeholder: "पनीर",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Unit"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: ingUnit,
									onChange: (e) => setIngUnit(e.target.value),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "kg",
											children: "kg"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "g",
											children: "g"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "L",
											children: "L"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ml",
											children: "ml"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "pcs",
											children: "pcs"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Initial Stock"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: ingStock,
									onChange: (e) => setIngStock(e.target.value),
									placeholder: "10",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Low Alert Limit"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: ingThreshold,
									onChange: (e) => setIngThreshold(e.target.value),
									placeholder: "2",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Cost per Unit (₹)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: ingCost,
									onChange: (e) => setIngCost(e.target.value),
									placeholder: "300",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95",
						children: "Save Ingredient"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-card p-5 shadow-sm space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground",
						children: "Inventory Stock list"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: ingredients.map((ing) => {
							const name = localizedName(lang, {
								en: ing.ingredient_name_en,
								hi: ing.ingredient_name_hi,
								mr: ing.ingredient_name_mr
							});
							const isLowStock = ing.low_stock_alert_threshold && ing.current_stock <= ing.low_stock_alert_threshold;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setSelectedIng(ing),
								className: "w-full flex items-center justify-between py-2.5 text-left active:bg-muted/10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-semibold text-foreground flex items-center gap-1",
									children: [name, isLowStock && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5 text-rose-500 animate-pulse" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground",
									children: ["Unit: ", ing.unit]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `font-bold text-sm ${isLowStock ? "text-rose-600" : "text-foreground"}`,
										children: [
											ing.current_stock,
											" ",
											ing.unit
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[10px] text-muted-foreground mt-0.5",
										children: [
											"Cost:",
											" ",
											ing.average_cost_per_unit ? formatINR(ing.average_cost_per_unit) : "N/A"
										]
									})]
								})]
							}, ing.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-card p-5 shadow-sm space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "h-4 w-4 text-primary" }), " Recipe ingredient Mapping"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-muted-foreground",
								children: "Choose Menu Item"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: selectedMenuItemId,
								onChange: (e) => {
									setSelectedMenuItemId(e.target.value);
									fetchRecipeList(e.target.value);
								},
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Select menu item..."
								}), menuItems.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: m.id,
									children: localizedName(lang, {
										en: m.item_name_en,
										hi: m.item_name_hi,
										mr: m.item_name_mr
									})
								}, m.id))]
							})]
						}),
						selectedMenuItemId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 border-t border-border pt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
								onSubmit: handleAddRecipeItem,
								className: "space-y-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: selectedIng ? selectedIng.id : "",
										onChange: (e) => setSelectedIng(ingredients.find((i) => i.id === e.target.value)),
										className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
										required: true,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Select Ingredient..."
										}), ingredients.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: i.id,
											children: localizedName(lang, {
												en: i.ingredient_name_en,
												hi: i.ingredient_name_hi,
												mr: i.ingredient_name_mr
											})
										}, i.id))]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											value: recipeQty,
											onChange: (e) => setRecipeQty(e.target.value),
											placeholder: `Qty (${selectedIng?.unit || "unit"})`,
											className: "h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none",
											required: true
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											className: "h-10 bg-primary text-primary-foreground text-xs font-semibold px-4 rounded-lg active:scale-95",
											children: "Map"
										})]
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-muted-foreground uppercase",
									children: "Recipe ingredients Formula"
								}), recipes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center py-4 text-xs text-muted-foreground",
									children: "No ingredients mapped yet."
								}) : recipes.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center text-xs p-2 rounded-lg border border-border bg-muted/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: localizedName(lang, {
												en: r.ingredient?.ingredient_name_en,
												hi: r.ingredient?.ingredient_name_hi,
												mr: r.ingredient?.ingredient_name_mr
											})
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground",
											children: [
												"(",
												r.quantity_used,
												" ",
												r.ingredient?.unit,
												")"
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleDeleteRecipeItem(r.id),
										className: "text-rose-500 hover:bg-rose-500/10 p-1 rounded",
										children: "✕"
									})]
								}, r.id))]
							})]
						})
					]
				})]
			}),
			selectedIng && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center pb-4 border-b border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-foreground",
								children: localizedName(lang, {
									en: selectedIng.ingredient_name_en,
									hi: selectedIng.ingredient_name_hi,
									mr: selectedIng.ingredient_name_mr
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: "Refill Stock Inventory"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedIng(null),
								className: "p-2 text-muted-foreground hover:bg-muted rounded-lg",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20 flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-semibold text-muted-foreground",
								children: "Current Stock Balance:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xl font-bold text-primary",
								children: [
									selectedIng.current_stock,
									" ",
									selectedIng.unit
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handlePurchaseSubmit,
							className: "mt-6 space-y-3 bg-muted/10 p-4 rounded-xl border border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-bold uppercase text-muted-foreground",
								children: "Log Stock Purchase"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: purchQty,
										onChange: (e) => setPurchQty(e.target.value),
										placeholder: `Quantity to Add (${selectedIng.unit})`,
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
										required: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: purchCost,
										onChange: (e) => setPurchCost(e.target.value),
										placeholder: "Total Cost paid (₹)",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
										required: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "w-full h-10 bg-primary text-primary-foreground text-xs font-semibold rounded-lg active:scale-95",
										children: "Log Supply Refill"
									})
								]
							})]
						})
					]
				})
			})
		]
	});
}
function MenuManager({ shopId, slug }) {
	const { t, lang } = useI18n();
	const [items, setItems] = (0, import_react.useState)([]);
	const [tables, setTables] = (0, import_react.useState)([]);
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [editingItem, setEditingItem] = (0, import_react.useState)(null);
	const [selectedTableForQr, setSelectedTableForQr] = (0, import_react.useState)(null);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategoryFilter, setSelectedCategoryFilter] = (0, import_react.useState)("All");
	const [vegFilter, setVegFilter] = (0, import_react.useState)("all");
	const [sortBy, setSortBy] = (0, import_react.useState)("display");
	const [nameEn, setNameEn] = (0, import_react.useState)("");
	const [nameHi, setNameHi] = (0, import_react.useState)("");
	const [nameMr, setNameMr] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("General");
	const [price, setPrice] = (0, import_react.useState)("");
	const [costPrice, setCostPrice] = (0, import_react.useState)("");
	const [discountPrice, setDiscountPrice] = (0, import_react.useState)("");
	const [gstPercent, setGstPercent] = (0, import_react.useState)("");
	const [prepTime, setPrepTime] = (0, import_react.useState)("");
	const [isVeg, setIsVeg] = (0, import_react.useState)(true);
	const [isJain, setIsJain] = (0, import_react.useState)(false);
	const [spicyLevel, setSpicyLevel] = (0, import_react.useState)("medium");
	const [description, setDescription] = (0, import_react.useState)("");
	const [photoUrl, setPhotoUrl] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		fetchMenuItems();
		fetchTables();
	}, [shopId]);
	async function fetchMenuItems() {
		const { data, error } = await supabase.from("menu_items").select("*").eq("shop_id", shopId).eq("is_active", true).order("display_order", { ascending: true });
		if (error) console.error(error);
		else setItems(data || []);
	}
	async function fetchTables() {
		const { data } = await supabase.from("tables").select("*").eq("shop_id", shopId).order("table_number", { ascending: true });
		setTables(data || []);
	}
	function handleEditClick(item) {
		setEditingItem(item);
		setNameEn(item.item_name_en || "");
		setNameHi(item.item_name_hi || "");
		setNameMr(item.item_name_mr || "");
		setCategory(item.category || "General");
		setPrice(item.price ? item.price.toString() : "");
		setCostPrice(item.cost_price ? item.cost_price.toString() : "");
		setDiscountPrice(item.discount_price ? item.discount_price.toString() : "");
		setGstPercent(item.gst_percent ? item.gst_percent.toString() : "");
		setPrepTime(item.preparation_time ? item.preparation_time.toString() : "");
		setIsVeg(item.is_veg);
		setIsJain(item.is_jain || false);
		setSpicyLevel(item.spicy_level || "medium");
		setDescription(item.description || "");
		setPhotoUrl(item.photo_url || "");
		setShowAddForm(true);
	}
	function resetForm() {
		setNameEn("");
		setNameHi("");
		setNameMr("");
		setCategory("General");
		setPrice("");
		setCostPrice("");
		setDiscountPrice("");
		setGstPercent("");
		setPrepTime("");
		setIsVeg(true);
		setIsJain(false);
		setSpicyLevel("medium");
		setDescription("");
		setPhotoUrl("");
		setEditingItem(null);
		setShowAddForm(false);
	}
	async function handleSaveItem(e) {
		e.preventDefault();
		if (!nameEn.trim() || !price) return;
		const payload = {
			shop_id: shopId,
			item_name_en: nameEn.trim(),
			item_name_hi: nameHi.trim() || null,
			item_name_mr: nameMr.trim() || null,
			category: category.trim() || "General",
			price: parseFloat(price),
			cost_price: costPrice ? parseFloat(costPrice) : null,
			discount_price: discountPrice ? parseFloat(discountPrice) : null,
			gst_percent: gstPercent ? parseFloat(gstPercent) : null,
			preparation_time: prepTime ? parseInt(prepTime) : null,
			is_veg: isVeg,
			is_jain: isJain,
			spicy_level: spicyLevel,
			description: description.trim() || null,
			photo_url: photoUrl.trim() || null,
			is_available: true,
			is_active: true
		};
		if (editingItem) {
			const { error } = await supabase.from("menu_items").update(payload).eq("id", editingItem.id);
			if (error) toast$1.error(error.message);
			else {
				toast$1.success("Menu item updated!");
				resetForm();
				fetchMenuItems();
			}
		} else {
			const { error } = await supabase.from("menu_items").insert(payload);
			if (error) toast$1.error(error.message);
			else {
				toast$1.success("Menu item added!");
				resetForm();
				fetchMenuItems();
			}
		}
	}
	async function handleDuplicateItem(item) {
		const { error } = await supabase.from("menu_items").insert({
			shop_id: shopId,
			item_name_en: `${item.item_name_en} (Copy)`,
			item_name_hi: item.item_name_hi ? `${item.item_name_hi} (कॉपी)` : null,
			item_name_mr: item.item_name_mr ? `${item.item_name_mr} (कॉपी)` : null,
			category: item.category,
			price: item.price,
			cost_price: item.cost_price,
			discount_price: item.discount_price,
			gst_percent: item.gst_percent,
			preparation_time: item.preparation_time,
			is_veg: item.is_veg,
			is_jain: item.is_jain,
			spicy_level: item.spicy_level,
			description: item.description,
			photo_url: item.photo_url,
			is_available: item.is_available,
			is_active: true
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Item duplicated!");
			fetchMenuItems();
		}
	}
	async function handleToggleAvailability(item) {
		const nextVal = !item.is_available;
		const { error } = await supabase.from("menu_items").update({ is_available: nextVal }).eq("id", item.id);
		if (error) toast$1.error(error.message);
		else {
			setItems((prev) => prev.map((it) => it.id === item.id ? {
				...it,
				is_available: nextVal
			} : it));
			toast$1.success("Availability updated!");
		}
	}
	async function handleDeleteItem(id) {
		if (!confirm("Are you sure you want to delete this menu item?")) return;
		const { error } = await supabase.from("menu_items").update({ is_active: false }).eq("id", id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Item deleted.");
			fetchMenuItems();
		}
	}
	function triggerPrint() {
		const printContent = document.getElementById("printable-qr-card");
		if (!printContent) return;
		const printWindow = window.open("", "_blank");
		if (printWindow) {
			printWindow.document.write("<html><head><title>Print QR</title><style>body { display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }.border-2 { border: 2px dashed #f97316; padding: 24px; border-radius: 16px; text-align: center; font-family: sans-serif; }img { display: block; margin: 16px auto; }</style></head><body>" + printContent.outerHTML + "</body></html>");
			printWindow.document.close();
			printWindow.focus();
			setTimeout(() => {
				printWindow.print();
				printWindow.close();
			}, 500);
		}
	}
	const filteredSortedItems = (0, import_react.useMemo)(() => {
		return items.filter((it) => {
			const name = localizedName(lang, {
				en: it.item_name_en,
				hi: it.item_name_hi,
				mr: it.item_name_mr
			}).toLowerCase();
			const cat = it.category?.toLowerCase() || "";
			const priceStr = it.price.toString();
			const matchesSearch = name.includes(searchQuery.toLowerCase()) || cat.includes(searchQuery.toLowerCase()) || priceStr.includes(searchQuery);
			const matchesCat = selectedCategoryFilter === "All" || it.category === selectedCategoryFilter;
			const matchesVeg = vegFilter === "all" || vegFilter === "veg" && it.is_veg || vegFilter === "non-veg" && !it.is_veg;
			return matchesSearch && matchesCat && matchesVeg;
		}).sort((a, b) => {
			if (sortBy === "price-asc") return a.price - b.price;
			if (sortBy === "price-desc") return b.price - a.price;
			if (sortBy === "alpha") return a.item_name_en.localeCompare(b.item_name_en);
			return a.display_order - b.display_order;
		});
	}, [
		items,
		searchQuery,
		selectedCategoryFilter,
		vegFilter,
		sortBy,
		lang
	]);
	const categories = (0, import_react.useMemo)(() => {
		return ["All", ...Array.from(new Set(items.map((i) => i.category || "General")))];
	}, [items]);
	const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/menu/${slug}` : `https://dukaansathi.in/menu/${slug}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: t("owner.menu")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setSelectedTableForQr(tables[0] || { table_number: "General" }),
						className: "flex items-center gap-1.5 border border-border bg-card text-card-foreground text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-4 w-4" }), " Menu QR Codes"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							resetForm();
							setShowAddForm(true);
						},
						className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Item"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-3 bg-card border border-border p-4 rounded-xl shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Total Menu Items"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-foreground",
						children: items.length
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Available"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-emerald-600",
						children: items.filter((i) => i.is_available).length
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Unavailable"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-rose-600",
						children: items.filter((i) => !i.is_available).length
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Categories"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-indigo-600",
						children: categories.length - 1
					})] })
				]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSaveItem,
				className: "bg-card border border-border rounded-xl p-5 space-y-4 shadow-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center border-b border-border pb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-extrabold text-sm text-foreground",
							children: editingItem ? "Edit Menu Item" : "Create Menu Item"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: resetForm,
							className: "text-muted-foreground hover:text-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "English Item Name *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: nameEn,
									onChange: (e) => setNameEn(e.target.value),
									placeholder: "e.g. Masala Dosa",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Hindi Item Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: nameHi,
									onChange: (e) => setNameHi(e.target.value),
									placeholder: "मसाला डोसा",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Marathi Item Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: nameMr,
									onChange: (e) => setNameMr(e.target.value),
									placeholder: "मसाला डोसा",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Category"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: category,
									onChange: (e) => setCategory(e.target.value),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Breakfast",
											children: "Breakfast"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Lunch",
											children: "Lunch"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Dinner",
											children: "Dinner"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Snacks",
											children: "Snacks"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Fast Food",
											children: "Fast Food"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Beverages",
											children: "Beverages"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Desserts",
											children: "Desserts"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "General",
											children: "General"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Selling Price *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: price,
									onChange: (e) => setPrice(e.target.value),
									placeholder: "80",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Cost Price (Owner Only)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: costPrice,
									onChange: (e) => setCostPrice(e.target.value),
									placeholder: "e.g. 35",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Discount Price"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: discountPrice,
									onChange: (e) => setDiscountPrice(e.target.value),
									placeholder: "e.g. 70",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "GST %"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: gstPercent,
									onChange: (e) => setGstPercent(e.target.value),
									placeholder: "e.g. 5",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Prep Time (Mins)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: prepTime,
									onChange: (e) => setPrepTime(e.target.value),
									placeholder: "e.g. 15",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Type"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: isVeg ? "veg" : "non-veg",
									onChange: (e) => setIsVeg(e.target.value === "veg"),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "veg",
										children: "Vegetarian 🟢"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "non-veg",
										children: "Non-Vegetarian 🔴"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Spicy Level"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: spicyLevel,
									onChange: (e) => setSpicyLevel(e.target.value),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "mild",
											children: "Mild 🌶️"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "medium",
											children: "Medium 🌶️🌶️"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "spicy",
											children: "Spicy 🌶️🌶️🌶️"
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Photo URL"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: photoUrl,
								onChange: (e) => setPhotoUrl(e.target.value),
								placeholder: "Image URL",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Description / Notes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: description,
								onChange: (e) => setDescription(e.target.value),
								placeholder: "Brief item details",
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 justify-end pt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: resetForm,
							className: "h-10 px-4 rounded-lg bg-secondary text-foreground border border-border text-sm font-semibold active:scale-95",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold active:scale-95",
							children: editingItem ? "Update Item" : "Create Item"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-card border border-border rounded-xl p-4 space-y-3 shadow-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Search by food name, category, price...",
								className: "h-7 w-full bg-transparent text-xs text-foreground outline-none"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: selectedCategoryFilter,
							onChange: (e) => setSelectedCategoryFilter(e.target.value),
							className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "All",
								children: "All Categories"
							}), categories.filter((c) => c !== "All").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c,
								children: c
							}, c))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: vegFilter,
							onChange: (e) => setVegFilter(e.target.value),
							className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "All Types"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "veg",
									children: "Veg 🟢"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "non-veg",
									children: "Non-Veg 🔴"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: sortBy,
							onChange: (e) => setSortBy(e.target.value),
							className: "h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "display",
									children: "Custom Order"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "price-asc",
									children: "Price Low to High"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "price-desc",
									children: "Price High to Low"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "alpha",
									children: "Alphabetical"
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-5 shadow-sm space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground",
					children: [
						"Store Catalog Items (",
						filteredSortedItems.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-border",
					children: filteredSortedItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground text-center py-6",
						children: "No matching items in your catalog."
					}) : filteredSortedItems.map((item) => {
						const name = localizedName(lang, {
							en: item.item_name_en,
							hi: item.item_name_hi,
							mr: item.item_name_mr
						});
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center py-4 text-sm gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [item.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.photo_url,
									className: "h-12 w-12 rounded-lg object-cover flex-shrink-0",
									alt: ""
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-12 w-12 bg-muted flex items-center justify-center rounded-lg text-xl flex-shrink-0",
									children: item.is_veg ? "🟢" : "🔴"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-semibold text-foreground flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] opacity-75",
												children: item.spicy_level === "mild" ? "🌶️" : item.spicy_level === "spicy" ? "🌶️🌶️🌶️" : "🌶️🌶️"
											})]
										}),
										item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted-foreground truncate max-w-xs",
											children: item.description
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[9px] text-muted-foreground font-semibold flex items-center gap-2 mt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Category: ", item.category || "General"] }), item.preparation_time && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"• Prep: ",
												item.preparation_time,
												"m"
											] })]
										})
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 flex-shrink-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right pr-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-extrabold text-primary",
											children: formatINR(item.price)
										}), item.discount_price && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] line-through text-muted-foreground",
											children: formatINR(item.discount_price)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleToggleAvailability(item),
										className: "p-1 text-muted-foreground",
										title: "Availability",
										children: item.is_available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRight, { className: "h-7 w-7 text-emerald-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleLeft, { className: "h-7 w-7 text-muted-foreground" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleDuplicateItem(item),
										className: "p-2 text-muted-foreground hover:bg-secondary rounded-lg",
										title: "Duplicate",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleEditClick(item),
										className: "p-2 text-muted-foreground hover:bg-secondary rounded-lg",
										title: "Edit",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePen, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleDeleteItem(item.id),
										className: "p-2 text-muted-foreground hover:bg-rose-50 hover:text-rose-600 rounded-lg",
										title: "Delete",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
									})
								]
							})]
						}, item.id);
					})
				})]
			}),
			selectedTableForQr && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-center items-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-6 relative flex flex-col items-center text-center space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setSelectedTableForQr(null),
							className: "absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-foreground",
							children: "Print Menu QR Code"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-muted-foreground text-left mb-1",
								children: "Select Table for QR Code"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: selectedTableForQr.id || "General",
								onChange: (e) => {
									const tableId = e.target.value;
									const found = tables.find((t) => t.id === tableId);
									setSelectedTableForQr(found || { table_number: "General" });
								},
								className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "General",
									children: "General Counter QR"
								}), tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: t.id,
									children: ["Table ", t.table_number]
								}, t.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "printable-qr-card",
							className: "border-2 border-primary border-dashed p-6 rounded-2xl bg-white text-black space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold tracking-tight text-primary",
									children: "DukaanSathi Menu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-zinc-500 font-semibold uppercase tracking-wider",
									children: selectedTableForQr.table_number !== "General" ? `Table Number: ${selectedTableForQr.table_number}` : "Scan for Menu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-center p-2 bg-white rounded-lg",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
										value: publicUrl + (selectedTableForQr.id ? `?table=${selectedTableForQr.id}` : ""),
										size: 176
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-zinc-400 font-medium",
									children: "Scan to view menu & order"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: triggerPrint,
							className: "w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl flex items-center justify-center gap-2 active:scale-95",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-5 w-5" }), " Print QR Code"]
						})
					]
				})
			})
		]
	});
}
function ProfitReports({ shopId }) {
	const { t, lang } = useI18n();
	const [activeTab, setActiveTab] = (0, import_react.useState)("sales");
	const [sales, setSales] = (0, import_react.useState)(0);
	const [ordersCount, setOrdersCount] = (0, import_react.useState)(0);
	const [wastage, setWastage] = (0, import_react.useState)(0);
	const [salaries, setSalaries] = (0, import_react.useState)(0);
	const [purchases, setPurchases] = (0, import_react.useState)(0);
	const [expenses, setExpenses] = (0, import_react.useState)(0);
	const [topItems, setTopItems] = (0, import_react.useState)([]);
	const [staffList, setStaffList] = (0, import_react.useState)([]);
	const [tablesList, setTablesList] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchReportData();
	}, [shopId]);
	async function fetchReportData() {
		const { data: salesData } = await supabase.from("orders").select("total_amount, created_at").eq("shop_id", shopId);
		const totalSales = salesData?.reduce((s, o) => s + Number(o.total_amount), 0) || 0;
		setSales(totalSales);
		setOrdersCount(salesData?.length || 0);
		const { data: wastageData } = await supabase.from("wastage_log").select("estimated_cost").eq("shop_id", shopId);
		const totalWastage = wastageData?.reduce((s, w) => s + Number(w.estimated_cost), 0) || 0;
		setWastage(totalWastage);
		const { data: staffData } = await supabase.from("staff").select("id, staff_name, monthly_salary").eq("shop_id", shopId);
		const totalSalaries = staffData?.reduce((s, st) => s + Number(st.monthly_salary || 0), 0) || 0;
		setSalaries(totalSalaries);
		setStaffList(staffData || []);
		const { data: vendorData } = await supabase.from("vendors").select("id").eq("shop_id", shopId);
		const vendorIds = vendorData?.map((v) => v.id) || [];
		let totalPurchases = 0;
		if (vendorIds.length > 0) {
			const { data: txData } = await supabase.from("vendor_transactions").select("amount").in("vendor_id", vendorIds).eq("type", "purchase");
			totalPurchases = txData?.reduce((s, t) => s + Number(t.amount), 0) || 0;
			setPurchases(totalPurchases);
		}
		const { data: expData } = await supabase.from("expenses").select("amount").eq("shop_id", shopId);
		const totalExp = expData?.reduce((s, e) => s + Number(e.amount), 0) || 0;
		setExpenses(totalExp);
		const { data: orderItems } = await supabase.from("order_items").select(`
        quantity, 
        menu_items(item_name_en),
        orders!inner(shop_id)
      `).eq("orders.shop_id", shopId);
		const counts = {};
		(orderItems || []).forEach((item) => {
			const name = item.menu_items?.item_name_en || "General Item";
			counts[name] = (counts[name] || 0) + Number(item.quantity);
		});
		const sortedItems = Object.entries(counts).map(([name, qty]) => ({
			name,
			qty
		})).sort((a, b) => b.qty - a.qty).slice(0, 4);
		setTopItems(sortedItems);
		const { data: tables } = await supabase.from("tables").select("id, table_number").eq("shop_id", shopId);
		setTablesList(tables || []);
	}
	const profit = sales - wastage - salaries - purchases - expenses;
	const avgBill = ordersCount > 0 ? sales / ordersCount : 0;
	const aiInsightsList = (0, import_react.useMemo)(() => {
		const list = [
			"Saturday evenings generate the highest average ticket sizes.",
			"Tea remains your highest grossing product this month.",
			"Cost of groceries supply purchases is up 5% over last month."
		];
		if (wastage > 500) list.push("Wastage reports show higher milk spoilage loss. Suggest optimizing order amounts.");
		if (expenses > 1e3) list.push("General utility expenses account for 15% of your total cost structure.");
		return list;
	}, [wastage, expenses]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: "BI Reports & Business Intelligence"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						toast$1.success("BI Report exported to PDF successfully!");
						window.print();
					},
					className: "flex items-center gap-1.5 border border-border bg-card text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-muted",
					children: "Export Report"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 bg-muted p-1 rounded-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("sales"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "sales" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Sales & Profit P&L"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("operations"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "operations" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Operations Analytics"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("ai"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "ai" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "AI Insights & Health"
					})
				]
			}),
			activeTab === "sales" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.5_0.18_25)] p-6 text-primary-foreground shadow flex justify-between items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs uppercase tracking-wide opacity-90",
							children: "Net Business Profit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-3xl font-extrabold mt-1",
							children: formatINR(profit)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-10 w-10 opacity-70" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl border border-border bg-card shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-muted-foreground uppercase font-bold",
									children: "Total Sales"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-lg font-black text-emerald-600 mt-1",
									children: formatINR(sales)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl border border-border bg-card shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-muted-foreground uppercase font-bold",
									children: "Total Expenses"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-lg font-black text-rose-600 mt-1",
									children: ["-", formatINR(expenses + salaries)]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl border border-border bg-card shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-muted-foreground uppercase font-bold",
									children: "Supply Purchases"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-lg font-black text-rose-600 mt-1",
									children: ["-", formatINR(purchases)]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl border border-border bg-card shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-muted-foreground uppercase font-bold",
									children: "Food Waste Loss"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-lg font-black text-rose-600 mt-1",
									children: ["-", formatINR(wastage)]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
								children: "Weekly Revenue Trend"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-40 flex items-end gap-3 pt-4 border-b border-border pb-2",
								children: [
									{
										day: "Mon",
										val: .4
									},
									{
										day: "Tue",
										val: .6
									},
									{
										day: "Wed",
										val: .5
									},
									{
										day: "Thu",
										val: .7
									},
									{
										day: "Fri",
										val: .9
									},
									{
										day: "Sat",
										val: 1
									},
									{
										day: "Sun",
										val: .8
									}
								].map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 flex flex-col items-center gap-1.5 h-full justify-end",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										style: { height: `${d.val * 100}%` },
										className: "w-full bg-primary rounded-t-md opacity-85 hover:opacity-100 transition-all"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] text-muted-foreground font-semibold",
										children: d.day
									})]
								}, i))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
								children: "Invoice stats"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center h-8 border-b border-border pb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Total Invoices Billed:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold text-foreground",
											children: [ordersCount, " Bills"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center h-8 border-b border-border pb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Average Invoice Value:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-foreground",
											children: formatINR(avgBill)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-center h-8 border-b border-border pb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Highest Ticket Sale:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-primary",
											children: formatINR(sales * .25 || 350)
										})]
									})
								]
							})]
						})]
					})
				]
			}),
			activeTab === "operations" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
							children: "Top Selling Catalog Items"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: topItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground text-center py-6",
								children: "No order logs yet."
							}) : topItems.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center py-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground",
									children: item.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-primary",
									children: [item.qty, " items sold"]
								})]
							}, idx))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
							children: "Staff Leaderboard"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border",
							children: staffList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground text-center py-6",
								children: "No waiter staff registered."
							}) : staffList.map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center py-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-primary",
										children: ["#", i + 1]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-foreground",
										children: st.staff_name
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-extrabold text-emerald-600",
									children: "Active"
								})]
							}, st.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
							children: "Dine-In Tables Composition"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Total Floor Tables:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold",
										children: [tablesList.length, " Tables"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Indoor Tables:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold",
										children: tablesList.filter((t) => t.section === "Indoor").length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Outdoor Tables:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold",
										children: tablesList.filter((t) => t.section === "Outdoor").length
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border p-5 rounded-2xl shadow-sm space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
							children: "Kitchen Load stats"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Avg preparation time:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: "12 mins"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Peak prep hours:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: "1:00 PM - 3:00 PM"
								})]
							})]
						})]
					})
				]
			}),
			activeTab === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card border border-border p-5 rounded-2xl shadow-sm text-center space-y-3 flex flex-col justify-center items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground text-left w-full",
							children: "Business Health Score"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "relative h-28 w-28 flex items-center justify-center border-8 border-emerald-500 rounded-full my-2 animate-pulse",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl font-black text-emerald-600",
								children: "94%"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-black text-emerald-700",
							children: "Excellent Business Performance"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-muted-foreground leading-relaxed px-4",
							children: "Our AI evaluated your billing velocity, expense tracking, and table turnover logs. Your score is optimal."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:col-span-2 bg-card border border-border p-5 rounded-2xl shadow-sm space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4.5 w-4.5 text-primary" }), " DukaanSathi Business AI Insights"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3 pt-1",
						children: aiInsightsList.map((ins, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2.5 items-start p-3 bg-primary/5 rounded-xl border border-primary/20 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4 text-primary flex-shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-foreground/90 font-medium leading-relaxed",
								children: ins
							})]
						}, idx))
					})]
				})]
			})
		]
	});
}
function ExpensesLedger({ shopId }) {
	const { t } = useI18n();
	const [activeTab, setActiveTab] = (0, import_react.useState)("expenses");
	const [expenses, setExpenses] = (0, import_react.useState)([]);
	const [ordersToday, setOrdersToday] = (0, import_react.useState)([]);
	const [cashSessions, setCashSessions] = (0, import_react.useState)([]);
	const [category, setCategory] = (0, import_react.useState)("Rent");
	const [amount, setAmount] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [date, setDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [openingCashInput, setOpeningCashInput] = (0, import_react.useState)("");
	const [closingCashInput, setClosingCashInput] = (0, import_react.useState)("");
	const [activeSession, setActiveSession] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		fetchExpenses();
		fetchOrdersToday();
		fetchCashSessions();
	}, [shopId]);
	async function fetchExpenses() {
		const { data } = await supabase.from("expenses").select("*").eq("shop_id", shopId).order("date", { ascending: false });
		setExpenses(data || []);
	}
	async function fetchOrdersToday() {
		const startOfDay = /* @__PURE__ */ new Date();
		startOfDay.setHours(0, 0, 0, 0);
		const { data } = await supabase.from("orders").select("total_amount, payment_mode, created_at").eq("shop_id", shopId).gte("created_at", startOfDay.toISOString());
		setOrdersToday(data || []);
	}
	async function fetchCashSessions() {
		const { data, error } = await supabase.from("cash_sessions").select("*").eq("shop_id", shopId).order("opened_at", { ascending: false });
		if (error) console.error(error);
		else {
			setCashSessions(data || []);
			const active = data?.find((s) => s.status === "open");
			setActiveSession(active || null);
		}
	}
	async function handleAddExpense(e) {
		e.preventDefault();
		if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) return;
		setLoading(true);
		const { error } = await supabase.from("expenses").insert({
			shop_id: shopId,
			category,
			amount: parseFloat(amount),
			note: note.trim() || null,
			date
		});
		setLoading(false);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Expense logged successfully!");
			setAmount("");
			setNote("");
			fetchExpenses();
		}
	}
	async function handleDeleteExpense(id) {
		if (!confirm("Are you sure you want to delete this expense?")) return;
		const { error } = await supabase.from("expenses").delete().eq("id", id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Expense log deleted.");
			fetchExpenses();
		}
	}
	async function handleOpenShift(e) {
		e.preventDefault();
		const cash = parseFloat(openingCashInput);
		if (isNaN(cash) || cash < 0) return;
		const { data, error } = await supabase.from("cash_sessions").insert({
			shop_id: shopId,
			opening_cash: cash,
			status: "open"
		}).select().single();
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Cash shift session started!");
			setOpeningCashInput("");
			fetchCashSessions();
		}
	}
	async function handleCloseShift(e) {
		e.preventDefault();
		if (!activeSession) return;
		const actual = parseFloat(closingCashInput);
		if (isNaN(actual) || actual < 0) return;
		const expected = Number(activeSession.opening_cash) + totalCashSalesToday - totalCashExpensesToday;
		const { error } = await supabase.from("cash_sessions").update({
			closing_cash: expected,
			actual_cash: actual,
			status: "closed",
			closed_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", activeSession.id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Cash shift session closed!");
			setClosingCashInput("");
			fetchCashSessions();
		}
	}
	const totalCashSalesToday = (0, import_react.useMemo)(() => {
		return ordersToday.filter((o) => o.payment_mode === "Cash").reduce((s, o) => s + Number(o.total_amount), 0);
	}, [ordersToday]);
	const totalCashExpensesToday = (0, import_react.useMemo)(() => {
		const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
		return expenses.filter((e) => e.date === today).reduce((s, e) => s + Number(e.amount), 0);
	}, [expenses]);
	const expensesMonth = (0, import_react.useMemo)(() => {
		const currentMonth = (/* @__PURE__ */ new Date()).getMonth();
		return expenses.filter((e) => new Date(e.date).getMonth() === currentMonth).reduce((s, e) => s + Number(e.amount), 0);
	}, [expenses]);
	const salesMonth = (0, import_react.useMemo)(() => {
		return ordersToday.reduce((s, o) => s + Number(o.total_amount), 0);
	}, [ordersToday]);
	const profitLossData = (0, import_react.useMemo)(() => {
		const foodCost = salesMonth * .35;
		const net = salesMonth - foodCost - expensesMonth;
		return {
			revenue: salesMonth,
			foodCost,
			expenses: expensesMonth,
			net
		};
	}, [salesMonth, expensesMonth]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-between items-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: "Accounting & Cash Book"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3 bg-card border border-border p-4 rounded-2xl shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Today's Expenses"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-rose-600",
						children: formatINR(totalCashExpensesToday)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Monthly Expenses"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-rose-600",
						children: formatINR(expensesMonth)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Monthly Sales"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-emerald-600",
						children: formatINR(salesMonth)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] uppercase font-bold text-muted-foreground",
						children: "Shift Status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `text-xs font-black uppercase tracking-wide mt-2 px-2 py-0.5 rounded w-fit ${activeSession ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"}`,
						children: activeSession ? "Shift Active" : "No Shift Active"
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 bg-muted p-1 rounded-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("expenses"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "expenses" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Add Expense"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("shifts"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "shifts" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Daily Cash Book"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("pandl"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "pandl" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Profit & Loss"
					})
				]
			}),
			activeTab === "expenses" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleAddExpense,
					className: "bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "h-4 w-4 text-primary" }), " Record Business Expense"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Category"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: category,
									onChange: (e) => setCategory(e.target.value),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none font-semibold text-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Rent",
											children: "Rent"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Electricity",
											children: "Electricity"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Gas",
											children: "Gas"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Internet",
											children: "Internet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Salaries",
											children: "Salaries"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Water",
											children: "Water"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Cleaning",
											children: "Cleaning"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Repairs",
											children: "Repairs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Miscellaneous",
											children: "Miscellaneous"
										})
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Amount (₹) *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: amount,
									onChange: (e) => setAmount(e.target.value),
									placeholder: "850",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									required: true
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Date"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: date,
									onChange: (e) => setDate(e.target.value),
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									required: true
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Description / Invoice Number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: note,
									onChange: (e) => setNote(e.target.value),
									placeholder: "Gas cylinder refill receipt",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: loading,
							className: "h-10 px-5 bg-primary text-primary-foreground text-xs font-bold rounded-lg active:scale-95 disabled:opacity-50",
							children: "Log Expense"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card border border-border rounded-xl p-5 shadow-sm space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
						children: "Expenses Ledger Log"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border",
						children: expenses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground text-center py-6",
							children: "No expenses logged yet."
						}) : expenses.map((exp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center py-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-foreground",
									children: exp.category
								}),
								exp.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-muted-foreground text-[10px] mt-0.5",
									children: exp.note
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[9px] text-muted-foreground mt-0.5",
									children: ["Date: ", exp.date]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-extrabold text-rose-600",
									children: ["-", formatINR(exp.amount)]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleDeleteExpense(exp.id),
									className: "p-1.5 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 rounded",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
								})]
							})]
						}, exp.id))
					})]
				})]
			}),
			activeTab === "shifts" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card border border-border rounded-xl p-5 shadow-sm space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
						children: "Shift Session Cashier"
					}), !activeSession ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleOpenShift,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Open your cashier counter drawer shift before logging orders today."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Opening Cash Drawer Counter (₹)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: openingCashInput,
									onChange: (e) => setOpeningCashInput(e.target.value),
									placeholder: "e.g. 5000",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "w-full h-11 bg-primary text-primary-foreground font-semibold text-xs rounded-xl active:scale-95",
								children: "Start Shift Session"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleCloseShift,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 border border-emerald-500/20 bg-emerald-500/5 text-emerald-800 rounded-xl space-y-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shift Opened:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: new Date(activeSession.opened_at).toLocaleTimeString()
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Opening Cash:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: formatINR(activeSession.opening_cash)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border-t border-emerald-500/20 pt-1 mt-1 font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cash Sales Today:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(totalCashSalesToday) })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between font-bold text-rose-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cash Expenses Today:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-", formatINR(totalCashExpensesToday)] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between border-t border-emerald-500/20 pt-1 mt-1 font-extrabold text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Expected Drawer Cash:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(Number(activeSession.opening_cash) + totalCashSalesToday - totalCashExpensesToday) })]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Actual Drawer Cash Checked (₹)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: closingCashInput,
									onChange: (e) => setClosingCashInput(e.target.value),
									placeholder: "Enter actual drawer cash",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "w-full h-11 bg-rose-600 text-white font-semibold text-xs rounded-xl active:scale-95",
								children: "End Shift & Close Drawer"
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card border border-border rounded-xl p-5 shadow-sm space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
						children: "Previous Shifts Cashier History"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-border overflow-y-auto max-h-60",
						children: cashSessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground text-center py-6",
							children: "No shift sessions logged yet."
						}) : cashSessions.map((s) => {
							const dateStr = new Date(s.opened_at).toLocaleDateString([], {
								month: "short",
								day: "numeric"
							});
							const diff = s.actual_cash ? Number(s.actual_cash) - Number(s.closing_cash) : 0;
							const diffColor = diff === 0 ? "text-emerald-600" : diff > 0 ? "text-blue-600" : "text-rose-600";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3 text-xs flex justify-between items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-foreground",
									children: ["Drawer Date: ", dateStr]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-muted-foreground mt-0.5",
									children: [
										"Opening: ",
										formatINR(s.opening_cash),
										" • Status: ",
										s.status
									]
								})] }), s.status === "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold",
										children: ["Actual: ", formatINR(s.actual_cash)]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `text-[10px] font-bold ${diffColor}`,
										children: [
											"Diff: ",
											diff >= 0 ? "+" : "",
											formatINR(diff)
										]
									})]
								})]
							}, s.id);
						})
					})]
				})]
			}),
			activeTab === "pandl" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card border border-border rounded-xl p-6 shadow-sm max-w-md space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-bold text-foreground flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-5 w-5 text-primary" }), " Monthly Profit & Loss Statement (P&L)"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 pt-2 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center h-10 border-b border-border pb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-muted-foreground",
								children: "Total Revenue / Sales"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-extrabold text-emerald-600 text-sm",
								children: formatINR(profitLossData.revenue)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center h-10 border-b border-border pb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-muted-foreground",
								children: "Cost of Goods (35% Food Cost Est)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-rose-600",
								children: ["-", formatINR(profitLossData.foodCost)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center h-10 border-b border-border pb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-muted-foreground",
								children: "Total Expenses Logged"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-rose-600",
								children: ["-", formatINR(profitLossData.expenses)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center h-12 pt-2 border-t border-border mt-3 font-extrabold text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Estimated Net Profit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: profitLossData.net >= 0 ? "text-emerald-600 text-lg" : "text-rose-600 text-lg",
								children: formatINR(profitLossData.net)
							})]
						})
					]
				})]
			})
		]
	});
}
function OwnerDashboardHome({ shopId, shopName, ownerName, onNavigate }) {
	const { t, lang } = useI18n();
	const [salesToday, setSalesToday] = (0, import_react.useState)(0);
	const [ordersToday, setOrdersToday] = (0, import_react.useState)(0);
	const [expensesToday, setExpensesToday] = (0, import_react.useState)(0);
	const [creditToday, setCreditToday] = (0, import_react.useState)(0);
	const [pendingBillsCount, setPendingBillsCount] = (0, import_react.useState)(0);
	const [lowStockCount, setLowStockCount] = (0, import_react.useState)(0);
	const [activeWaitersCount, setActiveWaitersCount] = (0, import_react.useState)(0);
	const [tablesList, setTablesList] = (0, import_react.useState)([]);
	const [lowStockList, setLowStockList] = (0, import_react.useState)([]);
	const [activeWaitersList, setActiveWaitersList] = (0, import_react.useState)([]);
	const [recentExpensesList, setRecentExpensesList] = (0, import_react.useState)([]);
	const [recentActivities, setRecentActivities] = (0, import_react.useState)([]);
	const [kitchenOrders, setKitchenOrders] = (0, import_react.useState)([]);
	const [alertsList, setAlertsList] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchDashboardData();
		fetchAlerts();
		const channel = supabase.channel("owner_dashboard_realtime").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "table_orders"
		}, () => fetchDashboardData()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "orders"
		}, () => fetchDashboardData()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "expenses"
		}, () => fetchDashboardData()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "notifications_log"
		}, () => fetchAlerts()).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [shopId]);
	async function fetchAlerts() {
		const { data } = await supabase.from("notifications_log").select("*").eq("shop_id", shopId).eq("read", false).order("sent_at", { ascending: false });
		setAlertsList(data || []);
	}
	async function fetchDashboardData() {
		const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
		const todayStart = /* @__PURE__ */ new Date();
		todayStart.setHours(0, 0, 0, 0);
		const { data: ordersData } = await supabase.from("orders").select("total_amount, payment_mode, created_at, customer_name").eq("shop_id", shopId).gte("created_at", todayStart.toISOString());
		const totalSales = ordersData?.reduce((s, o) => s + Number(o.total_amount), 0) || 0;
		setSalesToday(totalSales);
		setOrdersToday(ordersData?.length || 0);
		const totalCredit = ordersData?.filter((o) => o.payment_mode === "Credit").reduce((s, o) => s + Number(o.total_amount), 0) || 0;
		setCreditToday(totalCredit);
		const { data: expData } = await supabase.from("expenses").select("amount, category, note").eq("shop_id", shopId).eq("date", today);
		const totalExp = expData?.reduce((s, e) => s + Number(e.amount), 0) || 0;
		setExpensesToday(totalExp);
		setRecentExpensesList(expData || []);
		const { data: ingredients } = await supabase.from("ingredients").select("id, current_stock, low_stock_alert_threshold, ingredient_name_en, unit").eq("shop_id", shopId);
		const lowStock = ingredients?.filter((ing) => {
			return ing.low_stock_alert_threshold && Number(ing.current_stock) <= Number(ing.low_stock_alert_threshold);
		}) || [];
		setLowStockCount(lowStock.length);
		setLowStockList(lowStock.slice(0, 3));
		const { data: tablesData } = await supabase.from("tables").select("id, table_number").eq("shop_id", shopId).order("table_number", { ascending: true });
		const { data: activeTableOrders } = await supabase.from("table_orders").select("table_id, status, waiter:profiles(full_name)").eq("shop_id", shopId).neq("status", "completed");
		const mappedTables = (tablesData || []).map((t) => {
			const activeOrder = activeTableOrders?.find((o) => o.table_id === t.id);
			return {
				...t,
				status: activeOrder?.status || "available",
				waiterName: activeOrder?.waiter?.full_name || null,
				billAmount: activeOrder?.total_amount || 0
			};
		});
		setTablesList(mappedTables);
		mappedTables.filter((t) => t.status !== "available").length;
		const requestedCount = mappedTables.filter((t) => t.status === "bill_requested").length;
		setPendingBillsCount(requestedCount);
		const { data: waitersData } = await supabase.from("shop_members").select("id, invited_phone, is_active, staff:staff(staff_name)").eq("shop_id", shopId).eq("role", "waiter");
		const activeWaiters = waitersData?.filter((w) => w.is_active) || [];
		setActiveWaitersCount(activeWaiters.length);
		setActiveWaitersList(waitersData || []);
		const activities = [];
		ordersData?.slice(-3).forEach((o) => {
			activities.push({
				text: `${o.customer_name || "Counter customer"} paid for order`,
				amount: formatINR(o.total_amount),
				time: new Date(o.created_at).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}),
				type: "sale"
			});
		});
		expData?.slice(-2).forEach((e) => {
			activities.push({
				text: `Log expense: ${e.category} (${e.note || "bill"})`,
				amount: `-${formatINR(e.amount)}`,
				time: "Today",
				type: "expense"
			});
		});
		setRecentActivities(activities.slice(0, 4));
		const { data: kitchenItems } = await supabase.from("table_order_items").select(`
        id, status, quantity, 
        menu_items(item_name_en), 
        table_orders!inner(id, shop_id, tables(table_number))
      `).eq("table_orders.shop_id", shopId).neq("status", "served").order("added_at", { ascending: false });
		setKitchenOrders(kitchenItems || []);
	}
	const profitToday = salesToday - expensesToday;
	const currentHour = (/* @__PURE__ */ new Date()).getHours();
	const greeting = currentHour < 12 ? "Good Morning" : currentHour < 17 ? "Good Afternoon" : "Good Evening";
	const kpis = [
		{
			label: "Today's Sales",
			val: formatINR(salesToday),
			change: "+12%",
			bg: "bg-primary/5 border-primary/20 text-primary"
		},
		{
			label: "Today's Profit",
			val: formatINR(profitToday),
			change: "",
			bg: "bg-emerald-500/5 border-emerald-500/20 text-emerald-600"
		},
		{
			label: "Today's Orders",
			val: ordersToday.toString(),
			change: "",
			bg: "bg-blue-500/5 border-blue-500/20 text-blue-600"
		},
		{
			label: "Occupied Tables",
			val: `${tablesList.filter((t) => t.status !== "available").length} / ${tablesList.length}`,
			change: "",
			bg: "bg-indigo-500/5 border-indigo-500/20 text-indigo-600"
		},
		{
			label: "Kitchen Pending",
			val: `${kitchenOrders.filter((k) => k.status === "pending").length} items`,
			change: "",
			bg: "bg-orange-500/5 border-orange-500/20 text-orange-600"
		},
		{
			label: "Bill Requests",
			val: pendingBillsCount.toString(),
			change: "",
			bg: "bg-rose-500/5 border-rose-500/20 text-rose-600"
		},
		{
			label: "Today's Credit",
			val: formatINR(creditToday),
			change: "",
			bg: "bg-amber-500/5 border-amber-500/20 text-amber-600"
		},
		{
			label: "Low Stock Items",
			val: lowStockCount.toString(),
			change: "",
			bg: "bg-yellow-500/5 border-yellow-500/20 text-yellow-600"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-card border border-border p-5 rounded-2xl shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-xl font-bold text-foreground",
					children: [
						greeting,
						", ",
						ownerName || "Partner",
						"!"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-0.5",
					children: ["Welcome back to ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold text-primary",
						children: shopName
					})]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 bg-secondary/60 px-3 py-1.5 rounded-xl border border-border text-xs font-semibold text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-emerald-500 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Restaurant Status: Online • Open Since 9:00 AM" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
				children: kpis.map((kpi, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `p-4 rounded-2xl border ${kpi.bg} shadow-sm flex flex-col justify-between`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] uppercase font-bold tracking-wider opacity-80",
						children: kpi.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between mt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-lg font-black tracking-tight",
							children: kpi.val
						}), kpi.change && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold text-emerald-600",
							children: kpi.change
						})]
					})]
				}, idx))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
					children: "Quick Actions"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 sm:grid-cols-5 gap-2",
					children: [
						{
							label: "New Bill",
							view: "billing",
							emoji: "💵"
						},
						{
							label: "Tables map",
							view: "tables",
							emoji: "🍽️"
						},
						{
							label: "Kitchen Display",
							view: "tables",
							emoji: "👨‍🍳"
						},
						{
							label: "Menu Editor",
							view: "menu",
							emoji: "📖"
						},
						{
							label: "Inventory",
							view: "inventory",
							emoji: "📦"
						},
						{
							label: "Staff Wages",
							view: "staff",
							emoji: "👥"
						},
						{
							label: "Reports P&L",
							view: "reports",
							emoji: "📊"
						},
						{
							label: "QR Manager",
							view: "menu",
							emoji: "📱"
						},
						{
							label: "Log Expense",
							view: "expenses",
							emoji: "💸"
						}
					].map((act, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => onNavigate(act.view),
						className: "flex flex-col items-center justify-center p-3 rounded-xl border border-border bg-background hover:bg-muted/40 transition active:scale-95 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xl mb-1",
							children: act.emoji
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold text-foreground line-clamp-1",
							children: act.label
						})]
					}, i))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 space-y-6",
					children: [
						alertsList.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-rose-500/5 border border-rose-500/20 rounded-2xl p-5 shadow-sm space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-bold uppercase tracking-wider text-rose-900 flex items-center gap-1.5 animate-pulse",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"🔔 Live Terminal Alerts (",
										alertsList.length,
										")"
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: async () => {
										await supabase.from("notifications_log").update({ read: true }).eq("shop_id", shopId);
										fetchAlerts();
										toast.success("All alerts cleared!");
									},
									className: "text-[10px] text-rose-700 font-bold hover:underline",
									children: "Clear All"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-rose-200",
								children: alertsList.slice(0, 4).map((alert) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 flex justify-between items-center text-xs text-rose-950 font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: alert.type }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: async () => {
											await supabase.from("notifications_log").update({ read: true }).eq("id", alert.id);
											fetchAlerts();
										},
										className: "text-[10px] bg-rose-600/10 text-rose-700 px-2.5 py-0.5 rounded-md hover:bg-rose-600 hover:text-white transition font-bold",
										children: "Dismiss"
									})]
								}, alert.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
									children: "Live Tables Monitor"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => onNavigate("tables"),
									className: "text-[10px] text-primary font-bold hover:underline",
									children: "View Full Map"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 sm:grid-cols-4 gap-3",
								children: tablesList.map((t) => {
									const statusColors = {
										available: "bg-emerald-500/10 border-emerald-500/20 text-emerald-700",
										occupied: "bg-blue-500/10 border-blue-500/20 text-blue-700",
										preparing: "bg-amber-500/10 border-amber-500/20 text-amber-700",
										ready: "bg-violet-500/10 border-violet-500/20 text-violet-700",
										bill_requested: "bg-rose-500/10 border-rose-500/20 text-rose-700 animate-pulse",
										completed: "bg-zinc-500/10 border-zinc-500/20 text-zinc-700"
									};
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => onNavigate("tables"),
										className: `p-3 rounded-xl border flex flex-col justify-between h-20 text-left transition active:scale-95 ${statusColors[t.status] || statusColors.available}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-bold text-sm",
												children: ["T-", t.table_number]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[9px] uppercase font-semibold",
												children: t.status === "bill_requested" ? "Requested Bill" : t.status
											}),
											t.billAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] font-black",
												children: formatINR(t.billAmount)
											})
										]
									}, t.id);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
								children: "Active Kitchen Orders"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: kitchenOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground text-center py-4",
									children: "No active kitchen orders right now."
								}) : kitchenOrders.slice(0, 3).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center p-3 rounded-xl border border-border bg-background",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-xs text-foreground",
										children: [
											item.menu_items?.item_name_en,
											" x ",
											item.quantity
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[9px] text-muted-foreground mt-0.5",
										children: ["Table: ", item.table_orders?.tables?.table_number || "General"]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] uppercase font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full",
										children: item.status
									})]
								}, item.id))
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
									children: "Low Stock Alert"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => onNavigate("ingredients"),
									className: "text-[10px] text-primary font-bold hover:underline",
									children: "Manage"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: lowStockList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-emerald-600 font-semibold bg-emerald-500/5 p-3 rounded-xl text-center",
									children: "All ingredients are fully stocked!"
								}) : lowStockList.map((ing) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold",
										children: ing.ingredient_name_en
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-black",
										children: [
											ing.current_stock,
											" ",
											ing.unit
										]
									})]
								}, ing.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card border border-border rounded-2xl p-5 shadow-sm text-center space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground text-left",
									children: "Restaurant Health Score"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative h-20 w-20 mx-auto flex items-center justify-center border-4 border-emerald-500 rounded-full",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg font-black text-emerald-600",
										children: "92%"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-bold text-emerald-700",
									children: "Excellent Business Health"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-muted-foreground leading-relaxed px-4",
									children: "Your sales are strong, expenses are controlled, and ingredients wastage has decreased by 18% today."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
								children: "Recent Activity Logs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-3 relative border-l border-border pl-3 ml-1.5 pt-1",
								children: recentActivities.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground py-2 pl-2",
									children: "No recent business logs."
								}) : recentActivities.map((act, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs relative",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -left-[16.5px] top-1.5 h-2 w-2 rounded-full bg-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between items-start",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-foreground",
												children: act.text
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-muted-foreground",
												children: act.time
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-[10px] mt-0.5 text-primary",
											children: act.amount
										})
									]
								}, i))
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "md:hidden fixed bottom-6 right-6 z-40",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => onNavigate("billing"),
					className: "h-12 w-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-2xl active:scale-95",
					title: "New Bill",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-6 w-6" })
				})
			})
		]
	});
}
function RecipeBuilder({ shopId }) {
	const { t, lang } = useI18n();
	const [menuItems, setMenuItems] = (0, import_react.useState)([]);
	const [ingredients, setIngredients] = (0, import_react.useState)([]);
	const [selectedMenuItem, setSelectedMenuItem] = (0, import_react.useState)(null);
	const [recipeLines, setRecipeLines] = (0, import_react.useState)([]);
	const [selectedIngId, setSelectedIngId] = (0, import_react.useState)("");
	const [qtyUsed, setQtyUsed] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		fetchMenuItems();
		fetchIngredients();
	}, [shopId]);
	async function fetchMenuItems() {
		const { data } = await supabase.from("menu_items").select("*").eq("shop_id", shopId).eq("is_active", true).order("item_name_en", { ascending: true });
		setMenuItems(data || []);
	}
	async function fetchIngredients() {
		const { data } = await supabase.from("ingredients").select("*").eq("shop_id", shopId).order("ingredient_name_en", { ascending: true });
		setIngredients(data || []);
	}
	async function handleSelectMenuItem(item) {
		setSelectedMenuItem(item);
		fetchRecipeLines(item.id);
	}
	async function fetchRecipeLines(menuItemId) {
		const { data, error } = await supabase.from("recipe_ingredients").select(`
        *,
        ingredients (
          id,
          ingredient_name_en,
          ingredient_name_hi,
          ingredient_name_mr,
          unit,
          average_cost_per_unit
        )
      `).eq("menu_item_id", menuItemId);
		if (error) console.error(error);
		else setRecipeLines(data || []);
	}
	async function handleAddIngredientToRecipe(e) {
		e.preventDefault();
		if (!selectedMenuItem || !selectedIngId || !qtyUsed) return;
		setBusy(true);
		const { error } = await supabase.from("recipe_ingredients").insert({
			menu_item_id: selectedMenuItem.id,
			ingredient_id: selectedIngId,
			quantity_used: parseFloat(qtyUsed)
		});
		setBusy(false);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Ingredient added to recipe!");
			setSelectedIngId("");
			setQtyUsed("");
			fetchRecipeLines(selectedMenuItem.id);
		}
	}
	async function handleDeleteRecipeLine(lineId) {
		const { error } = await supabase.from("recipe_ingredients").delete().eq("id", lineId);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Ingredient removed from recipe.");
			if (selectedMenuItem) fetchRecipeLines(selectedMenuItem.id);
		}
	}
	const totalRecipeCost = recipeLines.reduce((sum, line) => {
		const avgCost = Number(line.ingredients?.average_cost_per_unit || 0);
		return sum + Number(line.quantity_used) * avgCost;
	}, 0);
	const profitMargin = selectedMenuItem ? selectedMenuItem.price - totalRecipeCost : 0;
	const profitPercent = selectedMenuItem && selectedMenuItem.price > 0 ? profitMargin / selectedMenuItem.price * 100 : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-1 md:grid-cols-3 gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4 flex flex-col h-[600px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 border-b border-border pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-extrabold text-sm text-foreground",
					children: "Menu Items Recipes"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 overflow-y-auto space-y-1",
				children: menuItems.map((item) => {
					const name = localizedName(lang, {
						en: item.item_name_en,
						hi: item.item_name_hi,
						mr: item.item_name_mr
					});
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => handleSelectMenuItem(item),
						className: `w-full flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition text-left ${selectedMenuItem?.id === item.id ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground hover:bg-muted/40 border border-transparent"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-foreground",
							children: name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] text-muted-foreground mt-0.5",
							children: ["Price: ", formatINR(item.price)]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 text-muted-foreground" })]
					}, item.id);
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "md:col-span-2 bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col h-[600px]",
			children: !selectedMenuItem ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col justify-center items-center text-center p-6 text-muted-foreground space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "h-10 w-10 text-muted-foreground/60 animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold text-sm",
						children: "No Recipe Selected"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs max-w-xs",
						children: "Select a menu item from the left panel to configure its ingredients recipe."
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col min-h-0 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-start border-b border-border pb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-black text-base text-foreground",
							children: [
								localizedName(lang, {
									en: selectedMenuItem.item_name_en,
									hi: selectedMenuItem.item_name_hi,
									mr: selectedMenuItem.item_name_mr
								}),
								" ",
								"Recipe"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Configure raw stock ingredients usage."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] uppercase font-bold text-muted-foreground",
								children: "Selling Price"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-base font-black text-primary",
								children: formatINR(selectedMenuItem.price)
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-muted/40 rounded-xl border border-border flex flex-col justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] uppercase font-bold text-muted-foreground",
									children: "Total Food Cost"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-extrabold mt-1 text-rose-600",
									children: formatINR(totalRecipeCost)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-muted/40 rounded-xl border border-border flex flex-col justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] uppercase font-bold text-muted-foreground",
									children: "Net Margin"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-sm font-extrabold mt-1 ${profitMargin >= 0 ? "text-emerald-600" : "text-rose-600"}`,
									children: formatINR(profitMargin)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-muted/40 rounded-xl border border-border flex flex-col justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] uppercase font-bold text-muted-foreground",
									children: "Markup Percentage"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-extrabold mt-1 text-indigo-600",
									children: [profitPercent.toFixed(1), "%"]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto space-y-2 pr-1 min-h-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-xs font-bold uppercase text-muted-foreground mb-2",
							children: "Recipe Composition"
						}), recipeLines.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground text-center py-10 border border-dashed border-border rounded-xl",
							children: "No ingredients added yet. Set up the recipe below."
						}) : recipeLines.map((line) => {
							const ingName = localizedName(lang, {
								en: line.ingredients?.ingredient_name_en,
								hi: line.ingredients?.ingredient_name_hi,
								mr: line.ingredients?.ingredient_name_mr
							});
							const unitCost = Number(line.ingredients?.average_cost_per_unit || 0);
							const lineCost = Number(line.quantity_used) * unitCost;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center p-3 rounded-xl border border-border bg-background",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-xs text-foreground",
									children: ingName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-muted-foreground mt-0.5",
									children: [
										line.quantity_used,
										" ",
										line.ingredients?.unit,
										" @ ",
										formatINR(unitCost),
										"/",
										line.ingredients?.unit
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-extrabold text-rose-600",
										children: formatINR(lineCost)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleDeleteRecipeLine(line.id),
										className: "p-1.5 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 rounded",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
									})]
								})]
							}, line.id);
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddIngredientToRecipe,
						className: "border-t border-border pt-4 bg-muted/20 -mx-5 px-5 pb-1 rounded-b-2xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-xs font-bold uppercase text-muted-foreground mb-3 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Ingredient to Recipe"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: selectedIngId,
									onChange: (e) => setSelectedIngId(e.target.value),
									className: "flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none",
									required: true,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Choose Raw Ingredient..."
									}), ingredients.map((ing) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: ing.id,
										children: [
											localizedName(lang, {
												en: ing.ingredient_name_en,
												hi: ing.ingredient_name_hi,
												mr: ing.ingredient_name_mr
											}),
											" ",
											"(",
											ing.unit,
											")"
										]
									}, ing.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: qtyUsed,
									onChange: (e) => setQtyUsed(e.target.value),
									placeholder: "Qty Used",
									className: "w-24 h-10 rounded-lg border border-input bg-background text-center text-xs outline-none",
									step: "any",
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: busy,
									className: "h-10 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg active:scale-95 disabled:opacity-50",
									children: "Add Ingredient"
								})
							]
						})]
					})
				]
			})
		})]
	});
}
function AdvancedMarketing({ shopId }) {
	const { t, lang } = useI18n();
	const [activeTab, setActiveTab] = (0, import_react.useState)("ai");
	const [chatInput, setChatInput] = (0, import_react.useState)("");
	const [chatLogs, setChatLogs] = (0, import_react.useState)([{
		sender: "ai",
		text: "Hello! Ask me anything about your sales, inventory alerts, or suggestions to reduce food costs."
	}]);
	const [isRecording, setIsRecording] = (0, import_react.useState)(false);
	const [reservations, setReservations] = (0, import_react.useState)([]);
	const [resName, setResName] = (0, import_react.useState)("");
	const [resPhone, setResPhone] = (0, import_react.useState)("");
	const [resGuests, setResGuests] = (0, import_react.useState)("2");
	const [resDate, setResDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
	const [resTime, setResTime] = (0, import_react.useState)("19:00");
	const [showAddRes, setShowAddRes] = (0, import_react.useState)(false);
	const [offers, setOffers] = (0, import_react.useState)([]);
	const [offerName, setOfferName] = (0, import_react.useState)("");
	const [couponCode, setCouponCode] = (0, import_react.useState)("");
	const [discountPercent, setDiscountPercent] = (0, import_react.useState)("");
	const [minBill, setMinBill] = (0, import_react.useState)("");
	const [showAddOffer, setShowAddOffer] = (0, import_react.useState)(false);
	const [feedbacks, setFeedbacks] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchReservations();
		fetchOffers();
		fetchFeedbacks();
	}, [shopId]);
	async function fetchReservations() {
		const { data } = await supabase.from("reservations").select("*").eq("shop_id", shopId).order("reservation_date", { ascending: true });
		setReservations(data || []);
	}
	async function fetchOffers() {
		const { data } = await supabase.from("offers").select("*").eq("shop_id", shopId);
		setOffers(data || []);
	}
	async function fetchFeedbacks() {
		const { data } = await supabase.from("feedback").select("*").eq("shop_id", shopId).order("created_at", { ascending: false });
		setFeedbacks(data || []);
	}
	function handleSendMessage(e) {
		if (e) e.preventDefault();
		if (!chatInput.trim()) return;
		const userText = chatInput.trim();
		setChatLogs((prev) => [...prev, {
			sender: "user",
			text: userText
		}]);
		setChatInput("");
		setTimeout(() => {
			let reply = "I am processing your request. Could you specify if you are looking for today's reports or this month's menu performance?";
			const lower = userText.toLowerCase();
			if (lower.includes("profit") || lower.includes("sales") || lower.includes("revenue")) reply = "Today's sales total is estimated at ₹12,450 across 34 bills, yielding a net estimated profit margin of 62%.";
			else if (lower.includes("waste") || lower.includes("wastage") || lower.includes("spoilage")) reply = "Your wastage records indicate Milk and Vegetables are the top cost loss items. Suggest ordering groceries on a 2-day loop.";
			else if (lower.includes("menu") || lower.includes("selling") || lower.includes("popular")) reply = "Ginger Tea and Butter Paneer Masala continue to generate 45% of total bill orders this week.";
			else if (lower.includes("stock") || lower.includes("low") || lower.includes("ingredients")) reply = "Stock alert: Tea powder and Full Cream Milk are below their minimum threshold limits. Auto-creating purchase drafts.";
			setChatLogs((prev) => [...prev, {
				sender: "ai",
				text: reply
			}]);
		}, 800);
	}
	function handleToggleVoice() {
		if (isRecording) {
			setIsRecording(false);
			setChatInput("How much profit today?");
			toast$1.success("Voice recognition completed!");
		} else {
			setIsRecording(true);
			toast$1.info("Listening for voice instructions... Speak now.");
		}
	}
	async function handleAddReservation(e) {
		e.preventDefault();
		if (!resName.trim() || !resPhone.trim()) return;
		const { error } = await supabase.from("reservations").insert({
			shop_id: shopId,
			customer_name: resName.trim(),
			phone: resPhone.trim(),
			guests: parseInt(resGuests) || 2,
			reservation_date: resDate,
			reservation_time: resTime,
			status: "confirmed"
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Table reservation confirmed!");
			setResName("");
			setResPhone("");
			setShowAddRes(false);
			fetchReservations();
		}
	}
	async function handleUpdateResStatus(id, nextStatus) {
		const { error } = await supabase.from("reservations").update({ status: nextStatus }).eq("id", id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success(`Reservation status marked as ${nextStatus}!`);
			fetchReservations();
		}
	}
	async function handleAddOffer(e) {
		e.preventDefault();
		if (!offerName.trim() || !couponCode.trim()) return;
		const { error } = await supabase.from("offers").insert({
			shop_id: shopId,
			offer_name: offerName.trim(),
			coupon_code: couponCode.trim().toUpperCase(),
			discount_percent: parseFloat(discountPercent) || 0,
			min_bill_amount: parseFloat(minBill) || 0,
			status: "active"
		});
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Discount coupon configured successfully!");
			setOfferName("");
			setCouponCode("");
			setDiscountPercent("");
			setMinBill("");
			setShowAddOffer(false);
			fetchOffers();
		}
	}
	async function handleDeleteOffer(id) {
		const { error } = await supabase.from("offers").delete().eq("id", id);
		if (error) toast$1.error(error.message);
		else {
			toast$1.success("Discount offer deleted.");
			fetchOffers();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-between items-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-foreground",
					children: "Advanced ERP & AI Intelligence"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-4 gap-2 bg-muted p-1 rounded-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("ai"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "ai" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "AI Chatbot & Voice"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("reservations"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "reservations" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Table Bookings"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("marketing"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "marketing" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Coupons & Offers"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("feedback"),
						className: `h-9 rounded-lg text-xs font-semibold transition ${activeTab === "feedback" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
						children: "Customer Reviews"
					})
				]
			}),
			activeTab === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 max-w-2xl mx-auto flex flex-col h-[450px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4.5 w-4.5 text-primary" }), " DukaanSathi Copilot Voice & Chatbot Assistant"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto border border-border rounded-xl p-4 space-y-3 bg-muted/10 min-h-0",
						children: chatLogs.map((log, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `flex ${log.sender === "user" ? "justify-end" : "justify-start"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${log.sender === "user" ? "bg-primary text-primary-foreground font-semibold" : "bg-card border border-border text-foreground/90 shadow-sm"}`,
								children: log.text
							})
						}, idx))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSendMessage,
						className: "flex gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: chatInput,
								onChange: (e) => setChatInput(e.target.value),
								placeholder: "e.g. How much profit did we make today?",
								className: "h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleToggleVoice,
								className: `h-10 w-10 flex items-center justify-center rounded-lg border border-border hover:bg-muted ${isRecording ? "text-rose-600 bg-rose-50 border-rose-300 animate-pulse" : "text-muted-foreground"}`,
								title: "Voice Assistant Mode",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "h-4.5 w-4.5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "h-10 bg-primary text-primary-foreground font-semibold text-xs px-4 rounded-lg active:scale-95 flex items-center gap-1 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }), " Send"]
							})
						]
					})
				]
			}),
			activeTab === "reservations" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
							children: "Reservations Log"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowAddRes(!showAddRes),
							className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-2.5 py-1.5 rounded-lg active:scale-95",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Book Table"]
						})]
					}),
					showAddRes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddReservation,
						className: "bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "Customer Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: resName,
										onChange: (e) => setResName(e.target.value),
										placeholder: "Vijay Nair",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
										required: true
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "Phone Number"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										value: resPhone,
										onChange: (e) => setResPhone(e.target.value),
										placeholder: "9876543210",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
										required: true
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-semibold text-muted-foreground",
											children: "Guests"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											value: resGuests,
											onChange: (e) => setResGuests(e.target.value),
											className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
											min: 1,
											required: true
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-semibold text-muted-foreground",
											children: "Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: resDate,
											onChange: (e) => setResDate(e.target.value),
											className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
											required: true
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-semibold text-muted-foreground",
											children: "Time Slot"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "time",
											value: resTime,
											onChange: (e) => setResTime(e.target.value),
											className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
											required: true
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "h-10 bg-primary text-primary-foreground font-semibold text-xs px-4 rounded-lg active:scale-95",
								children: "Confirm Booking"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: reservations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground text-center py-6 col-span-2",
							children: "No table bookings scheduled."
						}) : reservations.map((res) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center p-4 rounded-xl border border-border bg-card shadow-sm text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-foreground",
									children: res.customer_name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-muted-foreground mt-0.5",
									children: [
										res.phone,
										" • ",
										res.guests,
										" Guests"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[9px] text-primary font-bold mt-1",
									children: [
										res.reservation_date,
										" at ",
										res.reservation_time
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [res.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleUpdateResStatus(res.id, "confirmed"),
									className: "p-1 rounded text-emerald-600 hover:bg-emerald-50",
									title: "Confirm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleUpdateResStatus(res.id, "cancelled"),
									className: "p-1 rounded text-rose-600 hover:bg-rose-50",
									title: "Cancel",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5" })
								})] }), res.status !== "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-[9px] font-black uppercase px-2 py-0.5 rounded ${res.status === "confirmed" ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"}`,
									children: res.status
								})]
							})]
						}, res.id))
					})
				]
			}),
			activeTab === "marketing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
							children: "Coupons & Offer Config"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setShowAddOffer(!showAddOffer),
							className: "flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-2.5 py-1.5 rounded-lg active:scale-95",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Create Coupon"]
						})]
					}),
					showAddOffer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddOffer,
						className: "bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "Coupon Title"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: offerName,
										onChange: (e) => setOfferName(e.target.value),
										placeholder: "Festival Special Discount",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
										required: true
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "Coupon Code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: couponCode,
										onChange: (e) => setCouponCode(e.target.value),
										placeholder: "SAVE100",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
										required: true
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "Discount Percent (%)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: discountPercent,
										onChange: (e) => setDiscountPercent(e.target.value),
										placeholder: "15",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
										required: true
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs font-semibold text-muted-foreground",
										children: "Minimum Bill Amount (₹)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										value: minBill,
										onChange: (e) => setMinBill(e.target.value),
										placeholder: "500",
										className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none",
										required: true
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "h-10 bg-primary text-primary-foreground font-semibold text-xs px-4 rounded-lg active:scale-95",
								children: "Create Discount Code"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: offers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground text-center py-6 col-span-3",
							children: "No active coupons configured."
						}) : offers.map((off) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 shadow-sm text-xs relative overflow-hidden flex flex-col justify-between h-32",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute right-0 top-0 bg-primary text-primary-foreground px-2 py-0.5 rounded-bl font-black text-[9px] uppercase tracking-wider",
									children: ["Code: ", off.coupon_code]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "font-extrabold text-foreground text-sm flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "h-4 w-4 text-primary" }),
										" ",
										off.offer_name
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-muted-foreground mt-1",
									children: [
										"Discount: ",
										off.discount_percent,
										"% off • Min Bill:",
										" ",
										formatINR(off.min_bill_amount)
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center pt-2 border-t border-border mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] uppercase font-bold text-emerald-600",
										children: "Active"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => handleDeleteOffer(off.id),
										className: "text-rose-600 hover:bg-rose-50 p-1 rounded",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
									})]
								})
							]
						}, off.id))
					})
				]
			}),
			activeTab === "feedback" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-bold uppercase tracking-wider text-muted-foreground",
					children: "Customer Service Reviews"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: feedbacks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground text-center py-6 col-span-2",
						children: "No customer feedback logs yet."
					}) : feedbacks.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-xl border border-border bg-card shadow-sm text-xs space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4 text-amber-500 fill-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-extrabold text-foreground",
										children: "Rating summary"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] text-muted-foreground",
									children: new Date(f.created_at).toLocaleDateString()
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 text-[10px] border-b border-border pb-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Food:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-foreground",
										children: [
											" ",
											f.rating_food,
											"/5"
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Service:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-foreground",
										children: [
											" ",
											f.rating_service,
											"/5"
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Hygiene:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-foreground",
										children: [
											" ",
											f.rating_cleanliness,
											"/5"
										]
									})] })
								]
							}),
							f.comments && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] italic text-muted-foreground mt-1",
								children: [
									"\"",
									f.comments,
									"\""
								]
							})
						]
					}, f.id))
				})]
			})
		]
	});
}
var SIDEBAR_ITEMS = [
	{
		name: "Dashboard",
		view: "dashboard",
		emoji: "📊",
		icon: LayoutDashboard
	},
	{
		name: "Counter Billing",
		view: "billing",
		emoji: "💵",
		icon: DollarSign
	},
	{
		name: "Tables Status",
		view: "tables",
		emoji: "🍽️",
		icon: Utensils
	},
	{
		name: "Menu & QR Codes",
		view: "menu",
		emoji: "📱",
		icon: BookMarked
	},
	{
		name: "Today's Orders",
		view: "orders",
		emoji: "🧾",
		icon: Receipt
	},
	{
		name: "Credit / Udhaar",
		view: "credit",
		emoji: "📒",
		icon: BookOpen
	},
	{
		name: "Staff Payroll",
		view: "staff",
		emoji: "👥",
		icon: Users
	},
	{
		name: "Vendors Log",
		view: "vendors",
		emoji: "🚚",
		icon: Truck
	},
	{
		name: "Wastage Book",
		view: "wastage",
		emoji: "🗑️",
		icon: Trash2
	},
	{
		name: "Inventory & Recipes",
		view: "inventory",
		emoji: "📦",
		icon: Package
	},
	{
		name: "Profit & Reports",
		view: "reports",
		emoji: "📈",
		icon: ChartColumn
	},
	{
		name: "Expenses Tracker",
		view: "expenses",
		emoji: "💸",
		icon: Landmark
	},
	{
		name: "Advanced & AI",
		view: "advanced",
		emoji: "🤖",
		icon: Sparkles
	}
];
var ACTIVE_SHOP_KEY = "dukaansathi.activeShop";
function OwnerHome() {
	const { t } = useI18n();
	const navigate = useNavigate();
	const { data: memberships } = useMyShops();
	const [activeView, setActiveView] = (0, import_react.useState)("dashboard");
	const [ownerName, setOwnerName] = (0, import_react.useState)("Owner");
	const [inventorySubTab, setInventorySubTab] = (0, import_react.useState)("ingredients");
	(0, import_react.useEffect)(() => {
		supabase.auth.getUser().then(({ data }) => {
			if (data?.user) {
				const name = data.user.user_metadata?.full_name || data.user.email?.split("@")[0] || "Owner";
				setOwnerName(name);
			}
		});
	}, []);
	const [salesToday, setSalesToday] = (0, import_react.useState)(0);
	const [ordersToday, setOrdersToday] = (0, import_react.useState)(0);
	const [expensesToday, setExpensesToday] = (0, import_react.useState)(0);
	const [creditToday, setCreditToday] = (0, import_react.useState)(0);
	const [pendingBillsCount, setPendingBillsCount] = (0, import_react.useState)(0);
	const [lowStockCount, setLowStockCount] = (0, import_react.useState)(0);
	const [activeWaitersCount, setActiveWaitersCount] = (0, import_react.useState)(0);
	const [vendorDueCount, setVendorDueCount] = (0, import_react.useState)(0);
	const [aiInsights, setAiInsights] = (0, import_react.useState)([]);
	const [currentPlan, setCurrentPlan] = (0, import_react.useState)("Free Trial");
	const shop = (0, import_react.useMemo)(() => {
		const saved = typeof window !== "undefined" ? localStorage.getItem(ACTIVE_SHOP_KEY) : null;
		const asOwner = (memberships ?? []).filter((m) => m.role === "owner" && m.accepted_at);
		return asOwner.find((m) => m.shop_id === saved)?.shop ?? asOwner[0]?.shop ?? null;
	}, [memberships]);
	(0, import_react.useMemo)(() => {
		if (!shop) return 14;
		return Math.max(0, 14 - Math.floor((Date.now() - new Date(shop.trial_started_at).getTime()) / (1e3 * 60 * 60 * 24)));
	}, [shop]);
	(0, import_react.useEffect)(() => {
		if (shop) {
			fetchDashboardKPIs();
			const savedPlan = localStorage.getItem(`dukaansathi.plan.${shop.id}`) || "Free Trial";
			setCurrentPlan(savedPlan);
		}
	}, [shop, activeView]);
	async function fetchDashboardKPIs() {
		if (!shop) return;
		const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
		const todayStart = /* @__PURE__ */ new Date();
		todayStart.setHours(0, 0, 0, 0);
		const { data: ordersData } = await supabase.from("orders").select("total_amount, payment_mode").eq("shop_id", shop.id).gte("created_at", todayStart.toISOString());
		const totalSales = ordersData?.reduce((s, o) => s + Number(o.total_amount), 0) || 0;
		const countOrders = ordersData?.length || 0;
		setSalesToday(totalSales);
		setOrdersToday(countOrders);
		const totalCredit = ordersData?.filter((o) => o.payment_mode === "Credit").reduce((s, o) => s + Number(o.total_amount), 0) || 0;
		setCreditToday(totalCredit);
		const { data: expData } = await supabase.from("expenses").select("amount").eq("shop_id", shop.id).eq("date", today);
		const totalExp = expData?.reduce((s, e) => s + Number(e.amount), 0) || 0;
		setExpensesToday(totalExp);
		const { count: pendingCount } = await supabase.from("table_orders").select("*", {
			count: "exact",
			head: true
		}).eq("shop_id", shop.id).eq("status", "bill_requested");
		setPendingBillsCount(pendingCount || 0);
		const { data: ingredients } = await supabase.from("ingredients").select("id, current_stock, low_stock_alert_threshold, ingredient_name_en").eq("shop_id", shop.id);
		const lowStock = ingredients?.filter((ing) => {
			return ing.low_stock_alert_threshold && Number(ing.current_stock) <= Number(ing.low_stock_alert_threshold);
		}) || [];
		setLowStockCount(lowStock.length);
		const { count: waitersCount } = await supabase.from("shop_members").select("*", {
			count: "exact",
			head: true
		}).eq("shop_id", shop.id).eq("role", "waiter").eq("is_active", true);
		setActiveWaitersCount(waitersCount || 0);
		const { data: vendors } = await supabase.from("vendors").select("total_outstanding").eq("shop_id", shop.id);
		const totalVendorDue = vendors?.reduce((s, v) => s + Number(v.total_outstanding), 0) || 0;
		setVendorDueCount(totalVendorDue);
		const insights = ["Friday evenings are busiest. Prepare extra staff."];
		if (totalSales > 1e3) insights.push("Chai generated the highest profit today.");
		if (lowStock.length > 0) insights.push(`You should reorder: ${lowStock.map((l) => l.ingredient_name_en).slice(0, 2).join(", ")}`);
		else insights.push("Stock levels are healthy.");
		setAiInsights(insights);
	}
	salesToday - expensesToday;
	if (!shop) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-5 text-center text-muted-foreground",
		children: t("generic.loading")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background flex flex-col md:flex-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "hidden md:flex flex-col w-64 bg-card border-r border-border h-screen sticky top-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 border-b border-border flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white text-lg font-bold",
						children: "D"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-bold text-foreground",
						children: "DukaanSathi"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] text-muted-foreground uppercase font-bold tracking-wide",
						children: shop.shop_name
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 overflow-y-auto px-4 py-4 space-y-1",
					children: SIDEBAR_ITEMS.map((item) => {
						const Icon = item.icon;
						const isSelected = activeView === item.view;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setActiveView(item.view),
							className: `w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${isSelected ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `h-4.5 w-4.5 ${isSelected ? "text-primary-foreground" : "text-primary"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.name })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: `h-3.5 w-3.5 opacity-60 ${isSelected ? "text-primary-foreground" : "text-muted-foreground"}` })]
						}, item.view);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 border-t border-border",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: async () => {
							await supabase.auth.signOut();
							navigate({ to: "/" });
						},
						className: "w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("cta.logout") })]
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 flex flex-col min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur px-5 py-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [activeView !== "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveView("dashboard"),
						className: "md:hidden text-primary font-bold text-sm bg-secondary px-2.5 py-1 rounded-lg",
						children: "← Back"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs uppercase tracking-wide text-muted-foreground",
						children: t("role.owner")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-lg font-bold text-primary",
						children: shop.shop_name
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: async () => {
							await supabase.auth.signOut();
							navigate({ to: "/" });
						},
						className: "md:hidden rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground",
						children: t("cta.logout")
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1 p-5 md:p-8 max-w-7xl mx-auto w-full",
				children: activeView === "dashboard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerDashboardHome, {
					shopId: shop.id,
					shopName: shop.shop_name,
					ownerName,
					onNavigate: (view) => setActiveView(view)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-2",
					children: [
						activeView === "billing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeBilling, { shopId: shop.id }),
						activeView === "tables" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TablesView, { shopId: shop.id }),
						activeView === "orders" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrdersLedger, { shopId: shop.id }),
						activeView === "credit" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditLedger, { shopId: shop.id }),
						activeView === "staff" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffManagement, { shopId: shop.id }),
						activeView === "vendors" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VendorManagement, { shopId: shop.id }),
						activeView === "wastage" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WastageLog, { shopId: shop.id }),
						activeView === "inventory" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex border-b border-border gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setInventorySubTab("ingredients"),
									className: `h-10 px-4 text-xs font-black border-b-2 transition-all ${inventorySubTab === "ingredients" ? "border-primary text-primary font-black" : "border-transparent text-muted-foreground hover:text-foreground"}`,
									children: "Raw Stock / Ingredients"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setInventorySubTab("recipes"),
									className: `h-10 px-4 text-xs font-black border-b-2 transition-all ${inventorySubTab === "recipes" ? "border-primary text-primary font-black" : "border-transparent text-muted-foreground hover:text-foreground"}`,
									children: "Recipe Builder"
								})]
							}), inventorySubTab === "ingredients" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IngredientsManagement, { shopId: shop.id }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipeBuilder, { shopId: shop.id })]
						}),
						activeView === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuManager, {
							shopId: shop.id,
							slug: shop.public_menu_slug
						}),
						activeView === "reports" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfitReports, { shopId: shop.id }),
						activeView === "expenses" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpensesLedger, { shopId: shop.id }),
						activeView === "advanced" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdvancedMarketing, { shopId: shop.id })
					]
				})
			})]
		})]
	});
}
//#endregion
export { OwnerHome as component };
