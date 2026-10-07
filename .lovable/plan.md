# Corriger l'affichage des votes, statistiques publiques, vue admin

## Problèmes constatés
- Les résultats ne s'affichent qu'après avoir voté : un visiteur ou un élève en attente ne voit jamais les statistiques.
- Après un vote, le compteur ajoute +1 localement en plus du vrai total rechargé : double comptage possible.
- Si l'enregistrement échoue (refus, déjà voté), la carte affiche quand même « Vote enregistré ».
- Les totaux ne se rechargent pas après un vote.
- Le sondage de l'accueil utilise ses propres données, séparées de la page Votes.
- Côté admin, la création de sondage est une démo (rien n'est enregistré) et la liste des votants affiche des données fictives.
- Si la base est vide, des sondages de démo apparaissent comme s'ils étaient réels.

## Ce qui change
1. **Statistiques visibles par tous** : chaque sondage montre en permanence les barres de pourcentage et le nombre total de votes (sauf si l'admin a désactivé « résultats publics » : alors visibles seulement après avoir voté, et toujours pour les admins). Sous les résultats : le formulaire de vote si l'élève peut voter, sinon le message de connexion/validation.
2. **Vote fiable** : l'état « voté » ne s'affiche qu'après confirmation de la base ; message d'erreur clair sinon (« Tu as déjà voté »…) ; totaux rechargés automatiquement.
3. **Accueil = mêmes sondages réels** que la page Votes (le dernier sondage ouvert).
4. **Admin** :
   - Création de sondage enregistrée pour de vrai (titre, description, options, résultats publics), avec suppression/clôture.
   - Tableau des votes réel par sondage : Nom, Classe, Option choisie, Date, avec filtre par sondage et export.
5. **Plus de faux sondages** quand la base est vide : un état « Aucun sondage pour l'instant » à la place (les démos restent seulement si la connexion à la base est impossible).
6. **Recherche d'autres erreurs** : passage sur Forum, Ressources, Radar bien-être et Admin pour le même type de problème (enregistrement non vérifié, données fictives affichées comme réelles, compteurs admin) et correction.

## Détails techniques
- `poll_results` (vue agrégée, lecture anon) reste la source publique ; ajout de `total` par sondage. Vérifier par requête que la vue est lisible en anon, sinon ajuster grants.
- `PollCard` : supprime le `+1` local, `voted` piloté par `onVote` async renvoyant succès ; `invalidateQueries(["polls"], ["my_votes"])`.
- Mutations admin via client navigateur (RLS `admin manage polls` déjà en place) ; lecture votants : `poll_responses` + `profiles` (policy admin read sur profiles à vérifier/ajouter dans `docs/supabase-auth-setup.sql`, appliquée via Management API).
- `withFallback` : démo uniquement en cas d'erreur réseau/client absent, pas sur liste vide.
- Tests : statistiques visibles sans vote ; pas de double comptage ; échec du vote ne marque pas « voté ».
