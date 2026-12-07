# Rapport B2 : audit des séances S10 à S18 (internes 58 à 66), du 1er février au LUT du 4 avril 2027

Auteur : agent B2 (coach trail / ultra). Audit en lecture seule, rien n'a été modifié dans le dépôt.
Sources lues : BRIEF.md, semaines.md, plan-de-saison.md, renfo.md, seances-S9-S18.md, PASSATION.md, `dump_week.py` 57 à 66, `src/saison2027.py` (sections S15 à S18 et fiche de course), `src/gen.py` (ligne RACES), liste des .fit.

Convention : [F] = fait vérifié dans les fichiers ; [J] = jugement de coach.

---

## 0. Vue d'ensemble

**Verdict global.** Le plan S10-S18 est cohérent et bien construit : cycle 3 + 1 respecté (S12 allégée, S13-S14-S15 de charge, S16 allégée), un seul jour dur par semaine plus la sortie longue, progression nette du seuil (S14) vers l'allure course (S15 puis S17), consignes presque toujours mesurables, aménagements EVG et mariage réalistes. Les défauts sont ciblés : un test de montée « à fond » à J-5 (S18), une fiche de course et un ravitaillement écrits pour 28 km, une nutrition de sortie longue qui stagne sur S11-S14 (alors que c'est le « chantier » déclaré après SaintExpress), un Renfo A placé le jour du seuil en S14 et quelques incohérences de texte.

**Points de départ chiffrés [F].** S9 : 49 km, SL 2h15 / 600 m D+, côtes 10 × 30", nutrition 2 prises. Volume de fiches hors bonus : S10 51 · S11 53 · S12 38 · S13 51 · S14 46 · S15 50 · S16 24 · S17 39 · S18 50 (dont 28 de course, soit ~22 km d'entraînement + ~3,5 de déblocage optionnel).
Progression de volume : S9 → S10 +4 %, S10 → S11 +4 %, S11 → S12 -28 % (allégée dans la cible -25 à -30 %), S13 vs S11 -4 %, S15 vs S13 -2 %. La règle « pas plus de +10 % » est respectée partout.

**Remarque d'ensemble [J].** Le volume plafonne à 53 km alors que l'historique de l'athlète est de 60-75 km/semaine (pics 83-93 km). C'est volontaire (reprise, 4 séances, renfo) et sans risque, mais le bloc 1 n'est pas « un gros moteur aérobie » par rapport à son passé : il faut le dire pour ne pas sur-promettre, et la montée en volume se fera en bloc 3.

**Problème transversal : chaussures [F].** Les conventions de l'athlète sont : Gel Pulse 16 pour les footings faciles, Clifton 10 pour les décrassages ≤ 10 km, Novablast 5 J pour l'entraînement route, Novablast 5 V pour les courses. Dans S10-S18, **tous les footings EF, footings vallonnés, bonus et décrassages sont affectés à la Novablast 5 V** (la chaussure de course), à l'exception du déblocage S18 (Gel Pulse). La sortie longue S15 (63-7) est aussi en Novablast 5 V alors que les autres sorties longues sont en Cascadia. Conséquence : usure des chaussures de course avant le LUT et le Pilatrail, et non-respect de la convention. Correction mécanique (P2) : EF et vallonnés en Gel Pulse 16 (ou Novablast 5 J), décrassages S17 et récup S14 en Clifton 10, SL S15 en Novablast 5 J ou Cascadia selon le terrain choisi. La Novablast 5 V reste justifiée pour la reco S17 (répétition générale du matériel) et le LUT. Ce point n'est pas répété séance par séance ci-dessous et n'entre pas dans le décompte.

---

## 1. Analyse semaine par semaine

### S10 · 1 → 7 février · « Vitesse de réserve » · 51 km · charge 2/3

Semaine de charge bien construite : lundi EF + Renfo B, mardi VMA courte, mercredi Renfo A, jeudi footing avec escaliers, vendredi repos, sortie longue de 2h30 (nouvelle norme). Alternance dur / facile correcte (mardi et week-end sont les deux seuls jours durs). Hausse de +4 % de volume, durée de SL +11 %, D+ de SL +17 % (600 → 700 m) : dans la cible. Point faible : première (et unique) séance de VMA de toute la période, sans suite.

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 58-1 Lun 1 · Footing EF 1 h | OK | | Volume facile, bien placé avant la séance clé. | |
| 58-2 Lun 1 · Renfo B phase 2 | OK | | Standard. | |
| 58-3 Mar 2 · VMA 2 × (8 × 30"/30") | À ajuster | Progression, placement | [F] Seule séance de VMA du bloc 1 et du bloc 2 : une seule exposition ne fait pas monter une VMA (il faut 3 à 4 séances sur 6 semaines). [J] Pour un LUT de 2h45-3h, le moteur utile est le seuil et la côte, pas la VMA : la séance a une raison d'être faible. Dosage correct (16 × 30" à 4:15-4:20 ≈ 100 % de la VMA estimée ~4:15, donc prudent). La FC « Z5 ≥ 177 » n'est jamais atteinte en 30" : seul le repère de distance compte. Le lendemain, Renfo A avec mollets 1 jambe lestés : charge Achille cumulée (voir S10-4). | Garder la séance mais lui donner une suite : remplacer le fartlek libre de S12 par une série de 8 × 30"/30" allégée (une seule série), ou la remplacer par des côtes de 45" dès S10. Retirer la mention FC Z5 de la fiche. |
| 58-4 Mer 3 · Renfo A phase 2 | OK | (vigilance) | Objectif « mollets une jambe pour les escaliers du LUT » juste. Placement : lendemain de VMA, mais le mercredi est le jour libre prévu par renfo.md. Surveiller les mollets : si tendon d'Achille sensible le mardi soir, passer les mollets en 2 jambes. | Ajouter une ligne « si Achille sensible après la VMA : mollets à 2 jambes ». |
| 58-5 Jeu 4 · Vallonné + « escalier-relance » | OK | | Première séance d'escaliers de la saison : bien choisie (4 montées en marche active + 10 foulées de relance). C'est une exposition rare : voir le fil rouge « escaliers » (aucune autre avant S15). | |
| 58-6 Ven 5 · Bonus EF 45' | OK | | Optionnel, facile. | |
| 58-7 Dim 7 · SL 2h30 Monts du Lyonnais | OK | | Progression ciblée (+15 min). Nutrition précise : 3 prises (40', 1h20, 2h), ~30 g/h, 400-500 ml/h, alerte montre : c'est le meilleur texte nutrition de la période. Allure implicite 7:19/km avec la marche. | Conserver ce format comme modèle pour S11, S13, S14. |

### S11 · 8 → 14 février · « Côtes de 45" » · 54 km · charge 3/3

Pic de volume de l'hiver (53 km de fiches). Côtes passées de 10 × 30" (5') à 8 × 45" (6') : +20 % de temps de travail à la même intensité, la bonne taille de marche. Jeudi et sortie longue portent sur la lecture de terrain et la descente. Le texte de nutrition de la SL est plus pauvre que celui de S10 (aucune quantité).

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 59-1 Lun 8 · EF 1h05 | OK | | | |
| 59-2 Lun 8 · Renfo B | OK | | | |
| 59-3 Mar 9 · Côtes 8 × 45" | OK | | [F] Récup 2', RPE 8, critère de réussite mesurable. Progression +20 % : bonne. Distance affichée ~11 km un peu élevée (échauffement 26' + 8 côtes + 15' de retour ≈ 10 km). | Aucune. |
| 59-4 Mer 10 · Renfo A | OK | | | |
| 59-5 Jeu 11 · Vallonné + « regard loin » | À ajuster | Spécificité, placement | [J] Le jeu « regard loin » (frontale, nuit) sert la SaintéLyon, pas le LUT (course de jour, urbaine). Il tombe 24 h après un Renfo A lesté, au pic de courbatures, alors que S15 prévoit explicitement « cuisses raides, tout en technique ». | Remplacer par un jeu escaliers (montée + descente technique), ou garder « regard loin » en précisant « si cuisses raides, descentes à vitesse lente ». |
| 59-6 Ven 12 · Bonus EF 50' | OK | | | |
| 59-7 Dim 14 · SL 2h30 Monts d'Or | À ajuster | Clarté, progression (nutrition) | [F] « Prises toutes les 40-45' », eau « quelques gorgées à chaque prise » : plus aucune quantité (30 g/h et 400-500 ml/h de S10 disparus). Aucune progression d'apport depuis S10. Les 30' techniques en descente en fin de sortie : très bon. | Réécrire la nutrition : « 3 prises (40', 1h20, 2h) ~35 g/h + 500 ml/h ; noter si le ventre est OK ». Voir fil rouge nutrition. |

### S12 · 15 → 21 février · « Allégée » · 39 km (-28 %)

Allègement propre : footings raccourcis, Renfo A en 2 tours, jeudi sans jeu, SL 1h45. Le fartlek « à la carte » (RPE 6-7, ≈ 8 min d'effort au total) maintient le rythme sans fatigue. Prépare bien le test du mardi suivant. Rien à reprocher.

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 60-1 Lun 15 · EF 45' | OK | | | |
| 60-2 Lun 15 · Renfo B | OK | | | |
| 60-3 Mar 16 · Fartlek à la carte | OK | | Placement et dosage justes pour une semaine allégée. Occasion manquée d'y mettre une 2e exposition de VMA allégée (voir S10-3). | Option : une série de 8 × 30"/30". |
| 60-4 Mer 17 · Renfo A 2 tours | OK | | | |
| 60-5 Jeu 18 · Vallonné sans jeu | OK | | | Option P3 : y glisser 2 montées d'escaliers (aucun escalier entre S10 et S15). |
| 60-6 Sam 20/Dim 21 · SL 1h45 | OK | | Une prise à 45' : suffisant en semaine allégée. | |

### S13 · 22 → 28 février · « Test n°2 » · 51 km

Test montée n°2 en début de semaine, juste après la semaine allégée : c'est le bon moment et le protocole est le même que le 29/12. La semaine porte aussi la plus grosse SL de l'hiver en D+ (850 m, +13 % par rapport à S11, dans la limite de +20-25 %). Cumul dense (test RPE 9 mardi, Renfo A mercredi, descentes jeudi, SL 850 m), mais chaque jour dur est séparé d'un jour plus facile. La nutrition de la SL reste sans quantité en g/h.

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 61-1 Lun 22 · EF + boucle de référence (3e mesure) | OK | | Boucle fixe, note allure/FC/météo/sommeil : bon. Elle tombe le lendemain de la SL 1h45 : si les jambes sont lourdes, la FC peut dériver (le noter). | |
| 61-2 Lun 22 · Renfo B | OK | | | |
| 61-3 Mar 23 · Test montée n°2 | OK | | [F] 8 semaines après le 29/12, après une semaine allégée : comparable. [J] Judicieux. Les « 4 × 30" relâché » ajoutés après le test sont un petit bonus de force sans risque. Plan de repli « décaler au jeudi » bien prévu. | Aucune. |
| 61-4 Mer 24 · Renfo A 3 tours | OK | | Lendemain du test : acceptable (course en côte = travail concentrique). | |
| 61-5 Jeu 25 · Vallonné + « mix » 5 descentes | OK | | Assemble les consignes de S9 à S11 : cohérent. Aucune montée d'escaliers dans le mix alors que le LUT en est fait : voir fil rouge. | Option P2 : remplacer la 5e descente par un escalier. |
| 61-6 Ven 26 · Bonus EF 50' | OK | | | |
| 61-7 Dim 28 · SL 2h30 / 850 m D+ | À ajuster | Clarté (nutrition), progression | [F] Nutrition : « toutes les 40-45' », 500 ml/h, aucune quantité de glucides, aucun produit nouveau à tester. [J] C'est la dernière SL de 2h30 avant le LUT : c'est ici qu'il faut éprouver 40-45 g/h (le LUT demande 35-40 g/h, le Pilat 60 g/h). | Fixer 40 g/h, 3-4 prises, une boisson glucidée à tester, noter les troubles digestifs. Voir aussi section Pilat (SL plus longue). |

### S14 · 1 → 5 mars · « Seuil + EVG » · 46 km

La semaine est ramassée sur lundi-jeudi avant l'EVG (vendredi midi → dimanche). Le plan l'appelle « semi-allégée », ce qui est exagéré : -12 % de volume seulement par rapport à S13, avec le seuil, un Renfo A et une SL de 2h15 / 700 m D+ ; et le week-end d'EVG ajoute une fatigue non sportive (sommeil, alcool, déshydratation) que le plan traite par trois jours sans séance. L'aménagement est réaliste (SL avancée au jeudi, option footing vendredi, consigne d'hydratation) mais le mardi est surchargé : seuil + Renfo A le soir, puis SL 36 à 48 h plus tard, au pic des courbatures.

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 62-1 Lun 1 · EF 1 h | OK | | Lendemain de la plus grosse SL de l'hiver : volume facile, bien. | |
| 62-2 Lun 1 · Renfo B | OK | | | |
| 62-3 Mar 2 · Seuil 3 × 8' | À ajuster | Placement, dosage, clarté | [F] Première séance de seuil de la saison, 24' à ~4:55 / FC 167-172, récup 2', 48 h après la SL de 850 m D+ et le même jour que Renfo A. L'allure est « provisoire » (issue du plan, pas du test 30' du 21/01) : l'app ne se met pas à jour toute seule. [J] Dosage raisonnable pour un coureur à 46:14 au 10 km (seuil ~4:50-4:55), mais placement chargé. | Remplacer l'allure fixe par celle du test du 21/01 (à reporter dans la fiche après le bilan du 24/01). Autoriser « 2 × 8' » si les jambes sont lourdes (déjà prévu). |
| 62-4 Mar 2 (soir) · Renfo A 2 tours | À ajuster | Placement | [J] Renfo A lesté le soir du seuil, puis SL jeudi = 36 h plus tard, au moment où les courbatures montent. La justification du plan (« jambes fraîches jeudi ») ne tient pas physiologiquement. renfo.md place pourtant le A en phase 2 le mercredi. | Garder 2 tours mais sans le squat bulgare (step-down + mollets + soulevé de terre seulement), charges constantes. Alternative : supprimer ce A (le renfo reprend en phase 3 le 9/03, 13 jours après le dernier A du 24/02) et le dire. |
| 62-5 Mer 3 · EF 45' plat | OK | | | |
| 62-6 Jeu 4 · SL 2h15 / 700 m (avancée) | À ajuster | Clarté, progression (nutrition), placement | [F] « Tu finis frais, prêt pour le week-end » : le week-end est l'EVG, formulation sans sens ici. Nutrition « toutes les 40-45' », « quelques gorgées » : sans quantité. SL 17 km affichés pour 2h15 (7:56/km implicite, contre 7:06/km en S9 avec moins de D+) : distance probablement sous-estimée. | Corriger la phrase du critère (« tu finis frais, prêt pour l'EVG, sans rien devoir récupérer »). Réécrire la nutrition comme S10. Relever la distance à ~18-19 km. |
| 62-7 Ven 5 · Option footing récup 30' | OK | | Optionnel, bien présenté (« la plus sacrifiable »). | |

### S15 · 8 → 14 mars · « Côtes longues » · 50 km · 80 % facile / 20 % qualité

Entrée dans le spécifique : côtes de 2'30 (durée des montées du LUT), Renfo A phase 3 avec sauts, descentes d'escaliers, SL avec 2 × 10' à effort course. C'est la semaine la plus dure de la période, juste après l'EVG, sans tampon : le plan prévoit un « plan B » (séance clé et Renfo A décalés au mercredi) mais sa condition est subjective (« arrosé », « peu dormi ») et n'est écrite que dans la fiche des côtes. La concentration de nouveautés (corde à sauter lundi, sauts et charge doublée mardi, escaliers jeudi, 2 × 10' dimanche) demande une consigne claire de « si ça ne va pas ».

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 63-1 Lun 8 · EF 50' | OK | | Remise en route, pas de boucle de référence (bonne idée). | Ajouter un critère objectif pour le plan B : « si FC de repos > +7 bpm ou moins de 6 h de sommeil dimanche → plan B ». |
| 63-2 Lun 8 · Renfo B phase 3 (+ corde à sauter 2 × 45") | OK | (vigilance) | Première utilisation de la corde au lendemain de l'EVG : volume très faible (1'30), acceptable. | Mettre « corde : 1 × 45" si mollets raides ». |
| 63-3 Mar 9 · Côtes longues 6 × 2'30 | OK | | [F] Même durée que les montées du LUT (1 à 4'), RPE 7-8, FC ≤ 177, récup 2'30-3', critère de réussite à 10 m près, repli 5 × 2'30 ou 6 × 2'. [J] 15' de travail en Z4 : pas un saut par rapport au seuil 24' de S14 ni aux 6' de S11 + 5' de test S13. Durée affichée ~1h09 contre ~1h15 dans le plan source. | Aucune sur le fond. |
| 63-4 Mar 9 · Renfo A phase 3 (sauts) | À ajuster | Clarté, progression | [F] Texte contradictoire : « 1re séance allégée : sauts 2 × 5 » mais la liste d'exercices affiche squat sauté 3 × 5 et montée explosive 3 × 5 / jambe. Charge : sac de 5-8 kg (phase 2) à 10-20 kg, bulgare 8 → 6 répétitions : saut de charge brutal combiné à la première pliométrie et à 15' de Z4 le même jour. | Réécrire la liste : 2 × 5 sauts, 2 tours, sac 8-10 kg pour la 1re séance ; progresser à 12-15 kg en S16-S17. |
| 63-5 Jeu 11 · Vallonné + « escaliers » (6 descentes) | OK | | Spécificité LUT : bonne. Consigne « cuisses raides → tout en technique » : à reprendre en S17. | |
| 63-6 Ven 12 · Bonus EF 50' | OK | | | |
| 63-7 Dim 14 · SL 2h15 dont 2 × 10' effort course | À ajuster | Clarté, spécificité | [F] 1h15 Z2 puis 2 × 10' RPE 7 (Z3 haut / Z4 bas) récup 5', prises à 45' et 1h30. Le lieu n'est pas précisé (« une longue côte ou un enchaînement de montées »), la chaussure est la Novablast 5 V (les autres SL sont en Cascadia), et la fiche affiche allure 5:50-6:25 / FC 134-150 pour une séance qui contient 20' à Z3-Z4. [J] Bonne séance, premier test de nutrition de course, mais seulement ~25 g/h sur 2h15 (2 prises). | Faire les 2 blocs en ville (Fourvière / Croix-Rousse avec escaliers) pour le côté LUT. Préciser la FC attendue des blocs. 3 prises (45', 1h15, 1h40) pour ressembler au schéma de course. |

### S16 · 15 → 18 mars · « Semaine du mariage » · 24 km

Semaine allégée par nécessité : lundi EF + Renfo B, mardi la séance « urban trail » (la plus proche du LUT, à J-19) et Renfo A allégé, mercredi repos, jeudi EF optionnel, rien de vendredi à dimanche. Aménagement réaliste : la charge est concentrée tôt (mardi), laissant 3 jours avant la cérémonie. La baisse (-52 % par rapport à S15) est plus profonde que la cible habituelle de -25 à -30 %, mais elle est subie ; la perte de forme sur 3 jours est négligeable.

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 64-1 Lun 15 · EF 50' | OK | | | |
| 64-2 Lun 15 · Renfo B | OK | | | |
| 64-3 Mar 16 · Urban trail 5 × (2' montée + 1' descente) | OK | | [F] Montée RPE 8 en escaliers / Grande-Côte, descente technique rapide, récup 2', repli 4 répétitions. Spécifique 100 % LUT. Travail total 10' (moins que S15, logique en semaine allégée). Durée affichée ~1h03 (source ~1h10). | Préciser un lieu exact (une montée de 2' qui existe) pour que le critère « même point d'arrivée » soit exécutable. |
| 64-4 Mar 16 (soir) · Renfo A « version mariage » | OK | | Allégé (2 tours, sauts 2 × 5, charges de la semaine précédente). Question ouverte de PASSATION (garder A ou passer en B) : le garder est défendable à 3 jours du mariage car l'effet de répétition de S15 limite les courbatures. | Si courbatures importantes mercredi, sauter le jeudi sans regret (déjà prévu). |
| 64-5 Jeu 18 · EF 40' + 4 lignes droites | OK | | « Séance qu'on saute sans regret » : bon cadrage. | |

### S17 · 22 → 27 mars · « Reco LUT » · 39 km

Reprise après le mariage en trois étapes : décrassage lundi, EF + rappel de côtes + Renfo A mardi, escaliers jeudi, reco avec 30' à allure course samedi (J-8). Charge raisonnable (-22 % vs S15) et la reco est le bon rappel d'intensité. Deux points : le dernier Renfo A (sauts 3 × 5 à J-12) augmente alors que le texte dit « entretenir sans construire » et il précède de 48 h le jeu d'escaliers de jeudi ; la reco doit viser le parcours du 25 km (non encore publié).

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 65-1 Lun 22 · Décrassage 40' Z1 | OK | | | Chaussure : Clifton 10 (décrassage ≤ 10 km). |
| 65-2 Lun 22 · Renfo B | OK | | | |
| 65-3 Mar 23 · EF 50' + 6 × 20" en côte | OK | | RPE 7, 20" : stimulus d'entretien bien dosé à J-12. | |
| 65-4 Mar 23 (soir) · Renfo A phase 3 « dernier avant LUT » | À ajuster | Dosage, placement, clarté | [F] Sauts 3 × 5 (contre 2 × 5 en S15 et S16), charges « inchangées » (10-20 kg), alors que l'objectif écrit est « entretenir la force sans en construire ». Le jeu d'escaliers a lieu 48 h après (pic de courbatures) sans la consigne « tout en technique » de S15. | Sauts 2 × 5 comme S16, charges -20 %, aucun exercice nouveau. Reprendre à S17-5 la phrase « cuisses raides → tout en technique ». |
| 65-5 Jeu 25 · Vallonné + « escaliers » | OK | | 4 montées + 10 foulées de relance + 4 descentes d'escaliers : rappel des gestes, bien dosé. | Ajouter la consigne de S15 (technique pure si cuisses raides). |
| 65-6 Ven 26 · Bonus récup 35' | OK | | Conditionnel à la fatigue du mariage : bien. | |
| 65-7 Sam 27 · Reco LUT, 30' à allure course | À ajuster | Spécificité 25 km, clarté | [F] 45' Z2 de repérage, 30' continus RPE 7 (haut Z3, RPE 8 max en montée), prises à 45' et 1h20. [J] Placement et contenu justes (J-8). Défauts : (1) le parcours à reconnaître doit être le 25 km, dont la trace 2027 n'est pas publiée ; (2) le critère « pas plus de 5 pulsations de dérive » est difficile à tenir sur un parcours en dents de scie avec escaliers ; (3) le petit-déjeuner « 3 h avant » n'est répété qu'à condition de partir à l'heure du LUT (départ probable 9 h) ; (4) prises à 45'/1h20 alors que la consigne de course est 40'/1h20/2h. | Partir à 9 h comme le jour J ; comparer la FC des 15 premières et 15 dernières minutes sur la même nature de terrain (dérive ≤ 5-8 bpm) ; aligner les prises sur la course (40', 1h20) ; si la trace n'est pas publiée, reco sur un parcours de 25 km équivalent (Fourvière / Saint-Jean / Croix-Rousse). |

### S18 · 29 mars → 4 avril · « Semaine du LUT » · 22 km + course

Affûtage de -35 % par rapport à S17 avec rappel d'intensité, dernier renfo (B) à J-6, déblocage la veille : le schéma est correct. Deux défauts de fond : le test montée n°3 « à fond » à J-5 et la fiche de course écrite pour 28 km.

| Séance | Verdict | Critères en défaut | Constat | Correction proposée |
|---|---|---|---|---|
| 66-1 Lun 29 · EF + boucle de référence (4e mesure) | OK | | Boucle en facile : cohérent, mesure comparable. | |
| 66-2 Lun 29 · Renfo B (corde incluse) | OK | | Seul renfo de la semaine à J-6, conforme à renfo.md (au plus tard J-3). | Retirer la corde et le soulevé de terre lesté si les mollets sont raides. |
| 66-3 Mar 30 · Test montée n°3 (semaine de course) | À revoir | Raison d'être, dosage, placement | [F] RPE 9, 4-6' à fond, à J-5, 3 jours après une reco à allure course avec descentes rapides. Le protocole du plan (renfo.md et plan de saison) dit « toujours juste après une semaine allégée » : S17 ne l'est pas. La fiche admet elle-même qu'elle peut être reportée au bloc 3. [J] Un test maximal à J-5 mélange deux buts incompatibles : mesurer (effort maximal, conditions identiques) et affûter (stimulus court et sous-maximal). Le chrono sera faussé par l'affûtage (trop flatteur) ou par la fatigue de la reco (décourageant), et la fatigue d'un effort maximal se paie 48 à 72 h, soit jusqu'à jeudi. | Remplacer par un rappel d'intensité non chronométré : EF 20' + 4 à 5 × 1' (ou 3 × 2') en côte à RPE 7, récup en redescendant, sur la même côte de Fourvière. Reporter le test n°3 au début du bloc 3 (mardi 13 ou 20 avril, après la semaine de récupération du LUT). Régénérer le .fit S66-3. |
| 66-4 Jeu 1/04 · EF 35' + 4 lignes droites | OK | | | |
| 66-5 Sam 3/04 · Déblocage 20' (optionnel) | OK | | Gel Pulse 16 : conforme. | |
| 66-6 Dim 4/04 · LUT « 28 km / ~1 100 m D+ » | À revoir | Clarté, spécificité (format) | [F] Titre, distance (28), durée (~3h30), objectif chrono (3 h à 3h30), découpage « km 0 → 8 / 8 → 20 / 20 → arrivée », nutrition « ~3 h d'effort » avec 4 prises dont 2h40, D+ 1 100 : tout est écrit pour 28 km. Aucun .fit (normal pour une course). Voir section 3. | Réécrire pour le 25 km (section 3). |

---

## 2. Fils rouges S10-S18

### 2.1 Sortie longue

| Sem | Séance | Durée | D+ | Km affichés | Contenu | Nutrition écrite | Remarque |
|---|---|---|---|---|---|---|---|
| S9 (réf.) | Monts du Lyonnais | 2h15 | 600 | 19 | Marche active assumée | 2 prises (45', 1h30), solide + gel | Point de départ |
| S10 | Monts du Lyonnais | 2h30 | 700 | 20,5 | Nutrition à heure fixe | 3 prises (40', 1h20, 2h), ~30 g/h, 400-500 ml/h | Bonne progression, texte modèle |
| S11 | Monts d'Or longue | 2h30 | 750 | 21 | 30' finales techniques en descente | « toutes les 40-45' », « quelques gorgées » | Quantités disparues |
| S12 | Monts d'Or / Lyonnais | 1h45 | 500 | 15 | Allégée | 1 prise à 45' | Normal |
| S13 | Monts du Lyonnais | 2h30 | 850 | 21 | Montée marche active, descente « mix » | « toutes les 40-45' », 500 ml/h | Plus gros D+ ; pas de g/h |
| S14 | Avancée au jeudi (EVG) | 2h15 | 700 | 17 | Endurance pure | « toutes les 40-45' », « quelques gorgées » | Distance probablement sous-estimée |
| S15 | Dimanche | 2h16 | 750 | 19,5 | 2 × 10' effort course | 2 prises (45', 1h30), 1er test nutrition de course | Novablast 5 V, lieu non précisé |
| S16 | Aucune (mariage) | | | | | | Normal |
| S17 | Reco LUT (= séance clé) | 1h50 | 700 | 17 | 30' allure course | prises 45' et 1h20, produits J | À caler 40'/1h20 |
| S18 | LUT | 25 km (réel) | ~1 050 | 25 | Course | 40', 1h20, 2h (+ 2h40 si lent) | Voir section 3 |

Jugement [J] : progression de durée et de D+ propre jusqu'en S13 (2h30 / 850 m, soit +50 % de D+ depuis S9 mais étalé sur 4 semaines). Aucune SL de 2h30 ou plus entre le 28/02 et le LUT (4 semaines), logique pour le LUT mais cela laisse un trou de 7 semaines avant la reprise des longues sorties du bloc 3 (voir section 4).

### 2.2 Séance clé (mardi)

| Sem | Séance | Travail intense total | RPE | Remarque |
|---|---|---|---|---|
| S9 | Côtes 10 × 30" | 5' | 8 | Réf. |
| S10 | VMA 2 × (8 × 30"/30") | 8' | 9 | Isolée, sans suite |
| S11 | Côtes 8 × 45" | 6' | 8 | +20 % de travail de force |
| S12 | Fartlek à la carte | ~8' | 6-7 | Allégée |
| S13 | Test montée n°2 + 4 × 30" | ~5' + 2' | 9 / 7 | Après semaine allégée : bon |
| S14 | Seuil 3 × 8' | 24' | 7 | 1re exposition au seuil |
| S15 | Côtes longues 6 × 2'30 | 15' | 7-8 | Spécifique LUT |
| S16 | Urban trail 5 × (2' + 1') | 10' montée + 5' descente | 8 | Allégée, très spécifique |
| S17 | EF + 6 × 20" côte (mar.) puis Reco (sam.) | 2' puis 30' | 7 / 7-8 | Reco = séance clé |
| S18 | Test n°3 | ~5' | 9 | À remplacer |

Jugement [J] : la progression est bonne de S11 à S17 (côtes courtes, test, seuil, côtes longues, urban trail, allure course). La séance change chaque semaine, donc chaque type n'est vu qu'une fois (VMA, seuil, côtes longues, urban trail) : c'est un choix « varié » qui évite la routine mais interdit de voir une progression dans un même exercice. Le seul fil continu est seuil → effort course → allure course (24' en S14, 20' en S15, 30' en S17) : c'est le plus solide de la période.

### 2.3 Côtes

| Sem | Séance | Durée de côte | Temps total | Récup | Verdict de progression |
|---|---|---|---|---|---|
| S9 | 10 × 30" | 30" | 5' | trot 1'30 | +25 % vs 8 × 30" (S6) |
| S11 | 8 × 45" | 45" | 6' | 2' | +20 % |
| S13 | Test + 4 × 30" | ~5' + 30" | ~7' | | Test, pas une séance de progression |
| S15 | 6 × 2'30 | 2'30 | 15' | 2'30-3' | Saut de durée, mais passerelle par le test et le seuil |
| S16 | 5 × 2' (escaliers) + 5 × 1' descente | 2' | 10' | 2' | Spécifique, allégée |
| S17 | 6 × 20" | 20" | 2' | marche | Entretien |
| S18 | Test n°3 (à remplacer) | ~5' | | | |

Cohérent. Les 8 × 30" de S6 → 10 × 30" → 8 × 45" → 6 × 2'30 respectent la logique « plus long, plus intense ensuite, moins de répétitions ».

### 2.4 Seuil

| Sem | Séance | Travail à ~RPE 7 | Remarque |
|---|---|---|---|
| S14 | 3 × 8' à ~4:55 / FC 167-172 | 24' | Allure « provisoire », à recaler après le test 30' |
| S15 | 2 × 10' à effort course en SL | 20' | Z3 haut / Z4 bas, après 1h30 |
| S17 | 30' continu à allure course | 30' | Reco, J-8 |

Progression : très bien. Faiblesse : l'allure du S14 n'est pas reliée au résultat du test 30' (voir S14-3).

### 2.5 Descente et escaliers

| Sem | Jeu du jeudi / séance | Escaliers ? |
|---|---|---|
| S9 | « fréquence » 5 × 1' descente | non |
| S10 | « escalier-relance » : 4 montées + relance + 3 descentes | oui (montée surtout) |
| S11 | « regard loin » 5 × 1' sentier ; 30' techniques en fin de SL | non |
| S12 | sans jeu | non |
| S13 | « mix » 5 descentes ; mix dans les descentes de la SL | non |
| S14 | aucun | non |
| S15 | « escaliers » : 6 descentes d'escaliers | oui |
| S16 | urban trail : 5 × 1' descente technique + escaliers | oui |
| S17 | « escaliers » : 4 montées + 4 descentes | oui |
| S18 | aucun | non |

Constat [F] : les escaliers, « spécialité du LUT », n'apparaissent que 4 fois sur 9 semaines, et les descentes d'escaliers seulement à partir de S15 (3 expositions). Entre S10 (4 février) et S15 (11 mars), 5 semaines sans escalier. Descente « libre » correcte ensuite. Pour le Pilatrail (≈ 2 400 m de descente), seul le jeu de S13 et les 30' de S11 préparent les quadriceps : normal avant le bloc 3.

### 2.6 Marche active

S9 : thème « marche active assumée » ; S10 et S11 : mention dans la consigne ; S13 : « monter en marche active, descendre en technique » ; S14-S15 : mention. Au LUT : « marches hautes en marche active, petites marches courues ». Le fil est présent mais sans mesure : aucune séance ne chronomètre la marche active (par exemple : pente > 15 %, FC cible en marchant). [J] À mesurer une fois (P3) : lors de la reco, relever la FC en marche active dans les escaliers.

### 2.7 Nutrition

| Sem | Prises | Glucides | Eau | Remarque |
|---|---|---|---|---|
| S10 | 40', 1h20, 2h | ~30 g/h | 400-500 ml/h | Précis |
| S11 | « 40-45' » | non dit | « quelques gorgées » | Régression |
| S12 | 45' | | | Allégée |
| S13 | « 40-45' » | non dit | ~500 ml/h | |
| S14 | « 40-45' » | non dit | « quelques gorgées » | |
| S15 | 45', 1h30 | non dit (≈ 25 g/h) | 10-15' | 1er test de course |
| S17 | 45', 1h20 + petit-déj 3 h avant | non dit | | Répétition générale |
| S18 | 40', 1h20, 2h, 2h40 | ~35-40 g/h | 500 ml flasque | À adapter |

Jugement [J] : c'est le fil le plus fragile. L'athlète a dit que « le prochain chantier est la nutrition de nuit » après SaintExpress (estomac en vrac), et les textes S11-S14 n'ont ni quantité, ni produit à comparer, ni suivi de tolérance. La « boisson à heure fixe » annoncée dans les fils rouges de S10-S14 n'est écrite que dans S10. Il manque aussi une montée progressive d'apport (30 → 40 → 50 g/h) pour arriver à 60 g/h en bloc 3.

### 2.8 Renfo

| Sem | Renfo B (lundi) | Renfo A | Placement |
|---|---|---|---|
| S10 | B phase 2 | A lesté 3 tours (mer.) | Lendemain de VMA |
| S11 | B | A 3 tours (mer.) | |
| S12 | B | A 2 tours (mer.) | Allégée |
| S13 | B | A 3 tours (mer.) | Lendemain du test |
| S14 | B | A 2 tours (mar. soir) | Le jour du seuil : à corriger |
| S15 | B phase 3 + corde | A phase 3 2 tours, sauts (mar. soir) | Même jour que côtes longues |
| S16 | B | A 2 tours, sauts 2 × 5 (mar. soir) | |
| S17 | B | A 2 tours, sauts 3 × 5 (mar. soir) | Sauts en hausse : à corriger |
| S18 | B seul (lundi) | aucun | Conforme à renfo.md |

Jugement [J] : phase 2 identique de S9 à S14 (mêmes 4 exercices, mêmes répétitions) ; la progression repose sur la charge et le « repère de charge », qui ne se mesure nulle part dans l'app. Transition de phase 3 trop brutale (sac 5-8 kg → 10-20 kg + première pliométrie + corde la même semaine). Les sauts ne sont pas faits « jambes fraîches » quand le renfo suit une séance de côtes le même jour : l'effet du soir en jambes plus fraîches est plausible, mais à vérifier au ressenti. Dernier A à J-12 : correct ; B à J-6 : correct.

---

## 3. LUT 25 km : ce qui doit changer

[F] Éléments du plan, de l'app (saison2027.py, gen.py) et des textes d'affichage qui contiennent le format 28 km :

| Endroit | Contenu actuel | Doit changer ? | Proposition |
|---|---|---|---|
| Titre de la fiche de course (saison2027.py `_lut()`, S18) | « LUT 28 km / ~1 100 m D+ » | Oui | « LUT 25 km / ~1 050 m D+ (à confirmer) » |
| Distance et durée de la fiche (28 km, 210 min, `dplus=1100`) | 28 km, ~3h30, D+ 1 100 | Oui | 25 km, ~2h50, D+ ~1 050 (D+ non publié : voir fiche officielle) |
| Objectif chrono | « première estimation : 3 h à 3h30 » | Oui | 2h45 à 3h10 (même allure au km, 6:25-7:30/km, et ~7 % de D+ en plus par km), à fixer au bilan du 28/03 |
| Découpage de course | Km 0 → 8 · Km 8 → 20 · Km 20 → arrivée | Oui | Km 0 → 7 · Km 7 → 18 · Km 18 → arrivée (≈ 7 / 11 / 7). « Km 20 → arrivée » ne ferait plus que 5 km, trop court pour « te lâcher ». Idéalement, à reformuler en minutes si le profil n'est pas publié |
| Ravitaillement (`nutri`) | Titre « Ravito LUT (~3 h d'effort) » ; gels à 40', 1h20, 2h, 2h40 | Oui, léger | Titre « ~2h45 d'effort » ; 3 gels (40', 1h20, 2h) + un 4e à 2h40 seulement si la course est plus lente ; vérifier les ravitaillements officiels |
| Quantité de glucides | ~35-40 g/h | À discuter | Pour 2h45 à RPE 7-8, 35-40 g/h est bas ; viser 40-50 g/h si la tolérance digestive est confirmée en S13-S17 (la reco S17 sert à ça) |
| Libellé du plan, sous-titre S18 (« ~25 km + LUT 28 km, D+ ~1 250 m ») | Oui | « ~22 km d'entraînement + LUT 25 km, D+ ~1 200 m » |
| `phases` / semaines : S18 « 25 km annoncés » | Oui (confusion) | « 25 km annoncés » désigne l'entraînement hors course ; avec un LUT de 25 km, deux « 25 » se lisent comme un seul. Écrire « 22 km + course » |
| Km de fiches S18 (50) | Oui | ≈ 47 km (22 + 25) |
| Reco S17 | « Reco LUT … 17 km, 1h50, D+ 700 » | Peu | Garder la structure ; le parcours doit être celui du 25 km ; départ à 9 h ; prises 40'/1h20 |
| « Date à confirmer » (consigne de course) | « Date du LUT non officielle » | Oui | La date est confirmée (4 avril 2027). Remplacer par « Départ probable 9 h, à confirmer sur le guide du coureur » |
| Bilan pré-LUT S17 : « inscription LUT confirmée » | | Oui | « Inscription au 25 km confirmée, trace publiée ? » |
| Après le LUT : « 1 jour de récup par 10 km » | | Non | 25 km → 2,5 jours : lundi-mardi repos, mercredi 30' Z1 : inchangé |
| Rôle « course B, la seule où tu te lâches » ; consignes d'escaliers | | Non | Inchangé : le format reste court, urbain et plein de relances |
| Descentes d'escaliers (pieds légers, regard 3 marches devant, main sur la rampe) | | Non | Inchangé |
| Chaussures : Novablast 5 V | | À valider | Convient si le parcours est majoritairement urbain ; à tester sur marches mouillées pendant la reco |

**Ce qui peut rester tel quel [J] :** la structure de l'affûtage (S18 : -35 % de volume, un rappel d'intensité, renfo B à J-6, déblocage la veille), la logique de la reco à J-8, l'effort par tiers (6 → 7 → 8-9), les consignes d'échauffement, les conseils de bouchons et les « plan B » : le 25 km est 3 km plus court mais de nature identique et pas moins technique.

**Autres points propres au 25 km :**
- La durée de course (~2h45-3h10) reste ≤ à la SL 2h30 + effort : la préparation reste suffisante.
- Le petit-déjeuner « 3 h avant » donne 6 h pour un départ à 9 h : répéter exactement cet horaire à la reco (S17).
- D+ 2027 non publié : si le parcours fait 1 000 m, le plan reste valide (S15, S17 : 700-750 m en 1h50-2h15).

---

## 4. Ce que le LUT prépare pour la suite (bloc 3 vers le Pilatrail, 23 mai)

[F] Le bloc 3 passe de 8 à 7 semaines (du lundi 5 avril au dimanche 23 mai), récupération et affûtage compris. Il vise des sorties longues de 4 h et 1 500-2 200 m de D+ par semaine. Au LUT, l'athlète arrivera avec une SL maximale de 2h30 / 850 m D+ (28/02) et une semaine maximale à ~1 200 m de D+.

[J] Écarts à combler en 7 semaines :
1. **Durée** : de 2h30 à environ 4 h en 5 semaines de construction, soit +60 %. Faisable mais serré, car la dernière SL de 2h30 date du 28/02 : 7 semaines sans SL de cette durée à l'arrivée en bloc 3. Proposition (P2) : porter la SL de S13 à 2h45-3h (S12 allégée juste avant, D+ 850 m conservé). Ne pas toucher à S15, où la spécificité LUT passe d'abord.
2. **D+ hebdo** : 1 200 m maximum en bloc 2 contre 1 500-2 200 m visés. Ne pas ajouter de D+ avant le LUT (course B), mais prévoir 2 semaines de transition (1 500 puis 1 800 m).
3. **Descente** : le plan écrit « vraies séances de descente » à partir du bloc 3 ; en S13, S14 et S16-S17 la descente est déjà travaillée. Demander dès S19 une descente de ≥ 15' continues (les descentes du Pilat sont longues, pas des marches d'escalier).
4. **Nutrition** : bloc 3 = 60 g/h. Si S13-S17 restent à 30-40 g/h, il faudra passer de 35 à 60 g/h en 3-4 semaines avec un estomac déjà fragile : monter par palier (30, 40, 50 g/h) dès S13 (voir fil rouge).
5. **Test montée n°3** : à reporter en bloc 3 (S19 ou S20), après une semaine de récupération (protocole respecté).
6. **Récup du LUT** : 25 km au lieu de 28 : la règle donne 2,5 jours ; le bloc 3 peut démarrer plus tôt (EF dès mercredi 7/04, qualité au plus tôt le lundi 12/04).

---

## 5. Corrections classées par priorité

### P1 : à corriger avant la semaine concernée

| Sem | Séance | Correction |
|---|---|---|
| S18 | 66-6 LUT | Réécrire la fiche de course pour le 25 km (titre, distance, durée, objectif 2h45-3h10, découpage 7 / 11 / 7, ravito ~2h45, date confirmée). |
| S18 | 66-3 Test montée n°3 | Remplacer par un rappel d'intensité non chronométré (4-5 × 1' en côte RPE 7) ; reporter le test au bloc 3 ; régénérer le .fit. |
| S11 | 59-7 SL | Rétablir les quantités de nutrition (g/h et ml/h) et le suivi de tolérance digestive ; mêmes ajouts en S13 (61-7) et S14 (62-6). |
| S14 | 62-3 / 62-4 Seuil + Renfo A | Retirer le squat bulgare de ce Renfo A (ou supprimer ce A) ; allure du seuil issue du test 30' du 21/01. À faire avant le 1er mars. |
| S17 | 65-4 Renfo A | Sauts 2 × 5, charges -20 %, rien de nouveau ; consigne « tout en technique » le jeudi. À faire avant le 23 mars. |

### P2 : à améliorer

| Sem | Séance | Correction |
|---|---|---|
| S15 | 63-4 Renfo A phase 3 | Corriger la contradiction 2 × 5 / 3 × 5 ; charge d'entrée 8-10 kg. |
| S15 | 63-7 SL | Préciser le lieu (urbain avec escaliers), la chaussure, la FC attendue des blocs, une 3e prise. |
| S17 | 65-7 Reco | Départ à 9 h, trace du 25 km, critère de dérive adapté au terrain, prises à 40' et 1h20. |
| S10 | 58-3 VMA | Donner une 2e exposition (S12) ou la remplacer par des côtes ; retirer la FC « Z5 ». |
| S10-S18 | Chaussures | Footings en Gel Pulse 16 / Novablast 5 J, décrassages en Clifton 10, SL S15 hors Novablast 5 V. |
| S13 | 61-7 SL (voir aussi section 4) | Porter la SL à 2h45-3h pour amorcer la montée vers le Pilatrail. |
| S11-S14 | Escaliers | Au moins une exposition aux escaliers en S11-S14 (jeu du jeudi S11 ou S13). |
| S15 | 63-1 | Critère objectif pour déclencher le plan B (FC de repos, sommeil). |

### P3 : confort

| Sem | Séance | Correction |
|---|---|---|
| S11 | 59-5 | Remplacer « regard loin » par un jeu LUT ou ajouter la consigne « cuisses raides → lent ». |
| S12 | 60-5 | Ajouter 2 montées d'escaliers. |
| S14 | 62-6 | Corriger la phrase « prêt pour le week-end » ; relever la distance (~18-19 km). |
| S10-S16 | Distances affichées | Les séances de qualité (VMA, côtes, seuil) affichent ~10-15 % de km de trop ; sans conséquence sur la charge mais fausse un peu le total hebdomadaire. |
| S15-S16 | Durées affichées | 63-3 : ~1h09 (source ~1h15) ; 64-3 : ~1h03 (source ~1h10). |
| S18 | 66-2 | Retirer la corde et le soulevé lesté si les mollets sont raides. |
| S16 | 64-3 | Nommer la montée de 2' pour que le critère « même point d'arrivée » soit mesurable. |
| Tous | Marche active | Mesurer la FC en marche active lors de la reco. |

---

## 6. Décompte

59 séances examinées dans S10-S18 (renfos, optionnelles, test et course comprises) :

| Verdict | Nombre |
|---|---|
| OK | 46 |
| À ajuster | 11 |
| À revoir | 2 (66-3 Test montée n°3 ; 66-6 LUT) |

Détail des « À ajuster » : 58-3 VMA ; 59-5 jeu « regard loin » ; 59-7 SL S11 ; 61-7 SL S13 ; 62-3 Seuil ; 62-4 Renfo A S14 ; 62-6 SL S14 ; 63-4 Renfo A S15 ; 63-7 SL S15 ; 65-4 Renfo A S17 ; 65-7 Reco LUT.

Répartition par semaine (OK / À ajuster / À revoir) : S10 6/1/0 · S11 5/2/0 · S12 6/0/0 · S13 6/1/0 · S14 4/3/0 · S15 5/2/0 · S16 5/0/0 · S17 5/2/0 · S18 4/0/2.
