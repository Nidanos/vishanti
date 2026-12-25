import { useId, useState } from "react";

const STORED = "learning-language";
// Suggestions only: any language's name works (ADR-0029).
const SUGGESTED: [string, string][] = [
  ["English", "English"], ["Hindi", "हिन्दी"], ["Hinglish", "Hindi in English letters"], ["Bengali", "বাংলা"], ["Marathi", "मराठी"], ["Telugu", "తెలుగు"],
  ["Tamil", "தமிழ்"], ["Gujarati", "ગુજરાતી"], ["Kannada", "ಕನ್ನಡ"], ["Malayalam", "മലയാളം"], ["Punjabi", "ਪੰਜਾਬੀ"], ["Odia", "ଓଡ଼ିଆ"], ["Urdu", "اردو"],
  ["Spanish", "Español"], ["French", "Français"], ["German", "Deutsch"], ["Portuguese", "Português"], ["Arabic", "العربية"], ["Chinese", "中文"], ["Japanese", "日本語"],
];

/** The language last used here is the next one's start, on this device. */
export function useLearningLanguage() {
  const [language, setLanguage] = useState(() => (typeof window === "undefined" ? null : window.localStorage.getItem(STORED)) ?? "English");
  const remember = () => window.localStorage.setItem(STORED, language.trim());
  return { language, setLanguage, remember };
}

export default function LanguageField({ value, onChange }: { value: string; onChange: (language: string) => void }) {
  const list = useId();
  return (
    <label className="block text-sm font-medium">Language to learn in
      <input required list={list} minLength={2} maxLength={40} value={value} onChange={(e) => onChange(e.target.value)} onFocus={(e) => e.target.select()} placeholder="Any language" className="mt-1 w-full rounded-xl border border-indigo-400/20 bg-[#0c1428] px-3 py-2.5 text-sm text-white outline-none placeholder:text-indigo-300/60 focus:border-violet-400" />
      <datalist id={list}>{SUGGESTED.map(([name, own]) => <option key={name} value={name}>{own}</option>)}</datalist>
    </label>
  );
}
