import { r as __toESM } from "./_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "./_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./_ssr/i18n-v9CumlKX.mjs";
import { t as supabase } from "./_ssr/client-CM8CdaZw.mjs";
import { t as Route } from "./_slug-5gtVVpd0.mjs";
import { t as LanguageSwitcher } from "./_ssr/language-switcher-CgoQ0btN.mjs";
import { it as ClipboardList, v as Sparkles } from "./_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "./_libs/sonner.mjs";
import { n as WaiterTables, t as WaiterOrderScreen } from "./_ssr/WaiterOrderScreen--uChMWeK.mjs";
import { t as KitchenView } from "./_ssr/KitchenView-nADDwD8S.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-BGK4bSyk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function StaffSlugPortal() {
	const { slug } = Route.useParams();
	const { t } = useI18n();
	const [shop, setShop] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [phone, setPhone] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") return localStorage.getItem("dukaansathi.staff.phone") || "";
		return "";
	});
	const [name, setName] = (0, import_react.useState)("");
	const [address, setAddress] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("unregistered");
	const [memberRecord, setMemberRecord] = (0, import_react.useState)(null);
	const [activeTab, setActiveTab] = (0, import_react.useState)("tables");
	const [selectedTable, setSelectedTable] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		fetchShopAndStatus();
	}, [slug, phone]);
	async function fetchShopAndStatus() {
		setLoading(true);
		const { data: shopData, error: shopErr } = await supabase.from("shops").select("id, shop_name, public_menu_slug").eq("public_menu_slug", slug).maybeSingle();
		if (shopErr || !shopData) {
			toast.error("Shop not found!");
			setLoading(false);
			return;
		}
		setShop(shopData);
		if (phone) {
			const { data: membership, error: memErr } = await supabase.from("shop_members").select("id, accepted_at, is_active, role, staff:staff(id, staff_name, phone)").eq("shop_id", shopData.id).eq("invited_phone", phone).eq("role", "waiter").maybeSingle();
			if (memErr) {
				console.error(memErr);
				setStatus("unregistered");
			} else if (membership) {
				setMemberRecord(membership);
				if (membership.accepted_at && membership.is_active) setStatus("approved");
				else setStatus("pending");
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
			role: "Waiter",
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
			role: "waiter",
			staff_id: staffRow.id,
			is_active: false,
			accepted_at: null
		});
		if (memErr) {
			toast.error(memErr.message);
			setLoading(false);
			return;
		}
		localStorage.setItem("dukaansathi.staff.phone", normalizedPhone);
		setPhone(normalizedPhone);
		setStatus("pending");
		setLoading(false);
		toast.success("Registration request submitted to Owner!");
	}
	function handleReset() {
		localStorage.removeItem("dukaansathi.staff.phone");
		setPhone("");
		setName("");
		setAddress("");
		setStatus("unregistered");
	}
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm",
		children: t("generic.loading")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "top-center" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto flex max-w-md items-center justify-between px-5 pt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs uppercase tracking-wide text-muted-foreground",
					children: "Staff Portal"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-lg font-bold text-primary",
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
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-8 w-8 text-primary mx-auto" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-lg font-bold text-foreground",
										children: "Waiter Registration"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Submit details for owner approval to access Waiter dashboard."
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-semibold text-muted-foreground",
									children: "Address / Notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: address,
									onChange: (e) => setAddress(e.target.value),
									placeholder: "Local address details",
									className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl flex items-center justify-center gap-2 active:scale-98",
								children: "Request Portal Access"
							})
						]
					}),
					status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card border border-border rounded-2xl p-6 text-center space-y-4 shadow-lg",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-10 w-10 text-amber-500 mx-auto animate-pulse" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-bold text-foreground",
								children: "Approval Pending"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground px-4",
								children: "Your details have been submitted. Once the owner approves your waiter profile, this page will unlock."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold text-muted-foreground py-2 border-y border-border",
								children: ["Phone: ", phone]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleReset,
								className: "text-xs text-rose-600 underline font-semibold active:scale-95",
								children: "Cancel / Register another phone"
							})
						]
					}),
					status === "approved" && shop && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: selectedTable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaiterOrderScreen, {
							shopId: shop.id,
							table: selectedTable,
							onBack: () => setSelectedTable(null)
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setActiveTab("tables"),
								className: `h-10 rounded-lg text-sm font-medium transition-colors ${activeTab === "tables" ? "bg-card text-foreground shadow-sm font-bold" : "text-muted-foreground"}`,
								children: t("waiter.myTables")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setActiveTab("kitchen"),
								className: `h-10 rounded-lg text-sm font-medium transition-colors ${activeTab === "kitchen" ? "bg-card text-foreground shadow-sm font-bold" : "text-muted-foreground"}`,
								children: "Kitchen View"
							})]
						}), activeTab === "tables" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WaiterTables, {
							shopId: shop.id,
							onSelectTable: setSelectedTable
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KitchenView, { shopId: shop.id })] })
					})
				]
			})
		]
	});
}
//#endregion
export { StaffSlugPortal as component };
