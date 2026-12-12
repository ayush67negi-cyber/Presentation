import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before seeding.");
  process.exit(1);
}

const content = JSON.parse(await readFile(new URL("../content/chambers.json", import.meta.url), "utf8"));
const references = JSON.parse(await readFile(new URL("../content/references.json", import.meta.url), "utf8"));
const citations = new Map(references.map((entry) => [entry.key, entry.citation_text]));
const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

const hotspots = content.hotspots.map(({ citation_keys, ...hotspot }) => ({
  ...hotspot,
  apa_citations: citation_keys.map((key) => {
    if (!citations.has(key)) throw new Error(`Unknown citation key: ${key}`);
    return citations.get(key);
  }),
}));
const bibliography = references.map((entry) => ({ id: entry.id, category: entry.category, citation_text: entry.citation_text, doi_or_url: entry.doi_or_url }));

for (const [table, rows] of [
  ["exhibition_chambers", content.chambers],
  ["chamber_hotspots", hotspots],
  ["bibliography_entries", bibliography],
]) {
  const { error } = await supabase.from(table).upsert(rows);
  if (error) throw error;
  console.log(`Seeded ${rows.length} rows into ${table}`);
}

const { error: bucketError } = await supabase.storage.createBucket("exhibition-assets", {
  public: true,
  fileSizeLimit: 10 * 1024 * 1024,
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"],
});
if (bucketError && !bucketError.message.toLowerCase().includes("already exists")) throw bucketError;
console.log("Public storage bucket exhibition-assets is ready.");
