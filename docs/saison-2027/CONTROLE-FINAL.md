# Contrôle final — Saison 2026-2027 (lot 4 de l'audit coach)

*Réalisé le 7 décembre 2026 (semaine S2 du plan), en lecture seule : aucune séance n'a été modifiée. Relecture indépendante : la session qui l'a faite n'a écrit aucun des lots 1 à 3.*

**La question posée.** Une seule : **est-ce que tout ça mène à la SaintéLyon 80 km (27 novembre 2027, objectif A : 10-11 h) ?**

**Le périmètre.** L'état de la saison une fois les lots 1 à 3 appliqués, c'est-à-dire ce que l'app affichera après fusion des PR ouvertes :

| PR | Branche | Contenu | Portée (`pr_scope.py`) |
|---|---|---|---|
| [#62](https://github.com/entzmannloic-blip/Running/pull/62) | `claude/adoring-keller-bwttg5` → `main` | Lot 1 : corrections de S1-S18, Pilatrail et SaintéLyon dans l'app (build 318) | CODE : `src/app.js` (1 ligne), `src/genfit.py`, 2 scripts d'audit |
| [#64](https://github.com/entzmannloic-blip/Running/pull/64) | `claude/lot2-zones-…` → #62 | Lot 2 : mécanisme de recalage des zones après le test 30' (build 319) | CODE : `docs/saison-2027/LOT2-APRES-TEST.md` |
| [#65](https://github.com/entzmannloic-blip/Running/pull/65) | `claude/admiring-brown-6ym4xr` → #64 | Lot 3 : bloc 3, S19-S25 jusqu'au Pilatrail (build 320) | DATA_ONLY |
| [#63](https://github.com/entzmannloic-blip/Running/pull/63) | `claude/plan-saison-2027-dates-…` → `main` | Plan de saison sur `main`, dates corrigées | docs |

Sur la branche du lot 3 (qui contient les lots 1 et 2) : `build.py` OK (« Semaines: 50 | Séances: 281 »), `build.py --check` OK, `preflight.py` OK (1 avertissement de fraîcheur des graphes Cockpit, sans lien), `validate_data.py` OK.

**La méthode.** Le tableau des 25 semaines extrait des données construites (`build/data.json`), relu semaine par semaine avec le plan de saison (blocs 4 à 7), l'audit de la phase 1 et les décisions de Loïc du 7 décembre. Puis des contrôles ciblés : nutrition de chaque sortie, renfos sensibles, chaussures, kilomètres annoncés, mécanisme du lot 2.

---

## 1. Le verdict

**Oui, les 25 semaines construites mènent à la SaintéLyon, et elles y mènent pour les bonnes raisons.** Chaque fil rouge de l'objectif A (durée, descente, nutrition, nuit, renfo, allure plafonnée) avance de façon mesurable de décembre au Pilatrail. Les corrections de l'audit de la phase 1 ont été appliquées : je les ai vérifiées dans les données, pas seulement dans les messages de commit.

**Ce qui peut encore faire dérailler la saison ne se trouve presque plus dans les séances.** Cela tient en quatre points :
1. **Rien n'est en ligne.** Les trois lots sont empilés dans quatre PR ouvertes. L'app sur l'iPhone affiche encore l'ancien S1-S18, avec les textes erronés de cette semaine (S2).
2. **La logistique conditionne l'été et l'automne** : inscriptions (LUT, Pilatrail), choix de la grosse journée de 8-9 h, et une paire de trail qui arrivera en fin de vie au Pilatrail.
3. **Le plan de saison répète l'erreur corrigée au bloc 3** : il vise 70-85 km par semaine au bloc 4, au départ d'un pic à 59 km.
4. **L'objectif 10-11 h n'est pas encore relié aux chiffres.** Le plan vise en réalité **~11 h**. 10 h demanderait un vrai gain d'ici l'automne (voir §3).

---

## 2. La trajectoire, en chiffres

| Bloc | Semaines | Volume (km/sem) | Sortie longue max | Ce que ça apporte à la SaintéLyon |
|---|---|---|---|---|
| 0. Récupération | S1-S4 | 11 → 34 → 29 | 1h15 | Digérer Nice + SaintExpress, installer le renfo |
| 1. Construction | S5-S14 | 37 → 55, allégées 37 et 39 | **2h50 / 1 000 m** (S13) | Moteur, force en côte, nutrition de 25-30 g à 45-50 g/h, frontale (S10-S11) |
| 2. Spécifique LUT | S15-S18 | 50 · 25 (mariage) · 45 · LUT | 2h15 + LUT ~2h50 | Puissance en côte, seuil, relances |
| 3. Trail → Pilatrail | S19-S25 | 32 · 48 · 51 · 57 · 59 · 38 · 19 + course | **4 h reco**, week-end choc 3 h + 1h50, **Pilatrail ~6h30** | D+ ×1,8, descente, excentrique, 60-70 g/h, FC plafonnée |
| 4. Été (plan) | S26-S35 | 70-85 *(à recaler, §3)* | **8-9 h** | Passer le cap des 8 h |
| 5. Vers l'UBVT (plan) | S36-S43 | 60 → 85 | 5 h ou 3 h + 2 h | Week-ends chocs, nuit, répétition générale |
| 6. Spécifique (plan) | S44-S49 | 80-90 | Reco de nuit 40-50 km | Le pic, sur le vrai terrain |
| 7. Affûtage (plan) | S50-S52 | 55 → 40 → course | 2 h | Fraîcheur |

Les volumes du bloc 3 suivent l'esquisse de l'audit (30 · 46 · 51 · 57 · 59 · 41 · 19). La règle n°2 (+10 % de volume, +20-25 % de D+ sur la dernière semaine de charge) est respectée de bout en bout : D+ de 1 400 → 1 700 → 2 100 → 2 200 m de S20 à S23.

**L'allure, en km-effort** (calcul du contrôle, pas une donnée Strava : km + D+/100, la convention de l'ITRA) :

| Effort | km-effort | Temps | Allure par km-effort |
|---|---|---|---|
| SaintExpress 2026 (46,5 km, 1 134 m), FC 158 de moyenne, estomac en vrac | 57,8 | 5h30 | **5:42** |
| Reco du Pilatrail (S22, 25 km, 1 500 m), FC plafonnée | 40 | 4 h | 6:00 |
| Pilatrail (42 km, 2 400 m), FC plafonnée | 66 | ~6h30 | **5:55** |
| UBVT (46 km, 2 100 m), à allure SaintéLyon | 67 | à mesurer | — |
| **SaintéLyon en 10 h** (80 km, 2 400 m) | 104 | 10 h | **5:46** |
| **SaintéLyon en 11 h** | 104 | 11 h | **6:21** |

---

## 3. Les constats

### Priorité 1 — à traiter maintenant

| # | Constat | Pourquoi ça compte pour la SaintéLyon | Correction | Quand |
|---|---|---|---|---|
| 1 | **Les lots 1 à 3 ne sont pas en ligne.** Les PR #62 → #64 → #65 sont empilées (chacune a pour base la précédente) et #63 est à part. #62 et #64 ne sont pas des PR de données (une ligne de `app.js`, `genfit.py`, deux scripts d'audit, une doc) : il faut l'accord de Loïc avant de les fusionner. | Cette semaine (S2), l'app affiche encore les textes erronés du bloc 0. La première séance retouchée par le lot 1 en profondeur est la boucle de référence du **lundi 28/12**. | Fusionner #63 (doc seule). Puis, au plus simple : fusionner #62, ramener la base de #64 sur `main`, reconstruire et vérifier, fusionner ; même chose pour #65. Autre voie : fermer #62 et #64 et fusionner #65 seule (elle contient les trois commits). | **Cette semaine** |
| 2 | **Les inscriptions ne sont prévues nulle part, ou trop tard.** L'inscription au LUT n'est vérifiée qu'au bilan pré-LUT du **28/03** (S17). Le Pilatrail n'a aucune étape d'inscription. | Une course B manquée fait tomber un bloc entier : le bloc 3 est construit autour du 23 mai. | S'inscrire au LUT et au Pilatrail dès l'ouverture des inscriptions, et prévoir le repli du plan de saison (trail de 35-45 km entre mi-mai et mi-juin) si le Pilatrail est complet. | Dès maintenant |
| 3 | **La grosse journée de 8-9 h n'est pas choisie.** Elle dépend des vacances d'été (§10 du plan de saison). | C'est la seule expérience de plus de 6h30 avant la SaintéLyon (option B). Les trails de montagne de 55-65 km en juillet se remplissent souvent l'hiver. Sa date fixe aussi la longueur de la montée en charge du bloc 4. | Fixer les dates de vacances et choisir l'épreuve (ou la sortie organisée). | Avant fin février |

### Priorité 2 — avant de construire le bloc suivant

| # | Constat | Pourquoi ça compte | Correction | Quand |
|---|---|---|---|---|
| 4 | **La paire de trail sera en fin de vie au Pilatrail.** Toutes les séances de trail de S2 à S25 sont en Brooks Cascadia 19 : 351 km au compteur de l'app, plus 412 km prévus, soit **~720 km au départ du Pilatrail** et ~765 km à l'arrivée. La décision « pas de chaussures neuves » du 7 décembre portait sur la route. (Les paires de route aussi s'usent : Novablast 5 J ~1 190 km et Clifton 10 ~1 320 km au 23 mai, décision assumée par Loïc.) | La grosse journée, l'UBVT et la SaintéLyon demandent une paire de trail fraîche, rodée avant l'UBVT (règle : rien de nouveau après). | Acheter la paire de trail de la saison au printemps, l'alterner avec la Cascadia dès S20, et choisir la paire du Pilatrail au dernier test du matériel (S24). Vérifier d'abord les km réels avec `Strava:get_gear`. | Décision de Loïc, avant S20 (12/04) |
| 5 | **L'objectif 10-11 h n'est pas relié aux repères.** Le Pilatrail visé en ~6h30 sous plafond de FC donne 5:55 par km-effort. Avec 5 à 10 % de perte pour la longueur et la nuit, cela projette une SaintéLyon d'environ **10h45-11h15**. Pour 10 h, il faudrait tenir 5:46 par km-effort sur 104 km-effort : plus vite que la SaintExpress (5:42 sur 58 km-effort, à FC 158, estomac en vrac), sur presque deux fois l'effort. | L'objectif fixe l'allure du jour J et le plan de course d'octobre. Un 10 h tenté avec des jambes de 11 h, c'est l'automne 2026 qui recommence. | Ajouter au bilan du Pilatrail (S25, 25/05) une ligne « projection SaintéLyon » : temps × 104/66 × 1,05-1,10. Fixer l'objectif chiffré au bilan de l'UBVT (temps × 104/67 × 1,05-1,10). Garder « 10-11 h » d'ici là. | Texte du bilan S25 (petite PR de données) ; décision en septembre |
| 6 | **Le plan de saison vise 70-85 km par semaine au bloc 4.** C'est la même erreur que l'audit a corrigée au bloc 3. Du 24 mai au 1er août, la récupération du Pilatrail puis celle de la grosse journée laissent 4 à 5 semaines de charge. Au départ d'un pic à 59 km et avec la règle n°2, le plafond réaliste est **~70-75 km, une seule fois**, avant la grosse journée. | Un saut de 59 à 85 km en montagne, c'est le premier anti-objectif de la saison (blessure par surcharge), à 4 mois de la SaintéLyon. | Dans `plan-de-saison.md` (PR #63) : bloc 4 « 55 → 70-75 km, en heures et en D+ plutôt qu'en km ». | Avant de construire le bloc 4 (bilan du 25/05) |
| 7 | **La checklist du lot 2 ne couvre pas le bloc 3.** Le mécanisme `ZONES_APRES_TEST` s'applique bien jusqu'à S25 (il tourne après la définition du bloc 3). Mais `LOT2-APRES-TEST.md` et le message d'erreur ne citent que S9-S18. Les textes du bloc 3 qui dépendent des zones n'y figurent pas : « Z3 (154-167) » (S25), « 160-172 » (S22), le plafond « ≤ 150 plat · ≤ 160 montée » (S20-S25), et les cibles des .fit du bloc 3. | Le 21 janvier, la personne qui recale les zones risque d'oublier le bloc 3. Le Pilatrail serait alors couru sur d'anciennes zones. | Compléter le tableau de `LOT2-APRES-TEST.md` avec les textes du bloc 3, et décider si le plafond (tiré de la SaintExpress) bouge avec le test ou reste fixe. | Avant le 21/01 |
| 8 | **Le plan de saison n'a pas suivi les décisions.** Il dit encore « allure ultra à la sensation » (§2), alors que l'app applique un plafond de FC de 150 / 160. Il dit « nuit à partir de septembre » (§7), alors que l'audit recommande une sortie longue de nuit par mois dès juillet. Il vise « 80-90 g/h » de glucides, contre 70-80 g/h dans l'audit, après un estomac qui a lâché. | Ce document sert de base aux blocs 4 à 7 : ce qui n'y est pas écrit ne sera pas construit. | Mettre à jour `plan-de-saison.md` (§2, §7, §8) dans la PR #63. | Avec la PR #63 |
| 9 | **La SaintéLyon est roulante, le printemps est montagnard.** Elle fait ~30 m de D+ par km, contre 57 pour le Pilatrail. Le bloc 3 apprend à marcher fort et à descendre. La SaintéLyon demande surtout de **courir longtemps à 7:30-8:15/km** sur du plat et du vallonné, de nuit. | C'est juste au printemps, mais il ne faut pas reconduire ce profil à l'automne. | Aux blocs 5-6 : des sorties longues roulantes à allure SaintéLyon sur le vrai terrain (Monts du Lyonnais, Sainte-Catherine → Lyon), en plus de la reco de nuit. | Construction des blocs 5-6 |

### Priorité 3 — finitions (à grouper dans une prochaine PR de données)

| # | Constat | Correction |
|---|---|---|
| 10 | S13 : en-tête à 52 km, texte « 55 km (63 avec le bonus) », somme des séances 54 km. S5 : en-tête à 40 km pour 37,5 km de séances (sortie longue passée à 1h30). | Aligner l'en-tête (`META27`) et le texte sur la somme. |
| 11 | S19 : titre « Phase 3 · force lourde + sauts » alors que la séance est « sans les sauts ». S24 : « charges −20 % » annoncé, mais le squat excentrique garde « sac de 8-10 kg ». | Titre « Phase 3 · sans sauts » en S19 ; charge écrite à 6-8 kg en S24. |
| 12 | La sortie longue de S13 (2h50) n'a pas le plafond de FC du bloc 3, alors que la doc du lot 2 dit qu'elle peut le recevoir dès maintenant. | Allure « marche comprise », FC « ≤ 150 plat · ≤ 160 montée ». |
| 13 | S21 : première vraie séance de descente le matin, puis sauts et squat bulgare lesté le soir. S23 : deuxième Renfo A excentrique en 3 tours, semaine du pic. | À surveiller plutôt qu'à corriger. S21 : sauts facultatifs si les quadriceps tirent. S23 : 2 tours suffisent. |

---

## 4. Ce que le contrôle a vérifié et trouvé juste

- **Textes du bloc 0** corrigés (« la seule séance vraiment dure », sous-titres, déblocage S18) : plus aucune occurrence.
- **Tests** : boucle de référence (S5, S9, S13, S18, S20), test montée n°1 plafonné à RPE 8,5, n°2 en S13, n°3 déplacé au **13/04** (S20) et remplacé en S18 par un rappel de 4-5 × 1' non chronométré.
- **Volume de l'hiver** (décision de Loïc) : S13 à 2h50 / 1 000 m, S17 en semaine complète (~45 km) avec la sortie vallonnée dans Lyon et la répétition du départ à 9 h et des gels. Pas de reco du LUT.
- **Renfo** : S7 en charge minimale, S8 déplacé après le test, S14 sans squat bulgare, S15 avec sauts 2 × 5 à 8-10 kg, S17 à −20 %, S19 sans sauts 4 jours après le LUT, S21 sans step-down après la descente, **phase 4 excentrique dès S22**.
- **Nutrition chiffrée sur toute la saison** : 25-30 g (S5) → ~30 g/h (S6-S9) → 40 g/h (S10-S11) → 45-50 g/h (S13-S14) → 50 g/h (S20) → **60 g/h (S21)** → 60-70 g/h (S22-S25). Prises dans les passages calmes, carnet de tolérance, solide salé, sodium au bloc 3.
- **Nuit** : sortie du soir à la frontale en S10 et S11.
- **Allure plafonnée** : FC ≤ 150 sur le plat et ≤ 160 en montée sur toutes les sorties longues du bloc 3 et au Pilatrail.
- **Bloc 3** conforme à l'esquisse de l'audit : garde-fou du lundi de S21, reco du 1er mai avec repli, week-end choc, affûtage à −30 %, test du matériel en S24.
- **App** : Pilatrail (23/05, 42 km, 2 400 m) et SaintéLyon (objectif A, 10-11 h) dans `RACES` ; phases jusqu'au bloc 3. Chaussures conformes aux conventions : Gel Pulse 16 et Novablast 5 J en footing, Clifton 10 en récupération, Novablast 5 V réservée à la sortie de S17 et au LUT.
- **Jamais deux jours durs d'affilée** sur les 25 semaines, en dehors du week-end choc, qui est voulu.

---

## 5. Les échéances

| Quand | Quoi |
|---|---|
| Cette semaine | Fusionner #63 puis les lots (#62, #64, #65), constat 1 ; corriger le plan de saison dans #63, constats 6 et 8 |
| Dès l'ouverture | Inscriptions au LUT et au Pilatrail (constat 2) ; surveiller celles de l'UBVT et de la SaintéLyon (dates 2027 encore non publiées) |
| Avant le 21/01 | Compléter la checklist du lot 2 (constat 7) ; finitions P3 |
| 21-25/01 | Lot 2 : zones recalées après le test 30' |
| Avant fin février | Grosse journée choisie (constat 3) |
| Avant le 12/04 | Paire de trail de la saison (constat 4) |
| 25/05 | Bilan du Pilatrail avec la projection SaintéLyon (constat 5), puis construction du bloc 4 recalé (constat 6) |
| Juillet → octobre | Blocs 5 et 6 avec des sorties longues roulantes (constat 9) ; objectif chiffré fixé au bilan de l'UBVT |

## 6. Les décisions qui reviennent à Loïc

1. **Fusion** : d'accord pour fusionner #62 et #64, qui touchent une ligne de `app.js`, `genfit.py`, deux scripts d'audit et une doc ?
2. **Inscriptions** : LUT et Pilatrail, c'est fait ?
3. **Grosse journée** : quelles dates de vacances, quelle épreuve ?
4. **Chaussure de trail** neuve au printemps, pour la Cascadia qui arrive à ~720 km au Pilatrail ?
5. **Objectif** : garder « 10-11 h » jusqu'à l'UBVT, en sachant que le plan actuel projette ~11 h ?

---

## 7. Suivi au 8 décembre 2026

### Les constats du contrôle final

| # | Constat | État |
|---|---|---|
| 1 | Lots 1 à 3 pas en ligne | **Fait** : fusionnés le 7/12 (PR #65, build 320) ; plan de saison et contrôle final fusionnés (PR #66, build 321) ; #62, #63 et #64 fermées, leur contenu est dans #65 et #66. |
| 2 | Inscriptions LUT et Pilatrail | À faire par Loïc |
| 3 | Choix de la grosse journée | À faire par Loïc, avant fin février |
| 4 | Paire de trail neuve | Décision de Loïc, avant le 12/04 |
| 5 | Projection SaintéLyon au bilan du Pilatrail | À faire (petite PR de données, texte de S25) |
| 6 | Bloc 4 surdimensionné | **Fait** : `plan-de-saison.md` §5, bloc 4 « 55 → 70-75 km au pic, en heures et en D+ », avec l'explication |
| 7 | Checklist du lot 2 sans le bloc 3 | À faire avant le 21/01 |
| 8 | Plan de saison pas aligné sur les décisions | **Fait** : `plan-de-saison.md` §2 (allure ultra = plafond de FC), §4 (grosse journée à 70-80 g/h), §7 (nutrition chiffrée, nuit dès juillet), §8 (règle n°8 : au-delà de 3 h, la FC commande) |
| 9 | Sorties longues roulantes aux blocs 5-6 | À la construction des blocs 5-6 |
| 10-13 | Finitions (km de S5 et S13, titres et charges du renfo S19 et S24, plafond de FC en S13, vigilance S21 et S23) | À faire (prochaine PR de données) |

### Ce qui reste du plan d'action de l'audit coach (§3 de `AUDIT-COACH.md`)

Vérifié dans les données au build 321. Les lots 1, 3 et 4 sont faits. Le lot 2 (mécanisme en place) attend le test 30' du 21/01. Trois corrections de l'audit n'ont pas été faites :

| Correction de l'audit | Où | État |
|---|---|---|
| Bilan écrit de ce qui a lâché à la SaintExpress : quoi, combien, à quelle FC, à quelle heure (§3.3) | S2-S3, avec Loïc | Pas fait. Le palmarès dit « estomac en vrac », sans le détail des prises. |
| D+ cible pour les footings vallonnés, et bilans de bloc en heures et en D+ (§3.1) | Toutes les semaines | Pas fait : 0 footing vallonné sur 16 a un D+ cible, et les bilans de bloc restent en km. |
| Annoncer dès S5 le matériel de la phase 2 du renfo (sac de 5-8 kg) (§3.7) | S5 | Pas fait : la phase 2 lestée commence le 13/01 (S7), et S6 ne l'annonce pas non plus. |

### Mise à jour du 15 décembre 2026 (build 336)

- **Constat 5** : fait, la projection SaintéLyon figure au bilan du bloc 3 (S25).
- **Constat 7** : fait, `LOT2-APRES-TEST.md` couvre S9 → S25, plafond de l'allure ultra compris.
- **Constats 10 à 13** : faits (km de S5 et S13, renfo de S19 « sans sauts », plafond de FC sur la sortie de 2h50 de S13, sauts facultatifs en S21). Deux points relevés à tort : en S24, les charges « −20 % » (8-10 kg) se mesurent bien par rapport aux 10-12 kg de S23 ; et en S23, le 3e tour est déjà conditionné à la fin des courbatures de la reco.
- **Audit coach §3.1** : fait, chaque footing vallonné a un D+ cible (~20 m par km), et les bilans de bloc se font en heures et en D+.
- **Audit coach §3.7** : fait, le sac de 5-8 kg de la phase 2 est annoncé en S5 et S6.
- **Reste** : le bilan écrit de la nutrition de la SaintExpress (§3.3, avec Loïc), et les constats 2, 3, 4 (décisions de Loïc) et 9 (construction des blocs 5-6).
