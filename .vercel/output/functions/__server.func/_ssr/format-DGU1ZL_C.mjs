//#region node_modules/.nitro/vite/services/ssr/assets/format-DGU1ZL_C.js
var inr = new Intl.NumberFormat("en-IN", {
	style: "currency",
	currency: "INR",
	maximumFractionDigits: 0
});
function formatINR(value) {
	if (value == null || Number.isNaN(value)) return "₹0";
	return inr.format(value);
}
function slugify(input) {
	return (input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "shop") + "-" + Math.random().toString(36).slice(2, 6);
}
//#endregion
export { slugify as n, formatINR as t };
