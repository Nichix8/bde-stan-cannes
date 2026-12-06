# Réparer l'ouverture du paiement HelloAsso

## Constat
Chaque clic sur « Payer » échoue : HelloAsso refuse la création du paiement avec un code 409 (5 refus entre 18:04 et 18:05), sans message. Le site, la réservation et la connexion HelloAsso (identifiants) fonctionnent : c'est HelloAsso qui bloque.

Un 409 sur la création de paiement veut en général dire que l'association n'est pas encore autorisée à encaisser en ligne (compte HelloAsso non validé : pièces justificatives, RIB, ou paiement en ligne non activé), ou que l'identifiant de l'association utilisé ne correspond pas au compte des clés.

## Étapes
1. Vérifier côté HelloAsso, avec les clés enregistrées : le nom exact de l'association liée aux clés (`bde-stanislas-cannes` attendu) et son statut d'encaissement. Le résultat désigne la vraie cause.
2. Si le nom de l'association diffère : corriger l'identifiant dans le code, puis refaire un paiement test.
3. Si l'association n'est pas validée : te dire précisément quoi compléter dans ton espace HelloAsso (justificatifs, RIB, activation). Rien à changer sur le site ; on relance le test une fois validé.
4. Dans tous les cas, afficher un message clair à l'élève au lieu de « Impossible d'ouvrir le paiement » (par ex. « Paiement en ligne indisponible pour le moment »), et garder le détail de l'erreur HelloAsso dans les journaux.
5. Paiement test de bout en bout : billet réservé → page HelloAsso → retour → billet « Payé ».

## Détails techniques
- `src/lib/helloasso.functions.ts` : `startTicketCheckout` POST `/v5/organizations/{ORG}/checkout-intents` → 409 corps vide.
- Diagnostic : `GET /v5/users/me/organizations` et `GET /v5/organizations/{slug}` avec le jeton client_credentials.
