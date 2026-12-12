export type CameraPosition = {
  x: number;
  y: number;
  z: number;
  target: [number, number, number];
  fov: number;
};

export type Position3D = {
  x: number;
  y: number;
  z: number;
};

export type ExhibitionChamber = {
  id: string;
  slug: string;
  order_index: number;
  era_label: string;
  title: string;
  subtitle: string;
  film_perspective: string;
  historical_reality: string;
  key_quote: string;
  camera_position: CameraPosition;
};

export type ChamberHotspot = {
  id: string;
  chamber_id: string;
  title: string;
  film_timestamp: string | null;
  scene_analysis: string;
  historical_context: string;
  apa_citations: string[];
  position_3d: Position3D;
};

export type BibliographyCategory = "Primärquelle" | "Sekundärliteratur";

export type BibliographyEntry = {
  id: string;
  category: BibliographyCategory;
  citation_text: string;
  doi_or_url: string | null;
  order_index?: number;
};

export type ExhibitionContent = {
  chambers: ExhibitionChamber[];
  hotspots: ChamberHotspot[];
  bibliography: BibliographyEntry[];
};

export type Finding = {
  numeral: string;
  title: string;
  text: string;
};

export type PresenterNote = {
  cue: string;
  talkingPoints: string[];
  caution: string;
};
