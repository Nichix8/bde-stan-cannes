# Modules BDE reliés à votre projet Supabase existant

## Point important sur la liaison
Je ne peux pas lancer `supabase login / link` moi-même. Le lien se fait de votre côté :
- soit dans Lovable : Paramètres du projet > Connecteurs > Supabase (choisir `pxabjrkyzmtcwbbbvmvo`),
- soit en ajoutant `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` du projet.
Le site utilise déjà un client unique (`src/lib/supabase.ts`) qui lit ces variables ; sans elles, chaque module affiche les données de démo, donc rien ne casse en attendant.

Aucun nouveau backend ne sera créé : les tables (`polls`, `poll_options`, `poll_responses`, `forum_posts`, `wellbeing_entries`, `profiles`, `forms`, `form_submissions`…) sont supposées exister dans votre projet.

## Ce qui sera construit (en français, style Academic Agora Minimal conservé)
Ordre demandé : d'abord Admin et Votes, puis le reste.

1. **Tableau de bord admin** (`/admin`) : cartes Total adhérents, Fonds récoltés, Votes actifs ; panneau d'export « Commande de pulls » avec aperçu, badge Adhérent, boutons Télécharger .CSV / .XLSX.
2. **Votes** (`/votes`) : liste des sondages ; choix + « Voter » si pas encore voté, sinon barres de résultats + cadenas « vote secret ». Côté admin : formulaire de création (titre, description, options dynamiques, résultats publics) et tableau Nom / Filière / Adhérent / Vote.
3. **Radar bien-être** : fenêtre « Comment se passe ta semaine ? » (5 niveaux, message de remerciement) + graphique admin par semaine avec moyenne actuelle.
4. **Forum** (`/forum`) : onglets Classique / Anonyme ; l'onglet anonyme passe en teinte sombre avec bandeau de modération fixe et pseudonymes « Anonyme #482 ».
5. **Galerie** (`/galerie`) : grille en colonnes, chargement progressif, visionneuse plein écran (précédent/suivant, télécharger, fermer) acceptant `{ id, url, description }`.
6. **Ressources** (`/ressources`) : filtres filières (MPSI…BCPST) et matières, tableau des fichiers, bouton « Partager un document » avec fenêtre d'envoi.

Note design : le « violet/indigo » suggéré pour l'anonyme sera remplacé par une version sombre de la palette actuelle, pour respecter la règle anti-« vibe-coded ».

## Détails techniques
- Un hook par module (`usePolls`, `useWellbeing`, `useForumPosts`, `useResources`, `useAdminMetrics`) avec TanStack Query, important `supabase` de `src/lib/supabase.ts` ; repli sur données de démo typées dans `src/lib/bde-content.ts` (ou fichiers `*-mock.ts`) quand le client est `null` ou la requête échoue.
- Types étendus dans `src/lib/database.types.ts` pour `polls`, `forum_posts`, `resources` (à régénérer plus tard depuis votre projet).
- Composants sous `src/components/bde/<module>/` avec les noms du brief ; pages en routes TanStack avec `head()` propres ; liens ajoutés au rail de navigation.
- Ajout de `recharts` et `xlsx` (export) ; réutilisation de `src/lib/admin-exports.ts`.
- La page `/admin` n'est pas protégée tant que l'authentification n'est pas reliée (affiché comme « démo »). La vérification du rôle admin se fera côté base (table de rôles), jamais côté navigateur.
- Tests : vote une seule fois → résultats + cadenas ; export CSV contient la colonne Adhérent.
