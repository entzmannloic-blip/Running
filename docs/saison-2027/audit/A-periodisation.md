# Audit A — La périodisation de la saison 2026-2027 (le « macro »)

*Agent A, coach trail et ultra. Audit en lecture seule, lundi 7 décembre 2026 (S2).*

**Sources lues** : `plan/plan-de-saison.md`, `plan/renfo.md`, `plan/seances-S1-S8.md`, `plan/seances-S9-S18.md`, `plan/PASSATION.md`, `semaines.md` (extrait de l'app), `dump_week.py 49 66` (texte de l'app). Dans le dépôt, en lecture seule : `data/historique.json` (`HIST` = km par semaine ISO de déc. 2025 à déc. 2026, `MONTHLY`, `POLAR`), `src/logs/S48-4.json` et `src/textes/seances/S48-4.html` (la SaintExpress et sa revue).

**Convention** : **Fait** = chiffre lu ou calculé à partir des sources (méthodes en annexe). **Jugement** = mon avis de coach.

---

## Verdict global

Le plan est solide sur l'essentiel. Les courses sont clairement hiérarchisées et la reprise après deux courses longues est prudente. Les cycles 3 + 1 sont respectés et l'intensité est enfin polarisée (une séance clé par semaine). Le renfo est structuré pour toute l'année, et les côtes progressent logiquement jusqu'au spécifique LUT. **Pour le LUT 25 km, c'est un bon plan, qui demande seulement des retouches.**

Le problème est ailleurs : **le plan prépare le LUT, mais pas assez le Pilatrail.** Dès la mi-février, la charge plafonne : ~50 km, sortie longue de 2 h 30, ~1 100 m D+ par semaine, ~30 g de glucides par heure. Puis l'EVG, le mariage et l'affûtage du LUT creusent mars. Le bloc 3 est raccourci à 7 semaines. Il doit pourtant faire passer la sortie longue de 2 h 30 à 4 h, le D+ de 1 150 à plus de 2 000 m et la nutrition de 35 à 60 g/h. Tout cela pour une course de 6 h 15 à 7 h, la plus longue de sa vie. **Avec les chiffres du plan de saison (65 → 80 km), la reprise après le LUT donnerait un rapport charge de la semaine / charge habituelle de 1,9 : c'est le principal risque de blessure de la saison.**

Deuxième faiblesse : le fil nutrition augmente la quantité de glucides, mais **ne traite pas la cause probable de l'« estomac en vrac » de la SaintExpress** : manger beaucoup à FC 160-164, de nuit et dans le froid. L'architecture jusqu'à la SaintéLyon est saine (Pilatrail → grosse journée → UBVT → reco de nuit → affûtage). Il lui manque une allure ultra chiffrée (plafond de FC) et plus d'entraînements de nuit avec le vrai menu.

---

## 1. Le point de départ

### 1.1 Le diagnostic du plan face aux données

| Constat du plan de saison | Ce que disent les données (fait) | Verdict |
|---|---|---|
| « 60-75 km/sem la plupart du temps depuis décembre 2025, pics à 83-93 km » | `HIST` 2026 (46 semaines) : moyenne **52,6 km**, médiane **56 km**. 18 semaines à 60 km ou plus, 5 à 75 km ou plus (84, 83, 89 en mars-avril), 10 sous 40 km. Déc. 2025 → avr. 2026 : médiane 61 km. Oct.-nov. 2026 : 66 km. `MONTHLY` : 111 à 342 km par mois, 227 en moyenne. | **Surestimé de 10 à 15 %.** La base est réelle, mais elle tourne autour de 55 km plutôt que de 65-70. Les pics (84-89 km) sont justes. |
| D+ : « 1 900-2 200 m/sem en mai-juin ; le reste de l'année 100-500 m/sem » | `MONTHLY` : 25 968 m sur 2026, soit ~565 m/sem et 10,4 m de D+ par km. Mai : 5 978 m (~1 350 m/sem). Hors mai : de ~140 m/sem (septembre) à ~670 m/sem (mars, novembre). | **Juste sur le fond** (D+ irrégulier et faible pour l'objectif), un peu sévère dans les chiffres. |
| « Zone grise : beaucoup de footings entre 5:10 et 5:20/km » | `HIST.easy_pace` : les footings EF sont en moyenne entre 5:47 et 6:14/km selon les semaines. `POLAR` depuis le 15 juin (918 km) : 53 % facile, 11 % zone grise, **36 % qualité et courses**. | **À nuancer.** Le footing moyen n'est pas en zone grise. Le vrai problème, c'est la part de km durs : 47 % des km hors facile, dont 4 courses. La règle « l'endurance se court en endurance » reste la bonne réponse. |
| « Effort le plus long : 5 h 18 (SaintExpress) » | 5:18:13 en mouvement, 5:29:49 au temps officiel. | Juste (c'est le temps en mouvement). Il manque bien 4 h 30 à 5 h 30 de durée par rapport à l'objectif. |
| « Renfo quasi absent » | Non vérifiable ici. En S1, le premier renfo (03/12) n'a pas été fait. | Plausible, et le premier signal du plan va dans le même sens. |

**Ce que le diagnostic oublie :**
- **La gestion de l'allure en course longue (fait).** À la SaintExpress, la FC moyenne est de 158 sur 5 h 18, donc en Z3. Elle reste à 161-163 sur les 20 km entre Saint-Genou et Chaponost. Sur les km 15 à 20, elle atteint 164, avec 42 % du temps en Z4 (revue de séance S48-4). *Jugement :* ce niveau n'est pas tenable sur 10-11 h. Le plan définit l'« allure ultra » « à la sensation », sans chiffre.
- **La cause probable du problème d'estomac (fait).** La revue de la SaintExpress l'écrit elle-même : il a mangé beaucoup pendant l'effort le plus intense, de nuit et dans le froid, et l'estomac a lâché deux heures plus tard. Le plan de saison, rédigé le 1er décembre, ne reprend pas cette leçon.
- **Une vraie force (fait).** La SaintExpress a été bien gérée dans la durée : 516 places gagnées, 31 min devant le temps médian des finishers. Le marathon en 3:45 montre un bon moteur. L'objectif de 10-11 h est réaliste (voir §7).

### 1.2 Le niveau de départ (S1 → S7)

**Fait.** Avant les courses, il courait ~64 km/sem en octobre. En novembre : 12 km la semaine qui suit Nice, puis 46 km, puis 54 km avec la SaintExpress, puis 10 km en S1. Le plan prévoit ensuite (hors bonus) : S2 32 km, S3 34, S4 28, S5 40, S6 44, S7 49. Cela représente 55 à 60 % de sa médiane 2026 en décembre, 70 % en S5 et 85 à 95 % en février.

**Jugement :**
- **S1-S2 : juste.** Après un marathon et 46 km de trail en 3 semaines, deux semaines faciles sans intensité sont la norme. La première touche de rythme (fartlek léger, 14/12) arrive 16 jours après la SaintExpress. La première vraie séance dure (test montée, 29/12) arrive un mois après. C'est conforme à la règle classique d'environ un jour facile par mile (1,6 km) couru en course.
- **S3-S4 : un peu prudent, mais du bon côté.** 34 et 28 km ne font presque rien perdre en deux semaines, et ce mois sert à installer le renfo (le premier a déjà sauté). Aucune correction obligatoire. Option : un footing bonus de 40' en S3 si S2 se passe sans douleur.
- **La vraie conséquence arrive en S5-S7.** Après un mois à ~26 km de moyenne, le plan remonte à 40-49 km (50-55 avec le bonus). Le rapport charge de la semaine / moyenne des 4 semaines précédentes (en km) vaut alors 1,54 en S5, puis 1,31 à 1,49 en S6 et 1,34 à 1,45 en S7 (sans puis avec le bonus). Au-delà de ~1,3-1,5, on considère couramment que le risque de blessure augmente. S5 dépasse aussi la règle n°2 du plan (+18 % par rapport à S3). Les volumes restent bas pour lui, donc ce n'est pas alarmant en soi. Mais ces trois semaines empilent aussi les nouveautés : test montée à RPE 9, premières côtes, pyramide en Z4 et passage au renfo lesté. → **Pas de bonus en S6-S7** (P3). Et ne pas s'inquiéter de l'alerte de charge que l'app affichera ces semaines-là.

**Verdict : bien calibré pour la récupération, un peu prudent en décembre, puis une remontée un peu raide en janvier.**

---

## 2. La charge S1-S18

| Sem | Lundi | Km (avec bonus) | Heures de course | D+ annoncé | Sortie longue | Écart de km vs dernière semaine de charge | Rapport charge semaine / 4 sem. précédentes (km)* |
|---|---|---|---|---|---|---|---|
| S1 | 30/11 | 10 | 1,2 | libre | 40' | — | 0,23 |
| S2 | 7/12 | 32 | 3,5 | libre | 1h15 | — | 1,05 |
| S3 | 14/12 | 34 | 3,6 | libre (SL 275 m) | 1h15 | +6 % | 0,96 |
| S4 | 21/12 | 28 | 3,0 | libre | 1h | allégée | 0,86 |
| S5 | 28/12 | 40 | 4,3 | 550 | 1h45 | +18 % vs S3 | **1,54** |
| S6 | 4/01 | 44 (50) | 4,8 | 650 | 2h | +10 % | **1,31** (1,49) |
| S7 | 11/01 | 49 (55) | 5,3 | 800 | 2h15 | +11 % | **1,34** (1,45) |
| S8 | 18/01 | 36 | 3,7 | 420 | 1h20 | −27 % (allégée + test 30') | 0,89 |
| S9 | 25/01 | 49 (56) | 5,4 | 950 | 2h15 | 0 % vs S7 | 1,16 |
| S10 | 1/02 | 51 (58) | 5,5 | 900 | 2h30 | +4 % | 1,15 |
| S11 | 8/02 | 53 (61) | 5,8 | 1 100 | 2h30 | +4 % | 1,15 |
| S12 | 15/02 | 38 | 4,2 | 650 | 1h45 | −28 % (allégée) | 0,80 |
| S13 | 22/02 | 51 (59) | 5,7 | 1 200 | 2h30 | −4 % vs S11 | 1,07 |
| S14 | 1/03 | 46 (51) | 5,0 | 750 | 2h15 (jeudi) | semi-allégée (EVG) | 0,95 |
| S15 | 8/03 | 50 (58) | 5,5 | 1 150 | 2h15 dont 2 × 10' | −2 % vs S13 | 1,06 |
| S16 | 15/03 | 24 | 2,5 | 400 | — | −52 % (mariage) | 0,52 |
| S17 | 22/03 | 39 (45) | 4,2 | 1 000 | reco 1h50 | −22 % | 0,91 |
| S18 | 29/03 | 22 + LUT 25 | ~5,5 | ~1 150 | LUT (~3 h) | affûtage + course | 1,18 |

\* Sans bonus (avec bonus entre parenthèses quand ça change). Novembre 2026 pris dans `HIST`. Ce rapport est un repère grossier : il ignore le D+ et l'intensité.

**Ce qui est bien (fait) :**
- **Le cycle 3 + 1 est respecté** : S5-S7 puis S8, S9-S11 puis S12, S13-S15 puis S16 (S14 semi-allégée à cause de l'EVG). Les semaines allégées baissent de 27-28 %, dans la règle du plan (−25 à −30 %).
- **Aucun saut dangereux de S8 à S18** : au plus +11 % en km et +18 à +23 % en D+ d'une semaine de charge à l'autre (la règle du plan autorise +20-25 % de D+).
- **Les tests sont bien placés** : tests montée n°1 et n°2 juste après une semaine allégée, test 30' en semaine allégée, boucle de référence au début de chaque cycle.

**Ce qui ne va pas :**
- **La charge cesse de progresser à la mi-février (fait).** Les semaines les plus chargées de chaque cycle font 49 → 53 → 51/50 km. Les heures de course : 5,3 → 5,8 → 5,7 → 5,5 h. La sortie longue : 2h15 → 2h30 → 2h30 → 2h15. Du 8 février au LUT (8 semaines), aucun indicateur de volume n'augmente. De S5 à S17, le plan fait 44 km/sem en moyenne (49 avec le bonus), contre **65 km/sem sur les mêmes semaines de 2026** (`HIST`). Seul le D+ augmente nettement : ~810 m/sem en moyenne, contre ~540 en février-avril 2026.
  *Jugement :* ce plateau de 8 semaines se défend pour un LUT en course B, et l'EVG comme le mariage l'imposent en partie. Mais c'est lui qui rend la marche du bloc 3 trop haute (§6). Une sortie longue de 2h45-3h en S13 suffirait à l'adoucir.
- **L'EVG (S14) n'allège pas vraiment la semaine.** Tout tient sur 4 jours : lundi EF + Renfo B, mardi seuil + Renfo A, mercredi EF, jeudi sortie longue 2h15 / 700 m. Cela fait ~90 % d'une semaine de charge, suivie de 3 jours qui ne sont pas du repos (sommeil court, alcool). *Jugement :* en pratique, S13, S14 et S15 forment trois semaines de charge. Et la semaine la plus intense de l'hiver tombe deux jours après l'EVG. En S15 s'additionnent les premières côtes longues en Z4, le premier renfo de phase 3 avec sauts et une sortie longue avec 2 × 10' à effort course. Le plan B existe (séance clé au mercredi) : **il devrait être la règle** (P2).
- **Le mariage (S16) est bien géré.** La semaine allégée tombe au bon endroit du cycle. Le dernier stimulus spécifique (urban trail, mardi 16) est bien placé, à 19 jours du LUT.
- **S17 est trop légère pour une course B.** Après la semaine du mariage (24 km), S17 ne fait que 39 km (−22 % par rapport à S15), puis vient l'affûtage de S18. Le LUT reçoit donc en pratique trois semaines de charge réduite (S16-S18), et S19 sera une semaine de récupération : **4 semaines de suite sous 47 km**, juste avant le bloc qui doit monter le plus. *Jugement :* S17 peut revenir à ~45-46 km (bonus inclus, footing du jeudi à 1h05) en gardant la reco de 1h50 le samedi 27 (P2).
- **Le D+ progresse vraiment de S5 à S11, puis il plafonne.** Il passe de 550 à 1 100 m/sem (×2, par marches de +18 à +23 %), puis reste entre 1 000 et 1 250 m jusqu'au LUT. Par km : 14 m/km en S5, 21-24 m/km en S11-S15, contre 10 m/km en 2026. C'est un vrai progrès, avec trois limites (fait) :
  1. 60 à 75 % du D+ de la semaine tient dans la seule sortie longue : si elle saute, la semaine perd l'essentiel de son D+.
  2. Seules 14 séances sur 113 ont un D+ chiffré : le D+ de la semaine est une intention, pas un objectif mesuré.
  3. En avril, 1 150 m par semaine, c'est moins de la moitié du D+ du Pilatrail en une journée.
  → Donner un D+ cible aux footings vallonnés et aux séances de côtes (P3).

---

## 3. L'intensité

**Fait.** Le plan compte une séance à RPE 6 ou plus par semaine (deux en S18 avec la course). Temps réellement dur dans le corps de séance :

| Semaine | Séance clé | Temps dur |
|---|---|---|
| S3 | Fartlek | 8' en Z3 |
| S4 | Côtes 6 × 20 s | 2' |
| S6 | Côtes 8 × 30 s | 4' |
| S7 | Pyramide | 16' en Z4 |
| S9 | Côtes 10 × 30 s | 5' |
| S10 | VMA 30/30 | 8' |
| S11 | Côtes 8 × 45 s | 6' |
| S14 | Seuil 3 × 8' | 24' |
| S15 | Côtes longues + sortie longue | 15' + 20' |
| S16 | Urban trail | 10' de montée |
| S17 | Reco | 30' à allure course |

Sur 4,5 à 5,8 h de course par semaine, cela fait **2 à 11 % du temps en zone dure**. En nombre de séances, c'est une sur quatre.

**La progression des séances clés :**
- **Côtes** : 6 × 20 s (S4) → 8 × 30 s (S6) → 10 × 30 s (S9) → 8 × 45 s (S11) → 6 × 2'30 (S15) → 5 × (2' de montée + 1' de descente) (S16) → LUT. **Logique et bien dosé** : de la force à la puissance, puis à la puissance qui dure, puis au spécifique. Les marches ont la bonne taille.
- **Le « moteur »** : fartlek en Z3 (S3) → pyramide en Z4 (S7) → VMA 30/30 (S10) → fartlek libre (S12) → seuil 3 × 8' (S14) → 2 × 10' dans la sortie longue (S15) → 30' à allure course (S17). Chaque qualité n'apparaît qu'une fois : c'est un échantillon plus qu'une progression.
  *Jugement :* c'est acceptable pour un hiver tourné vers l'ultra. La variété et la force comptent, et l'athlète demande des séances ludiques. Le resserrement final (24' → 20' → 30' d'effort continu, de S14 à S17) mène bien à l'allure de course. Point faible : avant S14, il n'y a aucun effort continu de plus de 4' en Z4. Pour une course de ~3 h courue en haut de Z3, une deuxième touche de seuil plus tôt rendrait S14 moins abrupt. Par exemple en S12 : 4 × 5' en Z3-bas de Z4 au lieu du fartlek « à la carte » (P3).
- **La VMA** (une seule séance, en S10) suffit. Pour la SaintéLyon, ce qui compte, c'est le seuil et la durée, pas la VMA.

**Une seule séance de qualité par semaine suffit-elle ? Oui, pour cet athlète et cette saison** (jugement) :
1. Son problème de 2026 était l'excès d'intensité : 36 % de qualité et de courses depuis juin.
2. Quatre sorties et deux renfos par semaine ne laissent pas la place à deux séances dures sans enfreindre la règle « jamais deux jours durs d'affilée ».
3. La sortie longue (D+, marche active, descente, nutrition) est en fait la deuxième séance clé, et les jeux du jeudi apportent le travail de technique et de vivacité.
En bloc 2, la sortie longue avec 2 × 10' (S15) et la reco (S17) ajoutent une deuxième touche d'intensité au bon moment. **À partir du bloc 3**, la séance clé doit passer au seuil en côte, à la marche active longue et à la descente.

**Placement à surveiller (macro).** En phase 2 du renfo (S7-S14), le Renfo A lesté du mercredi tombe entre la séance clé du mardi et les descentes techniques du jeudi : les cuisses travaillent trois jours de suite. Le plan corrige cela en phase 3, avec le Renfo A le mardi soir. On peut le faire dès S9 (P3).

---

## 4. Les fils rouges

| Fil | Progression de S1 à S18 (fait) | Continu ? | Prépare-t-il la suite ? (jugement) |
|---|---|---|---|
| **Sortie longue** | 40' → 1h15 → 1h45 (S5) → 2h (S6) → 2h15 (S7) → 2h30 (S10), puis 2h15-2h30 jusqu'à S15 → reco 1h50 → LUT (~2h50-3h) | Oui jusqu'à S10, puis plateau de 9 semaines | Suffisant pour le LUT. Trop court pour le Pilatrail (6 h 15-7 h) : il faudra +60 % de durée en 3-4 semaines. **Passer à 2h45-3h en S13.** |
| **D+** | 550 → 1 100 m (S11) → 1 200 (S13) → 1 000-1 250 | Oui jusqu'à S11, plateau ensuite | Suffisant pour le LUT. Pour le Pilatrail, il faudra le doubler en 4 semaines. |
| **Descente** | Jeu du jeudi : relâché (S2) → silencieux (S3) → fréquence → regard loin → escalier-relance → mix (S13) → descentes d'escaliers (S15, S17). Sorties longues avec 500-850 m de descente. S11 : « finir propre sur jambes fatiguées » | Oui, très bonne progression technique | La technique est posée. En revanche, aucune longue descente (1 000 m de dénivelé négatif ou plus) avant le bloc 3. Elle devra arriver tôt dans le bloc 3. Le renfo excentrique spécifique (prévu en juin) est à avancer à fin avril. |
| **Marche active** | Jeux S5 (escaliers en marche active) et S7 (« marche ou course ? »), consigne dans toutes les sorties longues | Dispersé | Le geste est installé. Il manque une séance de marche active longue en côte avant le Pilatrail (ex. 3 × 8-10' sur pente de 15 % ou plus). À vérifier au règlement 2027 : la SaintéLyon interdit d'habitude les bâtons ; la marche mains sur les cuisses du plan est donc la bonne technique. |
| **Nutrition** | 1 prise (S5) → 2 prises (S6-S9) → ~30 g/h + eau à heure fixe (S10) → une prise toutes les 40-45' (S11-S14) → produits du LUT (S15, S17) → 35-40 g/h au LUT | Oui, mais très lent | Ne prépare ni les 60 g/h annoncés pour le bloc 3, ni le vrai problème (manger quand la FC est haute, de nuit). Voir §7. |
| **Renfo** | B doux (S1) → phase 1 (S2-S6) → phase 2 lestée (S7-S14) → phase 3 lourde + sauts (S15-S17) → B seul (S18). 2 tours en semaine allégée | Oui, exemplaire | **Le meilleur fil du plan** : structuré, progressif, bien placé dans la semaine. À surveiller : la régularité (le premier renfo a sauté). Avancer l'excentrique spécifique pour le Pilatrail. |
| **Mesure** | Test montée ×3, boucle de référence ×4, test 30', bilans de cycle | Oui | Bien. Ajouter un suivi du temps et du D+ par semaine, pas seulement des km. |

---

## 5. Le LUT 25 km

**Fait.** L'app prévoit le LUT à 28 km / ~1 100 m / ~3h30 (séance 66-6), et la semaine S18 affiche 50 km. La consigne découpe la course en trois parties : km 0-8, 8-20 et 20-28. Le ravito prévoit un gel toutes les 40' jusqu'à 2h40 (4 gels), soit 35-40 g/h, et une première estimation de 3 h à 3h30.

**Durée estimée (calcul).** On utilise le km-effort : km + D+/100. Le Trail Déraille, 23,3 km / 957 m, fait 32,9 km-effort, couru en 2:52 en juillet. Le LUT, 25 km / ~1 050 m, fait ~35,5 km-effort, soit ~3h05 au même rythme. Le parcours est plus roulant (bitume) mais il y a des escaliers et des bouchons. Estimation : **~2h45-3h10**, à affiner après la reco.

**Ce que le 25 km change (jugement) : peu de chose, mais il faut le corriger dans l'app.**
- **La préparation reste adaptée** : sortie longue max de 2h30 (80-90 % de la durée de course), reco de 1h50 dont 30' à allure course, côtes longues, urban trail, escaliers.
- **Fiche de course** : corriger la distance et la durée. Découper la course par le temps plutôt que par les km : 0-50' en dedans, 50'-2h10 à ton allure, de 2h10 à l'arrivée tu te lâches. Ou par repères du parcours dès que la trace est publiée. Sur 25 km, le découpage km 20-28 laisserait un dernier tiers de 5 km, pas de 8.
- **Nutrition** : 3 prises (40', 1h20, 2h) et un gel de secours ; la 4e prise (2h40) tomberait à l'arrivée. Profiter du LUT pour monter à ~45 g/h (gel + boisson) : apprendre à manger pendant un effort intense sert directement le chantier « estomac ».
- **Volume** : S18 passe à ~47 km au lieu de 50. Récupération de 2-3 jours au lieu de 3 (règle d'un jour par 10 km).
- **Affûtage** : inchangé.

**Le plan sacrifie-t-il trop au LUT ? Globalement non.** Le contenu du bloc 2 (puissance en côte, seuil, escaliers, descentes) sert aussi le Pilatrail et la SaintéLyon. Le LUT est la seule course où il se lâche, ce qui est cohérent avec les anti-objectifs. Le coût réel, c'est la durée de la charge réduite : S16 (mariage), S17, S18 et S19 (récupération) font 4 semaines sous 47 km. Pour une course B, une semaine d'affûtage suffit : **remonter S17 à ~45 km** (P2). En revanche, il ne faut rien retirer : la reco et la séance urban trail sont les deux meilleures séances spécifiques du plan.

---

## 6. Le bloc 3 en 7 semaines (lundi 5 avril → dimanche 23 mai)

### 6.1 Ce qui est demandé

**Point de départ (fait).** La dernière semaine de charge (S15) fait 50 km, 5,5 h et 1 150 m D+, avec une sortie longue de 2h15 (2h30 au mieux en S10-S13) et une nutrition à 35-40 g/h. Le plan de saison, écrit pour 8 semaines, vise pour le bloc 3 : 65 → 80 km, 1 500 → 2 200 m D+, sortie longue de 4 h, descentes et 60 g/h.

**Calculs :**
- La règle n°2 du plan (+10 % de volume par rapport à la dernière semaine de charge) mène de 50 à 55, 60 puis 66 km en trois semaines. **80 km est impossible dans ce bloc sans enfreindre la règle.**
- Avec 65 km dès la reprise (S20), après 4 semaines à 35 km de moyenne (S16-S19), le rapport charge de la semaine / 4 semaines précédentes vaudrait **1,88 en S20** puis 1,56 en S21. 80 km serait aussi la plus grosse semaine de sa vie (record 2026 : 89 km), à 2-3 semaines d'une course B.
- Et les km ne disent pas tout : le D+, et surtout la descente (le travail excentrique des quadriceps), augmentent bien plus vite que les km.

**Durée estimée du Pilatrail (calcul, 42 km + 2 400 m = 66 km-effort).** ~6h15 au rythme de la SaintExpress (5:42 par km-effort, de nuit), ~7h au rythme du Gypaète (6:24 par km-effort). **6 h 15 à 7 h : plus long que tout ce qu'il a couru.**

### 6.2 Est-ce faisable sans risque ?

**Oui, à cinq conditions (jugement) :**
1. **Viser 58-60 km au pic, pas 80.** Le travail spécifique viendra du D+ (×1,8) et de la durée de la sortie longue (×1,8).
2. **Partir d'un hiver un peu plus long** : sortie longue de 2h45-3h en S13, et S17 en semaine complète. Avec S17 à 46 km, le rapport de charge de l'esquisse ci-dessous reste entre 1,23 et 1,33 (contre 1,36-1,39 si S17 reste à 39 km).
3. **Découper le bloc en 1 semaine de récupération, 4 semaines de charge et 2 semaines d'affûtage.** Plus court serait risqué pour 6-7 h de montagne. Plus long volerait une semaine de charge.
4. **Faire une grosse descente au moins 3 semaines avant la course.** Les quadriceps s'adaptent après la première grosse séance de descente : les courbatures des descentes suivantes sont bien moindres pendant plusieurs semaines.
5. **Courir le Pilatrail comme une course B avec consigne** : allure d'endurance, FC plafonnée, ravito testé, objectif « finir avec des jambes dans les descentes ».

### 6.3 Esquisse macro

| Semaine | Dates | But | Volume | D+ | Sortie longue | Séance clé |
|---|---|---|---|---|---|---|
| **S19** | 5 → 11 avril | Récupérer du LUT ; bilan du bloc 2 (mar. 6/04) | ~28-32 km · ~3h30 | 300-500 m | 1h30 en Z2, vallonnée (dim. 11) | Aucune. Lundi-mardi : marche. Mercredi : 30' en Z1. Jeudi : Renfo A en 2 tours, sans sauts. |
| **S20** | 12 → 18 avril | Reprise trail : D+ en volume, marche active | ~45-47 km · ~5h45 | ~1 350 m | 2h45-3h, ~1 000 m, 50 g/h | Côtes longues mixtes 5 × 4' (pente 8-15 %, en courant puis en marche active, Z3-bas de Z4). Test montée n°3 ce mardi s'il n'a pas été fait en S18. |
| **S21** | 19 → 25 avril | Charge 1 : la descente | ~50-52 km · ~6h30 | ~1 650 m | 3h15, ~1 300 m (Monts du Lyonnais), 60 g/h | Séance de descente : 6 × 3' de descente rapide sur sentier, remontée en marche active (~500-600 m de descente au total). |
| **S22** | 26 avril → 2 mai | Charge 2 : la plus longue, reco du Pilatrail | ~56-58 km · ~7h30 | ~2 000 m | **4 h de reco sur le tracé** (sam. 1er mai, férié), ~1 600 m, menu de course à 60-70 g/h | Seuil en côte 3 × 10' (Z3-bas de Z4, pente de 4-6 %), mardi. |
| **S23** | 3 → 9 mai (Ascension jeu. 6) | Pic spécifique : enchaîner sur jambes fatiguées | ~58-60 km · ~7h45 | ~2 100 m | **Week-end choc** : 3 h (~1 200 m), puis le lendemain 1h45-2h (~700 m) avec une fin en descente technique | Le week-end choc tient lieu de séance clé. Mardi : footing + 6 × 20 s en côte. |
| **S24** | 10 → 16 mai | Début d'affûtage (−30 %) | ~40-42 km · ~5h | ~1 100 m | 2 h, ~800 m : dernier test du matériel et du menu | 5 × 3' en côte à effort Pilatrail + 10' de descente propre. |
| **S25** | 17 → 23 mai (lun. de Pentecôte 17) | Semaine de course | ~18-20 km + **Pilatrail** | ~300 m + ~2 400 m | **Pilatrail, dim. 23 mai, 8 h** (estimé 6h15-7h) | Mardi : 4 × 2' en Z3 en côte. Renfo B au plus tard jeudi 20 (J-3). |

**Comment lire l'esquisse :**
- **Marches de charge.** Par rapport à S15 (1 150 m), le D+ monte de +17 %, +22 %, +21 % puis +5 % : c'est dans la règle du plan. Les km montent d'environ 10 % par semaine. Rapport de charge (km) : 1,25 en S20, 1,23 en S21, 1,33 en S22, 1,29 en S23, si S17 est remontée à 46 km.
- **Renfo.** Phase 3 jusqu'à S21. Dès S22, passage à l'excentrique spécifique (step-down lent lesté, squat excentrique en 5 s, fentes descendantes), sans attendre juin. Renfo A en 2 tours en S24, Renfo B seul en S25.
- **Nutrition.** 50 g/h en S20, 60 g/h en S21-S22, puis le menu de course à 60-70 g/h avec du solide salé en S23. Règle : on mange quand la FC est sous ~150 (sur le plat, en marche).
- **Garde-fous.**
  - Douleur au-dessus de 3/10 ou jambes lourdes le lundi de S21 : refaire S20, supprimer S23 et faire de S22 le pic.
  - Reco du 1er mai impossible : 4 h dans les Monts du Lyonnais, avec la plus longue descente disponible.
- **À mettre à jour.** Le Pilatrail doit entrer dans la liste des courses de l'app (`RACES`). Le bloc 3 couvre S19-S25, et le bloc 4 démarre le 24 mai (10 semaines au lieu de 9).

---

## 7. La suite jusqu'à la SaintéLyon (blocs 4 à 7)

**L'architecture est saine (jugement).** La durée des efforts les plus longs monte comme un escalier : LUT ~3 h (avril) → Pilatrail 6-7 h (mai) → grosse journée de 8-9 h (juillet) → UBVT ~6 h (septembre) → reco de nuit de 5-6 h (octobre) → SaintéLyon 10-11 h (novembre). Chaque marche ajoute 20 à 40 % de durée, et la dernière +25 % par rapport à la grosse journée. Les courses sont hiérarchisées, l'été a un but, les récupérations sont prévues, les week-ends chocs et la nuit ont leur fil, et le matériel est figé avant l'UBVT. L'erreur de l'automne 2026 (trois pics sans hiérarchie) est évitée.

**Le volume (80-90 km/sem au pic) et la durée des efforts suffisent-ils ? Oui pour finir en 10-11 h (jugement).**
- **Fait.** La SaintExpress emprunte la fin du parcours de la SaintéLyon (Saint-Genou, Soucieu, Chaponost, Lyon). Il a couru ces ~46 km en 5:30, frais, à FC 158. Si le tracé 2027 reprend celui de 2026, il reste une première partie de ~34 km et ~1 250 m D+, la plus montante, qu'il ne connaît pas.
- **Projection.** Cette première partie en 4h00-4h20 avec une FC plafonnée, puis la seconde partie 15 à 20 % plus lente qu'en 2026 (jambes fatiguées) : 6h20-6h35. **Total : 10h20-11h.** L'objectif est bien placé.
- **Ce qui décidera de la course, ce n'est pas le volume**, mais trois choses : la tenue des quadriceps dans la seconde moitié (descentes vers Soucieu, Beaunant, Sainte-Foy, escaliers de fin), une allure maîtrisée en première moitié, et l'estomac.

**Ce qu'il faut corriger ou ajouter :**
1. **Chiffrer l'allure ultra.** Le plan la définit « à la sensation ». Proposition à recaler après le test 30' : FC au plus ~150 sur le plat, au plus 158-160 en montée (son seuil de marche), jamais en Z4 avant le km 50. À appliquer dès le Pilatrail, puis à la grosse journée, à l'UBVT et à la reco.
2. **Le fil nutrition ne répond qu'en partie à la leçon de la SaintExpress.** Le plan prévoit 60 g/h au bloc 3, 80-90 g/h aux blocs 4-5 et la validation à l'UBVT : il traite la quantité. Il manque :
   - (a) un bilan écrit de la SaintExpress (quoi, combien par heure, à quelle FC, quand l'estomac a lâché), à faire maintenant, tant que c'est frais ;
   - (b) un entraînement progressif de l'estomac dès l'hiver (45-50 g/h à partir de S13) ;
   - (c) une règle « on mange quand la FC est basse » ;
   - (d) des sorties longues de nuit avec le vrai menu (chaud, salé, solide) dès l'été, une par mois à partir de juillet (départ 21-22 h), et pas seulement à partir de septembre ;
   - (e) un objectif réaliste : 80-90 g/h de nuit, c'est ambitieux. Mieux vaut viser la quantité qu'il tolère à coup sûr (souvent 60-75 g/h) plutôt qu'un chiffre.
3. **Faire la reco de nuit sur la première partie du parcours** (Saint-Étienne → Saint-Genou ou Sainte-Catherine), qu'il ne connaît pas. La limiter à ~40 km / 5-6 h à l'allure ultra.
4. **Encadrer l'automne chargé.** L'UBVT (25 septembre) et la reco (16 octobre) sont à 3 semaines d'écart, et le pic de volume suit. C'est tenable si les deux sont courus à l'allure ultra. Mais son historique (36 % de km durs, la SaintExpress à FC 158) montre un risque de les courir trop vite. Écrire la consigne avec une FC moyenne maximale (ex. 150 au plus à l'UBVT).
5. **Préparer le vrai terrain.** La SaintéLyon est roulante (~30 m D+/km contre 57 au Pilatrail), avec beaucoup de chemins et de route, et elle finit en descente vers Lyon (plus de descente que de montée). Le bloc 6 doit contenir des sorties longues roulantes à l'allure ultra, pas seulement de la montagne, et des descentes sur bitume et escaliers sur jambes fatiguées (le plan le prévoit en partie).
6. **Avancer les week-ends chocs** au bloc 3 (Ascension), au lieu d'attendre le bloc 5.
7. **Affûtage du bloc 7.** Trois semaines à −35 % puis −50 %, c'est un peu long et profond pour une base de 80-90 km. Proposition : −20 % (avec une dernière sortie longue de 3 h à J-20), puis −40 %, puis −60 % la semaine de course (P3).

---

## 8. Les risques majeurs et ce qui manque

| # | Risque | Pourquoi (fait / jugement) | Probabilité · gravité | Parade |
|---|---|---|---|---|
| 1 | **Surcharge à l'entrée du bloc 3 (avril)** | Mars creux (EVG, mariage, affûtage, récupération), bloc raccourci et cibles du plan de saison (65-80 km) : rapport de charge de 1,9. Blessures typiques : quadriceps (courbatures sévères après la première grosse descente), Achille et mollets (sauts, côtes, escaliers), genou (descentes d'escaliers). | Élevée si le plan de saison est appliqué tel quel · grave (peut coûter le Pilatrail et l'été) | Esquisse §6.3, S13 et S17 renforcées |
| 2 | **Pilatrail mal préparé pour la durée** | Sortie longue de 4 h au maximum pour 6-7 h de course, peu de longues descentes avant mai. Risque de finir en subissant les descentes, ce qui est l'anti-objectif. | Moyenne · moyenne | Reco du 1er mai, week-end choc, consigne prudente |
| 3 | **L'estomac** | Le défaut identifié à la SaintExpress n'est pas traité à la racine (intensité + nuit + froid). | Élevée sans travail · peut coûter 1 h ou plus sur la SaintéLyon | P1 n°2 |
| 4 | **L'allure** | Aucun plafond chiffré, et une tendance historique à courir dur (36 % de km durs, SaintExpress en Z3). | Moyenne · grave sur 10-11 h | P1 n°3 |
| 5 | **Régularité du renfo** | Le premier renfo a sauté. Le plan compte dessus pour tenir les descentes (84 kg, 2 400 m de descente sur la SaintéLyon). | Moyenne · moyenne | Bilan du bloc 0 (27/12) : 6 renfos sur 7 au minimum |
| 6 | **La vie** | EVG, mariage, week-end de Pâques le jour de la reco LUT (sam. 27 mars), dates des vacances d'été (pour la grosse journée) encore inconnues. Le bloc 3 n'est pas encore écrit. | Moyenne · faible si anticipé | Écrire le bloc 3 avant fin mars ; vérifier le samedi 27 mars |

**Ce qui manque dans le plan :**
- Les vraies dates et les vrais formats : LUT 25 km (et non 28), Pilatrail le 23 mai (et non le 29). Le Pilatrail n'est pas dans la liste des courses de l'app.
- Un suivi de la charge en temps et en D+ : l'app suit les km.
- Une allure ultra chiffrée, avec un plafond de FC.
- Un protocole nutrition : bilan de la SaintExpress, entraînement progressif de l'estomac, répétitions de nuit.
- Des week-ends chocs avant septembre.
- Un renfo excentrique avancé pour le Pilatrail.
- Un choix de course de repli si le Pilatrail est complet (le plan le mentionne, sans trancher).
- *Hors de mon périmètre, à signaler aux agents B/C* : ~390 km de footings sont prévus sur les Novablast 5 V, la paire « courses » selon les conventions de l'athlète. Elle a 253 km aujourd'hui, elle en aurait ~690 au LUT.

---

## Recommandations classées par priorité

### P1 — À corriger avant le bloc concerné

1. **Réécrire les cibles du bloc 3 pour 7 semaines** — S19-S25, à écrire avant le bilan du 6 avril (idéalement fin mars).
   - Pic à 58-60 km et ~2 100 m D+, au lieu de 65-80 km.
   - Sortie longue : 2h45 → 3h15 → 4 h (reco du Pilatrail le 1er mai) → week-end choc de l'Ascension.
   - Une séance de descente en S21, le renfo excentrique dès S22, 2 semaines d'affûtage.
   - Détail dans l'esquisse §6.3.
2. **Mettre la nutrition au niveau de la leçon de la SaintExpress** — à lancer maintenant (S2-S3) pour le bilan.
   - Bilan écrit de la SaintExpress.
   - Dès S5 : dans toutes les sorties longues, manger quand la FC est sous ~150 (sur le plat ou en marche).
   - Montée progressive des glucides : 40 g/h en S10-S11, 45-50 g/h de S13 à S17 et au LUT, 60 g/h au bloc 3, 70-80 g/h en été.
   - Une sortie longue de nuit par mois avec le menu de course dès juillet.
3. **Chiffrer l'allure ultra** au bilan du 24 janvier, après le test 30' (S8). Fixer un plafond de FC sur le plat et en montée, à appliquer aux sorties longues de plus de 3 h, au Pilatrail, à la grosse journée, à l'UBVT et à la reco de nuit.
4. **Corriger les faits dans le plan et dans l'app :**
   - LUT 25 km en S18, avant le bilan pré-LUT du 28/03 : distance, durée ~2h45-3h10, découpage par le temps, 3 prises + 1 de secours, semaine à ~47 km.
   - Pilatrail le dimanche 23 mai, dans la liste des courses de l'app et dans le plan de saison, avant S19 : bloc 3 de 7 semaines, bloc 4 à partir du 24 mai.

### P2 — À améliorer

5. **S13 (sortie longue du 28/02)** : 2h45-3h et ~1 000 m D+, soit une semaine de ~55-57 km (+5 à 8 % par rapport à S11). C'est le pont vers la durée du Pilatrail.
6. **S15 (8-14/03)** : le plan B devient la règle après l'EVG. Lundi et mardi en Z2, côtes longues et premier Renfo A de phase 3 le mercredi.
7. **S17 (22-28/03)** : semaine complète à ~45-46 km (bonus inclus, footing du jeudi à 1h05), reco inchangée.
8. **Suivi de la charge** : suivre le temps et le D+ de chaque semaine, pas seulement les km. Donner un D+ cible aux footings vallonnés et aux côtes. Faire les bilans de bloc en heures et en mètres de D+.
9. **Bloc 3** : séance de descente dédiée en S21, renfo excentrique en S22, week-end choc en S23 (inclus dans l'esquisse).
10. **Automne** :
    - Reco de nuit sur la première partie du parcours (~40 km, 6 h au plus).
    - Consigne de FC pour l'UBVT.
    - Une sortie de nuit par mois à partir de juillet.

### P3 — Confort

11. **S6-S7** : pas de bonus (le rapport de charge atteint 1,45-1,5 avec le bonus).
12. **S3** : un footing bonus de 40' si S2 se passe sans douleur.
13. **S18** : déplacer le test montée n°3 au mardi 13 avril (S20). À J-5, faire 3 × 2' à RPE 7 (le repli déjà prévu par le plan).
14. **S12** : remplacer le fartlek « à la carte » par 4 × 5' en Z3-bas de Z4, pour une deuxième touche de seuil avant S14.
15. **S9-S14** : Renfo A le mardi soir dès la phase 2 (jour dur vraiment dur).
16. **Bloc 7** : affûtage à −20 / −40 / −60 % plutôt qu'à −35 / −50 %.
17. **S17** : vérifier que le samedi 27 mars (week-end de Pâques) est libre pour la reco du LUT.

---

## Annexe — Méthodes de calcul

- **Rapport de charge (km)** = km de la semaine ÷ moyenne des km des 4 semaines précédentes. Sans bonus sauf mention. Novembre 2026 pris dans `HIST` (61,3 · 12,1 · 46,0 · 53,8 km). C'est un repère grossier : il ignore le D+, la descente et l'intensité.
- **km-effort** = km + D+ (en m) ÷ 100. Pour le Pilatrail : 42 + 24 = 66. Rythmes de référence : SaintExpress 57,8 km-effort en 5:29:49 (5:42 par km-effort) ; Gypaète 46,4 en 4:57 (6:24) ; Déraille 32,9 en 2:52 (5:14).
- **Moyennes 2026** : `HIST` (46 semaines ISO S1-S48 ; S37-S38 absentes) et `MONTHLY` (course à pied seule, sans randonnée ni vélo). Mêmes semaines que S5-S17 en 2026 : 65,4 km/sem de moyenne. D+ février-avril 2026 : ~540 m/sem.
- **Temps dur** = durée du corps de séance en Z4-Z5 (ou à effort course), hors échauffement et retour au calme, lue dans `dump_week.py`.
