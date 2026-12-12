"use client";

import { BookMarked, Clock3, Film, Landmark } from "lucide-react";
import type { ChamberHotspot } from "@/lib/types";
import { Drawer } from "./drawer";

export function HotspotDrawer({ hotspot, chamberLabel, onClose }: { hotspot: ChamberHotspot; chamberLabel: string; onClose: () => void }) {
  return (
    <Drawer title={hotspot.title} eyebrow={`${chamberLabel} · Recherche-Hotspot`} onClose={onClose} narrow>
      {hotspot.film_timestamp && <div className="drawer-timestamp"><Clock3 size={13} />{hotspot.film_timestamp}</div>}
      <section className="hotspot-section film">
        <h3><Film size={14} />Was zeigt der Film?</h3>
        <p>{hotspot.scene_analysis}</p>
      </section>
      <section className="hotspot-section">
        <h3><Landmark size={14} />Was belegen die Quellen?</h3>
        <p>{hotspot.historical_context}</p>
      </section>
      <section className="hotspot-section">
        <h3><BookMarked size={14} />APA 7 · Referenzen ({hotspot.apa_citations.length})</h3>
        <ul className="citation-list">{hotspot.apa_citations.map((citation) => <li key={citation}>{citation}</li>)}</ul>
      </section>
      <p className="source-note">Die räumliche Inszenierung ist eine prozedurale Rekonstruktion nach der Szenenbeschreibung des Forschungspapiers, kein Original-Standbild.</p>
    </Drawer>
  );
}
