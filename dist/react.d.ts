import { type ReactNode } from "react";
import { type Format } from "./format.js";
import { type Locale } from "./locale.js";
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
export declare function browserLocale(): Locale;
export declare function createI18n<T>(catalog: Readonly<Record<Locale, T>>, options?: I18nOptions): {
    I18nProvider: ({ children, initial }: {
        children: ReactNode;
        initial?: Locale;
    }) => import("react").JSX.Element;
    useI18n: () => I18n<T>;
    LanguageSelect: ({ label, className }: {
        label: string;
        className?: string;
    }) => import("react").JSX.Element;
};
