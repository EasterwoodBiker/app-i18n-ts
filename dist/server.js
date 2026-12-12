// The backend side: which language a request wants, for error messages, mails and exports. Reads
// the same `lang` cookie the frontend writes, then Accept-Language. Typed against plain headers, so
// it needs neither Fastify nor @fastify/cookie.
import { parseAcceptLanguage, resolveLocale } from "./locale.js";
function header(request, name, joiner) {
    const value = request.headers[name];
    return Array.isArray(value) ? value.join(joiner) : value;
}
/** The locale of a request: the `lang` cookie, else Accept-Language, else English. */
export function requestLocale(request) {
    return resolveLocale({
        cookie: header(request, "cookie", "; "),
        languages: parseAcceptLanguage(header(request, "accept-language", ", ")),
    });
}
/** `const msg = translator(catalog)`, then `msg(request).invalidQuery` in a route. */
export function translator(catalog) {
    return (request) => catalog[requestLocale(request)];
}
