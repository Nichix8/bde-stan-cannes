# Lien de paiement direct After-Class

## Objectif
Un seul lien à partager (ex. `bdestancannes.com/afterclass`). La personne arrive, crée son compte (email ou Google), répond à 3 questions, et tombe directement sur le bouton « Payer ». Aucune validation manuelle.

## Parcours
```text
/afterclass
  ├─ pas connecté  → écran unique : « Continuer avec Google » / email + mot de passe
  │                   (connexion ou inscription sur le même écran)
  ├─ profil incomplet → 3 champs : Prénom, Nom, Classe (liste déroulante)
  │                   → rapprochement silencieux avec le Sheet BDE 26-27
  └─ prêt          → carte billet : After-Class, Naya Club, prix (13 € / 23 €)
                      → bouton « Payer » → HelloAsso → retour → QR affiché
```
Si la personne a déjà un billet, la page affiche directement son QR.

## Rapprochement avec le Sheet (en arrière-plan)
- Questions réduites à Prénom, Nom, Classe. L'âge n'est plus demandé : il vient du Sheet.
- Rapprochement tolérant, côté base :
  - accents, majuscules, tirets et espaces ignorés ;
  - prénom et nom inversés acceptés ;
  - fautes de frappe tolérées (similarité), en limitant la recherche à la classe choisie ;
  - noms composés : un nom partiel suffit (« Riccini » pour « Riccini Clerc ») ;
  - si plusieurs élèves correspondent, on prend le meilleur score seulement s'il est nettement devant ; sinon pas de rapprochement automatique.
- Si ça correspond : compte approuvé, statut adhérent, âge et genre copiés du Sheet, et le profil est lié à la ligne du Sheet (une ligne ne peut être revendiquée que par un seul compte).
- La personne ne voit rien de tout ça : pas de message « reconnu », pas d'attente.
- Aucune correspondance : compte en attente, message court « Tu n'as pas été trouvé dans la liste des élèves. Un membre du BDE va vérifier ton inscription. » Pas d'achat possible tant que ce n'est pas validé (événement privé).
- Admin → Comptes : liste « Non rapprochés » avec les lignes du Sheet les plus proches suggérées ; un clic lie le compte et l'approuve. Une fois approuvé, la personne retrouve le bouton « Payer » sur le même lien.

## Google
Même chemin : après Google, prénom/nom pré-remplis depuis le compte Google (modifiables), classe à choisir, puis paiement. Le lien `/afterclass` est conservé tout au long de la connexion.

## Détails techniques
- Nouvelle route `src/routes/afterclass.tsx` : composant à étapes (auth → profil → achat) réutilisant les fonctions existantes de `connexion`, `bienvenue`, `reserve_ticket` et `helloasso.functions.ts`. L'événement ciblé est le prochain after-class publié (ou un slug passé en paramètre).
- Redirection OAuth/email vers `/afterclass` ; `bienvenue` et `connexion` respectent déjà `redirect`.
- SQL (`docs/sql/roster-match.sql`) : extension `pg_trgm` + `unaccent`, colonne `profile_id` unique dans `private.student_roster`, nouvelle version de `claim_student_roster_status(first, last, class)` avec score de similarité ; retour limité à `matched`, `adhesion_status`, `class_track`.
- Le prix reste calculé en base depuis `ticket_tiers` selon `adhesion_status`.
- Âge retiré du formulaire d'onboarding ; repli : demandé seulement si aucune correspondance (nécessaire pour l'alerte mineurs).
- `syncRosterFromSheet` relance aussi le rapprochement des comptes non liés.
- Tests : rapprochement (accents, inversion, faute de frappe, homonymes ambigus) et choix du prix.
- Le paiement réel dépend toujours de la validation du compte HelloAsso.
