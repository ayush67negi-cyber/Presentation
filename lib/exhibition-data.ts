import rawContent from "@/content/chambers.json";
import rawReferences from "@/content/references.json";
import type {
  BibliographyEntry,
  ChamberHotspot,
  ExhibitionChamber,
  ExhibitionContent,
} from "@/lib/types";

type ReferenceRecord = BibliographyEntry & { key: string };
type HotspotBlueprint = Omit<ChamberHotspot, "apa_citations"> & {
  citation_keys: string[];
};

export const bibliography: BibliographyEntry[] = (
  rawReferences as ReferenceRecord[]
).map((entry, index) => ({
  id: entry.id,
  category: entry.category,
  citation_text: entry.citation_text,
  doi_or_url: entry.doi_or_url,
  order_index: index,
}));

const citationByKey = new Map(
  (rawReferences as ReferenceRecord[]).map((entry) => [entry.key, entry.citation_text]),
);

export const chambers = rawContent.chambers as ExhibitionChamber[];

export const hotspots: ChamberHotspot[] = (
  rawContent.hotspots as HotspotBlueprint[]
).map(({ citation_keys, ...hotspot }) => ({
  ...hotspot,
  apa_citations: citation_keys.map((key) => {
    const citation = citationByKey.get(key);
    if (!citation) throw new Error(`Unbekannter Quellenschlüssel: ${key}`);
    return citation;
  }),
}));

export const localExhibitionContent: ExhibitionContent = {
  chambers,
  hotspots,
  bibliography,
};

export function isExhibitionContent(value: unknown): value is ExhibitionContent {
  if (!value || typeof value !== "object") return false;
  const content = value as Partial<ExhibitionContent>;
  return Boolean(
    content.chambers?.length === 6 &&
      content.hotspots?.length &&
      content.bibliography?.length === 32,
  );
}
