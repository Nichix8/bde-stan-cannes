# Lighter, calmer BDE site

Goal: same identity (paper background, Crimson Pro + IBM Plex Sans, monochrome BDE STAN logos, red accent), but far less on screen at once. More air, fewer words, one clear action per block.

## Home page — cut from 7 dense blocks to 4 clear ones
1. **Opening**: logo, one-line purpose ("Le BDE de Stanislas Cannes"), the next event (After Class, jeudi 15) with one button "Réserver". Nothing else.
2. **En ce moment**: the live poll + next event side by side, compact. Remove the multi-tile dashboard grid.
3. **Accès rapides**: a simple list of the sections (Votes, Événements, Boutique, Ressources, Forum, Galerie), one short line each, no paragraphs.
4. **Footer**: contact, legal links, logo.
- Resources, forum and gallery previews leave the home page (they live on their own pages). Olympiades block becomes a single line in "En ce moment" if still relevant.

## Every page (Votes, Événements, Billets, Boutique, Ressources, Forum, Galerie, Admin, Connexion, legal)
- One title + one short sentence at the top; remove repeated intro paragraphs and helper texts.
- Wider spacing between sections, narrower text width (~65 characters), fewer borders and boxes — dividers instead of cards where possible.
- Long explanations moved into small "En savoir plus" toggles.
- Empty states: one calm line + one action, no filler.
- Admin: group tools into tabs (Comptes, Sondages, Billetterie, Boutique, Exports) instead of one long page.

## Navigation
- Header with 5 main links max; the rest in "Plus". Mobile menu: plain list, larger tap targets.

## Motion and polish
- Gentle fade-up on scroll, press feedback on buttons, short (≤250 ms) transitions, respects reduced motion.
- Consistent spacing scale and type sizes across all pages.

## Verification
- Screenshots of each page on desktop and mobile, iterate until uncluttered; tests still pass.

## Technical details
- Spacing/type tokens and a reveal utility in src/styles.css; shared `PageHeader` and `Section` components used by ModuleShell pages.
- index.tsx split into small section components; text strings stay in src/lib/bde-content.ts.
- No backend or data changes.
