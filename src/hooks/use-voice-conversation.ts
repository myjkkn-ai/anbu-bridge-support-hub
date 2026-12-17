import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "@/contexts/LanguageContext";

type BrowserSpeechRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
};

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  }
}

const getRecognitionConstructor = () => window.SpeechRecognition ?? window.webkitSpeechRecognition;

const speechLocales: Record<Language, string> = { ta: "ta-IN", en: "en-IN", hi: "hi-IN" };
const voiceErrors: Record<Language, { unavailable: string; notUnderstood: string }> = {
  ta: { unavailable: "இந்த உலாவியில் குரல் உள்ளீடு கிடைக்கவில்லை. தயவுசெய்து தட்டச்சு செய்து அனுப்புங்கள்.", notUnderstood: "குரலைப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்." },
  en: { unavailable: "Voice input is unavailable in this browser. Please type your message.", notUnderstood: "We could not understand the voice input. Please try again." },
  hi: { unavailable: "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया अपना संदेश लिखें।", notUnderstood: "आवाज़ समझ में नहीं आई। कृपया फिर से कोशिश करें।" },
};

export const useVoiceConversation = (onTranscript: (text: string) => void, language: Language) => {
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [voiceRepliesEnabled, setVoiceRepliesEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(Boolean(getRecognitionConstructor()));
    return () => {
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    if (!voiceRepliesEnabled || !text.trim() || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLocales[language];
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [language, voiceRepliesEnabled]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const startListening = useCallback(() => {
    const Recognition = getRecognitionConstructor();
    if (!Recognition) {
      setSpeechError(voiceErrors[language].unavailable);
      return;
    }

    stopSpeaking();
    setSpeechError(null);
    setVoiceRepliesEnabled(true);
    const recognition = new Recognition();
    recognition.lang = speechLocales[language];
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (transcript) onTranscript(transcript);
    };
    recognition.onerror = (event) => {
      if (event.error !== "aborted" && event.error !== "no-speech") {
        setSpeechError(voiceErrors[language].notUnderstood);
      }
    };
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }, [language, onTranscript, stopSpeaking]);

  return {
    isListening,
    isSpeaking,
    isSupported,
    speechError,
    voiceRepliesEnabled,
    startListening,
    stopListening,
    stopSpeaking,
    setVoiceRepliesEnabled,
    speak,
  };
};