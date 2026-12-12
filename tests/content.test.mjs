import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = JSON.parse(readFileSync("content/chambers.json", "utf8"));
const { chambers, hotspots } = source;
const references = JSON.parse(readFileSync("content/references.json", "utf8"));
const paper = readFileSync("content/source/New_Reseach_28_extraction.txt", "utf8");

test("six ordered chambers each have two sourced hotspots", () => {
  assert.equal(chambers.length, 6);
  assert.equal(hotspots.length, 12);
  chambers.forEach((chamber, index) => {
    assert.equal(chamber.order_index, index);
    const chamberHotspots = hotspots.filter((hotspot) => hotspot.chamber_id === chamber.id);
    assert.equal(chamberHotspots.length, 2);
    chamberHotspots.forEach((hotspot) => {
      assert.ok(hotspot.citation_keys.length > 0);
      hotspot.citation_keys.forEach((key) => {
        assert.ok(references.some((entry) => entry.key === key), `Unknown citation key: ${key}`);
      });
    });
  });
});

test("bibliography is complete and categorized", () => {
  assert.equal(references.length, 32);
  assert.equal(references.filter((entry) => entry.category === "Primärquelle").length, 6);
  assert.equal(new Set(references.map((entry) => entry.id)).size, 32);
});

test("authoritative legal citations, quote, and timestamps remain traceable", () => {
  const normalized = paper.replace(/\s+/g, " ");
  const phrases = [
    "Art. 3 Abs. 2 die Gleichberechtigung",
    "§ 1354 BGB",
    "§ 1356 BGB",
    "1363",
    "Du machst dich zum Gespött der ganzen Stadt",
    "01:09:08",
    "00:28:06",
  ];
  phrases.forEach((phrase) => assert.ok(normalized.includes(phrase), `Missing: ${phrase}`));
});
