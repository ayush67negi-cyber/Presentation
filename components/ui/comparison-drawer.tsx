"use client";

import { Clock3, Film, Landmark } from "lucide-react";
import type { ChamberHotspot, ExhibitionChamber } from "@/lib/types";
import { Drawer } from "./drawer";

export function ComparisonDrawer({ chamber, hotspots, onClose }: { chamber: ExhibitionChamber; hotspots: ChamberHotspot[]; onClose: () => void }) {
  return (
    <Drawer title="Film vs. Realität" eyebrow={`Kammer ${String(chamber.order_index).padStart(2, "0")} · Gegenüberstellung`} onClose={onClose} captureView="comparison-drawer">
      <div className="drawer-timestamp"><Clock3 size={13} />{chamber.era_label} · {chamber.subtitle}</div>
      <div className="comparison-grid">
        <section className="comparison-column film">
          <div className="comparison-label"><span className="flex items-center gap-2"><Film size={14} />Im Film · 2018</span><span className="comparison-index">A</span></div>
          <p className="comparison-text">{chamber.film_perspective}</p>
        </section>
        <section className="comparison-column reality">
          <div className="comparison-label"><span className="flex items-center gap-2"><Landmark size={14} />Historischer Kontext</span><span className="comparison-index">B</span></div>
          <p className="comparison-text">{chamber.historical_reality.replace("Zentrale These (wortgetreu): ", "")}</p>
        </section>
      </div>
      <blockquote className="drawer-quote">„{chamber.key_quote}“</blockquote>
      <section>
        <div className="drawer-eyebrow">Zugehörige Szenen & Untersuchungsebenen</div>
        {hotspots.map((hotspot) => (
          <div key={hotspot.id} className="py-3 border-t border-ink/10">
            <div className="font-serif text-xl">{hotspot.title}</div>
            <div className="mt-1 text-[10px] tracking-wide text-ink/55">{hotspot.film_timestamp}</div>
          </div>
        ))}
      </section>
      <p className="source-note mt-6">Quellenprinzip der Arbeit: Was zeigt der Film? Was belegen die Quellen? Was ist eigene Deutung? Aussagen zur tatsächlichen Wirkung auf Zuschauerinnen und Zuschauer sind ohne Publikumsforschung nicht möglich.</p>
    </Drawer>
  );
}
