# Aenne Burda — neu vermessen.

Eine deutschsprachige, räumliche Forschungsausstellung über **„Wirtschaftswunder, Konsum und Unternehmertum: Aenne Burda und der wirtschaftliche Wandel Westdeutschlands im Spiegel des Fernsehfilms (2018)”**.

Die Gestaltung orientiert sich an der kontinuierlichen, musealen Erzählweise von Gettys *Persepolis Reimagined*, verwendet jedoch ausschließlich prozedural erzeugte Architektur und Texturen. Alle filmischen Szenenbeschreibungen, Zeitmarken, rechtshistorischen Einordnungen, Thesen und Literaturangaben folgen der beigefügten Forschungsarbeit in `content/source/`.

## Start

```bash
npm install
cp .env.example .env.local
# NEXT_PUBLIC_SUPABASE_URL und NEXT_PUBLIC_SUPABASE_ANON_KEY eintragen
npm run dev
```

Ohne Supabase oder bei einem Netzwerkfehler (Timeout: 3,5 s) startet die Ausstellung automatisch mit der quellenidentischen lokalen Kopie. `?fallback=1` öffnet die vollständige barriereärmere Editorial Edition ohne WebGL.

## Qualität & Build

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run smoke   # bei laufendem Production-Server auf Port 3001
npm run design  # editierbare SVG-Frames neu erzeugen
```

## Bedienung

- Scrollen oder Lenis-Scrubber `00`–`05` für die sechs Kammern
- `←` / `→`: vorherige / nächste Kammer
- `F`: „Film vs. Realität“
- `N`: Presenter Notes mit Präsentationszeit
- `B`: durchsuch- und kopierbares APA-7-Literaturverzeichnis
- `Esc`: Drawer schließen
- `+` im Raum oder Quellenpunkte im Kapitelpanel: vertiefende Analyse
- Deep Link: `?chamber=2`

## Architektur

- **Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4**
- **Three.js / React Three Fiber / drei**: sechs verbundene Kammern auf einer Z-Achse, gedämpfte Kamera, Cursor-Parallaxe, Verfahrenstexturen und adaptives DPR
- **GSAP ScrollTrigger + Lenis**: synchronisierter Scroll-Playhead
- **Supabase**: `exhibition_chambers`, `chamber_hotspots`, `bibliography_entries`, Storage-Bucket `exhibition-assets`; öffentliche Lese-RLS ohne öffentliche Schreibrechte
- **Editorial Fallback**: vollständiger Inhalt bei fehlendem/verlorenem WebGL oder `?fallback=1`

Die Migrationen und Seeds liegen in `supabase/migrations/`. Ein erneutes Befüllen ist mit `npm run seed` möglich.

## Performance

Der Eingang initialisiert Texturen und kompiliert nur die zunächst sichtbaren Kammern; spätere Kammern kompilieren hinter dem Korridornebel. Nur die aktive und die unmittelbar benachbarten Kammern werden gemountet; räumliche HTML-Hotspots anderer Kapitel werden nicht gerendert. Software-Renderer wie SwiftShader/llvmpipe erhalten automatisch ein reduziertes DPR ohne dynamische Schatten. Schatten werden während der Kamerafahrt gedrosselt statt für jedes statische Objekt pro Frame neu berechnet.

## Design-Artefakte & Grenzen

`design/captures/` enthält reproduzierbare Browser-Captures (`npm run capture`). `design/editable/` enthält vektorbasierte, editierbare UI-/Storyboard-Frames und Design-Tokens. Die verbundene Figma-API stellt in dieser Umgebung weder Figma Code to Canvas noch eine Dateierstellung bereit; deshalb wird keine nicht erfolgte Figma-Synchronisierung behauptet. Es wurden keine Figma-Design-Leseaufrufe des Free-Starter-Kontingents verbraucht.

## Wissenschaftlicher Hinweis

Die räumlichen Objekte sind **interpretative Rekonstruktionen auf Grundlage der Szenenbeschreibungen der Forschungsarbeit**, keine Filmstills und keine behaupteten originalgetreuen Verlagsmodelle. Auflagen-, Export- und Wirkungsaussagen sind entsprechend den Quellen- und Archivgrenzen der Arbeit gekennzeichnet. Die Auswahl einzelner Filmszenen ersetzt weder eine vollständige Film- noch eine Rezeptionsanalyse.
