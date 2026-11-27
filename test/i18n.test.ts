import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { tr } from "../src/i18n";
import { ES } from "../src/i18n/es";

// Every tl("...") written in src/ (server pages and the editor's browser script) must have a Spanish entry, with the
// same {placeholders}. A missing one would show English to a Spanish console. Write tl() texts in double quotes.
const files = readdirSync(fileURLToPath(new URL("../src", import.meta.url).href)).filter((f) => f.endsWith(".ts") && f !== "i18n.ts");
const keys = new Map<string, string>();
for (const f of files) {
  const src = readFileSync(fileURLToPath(new URL(`../src/${f}`, import.meta.url).href), "utf8");
  for (const m of src.matchAll(/\btl\(\s*("(?:[^"\\\n]|\\.)*")/g)) keys.set(JSON.parse(m[1]), f);
}
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

describe("Spanish", () => {
  it("has an entry for every tl() text in src/", () => {
    const missing = [...keys].filter(([k]) => !(k in ES)).map(([k, f]) => `${f}: ${k}`);
    expect(missing).toEqual([]);
  });
  it("keeps the same {placeholders} as the English", () => {
    const bad = Object.entries(ES).filter(([en, es]) => holes(en) !== holes(es)).map(([en]) => en);
    expect(bad).toEqual([]);
  });
  it("tr() translates, fills values and falls back to English", () => {
    expect(tr("en", "Hello {name}", { name: "Ana" })).toBe("Hello Ana");
    expect(tr("es", "a text nobody translated")).toBe("a text nobody translated");
  });
});
