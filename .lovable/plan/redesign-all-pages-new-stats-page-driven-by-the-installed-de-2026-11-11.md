# Redesign all pages + new Stats page (driven by the installed design skills)

Keep the identity (paper background, Crimson Pro + IBM Plex Sans, monochrome BDE STAN logos, one red accent). No invented numbers: every stat comes from real data; an empty stat says "Pas encore de données".

## How the design skills are used
- **Redesign Existing Projects**: scan every page, write an audit (typography, colour, layout, states, content, code), then fix in its priority order: palette cleanup, hover/press states, spacing and grid, replace generic components, loading/empty/error states, type polish.
- **Taste (design-taste-frontend)**: brand is fixed, so only composition is drawn (`draw.mjs --keep palette,type`). Apply its house rules site-wide: no tiny uppercase labels above titles, no 01/02/03 numbering, no hairline boxes everywhere, no rows of identical cards, headlines max 2 lines, running text in full ink at 16px+, 120px+ between sections, neighbouring sections never share a layout. Gate every page with `lint.mjs` and `inspect.mjs` (1440 / 768 / 390), fix every FAIL, then critique the screenshots with its rubric, up to 3 rounds.
- **Emil design engineering**: motion layer: press scale 0.97, custom ease-out curves, transitions under 300ms, staggered entrances (50-80ms) per section, hover only on real pointers, reduced-motion fallback. Animated numbers on the Stats page.
- **Web Interface Guidelines**: final accessibility/UX review of each page (focus, labels, alt text, touch targets, active nav item), file:line fixes.
- **Minimalist UI** for Admin and Stats density (document-style tables, muted status tints), without the banned devices above.

## 1. Every page in the new home-page style
Shared building blocks: page title + one sentence, one main action, calm empty states, skeleton loaders, active menu item.

- **Votes**: current poll large; past polls as a results list; "Ta semaine ?" as a small side block.
- **Événements**: next event as one large block (date and place in big type, price, places left, "Réserver"); other events as a dated list; Olympiades details behind "En savoir plus".
- **Mes billets**: one big QR per ticket with event and date only.
- **Boutique**: large hoodie preview with live back nickname (the page's "live thing"), size/colour as simple choices, order tracker as one clean line.
- **Ressources**: filters in one row, documents as a clean list, Foro Agora Maths for MPSI/Maths.
- **Forum**: lighter post list, clear Classique / Anonyme switch, shorter anonymous notice.
- **Galerie**: full-width photo grid, minimal captions.
- **Admin**: tabs: Comptes, Sondages, Billetterie, Boutique, Olympiades, Exports.
- **Connexion / Bienvenue / En attente / légales**: single column, same type scale.

## 2. New Stats page (/stats)
Public, linked in the menu and in "Tout le BDE". Big numbers + simple charts, each section with a different composition:
- **Olympiades**: general ranking of the 5 filières, points per sport, every match result and score gap, wins/draws/losses per filière, pool standings, points over time.
- **Communauté**: validated students, by filière and year.
- **Votes**: participation per poll, results of every public poll, participation by filière.
- **Événements**: reserved vs scanned tickets per event, fill rate vs capacity, Early Bird vs Normal.
- **Boutique**: hoodies by size and colour, order status pipeline.
- **Bien-être**: weekly average and trend (aggregated only).
- **Ressources & Forum**: documents per filière/subject, posts per week.

Privacy: public view shows only totals and averages, never names; groups under 5 answers are hidden. Admins get the detailed version in Admin → Exports.

## 3. Verification
Screenshots of every page at computer, tablet and phone sizes, signed in as admin and signed out; fix until the skill gates pass. Tests for stats helpers.

## Technical details
- `src/routes/stats.tsx` with head() metadata; recharts (installed).
- `public_stats()` security-definer SQL function returning counts/averages only (min group 5), applied via the Management API, saved in `docs/sql/stats.sql`. Olympiades stats from `fetchOlympiadesState()` + `computeGeneralStandings` / `computePoolStandings`.
- Shared primitives (PageHeader, Section, StatNumber, EmptyState, Skeleton) in `src/components/bde/`; motion tokens in `src/styles.css`.
- Commit after page redesigns, then after Stats.
