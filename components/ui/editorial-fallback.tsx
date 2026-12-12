import { PAPER_TITLE, RESEARCH_QUESTION } from "@/lib/narrative";
import type { ExhibitionContent } from "@/lib/types";

export function EditorialFallback({ content, reason }: { content: ExhibitionContent; reason?: string }) {
  return (
    <main className="editorial-fallback" id="editorial-main">
      <section className="fallback-hero">
        <div className="museum-mark"><div className="museum-seal">AB</div><div className="museum-mark-text">Räumliche Forschungsausstellung<span>Editorial Edition · 1949–1987</span></div></div>
        <div>
          <div className="hero-kicker">Die vollständige 2D-Ausgabe</div>
          <h1>Aenne Burda <em>neu vermessen.</em></h1>
          <p className="max-w-4xl font-serif text-xl opacity-75">{PAPER_TITLE}</p>
          <p className="fallback-question">{RESEARCH_QUESTION}</p>
          <p className="fallback-notice">{reason ?? "WebGL ist auf diesem Gerät nicht verfügbar. Alle Inhalte, Zeitmarken und Quellen bleiben vollständig zugänglich."}</p>
        </div>
      </section>
      <nav className="fallback-nav" aria-label="Kapitel der Editorial Edition">
        {content.chambers.map((chamber) => <a key={chamber.id} href={`#editorial-${chamber.order_index}`}>{String(chamber.order_index).padStart(2, "0")} · {chamber.title.split(".")[0]}</a>)}
        <a href="#editorial-quellen">Quellen</a>
      </nav>
      {content.chambers.map((chamber) => {
        const hotspots = content.hotspots.filter((hotspot) => hotspot.chamber_id === chamber.id);
        return (
          <section className="fallback-chapter" id={`editorial-${chamber.order_index}`} key={chamber.id}>
            <div className="fallback-chapter-head">
              <div className="fallback-number">{String(chamber.order_index).padStart(2, "0")}</div>
              <div><div className="drawer-eyebrow">{chamber.era_label}</div><h2>{chamber.title}</h2><p className="font-serif text-2xl italic text-ink/60">{chamber.subtitle}</p></div>
            </div>
            <div className="fallback-grid">
              <div><h3>Im Film</h3><p>{chamber.film_perspective}</p></div>
              <div><h3>Historischer Kontext</h3><p>{chamber.historical_reality.replace("Zentrale These (wortgetreu): ", "")}</p></div>
            </div>
            <blockquote className="drawer-quote">„{chamber.key_quote}“</blockquote>
            <div className="fallback-hotspots">
              {hotspots.map((hotspot) => (
                <details key={hotspot.id}>
                  <summary>{hotspot.title}</summary>
                  <p className="text-slate font-sans text-xs">{hotspot.film_timestamp}</p>
                  <p><strong>Filmanalyse:</strong> {hotspot.scene_analysis}</p>
                  <p><strong>Historischer Kontext:</strong> {hotspot.historical_context}</p>
                  <ul className="citation-list">{hotspot.apa_citations.map((citation) => <li key={citation}>{citation}</li>)}</ul>
                </details>
              ))}
            </div>
          </section>
        );
      })}
      <section className="fallback-bibliography" id="editorial-quellen">
        <div className="drawer-eyebrow">APA 7. Auflage · 32 Einträge</div><h2>Literaturverzeichnis</h2>
        {content.bibliography.map((entry) => <p className="bibliography-citation py-3 border-t border-ink/10" key={entry.id}>{entry.citation_text}</p>)}
      </section>
    </main>
  );
}
