# CLAUDE.md — Contexte Running PWA

## ⚠ À lire en premier
1. **Enrichir après une séance** : suivre **docs/ENRICHISSEMENT.md** (circuit complet : Strava → `src/gen.py` → build → branche → PR → fusion). Une séance = une petite PR de données.
2. **Apprendre des erreurs** : avant tout push, lancer après le build `python scripts/preflight.py` (et `python scripts/release.py` pour la porte complète, **sans `--push`**). Un échec critique = **ne pas pousser**. Le détail de chaque leçon est dans **docs/LESSONS.md** ; quand une nouvelle erreur survient : la corriger, la consigner, et si elle est mécanisable ajouter un check à `scripts/preflight.py` (et sa copie `src/preflight.py`).
3. Documentation technique détaillée : docs/TECHNICAL.md (en partie historique : le pipeline à jour est décrit ici et dans ENRICHISSEMENT.md). Contexte produit : **PRODUCT.md** ; système de design : **DESIGN.md**.

## Identité
**App** : Running PWA — suivi de saison de course à pied pour Loïc Entzmann (installée sur l'écran d'accueil de l'iPhone via Safari, hors App Store)
**Repo** : entzmannloic-blip/Running (GitHub Pages ; `Labfact/running` y redirige) — le build publié se lit dans `data/meta.json`
**Accès GitHub** : `gh` connecté (compte `entzmannloic-blip`). Aucun token dans le dépôt.
**Coach IA intégré** : retiré (octobre 2026). Le coaching se fait dans Claude après chaque séance.

## Athlète
- **Loïc Entzmann** · Lyon · M0 (30-34) · 84 kg
- FCmax 192 · Z2 134-154 bpm (footings prescrits à FC ≤ 150) · Seuil marche ~160 bpm
- **Courses à venir** : LUT 25 km (4 avr. 2027) · Pilatrail 42 km (23 mai 2027) · SaintéLyon 80 km (27 nov. 2027). Courues en 2026 : Trail Déraille, Run In Lyon (1:52:30), Marathon de Nice (3:45:26), SaintExpress (5:29:49)

## Règles absolues (voir docs/TECHNICAL.md §14 pour le détail historique)

1. **Directement en production** (décision de Loïc, 30/10/2026 : les maquettes coûtaient trop de tokens) — une feature visuelle part directement en code, dans une PR fusionnée de façon autonome (règle 6) ; on ajuste sur l'iPhone après fusion si besoin. Plus d'artifact POC sauf demande explicite
2. **Build** : `python src/build.py` (gen + assemble + `node --check`). Un échec = STOP, ne jamais pousser
3. **CHANGELOG obligatoire** — Incrémenter le build ET ajouter une entrée en tête de `CHANGELOG` dans `src/gen.py` avant chaque push
4. **Fichiers générés** — `index.html`, `sw.js` et `data/*.json` sont **produits par le build** : ne jamais les éditer à la main, toujours les committer avec les sources modifiées (le job `verify` refuse un décalage)
5. **Chaussures** — `Strava:get_gear` après chaque log de séance → `gear_total_distance` dans le fichier d'entrée de `scripts/log_seance.py`, qui met à jour `GEAR` et `src/strava_reference.json` → rebuild
6. **Livraison par pull request** — branche depuis `main` à jour, PR, contrôle GitHub `verify` vert, fusion `--squash`. **Fusion autonome** (décision de Loïc, 9/12/2026) : toute PR, données ou code (app.js, CSS, scripts, workflows), se fusionne sans lui demander dès que le build, le preflight, les tests et `verify` sont verts ; le compte rendu final dit ce qui a été fusionné (numéro de PR, build). Un contrôle rouge = pas de fusion
7. **⚠️ Emojis dans gen.py** — Ne jamais écrire un emoji via paire de surrogates (ex. `👍`) en Python. Utiliser le caractère littéral ou `\U0001F44D`. Si gen.py est vidé : le restaurer depuis `git` (`git checkout -- src/gen.py` ou le dernier commit)

8. **KPI : une seule définition par notion** (audit du 31/12/2026, 22 erreurs malgré des contrôles verts) — `realise.nature` (`facile`, `soutenue`, `qualite`, `course`), posée par `_nature_seance()` dans gen.py et reprise par `_nature()` dans app.js ; `_facileRoute()` pour toute allure facile. Ne jamais recréer une regex de type de séance, écrire une année, une course ou un résultat en dur, ni recopier un record : `SAISON_AN`/`MONTHLY` (année la plus récente courue), `RECORDS_PERF`, `SAISON_EFF`, les objectifs et les trophées sont calculés. Tout nouveau KPI affiché s'ajoute à `scripts/audit_affichage.py`, qui le recalcule à part et simule le mois de janvier suivant

## Pipeline build (portable — Windows, Linux, CI)
Depuis la racine du dépôt :
```bash
python src/build.py            # build/ (copie de src/) → gen.py → assemble.py → node --check → écrit index.html, sw.js, data/*.json
python src/build.py --check    # n'écrit rien : échoue si les fichiers committés ≠ résultat du build (rejoue BUILT_ON)
python src/build.py --stage    # construit seulement build/site/ (tests)
python scripts/preflight.py    # contrôles statiques (après le build)
python scripts/validate_data.py     # format des data/*.json
python scripts/test_regression.py   # tests runtime (Playwright + Chromium)
python scripts/audit_affichage.py    # KPI affichés recalculés à part + passage d'année simulé
python scripts/capture_reference.py --check   # captures de référence des 4 vues (local, après un changement d'interface)
python scripts/release.py      # porte complète (audits Strava, Cockpit…) — ne jamais ajouter --push
```
- Dossier de travail : `build/` (ignoré par Git), surchargeable par `RUNNING_WORK`. Chemins centralisés dans `src/paths.py`. Sous Windows, définir `PYTHONUTF8=1` pour lancer preflight et les tests à la main.
- **Reproductibilité** : `gen.py` calcule l'ACWR « à aujourd'hui » ; la date de build est enregistrée dans `data/meta.json` (`BUILT_ON`) et rejouée par `--check` (variable `RUNNING_TODAY`).
- Sortie attendue de gen.py : « Semaines: 43 | Séances: 237 » (S24 → S66, depuis le build 313 ; preflight L06 vérifie que les semaines se suivent).
- Les copies `src/preflight.py` et `src/release.py` doivent rester identiques à `scripts/` (l'ancien `release.py` les référence) ; consolidation à prévoir.

## Fichiers clés
- `src/gen.py` — **données** : plan, séances, chaussures, dossiers, palmarès, CHANGELOG (génère `data.json`)
- `src/saison2027.py` — séances de la saison 2026-2027 (S49 → S66), importées par gen.py ; champs propres : `jour` (jour fixé), `fitslug`, `nutri`, `chaussure`. Fichiers `.fit` : lancer `python genfit.py` dans `build/` après le build puis copier `build/fit_out/S<n>-*.fit` dans `fit/`
- `src/datamap.py` — quelles données vont dans quel fichier `data/*.json` (chargés au démarrage : plan, seances, historique, meta ; changelog à la demande)
- `src/assemble.py` — produit `site/index.html` (page + CSS + script de démarrage) et `site/data/*.json`
- `src/app.js` — toute la logique JS (servi tel quel à `src/app.js`)
- `src/css.txt` (tokens `:root` + `@font-face` + base), `src/fonts/` (Barlow Semi Condensed 700 et 800, copiées dans le site et le pré-cache par `build.py`), `src/css_extra.txt` (CSS features), `src/body.html` (vues + barre de navigation)
- Guide de renfo (build 322, `RF` en fin de `app.js`) : clé `exo` sur chaque exercice de `_RA`/`_RB` (`src/saison2027.py`) → animation (`RF._P`) ; clé `guide` {tours, recup, echauf} posée par `_guide()` seulement si tout le circuit est animé → bouton « Lancer la séance guidée ». Répétitions, côté et tempo lus dans le nom de l'exercice. Rendu 3D (build 325) : mannequin Three.js (`src/vendor/three.module.min.js`, r187, chargé à la demande, cache `VENDOR` du service worker), un seul `WebGLRenderer` partagé, poses 3D dans `RF._P3` (cible plantée ou angles, caméra, muscles, accessoires, `cote` pour le miroir jambe gauche/droite, `B2` pour l'alternance du dead bug) ; séance guidée à 30 i/s (20 en tenue) ; `RF.prechauffer()` télécharge Three.js au démarrage si un renfo guidé est prévu cette semaine ou la suivante ; `Rig` SVG en repli sans WebGL (définitif après 2 pertes de contexte) ; test T44. Nouvel exercice = une pose A/B dans `P` (tempo, consignes, repli SVG) + une pose dans `P3` + sa clé dans le plan
- `src/sw.js` — **modèle** du service worker (`__BUILD__`, `__SHELL__` remplacés par le build)
- `src/rewind/<sem>-<n>.json` — données du Rewind de séance (écrites par `scripts/rewind_seance.py` ou `log_seance.py --rewind` ; tracé masqué de 300 m à chaque bout et ancré en Web Mercator pour le fond de carte, voir docs/ENRICHISSEMENT.md) ; publiées en `data/rewind-<sem>-<n>.json` avec l'analyse du coach tirée de la revue ; index `REWIND_SEANCE` dans `data/seances.json`
- `src/build.py`, `src/paths.py` — build et chemins ; `src/strava_reference.json` — référentiel Strava lu par les audits
- `src/carto/<id>.json` — trace d'une course pour l'écran « Le parcours » (carte 3D, pentes, sol OSM, heures de passage ; `CP` dans app.js), écrite par `scripts/carto_course.py`, publiée en `data/carto-<id>.json` ; réglages dans `DOSSIERS[id].carto` ; `src/vendor/` — MapLibre GL et Three.js, chargés à la demande, hors pré-cache, gardés dans le cache `VENDOR` de `sw.js` (changer son nom quand un fichier de `src/vendor/` change ; voir docs/ENRICHISSEMENT.md) ; Three.js se reconstruit par `sh scripts/vendor_three.sh`
- `src/carto/seance-<sem>-<n>.json` — la séance en 3D (build 297, `CP.seance`) : tracé du Rewind (masque de 300 m gardé) + altitude, temps, vitesse, FC des flux Strava à 500 points, écrite par `scripts/carto_seance.py` ou `log_seance.py --flux3d` ; `assemble.py` ajoute `carto3d` au Rewind publié (boutons « Voir en 3D »)
- `scripts/` — preflight, release, tests, audits ; `.github/workflows/verify.yml` — vérification automatique
- `tests/reference/` — captures de référence des 4 vues (390 px)

## ⭐ Navigation & IA actuelle
Une **bottom bar fixe** `#botbar` (frostée, marge de sécurité iOS), **4 items** (l'ordre + ids comptent pour `showTab`), étiquetée `aria-label`, `aria-current="page"` sur l'onglet actif :
```
Accueil · Séances · Cockpit · Courses
```
- **Accueil** (`#vue-accueil`, id `accueil`) — lot 5 (`_acProchaine`, `_acForme`, `_acSemaine`, `_acCourses`, `_acAnnee` + `RS.carte`) : en-tête (semaine, date, prochaine course), analyse du coach sur la dernière séance (moins de 8 jours), prochaine séance, météo, forme du jour, semaine jour par jour, courses, année.
- **Séances** (`#vue-plan`, id `plan`) — le plan par phase et par semaine (lot 5 : phases sans couleur, cartes blanches) ; fiche semaine `ouvrirSemaine`, fiche à faire `fichePrevue`, fiche faite `ficheFaite`.
- **Cockpit** (`#vue-cockpit`, id `cockpit`) — analytique en 4 onglets (`_ckZone(n)`, `data-zone` 1 Aujourd'hui, 2 Progression, 4 Records, 3 Analyse) ; `showTab('cockpit')` rend `renderCockpit()` ET `renderDash()` ; le tableau de bord (`#dash-contenu`) vit dans l'onglet Analyse ; « Où j'en suis » en ligne par `RS.ouCarte()`.
- **Courses** (`#vue-palmares`, id interne **toujours `palmares`**) — saison en chiffres (`openWrapped`), À venir (`RACES`, dossiers `ouvrirDossier`) + Passées (`PALMARES`).

**Pièges :**
- ⚠️ L'onglet « Suivi » n'existe plus (dissous dans Cockpit) ; ne pas chercher `#vue-dash`.
- ⚠️ `showTab` liste `['accueil','plan','cockpit','palmares']`. Vue par défaut au chargement = Accueil.
- ⚠️ Le chat « Coach » a été supprimé. Restent les conseils calculés localement : `_coachNudge`, `coachAvant`, `coachDebrief`, `COACH_THEORY`.

## Chargement des données et PWA
- `index.html` charge `data/{plan,seances,historique,meta}.json` en parallèle puis `src/app.js` ; chaque fichier est un objet `{NOM: valeur}` copié sur `window` (les constantes gardent leurs noms : `SEMAINES`, `SEANCES_BY_WEEK`, `CHANGELOG`…). Écran de démarrage (build 287, `BOOT_UI` de `src/assemble.py`) : tracé orange tenu au moins 900 ms, puis l'événement `boot-sortie` lance l'entrée de l'Accueil (`_apresDemarrage`) et l'écran s'efface. Échec réseau : message « Données indisponibles » + bouton Réessayer (`#boot-err`).
- Rewind de séance (P4, build 269) : `rsOuvrir(cle, image)` charge `data/rewind-<cle>.json` et les textes à l'ouverture ; bouton « Revoir ma séance » dans la fiche (`rsBouton`), carte « Le coach a analysé ta séance » en tête de l'Accueil (`RS.carte`, lot 5), « Où j'en suis » (`ouJenSuis()`) depuis la fin du Rewind et le Cockpit. Réglages en tête du module (`AUTO`, `DUREES`).
- `CHANGELOG` au démarrage = la dernière entrée seulement ; `loadChangelog()` charge la liste complète à l'ouverture du panneau de versions.
- Revues de séance et de semaine, splits et slides des Rewinds : retirés des fichiers de démarrage par `assemble.py`, dans `data/textes.json`, chargé par `loadTextes()` à la première ouverture d'une fiche ou d'un Rewind (`ouvrirSeance`, `ouvrirSemaine`, `rwOpen` enveloppées par `_avecTextes`). `build/data.json` reste complet pour les audits.
- `sw.js` (généré) : cache `plan-<build>`, pré-cache de tout le site, réseau d'abord avec repli cache après 3 s ou hors-ligne. `_checkNewVersion()` affiche le bandeau « Nouvelle version prête » au retour au premier plan.

## Design system
Voir **DESIGN.md** (« Blanc et orange », lot 5) et `src/css.txt :root`. **1 primaire** `--primary:#F4561D` (orange vif ; `--primary-deux:#C2410C` orange encre pour le petit texte) ; états `--ok` `--warn` (ocre) `--danger` ; neutres zinc ; chiffres en Barlow Semi Condensed (`--f-num`, `src/fonts/`, licence OFL, pré-cachée) ; aucun emoji dans l'interface (icônes au trait) ; échelle typo `--t-display…--t-data`. Ne pas réintroduire de couleurs ad hoc. Dégradés par course (dossiers) préservés exprès. Mouvement (P3, build 268) : 120/240/360 ms, transitions de vue (onglets par `goTab`, carte → fiche par `ouvrirCarte`/`fermerAnime`), apparitions au scroll en CSS, barre d'onglets rétractable, graphes tracés, chiffres qui comptent, célébrations par tracé, pas d'haptique ; builds 286-287 : écran de démarrage, entrée de l'Accueil en cascade à l'ouverture (`_acEntree`, `--d-entree` 520 ms, 24 px, 80 ms), fiche de séance en cascade avec chiffres qui comptent (`_ficheEntree`), pastille qui glisse sous l'onglet actif (`_bbPill`, `.bb-pill`) ; tout sous `prefers-reduced-motion` (détail dans DESIGN.md « Mouvement »).

## Données clés gen.py
- Plan : S25→S48 (saison 2026) puis S49→S66 (saison 2026-2027 jusqu'au LUT, `src/saison2027.py`, plan dans `docs/saison-2027/` sur la branche `docs/plan-saison-2027`)
- **Semaines au-delà de 2026** : numérotation interne continue (2027-W01 = S54). `semPlan(date)` (app.js) et `lundi_sem(n)` (gen.py) font la conversion ; `semLib(n)` affiche la saison 2026-2027 en S1… S18 (S49 = S1). Ne jamais utiliser `isoWeek()` pour la semaine du plan
- Courses : `RACES` — Déraille, Nice, SaintExpress
- Chaussures : `GEAR` (6 paires, `gear_id` Strava ci-dessous) ; palmarès : `PALMARES`
- Séances loggées : depuis le build 265, un fichier par séance dans `src/logs/` (produit par `scripts/log_seance.py`) ; les plus anciennes restent dans les blocs `if n==NN:` de gen.py. Revues de séance et de semaine, Rewinds : `src/textes/` (voir docs/ENRICHISSEMENT.md)

## Parc chaussures (gear_id Strava — les km actuels sont dans `GEAR`, `data/plan.json`)
| Modèle | Convention | gear_id Strava |
|--------|-----------|----------------|
| HOKA Clifton 10 | Décrassages ≤10 km | 28498174 |
| ASICS Gel Pulse 16 | Footings faciles | 28498182 |
| Brooks Cascadia 19 | Trail | 28498287 |
| ASICS Novablast 5 J | Training route (jaune) | 28722452 |
| ASICS Novablast 5 V | Courses (vert, neuf) | — |
| ASICS Magic Speed 4 | AM/qualité | 29204843 |

## Séquence de démarrage JS
```
boot (index.html) : fetch data/*.json → Object.assign(window) → charge src/app.js
app.js : _bbInit() → hydrateLogs() → hydrateOverrides() → init*() → renderHeader() → renderPlan() → rwAuto() → checkAutoSync()
goTab(t) (barre) : transition de vue → showTab(t) : bascule display + .actif + aria-current + render lazy + repli .vue-in
```

## localStorage
```
runlog_v1          → séances loggées dans l'app (JSON, clés "{semaine}-{id}")
session_overrides  → déplace/skips (JSON)
ck_{course}        → checklists de course
meteo_cache, eff_temp_cache → caches (météo Lyon TTL 30 min, efficience)
dash_grp_{id}, rw_mon, rw_seen, wn_seen → préférences d'affichage (groupes repliés, rewinds, nouveautés)
install_dismissed  → bannière iOS
rs_vu              → dernière séance dont le Rewind a été vu
rf_son             → son de la séance guidée de renfo ('0' = coupé)
```
Sur iPhone, Safari et l'app de l'écran d'accueil ont des stockages séparés.

## Strava MCP (Claude uniquement, pas depuis l'app)
```
Strava:list_activities(first, range_start, range_end, ordering)
Strava:get_activity_performance(activity_id)   → FC moy/max, laps, segments, best efforts
Strava:get_activity_streams(activity_id, streams, resolution)
Strava:get_gear(gear_types=["Shoe"])           → peut exiger une approbation côté app
```

## Points de vigilance
- ⚠️ Graphes Cockpit (`_CK`) = snapshots statiques — ne se mettent pas à jour auto
- ⚠️ `ACWR_DATA` (gen.py) est un instantané daté du build ; l'app recalcule `_dynamicACWR()` en direct
- ⚠️ Nouvelle donnée dans gen.py = l'ajouter à `src/datamap.py` (sinon elle n'atteint pas l'app)
- ⚠️ Dette connue : échelle typo posée mais pas 100 % enforced sur le legacy ; graisses 700/800 dominantes ; `src/test.js` (test Node) en échec avant la refonte

## Estimations d'effort et suivi des tokens (préférence de Loïc)
Loïc s'en sert pour décider : c'est une règle à chaque demande, pas seulement pour les gros chantiers.

### 1. Avant : une estimation à chaque demande
- **Demande qui déclenche des actions** : tableau `étape | tokens | points de limite` (cadrage, réalisation, vérification…), fourchettes et non valeurs uniques. **Points de limite = points de la limite de session de 5 heures**, celle que Loïc voit à l'écran (lue avec `get_usage`), et non la part de la fenêtre de contexte. Dans une longue conversation, chaque action relit tout le contexte : le coût en points est bien supérieur à la taille du texte ajouté.
- **Demande minuscule** (quelques actions) : une seule ligne « Estimation : ~N tokens (~x points de limite) ».
- **État réel des limites du plan** (outil `get_usage` : fenêtre de 5 heures et hebdomadaire) et si l'étape tient dans ce qui reste.
- **Recommandation** : faire maintenant, attendre la remise à zéro de la fenêtre, ou découper. Ne jamais estimer en temps (heures, jours) ; dire que ce sont des ordres de grandeur.
- Pour un chantier de plus de quelques actions, attendre la réponse de Loïc avant de lancer.

### 2. Après : un compte rendu de dérive à chaque livraison
Relever `get_usage` au début et à la fin : la **mesure principale est le nombre de points de la fenêtre de 5 heures consommés** (même unité que l'estimation et que l'écran de Loïc) ; les tokens ajoutés au contexte et ceux des sous-agents ne sont qu'une information secondaire. Préciser que la limite est celle du compte : elle inclut tout autre usage depuis le début de la fenêtre. Puis, une fois la fonctionnalité livrée :

| Étape | Estimé (points) | Réel (points) | Écart |
|---|---|---|---|
| … | N à M | X | +x % / dans la fourchette / −x % |

Verdict en une phrase (dans la fourchette, ou dérive de +x % au total), **la cause principale de l'écart**, et ce qu'il faut corriger dans les prochaines estimations. Le % de fenêtre du plan est un entier : le dire quand l'écart est trop fin pour être mesuré.

### 3. Ne pas brûler de tokens pour rien (règles pour Claude)
- Chaque appel d'outil relit tout le contexte : plus la conversation est longue, plus chaque action coûte. Regrouper les commandes indépendantes en un seul appel.
- Ne jamais lire en entier les gros fichiers (`index.html`, `src/gen.py`, `src/app.js`, `data/*.json`, captures) : `grep`, `sed -n 'a,bp'`, `head`, `tail`.
- Filtrer les sorties de commande (`| tail -5`, `grep RESULTAT`) ; ne pas relire un fichier qu'on vient d'écrire ou d'éditer.
- Préférer le texte aux images (`get_page_text`, scripts d'audit) ; une capture seulement si le rendu visuel est le sujet, et à échelle réduite.
- Lancer les contrôles lourds (`release.py`, audits complets) une fois par phase, pas à chaque petite édition. Ne jamais surveiller la CI en boucle : l'Auto-fix réveille la session.
- Sous-agents : seulement quand ils protègent le contexte principal ou apportent un regard indépendant (relecture finale) ; leur coût s'ajoute (une relecture complète a coûté ~170 000 tokens).
- Modèle : Sonnet suffit pour exécuter un plan ; un modèle plus puissant seulement pour la relecture finale ou une décision d'architecture. Éviter le mode rapide sans besoin.
- Écrire un plan puis exécuter : ne pas redessiner en cours de route. Le plan et le journal (`docs/REFONTE-DECISIONS.md`) permettent de reprendre dans une conversation neuve.

### 4. Astuces pour Loïc
- **Une conversation par chantier.** Quand une phase est fusionnée, ouvrir une nouvelle conversation : Claude relit `CLAUDE.md` et repart avec un contexte léger. C'est le plus gros levier (cette refonte a fini à ~670 000 tokens de contexte : chaque action y coûtait cher).
- Commandes utiles dans Claude Code : `/context` (ce qui remplit la fenêtre), `/compact` (résumer à un moment naturel, entre deux phases), `/clear` (repartir de zéro).
- Demander l'estimation **avant** (c'est la règle) et lancer les gros chantiers juste après la remise à zéro de la fenêtre de 5 heures.
- Ne pas coller de gros fichiers ni de longues sorties dans le message : donner un chemin, Claude lit ce qu'il faut.
- Grouper les demandes liées dans un seul message plutôt que d'en enchaîner dix petites.
- Dire « mode économe » pour des réponses courtes et sans reformulation ; dire « pas de relecture indépendante » pour un petit changement.
- Une demande floue coûte plus cher qu'une demande précise : indiquer le fichier ou l'écran concerné.

## Convention commits et branches
```
feat(sprint-X): description (build N)
fix: bug — cause (build N)
data: log S{wk} seance {n} (Strava) (build N)      → branche data/S{wk}-{n}
docs: description
```
