# BDE Stan Cannes

Site étudiant de l’Institut Stanislas à Cannes. L’application utilise TanStack Start, React, TanStack Query, Tailwind CSS et le projet Supabase du BDE.

## Développement

```sh
npm ci
npm run dev
```

Le client [Supabase](./src/lib/supabase.ts) accepte `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` ou `VITE_SUPABASE_ANON_KEY`. Sans configuration locale, il utilise le projet du BDE. Pour tester les écritures, utiliser un projet de préproduction et des comptes de test. Garder les secrets de paiement, de messagerie et de compte de service côté serveur.

```sh
npm test
npx tsc --noEmit
npm run build
npm run lint
```

## Mise à jour de la saison

- Publier un événement dans la billetterie BDE. Le prochain événement publié apparaît en couverture. Les événements de test restent hors de l’agenda public.
- Modifier [le programme](./src/lib/programme.ts) pour les dates prévisionnelles et les articles à la une. Un événement publié remplace une prévision si son titre correspond et si sa date se situe à moins de 28 jours de la prévision. Les favoris restent sur l’appareil de l’élève. L’export calendrier est une copie ponctuelle.
- Générer une affiche depuis la billetterie sur le domaine public. Le QR de l’affiche pointe vers la page de réservation du domaine courant. Les codes d’entrée nominatifs restent dans les billets.
- Ajouter les liens des albums dans [gallery-albums.ts](./src/lib/gallery-albums.ts). Les images de [campagne](./public/campagne) sont des illustrations générées pour le site. Les photos des événements restent hébergées par le BDE.
- Vérifier les propositions dans **Formulaires → Fiches proposées**. Contrôler le contenu et le partage en lecture seule avant de publier un lien public.

## Intégrations et données

Le projet Supabase externe est la référence. Comparer le schéma actif avec [la configuration des comptes](./docs/supabase-auth-setup.sql) et [les scripts fonctionnels](./docs/sql) avant une évolution. Le démarrage de l’application ne lance aucune migration.

Pour la validation des fiches, tester puis appliquer [resource-review.sql](./docs/sql/resource-review.sql) sur le schéma existant. Il réserve la publication directe aux administrateurs et les propositions aux comptes approuvés. Vérifier avec un élève et un administrateur que seule la proposition est enregistrée avant validation et qu’un autre formulaire public reste utilisable.

Les pages `/bal-masque` et `/afterclass` gardent l’inscription et le paiement sur un même parcours. Supabase détermine les tarifs et réserve les places. Pour les places payantes, seul le serveur confirme le règlement auprès de HelloAsso. La liste des élèves et les commandes de pulls utilisent les intégrations Google Sheets. Les commandes sont enregistrées en base avant la copie vers Sheets.

La [fonction de galerie](./supabase/functions/gallery/index.ts) utilise un compte de service Google en lecture seule avec `GOOGLE_DRIVE_FOLDER_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` et `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` dans les secrets Supabase.

Le projet reste associé à [l’éditeur Lovable](https://lovable.dev/projects/b49dea92-cb82-4860-85e3-dea80e55687b).
