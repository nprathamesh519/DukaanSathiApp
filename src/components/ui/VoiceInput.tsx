import React, { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { Mic, MicOff } from "lucide-react";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  placeholder?: string;
}

export function VoiceInput({ onTranscript, placeholder }: VoiceInputProps) {
  const { lang } = useI18n();
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;

      // Set language based on app language
      if (lang === "hi") rec.lang = "hi-IN";
      else if (lang === "mr") rec.lang = "mr-IN";
      else rec.lang = "en-IN";

      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        onTranscript(text);
      };

      setRecognition(rec);
    }
  }, [lang, onTranscript]);

  const toggleListening = () => {
    if (!recognition) return;
    if (listening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  if (!recognition) return null;

  return (
    <button
      onClick={toggleListening}
      type="button"
      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
        listening
          ? "bg-destructive text-destructive-foreground animate-pulse"
          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
      }`}
      title={listening ? "Stop Listening" : placeholder || "Voice Search"}
    >
      {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
    </button>
  );
}
