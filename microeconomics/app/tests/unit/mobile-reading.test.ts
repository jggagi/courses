import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { catalog, lessons, modules } from "../../src/content";
import { renderMobileReader } from "../../src/content/mobile-reader";
import { quickCases } from "../../src/content/quick-cases";
import { searchCourse } from "../../src/content/search";
import { LESSON_IDS } from "../../src/persistence/store";

describe("opening cases and navigation", () => {
  it("covers the complete course once, with two distinct alternatives per case", () => {
    expect(Object.keys(quickCases).sort()).toEqual([...LESSON_IDS].sort());
    expect(new Set(Object.values(quickCases).map(item => item.prompt)).size).toBe(LESSON_IDS.length);
    for (const item of Object.values(quickCases)) {
      expect(item.options).toHaveLength(2);
      expect(new Set(item.options).size).toBe(2);
      expect(item.options[item.answer].trim().length).toBeGreaterThan(0);
      expect(item.prompt).toMatch(/？$/);
      expect(item.explanation.length).toBeGreaterThan(25);
      expect(item.variation).toMatch(/？$/);
    }
  });

  it("keeps the phone handout in sync with the app", () => {
    expect(readFileSync("../MOBILE.md", "utf8")).toBe(renderMobileReader(catalog, modules));
  });

  it("has one derivation followed by one experiment in every lesson", () => {
    for (const lesson of lessons) {
      const targets = lesson.sections.filter(section => ["derivation", "experiment"].includes(section.id));
      expect(targets.map(target => target.id)).toEqual(["derivation", "experiment"]);
      expect(targets[1].advanced).not.toBe(true);
    }
  });

  it("indexes cases only in full text and links explanations to the corresponding lesson", () => {
    expect(searchCourse("碎屏险")).toEqual([]);
    for (const id of LESSON_IDS) {
      const item = quickCases[id];
      for (const phrase of [item.prompt, item.explanation, item.variation, item.variationAnswer]) {
        const result = searchCourse(phrase.slice(0, 25), lessons).filter(hit => hit.id === id);
        expect(result).toHaveLength(1);
        expect(result[0].href).toBe("#/lesson/" + id);
      }
    }
  });
});
