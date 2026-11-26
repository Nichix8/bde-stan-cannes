# Pull de promo + fin des Olympiades 2A

## 1. Nouveau formulaire « Pull de promo »
- Lien direct : bdestancannes.com/formulaires/pull-promo, ouvert sans compte, sur le modèle du formulaire bénévoles (court, une seule colonne, un seul bouton).
- Champs obligatoires : classe (liste des classes), prénom, nom, taille (XS–XXL), mot au dos du pull (24 caractères max) et couleur (texte libre).
- Bouton « Envoyer ma commande ». Le message « envoyé » ne s'affiche que si la réponse est bien enregistrée.
- Ajouté dans la liste des formulaires.

## 2. Admin → Formulaires
- « Pull de promo » apparaît avec son nombre de réponses, un tableau (Classe, Nom, Prénom, Taille, Mot, Couleur, Date) et les exports CSV et Excel.

## 3. Google Sheet en temps réel
- Je crée un Google Sheet « Pull de promo — réponses » sur ton compte Google, avec les colonnes déjà en place.
- Chaque réponse est ajoutée dans le Sheet au moment de l'envoi. Si Google ne répond pas, la réponse reste enregistrée sur le site et apparaît dans l'Admin.
- Apps Script : je te donne un petit script à coller dans le Sheet (Extensions → Apps Script). Il peut renvoyer toutes les réponses déjà reçues et ajouter un résumé par taille et par couleur.

## 4. Olympiades terminées
- Résultats finaux repris du Sheet : 1er ECG, 38 pts ; 2e MP, 21 pts ; 3e PSI, 19 pts ; 4e BL, 13 pts. PSI a gagné le relais.
- Accueil : le grand bloc « Olympiades 2e Année » est retiré. À la place, une courte ligne « Olympiades 2A terminées : ECG vainqueur » mène au classement.
- Événements : les Olympiades passent sous la section des soirées, en mode « Résultats ». Les formulaires bénévoles et équipes sont fermés, mais leurs liens restent valides et indiquent que l'événement est passé.
- La page Stats affiche les résultats finaux.

## Détails techniques
- Le formulaire enregistre dans form_submissions avec form_type « pull-promo-2026 » (déjà accepté par les règles de la base). L'enregistrement passe par createServerFn, qui ajoute ensuite une ligne au Sheet via le connecteur Google Sheets (lié au projet), par un appel `values:append` sur Reponses!A:G avec USER_ENTERED.
- Nouvel ID de Sheet gardé dans une constante. Sheet créé une seule fois, avec POST /v4/spreadsheets.
- Olympiades : snapshot des résultats finaux dans une collection typée (src/lib/olympiades-results.ts), affichée dans l'Admin et sur Stats. Le score en direct n'est plus calculé.
- Le sitemap ajoute /formulaires/pull-promo.
- Test : validation du mot au dos (non vide, 24 caractères max).
