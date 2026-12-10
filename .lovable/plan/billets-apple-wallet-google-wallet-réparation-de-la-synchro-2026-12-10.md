# Billets Apple Wallet / Google Wallet + réparation de la synchro « Non-Stan »

## 1. Réparer la synchro du Sheet (urgent)
- La synchro échoue depuis que l'onglet s'appelle « Non-Stan » (Google refuse l'ancien nom « Externes »).
- Le site lira l'onglet « Non-Stan » (nom entre apostrophes, comme Google l'exige), sans rien changer d'autre : mêmes colonnes, invités toujours non-adhérents, sans classe.
- Vérification : une synchro réelle doit relire les 349 élèves + les invités Non-Stan sans toucher aux 14 adhérents protégés ni aux membres BDE.

## 2. « Ajouter à Apple Wallet » (.pkpass)
- Chaque billet payé peut être téléchargé en carte Apple Wallet : nom de la soirée, date, lieu, nom de l'élève, tarif, et le même QR que celui scanné à l'entrée (le scanner n'est pas modifié).
- Bouton officiel noir « Ajouter à Apple Wallet » :
  - dans Mes billets et sur la page publique du billet (lien de l'email) ;
  - dans l'email de confirmation et l'email du jour J.
- Le lien de téléchargement est personnel et signé : personne ne peut récupérer le billet d'un autre.

## 3. « Ajouter à Google Wallet »
- Même chose pour Android : bouton officiel « Ajouter à Google Wallet » à côté du bouton Apple, sur le site et dans les emails.

## 4. Ce que tu dois fournir (obligatoire, Apple et Google l'imposent)
- Apple : un compte Apple Developer (99 $/an), un identifiant « Pass Type ID » et son certificat (.p12 + mot de passe). Sans ça, l'iPhone refuse le fichier.
- Google : un compte Google Wallet (gratuit) avec un identifiant émetteur et une clé de service.
- Ils seront enregistrés comme secrets du projet. Tant qu'un des deux manque, son bouton reste caché ; tout le reste (QR, emails) continue comme aujourd'hui.

## 5. Vérifications
- Ouvrir la page billet sur téléphone, télécharger la carte, vérifier que le QR de la carte est accepté par le scanner Admin.
- Envoyer un email test à ton compte test et vérifier les deux boutons.

## Détails techniques
- `EXTERNES_TAB` → `'Non-Stan'` dans `src/lib/roster-sheet.ts`, utilisé par `roster-sheet.server.ts` et `roster-sheet.functions.ts` ; tests `roster-sheet.test.ts` mis à jour.
- Route serveur `src/routes/api/wallet/apple.$token.ts` : génère le .pkpass avec `passkit-generator` (pass.json eventTicket, barcode = valeur QR statique actuelle, icônes depuis le logo BDE), signé avec `APPLE_PASS_CERT_P12`, `APPLE_PASS_CERT_PASSWORD`, `APPLE_PASS_TYPE_ID`, `APPLE_TEAM_ID` ; certificat WWDR Apple inclus. Content-Type `application/vnd.apple.pkpass`.
- Route `src/routes/api/wallet/google.$token.ts` : JWT « Save to Google Wallet » (EventTicketClass par événement + EventTicketObject par billet) signé avec `GOOGLE_WALLET_SERVICE_ACCOUNT` et `GOOGLE_WALLET_ISSUER_ID`, redirection vers `pay.google.com/gp/v/save/...`.
- Jeton d'accès : réutilise le token public du billet (même source que `billet.$token.tsx`) ; aucune donnée renvoyée si billet non payé/annulé.
- Boutons en badges officiels (images Apple/Google) dans `billets.tsx`, `billet.$token.tsx` et `ticket-email-template.ts` (liens absolus vers bdestancannes.com).
- Vérifier d'abord la compatibilité de `passkit-generator`/signature dans le runtime Worker ; à défaut, signature PKCS#7 via `node-forge`.

## Optionnel
- Mise à jour automatique de la carte Wallet si la soirée change d'heure (service web Apple) — plus tard.
