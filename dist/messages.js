// Typing for message catalogs. An app writes its English catalog first (`en.ts`, the source) and
// every other language as `export const nl = { ... } satisfies Shape<typeof en>`: tsc then reports a
// missing key, an extra key and a function whose parameters differ.
import { INTL_TAG } from "./locale.js";
const pluralRules = new Map();
/** Picks the singular or plural form for n. en, nl and de only have "one" and "other". In a catalog:
 *  `sessions: (n: number) => plural("nl", n, { one: "1 sessie", other: `${n} sessies` })`. */
export function plural(locale, n, forms) {
    let rules = pluralRules.get(locale);
    if (!rules) {
        rules = new Intl.PluralRules(INTL_TAG[locale]);
        pluralRules.set(locale, rules);
    }
    return rules.select(n) === "one" ? forms.one : forms.other;
}
