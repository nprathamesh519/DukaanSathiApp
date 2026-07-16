import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as LanguageSwitcher } from "./language-switcher-CgoQ0btN.mjs";
import { n as slugify } from "./format-DGU1ZL_C.mjs";
import { S as Settings2, h as Store, st as CircleCheck, v as Sparkles, z as MapPin } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/onboarding-izSMpWUk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Onboarding() {
	const { t, lang } = useI18n();
	const navigate = useNavigate();
	const [wizardStep, setWizardStep] = (0, import_react.useState)(1);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [shopName, setShopName] = (0, import_react.useState)("");
	const [ownerName, setOwnerName] = (0, import_react.useState)("");
	const [restaurantType, setRestaurantType] = (0, import_react.useState)("Restaurant");
	const [gstNumber, setGstNumber] = (0, import_react.useState)("");
	const [fssaiNumber, setFssaiNumber] = (0, import_react.useState)("");
	const [address, setAddress] = (0, import_react.useState)("");
	const [area, setArea] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [state, setState] = (0, import_react.useState)("");
	const [pincode, setPincode] = (0, import_react.useState)("");
	const [googleMapsUrl, setGoogleMapsUrl] = (0, import_react.useState)("");
	const [openingTime, setOpeningTime] = (0, import_react.useState)("09:00");
	const [closingTime, setClosingTime] = (0, import_react.useState)("22:00");
	const [defaultLang, setDefaultLang] = (0, import_react.useState)(lang);
	const [currency, setCurrency] = (0, import_react.useState)("₹ Indian Rupee");
	const [timezone, setTimezone] = (0, import_react.useState)("Asia/Kolkata");
	const [createdShopId, setCreatedShopId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		supabase.auth.getUser().then(({ data }) => {
			if (data.user) setOwnerName(data.user.user_metadata?.full_name || "");
		});
	}, []);
	async function handleFinishSetup() {
		const { data: userData } = await supabase.auth.getUser();
		const user = userData.user;
		if (!user) return;
		const name = shopName.trim();
		if (!name) {
			toast.error("Restaurant Name is required!");
			setWizardStep(1);
			return;
		}
		setBusy(true);
		if (ownerName.trim()) await supabase.from("profiles").upsert({
			id: user.id,
			phone: user.phone || "",
			full_name: ownerName.trim(),
			preferred_language: lang
		});
		const { data: shopRow, error } = await supabase.from("shops").insert({
			owner_id: user.id,
			shop_name: name,
			public_menu_slug: slugify(name),
			restaurant_type: restaurantType,
			gst_number: gstNumber.trim() || null,
			fssai_number: fssaiNumber.trim() || null,
			address: address.trim() || null,
			area: area.trim() || null,
			city: city.trim() || null,
			state: state.trim() || null,
			pincode: pincode.trim() || null,
			google_maps_location: googleMapsUrl.trim() || null,
			opening_time: openingTime,
			closing_time: closingTime,
			default_language: defaultLang,
			currency: "₹",
			timezone
		}).select().single();
		setBusy(false);
		if (error) toast.error(error.message);
		else if (shopRow) {
			toast.success("Restaurant set up successfully!");
			setCreatedShopId(shopRow.id);
			localStorage.setItem("dukaansathi.activeShop", shopRow.id);
			setWizardStep(5);
		}
	}
	const trialEndsDate = /* @__PURE__ */ new Date();
	trialEndsDate.setDate(trialEndsDate.getDate() + 14);
	const trialEndsStr = trialEndsDate.toLocaleDateString([], {
		month: "long",
		day: "numeric",
		year: "numeric"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "top-center" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto flex max-w-md items-center justify-between px-5 pt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-lg font-bold text-primary",
					children: t("app.name")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-md px-5 pb-10 pt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-between items-center mb-6",
					children: [
						1,
						2,
						3,
						4,
						5
					].map((num) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${wizardStep >= num ? "bg-primary text-primary-foreground font-extrabold shadow" : "bg-muted text-muted-foreground"}`,
							children: num
						}), num < 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-0.5 w-8 mx-1 transition-all ${wizardStep > num ? "bg-primary" : "bg-muted"}` })]
					}, num))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-card border border-border rounded-2xl p-6 shadow-lg space-y-4",
					children: [
						wizardStep === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-lg font-bold text-foreground flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "h-5 w-5 text-primary" }), " Restaurant Details"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-semibold text-muted-foreground",
												children: "Restaurant Name *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: shopName,
												onChange: (e) => setShopName(e.target.value),
												placeholder: "Sharma Cafe",
												className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
												required: true
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-semibold text-muted-foreground",
												children: "Owner Name"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: ownerName,
												onChange: (e) => setOwnerName(e.target.value),
												placeholder: "Ramesh Sharma",
												className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-semibold text-muted-foreground",
												children: "Restaurant Type"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: restaurantType,
												onChange: (e) => setRestaurantType(e.target.value),
												className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Restaurant",
														children: "Restaurant"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Cafe",
														children: "Cafe"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Tea Stall",
														children: "Tea Stall"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Bakery",
														children: "Bakery"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Juice Center",
														children: "Juice Center"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Mess",
														children: "Mess"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Fast Food",
														children: "Fast Food"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Cloud Kitchen",
														children: "Cloud Kitchen"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "Other",
														children: "Other"
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "GST (optional)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: gstNumber,
													onChange: (e) => setGstNumber(e.target.value),
													placeholder: "GSTIN",
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "FSSAI License (optional)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: fssaiNumber,
													onChange: (e) => setFssaiNumber(e.target.value),
													placeholder: "FSSAI Number",
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
												})]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => shopName ? setWizardStep(2) : toast.error("Shop name required!"),
									className: "w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98",
									children: "Continue Setup"
								})
							]
						}),
						wizardStep === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-lg font-bold text-foreground flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-5 w-5 text-primary" }), " Store Address"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-semibold text-muted-foreground",
												children: "Street Address"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: address,
												onChange: (e) => setAddress(e.target.value),
												placeholder: "Shop No. 12, Main Road",
												className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "Area"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: area,
													onChange: (e) => setArea(e.target.value),
													placeholder: "Shivaji Nagar",
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "City"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: city,
													onChange: (e) => setCity(e.target.value),
													placeholder: "Pune",
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "State"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: state,
													onChange: (e) => setState(e.target.value),
													placeholder: "Maharashtra",
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "Pincode"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													value: pincode,
													onChange: (e) => setPincode(e.target.value),
													placeholder: "411001",
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none",
													maxLength: 6
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-semibold text-muted-foreground",
												children: "Google Maps Link"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: googleMapsUrl,
												onChange: (e) => setGoogleMapsUrl(e.target.value),
												placeholder: "https://maps.google.com/...",
												className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setWizardStep(1),
										className: "flex-1 h-11 bg-secondary text-foreground font-semibold rounded-xl active:scale-98 border border-border",
										children: "Previous"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setWizardStep(3),
										className: "flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98",
										children: "Next"
									})]
								})
							]
						}),
						wizardStep === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-lg font-bold text-foreground flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings2, { className: "h-5 w-5 text-primary" }), " Store Settings"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "Opening Time"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "time",
													value: openingTime,
													onChange: (e) => setOpeningTime(e.target.value),
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-semibold text-muted-foreground",
													children: "Closing Time"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "time",
													value: closingTime,
													onChange: (e) => setClosingTime(e.target.value),
													className: "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-semibold text-muted-foreground",
												children: "Default Currency"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: currency,
												disabled: true,
												className: "h-10 w-full rounded-lg border border-input bg-muted px-3 text-sm outline-none cursor-default font-semibold"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-xs font-semibold text-muted-foreground",
												children: "Time Zone"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: "Asia/Kolkata (IST)",
												disabled: true,
												className: "h-10 w-full rounded-lg border border-input bg-muted px-3 text-sm outline-none cursor-default font-semibold"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setWizardStep(2),
										className: "flex-1 h-11 bg-secondary text-foreground font-semibold rounded-xl active:scale-98 border border-border",
										children: "Previous"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setWizardStep(4),
										className: "flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98",
										children: "Next"
									})]
								})
							]
						}),
						wizardStep === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-10 w-10 text-amber-500 mx-auto animate-pulse" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-bold text-foreground",
									children: "Free Trial Activation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground px-4 leading-relaxed",
									children: "Congratulations! We have automatically activated your 14-day premium free trial."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-3 border-y border-border my-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground uppercase font-bold tracking-wide",
										children: "Trial Ends On"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-base font-bold text-primary mt-0.5",
										children: trialEndsStr
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setWizardStep(3),
										className: "flex-1 h-11 bg-secondary text-foreground font-semibold rounded-xl active:scale-98 border border-border",
										children: "Previous"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: handleFinishSetup,
										disabled: busy,
										className: "flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98",
										children: busy ? "..." : "Activate & Go"
									})]
								})
							]
						}),
						wizardStep === 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-12 w-12 text-emerald-500 mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-bold text-foreground",
									children: "Setup Complete!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground px-4",
									children: "Your store has been created successfully. Would you like to add some menu items now or skip to the dashboard?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-2 pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => navigate({ to: "/owner" }),
										className: "w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98",
										children: "Go to Dashboard"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => navigate({ to: "/owner" }),
										className: "w-full h-11 bg-secondary text-foreground font-semibold rounded-xl border border-border active:scale-98",
										children: "Skip & Add Menu Later"
									})]
								})
							]
						})
					]
				})]
			})
		]
	});
}
//#endregion
export { Onboarding as component };
