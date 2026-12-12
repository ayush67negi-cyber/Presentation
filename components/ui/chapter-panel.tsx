"use client";

import { ArrowRight, BookOpen, Columns2, Plus } from "lucide-react";
import type { ChamberHotspot, ExhibitionChamber } from "@/lib/types";
import { FINDINGS } from "@/lib/narrative";

export function ChapterPanel({
  chamber,
  hotspots,
  onHotspot,
  onCompare,
  onBibliography,
  onMethodology,
}: {
  chamber: ExhibitionChamber;
  hotspots: ChamberHotspot[];
  onHotspot: (hotspot: ChamberHotspot) => void;
  onCompare: () => void;
  onBibliography: () => void;
  onMethodology: () => void;
}) {
  const index = chamber.order_index;
  const number = String(index).padStart(2, "0");
  const side = index % 2 === 1 ? "side-right" : "side-left";

  if (index === 0) {
    return (
      <article className="chapter-panel is-prologue" id="active-chamber" data-chamber={number}>
        <div className="chapter-panel-inner" key={chamber.id}>
          <div className="prologue-heading">
            <div><div className="chapter-era">{chamber.era_label}</div><h2 className="chapter-title">{chamber.title}</h2></div>
            <p className="chapter-subtitle">{chamber.subtitle}</p>
          </div>
          <div className="prologue-grid">
            <div><div className="chapter-perspective-label">Forschungsfrage · wortgetreu</div><p className="prologue-question">{chamber.key_quote}</p></div>
            <div><div className="chapter-perspective-label">Zentrale These · wortgetreu</div><p className="prologue-thesis">{chamber.historical_reality.replace("Zentrale These (wortgetreu): ", "")}</p></div>
          </div>
          <div className="prologue-footer">
            <button type="button" className="primary-hud-cta" onClick={onCompare}><Columns2 size={14} />Film vs. Realität</button>
            <div className="hotspot-index">
              {hotspots.map((hotspot) => <button type="button" className="secondary-hud-cta" key={hotspot.id} onClick={() => onHotspot(hotspot)}>+ {hotspot.title}</button>)}
            </div>
            <span className="text-[9px] uppercase tracking-[0.18em] text-ivory/45">Weiter zu Kammer 01 <ArrowRight className="inline ml-1" size={12} /></span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`chapter-panel ${side}`} id="active-chamber" data-chamber={number} data-capture-view="chamber-overlay">
      <div className="chapter-panel-inner" key={chamber.id}>
        <div className="chapter-ghost-number" aria-hidden="true">{number}</div>
        <div className="chapter-era">{chamber.era_label}</div>
        <h2 className="chapter-title">{chamber.title}</h2>
        <p className="chapter-subtitle">{chamber.subtitle}</p>
        {index === 5 && (
          <div className="findings-mini" aria-label="Vier Kernbefunde">
            {FINDINGS.map((finding) => <div className="finding-mini" key={finding.numeral}><strong>{finding.numeral}</strong><span>{finding.title}</span></div>)}
          </div>
        )}
        <div className="chapter-perspective-label">Blick des Films</div>
        <p className="chapter-summary">{chamber.film_perspective}</p>
        <blockquote className={`chapter-quote ${index === 3 ? "quote-crimson" : ""}`}>„{chamber.key_quote}“</blockquote>
        <div className="chapter-cta-row">
          <button type="button" className="primary-hud-cta" onClick={onCompare} data-testid="compare-toggle"><Columns2 size={14} strokeWidth={1.5} />Film vs. Realität</button>
          {index === 5 && (
            <>
              <button type="button" className="secondary-hud-cta" onClick={onBibliography}><BookOpen className="inline mr-1.5" size={13} />32 Quellen</button>
              <button type="button" className="secondary-hud-cta" onClick={onMethodology}>Methodik</button>
            </>
          )}
        </div>
        <div className="hotspot-index">
          <div className="hotspot-index-label">Recherche im Raum · {hotspots.length} Hotspots</div>
          {hotspots.map((hotspot) => (
            <button type="button" className="hotspot-link" key={hotspot.id} onClick={() => onHotspot(hotspot)}>
              <span className="hotspot-plus"><Plus size={12} strokeWidth={1.5} /></span>
              <span className="hotspot-link-title">{hotspot.title}</span>
              <span className="hotspot-link-time">{hotspot.film_timestamp?.split("|")[0]}</span>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
