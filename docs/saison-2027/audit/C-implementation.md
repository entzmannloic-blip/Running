# Rapport C — Le plan écrit est-il fidèlement et complètement implémenté dans l'app ?

Audit en lecture seule (aucun fichier du dépôt modifié, ni git ni build lancés). Sources croisées : `plan/seances-S1-S8.md`, `plan/seances-S9-S18.md`, `plan/renfo.md`, `plan/PASSATION.md`, `semaines.md`, les 18 semaines via `dump_week.py 49 66`, `src/saison2027.py`, `src/gen.py`, `src/app.js`, `src/genfit.py`, `fit/`.

Légende : **V** = vérifié (lu dans le code, le dump ou décodé), **P** = probable (déduit, non confirmé sur l'appareil ou par l'athlète).

## Verdict global

La transposition est fidèle et complète pour les 18 semaines : toutes les séances écrites existent, au bon jour, avec le contenu du plan, les zones sont bien converties et les 31 fichiers .fit sont cohérents avec les fiches. Les écarts sont des défauts de détail (un contresens dans le Renfo A phase 3, des textes recopiés hors contexte, des chaussures hors convention) et surtout un décalage entre le plan écrit et la réalité sur les courses : LUT en 28 km au lieu de 25, date « non officielle », SaintéLyon sans statut d'objectif A, Pilatrail absent.

---

## Thème 1 — Complétude S1-S18 (séances, jours, contenu)

Méthode : pour chaque semaine, tableau « Jour / Séance » du plan comparé aux entrées de `dump_week.py` (date, titre, durée, répétitions, récupérations, consignes, jeux, nutrition). Les 18 semaines ont été lues.

| Où | Constat | Gravité | Correction |
|---|---|---|---|
| Ensemble S2 → S18 (≈ 100 séances) | **V** Toutes les séances écrites existent, aux bons jours et dates (lundi footing + Renfo B, mardi clé, mercredi Renfo A, jeudi vallonné + jeu, vendredi bonus, week-end sortie longue). Aucune séance en trop, aucune déplacée hors des variantes du plan (S3 fartlek lundi, S8 Renfo A mardi, S14 sortie longue jeudi, S14 Renfo A le soir, S15-S17 Renfo A mardi, S17 reco samedi). Répétitions, récupérations, jeux (relâché, silencieux, fréquence, regard loin, mix, escaliers, escalier-relance, marche active, marche ou course) et nutrition des sorties longues sont conformes. | OK | — |
| S1, vendredi 4/12 (plan : « Footing test 30' en Z1 sur le plat ») | **V** Absent de l'app. Le samedi 5/12 contient à la place « Sortie libre au ressenti » (log réel `src/logs/S49-2.json`), alors que le plan prévoyait repos/marche/vélo le samedi. La semaine S1 vécue diffère donc du plan. | à corriger (mineur) | Supprimer ou marquer « remplacé » le footing test du vendredi dans `SEMAINES27[49]` pour que la semaine ne paraisse pas lacunaire ; ne pas toucher au log réel. |
| S1, fiche `49-2` « Sortie libre au ressenti » (`src/logs/S49-2.json:6`) | **V** Le sous-titre « 10 km sans regarder la montre, finish appuyé » et les segments (6 km à 5:26/FC 158, 3 km à 5:02/FC 170, km 10 à 4:22/FC 180) contredisent les métriques prévues de la fiche (~4 km, 30', FC < 134, RPE 2-3) et la consigne « 100 % facile ». Réel : 10,01 km à 5:12/km, FC moy 163 / max 188, soit une séance de Z3-Z5 en semaine de récupération. Ce n'est pas une erreur d'implémentation mais un écart de l'athlète que la fiche mêle au prescrit. | à corriger | Faire figurer clairement « prescrit » et « réalisé » (le réalisé est déjà là), et signaler aux agents coachs que S1 n'a pas été une semaine de récupération. |
| Sorties longues « Sam 19 ou Dim 20 », « Sam 26 ou Dim 27 », S9-S13 « Sam ou Dim » | **V** L'app fixe un seul jour (le dimanche, sauf S2 samedi et S17 samedi). La flexibilité du plan n'est exprimée que dans quelques titres (« dimanche, ou samedi », « samedi ou dimanche »). | mineur | Ajouter « (ou samedi) » dans les titres des sorties longues concernées, ou accepter le déplacement par l'overrides existant. |
| S1 début de semaine | **V** Lundi 30/11 à mercredi 2/12 (repos, marche, vélo) non représentés. | mineur | Aucune : choix assumé (pas de séance de course). |
| Plan S1 « À faire tout de suite : mettre à jour les zones Strava avec le 10 km en 46:14 » et « Ce que tu me remontes chaque dimanche » | **V** Absents des fiches (consignes hors séance). | mineur | À ajouter en note de la semaine S1 ou à rappeler par le coach. |
| Durées affichées des séances clés | **V** Calculées à partir des segments, donc plus courtes que les durées du plan : côtes longues 1h09 (plan ~1h15), urban trail 1h03 (~1h10), seuil 58' (~1h05), VMA 48' (~55'), pyramide 54' (~1h), côtes 8×45 1h (~1h10), test 30' 1h02 (~1h05), tests montée 52' (~1h). | mineur | Documenter que la durée est celle de la structure (les 5-10' de trajet jusqu'au pied de la côte ne sont pas comptées) ; pas de correction nécessaire. |
| S15 sortie longue, titre « 2h15 » / durée affichée « ~2h16 » ; S14 sortie longue 17 km | **V** `~2h16` vient de la somme des segments du .fit. S14 : 17 km en 2h15 pour 700 m D+ donne 7:56/km, contre 7:18 pour S7 (18,5 km, 600 m) et 7:19 pour S10 (20,5 km, 700 m) : S14 est sous-évaluée de 1 à 3 km. | mineur | Passer S14 à ~18,5 km (le km annoncé de la semaine passerait de 46 à ~47-48). |

## Thème 2 — Conversion des zones

Référence : en-tête de `src/saison2027.py` (lignes 4-6), `ZONES_FC` du build.

| Où | Constat | Gravité | Correction |
|---|---|---|---|
| Footings, EF, sorties longues (≈ 70 séances) | **V** FC `134-150`, allure `5:50-6:25/km` partout ; récups `< 134` et `6:45/km ou plus lent`. Les FC du plan (Z2 120-148, ≤ 148 en montée) sont bien converties en ≤ 150. Le texte « plus vite que 5:50/km sur le plat c'est trop rapide, 5:10-5:20 est ton allure marathon » remplace les 6:00 du plan. | OK | — |
| Fartlek S3 (`51-1`) et S12 (`60-3`) | **V** S3 : Z3, ~5:05/km, FC 154-167 (plan ~5:00) ; .fit cible 5:00-5:09. S12 : « Z3 → bas de Z4 », FC 154-170. Conforme aux zones de l'app. | OK | — |
| Pyramide S7, seuil S14, côtes longues S15, urban trail S16 | **V** Pyramide 4:40 puis 4:55 (Z4 167-177) ; seuil ~4:55, FC « bas de Z4 (167-172) » ; côtes longues « haut de Z4 (≤ 177) » ; urban trail Z4. Conforme. | OK | — |
| VMA S10 (`58-3`) | **V** ~4:15-4:20/km, Z5 ≥ 177 ; repli « 4:25-4:30 » conservé. Le .fit cible 4:10-4:24. | OK | — |
| Test 30' S8 (`56-5`) | **V** « ~4:45/km puis plus vite », FC « seuil ». Le .fit n'a pas de cible d'allure sur le corps du test. Les zones restent provisoires : aucun mécanisme dans l'app pour les recaler après le 21/01 (`ZONES_FC` statique). | à corriger (suspens) | Prévoir une petite PR de données après le test pour mettre à jour `ZONES_FC` et les FC/allures de S9 à S18 (déjà annoncé dans le plan : « j'ajuste les allures de S9 à S18 »). |
| S6 sortie longue (`54-7`), critère de réussite | **V** « quasiment rien au-dessus de 160 » (plan : 155). La conversion dépasse le haut de la Z2 de l'app (154). | mineur | Remplacer par « au-dessus de 154 ». |
| S18 déblocage (`66-5`) | **V** Affiché en Z2 (5:50-6:25, FC 134-150) ; 3,5 km en 20' donne 5:43/km, plus vite que 5:50. Le plan dit « Z1-Z2 ». | mineur | Passer en Z1-Z2 (FC < 150) et ~3 km. |
| Allure affichée sur les sorties longues | **V** « 5:50-6:25/km » alors que distance et durée impliquent ~7:00-7:20/km (marche active, D+). | mineur | Préciser « allure en Z2 sur le plat » ou afficher l'allure moyenne attendue. |

## Thème 3 — Cohérence interne des fiches et kilométrage annoncé

Colonne « Km annoncé » (META27) contre « Km fiches (hors opt) » de `semaines.md`.

| Où | Constat | Gravité | Correction |
|---|---|---|---|
| S1-S17 | **V** L'écart annoncé/fiches est de 0 à 1 km (arrondis : S1 11/10, S2 33/32, S4 29/28, S7 48/49, S8 37/36, S11 54/53, S12 39/38, S13 52/51, S16 25/24, S17 40/39). Aucun écart de fond. | OK | — |
| S18 : 25 annoncés contre 50 sur les fiches | **V** Explication : le plan écrit « ~25 km + LUT 28 km » ; le 25 de l'app (`META27[66]`, `saison2027.py:760`) exclut la course, alors que les fiches additionnent 8 + 8 + 6 + 28 = 50 (53 avec le déblocage). Les jauges de volume de l'app affichent donc 25 km pour une semaine réelle de ~50-53 km. Avec le LUT à 25 km : ~47 km. | à corriger | Mettre `km` = 50 (ou 47 avec le LUT 25 km), ou libeller « 25 km hors course ». |
| D+ de l'objectif de semaine contre D+ des fiches | **V** `semaines.md` ne totalise que les séances avec métrique D+ (sorties longues, reco, LUT). D+ du texte (ex. S5 ~550, S11 ~1 100, S15 ~1 150, S17 ~1 000) = sortie longue + jeudi vallonné + côtes. Cohérent mais le D+ des séances non sortie longue n'est pas affiché. | mineur | Ajouter `dplus` aux jeudis vallonnés et aux côtes (100-250 m) si on veut un total vérifiable. |
| S2 (`50-3` lignes droites) et S4 (`52-3` côtes 6×20 s) | **V** Bénéfices recopiés d'un modèle de séance clé : « La séance clé de la semaine : la seule vraiment dure, elle fait progresser le moteur et la force spécifique ». Faux et contradictoire avec la règle du bloc 0 (« aucune séance dure »). Idem sur `63-3` (là, correct). | à corriger | Réécrire les bénéfices de `50-3` et `52-3` (réveil de la foulée / premier contact côte, sans fatigue). |
| 17 fiches | **V** Phrase ajoutée « Une séance ratée ne se rattrape pas. » en fin de vigilance, absente du plan et en contradiction avec les repliements (« 6 × 30", 40' en Z2... »). | mineur | Supprimer la phrase générique. |
| S7 footing lundi (`55-1`) | **V** Sous-titre et objectif « Nouveaux exercices au renfo : équilibre sur coussin, abduction avec élastique » : texte du Renfo B recopié sur la ligne du footing. Même mécanisme sur d'autres lundis (S9 « 2e mesure... » est correct car c'est la boucle). | mineur | Mettre un « pourquoi » propre au footing. |
| S8 footing mardi (`56-3`) | **V** Objectif « On regroupe pour garder mercredi et vendredi libres autour du test » correct mais commun avec le Renfo A. | mineur | Aucune. |
| S15 et S16, Renfo A phase 3 (`saison2027.py:167`, notes lignes 604 et 638) | **V** Contradiction dans la même fiche : le circuit dit « sauts 2 × 5 » (note) mais la ligne « Sauts, frais » affiche en dur « Squat sauté 3 × 5 ... montée explosive 3 × 5 / jambe ». `renfo.md` : 3 × 5 sauf 1re séance 2 × 5. Il manque aussi une version « 2 × 5 » dans la structure. Les fiches S15 et S16 affichent donc deux consignes. | à corriger | Paramétrer le nombre de séries de sauts selon la séance (2 × 5 en S15 et S16, 3 × 5 en S17) dans le constructeur `renfoA`. |
| S6 Renfo A (`54-4`) | **V** La note « +2 répétitions par série » n'est pas appliquée aux répétitions affichées (12 / 8 / 10 / 15 restent identiques à S2). | mineur | Afficher 14 / 10 / 12 / 17 ou ôter la note. |
| S18 déblocage (`66-5`) | **V** Corps généré = « 5' en Z2 » avec échauffement 10' et retour 5' (`footing()` retire 15' systématiquement) : structure peu lisible pour 20'. Le plan : « 20' en Z1-Z2 + 3 lignes droites ». | à corriger | Utiliser une structure dédiée (20' faciles + 3 lignes droites). |
| S17 `65-3` « Footing EF + 6 × 20 s en côte » | **V** RPE affiché 3,5 alors que les côtes sont à RPE 7 (plan). | mineur | RPE « 3-4 (côtes 7) ». |
| S1 chiffres | **V** Annoncé 11 km, fiches 10 (+ séance réelle 10 km). | mineur | Aucune. |

## Thème 4 — Fichiers .fit

| Où | Constat | Gravité | Correction |
|---|---|---|---|
| `fit/` S49 à S66 | **V** 31 fichiers pour 31 liens `fit/...` dans l'app ; aucun lien cassé, aucun fichier orphelin. Les numéros `S<semaine>-<n°>` correspondent à `[semaine-n°]` des fiches (contrôle automatique : 31/31, 0 incohérence). Les fichiers couvrent la séance clé et la sortie longue de chaque semaine (S2 à S15), les clés seules en S16 (urban trail), S17 (reco), S18 (test montée) et S1 (aucune séance clé). | OK | — |
| Séances clés sans .fit | **V** Seule la course LUT (`66-6`, dimanche 4/04) n'a pas de .fit. Aucune séance clé ou sortie longue de S2 à S17 n'en manque. S1 n'a aucune séance clé. | mineur | Optionnel : un .fit de consigne par tiers pour le LUT. |
| Décodage de 11 .fit (lecteur FIT écrit dans le scratchpad, sans rien installer) : pyramide, test 30', VMA, seuil, côtes longues, urban trail, reco LUT, sortie longue S15, test montée n°1 et n°3, fartlek S3 | **V** Étapes conformes à la structure écrite : pyramide 15' + 5' + 1-2-3-4-3-2-1' avec récups 30 s / 1' / 1'30 / 2' (cibles 4:35-4:45 puis 4:50-5:00) + 10' ; VMA 2 × (8 × 30 s / 30 s) + 3' de trot ; seuil 3 × 8' avec 2' de trot (cible 4:50-5:00) ; côtes longues 6 × 2'30 avec 2'45 de récup ; urban trail 5 × (2' + 1') avec 4 récups de 2' ; reco 15' + 5' + 45' + 30' + 10' + 5' ; sortie longue S15 avec prises à 45' et 1h30 et 2 × 10' (5' de récup) ; fartlek 8 × 1'/1'. Durées totales égales à celles des fiches. | OK | — |
| Même décodage, points d'attention | **V** Cibles d'allure : fartlek S3 5:00-5:09/km (fiche ~5:05) ; seuil 4:50-5:00 (fiche ~4:55). Les blocs « côte », « test », « allure course » et « bloc course » n'ont pas de cible d'allure (voulu : on se règle au RPE/FC). Les prises de nutrition de la reco (45' et 1h20) ne sont pas des étapes du .fit. | mineur | Ajouter les alertes de prise dans le .fit de la reco LUT si l'athlète veut un rappel montre. |
| Import sur la montre Garmin | **non vérifié** : le format a été lu, l'import réel n'a pas pu être testé. | — | À tester sur la montre avec un fichier. |

## Thème 5 — Chaussures

Conventions de la mission : Clifton 10 pour les décrassages ≤ 10 km ; Gel Pulse 16 pour les footings faciles ; Cascadia 19 pour le trail ; Novablast 5 J pour l'entraînement route ; Novablast 5 V pour les courses ; Magic Speed 4 pour la qualité.

| Où | Constat | Gravité | Correction |
|---|---|---|---|
| Répartition sur les 79 séances avec chaussure | **V** Novablast 5 V : 50 ; Cascadia 19 : 13 ; Magic Speed 4 : 13 ; Gel Pulse 16 : 3 ; Clifton 10 : 0 ; Novablast 5 J : 0. | à corriger | Voir ci-dessous. |
| 48 séances d'entraînement sur Novablast 5 V (tous les footings EF, récups, fartleks) | **V** La paire « course » (neuve) sert d'entraînement quotidien : usure de la paire du LUT et de la SaintéLyon. Cause : `assign_shoes` (gen.py:446-459) a retiré la Clifton (délaminage constaté en juillet) et nomme `NOVA` la V par défaut, la J étant « en fin de zone » (709 km). La règle de la mission (« V = courses ») n'est pas appliquée. À noter : le 5/12 l'athlète a couru en Clifton 10 (log `S49-2`), donc la Clifton est toujours en service. | à corriger | Décider avec l'athlète du parc réel ; puis footings EF → Gel Pulse 16 (ou J), récups ≤ 10 km → Clifton 10, réserver la V à la reco LUT et au LUT. |
| Fartleks S3 (`51-1`) et S12 (`60-3`) sur Novablast 5 V | **V** Séances de qualité (RPE 6-6,5) : convention Magic Speed 4. | mineur | Magic Speed 4. |
| S15 sortie longue (`63-7`, 2h15, 750 m D+) sur Novablast 5 V | **V** Les autres sorties longues à D+ sont en Cascadia 19. À choisir : chaussure de trail ou chaussure de route pour répéter le LUT ; rien n'est justifié dans la fiche. | mineur | Cascadia 19 ou expliquer le choix (répétition du LUT). |
| Récups/décrassages ≤ 10 km (S1, S6, S7, S14 vendredi, S17 lundi et vendredi) | **V** 5 sur 6 en Novablast 5 V, 1 en Gel Pulse (S6) ; aucune en Clifton. | à corriger | Voir ci-dessus. |
| Reco LUT (`65-7`), LUT (`66-6`) en Novablast 5 V | **V** Conforme (V = courses ; reco = répétition du matériel du jour J). | OK | — |
| Côtes, pyramide, VMA, seuil, tests, urban trail, côtes longues | **V** Magic Speed 4. Conforme. | OK | — |

## Thème 6 — Les objectifs de la saison dans l'app

| Où | Constat | Gravité | Correction |
|---|---|---|---|
| `src/gen.py:2305` (`RACES`) | **V** `{"nom":"SaintéLyon 80 km","date":"2027-11-27"}` : date seule, sans distance, D+, rôle, dossier. Rien n'indique « Objectif A », « 10-11 h » ni « de nuit ». Dans l'écran Courses (`app.js:2531-2536`, `_acCourseSous`) elle s'affiche « Sam. 27 novembre » + compteur J-. Aucun dossier de course (`DOSSIERS` ne contient que nice, saintexpress, deraille, runinlyon). Statut de date : `gen.py:2839` « dates à confirmer ». | à corriger | Ajouter les champs distance (80 km), D+ (~2 400 m), rôle « Objectif A », objectif 10-11 h, et libeller « date non officielle » ; créer un dossier minimal. |
| LUT dans `RACES` (même ligne) | **V** `{"nom":"LUT — Lyon Urban Trail","date":"2027-04-04","semaine":66,"debut":49}` : date correcte, aucun format (25 km) ni D+. Aucun dossier. | à corriger | Ajouter 25 km / ~1 000-1 100 m / statut « course B » et un dossier. |
| LUT décrit en 28 km : liste exhaustive (grep `28 km`, `1 100 m`, `~3 h`, `3h30`) | **V** `saison2027.py:684` titre « LUT 28 km / ~1 100 m D+ » (affiché dans la liste des séances et le semaines.md) ; `:686` distance `28` et durée `210` (3h30) passées à `fiche()` ; `:688` « première estimation : 3 h à 3h30 » ; `:692-694` tiers « Km 0 → 8 / Km 8 → 20 / Km 20 → arrivée » (pour 25 km : 0-7 / 7-17 / 17-25) ; `:703` `dplus=1100`, type « Course B » ; `:704` « Ravito LUT (~3 h d'effort) » avec gels à 40', 1h20, 2h, 2h40 ; `:760-761` objectif S18 « ~25 km + LUT 28 km, D+ ~1 250 m » ; km annoncé S18 (`META27[66]`) 25. Aucune autre occurrence dans `app.js`, `datamap.py`, `genfit.py` (qui ne contient que les noms `urban-trail`, `reco-lut`). Les « 1 100 m » des semaines S9-S11 (`saison2027.py:741` etc.) sont le D+ hebdomadaire, sans rapport. | à corriger (avant S15, le 8 mars) | Passer le LUT à 25 km : titre, distance 25, durée ~2h45-3h (210 → ~170), objectif chrono 2h45-3h, tiers 0-7 / 7-17 / 17-25, gels 40', 1h20, 2h (le 2h40 devient la fin de course), D+ ~1 000-1 100 m, objectif S18 « ~25 km + LUT 25 km, D+ ~1 150 m », km S18 ~47. La reco S17 (17 km, 700 m) et le plan d'affûtage restent valables. |
| Fiche LUT, carte « Date à confirmer » (`saison2027.py:702`) et S18 note | **V** « Date du LUT non officielle » : la date du 4 avril est désormais confirmée (brief du 7/12). Le même texte rappelle l'hypothèse « Pilatrail sam. 29 mai ». | à corriger | Retirer la carte et la mention « date et inscription LUT confirmées » à vérifier en S17 si besoin. |
| Pilatrail du dimanche 23 mai 2027 | **V** Absent de `RACES`, de `DOSSIERS` et de tout calendrier de l'app. Seule mention : « bloc 3 (Trail & montagne → Pilat) » dans l'objectif S18 (`saison2027.py:761`). Le plan de saison suppose le sam. 29 mai (S26) ; l'app n'a rien à corriger côté date puisqu'elle n'en contient pas, mais elle ne montre ni compte à rebours ni course B entre le LUT et l'été. | à corriger | Ajouter `{"nom":"Pilatrail — Tour des Crêts","date":"2027-05-23", 42 km, ~2 400 m, course B}` quand les blocs 3+ seront chargés (ou dès maintenant pour l'affichage). Corriger le plan : bloc 3 = 7 semaines. |
| `PHASES27` (`saison2027.py:764-771`) | **V** Trois phases seulement : bloc0 (S1-S4), bloc1 (S5-S14), bloc2 (S15-S18). Les blocs 3 à 7 (LUT → SaintéLyon) n'existent pas dans l'app. Le « parcours de la saison » (frise) se termine au LUT, et le compteur « Préparation x % du plan » (app.js:887-888) est calculé de S49 à S66 uniquement. `_timelineHTML` (app.js:698) est du code mort (non appelé). | à corriger (non bloquant avant le 4/04) | Charger les blocs 3 à 7 avant le LUT, avec la SaintéLyon comme borne de la jauge de préparation. |
| `docs/` sur main | **V** `ls /home/user/Running/docs` : AUDIT-2026-10.md, ENRICHISSEMENT.md, LESSONS.md, REFONTE-DECISIONS.md, TECHNICAL.md, mesures, superpowers. Pas de `docs/saison-2027` : les sources du plan (plan-de-saison, séances, renfo, PASSATION) ne sont que sur la branche `docs/plan-saison-2027`. L'en-tête de `saison2027.py` et `gen.py:429` renvoient à un chemin absent de main. | à corriger | Fusionner les 5 fichiers de plan sur main (ou ajuster les références) pour que la source de vérité du plan soit versionnée avec le code. |
| `CHANGELOG` build 313 (`gen.py:2834-2839`) | **V** Annonce « LUT (4 avril) et SaintéLyon 80 km (27 novembre) dans À venir, dates à confirmer ». | mineur | Mettre à jour au prochain build. |

## Thème 7 — Ce que le PASSATION.md demandait

| Consigne | Statut | Preuve / correction |
|---|---|---|
| Charger toutes les séances S1 → LUT, fiche complète (objectif, structure, bénéfices, vigilance, coach, segments) | **Fait (V)** | 18 semaines, ~113 séances (`semaines.md`), segments présents sur les séances clés. |
| Fichier .fit téléchargeable pour les séances clés | **Fait (V)** | 31 fichiers, 31 liens, hors LUT (course). Import montre non vérifié. |
| Ne rien écrire dans le Google Agenda | **Non vérifiable ici** (P : rien dans le code de transposition ne l'appelle) | — |
| Remplacer les S49-S53 « Régénération » de gen.py ; préserver les logs ≤ S48 | **Fait (V)** | Aucune phase `regen` ; logs S48-4 présents ; S49-1 et S49-2 loggés. |
| Code multi-saison : `date_for`, `_curWeek`, `isoWeek(new Date())`, `genfit.py`, `PHASES`, `META`, `RACES`, `datamap.py` | **Fait (V)** | `lundi_sem` gère 2027 (`gen.py:16-18`) ; `semPlan` et `_curWeek` (`app.js:40,160-164`, plage 1-120) ; plus aucun `isoWeek(new Date())` ; `PHASES27` et `META27` importés ; `RACES` complété ; `datamap.py` inchangé car aucune nouvelle donnée. `RACE_DATES` non étendu : sans objet, la date du LUT vient de `jour=DIM`. |
| Numérotation continue (S49 = plan S1), affichage S1… S18 | **Fait (V)** | `semLib` (`app.js:42`) ; question d'affichage tranchée. |
| Zones de FC de l'app, conversion des FC et allures du plan | **Fait (V)** | Voir thème 2. |
| 4 séances de course + 1 bonus ; renfo 2×/semaine ; jours exacts du plan (jour fixable) | **Fait (V)** | Champ `jour` ; 10 bonus marqués optionnels ; Renfo A/B placés comme dans `renfo.md`. |
| Événements EVG (S14) et mariage (S16) | **Fait (V)** | Semaines S14 (vendredi → dimanche vides) et S16 (jeudi → dimanche vides). |
| Tests (montée 29/12, 23/02, 30/03 ; test 30' le 21/01 ; boucle 28/12, 25/01, 22/02, 29/03) | **Fait (V)** | Présents aux bonnes dates. |
| Point ouvert : Renfo A du mardi 16/03 (allégé ou Renfo B) | **En suspens (V)** | L'app a repris la version allégée du plan, sans trace d'une décision de l'athlète. À demander. |
| Point ouvert : dates officielles du LUT, du Pilatrail, de l'UBVT, de la SaintéLyon | **En suspens (V)** | LUT confirmé (4/04) mais l'app dit « non officielle » ; Pilatrail 23 mai absent ; UBVT absent ; SaintéLyon « à confirmer ». |
| Point ouvert : affichage des numéros de semaine 2027 | **Fait (V)** | S1… S18. |
| PR 1 code, PR 2 données, vérification complète, relecture indépendante | **Fait (V, par le build 313)** ; relecture non vérifiable | — |
| Après le test 30' du 21/01 : recalculer les zones et ajuster S9 à S18 | **À faire** (échéance 21-24/01) | Voir thème 2. |
| Matériel à prévoir (sac lesté et bande avant le 11/01 ; corde à sauter avant le 8/03) | **Fait (V)** | Notes dans les fiches S6 et S14. |

---

## Récapitulatif des corrections par gravité

**Bloquant** : aucun pour exécuter S2 à S14. Le seul point qui deviendra bloquant est l'absence des blocs 3 à 7 et des courses (Pilatrail, SaintéLyon complète) à partir de la fin du LUT (5 avril), donc à charger avant.

**À corriger**
1. LUT en 28 km : `saison2027.py:684, 686, 688, 692-694, 703-704, 760` et km S18 (25 → ~47-50). Passer à 25 km, ~2h45-3h, ~1 000-1 100 m, tiers 0-7 / 7-17 / 17-25, gels 40', 1h20, 2h. Avant S15 (V).
2. Renfo A phase 3 : `saison2027.py:167` affiche 3 × 5 sauts alors que les notes de S15 et S16 disent 2 × 5. Paramétrer les séries (V).
3. SaintéLyon 80 km : `RACES` (`gen.py:2305`) sans statut « Objectif A », sans distance, D+, 10-11 h, nuit ; aucun dossier. LUT : sans format ni dossier (V).
4. Retirer « Date du LUT non officielle » (`saison2027.py:702`) ; mettre à jour le CHANGELOG (V).
5. Pilatrail du 23 mai 2027 absent de l'app ; blocs 3 à 7 absents ; sources du plan absentes de main (V).
6. Chaussures : 48 séances d'entraînement en Novablast 5 V (paire course), Clifton et J jamais prescrites ; arbitrage avec l'athlète sur le parc réel, puis Gel Pulse / Clifton / J pour les footings et récups (V ; état du parc : P).
7. Bénéfices erronés « séance clé la seule vraiment dure » sur les fiches `50-3` (S2) et `52-3` (S4) (V).
8. S1 : footing test du vendredi absent ; sous-titre de `49-2` contradictoire avec le prescrit ; l'athlète a couru 10 km avec accélération en semaine de récupération (V).
9. S18 déblocage : structure « 5' en Z2 » incohérente avec « 20' Z1-Z2 + 3 lignes droites » (V).
10. Zones : prévoir la PR de recalage après le test 30' du 21/01 (planifié, V).

**Mineur**
- S14 sortie longue 17 km (7:56/km) à relever vers ~18,5 km.
- S6 « au-dessus de 160 » → 154.
- Phrase « Une séance ratée ne se rattrape pas » sur 17 fiches.
- Sous-titre du footing S7 (`55-1`) emprunté au Renfo B.
- Note « +2 répétitions » du Renfo A S6 non appliquée.
- RPE 3,5 sur `65-3` alors que les côtes sont à RPE 7.
- Fartleks sur V ; sortie longue S15 sur V.
- Allure « 5:50-6:25 » affichée sur les sorties longues (moyenne réelle ~7:00-7:20).
- Durées des séances clés plus courtes que celles du plan (somme des segments).
- .fit LUT absent (optionnel) ; prises de nutrition de la reco absentes du .fit.
- Consignes S1 hors séance (zones Strava avec le 10 km 46:14, bilan du dimanche) non reprises.
- Renfo A du 16/03 : décision de l'athlète à obtenir.
