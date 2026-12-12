import { describe, expect, it } from "vitest";

import { common, createFormat, plural, type Shape } from "../src/index.js";

// Intl puts a no-break space in some formats; compare with plain spaces.
const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("format", () => {
  const nl = createFormat("nl");
  const en = createFormat("en");
  const de = createFormat("de");

  it("formats numbers and money per language", () => {
    expect(nl.number(1234.5, 2)).toBe("1.234,50");
    expect(en.number(1234.5, 2)).toBe("1,234.50");
    expect(de.number(1234.5, 2)).toBe("1.234,50");
    expect(plain(nl.currency(6.29))).toBe("€ 6,29");
    expect(plain(en.currency(6.29))).toBe("€6.29");
    expect(plain(de.currency(6.29))).toBe("6,29 €");
  });

  it("formats dates in Amsterdam time", () => {
    const at = "2026-10-03T07:11:00Z"; // 09:11 in Amsterdam (summer time)
    expect(nl.date(at)).toBe("03-10-2026");
    expect(en.date(at)).toBe("03/10/2026");
    expect(de.date(at)).toBe("03.10.2026");
    expect(nl.dateTime(at)).toBe("03-10-2026, 09:11");
    expect(de.dateTime(at)).toBe("03.10.2026, 09:11");
    expect(createFormat("en", { timeZone: "UTC" }).dateTime(at)).toBe("03/10/2026, 07:11");
  });

  it("names a month", () => {
    expect(nl.month("2026-10")).toBe("oktober 2026");
    expect(en.month("2026-10")).toBe("October 2026");
    expect(de.month("2026-03")).toBe("März 2026");
    expect(en.month("oct")).toBe("oct");
  });

  it("sorts the way the language expects", () => {
    expect(["Zweig", "Ölfeld", "Apfel"].sort(de.compare)).toEqual(["Apfel", "Ölfeld", "Zweig"]);
  });
});

describe("messages", () => {
  it("picks singular or plural", () => {
    const sessions = (n: number) => plural("nl", n, { one: "1 sessie", other: `${n} sessies` });
    expect(sessions(1)).toBe("1 sessie");
    expect(sessions(0)).toBe("0 sessies");
    expect(sessions(3)).toBe("3 sessies");
  });

  it("has every common text in every language", () => {
    for (const t of Object.values(common)) {
      expect(Object.keys(t).sort()).toEqual(Object.keys(common.en).sort());
      expect(t.error(404)).toMatch(/404/);
      expect(t.tooManyRequests(30)).toMatch(/30/);
    }
  });

  it("rejects a catalog with a missing or extra key at compile time", () => {
    const en = { title: "Title", count: (n: number) => `${n} items` };
    // @ts-expect-error: `count` is missing
    const missing = { title: "Titel" } satisfies Shape<typeof en>;
    // @ts-expect-error: `extra` is not in the source catalog
    const extra = { title: "Titel", count: (n: number) => `${n} dingen`, extra: "x" } satisfies Shape<typeof en>;
    // @ts-expect-error: `count` takes a number
    const wrongArgs = { title: "Titel", count: (s: string) => s } satisfies Shape<typeof en>;
    expect([missing, extra, wrongArgs]).toHaveLength(3);
  });
});
