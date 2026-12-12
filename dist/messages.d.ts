import { type Locale } from "./locale.js";
/** The shape a translation must have: the keys of the source catalog, a string for every string and
 *  a function with the same parameters for every function (a text with values in it). */
export type Shape<T> = {
    [K in keyof T]: T[K] extends string ? string : T[K] extends (...args: infer A) => string ? (...args: A) => string : Shape<T[K]>;
};
/** Picks the singular or plural form for n. en, nl and de only have "one" and "other". In a catalog:
 *  `sessions: (n: number) => plural("nl", n, { one: "1 sessie", other: `${n} sessies` })`. */
export declare function plural(locale: Locale, n: number, forms: {
    one: string;
    other: string;
}): string;
