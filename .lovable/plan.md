# Invités externes depuis l'onglet « Externes »

## Ce qui change pour toi
- Les 12 personnes de l'onglet « Externes » (Thomas Pedro, David Callendrier, Romane Tessier, Tim, Ruben, Salomé Perro, Lara Benferhat, Lucas Milliére, Pierrick Maisonnnet, Anis Lassouane, Milo Menichi, Louis Corby) sont chargées dans la liste des élèves, comme les autres.
- Elles sont toujours **non-adhérentes** (23 €), **sans classe** (affichées « Externe »), approuvées tout de suite à l'inscription.
- À l'inscription, le menu « Classe » propose une dernière option **« Externe (pas à Stanislas) »**, pour qu'elles puissent s'inscrire puis payer directement.
- Ceux qui ont déjà essayé de s'inscrire sont rattachés automatiquement à leur ligne (même tolérance aux fautes / inversion nom-prénom).
- Âge : vide aujourd'hui sur l'onglet → traités comme majeurs (aucune alerte jaune). Si tu remplis l'âge plus tard, il sera repris et un mineur sera signalé en jaune comme partout.

## Modifier le Sheet sans rien casser
- La synchronisation automatique et le bouton Admin lisent aussi « Externes ».
- Ajouter une ligne → nouvelle personne. Corriger un nom / âge / genre → mis à jour.
- Supprimer une ligne → la personne n'est **pas** effacée (ses billets et son compte restent) ; elle n'est juste plus mise à jour.
- Un externe ne peut jamais devenir adhérent via cet onglet (il n'y a pas de colonne « Adhère ? »). Les 14 adhérents protégés et les membres BDE restent intacts.
- Les colonnes « After Class » et « Notes » sont ignorées.
- Lignes sans nom de famille (Tim, Ruben) : acceptées avec le prénom seul ; le rapprochement se fait sur le prénom + la classe « Externe ». Si deux « Tim » s'inscrivent, le second reste non rattaché mais peut quand même payer au tarif non-adhérent.

## Détails techniques
- `src/lib/roster-sheet.ts` : `parseExternesTab` (colonnes B..F = Num, Nom, Prénom, Âge, Genre ; `adherent: false` ; `class: "EXT"` ; nom vide autorisé). Lecture `Externes!B2:F300` ajoutée au même `batchGet` dans `roster-sheet.server.ts` et `roster-sheet.functions.ts` (une seule requête).
- `CLASS_OPTIONS` : ajout `{ value: "EXT", label: "Externe (pas à Stanislas)" }` ; libellé « Externe » dans les badges/exports Admin et Entrées. `/bienvenue` reçoit la même option.
- SQL (`docs/sql/roster-sync.sql`, `roster-match.sql`) : sync en upsert sans suppression ; pour `class_track = 'EXT'`, adhésion forcée à false ; `best_roster_match` accepte un nom vide en comparant le prénom. Le genre « M » par défaut n'est plus imposé quand la case est vide (genre inconnu).
- Après déploiement SQL : lancer une sync, puis relier les profils existants non rattachés via `best_roster_match`, et vérifier en base : 12 lignes EXT, adhésion false, comptes liés, aucun adhérent existant modifié.
- Tests : `parseExternesTab` (ligne sans nom, total ignoré, jamais adhérent) et extension de `roster-sync.test.sql` (un externe reste non-adhérent ; ligne retirée du Sheet non supprimée).
