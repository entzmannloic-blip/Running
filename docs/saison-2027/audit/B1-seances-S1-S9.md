# Rapport B1 — audit coach des séances S1 à S9 (numéros internes 49 à 57)

Période : 30 novembre 2026 → 31 janvier 2027. Bloc 0 (S1-S4) et début du bloc 1 (S5-S9). Audit en lecture seule, rédigé le 7 décembre 2026.

Conventions : **[F]** = fait vérifié dans les sources (semaines.md, dump_week.py, plan/*.md, src/saison2027.py, src/logs). **[J]** = jugement de coach. « Nova V » = ASICS Novablast 5 V. Les verdicts portent sur le fond de la séance. Le défaut de chaussure (voir transversal T1) est traité une seule fois et ne change pas le verdict, sauf mention.

## 0. Verdict global sur S1-S9

La structure est saine : reprise très douce, une seule séance clé par semaine, cycle 3 + 1 (S5-S7 puis S8 allégée), sortie longue qui monte de 1h15 à 2h15 par pas de 15 minutes, renfo deux fois par semaine dès S2, progression de volume dans la règle des 10 % (sauf S5). La base est correcte et prudente (40 à 49 km par semaine, contre ~52 km/semaine de moyenne en janvier-février 2026 d'après MONTHLY).

Les défauts ne sont pas dans la logique du plan mais dans quatre points de **mesure et de protocole** (test montée S5, boucle de référence S5/S9, test 30' S8, recalage des zones après le test) et dans des empilements de nouveautés mal placés (S5, S7, S8). La nutrition en sortie longue stagne de S6 à S9 alors que la nutrition de nuit est le « prochain chantier » de l'athlète. Le D+ des semaines n'est pas mesurable dans les fiches (seule la sortie longue en porte un).

Ce que S1-S9 changent avec les deux écarts du brief : **rien** pour le LUT 25 km au lieu de 28 km (aucune séance de S1-S9 ne cite la distance ; les textes parlent d'« escaliers du LUT » en général) ni pour le Pilatrail au 23 mai. La base de S1-S9 reste valable.

---

## 1. Semaine par semaine

### S1 (int. 49) — 30 nov. → 6 déc. — « Laisser réparer » — charge légère

Reprise après marathon (8 nov.) et SaintExpress 46,5 km (28 nov.). Le plan source prévoit 10 jours quasi sans course (marche, vélo, Renfo B doux), puis un footing test Z1 et un premier footing Z2. Le dosage est bon : on ne court presque pas pendant 7 jours, ce qui correspond à la règle « un jour de récup par 10 km de course » (5 jours pour 46 km) avec marge. [J]
Écart avec la source [F] : le footing test du vendredi 4 est devenu un samedi 5, juste avant le footing du dimanche 6 : deux jours de course consécutifs, alors que la source gardait un jour de repos entre les deux. Le fait réel : le 5/12 l'athlète a couru **10,01 km à 5:12/km, FC 163 moy / 188 max** (log S49-2) au lieu de 30' en Z1 (FC < 134). C'est exactement la « zone grise » que le plan combat, 7 jours après 46 km. Le sous-titre de la fiche (« 10 km sans regarder la montre, finish appuyé ») vient du log, il contredit la consigne « vraiment lent ».

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · jeu 3 · Renfo B version douce + marche (non fait) | OK | — | Bon choix : gainage sans jambes, lance l'habitude. Non réalisé (vélo à la place). Pas de rattrapage, c'est la bonne règle. | — |
| 2 · sam 5 · Sortie libre au ressenti (4 km, Z1) | À ajuster | Dosage, Clarté | [F] prévu 4 km / 30' / FC < 134 ; réalisé 10 km à 5:12, FC 163. Le sous-titre « 10 km … finish appuyé » contredit la fiche. Titre « libre au ressenti » invite à dépasser. | Retitrer « Footing test 30' Z1 » ; retirer le sous-titre hérité du log ; ajouter « montre : FC < 134, sinon marche ». Pour l'athlète : expliquer que cette séance sert de test de jambes, pas de plaisir. |
| 3 · dim 6 · Footing EF 40' Z2 | À ajuster | Placement, Dosage | Lendemain d'un 10 km à FC 163 (non prévu). Deux jours de course d'affilée en reprise. La séance n'est pas encore loggée au 7/12 (statut inconnu). | Si les jambes sont lourdes ou douleur > 3/10 : remplacer par marche 30'. Sinon la garder, strictement FC ≤ 150. |

### S2 (int. 50) — 7 → 12 déc. — « Reprendre le fil » — charge légère, ~32 km

Passage de ~10 à ~32 km, 4 sorties, 100 % facile, avec lignes droites (mardi), premier jeu de descente (jeudi) et sortie 1h15 terrain souple (samedi). Premier Renfo A en 2 tours. La rampe 10 → 32 km est forte en pourcentage mais S1 était un repos, et 32 km = ~60 % du volume habituel de janvier 2026 : acceptable. [J] Alternance correcte : mardi (dur léger) → mercredi renfo → jeudi facile → samedi long, dimanche libre avant le fartlek de lundi. Séance en cours aujourd'hui : à relire à la lumière du 10 km Z3 du 5/12.

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 7 · Footing EF 40' + (Renfo B) | OK | — | 6,5 km en 40' = 6:09/km, cohérent. Chaussure Nova V (T1). | Gel Pulse / Clifton. |
| 2 · lun 7 · Renfo B phase 1 | OK | — | Conforme à renfo.md. Lundi = veille de la séance du mardi (légère ici). | — |
| 3 · mar 8 · Footing + 6 lignes droites | À ajuster | Clarté, Raison d'être | [F] la fiche dit « La séance clé de la semaine : la seule vraiment dure » alors que S2 est « 100 % facile », la règle du bloc dit « aucune séance dure » et les lignes droites sont RPE 6-7 sur 6 × 80 m. Texte copié d'un gabarit. Métrique RPE 5,0 contre « 3-4 (lignes 6-7) » dans le texte. | Remplacer le bénéfice par « réveiller la foulée sans fatigue ». Condition de maintien : lundi sans douleur (sinon 40' Z2 sans lignes, déjà prévu dans la fiche). |
| 4 · mer 9 · Renfo A phase 1, 2 tours | OK | — | 1re séance en 2 tours, conforme à renfo.md. | — |
| 5 · jeu 10 · Footing vallonné + jeu « relâché » | OK | — | 3 × 1' de descente, FC ≤ 150, bonne entrée dans le fil descente. Nova V (T1). | — |
| 6 · sam 12 · Sortie 1h15 terrain souple | OK | — | 11 km en 1h15, Cascadia, 14 jours après la SaintExpress, terrain souple : bien dosé. D+ non précisé, c'est volontaire. | — |

### S3 (int. 51) — 14 → 20 déc. — « Remettre un peu de rythme » — légère, ~34 km

Première touche d'intensité (fartlek 8 × 1' RPE 6), premier Renfo A en 3 tours, jeu « silencieux » à 4 répétitions, sortie 1h15 avec ~275 m de D+. Mardi 15 est libre (journée GP), le fartlek est donc le lundi. Intensité réintroduite à J+16 après la SaintExpress, très douce (8' en Z3 au total) : bien dosée. [J] Le D+ réapparaît à J+22 : correct.

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 14 · Fartlek 8 × 1' | OK | (Clarté mineure) | [F] « Vite » = Z3, ~5:05/km, FC 154-167. [J] une répétition de 1' n'a pas le temps d'atteindre la FC Z3 : la consigne utile est le RPE 6 (déjà dite). « Allure semi » à 5:05 est plus rapide que le semi du 4/10 (1:52:30 = 5:20/km). Chaussure Nova V au lieu de Magic Speed (qualité). | Écrire « allure ~5:05-5:15, RPE 6, FC indicative ». Chaussure Magic Speed. |
| 2 · lun 14 · Renfo B | OK | — | Après le fartlek, comme prévu. | — |
| 3 · mer 16 · Renfo A phase 1, 3 tours | OK | — | Passage à 3 tours, conforme. | — |
| 4 · jeu 17 · Footing vallonné + jeu « silencieux » | OK | — | 4 × 1', progression +1 répétition. | — |
| 5 · ven 18 · Footing EF 45' | OK | — | Remplace la séance de mardi. Veille de sortie longue : ok. | — |
| 6 · dim 20 · Sortie 1h15 vallonnée | OK | — | Même durée que S2, +275 m D+ : bonne progression par une seule variable. Titre « (dimanche, ou samedi) » redondant avec la date. | Titre : retirer la parenthèse (P3). |

### S4 (int. 52) — 21 → 27 déc. — « Semaine de Noël, allégée » — ~28 km

Allégée (−18 % de km, −17 % de durée), premier contact avec les côtes (6 × 20 s RPE 7), Renfo A en 2 tours, footing du réveillon, sortie 1 h nature. Bonne semaine de décharge. Seule remarque : le D+ disparaît (la sortie n'en porte pas), ce qui est logique en décharge mais crée un « trou » de D+ entre S3 (275) et S5 (350). [J]

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 21 · Footing EF 40' | OK | — | — | — |
| 2 · lun 21 · Renfo B | OK | — | — | — |
| 3 · mar 22 · Footing + 6 × 20 s en côte | OK | — | 6 × 20 s RPE 7 avec 1' de marche : 2' de travail, risque nul, bonne amorce du fil côtes. Magic Speed ok. Titre dit « ~45' », métrique 42' : écart sans effet. | — |
| 4 · mer 23 · Renfo A, 2 tours | OK | — | Allègement du renfo conforme à renfo.md. | — |
| 5 · jeu 24 · Footing du réveillon 40' | OK | — | — | — |
| 6 · dim 27 · Sortie 1 h nature | OK | — | Plus courte que S3 : voulu. Titre « (samedi ou dimanche) » redondant. | Titre (P3). |

### S5 (int. 53) — 28 déc. → 3 janv. — « Point de départ » — modérée, ~40 km

Première semaine du bloc 1 et semaine de tests : boucle de référence (lundi), test montée RPE 9 (mardi), Renfo A 3 tours (mercredi), jeu marche active dans les escaliers (jeudi), sortie longue 1h45 avec première prise (dimanche). Volume +43 % par rapport à S4 et +18 % par rapport à S3 (limite de la règle des 10 %, tolérée après une semaine allégée). Surtout, **cinq nouveautés s'empilent** : premier effort maximal depuis la SaintExpress, premier Renfo A en 3 tours après une semaine à 2, séries d'escaliers en descente, première sortie à 1h45 (+30' d'un coup par rapport à S3), première prise alimentaire. [J] Acceptable pour un athlète de ce niveau de base, mais c'est la semaine où une erreur de dosage coûterait le plus.

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 28 · Footing EF + boucle de référence | **À revoir** | Clarté, Dosage | [F] la structure dit : échauffement 10' + boucle de 8-9 km à ~6:15/km (~52') + corps 35' + retour 5' = ~1h40, alors que la fiche annonce ~8 km / 50'. Le parcours n'est pas défini (« ta boucle fixe »). Première mesure à J+1 d'un week-end de Noël, sans conditions normalisées. | Fixer la boucle maintenant (distance exacte, parcours, heure). Réécrire : 10' échauffement + boucle (8-8,5 km) incluse dans les 50' ; pas de « corps » en plus. Noter FC moy, allure, température, sommeil ; accepter ±3 bpm de bruit. |
| 2 · lun 28 · Renfo B | OK | — | La veille du test montée, mais gainage doux : acceptable. | — |
| 3 · mar 29 · Test montée n°1 | À ajuster | Dosage, Clarté, Progression | [F] RPE 9, segment 4-6 min, suivi de 4 × 30 s « relâché » : après l'effort maximal, ce supplément ne mesure rien et ajoute de la fatigue. Le segment n'est pas encore choisi (« par exemple Fourvière »). Premier effort max de 4-6 min depuis 5 semaines, après seulement 6 × 20 s (S4) comme travail de force. [J] Mardi 29 = J+1 d'un footing 8 km + renfo. | Choisir et figer le segment cette semaine (Strava, goudronné, sans feux), noter point de départ au mètre. Retirer les 4 × 30 s. Plafonner à RPE 8,5 si les mollets sont raides. Reporter au jeudi 31 si sol gelé (déjà prévu). Rappel du protocole à reproduire : même heure, même chaussure (Magic Speed), même échauffement, 48 h sans renfo lourd avant. |
| 4 · mer 30 · Renfo A phase 1, 3 tours | OK | — | Lendemain du test : poids du corps, tolérable. Si les mollets sont raides : 2 tours. | Ajouter cette règle de repli dans la fiche (P3). |
| 5 · jeu 31 · Footing vallonné + jeu « marche active » | OK | — | Bon jeu, début du fil marche active, après un jour sans course lourde. | — |
| 6 · dim 3 · Sortie longue 1h45 Monts d'Or | À ajuster | Progression, Dosage | [F] 1h15 (S3) → 1h45 = +40 %, D+ 275 → 350 m (+27 %), une prise à 1 h. Seul gros saut du bloc 0-1. [J] Avec la base de l'athlète c'est faisable, mais on peut lisser. | 1h30 en S5, puis 1h45-2 h en S6, 2h15 en S7 (+15' / semaine). Ou garder 1h45 en précisant « si jambes lourdes après le test : 1h30 ». |

### S6 (int. 54) — 4 → 10 janv. — « Côtes courtes » — modérée, ~44 km

Bonne semaine : volume +10 % (40 → 44 km), première vraie séance de force (8 × 30 s), dernier Renfo A de la phase 1, jeu fréquence, bonus récup 40' Z1, sortie 2 h avec 2 prises. L'enchaînement mardi dur / mercredi renfo / jeudi facile / dimanche long est clair. [J] Deux fautes de clarté à corriger : le renfo n'affiche pas ses « +2 répétitions » et la liste de matériel est cachée dans la sortie longue du dimanche, la veille du renfo phase 2.

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 4 · Footing EF 55' | OK | — | — | — |
| 2 · lun 4 · Renfo B phase 1 | OK | — | — | — |
| 3 · mar 5 · Côtes courtes 8 × 30 s | OK | — | RPE 8, récup 1'30, repère « 8e atteint le point de la 1re » : mesurable. 4' de travail de force, très prudent. Distance annoncée 9,5 km pour ~8 km réels (échauffement 23' + 8 × 2' + 15' ≈ 54' = ~8 km). | Distance : ~8 km (P3). |
| 4 · mer 6 · Renfo A phase 1 (dernière) | À ajuster | Clarté, Progression | [F] l'objectif dit « +2 répétitions par série » mais les exercices restent 12 / 8 / 10 / 15, identiques à S2 (aucune ligne ne change). | Écrire les nouveaux chiffres : squat 14, step-down 10, pont 12, mollets 17 (ou tours constants et RPE 7). |
| 5 · jeu 7 · Footing vallonné + jeu « fréquence » | OK | — | 4 × 1', consigne chiffrée (+2 appuis). | — |
| 6 · ven 8 · Bonus récup 40' | OK | — | Gel Pulse, Z1 : conforme. Veille de sortie longue ; sacrifiable. | — |
| 7 · dim 10 · Sortie longue 2 h Monts du Lyonnais | À ajuster | Clarté, Progression (nutrition) | [F] la liste de matériel pour le renfo phase 2 est ajoutée comme une étape de la sortie, annoncée le 10/01 pour un renfo le 11/01 (renfo.md demande « avant S7 »). 2 prises (45', 1h30) sans produit ni quantité. D+ +14 % (350 → 400) : bien. | Déplacer le message matériel dans S5 ou S6 (« à commander cette semaine »). Préciser la prise : ~25-30 g de glucides (voir T4). |

### S7 (int. 55) — 11 → 17 janv. — « Le moteur » — soutenue, ~49 km

Semaine la plus chargée du cycle (+11 % de km, +50 % de D+ de sortie longue 400 → 600 m, 2h15). Elle cumule : première séance au seuil (pyramide, 16' de travail Z4), premier Renfo A lesté (squat bulgare), premier jeu d'escaliers couru, et la sortie la plus longue et la plus pentue. [J] Trois progressions dans la même semaine, avec un renfo à forte courbature le mercredi, 4 jours avant 600 m de D+ : le risque est un dimanche subi, donc une sortie longue en dessous de sa valeur. Le fil « moteur » saute de 4' de côtes (S6) à 16' de Z4 sans palier.

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 11 · Footing EF 1 h | OK | — | — | — |
| 2 · lun 11 · Renfo B phase 2 | OK | — | Élastique et coussin requis (voir S6). Sauts sur place en fin de séance, la veille de la pyramide : très léger, ok. | — |
| 3 · mar 12 · Pyramide 1-2-3-4-3-2-1' | À ajuster | Dosage, Clarté | [F] les 1' et 2' à 4:40, les 3' et 4' à 4:55 : or l'athlète n'a couru que 8' en Z3 (S3) et 4' de côtes (S6) depuis le marathon ; son seuil réel n'est pas connu avant le test du 21/01. Distance annoncée 10,5 km pour ~9 km réels. FC « Z4 167-177 » ne sera pas atteinte sur les 1'. | Allures en RPE d'abord (« RPE 7-8, 3-4 mots »), allures chiffrées en repère. Version de repli déjà prévue (1-2-3-3-2-1'). Distance ~9 km. Option : retirer le 4' et finir par 2 × 1' de relance. |
| 4 · mer 13 · Renfo A phase 2, 2 tours (1re lestée) | À ajuster | Placement | Lendemain d'une séance RPE 7-8, 1re séance de squat bulgare (« bonnes courbatures » annoncées par renfo.md) à 4 jours d'une sortie à 600 m de D+ et la veille d'un jeu d'escaliers couru. | Charge minimale (sac 5 kg ou à vide) à cette séance, 2 tours, squat bulgare à 6 répétitions. Ou jeudi (jeu d'escaliers en marche seulement). |
| 5 · jeu 14 · Footing vallonné + jeu « marche ou course ? » | OK | — | Excellent jeu : comparer marche et course (temps + FC) donne une donnée mesurable. À mémoriser pour la suite. Si courbatures fortes : escaliers en marche uniquement. | — |
| 6 · ven 15 · Bonus récup 40' | OK | — | Z1, veille de sortie longue ; peut être remplacé par repos si courbatures. Nova V (T1). | — |
| 7 · dim 17 · Sortie longue 2h15 tour des Monts d'Or | À ajuster | Progression, Clarté | [F] +15' et +50 % de D+ vs S6 (400 → 600 m), même nutrition (2 prises, 45' et 1h30) que S6. 2 prises en 2h15 = environ 20 g/h, loin de ce que demandera une course longue. Distance 18,5 km pour 2h15 = 7:18/km (D+ 600) : cohérent avec marche active. | Garder 2h15 mais D+ ~500 m si les cuisses sont dures. Passer à 3 prises (45', 1h30, 2 h) avec produits notés (T4). |

### S8 (int. 56) — 18 → 24 janv. — « Allégée + test » — légère, ~36 km

Décharge à −27 % de km et −30 % de durée, avec le test 30' le jeudi 21 et une sortie facile 1h20 le dimanche. Bonne place pour un test (après la décharge, deux jours de repos autour) et bonne logique « allégée + test ». Deux défauts : le Renfo A lesté placé le mardi 19 (48 h avant le test) et le protocole du test (voir la fiche). [J]

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 18 · Footing EF 40' | OK | — | — | — |
| 2 · lun 18 · Renfo B phase 2 | OK | — | 3 jours avant le test : ok. | — |
| 3 · mar 19 · Footing EF + 4 lignes droites | OK | — | Ok comme rappel de foulée avant le test. | — |
| 4 · mar 19 · Renfo A phase 2 (2 tours) | À ajuster | Placement | Squat bulgare et step-down lestés 48 h avant un effort maximal de 30' : le pic de courbatures tombe sur le jour du test, ce qui peut fausser la FC seuil et l'allure. | Déplacer au vendredi 22 (après le test), ou lundi 18. Le mercredi reste repos. |
| 5 · jeu 21 · Test 30' | À ajuster (priorité P1) | Dosage, Clarté, Progression | [F] protocole standard (30' max, moyenne de FC des 20 dernières minutes) : correct. [J] Défauts : (a) « pars à ~4:45/km puis accélère » : 4:45 est proche de l'allure 10 km de référence (46:14 = 4:37, mais en forme ancienne) alors que les derniers repères récents sont le semi à 5:20/km ; risque de partir trop vite et d'exploser. (b) La seule exposition préalable au seuil est la pyramide de S7, 9 jours avant. (c) Aucune section « À noter » (ceinture, météo, sommeil, caféine, heure). (d) Le test n'est jamais refait (seul le test montée l'est), alors que les zones qui en découlent servent 10 semaines puis tout le bloc 3. (e) Les fiches S9-S18 gardent des chiffres FC/allure figés. | Départ par RPE : 10 premières minutes à RPE 7 (« 3-4 mots »), puis monter si possible ; allure chiffrée en repère seulement. Ceinture cardio obligatoire. Même parcours que la boucle de référence si possible. Ajouter « À noter ». Programmer un 2e test 30' au S14-S15 ou à la reprise du bloc 3 (S19), au moins un test de contrôle 20'. |
| 6 · dim 24 · Sortie 1h20 EF Monts d'Or | OK | — | Courte et facile, bon rôle de décharge. | — |

### S9 (int. 57) — 25 → 31 janv. — « Nouvelles zones » — modérée, ~49 km

Retour à 49 km (même volume que S7), côtes 10 × 30 s (+2 répétitions, +25 % de travail), Renfo A 3 tours lesté, jeu fréquence à 5 répétitions, sortie 2h15 identique à S7. Pas de saut : on consolide après la décharge, ce qui est cohérent avec « charge 1/3 ». [J] L'objectif « appliquer tes nouvelles zones » n'est pas tenu par les fiches : aucune valeur de FC ni d'allure n'a été modifiée (voir T3). La nutrition n'avance pas (même 2 prises que S6 et S7).

| Séance | Verdict | Critères | Constat | Correction |
|---|---|---|---|---|
| 1 · lun 25 · Footing EF + boucle de référence | **À revoir** | Clarté, Dosage | Même défaut que S5-1 : la structure (10' + boucle 8-9 km + 45' + 5') dépasse largement 1 h / 10 km. De plus, la comparaison avec le 28/12 n'est valable que si le parcours, l'heure, la météo sont les mêmes ; ni l'un ni l'autre n'est écrit. | Voir S5-1. Ajouter : « compare avec la fiche du 28/12 ; une baisse de 3-5 bpm à même allure = progrès ». |
| 2 · lun 25 · Renfo B phase 2 | OK | — | — | — |
| 3 · mar 26 · Côtes courtes 10 × 30 s | OK | — | Même côte que le 5/01, progression nette (+2 rep, même RPE, même récup) et critère mesurable. 5 jours après le test 30' : récupéré. Distance 10 km annoncée pour ~8,5 km réels. | Distance (P3). |
| 4 · mer 27 · Renfo A phase 2, 3 tours | OK | — | 3e séance lestée, 3 tours : progression conforme à renfo.md. La charge doit être relevée selon le repère « 2 répétitions en réserve » ; cette règle est dans les vigilances. | — |
| 5 · jeu 28 · Footing vallonné + jeu « fréquence » (5 × 1') | OK | — | Reprise du jeu de S6 avec +1 répétition : ok. | — |
| 6 · ven 29 · Bonus EF 45' | OK | — | Gel Pulse. Veille de sortie longue, à garder facile. | — |
| 7 · dim 31 · Sortie longue 2h15 Monts du Lyonnais | À ajuster | Progression, Clarté | Mêmes 2h15 / 600 m / 2 prises que S7 : stagnation voulue après la décharge, mais pas de montée sur la nutrition. Le critère « FC moyenne dans ta nouvelle Z2 » renvoie à des zones non publiées dans l'app (T3). Consigne « teste un solide et un gel » : bonne, mais c'est la première fois (S9) alors que S5-S7 demandaient déjà « une barre ou un gel ». | Écrire la FC cible après le test. Ajouter la quantité (g de glucides par prise) et noter le ressenti gastrique dans le compte rendu (T4). |

---

## 2. Fils rouges S1-S9

### 2.1 Sortie longue

| Sem | Durée | D+ | Distance | Prises | Remarque |
|---|---|---|---|---|---|
| S1 | — (footing 40') | 0 | 6 km | 0 | reprise |
| S2 | 1h15 | libre | 11 km | 0 | terrain souple |
| S3 | 1h15 | 275 m | 11 km | 0 | + D+, durée stable |
| S4 | 1 h | libre | 9 km | 0 | décharge |
| S5 | 1h45 | 350 m | 15 km | 1 (1 h) | **+30', saut le plus fort du bloc** |
| S6 | 2 h | 400 m | 17 km | 2 (45', 1h30) | +15' |
| S7 | 2h15 | 600 m | 18,5 km | 2 (45', 1h30) | +15', D+ +50 % |
| S8 | 1h20 | 300 m | 11,5 km | 0 | décharge |
| S9 | 2h15 | 600 m | 19 km | 2 + test solide / gel | = S7 |

Jugement : bonne montée de durée (sauf S5), D+ en progression raisonnable mais faible en densité (23 à 32 m/km, contre 44 m/km pour le LUT, 57 m/km pour le Pilatrail et ~30 m/km pour la SaintéLyon). C'est acceptable en bloc de base, à surveiller à partir de S10. Nutrition : voir T4.

### 2.2 Séance clé (une par semaine)

| Sem | Séance clé | Travail intense réel | Commentaire |
|---|---|---|---|
| S1 | aucune | 0 | juste |
| S2 | 6 lignes droites (80 m) | ~1 min | présentée à tort comme « seule séance dure » |
| S3 | fartlek 8 × 1' (Z3, RPE 6) | 8' | première intensité à J+16 : ok |
| S4 | 6 × 20 s en côte (RPE 7) | 2' | ok |
| S5 | test montée (RPE 9) + 4 × 30 s | ~5' + 2' | premier effort max, avec bonus inutile |
| S6 | côtes 8 × 30 s (RPE 8) | 4' | ok |
| S7 | pyramide 1-2-3-4-3-2-1' | 16' en Z4 | saut sans palier |
| S8 | test 30' | 30' max | 9 jours après la pyramide |
| S9 | côtes 10 × 30 s | 5' | ok |

Jugement : de S3 à S6, rythme en escalier propre. Entre S6 et S8 le travail intense passe de 4' à 16' puis 30' en 9 jours : c'est la seule vraie rupture du fil. À lisser par un palier (par exemple 3 × 3' à RPE 7 en S6 à la place des côtes, ou conserver la pyramide mais la faire en RPE). Le total intense reste très bas (moins de 6 % du temps) : l'étiquette « 85 % facile / 15 % qualité » compte les séances, pas le temps, et surestime la qualité (P3). Cela est adapté à une base, mais n'a pas de lien avec le LUT avant S10.

### 2.3 Côtes

| Date | Séance | Volume |
|---|---|---|
| 22/12 (S4) | 6 × 20 s RPE 7 | 2' |
| 29/12 (S5) | 4 × 30 s relâchées après le test | 2' |
| 05/01 (S6) | 8 × 30 s RPE 8 | 4' |
| 26/01 (S9) | 10 × 30 s RPE 8, même côte | 5' |

Progression correcte et mesurable (même côte, repère visuel). Trou de 3 semaines entre S6 et S9 (S7 pyramide, S8 test), ce qui est correct mais à noter : le critère « la 10e atteint le point de la 1re » sera le seul indicateur. Les côtes ne reviennent qu'en S11 (8 × 45 s).

### 2.4 Descente

| Sem | Jeu | Volume |
|---|---|---|
| S2 | « relâché » 3 × 1' | 3' |
| S3 | « silencieux » 4 × 1' | 4' |
| S4 | — (réveillon) | 0 |
| S5 | marche active (escaliers) + 3 descentes relâchées | 3 descentes |
| S6 | « fréquence » 4 × 1' | 4' |
| S7 | « marche ou course ? » + 3 descentes | 3 descentes |
| S8 | — | 0 |
| S9 | « fréquence » 5 × 1' | 5' |

Fil bien suivi (séquence relâché → silencieux → fréquence). Volume de descente très faible (3 à 5 min par semaine), ce qui est cohérent avec « éduquer le geste » ; la vraie protection vient du Renfo A (step-down). À noter : les sorties longues ne contiennent aucune consigne de descente (technique, pas courts, relâché) : une ligne suffirait en S6-S9 (P3). Les descentes se font sur bitume (Fourvière), pas sur sentier avant S11 (« regard loin ») : prévoir un sentier en S9-S10 (P3).

### 2.5 Marche active

| Sem | Où | Contenu |
|---|---|---|
| S2-S4 | sorties longues | encart « Marche active » (définition) |
| S5 | jeu du jeudi | 4 montées d'escaliers + règle FC |
| S6 | sortie 2 h | « marcher dès que le souffle s'emballe » |
| S7 | jeu du jeudi + sortie | comparaison marche / course avec temps et FC |
| S9 | sortie 2h15 | « marche active assumée » (> 15 %) |

Bien progressif, sans saut. Seule question : la règle « marche dès que FC > 150 » (S5-S7) est plus stricte que le seuil de marche en montée mesuré à ~160 bpm : à affiner avec le test de S8 et les mesures du jeu de S7. [J]

### 2.6 Renfo (A : force, B : gainage)

| Sem | Renfo B | Renfo A | Phase | Placement |
|---|---|---|---|---|
| S1 | jeudi, version douce (non fait) | — | 1 | ok |
| S2 | lun | mer, 2 tours | 1 | ok |
| S3 | lun | mer, 3 tours | 1 | ok |
| S4 | lun | mer, 2 tours (allégée) | 1 | ok |
| S5 | lun | mer, 3 tours | 1 | lendemain du test montée |
| S6 | lun | mer, 3 tours (« +2 rép. » invisibles) | 1 (dernière) | ok |
| S7 | lun | mer, 2 tours, 1re lestée | 2 | lendemain de la pyramide |
| S8 | lun | **mar** 2 tours | 2 | 48 h avant le test |
| S9 | lun | mer, 3 tours | 2 | ok |

Conformité à renfo.md : **respectée** (2 séances par semaine, phase 1 jusqu'à S6, phase 2 à partir de S7, 2 tours pour la 1re lestée et en allégée, matériel avant S7). Faits à corriger : nombre de renfos S1-S4 = 7 prévus (objectif bilan 6 sur 7) : 1 déjà manqué le 3/12. Renfo B le lundi est la veille de la séance clé du mardi chaque semaine : c'est contraire à la lettre de la règle « jamais la veille d'une séance clé » mais tolérable (gainage RPE 4, pas de jambes, sauf les petits sauts de la phase 2), à clarifier dans le plan (P3). Renfo A le mercredi tombe toujours le lendemain de la séance clé : ce n'est pas un jour facile (RPE 5-6), à gérer par la charge en S7 (voir plus haut).

---

## 3. Points transversaux

**T1 · Chaussures (Clarté, P2).** [F] 21 des 37 séances de course de S1-S9 sont prévues en **Nova V**, la chaussure « courses » de l'athlète (neuve) ; Gel Pulse 16 n'apparaît que sur 2 bonus et le Clifton 10 nulle part (alors qu'il a servi le 5/12). Convention : footings faciles = Gel Pulse ; décrassages ≤ 10 km = Clifton ; qualité = Magic Speed. Correction globale dans le constructeur `footing()` de `src/saison2027.py` : Gel Pulse par défaut, Clifton pour les récups ≤ 10 km, Magic Speed pour le fartlek de S3. Cela préserve les Nova V pour les courses.

**T2 · Reprise (bloc 0).** [J] Bien dosée : 10 jours très calmes, 3 semaines à 28-34 km, intensité absente jusqu'à J+16, D+ dès J+22 (275 m), côtes dès J+24 (6 × 20 s), effort maximal à J+31 (test). L'intensité (Z3) et le D+ réapparaissent au bon moment. Réserve : la reprise réelle a été plus rapide (10 km à FC 163 à J+7).

**T3 · Recalage des zones après le test 30'.** [F] Les fiches S9-S18 contiennent des FC et allures figées (Z2 134-150, Z4 167-177, etc.) issues de l'âge ; S9 se titre « Nouvelles zones » et S9-7 dit « ta nouvelle Z2 », mais aucun mécanisme n'est décrit pour modifier `ZONES_FC` et les fiches après le 21/01. P1 avant le 25/01 : prévoir une mise à jour de `ZONES_FC` et des champs FC/allure des séances S9 à S18, et la consigne pour recalculer la Z2 (FC moy du test, FC seuil, % de la FC seuil).

**T4 · Nutrition en sortie longue (Progression, P2).** [F] S5 : 1 prise (1 h). S6, S7, S9 : 2 prises (45', 1h30), sans quantité. Les g de glucides par heure n'apparaissent qu'en S10 (~30 g/h). [J] Sur les 5 sorties longues de S5 à S9, la dose reste à ~20 g/h et ne change pas ; la boisson n'est pas chiffrée avant S10. Or l'athlète sort d'une SaintExpress où l'estomac a lâché de nuit et déclare la nutrition de nuit comme prochain chantier. Corrections : (1) ajouter dès S5 un carnet (produit, dose, heure, ressenti gastrique) ; (2) S6-S7 : 25-30 g par prise toutes les 40-45' dès 1h30 ; (3) S9 : tester 2 produits (solide / gel) sur la même sortie et une boisson sucrée ; (4) prévoir en S9-S10 une sortie du soir à la frontale avec prise (45-60', Z2) pour reproduire la digestion nocturne ; (5) noter la température (eau gelée, produits durs en janvier).

**T5 · D+ non mesurable (Clarté, P2).** [F] Les objectifs de semaine annoncent D+ ~550 (S5), ~650 (S6), ~800 (S7), ~420 (S8), ~950 (S9), mais les fiches ne portent un D+ que pour la sortie longue (350 / 400 / 600 / 300 / 600 m) : de 200 à 350 m par semaine ne sont écrits nulle part (footings vallonnés, côtes). Le D+ étant « le gros chantier » du plan, ajouter un objectif de D+ dans les footings vallonnés (par exemple « ~150 m ») ou retirer les chiffres hebdomadaires.

**T6 · Test montée S5 vs. LUT/Pilat.** Le même segment est refait le 23/02 (S13) puis la semaine du LUT : bon principe de reproductibilité. Il faut que le segment soit figé avant le 29/12 (voir S5-3) et que la 2e passation reprenne les mêmes conditions (chaussure, heure, échauffement).

**T7 · Cohérence texte / métriques.** [F] Écarts relevés : S2-3 RPE 5,0 vs « 3-4 » ; S4-3 « ~45' » vs 42' ; S5-1 et S9-1 structures plus longues que la durée annoncée ; S6-3 et S9-3 distances annoncées environ 1,5 km au-dessus de la structure (~8 / ~8,5 km au lieu de 9,5 / 10) ; S7-3 10,5 km pour ~9 ; les objectifs de semaine citent des D+ supérieurs à la somme des fiches (T5). Les volumes hebdomadaires sont cohérents entre les fiches et les annonces (écart ≤ 1 km).

**T8 · Bon à garder.** Une séance clé par semaine, alternance dur/facile propre, jamais deux jours durs consécutifs sur S1-S9, bonus clairement optionnels et en Z1, critères de réussite mesurables dans toutes les séances clés, semaine allégée respectée en S4 et S8, volume +10 % en S6-S7.

---

## 4. Corrections classées par priorité

### P1 — à corriger avant la semaine concernée

1. **S2 (en cours)** : garder la séance du mardi 8 conditionnée à un lundi sans douleur, et expliquer à l'athlète le 10 km Z3 du 5/12 (signal « jambes ok mais risque de zone grise »). Corriger le bénéfice « seule séance dure » (S2-3).
2. **S5-1 et S9-1, boucle de référence** : fixer le parcours et réécrire la structure (avant le 28/12).
3. **S5-3, test montée** : choisir le segment cette semaine, retirer les 4 × 30 s, plafonner l'effort à RPE 8,5, définir le protocole de reproduction (avant le 29/12).
4. **S8-5, test 30'** : départ au RPE, ceinture cardio, « À noter », retest prévu (avant le 21/01).
5. **S8-4, Renfo A** : déplacer au vendredi 22 (ou lundi 18) (avant le 19/01).
6. **T3, recalage des zones** : mettre à jour `ZONES_FC` et les FC/allures de S9-S18 après le test (avant le 25/01).

### P2 — à améliorer

7. **S5-6** : sortie 1h30 en S5 (ou « 1h30 si jambes lourdes ») pour lisser +40 %.
8. **S7** : charge du Renfo A de S7 minimale, pyramide en RPE, D+ de la sortie à ~500 m si fatigue ; ou décaler le renfo.
9. **S6-4** : écrire les nouveaux chiffres du Renfo A « +2 répétitions ».
10. **S6-7 / S5** : annoncer le matériel du renfo phase 2 dès S5.
11. **T4** : progression nutritionnelle chiffrée, carnet, sortie du soir à la frontale (S9-S10).
12. **T1** : chaussures (21 séances).
13. **T5** : D+ chiffré dans les footings vallonnés ou suppression des totaux hebdomadaires.
14. **S1-2 / S1-3** : sous-titre hérité du log, séquence samedi-dimanche.

### P3 — confort

15. Titres « (samedi ou dimanche) » sur S3-6 et S4-6.
16. Distances annoncées trop généreuses (S6-3, S7-3, S9-3).
17. Étiquette « 85 % facile / 15 % qualité » : parler en temps de travail.
18. Règle de repli du Renfo A après effort maximal (S5-4).
19. Clarifier la règle « jamais la veille d'une séance clé » pour le Renfo B du lundi.
20. Consignes de descente dans les sorties longues et un sentier en S9-S10.
21. Écrire la FC fartlek S3-1 en indicatif et la renommer « allure 10-15 km ».

---

## 5. Décompte des séances (54 séances, renfos et bonus compris)

| Verdict | Nombre | Détail |
|---|---|---|
| OK | **39** | S1 : 1 · S2 : 5 · S3 : 6 · S4 : 6 · S5 : 3 · S6 : 5 · S7 : 4 · S8 : 4 · S9 : 5 |
| À ajuster | **13** | S1-2, S1-3, S2-3, S5-3, S5-6, S6-4, S6-7, S7-3, S7-4, S7-7, S8-4, S8-5, S9-7 |
| À revoir | **2** | S5-1 et S9-1 (boucle de référence : structure incohérente et parcours non défini) |

Hors décompte : 21 séances ont un défaut de chaussure seul (T1), traité en correction globale.
