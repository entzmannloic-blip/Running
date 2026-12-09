# Guide de renfo animé — plan (9 décembre 2026)

**But :** que chaque Renfo A/B se fasse en suivant le geste exact du plan du coach (`docs/saison-2027/renfo.md`), sans rien réécrire à côté.

## Principe
- Le plan commande : clé `exo` sur chaque exercice de `_RA` / `_RB` (`src/saison2027.py`), clé `guide` {tours, recup, echauf} posée par `_guide()` **seulement si tout le circuit est animé**.
- Répétitions, côté (`/ jambe`, `/ côté`), tempo (« descente 3 s », « excentrique 5 s ») et durées (`· 40 s`) sont lus dans le nom de l'exercice (`RF._lire`).
- Module `RF` en fin de `src/app.js` : bibliothèque de poses A/B (bonhomme de profil, cinématique inverse), cadrage 4:3 calculé sur le mouvement, vignettes dans « Le déroulé », séance guidée en plein écran.
- Design : encre (côté proche), gris (côté éloigné), orange (muscles travaillés) ; Barlow pour les compteurs ; anneau de récup ; coche qui se dessine ; pas d'haptique ; réduire les animations = poses fixes.

## Lot 1 — livré (build 322)
- 10 animations : échauffement, squat, step-down, pont fessier 1 jambe, montée sur pointes, planche, planche latérale, dead bug, abduction couché, soulevé de terre 1 jambe.
- Renfo A et B phase 1 (S2 → S6) + gainage phase 2 étiquetés ; bouton « Lancer la séance guidée ».
- Séance guidée : échauffement chronométré, mise en place 5 s, décompte de la phase freinée, compteur de répétitions au tempo, tenues chronométrées, récup 1' avec anneau, bip (préférence `rf_son`), écran allumé (Wake Lock), « Logger la séance » pré-remplit le réalisé.

## Lot 2 — à faire
- Poses manquantes : squat bulgare, fente arrière depuis une marche, réceptions depuis une marche, squat sauté, montée explosive, équilibre sur coussin, abduction avec élastique, « monster walk », petits sauts, corde à sauter, planche avec levé de jambe.
- Version lestée (sac à dos dessiné) et mollets sur 1 jambe ; étiqueter les phases 2 à 4 de `_RA`, puis vérifier que `guide` apparaît sur toutes les séances de renfo.
- Prochain renfo sur l'Accueil : accès direct à la séance guidée.
- Test de régression dédié (ouvrir un renfo, lancer, parcourir jusqu'à « Logger la séance »).
