# Lot 2 — recaler les zones après le test 30' (jeudi 21 janvier 2027)

Le mécanisme est en place (build 319) mais **vide** : tant que `ZONES_APRES_TEST` est vide dans `src/saison2027.py`, rien ne change.

## Après le test : une PR de données (entre le 21 et le 25/01)
1. Relever FC seuil (moyenne des 20 dernières minutes) et allure seuil. Si le résultat sort de 160-175 bpm ou de 4:35-5:10/km, appliquer le contre-test (S12) avant de figer.
2. Remplir `ZONES_APRES_TEST` : `{texte provisoire : texte recalé}`. Textes provisoires présents dans S9-S18 :

| Texte provisoire | Sens | Où |
|---|---|---|
| `~4:55/km` | allure seuil | S14 seuil 3 × 8' |
| `167-177`, `167-172`, `≤ 177`, `Z4 (167-177)` | zone 4 / FC seuil | S14, S15, S16 |
| `≥ 177`, `Z5 (≥ 177)` | zone 5 | S10 VMA |
| `~4:15-4:20/km`, `4:25-4:30/km`, `4:15/km` | VMA | S10 |
| `160-167`, `154-170` | haut de Z3 | S12 fartlek, S17 sortie Lyon |

3. Mettre à jour aussi, à la main (non couverts par le remplacement) : `ZONES_FC` dans `src/gen.py` (zones de l'app), `SP_*` et `CIBLES` dans `src/genfit.py` (allures des `.fit`), puis `python genfit.py` dans `build/` et copier les `S*.fit` modifiés dans `fit/`.
4. Ajouter le **plafond de FC** de l'allure SaintéLyon (~150 sur le plat, ~158-160 en montée, SaintExpress courue à FC 158 de moyenne) aux sorties de plus de 3 h, au Pilatrail, à la grosse journée, à l'UBVT et à la reco de nuit. Il concerne surtout le lot 3 : S13 (2h50) peut le recevoir dès maintenant.
5. CHANGELOG, build, preflight, PR de données.
