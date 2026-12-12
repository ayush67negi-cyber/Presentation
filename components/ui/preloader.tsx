"use client";

import { ArrowUpRight } from "lucide-react";
import { FILM_CREDIT, PAPER_TITLE, RESEARCH_QUESTION } from "@/lib/narrative";

export function Preloader({
  progress,
  ready,
  entered,
  supabaseLive,
  onEnter,
}: {
  progress: number;
  ready: boolean;
  entered: boolean;
  supabaseLive: boolean;
  onEnter: () => void;
}) {
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const bounded = Math.max(0, Math.min(100, Math.round(progress)));
  const status = bounded < 35
    ? "Forschungsquellen werden geöffnet"
    : bounded < 78
      ? "Kammern & Texturen werden aufgebaut"
      : bounded < 100
        ? "Das Licht über Offenburg ändert sich"
        : "Die Ausstellung ist bereit";

  return (
    <section
      className={`preloader ${ready ? "is-ready" : ""} ${entered ? "is-entered" : ""}`}
      aria-label="Eingang zur Ausstellung"
      aria-hidden={entered}
      data-testid="preloader"
      data-capture-view="hero-preloader"
    >
      <div className="preloader-top">
        <div className="museum-mark">
          <div className="museum-seal">AB</div>
          <div className="museum-mark-text">Räumliche Forschungsausstellung<span>Offenburg · Baden · 1949–1987</span></div>
        </div>
        <div className="preloader-coordinates">48.4738° N · 7.9449° E<br />Nachkriegszeit / Neu gelesen</div>
      </div>
      <div className="preloader-side-note">Eine Illusion der „Stunde Null“ — und was dahinter liegt</div>

      <div className="loading-center" aria-live="polite">
        <div className="progress-emblem" role="progressbar" aria-valuenow={bounded} aria-valuemin={0} aria-valuemax={100}>
          <svg viewBox="0 0 152 152">
            <circle className="progress-track" cx="76" cy="76" r={radius} />
            <circle className="progress-value" cx="76" cy="76" r={radius} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - bounded / 100)} />
            <circle cx="76" cy="10" r="2" fill="#C5A059" />
          </svg>
          <div className="progress-number">{bounded}<small>%</small></div>
        </div>
        <div className="loading-caption">{status}</div>
      </div>

      <div className="hero-content">
        <div>
          <div className="hero-kicker">Sechs Kammern · Eine kritische Rekonstruktion</div>
          <h1 className="hero-title">Aenne Burda<em>neu vermessen.</em></h1>
          <p className="hero-paper-subtitle">{PAPER_TITLE}</p>
        </div>
        <div>
          <div className="hero-question-label">Forschungsfrage</div>
          <p className="hero-question">{RESEARCH_QUESTION}</p>
          <div className="enter-row">
            <button type="button" className="enter-button" onClick={onEnter} tabIndex={ready && !entered ? 0 : -1} data-testid="enter-exhibition">
              <span>Ausstellung betreten</span><ArrowUpRight size={17} strokeWidth={1.5} />
            </button>
            <div className="hero-load-meta">{supabaseLive ? "Live aus Supabase" : "Quellenidentische Offline-Kopie"}<br />3D-Rekonstruktion · ca. 12 Minuten</div>
          </div>
        </div>
      </div>
      <div className="sr-only">{FILM_CREDIT}</div>
    </section>
  );
}
