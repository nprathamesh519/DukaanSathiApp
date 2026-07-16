import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as LanguageSwitcher } from "./language-switcher-CgoQ0btN.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { n as useMyShops } from "./use-my-shops-DwxrDN1a.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-CCDlz4Zh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ACTIVE_SHOP_KEY = "dukaansathi.activeShop";
function AppEntry() {
	const { t } = useI18n();
	const navigate = useNavigate();
	const { data: memberships, isLoading, refetch } = useMyShops();
	const [selectedShopId, setSelectedShopId] = (0, import_react.useState)(null);
	const accepted = (0, import_react.useMemo)(() => (memberships ?? []).filter((m) => m.accepted_at), [memberships]);
	const pending = (0, import_react.useMemo)(() => (memberships ?? []).filter((m) => !m.accepted_at), [memberships]);
	(0, import_react.useEffect)(() => {
		if (isLoading || !memberships) return;
		if (accepted.length === 0 && pending.length === 0) {
			navigate({ to: "/onboarding" });
			return;
		}
		if (accepted.length === 1) {
			routeIntoShop(accepted[0], navigate);
			return;
		}
		const saved = typeof window !== "undefined" ? localStorage.getItem(ACTIVE_SHOP_KEY) : null;
		const match = accepted.find((m) => m.shop_id === saved);
		if (match) {
			routeIntoShop(match, navigate);
			return;
		}
		setSelectedShopId(accepted[0]?.shop_id ?? null);
	}, [
		isLoading,
		memberships,
		accepted,
		pending,
		navigate
	]);
	async function acceptInvite(m) {
		const { error } = await supabase.from("shop_members").update({ accepted_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", m.id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("✓");
		refetch();
	}
	async function declineInvite(m) {
		await supabase.from("shop_members").update({ is_active: false }).eq("id", m.id);
		refetch();
	}
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FullPageStatus, { children: t("generic.loading") });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "top-center" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto flex max-w-md items-center justify-between px-5 pt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-lg font-bold text-primary",
					children: t("app.name")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground",
						onClick: async () => {
							await supabase.auth.signOut();
							navigate({ to: "/" });
						},
						children: t("cta.logout")
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-md space-y-6 px-5 pb-10 pt-8",
				children: [pending.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground",
					children: t("invite.pending")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: pending.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-border bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-card-foreground",
								children: m.shop?.shop_name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 text-xs text-muted-foreground",
								children: m.role === "waiter" ? t("role.waiter") : t("role.owner")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => acceptInvite(m),
									className: "h-10 flex-1 rounded-lg bg-primary text-sm font-semibold text-primary-foreground",
									children: t("invite.accept")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => declineInvite(m),
									className: "h-10 flex-1 rounded-lg border border-border text-sm text-foreground",
									children: t("invite.decline")
								})]
							})
						]
					}, m.id))
				})] }), accepted.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground",
					children: "Choose a shop"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: accepted.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => routeIntoShop(m, navigate),
						className: "flex w-full items-center justify-between rounded-xl border p-4 text-left " + (selectedShopId === m.shop_id ? "border-primary bg-primary/5" : "border-border bg-card"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold text-card-foreground",
							children: m.shop?.shop_name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: m.role === "owner" ? t("role.owner") : t("role.waiter")
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "›"
						})]
					}) }, m.id))
				})] })]
			})
		]
	});
}
function routeIntoShop(m, navigate) {
	try {
		localStorage.setItem(ACTIVE_SHOP_KEY, m.shop_id);
	} catch {}
	if (m.role === "owner") navigate({ to: "/owner" });
	else navigate({ to: "/waiter" });
}
function FullPageStatus({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background text-muted-foreground",
		children
	});
}
//#endregion
export { AppEntry as component };
