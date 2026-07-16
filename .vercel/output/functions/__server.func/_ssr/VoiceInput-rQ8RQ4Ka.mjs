import { r as __toESM } from "../_runtime.mjs";
import { i as require_react, r as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { r as useI18n } from "./i18n-v9CumlKX.mjs";
import { I as Mic, L as MicOff } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VoiceInput-rQ8RQ4Ka.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function VoiceInput({ onTranscript, placeholder }) {
	const { lang } = useI18n();
	const [listening, setListening] = (0, import_react.useState)(false);
	const [recognition, setRecognition] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
		if (SpeechRecognition) {
			const rec = new SpeechRecognition();
			rec.continuous = false;
			rec.interimResults = false;
			if (lang === "hi") rec.lang = "hi-IN";
			else if (lang === "mr") rec.lang = "mr-IN";
			else rec.lang = "en-IN";
			rec.onstart = () => setListening(true);
			rec.onend = () => setListening(false);
			rec.onerror = () => setListening(false);
			rec.onresult = (event) => {
				const text = event.results[0][0].transcript;
				onTranscript(text);
			};
			setRecognition(rec);
		}
	}, [lang, onTranscript]);
	const toggleListening = () => {
		if (!recognition) return;
		if (listening) recognition.stop();
		else recognition.start();
	};
	if (!recognition) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		onClick: toggleListening,
		type: "button",
		className: `flex h-10 w-10 items-center justify-center rounded-xl transition-all ${listening ? "bg-destructive text-destructive-foreground animate-pulse" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`,
		title: listening ? "Stop Listening" : placeholder || "Voice Search",
		children: listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "h-5 w-5" })
	});
}
//#endregion
export { VoiceInput as t };
