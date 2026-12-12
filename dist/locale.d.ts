export declare const LOCALES: readonly ["en", "nl", "de"];
export type Locale = (typeof LOCALES)[number];
/** The language every text is written in first (the catalog the others must match), and the
 *  fallback for anyone who chose nothing and whose browser asks for none of LOCALES. */
export declare const SOURCE_LOCALE: Locale;
/** The user's own choice. Shared over the parent domain, so one choice holds in every app. */
export declare const LANG_COOKIE = "lang";
/** Each language in its own name, for the language picker. */
export declare const LOCALE_NAMES: Readonly<Record<Locale, string>>;
/** The tag handed to Intl. en-GB, not en-US: day before month and a 24-hour clock. */
export declare const INTL_TAG: Readonly<Record<Locale, string>>;
export declare function isLocale(value: unknown): value is Locale;
/** "de-AT" → "de", "NL" → "nl", "fr-FR" → undefined. */
export declare function matchLocale(tag: string): Locale | undefined;
/** The first preferred language we have, else SOURCE_LOCALE. */
export declare function negotiate(preferred: readonly string[]): Locale;
/** An Accept-Language header as language tags, most preferred first. `q=0` and `*` are dropped. */
export declare function parseAcceptLanguage(header: string | undefined): string[];
/** One cookie's value from a Cookie header or `document.cookie`. */
export declare function readCookie(header: string | undefined, name?: string): string | undefined;
/** The locale for a page or a request: the user's own choice (the cookie) wins over the browser's
 *  languages. An unknown cookie value is ignored, never trusted. */
export declare function resolveLocale(input: {
    cookie?: string | undefined;
    languages?: readonly string[] | undefined;
}): Locale;
/** The domain to share the language cookie on: "laadsessies.cifera.nl" → "cifera.nl". Undefined
 *  (a host-only cookie) for localhost, an IP address or a single label. Takes the last two labels,
 *  which is right for .nl and .com, not for a suffix like .co.uk. */
export declare function sharedCookieDomain(hostname: string): string | undefined;
/** The Set-Cookie / document.cookie string for a language choice, kept for a year. Not HttpOnly:
 *  the page writes it, and it holds nothing secret. */
export declare function languageCookie(locale: Locale, options?: {
    domain?: string | undefined;
    secure?: boolean;
}): string;
