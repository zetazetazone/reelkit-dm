// The console's language. One install runs for one account, so the language is one setting for the whole install:
// `language` in reelkit-dm.config.json ("es" or "en"), built into src/brand.ts as LANG by `npm run setup`.
// Every piece of text the console shows is written in English and goes through tl(): in Spanish it is looked up in
// the ES dictionary (src/i18n/es*.ts), keyed by the English text, and falls back to the English when a key is missing.
// test/i18n.test.ts fails when a tl("...") in src/ has no Spanish entry. {name} marks a value filled in from `vars`.
import { LANG } from "./brand";
import { ES } from "./i18n/es";

export type Lang = "en" | "es";
export const LANGUAGE: Lang = LANG === "es" ? "es" : "en";

export function tr(lang: Lang, en: string, vars?: Record<string, string | number>): string {
  const s = lang === "es" ? (ES[en] ?? en) : en;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}

export const tl = (en: string, vars?: Record<string, string | number>): string => tr(LANGUAGE, en, vars);

// The BCP 47 tag for <html lang> and for dates and numbers formatted on the server.
export const LOCALE = LANGUAGE === "es" ? "es-ES" : "en-US";
