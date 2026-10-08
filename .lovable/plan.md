# Relier le site au projet Supabase existant

## Objectif

Utiliser le projet externe `pxabjrkyzmtcwbbbvmvo` déjà sélectionné dans Lovable, sans créer une nouvelle base ni activer Lovable Cloud.

## Étapes

1. Vérifier que les variables publiques et serveur du projet connecté sont disponibles dans l’application.
2. Faire du client Supabase fourni par l’intégration la source unique pour l’authentification et les données, tout en conservant les types existants.
3. Contrôler les parcours déjà présents : connexion Google/email, profil et onboarding, validation des comptes, rôles administrateur, votes et résultats.
4. Comparer le schéma réellement connecté avec le schéma BDE documenté, puis appliquer uniquement les éléments manquants sans supprimer les données existantes.
5. Vérifier les règles d’accès : lecture publique des résultats autorisés, vote réservé aux élèves connectés et validés, gestion des comptes et détail des votes réservés aux administrateurs.
6. Tester la connexion, les pages concernées et les principaux scénarios, puis corriger toute erreur de configuration ou d’intégration détectée.

## Détails techniques

- Projet cible : `pxabjrkyzmtcwbbbvmvo`.
- Aucun nouveau projet backend ne sera créé.
- Les clés privées restent uniquement côté serveur ; seule la clé publique peut être utilisée dans le navigateur.
- Les données existantes seront conservées et les changements de schéma resteront idempotents.