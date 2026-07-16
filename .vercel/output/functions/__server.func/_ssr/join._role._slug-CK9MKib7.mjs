import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as localizedName, r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { t as LanguageSwitcher } from "./language-switcher-CgoQ0btN.mjs";
import { K as House, V as Lock, _t as Bell, o as User, rt as Coffee, v as Sparkles } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { n as WaiterTables, t as WaiterOrderScreen } from "./WaiterOrderScreen--uChMWeK.mjs";
import { t as Route } from "./join._role._slug-BJOoNtV-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/join._role._slug-CK9MKib7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function StaffJoinPortal() {
	const { role, slug } = Route.useParams();
	const { t, lang } = useI18n();
	const [shop, setShop] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [name, setName] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") return localStorage.getItem(`dukaansathi.staff.phone.${role}`) || "";
		return "";
	});
	const [address, setAddress] = (0, import_react.useState)("");
	const [experience, setExperience] = (0, import_react.useState)("");
	const [photoUrl, setPhotoUrl] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("unregistered");
	const [memberRecord, setMemberRecord] = (0, import_react.useState)(null);
	const [waiterActiveTab, setWaiterActiveTab] = (0, import_react.useState)("tables");
	const [selectedTable, setSelectedTable] = (0, import_react.useState)(null);
	const [kitchenItems, setKitchenItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchShopAndStatus();
	}, [
		slug,
		phone,
		role
	]);
	(0, import_react.useEffect)(() => {
		if (status !== "approved" || !shop) return;
		const channel = supabase.channel("staff-dashboard-realtime").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "table_order_items"
		}, () => {
			if (role === "chef") fetchKitchenItems(shop.id);
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "notifications_log"
		}, () => {
			if (role === "chef") fetchKitchenItems(shop.id);
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [
		status,
		shop,
		role
	]);
	(0, import_react.useEffect)(() => {
		if (status !== "approved" || role !== "waiter" || !shop) return;
		const readyChannel = supabase.channel("waiter-food-ready-toast").on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "table_order_items"
		}, async (payload) => {
			if (payload.new && payload.new.status === "ready" && payload.old?.status !== "ready") {
				const { data: itemData } = await supabase.from("table_order_items").select(`
                quantity,
                menu_item:menu_items(item_name_en),
                table_order:table_orders(
                  table:tables(table_number)
                )
              `).eq("id", payload.new.id).maybeSingle();
				if (itemData) {
					const itemName = itemData.menu_item?.item_name_en || "Food Item";
					const tableNum = itemData.table_order?.table?.table_number || "Counter";
					toast.success(`🍳 Food Ready: Table ${tableNum} - ${itemData.quantity}x ${itemName} is ready!`, { duration: 6e3 });
				}
			}
		}).subscribe();
		return () => {
			supabase.removeChannel(readyChannel);
		};
	}, [
		status,
		shop,
		role
	]);
	async function fetchShopAndStatus() {
		setLoading(true);
		const { data: shopData } = await supabase.from("shops").select("id, shop_name, public_menu_slug").eq("public_menu_slug", slug).maybeSingle();
		if (!shopData) {
			toast.error("Shop not found!");
			setLoading(false);
			return;
		}
		setShop(shopData);
		if (phone) {
			const { data: membership } = await supabase.from("shop_members").select("id, accepted_at, is_active, role, staff_id").eq("shop_id", shopData.id).eq("invited_phone", phone).eq("role", role).maybeSingle();
			if (membership) {
				setMemberRecord(membership);
				if (membership.accepted_at && membership.is_active) {
					setStatus("approved");
					if (role === "chef") fetchKitchenItems(shopData.id);
				} else setStatus("pending");
			} else setStatus("unregistered");
		} else setStatus("unregistered");
		setLoading(false);
	}
	async function handleRegister(e) {
		e.preventDefault();
		if (!name.trim() || !phone.trim() || !shop) return;
		let normalizedPhone = phone.trim();
		if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;
		setLoading(true);
		const { data: staffRow, error: staffErr } = await supabase.from("staff").insert({
			shop_id: shop.id,
			staff_name: name.trim(),
			role: role.charAt(0).toUpperCase() + role.slice(1),
			phone: normalizedPhone
		}).select().single();
		if (staffErr) {
			toast.error(staffErr.message);
			setLoading(false);
			return;
		}
		const { error: memErr } = await supabase.from("shop_members").insert({
			shop_id: shop.id,
			invited_phone: normalizedPhone,
			role,
			staff_id: staffRow.id,
			is_active: false,
			accepted_at: null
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
	async function fetchKitchenItems(shopIdStr) {
		const { data } = await supabase.from("table_order_items").select(`
        *,
        menu_item:menu_items(item_name_en, item_name_hi, item_name_mr),
        table_order:table_orders(
          id,
          status,
          waiter:profiles(full_name),
          table:tables(table_number)
        )
      `).order("added_at", { ascending: true });
		const activeItems = (data || []).filter((item) => {
			return item.menu_item && item.table_order && item.table_order.status !== "completed";
		});
		setKitchenItems(activeItems);
	}
	async function handleChefStatusUpdate(itemId, newStatus, tableNum) {
		const { error } = await supabase.from("table_order_items").update({ status: newStatus }).eq("id", itemId);
		if (error) toast.error(error.message);
		else {
			toast.success(`Food set to ${newStatus}!`);
			if (newStatus === "ready" && shop) await supabase.from("notifications_log").insert({
				shop_id: shop.id,
				type: `Table ${tableNum} Food Ready`,
				read: false
			});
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
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm font-bold animate-pulse",
		children: "Connecting to DukaanSathi Server..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-20",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "top-center" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto flex max-w-md items-center justify-between px-5 pt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-[10px] uppercase font-black tracking-widest text-primary flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }), " Staff Secure Node"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-bold text-foreground",
					children: shop?.shop_name
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-md px-5 pt-6",
				children: [
					status === "unregistered" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleRegister,
						className: "bg-card border border-border rounded-2xl p-6 space-y-4 shadow-lg",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-10 w-10 text-primary mx-auto animate-bounce" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "text-lg font-black text-foreground capitalize",
										children: ["Join as ", role]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Register your details. Access will unlock upon owner approval."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Full Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: name,
									onChange: (e) => setName(e.target.value),
									placeholder: "Ramesh Kumar",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Mobile Phone"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "tel",
									value: phone,
									onChange: (e) => setPhone(e.target.value),
									placeholder: "9876543210",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
									maxLength: 10,
									required: true
								})]
							}),
							role === "chef" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Experience (in years)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: experience,
									onChange: (e) => setExperience(e.target.value),
									placeholder: "e.g. 5 Years in Tandoor",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Address Details"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: address,
									onChange: (e) => setAddress(e.target.value),
									placeholder: "City, Local area details",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "w-full h-11 bg-primary text-primary-foreground font-black text-xs uppercase rounded-xl active:scale-98 transition shadow",
								children: "Request Portal Approval"
							})
						]
					}),
					status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border rounded-2xl p-6 text-center space-y-4 shadow-lg",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-12 w-12 text-amber-500 mx-auto animate-pulse" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-black text-foreground",
								children: "Pending Approval"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground px-4",
								children: "Your registration is sent. Once the owner approves your staff role inside the dashboard, your workspace will activate."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold text-muted-foreground py-2.5 border-y border-border",
								children: [
									"Phone: ",
									phone,
									" | Role: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "capitalize",
										children: role
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleReset,
								className: "text-xs text-rose-600 underline font-bold active:scale-95 transition",
								children: "Reset / Cancel request"
							})
						]
					}),
					status === "approved" && shop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [role === "waiter" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: selectedTable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaiterOrderScreen, {
								shopId: shop.id,
								table: selectedTable,
								onBack: () => setSelectedTable(null)
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									waiterActiveTab === "tables" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaiterTables, {
											shopId: shop.id,
											onSelectTable: setSelectedTable
										})
									}),
									waiterActiveTab === "requests" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaiterRequestsList, {
											shopId: shop.id,
											tableNumber: null
										})
									}),
									waiterActiveTab === "kitchen" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaiterKitchenStatus, { shopId: shop.id })
									}),
									waiterActiveTab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-card border border-border rounded-2xl p-5 text-center space-y-4 shadow-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-12 w-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center text-lg font-bold",
												children: "W"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "font-bold text-foreground",
												children: "Waiter Dashboard Terminal"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: phone
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: handleReset,
												className: "w-full h-10 border border-rose-500/20 text-rose-600 font-bold text-xs rounded-xl hover:bg-rose-50 active:scale-95",
												children: "Logout Staff Profile"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border flex justify-around items-center h-16 shadow-lg",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setWaiterActiveTab("tables"),
												className: `flex flex-col items-center justify-center w-full h-full transition ${waiterActiveTab === "tables" ? "text-primary font-black scale-105" : "text-muted-foreground"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] mt-0.5",
													children: "My Tables"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setWaiterActiveTab("requests"),
												className: `flex flex-col items-center justify-center w-full h-full transition relative ${waiterActiveTab === "requests" ? "text-primary font-black scale-105" : "text-muted-foreground"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] mt-0.5",
													children: "Calls"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setWaiterActiveTab("kitchen"),
												className: `flex flex-col items-center justify-center w-full h-full transition ${waiterActiveTab === "kitchen" ? "text-primary font-black scale-105" : "text-muted-foreground"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coffee, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] mt-0.5",
													children: "Kitchen"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setWaiterActiveTab("profile"),
												className: `flex flex-col items-center justify-center w-full h-full transition ${waiterActiveTab === "profile" ? "text-primary font-black scale-105" : "text-muted-foreground"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] mt-0.5",
													children: "Profile"
												})]
											})
										]
									})
								]
							})
						}), role === "chef" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChefWorkspaceView, {
							kitchenItems,
							onStatusUpdate: handleChefStatusUpdate,
							onLogout: handleReset,
							lang
						})]
					})
				]
			})
		]
	});
}
function ChefWorkspaceView({ kitchenItems, onStatusUpdate, onLogout, lang }) {
	const newOrders = kitchenItems.filter((i) => i.status === "pending" || !i.status);
	const preparingOrders = kitchenItems.filter((i) => i.status === "preparing");
	const readyOrders = kitchenItems.filter((i) => i.status === "ready");
	const completedOrders = kitchenItems.filter((i) => i.status === "served" || i.status === "completed");
	const [chefTab, setChefTab] = (0, import_react.useState)("new");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-4 gap-1 bg-muted p-1 rounded-xl text-[10px] font-black uppercase text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setChefTab("new"),
					className: `py-2 rounded transition-all ${chefTab === "new" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
					children: [
						"New (",
						newOrders.length,
						")"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setChefTab("preparing"),
					className: `py-2 rounded transition-all ${chefTab === "preparing" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
					children: [
						"Prep (",
						preparingOrders.length,
						")"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setChefTab("ready"),
					className: `py-2 rounded transition-all ${chefTab === "ready" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
					children: [
						"Ready (",
						readyOrders.length,
						")"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setChefTab("completed"),
					className: `py-2 rounded transition-all ${chefTab === "completed" ? "bg-card text-foreground shadow font-bold" : "text-muted-foreground"}`,
					children: "Done"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				chefTab === "new" && renderChefList(newOrders, "Accept", "preparing", "bg-rose-500/5 border-rose-500/20 text-rose-950"),
				chefTab === "preparing" && renderChefList(preparingOrders, "Set Ready", "ready", "bg-blue-500/5 border-blue-500/20 text-blue-950"),
				chefTab === "ready" && renderChefList(readyOrders, "Mark Served", "served", "bg-violet-500/5 border-violet-500/20 text-violet-950"),
				chefTab === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [completedOrders.slice(-5).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-muted/10 border border-border rounded-xl text-xs flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							item.menu_item?.item_name_en,
							" x",
							item.quantity
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-emerald-600 font-bold uppercase text-[9px]",
							children: "Completed"
						})]
					}, item.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onLogout,
						className: "w-full h-10 mt-6 border border-rose-500/20 text-rose-600 font-bold text-xs rounded-xl active:scale-95",
						children: "Logout Chef Profile"
					})]
				})
			]
		})]
	});
	function renderChefList(list, buttonLabel, targetStatus, styleCard) {
		if (list.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-center py-10 text-xs text-muted-foreground border border-dashed border-border rounded-2xl bg-card",
			children: "No food tickets in this section."
		});
		return list.map((item) => {
			const name = localizedName(lang, {
				en: item.menu_item?.item_name_en,
				hi: item.menu_item?.item_name_hi,
				mr: item.menu_item?.item_name_mr
			});
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `p-4 rounded-2xl border ${styleCard} space-y-3 shadow-sm`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-extrabold text-sm uppercase",
							children: ["Table ", item.table_order?.table?.table_number || "Counter"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] opacity-75",
							children: ["By: ", item.table_order?.waiter?.full_name || "Self"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-border/30 pt-2 flex justify-between items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-bold text-sm",
							children: [
								name,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-primary font-black",
									children: ["x", item.quantity]
								})
							]
						})
					}),
					item.special_note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[10px] font-bold bg-rose-500/10 text-rose-700 px-2 py-0.5 rounded border border-rose-500/20",
						children: ["Note: ", item.special_note]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => onStatusUpdate(item.id, targetStatus, item.table_order?.table?.table_number || "Counter"),
						className: "w-full h-9 bg-primary text-primary-foreground font-black text-xs uppercase rounded-lg active:scale-95 transition shadow-sm",
						children: buttonLabel
					})
				]
			}, item.id);
		});
	}
}
function WaiterRequestsList({ shopId }) {
	const [requests, setRequests] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchRequests();
		const interval = setInterval(fetchRequests, 8e3);
		return () => clearInterval(interval);
	}, [shopId]);
	async function fetchRequests() {
		const { data } = await supabase.from("notifications_log").select("*").eq("shop_id", shopId).eq("read", false).order("sent_at", { ascending: false });
		setRequests(data || []);
	}
	async function handleDismiss(id) {
		await supabase.from("notifications_log").update({ read: true }).eq("id", id);
		toast.success("Request processed successfully!");
		fetchRequests();
	}
	if (requests.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-center py-10 text-xs text-muted-foreground border border-dashed border-border rounded-2xl bg-card",
		children: "No active calls or requests."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-2",
		children: requests.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-4 rounded-xl border border-rose-500/25 bg-rose-500/5 text-xs flex justify-between items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "font-extrabold text-rose-950",
				children: ["🔔 ", r.type]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-[10px] text-rose-700/80 mt-0.5",
				children: [
					"Received:",
					" ",
					new Date(r.sent_at).toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit"
					})
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => handleDismiss(r.id),
				className: "px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg active:scale-95 transition",
				children: "Dismiss"
			})]
		}, r.id))
	});
}
function WaiterKitchenStatus({ shopId }) {
	const [items, setItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		fetchKitchenStatusItems();
		const interval = setInterval(fetchKitchenStatusItems, 8e3);
		return () => clearInterval(interval);
	}, [shopId]);
	async function fetchKitchenStatusItems() {
		const { data } = await supabase.from("table_order_items").select(`
        *,
        menu_item:menu_items(item_name_en),
        table_order:table_orders(
          status,
          table_id,
          table:tables(table_number)
        )
      `).neq("status", "served").order("added_at", { ascending: false });
		const active = (data || []).filter((item) => item.table_order && item.table_order.status !== "completed");
		setItems(active);
	}
	async function handleServe(item) {
		const { error } = await supabase.from("table_order_items").update({ status: "served" }).eq("id", item.id);
		if (!error) {
			if (item.table_order?.table_id) await supabase.from("tables").update({ status: "eating" }).eq("id", item.table_order.table_id);
			toast.success("Food served!");
			fetchKitchenStatusItems();
		} else toast.error(error.message);
	}
	if (items.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-center py-10 text-xs text-muted-foreground border border-dashed border-border rounded-2xl bg-card",
		children: "No active orders cooking or waiting in the kitchen."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card border border-border p-4 rounded-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "text-xs font-bold text-foreground mb-1",
				children: "Kitchen Status Tracker Guide"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[10px] text-muted-foreground leading-relaxed",
				children: ["Follow your active table items through each kitchen preparation phase:", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block mt-1 font-semibold text-primary",
					children: "KOT Sent ➡️ Preparing ➡️ Ready for Pickup"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-2",
			children: items.map((it) => {
				const status = it.status || "pending";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 rounded-2xl border border-border bg-card shadow-sm space-y-3 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-extrabold text-foreground",
							children: [
								"Table ",
								it.table_order?.table?.table_number,
								": ",
								it.menu_item?.item_name_en,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-primary font-black",
									children: ["x", it.quantity]
								})
							]
						}), it.special_note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[9px] text-rose-600 font-bold mt-0.5",
							children: ["Note: ", it.special_note]
						})] }), status === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => handleServe(it),
							className: "px-3 h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg active:scale-95 transition shadow-sm",
							children: "Mark Served"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3 gap-1 pt-1",
						children: [
							{
								key: "pending",
								label: "KOT Sent",
								color: "bg-orange-500 text-white"
							},
							{
								key: "preparing",
								label: "Preparing",
								color: "bg-amber-500 text-white"
							},
							{
								key: "ready",
								label: "Ready",
								color: "bg-violet-600 text-white"
							}
						].map((step, idx) => {
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `py-1 rounded text-center text-[9px] font-bold ${status === step.key ? step.color : status === "preparing" && idx < 1 || status === "ready" && idx < 2 ? "bg-primary/10 text-primary border border-primary/20" : "bg-muted text-muted-foreground border border-border"}`,
								children: step.label
							}, step.key);
						})
					})]
				}, it.id);
			})
		})]
	});
}
//#endregion
export { StaffJoinPortal as component };
