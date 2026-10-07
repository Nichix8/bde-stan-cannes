# BDE Stan Cannes — first release

## Goal
Build a polished French student hub at `/`, using Foro Agora’s visual system while adapting it to the chosen navy, coral, warm-yellow, and soft-white palette.

## Page structure
- A compact sticky header branded **BDE Stan Cannes**, with direct links to Actualités, Sondages, Événements, Vie étudiante, and Bons plans.
- A strong opening area that immediately surfaces the next important BDE update and the nearest event.
- An **À la une** news area for announcements and practical information.
- A **Sondages & décisions** area with a clear sample vote, options, participation state, and visible results.
- An **Événements** area separating soirées and after-class activities, with dates, locations, availability, and an RSVP action.
- A **Vie étudiante** area for ideas, useful links, and ways to contact the BDE.
- A **Bons plans** area for student perks and partner offers.
- A concise footer with BDE contact and social placeholders.

## Interaction and content
- Make the poll and RSVP controls feel complete in the page, with clear confirmation and result states.
- Keep this first version lightweight: interactions will use front-end state and sample content rather than accounts or permanent storage.
- Centralize announcements, poll choices, events, and perks in small typed data collections so they can be edited quickly and later connected to persistent services without redesigning the page.
- Use realistic but clearly replaceable French sample content; avoid inventing official contact details, discounts, or school policies.

## Visual direction
- Preserve Foro Agora’s bold Instrument Sans-style typography, crisp outlined surfaces, compact information hierarchy, bright accent blocks, and restrained motion.
- Replace its blue/yellow/orange emphasis with **navy as the anchor, coral as the main action color, warm yellow for highlights, and soft white for the canvas**.
- Give the page a student-life editorial feel rather than a corporate dashboard: energetic, scannable, and useful on phones first.
- Include both light and dark palettes with accessible contrast and reduced-motion support.

## Technical details
- Build with the existing TanStack Start and Tailwind v4 setup.
- Add small reusable sections and controls rather than one monolithic page.
- Use semantic design tokens only, plus an existing or added shared Button component for actions.
- Add unique page metadata for BDE Stan Cannes and replace the placeholder homepage completely.
- Add a focused interaction test for the poll/RSVP states, then verify the finished page on desktop and mobile and check the current build diagnostics.

## Deferred for later
- Student accounts, permanent votes, duplicate-vote prevention, event attendance records, notifications, and an admin editor.
- Domain connection; the site will be ready to publish, and the purchased domain can be connected afterward once its exact name is provided.
