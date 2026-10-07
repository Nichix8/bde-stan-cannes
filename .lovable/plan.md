# Connexion élèves avec validation par le bureau

Tout se fait sur votre projet Supabase existant (pxabjrkyzmtcwbbbvmvo), sans Lovable Cloud.

## Ce que verront les élèves
1. **Page /connexion** : bouton « Continuer avec Google » + email / mot de passe (inscription, connexion, mot de passe oublié).
2. À l'inscription : prénom, nom, filière (MPSI…BCPST). Le compte est créé **en attente**.
3. **Page /en-attente** : « Ton compte est en cours de validation par le BDE. » Tant qu'il n'est pas validé, l'élève ne peut ni voter, ni poster au forum, ni répondre au radar.
4. En-tête : « Se connecter » si déconnecté, sinon nom + menu (Déconnexion).
5. Sur /votes : non connecté → « Connecte-toi pour voter » ; en attente → « Compte en validation » ; validé → vote normal (une seule fois par sondage, vérifié côté base).

## Ce que verra le bureau (admin)
- /admin réservée aux admins (les autres sont redirigés).
- Nouvel onglet **Comptes** : liste des demandes en attente (nom, email, filière, date) avec boutons **Accepter** / **Refuser**, plus la liste des comptes validés et refusés (possibilité de révoquer).
- Le premier admin sera désigné en exécutant une ligne SQL avec votre email.

## Ce que vous devrez faire de votre côté (je ne peux pas agir sur votre projet Supabase)
1. Exécuter le script SQL que je fournirai (`supabase/migrations/…sql`) dans l'éditeur SQL Supabase.
2. Activer Google : Supabase > Authentication > Providers > Google, avec un identifiant client Google Cloud ; ajouter les URL de redirection `https://bdestancannes.com`, l'URL publiée et l'URL de prévisualisation.
3. Activer le fournisseur Email (et choisir si la confirmation par email est requise).

## Détails techniques
- SQL fourni :
  - `profiles` : ajout de `first_name`, `last_name`, `class_track`, `status` (`pending | approved | rejected`, défaut `pending`). Trigger `on auth.users insert` qui crée le profil.
  - Rôles dans une table séparée `user_roles` + enum `app_role` + fonction `has_role()` security definer (la colonne `role` de `profiles` ne sera plus utilisée pour les droits, pour éviter l'escalade de privilèges).
  - Fonction `is_approved(uid)` security definer.
  - RLS : un élève lit/modifie son profil mais pas `status` ; seuls les admins changent `status` et lisent tous les profils. `poll_responses`, `forum_posts`, `wellbeing_entries` : insert seulement si `is_approved(auth.uid())` et `user_id = auth.uid()` ; contrainte unique `(poll_id, user_id)`.
  - GRANTs explicites sur chaque table.
- Front : `AuthProvider` (session via `onAuthStateChange`, profil + rôle chargés depuis la base), `signInWithOAuth({ provider: "google", redirectTo: origin + "/connexion" })`, `/reset-password`.
- Routes protégées sous `_authenticated/` (ssr: false) ; `/admin` déplacée sous un garde admin qui vérifie `has_role` via la base.
- `PollCard` envoie le vote dans `poll_responses` ; état « déjà voté » lu depuis la base.
- `database.types.ts` mis à jour.
- Tests : non connecté → pas de bouton Voter ; en attente → bloqué ; validé → peut voter ; bouton Accepter met le statut à `approved`.
