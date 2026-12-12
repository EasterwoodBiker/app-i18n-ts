// Typing for message catalogs. An app writes its English catalog first (`en.ts`, the source) and
// every other language as `export const nl = { ... } satisfies Shape<typeof en>`: tsc then reports a
// missing key, an extra key and a function whose parameters differ.

import { INTL_TAG, type Locale } from "./locale.js";

/** The shape a translation must have: the keys of the source catalog, a string for every string and
 *  a function with the same parameters for every function (a text with values in it). */
export type Shape<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : Shape<T[K]>;
};

const pluralRules = new Map<Locale, Intl.PluralRules>();

/** Picks the singular or plural form for n. en, nl and de only have "one" and "other". In a catalog:
 *  `sessions: (n: number) => plural("nl", n, { one: "1 sessie", other: `${n} sessies` })`. */
export function plural(locale: Locale, n: number, forms: { one: string; other: string }): string {
  let rules = pluralRules.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(INTL_TAG[locale]);
    pluralRules.set(locale, rules);
  }
  return rules.select(n) === "one" ? forms.one : forms.other;
}
