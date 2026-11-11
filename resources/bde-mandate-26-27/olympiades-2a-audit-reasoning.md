# AUDIT INTERNE & RAISONNEMENT TECHNIQUE — OLYMPIADES 2A

## 1. Ce qui a été corrigé par rapport à l'ancienne version (Audit)
1. **Suppression des hallucinations :**
   - Suppression du 6e sport inventé (*Ping-Pong Coupe Davis*).
   - Suppression du système de vente de jetons *« Talón de Bronce / Plata / Oro »* et du chiffre d'affaires fictif de 1 152,50 € extrapolé depuis SEVEN.
   - Remplacement par la réalité : **5 sports officiels** (Football 5v5 10 min, Volleyball 4v4 21 pts sec, Basketball 4v4 10 min, Relais 4x100m sur piste de 400m, Tir à la corde), **arrivée à 13h30 avec pancartes**, **minimum 2 filles par équipe**, barème **2 pts victoire / 1 pt égalité / 0 pt défaite**, et **achat de nourriture pour la fin de journée**.
2. **Refonte complète de l'Excel (`olympiades-2a-organisation.xlsx`) sur le modèle de `lista-la-nuit-28-02.xlsx` et `lista-la-nuit-2.xlsx` :**
   - Aucun score pré-rempli ni pavé de texte inutile.
   - **6 feuilles connectées avec 675 formules** (`SUM`, `SUMIF`, `SUMIFS`, `COUNTIF`, `COUNTIFS`, `IF`, `ISNUMBER`, `RANK`, `MIN`, `MAX`) :
     - `Resultados` : Tableau de bord en direct alimenté par `Calculos`, `Partidos_y_Puntos`, `Benevoles_Staff` et `Presupuesto`.
     - `Partidos_y_Puntos` : Les 10 matchs de Football, 10 de Volleyball, 10 de Basketball, 10 duels de Tir à la corde et les 5 couloirs du Relais 4x100m. Tant que les cellules jaunes (`Score A`, `Score B`) sont vides, la colonne `Joué (1/0)` vaut `0` (`=IF(AND(ISNUMBER(E6),ISNUMBER(F6)),1,0)`) pour éviter de compter des égalités fictives `0-0`. Dès qu'un score est tapé, le classement de poule (`MJ`, `G`, `N`, `P`, `Pour`, `Contre`, `Diff`, `POINTS = G*2 + N*1`, `RANG`) se calcule tout seul.
     - `Control_Asistencia` : Les 160 élèves officiels de 2A (`MP`, `PSI`, `ECG2`, `BL2`, `STS2`) extraits de `bde-26-27.xlsx` avec leur vrai statut adhérent (`1/0`) et genre (`F/M`), et une colonne `Asistencia 13h30 (1/0)` vierge prête pour le pointage.
     - `Benevoles_Staff` : Tableau des bénévoles/arbitres avec calcul automatique (`COUNTIF` / `COUNTIFS`) des inscrits, présents et manquants par poste.
     - `Presupuesto` : Calqué sur `lista-la-nuit-2.xlsx` (`Quantité`, `Prix Unitaire Estimé`, `Total Estimé = C*D`, `Total Réel`, `Estado de pago 1/0`) avec calcul automatique de `TOTAL GASTOS`, `PAGADO (SUMIF=1)`, `PENDIENTE POR PAGAR (SUMIF=0)` et coût par élève.
     - `Calculos` : Feuille moteur qui croise présence par classe/genre/adhérent et points sportifs.

## 2. Preuve mathématique de l'ordonnancement des 30 matchs (14h00 – 16h10)
- Pour $n = 5$ classes (`MP`, `PSI`, `ECG2`, `BL2`, `STS2`), un tournoi toutes-rondes compte $\binom{5}{2} = 10$ matchs par sport.
- Sur 3 terrains simultanés (Foot 5v5, Volley 4v4, Basket 4v4), en appliquant une permutation circulaire d'indice $+0$ (Foot), $+3 \pmod{10}$ (Volley) et $+6 \pmod{10}$ (Basket) sur la liste ordonnée des 10 paires :
  1. **Aucune affiche identique** n'a lieu simultanément sur deux terrains au même créneau.
  2. Le nombre maximal de joueurs mobilisés simultanément pour une même classe est de $5 + 4 + 4 = 13$ élèves (alors que la plus petite classe, `STS2`, compte $27$ élèves dont $10$ filles, et `BL2` compte $29$ élèves dont $20$ filles).
  3. Avec 10 minutes par match + 3 minutes de rotation = **13 minutes par créneau**, les 10 créneaux durent exactement $10 \times 13 = 130\text{ minutes}$ (**14h00 – 16h10**), laissant **16h15 – 17h00** pour que toute la promo assiste ensemble au **Relais 4x100m** (sur la piste de 400m) et au **Tir à la corde**, puis **17h00 – 17h30** pour le podium et le goûter de fin de journée.

## 3. Architecture Auto-Validation des 349 Élèves & Statut Adhérent
1. **Base de données Supabase (`docs/sql/student-roster.sql` & migration `20261111120000_student_roster_and_public_forms.sql`) :**
   - Création du schéma privé `private` (`revoke all on schema private from public, anon, authenticated;`) et de la table `private.student_roster` contenant les **349 élèves** des 10 classes (`MPSI`, `PCSI`, `MP`, `PSI`, `ECG1`, `ECG2`, `BL1`, `BL2`, `STS1`, `STS2`) avec leur statut `adhesion_status` (`true` pour les 167 adhérents).
   - Trigger `BEFORE INSERT OR UPDATE ON public.profiles` (`public.sync_profile_with_student_roster()`) + RPC `public.claim_student_roster_status` qui compare les noms normalisés (sans accents, tirets ni espaces, dans les deux ordres Prénom/Nom et Nom/Prénom) et passe automatiquement `status = 'approved'`, `adhesion_status = matched.adhesion_status` et `class_track = matched.class_track`.
2. **Vérificateur client par empreinte hachée (`src/lib/student-roster.ts`) :**
   - Aucun nom d'élève n'est stocké en clair dans le code frontend : seules les empreintes hachées salées (`ROSTER_HASH_MAP`) sont embarquées.
   - Dès qu'un élève se connecte ou remplit `/bienvenue` avec son prénom et son nom, son compte est immédiatement reconnu, validé (`status = "approved"`) et son badge **Adhérent** (`adhesion_status`) est activé.
3. **Formulaires sans connexion & Export CSV (`/formulaires/benevoles`, `/formulaires/capitaines`) :**
   - Routes directes `/formulaires` et `/formulaires/$slug` exclues d'`OnboardingGate`.
   - Politique RLS `Public and users can submit forms` autorisant `anon` et `authenticated` à insérer dans `public.form_submissions` (`user_id` nullable), tandis que les votes (`poll_responses`) restent strictement réservés aux comptes connectés et validés.
   - Boutons **Télécharger CSV Bénévoles** et **Télécharger CSV Capitaines** ajoutés directement dans `/admin`.
