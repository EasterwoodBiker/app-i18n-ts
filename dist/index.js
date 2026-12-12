// app-i18n-ts: the language layer shared by Erwin's own apps (en, nl, de; English is the source).
// This entry has no React and no Node APIs; see ./react for the frontend and ./server for Fastify.
export { INTL_TAG, LANG_COOKIE, LOCALE_NAMES, LOCALES, SOURCE_LOCALE, isLocale, languageCookie, matchLocale, negotiate, parseAcceptLanguage, readCookie, resolveLocale, sharedCookieDomain, } from "./locale.js";
export { plural } from "./messages.js";
export { DEFAULT_TIME_ZONE, createFormat } from "./format.js";
export { common } from "./common.js";
