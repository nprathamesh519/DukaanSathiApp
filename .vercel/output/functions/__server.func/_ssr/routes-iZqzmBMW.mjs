import { r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./i18n-v9CumlKX.mjs";
import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as LanguageSwitcher } from "./language-switcher-CgoQ0btN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-iZqzmBMW.js
var import_jsx_runtime = require_jsx_runtime();
function Landing() {
	const { t } = useI18n();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mx-auto flex max-w-md items-center justify-between px-5 pt-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xl font-bold text-primary",
				style: { fontFamily: "var(--font-display)" },
				children: t("app.name")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-md px-5 pb-10 pt-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.5_0.18_25)] p-6 text-primary-foreground shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl leading-tight font-bold",
						children: t("app.name")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm opacity-90",
						children: t("app.tagline")
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-6 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeatureRow, {
							emoji: "📱",
							title: "फोन OTP लॉगिन",
							desc: "मालिक और वेटर दोनों के लिए"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeatureRow, {
							emoji: "🍽️",
							title: "टेबल + किचन ऑर्डर",
							desc: "वेटर सीधे किचन में भेजें"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeatureRow, {
							emoji: "📊",
							title: "मुनाफा और स्टॉक",
							desc: "सिर्फ मालिक देख सकता है"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeatureRow, {
							emoji: "🔗",
							title: "QR मेन्यू",
							desc: "ग्राहक फोन से देखें"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 flex flex-col gap-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/auth",
						className: "inline-flex h-12 items-center justify-center rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-sm active:scale-[0.98]",
						children: t("cta.getStarted")
					})
				})
			]
		})]
	});
}
function FeatureRow({ emoji, title, desc }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-start gap-3 rounded-xl border border-border bg-card p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-2xl",
			children: emoji
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-semibold text-card-foreground",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-sm text-muted-foreground",
			children: desc
		})] })]
	});
}
//#endregion
export { Landing as component };
