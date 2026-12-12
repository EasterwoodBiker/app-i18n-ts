import { type Locale } from "./locale.js";
export declare const DEFAULT_TIME_ZONE = "Europe/Amsterdam";
export interface FormatOptions {
    timeZone?: string | undefined;
}
export interface Format {
    readonly locale: Locale;
    /** The Intl tag, e.g. "nl-NL". */
    readonly tag: string;
    /** 1234.5 → "1.234,5" (nl). With `fractionDigits` always that many decimals. */
    number(n: number, fractionDigits?: number): string;
    /** 6.29 → "€ 6,29" (nl), "€6.29" (en), "6,29 €" (de). */
    currency(n: number, currency?: string): string;
    /** A date as day, month and year in digits: "03-10-2026" (nl), "03/10/2026" (en), "03.10.2026" (de). */
    date(at: Date | string | number, options?: Intl.DateTimeFormatOptions): string;
    /** Date plus hh:mm on a 24-hour clock. */
    dateTime(at: Date | string | number, options?: Intl.DateTimeFormatOptions): string;
    /** "2026-10" → "oktober 2026" / "October 2026" / "Oktober 2026". */
    month(month: string): string;
    /** For sort(): orders "Ölfeld" and "Zweig" the way a reader of this language expects. */
    compare(a: string, b: string): number;
}
export declare function createFormat(locale: Locale, options?: FormatOptions): Format;
