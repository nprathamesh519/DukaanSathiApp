import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as localizedName, r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { A as Play, dt as Check, s as UserCheck, st as CircleCheck, ut as ChefHat } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/KitchenView-nADDwD8S.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function KitchenView({ shopId }) {
	const { lang } = useI18n();
	const [kitchenItems, setKitchenItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchKitchenItems();
		const channel = supabase.channel("kitchen-orders-channel").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "table_order_items"
		}, () => {
			fetchKitchenItems();
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [shopId]);
	async function fetchKitchenItems() {
		const { data, error } = await supabase.from("table_order_items").select(`
        *,
        menu_item:menu_items(item_name_en, item_name_hi, item_name_mr),
        table_order:table_orders(
          id,
          status,
          waiter:profiles(full_name),
          table:tables(table_number)
        )
      `).order("added_at", { ascending: true });
		if (error) console.error(error);
		else {
			const activeItems = (data || []).filter((item) => {
				return item.menu_item && item.table_order && item.table_order.status !== "completed";
			});
			setKitchenItems(activeItems);
		}
	}
	async function handleStatusUpdate(itemId, newStatus) {
		const { error } = await supabase.from("table_order_items").update({ status: newStatus }).eq("id", itemId);
		if (error) toast.error(error.message);
		else {
			toast.success(`Item status updated to ${newStatus}!`);
			if (newStatus === "ready") {
				const { data: itemData } = await supabase.from("table_order_items").select("table_order:table_orders(table_id)").eq("id", itemId).maybeSingle();
				const tableId = itemData?.table_order?.table_id;
				if (tableId) await supabase.from("tables").update({ status: "ready_to_serve" }).eq("id", tableId);
			}
			fetchKitchenItems();
		}
	}
	const newOrders = kitchenItems.filter((item) => item.status === "pending" || !item.status);
	const preparingOrders = kitchenItems.filter((item) => item.status === "preparing");
	const readyOrders = kitchenItems.filter((item) => item.status === "ready");
	const servedOrders = kitchenItems.filter((item) => item.status === "served");
	function renderCard(item) {
		const name = localizedName(lang, {
			en: item.menu_item?.item_name_en,
			hi: item.menu_item?.item_name_hi,
			mr: item.menu_item?.item_name_mr
		});
		const waiterName = item.table_order?.waiter?.full_name || "Self / Guest";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-background border border-border p-4 rounded-xl shadow-sm space-y-2.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] font-extrabold uppercase tracking-wide bg-primary/10 text-primary px-2 py-0.5 rounded-full",
						children: ["Table ", item.table_order?.table?.table_number || "Counter"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[9px] text-muted-foreground font-semibold flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "h-3 w-3" }),
							" ",
							waiterName
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "font-bold text-sm text-foreground",
					children: [
						name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-primary font-black",
							children: ["x", item.quantity]
						})
					]
				}), item.note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-[10px] text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-100 mt-1",
					children: ["Note: ", item.note]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-1 flex gap-2",
					children: [
						item.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleStatusUpdate(item.id, "preparing"),
							className: "w-full h-8 bg-amber-500 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-3 w-3 fill-white" }), " Start Preparing"]
						}),
						item.status === "preparing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleStatusUpdate(item.id, "ready"),
							className: "w-full h-8 bg-emerald-600 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Food Ready"]
						}),
						item.status === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleStatusUpdate(item.id, "served"),
							className: "w-full h-8 bg-indigo-600 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 active:scale-95 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" }), " Mark Served"]
						})
					]
				})
			]
		}, item.id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 border-b border-border pb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChefHat, { className: "h-6 w-6 text-primary animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold text-foreground",
				children: "Kitchen Display System"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 md:grid-cols-4 gap-4 h-[calc(100vh-220px)] overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-rose-500 animate-ping" }), "New Orders"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded-full",
							children: newOrders.length
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto space-y-3 pr-1",
						children: newOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-muted-foreground text-center py-6",
							children: "No new tickets."
						}) : newOrders.map(renderCard)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-amber-500" }), "Preparing"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full",
							children: preparingOrders.length
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto space-y-3 pr-1",
						children: preparingOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-muted-foreground text-center py-6",
							children: "No items preparing."
						}) : preparingOrders.map(renderCard)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-emerald-500" }), "Ready for pickup"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full",
							children: readyOrders.length
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto space-y-3 pr-1",
						children: readyOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-muted-foreground text-center py-6",
							children: "No ready items."
						}) : readyOrders.map(renderCard)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col bg-muted/40 rounded-2xl p-4 border border-border/80 h-full min-h-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-indigo-500" }), "Served today"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black bg-indigo-500/10 text-indigo-600 px-2 py-0.5 rounded-full",
							children: servedOrders.length
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto space-y-3 pr-1",
						children: servedOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-muted-foreground text-center py-6",
							children: "No served items logged."
						}) : servedOrders.map(renderCard)
					})]
				})
			]
		})]
	});
}
//#endregion
export { KitchenView as t };
