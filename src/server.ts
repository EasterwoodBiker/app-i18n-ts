// The backend side: which language a request wants, for error messages, mails and exports. Reads
// the same `lang` cookie the frontend writes, then Accept-Language. Typed against plain headers, so
// it needs neither Fastify nor @fastify/cookie.

import { parseAcceptLanguage, resolveLocale, type Locale } from "./locale.js";

export interface HasHeaders {
  headers: Record<string, string | string[] | undefined>;
}

function header(request: HasHeaders, name: string, joiner: string): string | undefined {
  const value = request.headers[name];
  return Array.isArray(value) ? value.join(joiner) : value;
}

/** The locale of a request: the `lang` cookie, else Accept-Language, else English. */
export function requestLocale(request: HasHeaders): Locale {
  return resolveLocale({
    cookie: header(request, "cookie", "; "),
    languages: parseAcceptLanguage(header(request, "accept-language", ", ")),
  });
}

/** `const msg = translator(catalog)`, then `msg(request).invalidQuery` in a route. */
export function translator<T>(catalog: Readonly<Record<Locale, T>>): (request: HasHeaders) => T {
  return (request) => catalog[requestLocale(request)];
}
