import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as LanguageSwitcher } from "./language-switcher-CgoQ0btN.mjs";
import { n as WaiterTables, t as WaiterOrderScreen } from "./WaiterOrderScreen--uChMWeK.mjs";
import { t as KitchenView } from "./KitchenView-nADDwD8S.mjs";
import { n as useMyShops } from "./use-my-shops-DwxrDN1a.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/waiter-j4ZR2au1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ACTIVE_SHOP_KEY = "dukaansathi.activeShop";
function WaiterHome() {
	const { t } = useI18n();
	const navigate = useNavigate();
	const { data: memberships } = useMyShops();
	const [activeTab, setActiveTab] = (0, import_react.useState)("tables");
	const [selectedTable, setSelectedTable] = (0, import_react.useState)(null);
	const shop = (0, import_react.useMemo)(() => {
		const saved = typeof window !== "undefined" ? localStorage.getItem(ACTIVE_SHOP_KEY) : null;
		const asWaiter = (memberships ?? []).filter((m) => m.role === "waiter" && m.accepted_at);
		return asWaiter.find((m) => m.shop_id === saved)?.shop ?? asWaiter[0]?.shop ?? null;
	}, [memberships]);
	if (!shop) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-5 text-center text-muted-foreground",
		children: t("generic.loading")
	});
	const headerWidthClass = selectedTable ? "max-w-7xl" : "max-w-md";
	const mainWidthClass = selectedTable ? "max-w-7xl" : "max-w-md";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: `mx-auto flex ${headerWidthClass} items-center justify-between px-5 pt-6`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs uppercase tracking-wide text-muted-foreground",
				children: t("role.waiter")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-lg font-bold text-primary",
				children: shop.shop_name
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: async () => {
						await supabase.auth.signOut();
						navigate({ to: "/" });
					},
					className: "rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground",
					children: t("cta.logout")
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: `mx-auto ${mainWidthClass} px-5 pt-6`,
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
		})]
	});
}
//#endregion
export { WaiterHome as component };
