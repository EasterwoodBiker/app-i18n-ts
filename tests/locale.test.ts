import { describe, expect, it } from "vitest";

import {
  languageCookie,
  matchLocale,
  negotiate,
  parseAcceptLanguage,
  readCookie,
  resolveLocale,
  sharedCookieDomain,
} from "../src/index.js";
import { requestLocale, translator } from "../src/server.js";

describe("choosing a language", () => {
  it("matches on the primary subtag only", () => {
    expect(matchLocale("de-AT")).toBe("de");
    expect(matchLocale("NL")).toBe("nl");
    expect(matchLocale("en_US")).toBe("en");
    expect(matchLocale("fr-FR")).toBeUndefined();
  });

  it("falls back to English for languages we do not have", () => {
    expect(negotiate(["fr-FR", "es"])).toBe("en");
    expect(negotiate(["fr-FR", "de"])).toBe("de");
    expect(negotiate([])).toBe("en");
  });

  it("orders Accept-Language by q and drops q=0 and *", () => {
    expect(parseAcceptLanguage("fr;q=0.5, nl-NL, de;q=0.8, *;q=0.1, en;q=0")).toEqual(["nl-NL", "de", "fr"]);
    expect(parseAcceptLanguage(undefined)).toEqual([]);
    expect(parseAcceptLanguage("de;q=abc, nl")).toEqual(["nl"]);
  });

  it("lets the cookie win, and ignores a cookie it does not know", () => {
    expect(resolveLocale({ cookie: "a=1; lang=de", languages: ["nl"] })).toBe("de");
    expect(resolveLocale({ cookie: "lang=<script>", languages: ["nl"] })).toBe("nl");
    expect(resolveLocale({ cookie: "xlang=de", languages: [] })).toBe("en");
  });

  it("reads one cookie out of a header", () => {
    expect(readCookie("session=abc; lang=nl", "lang")).toBe("nl");
    expect(readCookie("session=a=b", "session")).toBe("a=b");
    expect(readCookie(undefined)).toBeUndefined();
  });
});

describe("the shared cookie", () => {
  it("is shared over the parent domain, not on localhost or an IP", () => {
    expect(sharedCookieDomain("laadsessies.cifera.nl")).toBe("cifera.nl");
    expect(sharedCookieDomain("cifera.nl")).toBe("cifera.nl");
    expect(sharedCookieDomain("localhost")).toBeUndefined();
    expect(sharedCookieDomain("app.localhost")).toBeUndefined();
    expect(sharedCookieDomain("192.168.2.74")).toBeUndefined();
    expect(sharedCookieDomain("::1")).toBeUndefined();
  });

  it("is written with the right attributes", () => {
    expect(languageCookie("nl", { domain: "cifera.nl", secure: true })).toBe(
      "lang=nl; Path=/; Max-Age=31536000; SameSite=Lax; Domain=cifera.nl; Secure",
    );
    expect(languageCookie("de")).toBe("lang=de; Path=/; Max-Age=31536000; SameSite=Lax");
  });
});

describe("server", () => {
  it("takes the cookie, then Accept-Language", () => {
    expect(requestLocale({ headers: { cookie: "lang=nl", "accept-language": "de" } })).toBe("nl");
    expect(requestLocale({ headers: { "accept-language": "de-DE,de;q=0.9,en;q=0.8" } })).toBe("de");
    expect(requestLocale({ headers: {} })).toBe("en");
  });

  it("picks the catalog for a request", () => {
    const msg = translator({ en: { hi: "Hello" }, nl: { hi: "Hallo" }, de: { hi: "Hallo!" } });
    expect(msg({ headers: { "accept-language": "de" } }).hi).toBe("Hallo!");
  });
});
