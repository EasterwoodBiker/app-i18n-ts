import { type Locale } from "./locale.js";
export interface HasHeaders {
    headers: Record<string, string | string[] | undefined>;
}
/** The locale of a request: the `lang` cookie, else Accept-Language, else English. */
export declare function requestLocale(request: HasHeaders): Locale;
/** `const msg = translator(catalog)`, then `msg(request).invalidQuery` in a route. */
export declare function translator<T>(catalog: Readonly<Record<Locale, T>>): (request: HasHeaders) => T;
