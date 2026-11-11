# Redesign all pages + new Stats page

Same direction as the new home page (paper background, Crimson Pro titles, IBM Plex Sans, monochrome BDE STAN logos, red accent, lots of air, no boxes everywhere). No invented numbers: every stat comes from the real data, and an empty stat shows a calm "Pas encore de données".

## 1. Every page in the home-page style
Shared pattern: big title + one short sentence, one main action, dividers instead of cards, narrow text width, calm empty states, soft reveal on scroll, same header/menu.

- **Votes**: current poll big at top, past polls as a simple list with results; "Ta semaine ?" radar moved to a small side block.
- **Événements**: next event as a large block (date, place, price, places left, one "Réserver" button); other events as a dated list; Olympiades info behind "En savoir plus".
- **Mes billets**: one big QR per ticket, event name and date, nothing else.
- **Boutique**: large hoodie preview with live back-nickname, size/colour as simple pills, order tracker as one clean line of steps.
- **Ressources**: filters as one row of pills, documents as a clean list, Foro Agora Maths card for MPSI/Maths.
- **Forum**: lighter post list, clear Classique/Anonyme switch, anonymous banner shortened.
- **Galerie**: full-width photo grid, minimal captions.
- **Admin**: split into tabs — Comptes, Sondages, Billetterie, Boutique, Olympiades, Exports — instead of one long page.
- **Connexion / Bienvenue / En attente / légales**: centred, single column, same type scale.
- Check every page on computer and phone with screenshots, fix until clean.

## 2. New "Stats" page (/stats)
Public page, linked in the menu and in "Tout le BDE". Sections, each with big numbers + simple charts:

- **Olympiades**: general ranking of the 5 filières, points per sport, match results and score differences, wins/draws/losses per filière, pool standings, points timeline as matches finish.
- **Vie du BDE**: number of validated students, breakdown by filière and year.
- **Votes**: participation rate per poll, results of every public poll, participation by filière.
- **Événements**: tickets reserved / scanned per event, fill rate vs capacity, Early Bird vs Normal split.
- **Boutique**: hoodies ordered by size and colour, order status pipeline.
- **Bien-être**: weekly average of the radar, trend over the weeks (only aggregated, never individual).
- **Ressources & Forum**: documents per filière/subject, posts per week.

Privacy: only totals and averages are public; nothing shows a name. Small groups (fewer than 5 answers) are hidden so nobody can be identified. Admins see an extra "Détail" version in the Admin Exports tab.

## Technical details
- New route `src/routes/stats.tsx` with head() metadata; charts with recharts (already installed).
- Aggregates computed in the database by a `public_stats()` security-definer SQL function returning only counts/averages (min group size 5), applied via the Management API and saved in `docs/sql/stats.sql`; Olympiades stats derived client-side from `fetchOlympiadesState()` + `computeGeneralStandings`/`computePoolStandings`.
- Shared page primitives (PageHeader, Section, StatNumber, EmptyState) in `src/components/bde/` reused by every page.
- Tests for the stats helpers (group-size hiding, rates).
