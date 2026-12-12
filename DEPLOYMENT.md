# Deployment- und Integrationsprotokoll

Stand: 12. Dezember 2026

## Produktion

- Live: https://aenne-burda-3d-exhibition.vercel.app
- Health: https://aenne-burda-3d-exhibition.vercel.app/api/health
- Vercel-Projekt: `aenne-burda-3d-exhibition` (`prj_kDYyLHpaVnihwG4oQU2riOCBuiRA`)
- Team: `team_Us1tetJHJk9oUJLRVfZx03cY`
- Produktions-Deployment wird aus dem GitHub-Branch `arena/30ea4dbe-presentation` von `ayush67negi-cyber/Presentation` gebaut.
- `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_ANON_KEY` sind für Production, Preview und Development verschlüsselt hinterlegt.

## Supabase

Projekt `qmsuxzcajcndlausvdei` (`ap-south-1`):

- 6 Zeilen in `exhibition_chambers`
- 12 Zeilen in `chamber_hotspots`
- 32 Zeilen in `bibliography_entries`
- Öffentlicher Bucket `exhibition-assets`
- Pro Tabelle genau eine `SELECT`-Policy für `anon` und `authenticated`
- `INSERT`-Privileg für `anon` auf allen drei Tabellen: `false`

## GitHub-Berechtigung

Die angeforderte neue Repository-Erstellung `ayush67negi-cyber/aenne-burda-3d-exhibition` wurde von GitHub mit `GraphQL: Resource not accessible by integration (createRepository)` abgelehnt. Der vollständige Code ist stattdessen nachvollziehbar auf dem Session-Branch von `ayush67negi-cyber/Presentation` committet und gepusht. Nach Vergabe der Repository-Erstellungsberechtigung kann derselbe Branch unverändert in das neue Repository gepusht und im Vercel-Projekt verbunden werden.

## Figma / Design-Sync

Die aktive Figma-Verbindung bietet weder `generate_figma_design` / Code to Canvas noch das Erstellen einer neuen Designdatei. Es wurden keine Design-Leseaufrufe und damit keine Aufrufe des Free-Starter-Monatskontingents verbraucht.

Als verlustfrei weiterverarbeitbarer Export liegen unter `design/editable/` vor:

1. `01-hero-preloader.svg`
2. `02-chamber-hud-overlay.svg`
3. `03-film-vs-realitaet.svg`
4. `04-bibliography-view.svg`
5. `Aenne Burda 3D Exhibition — UI & Storyboard.html`
6. `design-tokens.json`

Die SVGs besitzen getrennte, benannte Gruppen und editierbare Text-/Vektorelemente und können in Figma importiert werden. Eine automatische Code-to-Canvas-Synchronisierung wird nicht behauptet.
