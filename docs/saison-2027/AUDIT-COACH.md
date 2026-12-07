# Audit coach — Saison 2026-2027, phase 1

*Réalisé le 7 décembre 2026 (semaine S2 du plan), en lecture seule : aucune séance n'a été modifiée.*

**La question posée.** Les séances générées dans l'app forment-elles un programme cohérent, qui mène au LUT (4 avril 2027), puis au Pilatrail (23 mai 2027), et surtout à l'objectif final, la SaintéLyon 80 km (fin novembre 2027) ? Chaque séance a-t-elle sa place dans ce programme ?

**La méthode.** Quatre audits indépendants, à partir de la même fiche de mission (profil de l'athlète, dates vérifiées, grille en 6 critères) et du même tableau chiffré des 18 semaines extrait de l'app :

| Audit | Périmètre | Rapport détaillé |
|---|---|---|
| A — Périodisation | L'architecture des 52 semaines, la charge, l'intensité, les fils rouges, le bloc 3 | [audit/A-periodisation.md](audit/A-periodisation.md) |
| B1 — Séances S1 à S9 | 54 séances, une par une (30 nov. → 31 janv.) | [audit/B1-seances-S1-S9.md](audit/B1-seances-S1-S9.md) |
| B2 — Séances S10 à S18 | 59 séances, une par une (1er févr. → LUT) | [audit/B2-seances-S10-S18.md](audit/B2-seances-S10-S18.md) |
| C — Mise en œuvre | Le plan écrit comparé à ce que l'app affiche | [audit/C-implementation.md](audit/C-implementation.md) |

Le tableau des semaines utilisé par les quatre audits : [audit/tableau-semaines.md](audit/tableau-semaines.md).

**La grille appliquée à chaque séance.** Raison d'être · Dosage · Placement · Progression · Spécificité · Clarté. Verdict : OK, À ajuster ou À revoir.

---

## 1. Les réponses directes

### L'objectif SaintéLyon est-il écrit quelque part ?
**Oui, clairement, mais pas partout.**
- **Dans le plan de saison** (`docs/saison-2027/plan-de-saison.md`) : « Objectif A : finir la SaintéLyon 80 km (fin novembre 2027) correctement, entre 10 h et 11 h ». Le plan déroule 52 semaines en 8 blocs, avec des anti-objectifs et trois fils rouges (renfo, descente, nutrition). **Ce document n'existe que sur la branche `docs/plan-saison-2027`, pas sur `main`.**
- **Dans les séances** : chaque fiche a une phrase « pourquoi » reliée à la SaintéLyon. C'est le point fort du plan.
- **Dans l'app** : la SaintéLyon figure dans la liste des courses (`RACES`) avec sa date seulement (27/11/2027, non officielle). Elle n'a ni statut d'objectif A, ni distance, ni D+, ni temps visé, ni dossier de course. Les phases affichées s'arrêtent au bloc 2 (LUT).

### Les dates et formats vérifiés (7 décembre 2026)

| Course | Date | Format | Dans le plan | Dans l'app |
|---|---|---|---|---|
| **LUT — Lyon Urban Trail** | dim. 4 avril 2027, confirmé | **25 km**, D+ 2027 non publié (~1 000-1 100 m ; 2025 : 25 km / 1 112 m), départ probable 9 h | Écrit pour **28 km / 1 100 m** | Fiche de course en 28 km |
| **Pilatrail — Tour des Crêts** | **dim. 23 mai 2027**, à Véranne (Loire), départ 8 h | 42 km / ~2 400 m D+ | Supposé le **sam. 29 mai** | **Absent** |
| UBVT | ~25 sept. 2027, non officiel | 46 km / ~2 100 m D+ | Oui (bloc 5) | Absent (pas de séances) |
| **SaintéLyon** | ~27 nov. 2027, non officiel | 80 km / ~2 400 m D+, de nuit | Objectif A | Date seule |

Conséquence directe : le **bloc 3 (LUT → Pilatrail) passe de 8 à 7 semaines**, du lundi 5 avril au dimanche 23 mai, récupération du LUT et affûtage compris. Le bloc 4 démarre le 24 mai.

### Ce qui existe dans l'app aujourd'hui
Les semaines **S1 à S18** (30 novembre 2026 → LUT), soit 113 séances, renfos compris. **Rien après le LUT** : le printemps vers le Pilatrail, l'été, l'UBVT et l'automne ne sont décrits que dans le plan de saison, sans séances.

---

## 2. Le verdict du coach

**L'hiver est bien construit.** Les deux audits de séances et l'audit de périodisation convergent :
- La reprise après Nice et la SaintExpress est prudente, et c'est juste.
- Les cycles « 3 semaines de charge + 1 allégée » sont respectés.
- Il y a une seule vraie séance dure par semaine, plus la sortie longue.
- Le renfo est exemplaire : 2 séances par semaine, placées avec soin et en progression.
- Le fil des côtes (8 × 30" → 10 × 30" → 8 × 45" → 6 × 2'30) mène logiquement aux montées du LUT.
- Le seuil (S14), puis l'effort course (S15), puis l'allure course à la reco (S17) forment une vraie progression.
- L'EVG et le mariage sont aménagés de façon réaliste.
- La transposition dans l'app est fidèle : toutes les séances du plan existent, aux bons jours, et les 31 fichiers .fit correspondent aux fiches.

**Chaque séance a une raison d'être.** Il n'y a pas de « séance pour une séance » : sur 113 séances, **85 sont OK, 24 à ajuster et 4 à revoir**. Les défauts sont des réglages, pas des contresens.

**Quatre faiblesses de fond, qui touchent le printemps et la SaintéLyon plus que l'hiver :**
1. **La charge plafonne dès la mi-février.** De S10 à S18 : ~50 km, sortie longue de 2h30 au plus, 1 000-1 200 m de D+ par semaine. C'est moins que l'hiver 2026 (~60-65 km/semaine en moyenne sur les mêmes mois).
2. **Le Pilatrail est mal préparé.** Aucune sortie de plus de 2h30 avant le LUT, puis 7 semaines pour arriver à une course estimée à 6h15-7h, plus longue que tout ce que l'athlète a couru. Les cibles du plan pour ce bloc (65 → 80 km par semaine) feraient presque doubler la charge d'un coup : c'est le principal risque de blessure de la saison.
3. **La nutrition ne traite pas la leçon de la SaintExpress.** L'estomac a lâché de nuit, après des prises à FC 160-164. Le plan monte lentement en glucides (~30 g/h jusqu'en avril), et les quantités disparaissent même des fiches de S11 à S14.
4. **L'allure de la SaintéLyon n'a pas de chiffre.** Elle est définie « à la sensation ». Or la SaintExpress a été courue à FC 158 de moyenne, intenable sur 10-11 h. Les zones ne seront pas non plus recalées dans l'app après le test 30' de janvier : rien n'est prévu pour le faire.

---

## 3. Les constats et les corrections, par thème

### 3.1 Le programme d'ensemble
| Constat | Correction | Semaine | Priorité |
|---|---|---|---|
| Sortie longue bloquée à 2h30 depuis le 7 février, et aucune de 2h30 entre le 28/02 et le LUT | Porter la sortie longue de S13 (28/02) à **2h45-3h**, ~1 000 m D+ : c'est le pont vers la durée du Pilatrail | S13 | P2 |
| S17 allégée à 39 km alors que le LUT est une course B | Semaine complète à ~45 km, reco inchangée : la reprise après le LUT partira de plus haut | S17 | P2 |
| La charge ne se suit qu'en km ; les D+ hebdomadaires annoncés (550 à 950 m) ne figurent pas dans les fiches | Donner un D+ cible aux footings vallonnés et aux côtes ; faire les bilans de bloc en heures et en mètres de D+ | Toutes | P2 |
| Avec les bonus, S6-S7 dépassent de 45 à 50 % la moyenne des 4 semaines précédentes | Pas de bonus en S6-S7 | S6-S7 | P3 |

### 3.2 Le bloc 3 : du LUT au Pilatrail en 7 semaines
**C'est la correction la plus importante de la saison.** Les cibles du plan de saison (8 semaines, 65 → 80 km, 1 500 → 2 200 m de D+) ne tiennent plus en 7 semaines, et 80 km serait proche du record hebdomadaire de l'athlète, à 2-3 semaines d'une course B. L'esquisse de l'audit A garde la spécificité (D+ et durée multipliés par ~1,8) mais plafonne le volume :

| Semaine | Dates | But | Volume | D+ | Sortie longue | Séance clé |
|---|---|---|---|---|---|---|
| S19 | 5 → 11 avr. | Récupérer du LUT, bilan du bloc 2 | ~30 km | 300-500 m | 1h30 Z2 vallonnée | Aucune |
| S20 | 12 → 18 avr. | Reprise trail : D+, marche active | ~46 km | ~1 350 m | 2h45-3h, 50 g/h | Côtes longues mixtes 5 × 4' + **test montée n°3** (mar. 13) |
| S21 | 19 → 25 avr. | Charge 1 : la descente | ~51 km | ~1 650 m | 3h15, ~1 300 m, 60 g/h | Séance de descente 6 × 3' |
| S22 | 26 avr. → 2 mai | Charge 2 : reco du Pilatrail | ~57 km | ~2 000 m | **4 h sur le tracé** (sam. 1er mai, férié), menu de course | Seuil en côte 3 × 10' |
| S23 | 3 → 9 mai (Ascension) | Pic : enchaîner fatigué | ~59 km | ~2 100 m | **Week-end choc** : 3 h puis 1h45-2h le lendemain | Le week-end choc |
| S24 | 10 → 16 mai | Affûtage −30 % | ~41 km | ~1 100 m | 2 h, dernier test du menu | 5 × 3' en côte à effort de course |
| S25 | 17 → 23 mai | Semaine de course | ~19 km + course | ~2 700 m | **Pilatrail, dim. 23 mai** (6h15-7h estimées) | 4 × 2' en Z3 mardi |

Le renfo passe à l'excentrique spécifique de la descente dès S22, sans attendre juin. Garde-fou : douleur au-dessus de 3/10 ou jambes lourdes le lundi de S21 → refaire S20, supprimer S23, et S22 devient le pic.

### 3.3 La nutrition : traiter la leçon de la SaintExpress
| Constat | Correction | Quand |
|---|---|---|
| Pas de bilan écrit de ce qui a lâché à la SaintExpress | Bilan maintenant : quoi, combien, à quelle FC, à quelle heure | S2-S3 |
| S6-S9 : 2 prises sans quantité (~20 g/h) | 25-30 g par prise, noté dans un carnet | S6-S9 |
| Quantités présentes en S10 (~30 g/h), absentes de S11 à S14 | Montée chiffrée sur la saison (repère ci-dessous) et suivi de la tolérance à chaque sortie longue | Avant le 8 février |
| Prises à haute FC | Règle : prendre ses prises dans les passages calmes (marche, plat, FC sous ~150) | Dès S5 |
| Pas de répétition de nuit avant l'automne | Une sortie longue de nuit par mois avec le vrai menu, dès juillet ; une sortie du soir à la frontale dès S9-S10 | Été |

Montée des glucides proposée : ~30 g/h (S6-S9) → 40 g/h (S10-S12) → 45-50 g/h (S13 au LUT) → 60 g/h (bloc 3) → 70-80 g/h (été) → menu figé et validé à l'UBVT.

### 3.4 Les zones et l'allure de la SaintéLyon
| Constat | Correction | Quand |
|---|---|---|
| Le test 30' (jeu. 21/01) doit « fixer tes vraies zones », mais rien ne met à jour les zones de l'app ni les FC et allures figées de S9 à S18 | Une PR de données juste après le test : nouvelles zones, FC et allures de S9-S18, allure de seuil de S14 | Entre le 21 et le 25/01 |
| L'allure ultra est définie « à la sensation » ; SaintExpress courue à FC 158 de moyenne | Au même bilan : un **plafond de FC** sur le plat (~150) et en montée (~158-160), appliqué aux sorties de plus de 3 h, au Pilatrail, à la grosse journée, à l'UBVT et à la reco de nuit | 24/01 |
| Le départ du test 30' « ~4:45/km puis plus vite » est trop proche de la limite ; pas de section « À noter » ni de contre-test | Départ au RPE, ceinture cardio obligatoire, section « À noter », contre-test prévu | Avant le 21/01 |

### 3.5 Les tests et repères de progression
| Séance | Verdict | Correction |
|---|---|---|
| Boucle de référence, S5 (28/12) et S9 (25/01) | **À revoir** | Fiche annoncée « ~50 min » mais structure d'~1h45 (vérifié). Parcours non défini. Fixer le parcours maintenant et réécrire la structure. |
| Test montée n°1, S5 (29/12) | À ajuster | Premier effort maximal depuis la SaintExpress. Choisir le segment cette semaine, retirer les 4 × 30 s ajoutés après l'effort maximal, plafonner à RPE 8,5. La sortie 1h45 de la même semaine (+40 %) peut passer à 1h30. |
| Test montée n°2, S13 (23/02) | OK | Bien placé, après la semaine allégée. |
| Test montée n°3, S18 (mar. 30/03, J-5 du LUT) | **À revoir** | Un effort maximal à J-5, trois jours après la reco : chrono faussé, fatigue jusqu'à jeudi. Remplacer par 4-5 × 1' en côte, RPE 7, non chronométré ; faire le test le mardi 13 avril (S20). |

### 3.6 Le LUT 25 km
Le passage de 28 à 25 km ne remet pas en cause la préparation : l'effort est de même nature (court, urbain, escaliers, relances) et la durée (~2h45-3h10) reste dans ce que l'hiver prépare. **À réécrire seulement la fiche de course et la semaine S18** :
- titre « LUT 25 km / ~1 050 m D+ (à confirmer) », distance 25 km, durée ~2h50, objectif 2h45-3h10 à fixer au bilan du 28/03 ;
- découpage 0 → 7 / 7 → 18 / 18 → arrivée (avec 0 → 8 / 8 → 20 / 20 → arrivée, le dernier tiers ne ferait que 5 km), ou en minutes si le profil n'est pas publié ;
- ravitaillement « ~2h45 d'effort » : 3 gels (40', 1h20, 2h) et un de secours ; 40-50 g/h si la tolérance est confirmée à la reco ;
- retirer « date du LUT non officielle », remplacer par « départ probable 9 h, à confirmer » ;
- semaine S18 : « ~22 km + LUT 25 km » (~47 km) au lieu de « 25 km » ;
- reco S17 : départ à 9 h (et petit-déjeuner à la même heure que le jour J), trace du 25 km, prises à 40' et 1h20.

Les escaliers, spécialité du LUT, n'apparaissent que 4 fois en 9 semaines et jamais entre S10 et S15 : ajouter au moins une exposition en S11-S13 (jeu du jeudi).

### 3.7 Le renfo
| Constat | Correction | Semaine |
|---|---|---|
| S8 : Renfo A lesté 48 h avant le test 30' | Le déplacer au vendredi 22 (ou lundi 18) | S8 |
| S7 : première pyramide (16' en Z4), premier Renfo A lesté le lendemain et +50 % de D+ en sortie longue | Charge minimale au Renfo A, pyramide au RPE, ou décaler le renfo | S7 |
| S14 : Renfo A lesté le soir du seuil, 36 h avant la sortie longue du jeudi (EVG) | Retirer le squat bulgare de ce Renfo A, ou supprimer ce A | S14 |
| S15 : le texte dit « sauts 2 × 5 », la structure affiche « 3 × 5 » (code en dur) | Paramétrer le nombre de séries ; charge d'entrée 8-10 kg | S15 |
| S17 : les sauts passent à 3 × 5 à J-12 alors que le texte dit « entretenir » | Sauts 2 × 5, charges −20 %, rien de nouveau | S17 |
| S6 : « +2 répétitions » annoncé, chiffres inchangés ; matériel de la phase 2 annoncé la veille | Écrire les nouveaux chiffres ; annoncer le matériel dès S5 | S5-S6 |

### 3.8 Les chaussures
**50 séances de course sont prévues en Novablast 5 V**, la paire réservée aux courses ; 3 seulement en Gel Pulse 16, aucune en Novablast 5 J ni en Clifton 10 (vérifié). La cause est dans la fonction qui attribue les chaussures (`assign_shoes`, `src/gen.py`) : la Clifton y est retirée depuis juillet (semelle usée), mais elle a été portée le 5/12. Et le compteur de l'app place la **Clifton 10 à 1 295 km** et la **Novablast 5 J à 942 km**, toutes deux au-delà de la zone de remplacement (700-900 km) : la rotation d'entraînement route repose en fait sur la seule Gel Pulse 16. **À décider avec Loïc** : l'état réel du parc, et sans doute une paire d'entraînement neuve. Puis : Gel Pulse 16 ou Novablast 5 J pour les footings, Clifton 10 pour les récupérations courtes si elle reste en service, Novablast 5 V réservée à la reco et au LUT.

### 3.9 L'app et la documentation
| Constat | Correction | Quand |
|---|---|---|
| Pilatrail absent de l'app | L'ajouter à `RACES` (23 mai 2027, 42 km, 2 400 m D+) | Lot 1 |
| SaintéLyon sans statut d'objectif A | Distance, D+, objectif 10-11 h, statut « objectif A » | Lot 1 |
| Les phases de l'app s'arrêtent au bloc 2 | Ajouter le bloc 3 (S19-S25), puis les blocs suivants au fil de la saison | Avant le 5 avril |
| Plan de saison absent de `main` | Fusionner `docs/saison-2027/` (plan, renfo, séances, passation) sur `main` et y corriger les dates (Pilatrail le 23 mai, LUT 25 km, bloc 3 de 7 semaines, bloc 4 à partir du 24 mai) | Lot 1 |
| Textes erronés : « la seule séance vraiment dure » en S2 et S4 (bloc 0 sans séance dure) ; sous-titre du footing S7 copié du Renfo B ; déblocage S18 « 5' en Z2 » pour 20' | Corriger les textes | Lot 1 |
| La sortie libre du 5/12 (10 km à 5:12/km, FC 163, fin à FC 180) remplace le footing Z1 prévu en semaine de récupération | Rien à corriger dans l'app ; c'est un signal de coaching (voir les questions) | — |

---

## 4. Le plan d'action proposé (phase 2)

Les corrections sont regroupées en lots, dans l'ordre où les séances arrivent. Chaque lot est une PR de données (`src/saison2027.py`, `src/gen.py`), sauf la documentation.

| Lot | Contenu | Échéance |
|---|---|---|
| **1. Maintenant** | Tout ce qui ne dépend pas du test 30' : textes erronés ; boucle de référence et test montée n°1 (S5) ; S7-S8 (empilements, Renfo A avant le test) ; protocole du test 30' ; nutrition chiffrée S6-S18 ; chaussures (après décision) ; S13 sortie longue 2h45-3h ; S14, S15, S17 (renfo, semaine complète) ; escaliers S11-S13 ; test n°3 remplacé par un rappel ; fiche du LUT 25 km ; Pilatrail et SaintéLyon dans l'app ; plan de saison sur `main` avec les dates corrigées | Avant le 28/12 (première séance touchée : boucle de référence S5) |
| **2. Après le test 30'** | Nouvelles zones, FC et allures de S9-S18, seuil de S14, plafond de FC « allure SaintéLyon » | Entre le 21 et le 25/01 |
| **3. Le bloc 3** | Les séances S19-S25 jusqu'au Pilatrail, à partir de l'esquisse du §3.2, ajustées par les données de l'hiver (zones, tolérance digestive, test n°2) | Courant mars, avant le bilan pré-LUT du 28/03 |
| **4. Contrôle final** | Relecture indépendante de l'ensemble avec une seule question : est-ce que tout ça mène à la SaintéLyon ? | Après le lot 3 |

---

## 5. Les décisions qui reviennent à Loïc

1. **Chaussures** : quel est l'état réel du parc ? La Clifton 10 (1 295 km) et la Novablast 5 J (942 km) sont-elles encore en service, ou faut-il une paire d'entraînement neuve pour soulager la Novablast 5 V ?
2. **Volume** : accepter de relever un peu l'hiver (sortie longue de 2h45-3h en S13, S17 en semaine complète) pour mieux préparer le Pilatrail ?
3. **Bloc 3** : un pic à 58-60 km et ~2 100 m de D+ (proposé), au lieu des 65-80 km du plan de saison ?
4. **Reco du Pilatrail** le samedi 1er mai (4 h sur le tracé, Véranne) : possible ?
5. **Test montée n°3** déplacé au mardi 13 avril : d'accord ?
6. **Reco du LUT** le samedi 27 mars, week-end de Pâques : disponible ?
7. **La sortie du 5/12** (10 km à FC 163 avec une fin à FC 180, en semaine de récupération) : envie du moment ou besoin de tester les jambes ? En récupération, ces sorties en « zone grise » retardent la reprise ; le footing de S2 reste conditionné à des jambes sans douleur.

---

## 6. Les décisions de Loïc (7 décembre 2026)

| Question | Réponse | Ce que fait la phase 2 |
|---|---|---|
| Chaussures | Pas de chaussures neuves : le parc actuel reste | Réaffecter les footings selon les conventions (Gel Pulse 16, Novablast 5 J, Clifton 10 pour les décrassages courts) et réserver la Novablast 5 V à la reco et au LUT. Corriger `assign_shoes` en conséquence. |
| Volume de l'hiver | **Accepté** | Sortie longue de S13 (28/02) à 2h45-3h, ~1 000 m D+ ; S17 en semaine complète (~45 km). |
| Reco du Pilatrail, sam. 1er mai | **Accepté** (« pourquoi pas ») | 4 h sur le tracé en S22 ; repli : 4 h dans les Monts du Lyonnais avec la plus longue descente disponible. |
| Reco du LUT, sam. 27 mars | **Compliqué** : semaine qui suit le mariage (19-21 mars) | Proposition à confirmer ci-dessous. |
| Pic du bloc 3 (58-60 km), test montée n°3 le 13 avril | Pas de réponse explicite | Propositions de l'audit retenues par défaut, à confirmer au lot 3. |

**Reco du LUT : la proposition (à confirmer).**
- **Avancer la reco au dimanche 14 mars (S15)**, à la place de la sortie longue de S15, qui contenait déjà 2 × 10' à effort de course : la charge est équivalente (~2 h, ~700 m D+).
  - Départ à 9 h, petit-déjeuner à l'heure du jour J.
  - 30' à allure de course sur le parcours du 25 km ; si la trace 2027 n'est pas encore publiée, sur les sections connues (Fourvière, Saint-Jean, Croix-Rousse, escaliers).
  - Ravitaillement répété comme le jour J (40', 1h20).
- **Pourquoi c'est bien à J-21.** Il reste 3 semaines pour ajuster l'allure, le ravito et les chaussures. Le mariage n'est pas pris en sandwich entre deux grosses séances.
- **S17 (22-28 mars), semaine complète.** La sortie longue devient libre de jour : 1h45-2h vallonnée dans Lyon, avec escaliers et 2 × 10' à effort de course, le jour qui convient après le mariage. C'est le dernier stimulus spécifique, sans contrainte de date.
- **Variante.** Découper la reco en sections du parcours dans les footings vallonnés du jeudi, de S11 à S15. Cela répond aussi au manque d'escaliers relevé par l'audit.

---

*Sources des dates : site officiel du Lyon Urban Trail (35 km et format 2027), Lyon Capitale, Sas Départ ; agenda du Département de la Loire, Loire Tourisme, Sportips et Werun pour le Pilatrail ; la date 2027 de la SaintéLyon n'était pas publiée le 7 décembre 2026.*
