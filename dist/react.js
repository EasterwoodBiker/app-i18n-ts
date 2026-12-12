import { jsx as _jsx } from "react/jsx-runtime";
// The frontend side. An app calls createI18n(catalog) once (src/i18n.ts) and gets a provider, a
// hook and a language picker that are typed against its own catalog:
//
//   export const { I18nProvider, useI18n, LanguageSelect } = createI18n({ en, nl, de })
//   const { t, fmt } = useI18n();  t.title, t.common.signIn, fmt.currency(6.29)
//
// The first render already has the right language (cookie, then navigator.languages), so there is
// no flash of English. Choosing a language writes the shared `lang` cookie, so the backend and the
// other apps follow, and sets <html lang>.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createFormat } from "./format.js";
import { LOCALE_NAMES, LOCALES, isLocale, languageCookie, resolveLocale, sharedCookieDomain } from "./locale.js";
/** The locale this browser gets before anyone chooses: the cookie, then the browser's languages. */
export function browserLocale() {
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
    return resolveLocale({ cookie: document.cookie, languages });
}
export function createI18n(catalog, options = {}) {
    const Context = createContext(null);
    function I18nProvider({ children, initial }) {
        const [locale, setLocaleState] = useState(() => initial ?? browserLocale());
        useEffect(() => {
            document.documentElement.lang = locale;
        }, [locale]);
        const setLocale = useCallback((next) => {
            const domain = options.cookieDomain === null ? undefined : (options.cookieDomain ?? sharedCookieDomain(location.hostname));
            document.cookie = languageCookie(next, { domain, secure: location.protocol === "https:" });
            setLocaleState(next);
        }, []);
        const value = useMemo(() => ({ locale, t: catalog[locale], fmt: createFormat(locale, { timeZone: options.timeZone }), setLocale }), [locale, setLocale]);
        return _jsx(Context.Provider, { value: value, children: children });
    }
    function useI18n() {
        const value = useContext(Context);
        if (!value)
            throw new Error("useI18n() outside <I18nProvider>");
        return value;
    }
    /** A <select> with each language in its own name. `label` is its accessible name. */
    function LanguageSelect({ label, className }) {
        const { locale, setLocale } = useI18n();
        return (_jsx("select", { className: className, "aria-label": label, value: locale, onChange: (e) => {
                if (isLocale(e.target.value))
                    setLocale(e.target.value);
            }, children: LOCALES.map((l) => (_jsx("option", { value: l, lang: l, children: LOCALE_NAMES[l] }, l))) }));
    }
    return { I18nProvider, useI18n, LanguageSelect };
}
