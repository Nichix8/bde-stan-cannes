# Cleaner ticketing, ages visible, fewer icons and text

Same design (colors, fonts, layout). Only remove clutter and fix the ages.

## 1. Admin → Billetterie: ticket list first
- Move the ticket list to the top of the tab. Event creation, prices and CSV import go below, folded away by default.
- Add an **Âge** column. Minors (under 18): whole row yellow, name highlighted, small "Mineur" tag.
- Age currently comes only from the profile, so many rows show nothing. Fall back to the age from the BDE 26-27 roster, the same source the Entrées tab already uses.
- On phone: each ticket becomes a compact line (name, class, age, status, one action button) instead of a wide table that scrolls sideways.
- Shorten the title and remove the explanatory paragraph.

## 2. Scanner
- Same age source (profile, then roster), so the age always shows when it is known.
- Result over the camera: name in large type, then "Classe · âge · tarif" on one line. Minor = yellow screen with "MINEUR · 17 ans". Remove the long explanatory sentences (for example the old-screenshot message becomes "Ancien QR — ouvrir Mes billets").
- Same yellow highlight in the "Derniers passages" list.

## 3. Clean-up everywhere
- Remove decorative icons placed next to text: the sparkle on "Thème : Bal Masqué" (home page and Événements), the pins next to addresses, the icons inside badges and kickers. Keep only icons that do something on their own (menu, close, scanner camera).
- Remove intro and help paragraphs that repeat what the page already shows, on the home page, Événements, Billets, Formulaires, Admin and the other pages. One short line at most.
- Check every page at phone width: no sideways scrolling, buttons easy to tap.

## Technical details
- `TicketingAdmin.tsx` `EventsAdmin`: reorder sections, use `Collapsible` for the setup blocks, load roster ages (the same lookup as `admin_event_checkins` / the roster table, matched by profile id), compute `age = profile.age ?? roster.age`, card layout below `sm`.
- `admin_.scanner.tsx`: same age fallback, shorter overlay copy.
- Remove `Sparkles`/`MapPin`-style lucide imports from badge/meta spans in `index.tsx`, `evenements.tsx` and module pages.
- Check with a Playwright script at 390px and 1280px on the home page, Événements and Admin; run the existing tests.
