"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search } from "lucide-react";
import type { BibliographyCategory, BibliographyEntry } from "@/lib/types";
import { Drawer } from "./drawer";

type Filter = "Alle" | BibliographyCategory;

function normalize(value: string) {
  return value.toLocaleLowerCase("de").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function CitationText({ entry }: { entry: BibliographyEntry }) {
  if (!entry.doi_or_url || !entry.citation_text.includes(entry.doi_or_url)) return <>{entry.citation_text}</>;
  const [before] = entry.citation_text.split(entry.doi_or_url);
  return <>{before}<a className="citation-link" href={entry.doi_or_url} target="_blank" rel="noreferrer">{entry.doi_or_url}</a></>;
}

export function BibliographyDrawer({ entries, onClose }: { entries: BibliographyEntry[]; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("Alle");
  const [copied, setCopied] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = normalize(query.trim());
    return entries.filter((entry) => {
      const categoryMatch = filter === "Alle" || entry.category === filter;
      return categoryMatch && (!needle || normalize(`${entry.citation_text} ${entry.doi_or_url ?? ""}`).includes(needle));
    });
  }, [entries, query, filter]);

  const copy = async (entry: BibliographyEntry) => {
    try {
      await navigator.clipboard.writeText(entry.citation_text);
      setCopied(entry.id);
      window.setTimeout(() => setCopied((current) => current === entry.id ? null : current), 1600);
    } catch { /* Clipboard permissions vary in embedded previews. */ }
  };

  return (
    <Drawer title="Literaturverzeichnis" eyebrow="APA 7. Auflage · Vollständiger Quellenapparat" onClose={onClose} captureView="bibliography-view">
      <div className="bibliography-tools">
        <label className="search-box">
          <span className="sr-only">Literatur durchsuchen</span><Search size={16} />
          <input className="search-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Autor:in, Jahr, Titel, DOI oder Stichwort …" type="search" data-testid="bibliography-search" />
        </label>
        <div className="filter-row">
          <div className="filter-pills" role="group" aria-label="Quellenart filtern">
            {(["Alle", "Primärquelle", "Sekundärliteratur"] as Filter[]).map((item) => (
              <button type="button" key={item} className={`filter-pill ${filter === item ? "is-active" : ""}`} onClick={() => setFilter(item)} aria-pressed={filter === item}>
                {item === "Alle" ? "Alle Quellen" : item}
              </button>
            ))}
          </div>
          <span className="bibliography-count" aria-live="polite">{filtered.length} von {entries.length} Einträgen</span>
        </div>
      </div>
      {(["Primärquelle", "Sekundärliteratur"] as BibliographyCategory[]).map((category) => {
        const group = filtered.filter((entry) => entry.category === category);
        if (!group.length) return null;
        return (
          <section key={category}>
            <h3 className="bibliography-group-title">{category === "Primärquelle" ? `Filmografie und Primärquellen · ${group.length}` : `Wissenschaftliche Sekundärliteratur und Archivquellen · ${group.length}`}</h3>
            {group.map((entry) => (
              <article className="bibliography-entry" key={entry.id}>
                <p className="bibliography-citation"><CitationText entry={entry} /></p>
                <button type="button" className="copy-citation" onClick={() => copy(entry)} aria-label={`Zitat kopieren: ${entry.citation_text.slice(0, 55)}`} title="APA-Zitat kopieren">
                  {copied === entry.id ? <Check size={15} /> : <Copy size={14} />}
                </button>
              </article>
            ))}
          </section>
        );
      })}
      {!filtered.length && <div className="empty-results">Keine Quelle für „{query}“ gefunden.</div>}
      <p className="source-note mt-8">Wortlaut und Reihenfolge folgen dem Literaturverzeichnis auf S. 11–13 des bereitgestellten Forschungspapiers. Zeilenumbrüche aus dem PDF wurden für die Bildschirmansicht zusammengeführt.</p>
    </Drawer>
  );
}
