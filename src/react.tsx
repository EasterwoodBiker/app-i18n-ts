// The frontend side. An app calls createI18n(catalog) once (src/i18n.ts) and gets a provider, a
// hook and a language picker that are typed against its own catalog:
//
//   export const { I18nProvider, useI18n, LanguageSelect } = createI18n({ en, nl, de })
//   const { t, fmt } = useI18n();  t.title, t.common.signIn, fmt.currency(6.29)
//
// The first render already has the right language (cookie, then navigator.languages), so there is
// no flash of English. Choosing a language writes the shared `lang` cookie, so the backend and the
// other apps follow, and sets <html lang>.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { createFormat, type Format } from "./format.js";
import { LOCALE_NAMES, LOCALES, isLocale, languageCookie, resolveLocale, sharedCookieDomain, type Locale } from "./locale.js";

export interface I18n<T> {
  locale: Locale;
  t: T;
  fmt: Format;
  setLocale(locale: Locale): void;
}

export interface I18nOptions {
  /** For fmt's dates; default Europe/Amsterdam. */
  timeZone?: string;
  /** Domain for the language cookie. Default: the parent domain (sharedCookieDomain); null keeps
   *  the cookie on this host only. */
  cookieDomain?: string | null;
}

/** The locale this browser gets before anyone chooses: the cookie, then the browser's languages. */
export function browserLocale(): Locale {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return resolveLocale({ cookie: document.cookie, languages });
}

export function createI18n<T>(catalog: Readonly<Record<Locale, T>>, options: I18nOptions = {}) {
  const Context = createContext<I18n<T> | null>(null);

  function I18nProvider({ children, initial }: { children: ReactNode; initial?: Locale }) {
    const [locale, setLocaleState] = useState<Locale>(() => initial ?? browserLocale());

    useEffect(() => {
      document.documentElement.lang = locale;
    }, [locale]);

    const setLocale = useCallback((next: Locale) => {
      const domain = options.cookieDomain === null ? undefined : (options.cookieDomain ?? sharedCookieDomain(location.hostname));
      document.cookie = languageCookie(next, { domain, secure: location.protocol === "https:" });
      setLocaleState(next);
    }, []);

    const value = useMemo<I18n<T>>(
      () => ({ locale, t: catalog[locale], fmt: createFormat(locale, { timeZone: options.timeZone }), setLocale }),
      [locale, setLocale],
    );
    return <Context.Provider value={value}>{children}</Context.Provider>;
  }

  function useI18n(): I18n<T> {
    const value = useContext(Context);
    if (!value) throw new Error("useI18n() outside <I18nProvider>");
    return value;
  }

  /** A <select> with each language in its own name. `label` is its accessible name. */
  function LanguageSelect({ label, className }: { label: string; className?: string }) {
    const { locale, setLocale } = useI18n();
    return (
      <select
        className={className}
        aria-label={label}
        value={locale}
        onChange={(e) => {
          if (isLocale(e.target.value)) setLocale(e.target.value);
        }}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    );
  }

  return { I18nProvider, useI18n, LanguageSelect };
}
