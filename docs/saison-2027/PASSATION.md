# Passation — charger le plan 2026-2027 dans l'app

*Rédigé le 1er décembre 2026, à la fin d'une conversation de planification. À lire en entier par la conversation qui fait le chantier.*

## Ce que Loïc demande

Charger dans l'app **toutes les séances du nouveau plan, de S1 (30 nov. 2026) au LUT (4 avril 2027)**, sur le même modèle que les séances existantes : fiche complète (objectif, structure, bénéfices, vigilance, coach, segments) et **fichier Garmin `.fit` téléchargeable** pour les séances clés.

**Contrainte de Loïc :** ne rien écrire dans son Google Agenda.

## Les sources du plan (dans ce dossier)

| Fichier | Contenu |
|---|---|
| `plan-de-saison.md` | Le plan macro : objectif SaintéLyon 80 km (fin nov. 2027, 10-11 h), blocs 0 à 7, calendrier des courses, règles du coach, fils rouges |
| `seances-S1-S8.md` | Détail des séances du 30 nov. au 24 janv. + zones, lexique, conventions |
| `seances-S9-S18.md` | Détail du 25 janv. au LUT (4 avril), mariage et EVG intégrés, consigne de course LUT |
| `renfo.md` | Programme de renforcement : Renfo A (force, ~20-25 min) et B (gainage, ~15 min) en circuit, phases 1 → 3 |

Ce plan a été relu par deux agents indépendants (vérificateur, puis entraîneur trail) et corrigé. **Le contenu des séances est validé : on le transpose, on ne le réécrit pas.**

## Correspondance des semaines

| Plan | Dates | Semaine ISO | Phase |
|---|---|---|---|
| S1 → S4 | 30 nov. → 27 déc. 2026 | 2026-W49 → W52 | Bloc 0 · Récupération & fondations |
| S5 | 28 déc. → 3 janv. | 2026-W53 | Bloc 1 · Construction générale |
| S6 → S14 | 4 janv. → 7 mars 2027 | 2027-W01 → W09 | Bloc 1 (suite) |
| S15 → S18 | 8 mars → 4 avril 2027 | 2027-W10 → W13 | Bloc 2 · Spécifique LUT |

Les S49 à S53 actuelles de `src/gen.py` (phase `regen`, « Régénération fin de saison ») sont **remplacées**. Logs existants à préserver : jusqu'à S48 (`src/logs/S48-4.json` est la SaintExpress).

## Ce qui bloque techniquement : l'app ne connaît que 2026

Relevé dans le build 310 (à revérifier) :
- `src/gen.py` `date_for()` : `_dt.date.fromisocalendar(2026, weeknum, …)` → année en dur, plante au-delà de W53.
- `src/app.js` `_curWeek()` : ancre « 9 mars 2026 = S11 », garde-fou `wk>=1&&wk<=53` sinon repli sur 26.
- `src/app.js` : plusieurs `isoWeek(new Date())` (lignes ~104, 106, 504, 607, 652, 712, 875, 1181) pour trouver la semaine courante → renverront 1, 2… en janvier 2027.
- `src/genfit.py` `build_all()` : `if not (25<=int(wk)<=53): continue` ; slugs `.fit` connus limités (`NAME`), cibles d'allure `SP_*`.
- `PHASES`, `META`/`SEMAINES`, `RACES` (ajouter **LUT** 2027-04-04 (date confirmée, 25 km), **Pilatrail** 2027-05-23 et **SaintéLyon** ~2027-11-27 (non officielle) : fait au build 318), `RACE_DATES`, et `src/datamap.py` pour toute nouvelle donnée.
- Libellés « 2026 » (`SAISON2026`, « Ton année 2026 », heatmap) : hors périmètre, à laisser.

**Recommandation (à confirmer après lecture du code) :** numérotation interne **continue** (S54 = semaine du 4 janv. 2027, … S66 = semaine du LUT) pour éviter toute collision avec les semaines 2026 quand 2027 atteindra W24, et une seule fonction « date → semaine du plan » utilisée partout à la place de `isoWeek(new Date())`. Affichage : à proposer à Loïc.

## Décisions déjà prises (ne pas rouvrir)

- **Zones de FC : celles de l'app font foi** (FCmax 192 · Z1 < 134 · Z2 134-154 avec footings ≤ 150 · Z3 154-167 · Z4 167-177 · Z5 177-192 ; `ZONES_FC` dans gen.py). Les fichiers du plan donnent des FC issues des zones Strava estimées par l'âge (Z2 120-148, etc.) : **les convertir** vers les zones de l'app. Allure EF : celle de l'app (5:50-6:25/km). Le test 30' du 21/01 sert à affiner le seuil.
- 4 séances de course par semaine + 1 bonus optionnel ; renfo 2×/sem en circuit court ; jours précis tels qu'écrits dans le plan (ils ne suivent pas toujours `assign_days`, ex. fartlek S3 le lundi 14/12, test 30' le jeudi 21/01, sortie longue S14 le jeudi 4/03) : il faudra pouvoir fixer le jour d'une séance.
- Événements : EVG 5-7 mars (S14), mariage 19-21 mars (S16), pas de voyage de noces.
- Tests : montée de référence 29/12, 23/02, 30/03 ; test 30' 21/01 ; boucle de référence 28/12, 25/01, 22/02, 29/03.

## Points encore ouverts (à demander à Loïc au bon moment)

- Renfo A du mardi 16 mars (3 jours avant le mariage) : garder la version allégée ou passer en Renfo B.
- Date officielle du LUT (et du Pilatrail, de l'UBVT, de la SaintéLyon 2027).
- Affichage des numéros de semaine 2027.

## Découpage proposé (suivre CLAUDE.md : estimation avant, compte rendu de dérive après)

1. **PR 1 — code « multi-saison »** (non DATA_ONLY → l'annoncer à Loïc avant fusion) : dates et semaine courante au-delà de 2026, `genfit.py` sur toute la plage, tests de régression. Sans changer les données.
2. **PR 2 — données** : nouvelles phases, 18 semaines, séances (nouveaux constructeurs si besoin : côtes courtes, pyramide, fartlek, test montée, test 30', urban trail, sortie longue trail, renfo A/B, reco LUT, LUT), `.fit` des séances clés, LUT et SaintéLyon dans `RACES`, CHANGELOG + build incrémenté.
3. Vérification complète (`build.py`, `preflight.py`, `validate_data.py`, `test_regression.py`, `release.py` sans `--push`), une relecture indépendante à la fin.
