// Which languages exist and which one a page or request gets. No DOM and no Node APIs: this runs
// in the browser and in the backend alike.

export const LOCALES = ["en", "nl", "de"] as const;
export type Locale = (typeof LOCALES)[number];

/** The language every text is written in first (the catalog the others must match), and the
 *  fallback for anyone who chose nothing and whose browser asks for none of LOCALES. */
export const SOURCE_LOCALE: Locale = "en";

/** The user's own choice. Shared over the parent domain, so one choice holds in every app. */
export const LANG_COOKIE = "lang";

/** Each language in its own name, for the language picker. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> = { en: "English", nl: "Nederlands", de: "Deutsch" };

/** The tag handed to Intl. en-GB, not en-US: day before month and a 24-hour clock. */
export const INTL_TAG: Readonly<Record<Locale, string>> = { en: "en-GB", nl: "nl-NL", de: "de-DE" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** "de-AT" → "de", "NL" → "nl", "fr-FR" → undefined. */
export function matchLocale(tag: string): Locale | undefined {
  const primary = tag.trim().toLowerCase().split(/[-_]/)[0];
  return isLocale(primary) ? primary : undefined;
}

/** The first preferred language we have, else SOURCE_LOCALE. */
export function negotiate(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const match = matchLocale(tag);
    if (match) return match;
  }
  return SOURCE_LOCALE;
}

/** An Accept-Language header as language tags, most preferred first. `q=0` and `*` are dropped. */
export function parseAcceptLanguage(header: string | undefined): string[] {
  if (!header) return [];
  return header
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const q = qParam === undefined ? 1 : Number(qParam.slice(2));
      return { tag: tag.trim(), q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((x) => x.tag !== "" && x.tag !== "*" && x.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)
    .map((x) => x.tag);
}

/** One cookie's value from a Cookie header or `document.cookie`. */
export function readCookie(header: string | undefined, name: string = LANG_COOKIE): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0 && part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return undefined;
}

/** The locale for a page or a request: the user's own choice (the cookie) wins over the browser's
 *  languages. An unknown cookie value is ignored, never trusted. */
export function resolveLocale(input: { cookie?: string | undefined; languages?: readonly string[] | undefined }): Locale {
  const chosen = readCookie(input.cookie);
  if (isLocale(chosen)) return chosen;
  return negotiate(input.languages ?? []);
}

/** The domain to share the language cookie on: "laadsessies.cifera.nl" → "cifera.nl". Undefined
 *  (a host-only cookie) for localhost, an IP address or a single label. Takes the last two labels,
 *  which is right for .nl and .com, not for a suffix like .co.uk. */
export function sharedCookieDomain(hostname: string): string | undefined {
  if (hostname.includes(":") || /^[\d.]+$/.test(hostname)) return undefined;
  const labels = hostname.toLowerCase().split(".").filter(Boolean);
  if (labels.length < 2 || labels.at(-1) === "localhost") return undefined;
  return labels.slice(-2).join(".");
}

/** The Set-Cookie / document.cookie string for a language choice, kept for a year. Not HttpOnly:
 *  the page writes it, and it holds nothing secret. */
export function languageCookie(locale: Locale, options: { domain?: string | undefined; secure?: boolean } = {}): string {
  const parts = [`${LANG_COOKIE}=${locale}`, "Path=/", "Max-Age=31536000", "SameSite=Lax"];
  if (options.domain) parts.push(`Domain=${options.domain}`);
  if (options.secure) parts.push("Secure");
  return parts.join("; ");
}
