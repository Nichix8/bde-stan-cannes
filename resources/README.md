# BDE Stanislas Cannes — Resources & Context Library

This repository section stores operational data, guidelines, templates, and archives from past initiatives that inform the design, governance, event management, and database models for the **BDE Stanislas Cannes** platform.

---

## Directory Structure

```text
resources/
├── README.md
├── bde-mandate-26-27/
│   ├── assets/
│   │   └── calendrier-evenements-source.jpg # Original roadmap photo / notes
│   ├── calendrier-evenements-26-27.md       # Full provisional event schedule & operational milestones
│   ├── calendrier-evenements-26-27.json     # Machine-readable event data for seeders/components
│   ├── olympiades-2a-plan-complet.md        # Full event organization & SEVEN-inspired governance for Olympiades 2A
│   ├── olympiades-2a-organisation.xlsx      # 9-sheet formula-driven Master Excel for Olympiades 2A (scores, rotation, staff, budget)
│   ├── bde-26-27.xlsx                       # Master BDE planning sheet for the 2026-2027 mandate
│   ├── cosas-pa-hacer-bde.md                # Directives: student lists, adherido checks, minor flags, afterclass
│   ├── listes-classes-26-27.xlsx            # Official student lists by class (MPSI, PCSI, etc.)
│   ├── lista-de-pagos-adhesion.xlsx         # Payment tracking for membership dues
│   ├── registro-de-adhesiones.xlsx          # Official membership registry
│   └── compte-rendu-reunion-delegues.md     # Meeting minutes with Stanislas leadership (Moreau, Moussa)
│
└── past-projects/
    ├── seven/
    │   ├── organisation-seven-2024.md       # Comprehensive governance: divisions, POS, financial control, security
    │   └── seven-17-mai-suivi-et-budget.xlsx# Sports & social day budgeting and execution tracking
    │
    ├── la-nuit/
    │   ├── la-nuit-bar-economie-et-logistique.md # Bar economics: 350ml/attendee, pricing thresholds, break-even
    │   ├── la-nuit-permis-inau-agadu.md     # Legal compliance: INAU & AGADU (author rights/licensing)
    │   ├── nuit-wmp-notes.md                # Event management and timeline notes
    │   ├── lista-la-nuit-2.xlsx             # Live door & ticket check-in roster
    │   └── lista-la-nuit-28-02.xlsx         # Previous edition check-in and access list
    │
    ├── gradu-elias/
    │   └── gradu-elias-suivi.xlsx           # Prom / graduation event guest and financial tracking
    │
    ├── proyecto-lea/
    │   ├── proyecto-lea-liste-finale.xlsx   # Final consolidated attendee and ticketing list
    │   └── proyecto-lea-liste-v4.xlsx       # Intermediate multi-stage attendee register
    │
    └── templates-finances/
        ├── inauguration-gen25-controle-acces.xlsx # Large-scale celebration access control & door intake
        └── budget-annuel-structure.xlsx     # Annual student organization financial layout
```

---

## Relevance to the BDE Stanislas Cannes Application

1. **Event Calendar & Operational Milestones (`calendrier-evenements-26-27.md` & `.json`)**:
   - Outlines all major events (4 Afterclasses, Olympiades 1A/2A, Journée de l'élégance, Soirée Des Étoiles, Bal de promo).
   - Informs ticketing lifecycles, membership quota priority, and seasonal merchandising pushes (Pulls de promo).
2. **Student Membership & Roster Architecture (`bde-mandate-26-27/`)**:
   - Informs the Supabase schema (`profiles`, `adherents`, `classes`, `status`).
   - Dictates access rules: members vs non-members, minor safety indicators, class representation.
3. **Event & Ticketing Architecture (`la-nuit/`, `seven/`, `proyecto-lea/`)**:
   - Real-world ticket validation, door check-in, and tier pricing.
   - Bar and logistics modeling (consumption formulas, stock control, margin estimation).
   - Operational roles (security, finance, gate control) mapped to user roles and permissions in Supabase.
4. **Legal & Institutional Rigor (`la-nuit-permis-inau-agadu.md`, `compte-rendu-reunion-delegues.md`)**:
   - Templates for copyright authorization, public gathering notices, and school safety compliance.

---

## Synchronization

The companion script [`scripts/sync-resources.sh`](file:///Users/ignac/Documents/GitHub/bde-stan-cannes/scripts/sync-resources.sh) can be executed to re-export the latest updates directly from Google Drive using the `gdrive` CLI.
