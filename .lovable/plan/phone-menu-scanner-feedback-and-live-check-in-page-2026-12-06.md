# Phone menu, scanner feedback and live check-in page

## 1. Phone menu is see-through
The menu panel sits inside the blurred sticky header, so on phones it only covers the header strip and the page shows through. Render the menu outside the header (portal to the page body) with a solid background, so it covers the whole screen and is readable. Check on a phone-sized screen.

## 2. Scanner: instant feedback over the camera
- After each scan, show a large result card layered on top of the camera view: green "Entrée validée" with name, class, age; red for already used / unpaid / invalid.
- Play a short click sound and vibrate (where the phone allows) on every scan; distinct tone for errors.
- If the person is under 18: yellow card with "MINEUR — 16 ans" banner and the name highlighted in yellow.
- Card closes on tap or after a few seconds, then scanning resumes.

## 3. Student side: "scanned" confirmation
- On the student's QR screen (Mes billets), the page listens live for its ticket being checked in.
- When scanned: screen turns green, click sound + vibration, "Billet scanné avec succès" with the time.

## 4. Admin → Entrées (live)
New tab in Admin listing every check-in for the chosen event, updating live:
- Name, class, age, gender, adhérent / non-adhérent, tier and price, time scanned, scanned by (admin name), scan method (QR / manuel).
- Minors' rows and names highlighted in yellow, with a counter of minors inside.
- Totals: entered / paid / remaining.
- Search box and CSV export (same columns, plus a "Mineur" yes/no column).
- Minors also highlighted in yellow in the scanner's ticket list and the existing ticketing lists.

## Technical details
- SiteHeader: move `#mobile-menu` into `createPortal(..., document.body)` (client-only after mount); `backdrop-filter` on the header creates a containing block for `position: fixed`.
- DB (external Supabase, via migration in docs/sql): add `tickets.used_by uuid`, `tickets.check_in_method text`; update `scan_ticket` / `manual_check_in_ticket` to set them and to return age (from profiles, falling back to the roster match). Add `tickets` to the `supabase_realtime` publication; RLS already lets owners read their own ticket and admins read all.
- Age source: `profiles.age`, else roster age; minor = age < 18; unknown age shown as "?" (not flagged).
- Scanner overlay: absolute-positioned layer over the video element; Web Audio click + `navigator.vibrate`.
- Student page: realtime subscription on own ticket row; status → `used` triggers success state.
- Admin tab: realtime channel on `tickets` filtered by event; CSV built client-side like existing exports.
- Tests: minor rule (17 → minor, 18 → not minor).
