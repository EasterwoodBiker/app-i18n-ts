// Numbers, money and dates in the reader's language, instead of a hard-coded 'nl-NL'. Dates are
// shown in Europe/Amsterdam unless an app says otherwise: the apps run here, and a time on a
// server in another zone must not shift.
import { INTL_TAG } from "./locale.js";
export const DEFAULT_TIME_ZONE = "Europe/Amsterdam";
const DATE = { day: "2-digit", month: "2-digit", year: "numeric" };
const TIME = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
export function createFormat(locale, options = {}) {
    const tag = INTL_TAG[locale];
    const timeZone = options.timeZone ?? DEFAULT_TIME_ZONE;
    const cache = new Map();
    const numberFormat = (opts) => {
        const key = `n${JSON.stringify(opts)}`;
        let f = cache.get(key);
        if (!f)
            cache.set(key, (f = new Intl.NumberFormat(tag, opts)));
        return f;
    };
    const dateFormat = (opts) => {
        const key = `d${JSON.stringify(opts)}`;
        let f = cache.get(key);
        if (!f)
            cache.set(key, (f = new Intl.DateTimeFormat(tag, { timeZone, ...opts })));
        return f;
    };
    const collator = new Intl.Collator(tag);
    return {
        locale,
        tag,
        number: (n, fractionDigits) => numberFormat(fractionDigits === undefined ? {} : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(n),
        currency: (n, currency = "EUR") => numberFormat({ style: "currency", currency }).format(n),
        date: (at, opts) => dateFormat(opts ?? DATE).format(new Date(at)),
        dateTime: (at, opts) => dateFormat(opts ?? { ...DATE, ...TIME }).format(new Date(at)),
        month: (month) => {
            const m = /^(\d{4})-(\d{2})$/.exec(month);
            if (!m)
                return month;
            // The 15th at noon UTC is the same calendar month in every time zone.
            const mid = Date.UTC(Number(m[1]), Number(m[2]) - 1, 15, 12);
            return new Intl.DateTimeFormat(tag, { timeZone: "UTC", month: "long", year: "numeric" }).format(mid);
        },
        compare: (a, b) => collator.compare(a, b),
    };
}
