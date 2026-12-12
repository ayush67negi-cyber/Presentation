"use client";

import { BookOpen, ChevronLeft, ChevronRight, Maximize2, Minimize2, NotebookPen } from "lucide-react";
import type { ExhibitionChamber } from "@/lib/types";

const NAV_YEARS = ["1949", "1949–52", "GG / BGB", "1950er", "1954→87", "SYNTHESE"];

export function Hud({
  chambers,
  activeIndex,
  progress,
  visible,
  notesOpen,
  fullscreen,
  supabaseLive,
  onNavigate,
  onHome,
  onNotes,
  onBibliography,
  onFullscreen,
}: {
  chambers: ExhibitionChamber[];
  activeIndex: number;
  progress: number;
  visible: boolean;
  notesOpen: boolean;
  fullscreen: boolean;
  supabaseLive: boolean;
  onNavigate: (index: number) => void;
  onHome: () => void;
  onNotes: () => void;
  onBibliography: () => void;
  onFullscreen: () => void;
}) {
  return (
    <>
      <header className={`hud-header ${visible ? "is-visible" : ""}`} data-capture-view="chamber-hud">
        <button type="button" className="hud-brand border-0 bg-transparent p-0 text-left cursor-pointer" onClick={onHome} aria-label="Zum Prolog zurückkehren">
          <span className="hud-brand-monogram">A/B</span>
          <span className="hud-brand-rule" />
          <span className="hud-brand-title">Wirtschaftswunder neu gelesen<span>Eine räumliche Forschungsausstellung</span></span>
        </button>
        <div className="hud-actions">
          <button type="button" className={`hud-button ${notesOpen ? "is-active" : ""}`} onClick={onNotes} aria-pressed={notesOpen} title="Presenter Notes (N)">
            <NotebookPen size={14} strokeWidth={1.5} /><span className="hud-button-text">Presenter Notes</span><kbd>N</kbd>
          </button>
          <button type="button" className="hud-button" onClick={onBibliography} title="Literaturverzeichnis (B)">
            <BookOpen size={14} strokeWidth={1.5} /><span className="hud-button-text">Quellen</span><kbd>B</kbd>
          </button>
          <button type="button" className="hud-button" onClick={onFullscreen} aria-label={fullscreen ? "Vollbild beenden" : "Vollbild aktivieren"} title="Vollbild">
            {fullscreen ? <Minimize2 size={14} strokeWidth={1.5} /> : <Maximize2 size={14} strokeWidth={1.5} />}
          </button>
        </div>
      </header>
      {visible && <div className="data-status" title="Prozedurale Rekonstruktionen, keine Original-Filmstandbilder"><span className="data-status-dot" />{supabaseLive ? "Supabase · Live-Daten" : "Lokale Quellenkopie"} · 3D-Rekonstruktion</div>}
      <nav className={`chapter-nav ${visible ? "is-visible" : ""}`} aria-label="Ausstellungskammern">
        <div className="chapter-nav-progress" style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }} />
        <button type="button" className="nav-arrow" disabled={activeIndex === 0} onClick={() => onNavigate(activeIndex - 1)} aria-label="Vorherige Kammer"><ChevronLeft size={16} /></button>
        <div className="nav-chambers">
          {chambers.map((chamber, index) => (
            <button
              type="button"
              key={chamber.id}
              className={`nav-chamber ${activeIndex === index ? "is-active" : ""}`}
              onClick={() => onNavigate(index)}
              aria-current={activeIndex === index ? "step" : undefined}
              aria-label={`Kammer ${String(index).padStart(2, "0")}: ${chamber.title}`}
              title={chamber.title}
            >
              <span className="nav-chamber-number">{String(index).padStart(2, "0")}</span>
              <span className="nav-chamber-year">{NAV_YEARS[index]}</span>
            </button>
          ))}
        </div>
        <button type="button" className="nav-arrow" disabled={activeIndex === chambers.length - 1} onClick={() => onNavigate(activeIndex + 1)} aria-label="Nächste Kammer"><ChevronRight size={16} /></button>
      </nav>
      {visible && (
        <>
          <div className="chapter-counter"><strong>{String(activeIndex).padStart(2, "0")}</strong> / 05 · KAMMER</div>
          {activeIndex === 0 && progress < 0.035 && <div className="scroll-invitation"><span className="scroll-mouse" />Scrollen zum Erkunden</div>}
        </>
      )}
    </>
  );
}
