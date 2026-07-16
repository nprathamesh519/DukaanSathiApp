import { r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./i18n-v9CumlKX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/language-switcher-CgoQ0btN.js
var import_jsx_runtime = require_jsx_runtime();
var LANGS = [
	{
		code: "hi",
		label: "हिं"
	},
	{
		code: "mr",
		label: "मरा"
	},
	{
		code: "en",
		label: "EN"
	}
];
function LanguageSwitcher() {
	const { lang, setLang } = useI18n();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "inline-flex rounded-full border border-border bg-card p-1 text-xs",
		children: LANGS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => setLang(l.code),
			className: "rounded-full px-3 py-1 font-medium transition-colors " + (lang === l.code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"),
			children: l.label
		}, l.code))
	});
}
//#endregion
export { LanguageSwitcher as t };
