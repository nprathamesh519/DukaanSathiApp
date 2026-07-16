import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./i18n-v9CumlKX.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
import { O as isRedirect, _ as useNavigate, v as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as LanguageSwitcher } from "./language-switcher-CgoQ0btN.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as getServerFnById } from "../__23tanstack-start-server-fn-resolver-Ft7PXZIG.mjs";
import { c as createServerFn, i as TSS_SERVER_FUNCTION } from "./createServerFn-CIHAFgYl.mjs";
import { t as claimPendingInvites } from "./use-my-shops-DwxrDN1a.mjs";
import { n as stringType, t as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-D7EHrC4c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var emailPasswordSchema = objectType({
	email: stringType().trim().email().max(254),
	password: stringType().min(6).max(72)
});
var createConfirmedEmailUser = createServerFn({ method: "POST" }).validator((data) => emailPasswordSchema.parse(data)).handler(createSsrRpc("8fe94220408344150894423ea533c05bbeffc3ad45b48b6b41c948ebbd4a7ec5"));
function normalizePhone(raw) {
	const digits = raw.replace(/\D/g, "");
	if (digits.length === 10) return "+91" + digits;
	if (digits.length === 12 && digits.startsWith("91")) return "+" + digits;
	if (digits.length === 13 && digits.startsWith("91")) return "+" + digits.slice(0, 12);
	return null;
}
function isValidEmail(v) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}
function AuthPage() {
	const { t } = useI18n();
	const navigate = useNavigate();
	const createConfirmedUser = useServerFn(createConfirmedEmailUser);
	const [method, setMethod] = (0, import_react.useState)("phone");
	const [step, setStep] = (0, import_react.useState)("input");
	const [phoneInput, setPhoneInput] = (0, import_react.useState)("");
	const [emailInput, setEmailInput] = (0, import_react.useState)("");
	const [passwordInput, setPasswordInput] = (0, import_react.useState)("");
	const [emailMode, setEmailMode] = (0, import_react.useState)("login");
	const [identifier, setIdentifier] = (0, import_react.useState)(null);
	const [otp, setOtp] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		supabase.auth.getUser().then(({ data }) => {
			if (data.user) navigate({ to: "/dashboard" });
		});
	}, [navigate]);
	async function sendPhoneOtp() {
		setBusy(true);
		const normalized = normalizePhone(phoneInput);
		if (!normalized) {
			setBusy(false);
			toast.error(t("auth.invalidPhone"));
			return;
		}
		const { error } = await supabase.auth.signInWithOtp({ phone: normalized });
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		setIdentifier(normalized);
		setStep("otp");
		toast.success(t("auth.otpSent"));
	}
	async function submitEmail() {
		const email = emailInput.trim();
		const password = passwordInput;
		if (!isValidEmail(email)) {
			toast.error(t("auth.invalidEmail"));
			return;
		}
		if (password.length < 6) {
			toast.error(t("auth.invalidPassword"));
			return;
		}
		setBusy(true);
		if (emailMode === "signup") {
			const created = await createConfirmedUser({ data: {
				email,
				password
			} });
			if (!created.ok) {
				setBusy(false);
				toast.error(created.message);
				return;
			}
		}
		const { data, error } = await supabase.auth.signInWithPassword({
			email,
			password
		});
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		if (data.session) {
			navigate({ to: "/dashboard" });
			return;
		}
		toast.success(t("auth.signupCheckEmail"));
	}
	async function verifyOtp() {
		if (!identifier) return;
		setBusy(true);
		const { data, error } = await supabase.auth.verifyOtp({
			phone: identifier,
			token: otp.trim(),
			type: "sms"
		});
		setBusy(false);
		if (error) {
			toast.error(t("auth.otpFailed"));
			return;
		}
		if (data.user) {
			if (method === "phone" && identifier) await claimPendingInvites(identifier);
			navigate({ to: "/dashboard" });
		}
	}
	function switchMethod(m) {
		setMethod(m);
		setStep("input");
		setOtp("");
		setIdentifier(null);
	}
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
				className: "mx-auto max-w-md px-5 pb-10 pt-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mb-6 text-2xl font-bold text-foreground",
						children: method === "phone" ? t("auth.title") : t("auth.emailTitle")
					}),
					step === "input" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-5 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => switchMethod("phone"),
							className: `h-10 rounded-lg text-sm font-medium transition-colors ${method === "phone" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
							children: t("auth.tabPhone")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => switchMethod("email"),
							className: `h-10 rounded-lg text-sm font-medium transition-colors ${method === "email" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`,
							children: t("auth.tabEmail")
						})]
					}),
					step === "input" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							method === "phone" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1.5 block text-sm font-medium text-foreground",
								children: t("auth.phoneLabel")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 rounded-xl border border-input bg-card px-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "+91"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "tel",
									inputMode: "numeric",
									autoComplete: "tel",
									value: phoneInput,
									onChange: (e) => setPhoneInput(e.target.value),
									className: "h-12 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground",
									placeholder: "98765 43210",
									maxLength: 10
								})]
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1.5 block text-sm font-medium text-foreground",
								children: t("auth.emailLabel")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								inputMode: "email",
								autoComplete: "email",
								value: emailInput,
								onChange: (e) => setEmailInput(e.target.value),
								className: "h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-ring",
								placeholder: "you@example.com"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1.5 block text-sm font-medium text-foreground",
								children: t("auth.passwordLabel")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								autoComplete: emailMode === "login" ? "current-password" : "new-password",
								value: passwordInput,
								onChange: (e) => setPasswordInput(e.target.value),
								className: "h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-ring",
								placeholder: "••••••••"
							})] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: method === "phone" ? sendPhoneOtp : submitEmail,
								disabled: busy,
								className: "h-12 w-full rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-sm disabled:opacity-60 active:scale-[0.98]",
								children: busy ? "…" : method === "phone" ? t("auth.sendOtp") : emailMode === "login" ? t("auth.loginAction") : t("auth.signupAction")
							}),
							method === "email" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setEmailMode(emailMode === "login" ? "signup" : "login"),
								className: "w-full text-sm text-muted-foreground underline",
								children: emailMode === "login" ? t("auth.needAccount") : t("auth.haveAccount")
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm text-muted-foreground",
								children: [
									identifier,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "text-primary underline",
										onClick: () => {
											setStep("input");
											setOtp("");
										},
										children: t("auth.changeNumber")
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1.5 block text-sm font-medium text-foreground",
								children: t("auth.otpLabel")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "tel",
								inputMode: "numeric",
								autoComplete: "one-time-code",
								value: otp,
								onChange: (e) => setOtp(e.target.value),
								className: "h-14 w-full rounded-xl border border-input bg-card px-4 text-center text-2xl tracking-[0.4em] text-foreground outline-none focus:border-ring",
								placeholder: "000000",
								maxLength: 6
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: verifyOtp,
								disabled: busy || otp.length < 4,
								className: "h-12 w-full rounded-xl bg-primary text-base font-semibold text-primary-foreground shadow-sm disabled:opacity-60 active:scale-[0.98]",
								children: busy ? "…" : t("auth.verify")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: sendPhoneOtp,
								disabled: busy,
								className: "w-full text-sm text-muted-foreground underline",
								children: t("auth.resend")
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 text-center text-xs text-muted-foreground",
						children: method === "phone" ? "Phone OTP requires an SMS provider configured in Supabase Auth." : emailMode === "login" ? t("auth.emailLogin") : t("auth.emailSignup")
					})
				]
			})
		]
	});
}
//#endregion
export { AuthPage as component };
