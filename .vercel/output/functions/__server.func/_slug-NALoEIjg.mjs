import { r as __toESM } from "./_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "./_libs/react+tanstack__react-query.mjs";
import { n as localizedName, r as useI18n } from "./_ssr/i18n-v9CumlKX.mjs";
import { t as supabase } from "./_ssr/client-CM8CdaZw.mjs";
import { t as LanguageSwitcher } from "./_ssr/language-switcher-CgoQ0btN.mjs";
import { t as formatINR } from "./_ssr/format-DGU1ZL_C.mjs";
import { E as Receipt, F as Minus, G as Info, J as Grid3x3, Y as GlassWater, Z as Funnel, _t as Bell, b as ShoppingBag, d as Trash2, g as Star, k as Plus, n as X, w as Search, y as ShoppingCart } from "./_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "./_libs/sonner.mjs";
import { t as Route } from "./_slug-Cfs883xm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-NALoEIjg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PublicMenu() {
	const { slug } = Route.useParams();
	const { t, lang } = useI18n();
	const [shop, setShop] = (0, import_react.useState)(null);
	const [items, setItems] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const [tableId, setTableId] = (0, import_react.useState)(null);
	const [tableNumber, setTableNumber] = (0, import_react.useState)(null);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [vegOnly, setVegOnly] = (0, import_react.useState)(false);
	const [feedbackOpen, setFeedbackOpen] = (0, import_react.useState)(false);
	const [rating, setRating] = (0, import_react.useState)(5);
	const [feedbackText, setFeedbackText] = (0, import_react.useState)("");
	const [servicePanelOpen, setServicePanelOpen] = (0, import_react.useState)(false);
	const [restaurantInfoOpen, setRestaurantInfoOpen] = (0, import_react.useState)(false);
	const [cart, setCart] = (0, import_react.useState)({});
	const [cartOpen, setCartOpen] = (0, import_react.useState)(false);
	const [placingOrder, setPlacingOrder] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") {
			const tblId = new URLSearchParams(window.location.search).get("table");
			if (tblId) {
				setTableId(tblId);
				fetchTableNumber(tblId);
			}
		}
	}, []);
	async function fetchTableNumber(tblId) {
		const { data } = await supabase.from("tables").select("table_number").eq("id", tblId).maybeSingle();
		if (data) setTableNumber(data.table_number);
	}
	(0, import_react.useEffect)(() => {
		(async () => {
			setLoading(true);
			const { data: shopData, error: shopErr } = await supabase.from("shops").select("id, shop_name, public_menu_slug").eq("public_menu_slug", slug).maybeSingle();
			if (shopErr || !shopData) {
				setError(t("generic.error"));
				setLoading(false);
				return;
			}
			setShop(shopData);
			const { data: menuData, error: menuErr } = await supabase.from("menu_items").select("id, item_name_en, item_name_hi, item_name_mr, price, category, photo_url, is_available, display_order, description, is_veg, spicy_level").eq("shop_id", shopData.id).eq("is_active", true).order("display_order", { ascending: true });
			if (menuErr) setError(t("generic.error"));
			else setItems(menuData ?? []);
			setLoading(false);
		})();
	}, [slug, t]);
	const filteredItems = (0, import_react.useMemo)(() => {
		return items.filter((it) => {
			const matchesSearch = localizedName(lang, {
				en: it.item_name_en,
				hi: it.item_name_hi,
				mr: it.item_name_mr
			}).toLowerCase().includes(searchQuery.toLowerCase());
			const matchesVeg = !vegOnly || it.is_veg;
			return matchesSearch && matchesVeg;
		});
	}, [
		items,
		searchQuery,
		vegOnly,
		lang
	]);
	const grouped = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const item of filteredItems) {
			const cat = item.category?.trim() || "Menu";
			const arr = map.get(cat) ?? [];
			arr.push(item);
			map.set(cat, arr);
		}
		return Array.from(map.entries());
	}, [filteredItems]);
	async function handleServiceRequest(requestType) {
		if (!shop) return;
		let label = requestType;
		if (tableNumber) label = `${requestType} - Table ${tableNumber}`;
		else {
			const num = prompt("Please enter your Table Number / टेबल नंबर डालें:");
			if (!num) return;
			label = `${requestType} - Table ${num}`;
		}
		const { error: alertErr } = await supabase.from("notifications_log").insert({
			shop_id: shop.id,
			type: label,
			read: false
		});
		if (alertErr) toast.error(alertErr.message);
		else toast.success(`${requestType} sent successfully! / अनुरोध भेजा गया।`);
	}
	async function handleCallWaiter() {
		await handleServiceRequest("Call Waiter");
	}
	async function handleRequestBill() {
		await handleServiceRequest("Request Bill");
	}
	async function handleSubmitFeedback(e) {
		e.preventDefault();
		if (!shop) return;
		const { error: fErr } = await supabase.from("feedback").insert({
			shop_id: shop.id,
			rating_food: rating,
			rating_service: rating,
			rating_cleanliness: rating,
			comments: feedbackText.trim() || null
		});
		if (fErr) {
			toast.error(fErr.message);
			return;
		}
		await supabase.from("notifications_log").insert({
			shop_id: shop.id,
			type: `Feedback - Rating: ${rating} Star(s). Message: ${feedbackText}`,
			read: false
		});
		toast.success("Thank you for your feedback! / आपकी प्रतिक्रिया के लिए धन्यवाद!");
		setFeedbackText("");
		setFeedbackOpen(false);
	}
	const cartItemsList = (0, import_react.useMemo)(() => {
		return Object.entries(cart).map(([id, qty]) => {
			const item = items.find((it) => it.id === id);
			return item ? {
				item,
				qty
			} : null;
		}).filter((c) => c !== null);
	}, [cart, items]);
	const cartTotal = (0, import_react.useMemo)(() => {
		return cartItemsList.reduce((sum, c) => sum + c.item.price * c.qty, 0);
	}, [cartItemsList]);
	async function handlePlaceOrder() {
		if (!shop || cartItemsList.length === 0) return;
		let finalTableId = tableId;
		let finalTableNumber = tableNumber;
		if (!finalTableNumber) {
			const num = prompt("Please enter your Table Number to place order / टेबल नंबर डालें:");
			if (!num) return;
			finalTableNumber = num;
			const { data: tblData } = await supabase.from("tables").select("id").eq("shop_id", shop.id).eq("table_number", num).maybeSingle();
			if (tblData) finalTableId = tblData.id;
		}
		setPlacingOrder(true);
		const { data: orderData, error: orderErr } = await supabase.from("orders").insert({
			shop_id: shop.id,
			table_id: finalTableId || null,
			order_type: "Dine-In",
			total_amount: cartTotal,
			status: "new",
			payment_status: "pending"
		}).select().single();
		if (orderErr) {
			toast.error(orderErr.message);
			setPlacingOrder(false);
			return;
		}
		const orderItemsRows = cartItemsList.map((c) => ({
			order_id: orderData.id,
			menu_item_id: c.item.id,
			quantity: c.qty,
			price: c.item.price
		}));
		const { error: itemsErr } = await supabase.from("order_items").insert(orderItemsRows);
		if (itemsErr) {
			toast.error(itemsErr.message);
			setPlacingOrder(false);
			return;
		}
		await supabase.from("notifications_log").insert({
			shop_id: shop.id,
			type: `New Self-Order - Table ${finalTableNumber} (Total: ${formatINR(cartTotal)})`,
			read: false
		});
		toast.success("Order placed successfully! Sent to kitchen. / ऑर्डर सफलतापूर्वक भेजा गया!");
		setCart({});
		setCartOpen(false);
		setPlacingOrder(false);
	}
	function updateQty(itemId, diff) {
		setCart((prev) => {
			const next = { ...prev };
			const nextVal = (next[itemId] || 0) + diff;
			if (nextVal <= 0) delete next[itemId];
			else next[itemId] = nextVal;
			return next;
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-28",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "top-center" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-2xl items-center justify-between px-5 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase tracking-wider text-muted-foreground font-black",
							children: "Digital Menu"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-base font-extrabold text-primary",
							children: shop?.shop_name ?? "…"
						}),
						tableNumber && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black uppercase mt-1 inline-block",
							children: ["Table ", tableNumber]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-2xl px-5 pt-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Search dishes... / खोजें...",
								className: "h-9 w-full bg-transparent text-xs text-foreground outline-none"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setVegOnly(!vegOnly),
							className: `h-9 px-3 rounded-xl border text-[10px] font-black uppercase flex items-center gap-1 transition ${vegOnly ? "bg-emerald-500/10 border-emerald-500 text-emerald-600" : "bg-card border-border text-muted-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "h-3.5 w-3.5" }), " Veg Only"]
						})]
					}),
					loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-muted-foreground",
						children: t("generic.loading")
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-destructive",
						children: error
					}),
					grouped.map(([cat, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-2 text-xs font-black uppercase tracking-wider text-muted-foreground",
							children: cat
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2",
							children: list.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuRow, {
								item,
								lang,
								qty: cart[item.id] || 0,
								onAdd: () => updateQty(item.id, 1),
								onRemove: () => updateQty(item.id, -1)
							}, item.id))
						})]
					}, cat))
				]
			}),
			cartItemsList.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed bottom-20 inset-x-4 z-40 max-w-md mx-auto bg-primary text-primary-foreground shadow-2xl rounded-2xl flex items-center justify-between p-3.5 transition-transform",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "h-5 w-5 animate-bounce" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold",
							children: [cartItemsList.length, " Items Selected"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] opacity-90 font-black",
							children: ["Total: ", formatINR(cartTotal)]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setCartOpen(true),
					className: "bg-white text-primary px-4 py-1.5 rounded-lg text-xs font-bold active:scale-95 transition",
					children: "Review Cart"
				})]
			}),
			shop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed bottom-4 inset-x-4 z-40 max-w-md mx-auto bg-card/90 backdrop-blur border border-border/80 shadow-2xl rounded-2xl flex items-center justify-around p-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setServicePanelOpen(true),
						className: "flex-1 flex flex-col items-center gap-0.5 text-[10px] font-bold text-foreground py-1 bg-secondary rounded-lg active:scale-95 transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "h-5 w-5 text-primary" }), "Service Desk"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: handleCallWaiter,
						className: "flex-1 flex flex-col items-center gap-0.5 text-[10px] font-bold text-foreground py-1 bg-secondary rounded-lg active:scale-95 transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5 text-primary" }), "Call Waiter"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setFeedbackOpen(true),
						className: "flex-1 flex flex-col items-center gap-0.5 text-[10px] font-bold text-foreground py-1 bg-secondary rounded-lg active:scale-95 transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-5 w-5 text-primary" }), "Feedback"]
					})
				]
			}),
			servicePanelOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl p-5 shadow-2xl space-y-4 relative flex flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setServicePanelOpen(false);
								setRestaurantInfoOpen(false);
							},
							className: "absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-sm font-bold text-foreground flex items-center gap-1.5 border-b border-border pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "h-4.5 w-4.5 text-primary" }), " Service Requests"]
						}),
						restaurantInfoOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 text-xs bg-muted/20 p-4 rounded-xl border border-border text-left",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "font-extrabold text-foreground flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 text-primary" }),
										" ",
										shop?.shop_name
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 text-muted-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "Address:"
										}), " Pune, Maharashtra, India"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "Hours:"
										}), " 11:00 AM - 11:00 PM"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "Platform:"
										}), " Powered by DukaanSathi"] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setRestaurantInfoOpen(false),
									className: "w-full h-8 bg-secondary text-foreground text-[10px] font-bold rounded-lg mt-2 active:scale-95",
									children: "Back to Services"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleCallWaiter();
										setServicePanelOpen(false);
									},
									className: "h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-4.5 w-4.5 text-orange-500" }), "Call Waiter"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleServiceRequest("Request Water");
										setServicePanelOpen(false);
									},
									className: "h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlassWater, { className: "h-4.5 w-4.5 text-sky-500" }), "Request Water"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleServiceRequest("Request Tissue");
										setServicePanelOpen(false);
									},
									className: "h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "h-4.5 w-4.5 text-zinc-500" }), "Request Tissue"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleServiceRequest("Request Spoon");
										setServicePanelOpen(false);
									},
									className: "h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4.5 w-4.5 text-amber-500" }), "Request Spoon"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleServiceRequest("Request Cleaning");
										setServicePanelOpen(false);
									},
									className: "h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4.5 w-4.5 text-rose-500" }), "Request Cleaning"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										handleRequestBill();
										setServicePanelOpen(false);
									},
									className: "h-14 rounded-xl border border-border bg-background hover:bg-muted/30 flex flex-col items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "h-4.5 w-4.5 text-emerald-500" }), "Request Bill"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setRestaurantInfoOpen(true),
									className: "col-span-2 h-10 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 flex items-center justify-center gap-1 font-bold text-[10px] active:scale-95 text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 text-primary" }), "View Restaurant Information"]
								})
							]
						})
					]
				})
			}),
			cartOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl p-5 shadow-2xl space-y-4 relative flex flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setCartOpen(false),
							className: "absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-sm font-bold text-foreground flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "h-4.5 w-4.5 text-primary" }), " Review Order Items"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-border overflow-y-auto max-h-48",
							children: cartItemsList.map(({ item, qty }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center py-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-foreground",
									children: localizedName(lang, {
										en: item.item_name_en,
										hi: item.item_name_hi,
										mr: item.item_name_mr
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-muted-foreground",
									children: [formatINR(item.price), " each"]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateQty(item.id, -1),
											className: "p-1 rounded bg-secondary",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-3 w-3" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold w-4 text-center",
											children: qty
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => updateQty(item.id, 1),
											className: "p-1 rounded bg-secondary",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3 w-3" })
										})
									]
								})]
							}, item.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center pt-2 border-t border-border text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold",
								children: "Estimated Grand Total:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black text-primary text-sm",
								children: formatINR(cartTotal)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handlePlaceOrder,
							disabled: placingOrder,
							className: "w-full h-11 bg-primary text-primary-foreground font-black text-xs rounded-xl active:scale-95 disabled:opacity-50",
							children: placingOrder ? "Placing Order..." : "Confirm & Send to Kitchen"
						})
					]
				})
			}),
			feedbackOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-4 relative flex flex-col items-center text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setFeedbackOpen(false),
							className: "absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-foreground",
							children: "Share Your Feedback"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2 py-2",
							children: [
								1,
								2,
								3,
								4,
								5
							].map((star) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setRating(star),
								className: "text-2xl transition transform active:scale-125",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-8 w-8 ${star <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}` })
							}, star))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmitFeedback,
							className: "w-full space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: feedbackText,
								onChange: (e) => setFeedbackText(e.target.value),
								placeholder: "What did you like? Any recommendations?",
								className: "w-full h-24 rounded-lg border border-input bg-background p-3 text-xs outline-none resize-none text-left",
								required: true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "w-full h-10 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-95",
								children: "Submit Review"
							})]
						})
					]
				})
			})
		]
	});
}
function MenuRow({ item, lang, qty, onAdd, onRemove }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-center gap-3 rounded-xl border border-border bg-card p-3",
		children: [
			item.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: item.photo_url,
				alt: "",
				className: "h-14 w-14 flex-shrink-0 rounded-lg object-cover",
				loading: "lazy"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-secondary text-2xl relative",
				children: ["🍽️", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute bottom-0.5 right-0.5 text-[9px]",
					children: item.is_veg ? "🟢" : "🔴"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "truncate font-semibold text-card-foreground flex items-center gap-1.5",
						children: [localizedName(lang, {
							en: item.item_name_en,
							hi: item.item_name_hi,
							mr: item.item_name_mr
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] opacity-75",
							children: item.spicy_level === "mild" ? "🌶️" : item.spicy_level === "spicy" ? "🌶️🌶️🌶️" : "🌶️🌶️"
						})]
					}),
					item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground mt-0.5 leading-tight line-clamp-2",
						children: item.description
					}),
					!item.is_available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-destructive mt-0.5",
						children: "Not available"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-bold text-primary text-xs",
					children: formatINR(item.price)
				}), item.is_available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: qty === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onAdd,
					className: "h-7 px-3 bg-primary text-primary-foreground text-[10px] font-black uppercase rounded-lg active:scale-95",
					children: "Add"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: onRemove,
							className: "p-1 rounded bg-secondary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-3 w-3" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-xs w-4 text-center",
							children: qty
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: onAdd,
							className: "p-1 rounded bg-secondary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3 w-3" })
						})
					]
				}) })]
			})
		]
	});
}
//#endregion
export { PublicMenu as component };
