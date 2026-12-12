// Numbers, money and dates in the reader's language, instead of a hard-coded 'nl-NL'. Dates are
// shown in Europe/Amsterdam unless an app says otherwise: the apps run here, and a time on a
// server in another zone must not shift.

import { INTL_TAG, type Locale } from "./locale.js";

export const DEFAULT_TIME_ZONE = "Europe/Amsterdam";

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

const DATE: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric" };
const TIME: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };

export function createFormat(locale: Locale, options: FormatOptions = {}): Format {
  const tag = INTL_TAG[locale];
  const timeZone = options.timeZone ?? DEFAULT_TIME_ZONE;
  const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
  const numberFormat = (opts: Intl.NumberFormatOptions): Intl.NumberFormat => {
    const key = `n${JSON.stringify(opts)}`;
    let f = cache.get(key) as Intl.NumberFormat | undefined;
    if (!f) cache.set(key, (f = new Intl.NumberFormat(tag, opts)));
    return f;
  };
  const dateFormat = (opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
    const key = `d${JSON.stringify(opts)}`;
    let f = cache.get(key) as Intl.DateTimeFormat | undefined;
    if (!f) cache.set(key, (f = new Intl.DateTimeFormat(tag, { timeZone, ...opts })));
    return f;
  };
  const collator = new Intl.Collator(tag);

  return {
    locale,
    tag,
    number: (n, fractionDigits) =>
      numberFormat(
        fractionDigits === undefined ? {} : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits },
      ).format(n),
    currency: (n, currency = "EUR") => numberFormat({ style: "currency", currency }).format(n),
    date: (at, opts) => dateFormat(opts ?? DATE).format(new Date(at)),
    dateTime: (at, opts) => dateFormat(opts ?? { ...DATE, ...TIME }).format(new Date(at)),
    month: (month) => {
      const m = /^(\d{4})-(\d{2})$/.exec(month);
      if (!m) return month;
      // The 15th at noon UTC is the same calendar month in every time zone.
      const mid = Date.UTC(Number(m[1]), Number(m[2]) - 1, 15, 12);
      return new Intl.DateTimeFormat(tag, { timeZone: "UTC", month: "long", year: "numeric" }).format(mid);
    },
    compare: (a, b) => collator.compare(a, b),
  };
}
