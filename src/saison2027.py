# -*- coding: utf-8 -*-
"""Saison 2026-2027 : plan docs/saison-2027 (S1 = 30 nov. 2026 -> S18 = LUT, 4 avril 2027).

Numerotation interne continue : plan S1 = S49 ... plan S18 = S66 (l'app affiche S1... S18, voir semLib dans app.js).
Contenu transpose du plan valide (non reecrit). FC et allures converties vers les zones de l'app (ZONES_FC de gen.py) :
Z1 < 134 (>= 6:45/km) · Z2 134-154, footings <= 150 (5:50-6:25/km) · Z3 154-167 (5:05-5:30) · Z4 167-177 (4:40-4:55) · Z5 >= 177.
Lu par gen.py : SEMAINES27 (-> WEEKS), META27 (-> SEMAINES), PHASES27, CLASSIQUE27.
Champs propres a cette saison, consommes par gen.py : jour (0 = lundi), fitslug (fichier .fit), nutri, chaussure.
"""

import re

GREEN = "#16a34a"; PRIM = "#F4561D"; OCRE = "#CA8A04"; GRIS = "#6B6B74"; ROUGE = "#DC2626"; NEUTRE = "#A1A1AA"
P_EF = "5:50-6:25/km"; F_EF = "134-150"; P_REC = "6:45/km ou plus lent"; F_REC = "< 134"
MAGIC = "ASICS Magic Speed 4"; NOVA_V = "ASICS Novablast 5 V"; NOVA_J = "ASICS Novablast 5 J"; CASC = "Brooks Cascadia 19"
LUN, MAR, MER, JEU, VEN, SAM, DIM = range(7)


def _h(m):
    """75 -> '1h15', 120 -> '2 h', 40 -> '40 min'."""
    if m >= 60:
        return f"{m // 60}h{m % 60:02d}" if m % 60 else f"{m // 60} h"
    return f"{m} min"


def _mn(x):
    """1.5 -> "1'30", 2 -> "2'"."""
    m, sec = int(x), int(round((x % 1) * 60))
    return f"{m}'{sec:02d}" if sec else f"{m}'"


def _segs(raw):
    t = 0; out = []
    for s in raw:
        s = dict(s); s["debut"] = t; s["fin"] = t + s["duree"]; t += s["duree"]; out.append(s)
    return out


_HAUT = {"vert": 40, "bleu": 85, "orange": 28, "violet": 60, "rouge": 92}


def sg(nom, role, minutes, coul="vert", cible=None, bloc="—"):
    d = {"nom": nom, "role": role, "duree": int(round(minutes * 60)), "couleur": coul, "bloc": bloc, "hauteur": _HAUT[coul]}
    if cible:
        d["cible"] = cible
    return d


def reps(n, nom, role, w, r, r_role="Récup en redescendant au trot.", cible="effort", coul="bleu"):
    out = []
    for i in range(n):
        out.append(sg(f"{nom} {i + 1}/{n}", role, w, coul, cible, f"×{n}"))
        if r and i < n - 1:
            out.append(sg(f"Récup {i + 1}", r_role, r, "orange"))
    return out


def _st(*pairs):
    """(nom, texte) ou (nom, texte, exo) : exo = clé de l'animation du guide de renfo (RF dans app.js)."""
    return [dict({"nom": p[0], "txt": p[1]}, **({"exo": p[2]} if len(p) > 2 else {})) for p in pairs]


def fiche(titre, typ, sous, km, dur, jour, objectif, struct, benef, vigil, coach, accent=PRIM, fill=60, rpe="3-4",
          allure=P_EF, fc=F_EF, typm="EF", dplus=None, segs=None, opt=False, sport="Course à pied", fit=None,
          nutri=None, shoe=None, legende=None):
    m = {"Distance": f"~{km} km", "Durée": "~" + _h(dur), "Allure": allure, "FC": fc, "RPE": rpe, "Type": typm}
    if dplus:
        m["D+"] = f"~{dplus} m"
    if not km:  # renfo : ni distance, ni allure, ni FC
        for k in ("Distance", "Allure", "FC"):
            m.pop(k)
    d = dict(titre=titre, type=typ, sport=sport, opt=opt, accent=accent, fill=fill, sous=sous, metriques=m,
             objectif=objectif, struct=struct, benefices=benef, vigilance=vigil, coach=coach, jour=jour,
             legende=legende or [{"c": GREEN, "l": "Facile / EF"}])
    if segs:
        d["segments"] = _segs(segs)
        # durée affichée = durée réelle de la structure (leçon des séances Seuil : jamais une durée saisie à la main)
        m["Durée"] = "~" + _h(int(round(d["segments"][-1]["fin"] / 60)))
    if fit:
        d["fitslug"] = fit
    if nutri:
        d["nutri"] = nutri
    if shoe:
        d["chaussure"] = shoe
    return d


# ── Textes communs (lexique et règles du plan) ──────────────────────────────
VIG_EF = ("Sur le plat, plus vite que 5:50/km, c'est trop rapide : tes footings à 5:10-5:20 sont ton allure marathon (Z3), "
          "la zone grise qui fatigue sans faire progresser. Douleur qui modifie ta foulée ou > 3/10 qui ne disparaît pas à l'échauffement : on coupe.")
C_EF = {"titre": "L'endurance se court en endurance",
        "texte": "Si tu peux parler en phrases, c'est bon. FC ≤ 150 sur le plat ; en montée, marche active dès que le souffle s'emballe."}
C_JEU = {"titre": "Le jeu du jeudi",
         "texte": "Une consigne technique précise, répétée pendant le footing vallonné, en Z2 entre les répétitions. Jamais un sprint : on apprend un geste. "
                  "Les jeux s'enchaînent : relâché → silencieux → fréquence → regard loin → escaliers."}
BOUCLE_TXT = ("Ta boucle fixe de 7 km (~44' à 6:15/km) : aller-retour de 3,5 km sur les berges du Rhône, plat, entre deux repères que tu fixes cette semaine "
              "et que tu gardes toute la saison. Allure constante ~6:15/km. Note allure, FC moyenne, météo et sommeil.")
C_BOUCLE = {"titre": "Boucle de référence",
            "texte": "Parcours fixe de 7 km (aller-retour de 3,5 km sur les berges du Rhône), plat, en Z2 à allure constante (~6:15/km). Note allure, FC moyenne, météo et sommeil. "
                     "À allure égale, la FC doit baisser : c'est ton repère de progression de l'endurance."}
GAMMES = "Gammes : montées de genoux, talons-fesses, pas chassés, foulées bondissantes légères, ~20 m chacun, retour en marchant."
LD = "Lignes droites : 80-100 m en accélérant progressivement jusqu'à ~allure 5 km, relâché (épaules et mâchoire détendues), retour en marchant. Pas un sprint."
MARCHE = ("Marche active : buste penché en avant, mains qui poussent sur les cuisses, petits pas rapides. Dès ~15 % de pente, elle va presque aussi vite "
          "que la course et coûte bien moins cher : c'est l'outil n°1 de l'ultra.")


def _nutri(titre, *items):
    return {"titre": titre, "items": [list(x) for x in items]}


# ── Footings ────────────────────────────────────────────────────────────────
def footing(dur, km, jour, pourquoi="Le volume qui ne fatigue pas.", terrain="sur le plat", lignes=0, cotes=0, boucle=False,
            opt=False, titre=None, sous=None):
    ech = 5 if dur <= 25 else 10  # footing très court : 5' d'échauffement, 5' de retour, le reste en Z2
    corps = f"{dur - ech - 5}' en Z2 {terrain}, allure de conversation" + (", lignes droites comprises." if (lignes or cotes) else ".")
    struct = [("Échauffement", f"{ech}' en Z1 qui glissent vers la Z2.")]
    if boucle:  # la boucle EST le corps de la séance (5' + ~44' + 5' = 54')
        struct.append(("Boucle de référence", BOUCLE_TXT))
        if dur - 54 >= 5:
            struct.append(("Suite", f"{dur - 54}' en Z2 facile, {terrain}, pour compléter la durée."))
    else:
        struct.append(("Corps", corps))
    if lignes:
        struct.append(("Lignes droites", f"{lignes} lignes droites de 80 m, accélération progressive relâchée, retour en marchant. {LD}"))
    if cotes:
        struct.append(("Côtes", f"{cotes} × 20 s en côte, relâché (RPE 7), récup en redescendant en marchant."))
    struct.append(("Retour", "5' en Z1."))
    t = titre or ("Footing EF" + (" + boucle de référence" if boucle else "") + (f" + {lignes} lignes droites" if lignes else "")
                  + (f" + {cotes} × 20 s en côte" if cotes else ""))
    return fiche(t, "EF + technique" if (lignes or cotes) else "EF aérobie", sous or pourquoi, km, dur, jour, pourquoi, _st(*struct),
                 "Base aérobie, capillarisation, durabilité : 75-80 % du volume de la saison se court ici.", VIG_EF,
                 [C_BOUCLE, C_EF] if boucle else [C_EF], accent=GREEN, fill=34 if (lignes or cotes) else 28,
                 typm="EF", opt=opt, rpe="3-4")


def recup(dur, km, jour, titre, pourquoi, terrain="sur le plat", opt=False, extra=None):
    struct = [("Corps", f"{dur}' en Z1 ({P_REC}, FC < 134), {terrain}. Tu finis avec l'impression d'en avoir gardé largement sous le pied.")]
    if extra:
        struct.append(extra)
    return fiche(titre, "Récupération active", pourquoi, km, dur, jour, pourquoi, _st(*struct),
                 "Circulation et récupération, sans ajouter de fatigue. Le bonus ajoute du volume facile, jamais de l'intensité.",
                 "Vraiment lent. Pas envie, jambes lourdes : marche ou repos, c'est la séance la plus sacrifiable.",
                 [{"titre": "Lent = utile", "texte": "Une récup réussie ne ressemble pas à un entraînement."}],
                 accent=GREEN, fill=22, allure=P_REC, fc=F_REC, typm="Récup", rpe="2-3", opt=opt)


def vallonne(dur, km, jour, jeu=None, jeu_txt="", pourquoi="Le volume facile sur terrain varié, et le plaisir.", lieu="Fourvière / Croix-Rousse", extra=None):
    dplus = max(100, int(round(km * 20 / 50)) * 50)  # D+ cible (audit coach §3.1) : ~20 m par km sur les collines de Lyon
    struct = [("Échauffement", "10' en Z1-Z2 sur le plat."),
              ("Corps", f"{dur - 15}' en Z2 à {lieu}, ~{dplus} m de D+, marche active si ça monte fort. FC ≤ 150, quitte à marcher.")]
    if jeu:
        struct.append((f"Jeu « {jeu} »", jeu_txt))
    if extra:
        struct.append(extra)
    struct.append(("Retour", "5' en Z1."))
    return fiche(f"Footing vallonné" + (f" + jeu « {jeu} »" if jeu else ""), "EF + technique", pourquoi, km, dur, jour,
                 pourquoi, _st(*struct),
                 "Volume facile sur terrain varié + éducation de la descente : les quadriceps apprennent à freiner, la technique devient automatique.",
                 "Jamais un sprint : on apprend un geste, la FC reste en Z2 entre les répétitions. " + VIG_EF,
                 [C_JEU, C_EF] if jeu else [C_EF], accent=GREEN, fill=36, typm="EF vallonné", dplus=dplus)


# ── Renforcement (renfo.md) ─────────────────────────────────────────────────
_RA = {
    1: ("Phase 1 · poids du corps", 20, [
        ("Échauffement", "3' : montées de genoux, 10 squats lents.", "echauf"),
        ("Squat (descente 3 s) · 12", "Genoux dans l'axe des pieds, dos neutre, cuisses parallèles au sol. Protège : quadriceps, fessiers.", "squat"),
        ("Step-down (3 s) · 8 / jambe", "Debout sur une marche, descendre le talon de l'autre jambe jusqu'au sol en contrôlant, genou qui ne rentre pas. LE mouvement anti-descente.", "step-down"),
        ("Pont fessier 1 jambe · 10 / jambe", "Bassin aligné en haut, tenir 1 s. Fessiers : moteur de la montée.", "pont-1j"),
        ("Montée sur pointes, descente 3 s · 15", "Monter vite, redescendre lentement, talons dans le vide au bord d'une marche. Mollets, tendon d'Achille.", "pointes")]),
    2: ("Phase 2 · lesté", 22, [
        ("Échauffement", "3'. Sac à dos de 5-8 kg au départ, puis augmenter selon le repère de charge."),
        ("Squat bulgare · 8 / jambe", "Pied arrière sur un banc ou une marche : plus exigeant, très proche de la montée."),
        ("Step-down lesté, marche plus haute · 10 / jambe", "+ charge, + hauteur. Descente contrôlée, genou dans l'axe."),
        ("Soulevé de terre 1 jambe lesté · 8 / jambe", "Dos droit, bassin horizontal."),
        ("Mollets 1 jambe, descente 3 s · 12 / jambe", "Talon dans le vide au bord d'une marche.")]),
    3: ("Phase 3 · force lourde + sauts", 25, [
        ("Échauffement", "3' : corde à sauter ou montées de genoux + 10 squats légers."),
        ("Sauts, frais (~6')", "Squat sauté {S} × 5 (réception souple et silencieuse, genoux dans l'axe), puis montée explosive sur une marche ou un banc stable {S} × 5 / jambe. Récup 45 s entre les séries. Les sauts se font en premier, jambes fraîches."),
        ("Squat bulgare lesté · 6 / jambe", "Descente 3 s, remontée dynamique. Sac de {C} selon le repère de charge."),
        ("Step-down lesté, marche haute · 8 / jambe", "Descente contrôlée."),
        ("Mollets 1 jambe lestés, descente 3 s · 12 / jambe", "Tendons d'Achille pour les escaliers.")]),
    4: ("Phase 4 · excentrique descente", 25, [  # bloc 3 (S22 →) : avancée pour le Pilatrail (audit A, §6.3)
        ("Échauffement", "3' : montées de genoux + 10 squats légers."),
        ("Step-down lent lesté, marche haute · 8 / jambe", "Descente en 4-5 s, genou dans l'axe du pied, remontée sur les deux jambes. Le geste exact de la descente, freiné et contrôlé."),
        ("Squat excentrique 5 s · 8", "Sac de {C}. Descente en 5 s jusqu'aux cuisses parallèles, remontée normale. Les quadriceps apprennent à freiner sous charge."),
        ("Fente arrière depuis une marche · 8 / jambe", "Debout sur une marche, grand pas en arrière vers le bas, descente contrôlée en 3 s : la « fente descendante », celle des marches hautes de sentier."),
        ("Réceptions depuis une marche · 5", "{S} séries : se laisser tomber d'une marche de 30-40 cm, réception sur deux pieds, souple et silencieuse, genoux dans l'axe, tenir 2 s. Pas de rebond : on apprend à amortir."),
        ("Mollets 1 jambe lestés, descente 3 s · 12 / jambe", "Talon dans le vide au bord d'une marche : les mollets freinent aussi dans les descentes raides.")]),
}
_RB = {
    1: ("Phase 1", [("Planche · 40 s", "Corps aligné, fessiers serrés.", "planche"), ("Planche latérale · 30 s / côté", "Hanche haute.", "planche-lat"),
                    ("Dead bug · 10", "Bas du dos plaqué au sol.", "dead-bug"),
                    ("Abduction couché sur le côté · 15 / côté", "Moyen fessier : stabilise le bassin à chaque foulée.", "abduction"),
                    ("Soulevé de terre 1 jambe (poids du corps) · 8 / jambe", "Dos droit, bassin horizontal : équilibre + ischios.", "sdt-1j"),
                    ("Bonus (2')", "Marche sur la pointe des pieds puis sur les talons, 30 pas chacun.")]),
    2: ("Phase 2", [("Planche · 60 s", "Corps aligné.", "planche"), ("Planche latérale · 40 s / côté", "Hanche haute.", "planche-lat"), ("Dead bug · 12", "Bas du dos plaqué.", "dead-bug"),
                    ("Abduction avec élastique · 15 / côté", "Moyen fessier."), ("Équilibre 1 pied sur coussin · 30 s / pied", "Chevilles pour le terrain de nuit."),
                    ("Pour finir", "2 × 30 s de petits sauts sur place, pieds joints, sur la pointe des pieds.")]),
    3: ("Phase 3", [("Planche avec levé de jambe alterné · 45 s", "Bassin stable."), ("Planche latérale · 40 s / côté", "Hanche haute."),
                    ("« Monster walk » avec élastique · 10 pas de chaque côté", "Moyen fessier."),
                    ("Soulevé de terre 1 jambe lesté · 8 / jambe", "Dos droit."),
                    ("Équilibre 1 pied sur coussin en tournant la tête · 30 s / pied", "Proprioception."),
                    ("Pour finir", "Corde à sauter 2 × 45 s.")]),
}
_REGLES_RENFO = ("La qualité du mouvement prime sur la charge : si la technique se dégrade, on arrête la série. Repère de charge : à la fin de chaque série, "
                 "tu dois pouvoir faire encore 2 répétitions propres ; plus de 4 en réserve, ajoute du poids la fois suivante. "
                 "Exercices sur une marche : une marche d'escalier ou un banc stable, jamais une chaise. Douleur articulaire → on retire l'exercice et on en parle.")
_C_RENFO = {"titre": "Le renfo n'est pas optionnel",
            "texte": "Si une semaine est chargée, on raccourcit une sortie, pas le renfo. Sur 80 km, ce sont les quadriceps dans les descentes après 50 km qui lâchent en premier."}


def _plus(nom, k):
    """« Squat (descente 3 s) · 12 » -> « … · 14 » : ajoute k répétitions au nombre final."""
    return re.sub(r"· (\d+)", lambda m: f"· {int(m.group(1)) + k}", nom) if k else nom


def renfoA(phase, jour, tours=3, note="", pourquoi="Quadriceps et mollets anti-descente, prévention des blessures.", series=3, charge="10-20 kg", plus=0, sans=None):
    nom, mins, ex = _RA[phase]
    ex = [(_plus(a, plus), b.replace("{S}", str(series)).replace("{C}", charge), *r) for a, b, *r in ex]
    if sans:  # exercice retiré de cette séance (par début de nom)
        ex = [e for e in ex if not e[0].startswith(sans)]
        if sans == "Sauts":
            nom = nom.replace(" + sauts", ", sans sauts")
    circuit = (f"{tours} tours" if phase < 3 else f"circuit force {tours} tours" if phase == 3 else f"circuit excentrique {tours} tours") + ", 1' de récup entre les tours, sans pause entre les exercices d'un tour."
    struct = [ex[0], ("Circuit", circuit + (" " + note if note else ""))] + ex[1:]
    return _guide(fiche(f"Renfo A — {nom}", "PPG — renfo A (force)", f"Force des jambes et excentrique · {tours} tours", 0, mins, jour, pourquoi,
                 _st(*struct), "Le muscle qui freine, comme en descente : ta réserve de quadriceps pour la 2e moitié de la SaintéLyon.",
                 _REGLES_RENFO, [_C_RENFO], accent=NEUTRE, fill=40, rpe="5-6", allure="—", fc="—", typm="Renfo A",
                 sport="Renforcement", legende=[{"c": NEUTRE, "l": "Renforcement"}]), tours, 180)


def _guide(d, tours, echauf):
    """Séance guidée (app.js, RF) : seulement si chaque exercice du circuit a son animation."""
    ex = [b for b in d["struct"] if b["nom"] not in ("Échauffement", "Circuit") and not b["nom"].startswith(("Bonus", "Pour finir"))]
    if ex and all(b.get("exo") for b in ex):
        d["guide"] = {"tours": tours, "recup": 60, "echauf": echauf}
    return d


def renfoB(phase, jour, tours=2, note="", doux=False):
    if doux:
        struct = [("Version douce", "Planche, planche latérale, dead bug, équilibre : aucun exercice de jambes, 2 tours tranquilles."),
                  ("Et marche", "30-45' de marche, le matin.")]
        titre = "Renfo B — version douce + marche"
    else:
        nom, ex = _RB[phase]
        struct = [("Circuit", f"{tours} tours, 1' de récup entre les tours." + (" " + note if note else ""))] + ex
        titre = f"Renfo B — {nom}"
    return _guide(fiche(titre, "PPG — renfo B (gainage)", "Gainage, hanches, pieds et chevilles · ~15 min", 0, 15, jour,
                 "Le gainage, c'est ta posture au 60e km ; hanches et chevilles, c'est ta stabilité sur terrain de nuit.",
                 _st(*struct), "Posture en fin de course, chevilles sur terrain de nuit, prévention des blessures.", _REGLES_RENFO, [_C_RENFO],
                 accent=NEUTRE, fill=30, rpe="4", allure="—", fc="—", typm="Renfo B", sport="Renforcement",
                 legende=[{"c": NEUTRE, "l": "Renforcement"}]), tours, 0)


# ── Séances clés ────────────────────────────────────────────────────────────
def cle(titre, typ, sous, km, dur, jour, but, echauf, corps, retour, critere, sinon, segs, fit, accent=OCRE, fill=60, rpe="7-8",
        allure="à l'effort", fc="—", typm="Qualité", extra=(), benef=None, shoe=MAGIC, dplus=None, nutri=None, legende=None):
    struct = _st(("Échauffement", echauf), ("Corps de séance", corps), *extra, ("Retour au calme", retour))
    return fiche(titre, typ, sous, km, dur, jour, but, struct, benef or "La séance clé de la semaine : elle fait progresser le moteur et la force spécifique.",
                 "Si ça ne va pas : " + sinon + " Une séance ratée ne se rattrape pas.",
                 [{"titre": "Critère de réussite", "texte": critere}], accent=accent, fill=fill, rpe=rpe, allure=allure, fc=fc, typm=typm,
                 segs=segs, fit=fit, shoe=shoe, dplus=dplus, nutri=nutri,
                 legende=legende or [{"c": GREEN, "l": "Facile / récup"}, {"c": accent, "l": "Effort — RPE " + rpe}])


def _ech(minutes=20, gammes=True, lignes=3):
    out = [sg("Échauffement", f"{minutes}' en Z2.", minutes, cible="ef")]
    if gammes or lignes:
        out.append(sg("Gammes + lignes droites", f"3' de gammes + {lignes} lignes droites.", 3 + (2 if lignes else 0), cible="effort"))
    return out


def cotes(n, sec, rec, jour, but, critere, sinon, km=10, dur=60, sous=None, pente="6-8 %"):
    w = sec / 60
    return cle(f"Côtes courtes {n} × {sec} s" if sec < 60 else f"Côtes {n} × {sec} s", "Côtes — force / économie",
               sous or f"{n} × {sec} s en côte à RPE 8 · récup en redescendant", km, dur, jour, but,
               f"20' en Z2 + 3' de gammes + 3 lignes droites, jusqu'au pied d'une côte de {pente}.",
               f"{n} × {sec} s en côte, RPE 8 (fort mais pas un sprint, l'effort d'un 5 km). Buste droit, bras actifs, pas courts, tu pousses le sol derrière toi. "
               f"Récup en redescendant au trot (~{_mn(rec)}).",
               "15' en Z1-Z2.", critere, sinon,
               _ech() + reps(n, "Côte", f"{sec} s à RPE 8, buste droit, pas courts.", w, rec) + [sg("Retour au calme", "15' en Z1-Z2.", 15, cible="ef")],
               "cotes-courtes", fill=60, rpe="8", typm="Côtes",
               benef="Force en montée et économie de course, avec très peu de fatigue : la fondation de ta puissance pour les escaliers du LUT et les 2 400 m de la SaintéLyon.")


def test_montee(jour, n, but, critere, sinon, course=False, km=9, dur=60):
    premier = (n == 1)  # 1er effort maximal depuis la SaintExpress : RPE plafonné, rien après l'effort
    court = course or premier
    effort = ("RPE 8,5 maximum à l'arrivée (Z4 → Z5) : premier effort maximal depuis la SaintExpress, tu gardes un cran en réserve" if premier
              else "à fond mais régulière, départ arrêté toujours au même repère (Z4 → Z5, RPE 9 à l'arrivée)")
    corps = f"Montée chronométrée, {effort}. Redescente en trottinant." if premier else f"Montée chronométrée {effort}. Redescente en trottinant."
    if not court:
        corps += " Puis 4 × 30 s en côte relâché (RPE 7), récup en redescendant."
    s = [sg("Échauffement", "20' en Z2.", 20, cible="ef"), sg("Gammes + 4 lignes droites", "3' de gammes + 4 lignes droites.", 6, cible="effort"),
         sg("Montée chronométrée", ("RPE 8,5 maximum, régulière, même segment, même départ." if premier else "À fond mais régulière, même segment, même départ.") + " Appuie sur « tour » au départ et en haut.", 5, "rouge", "effort"),
         sg("Redescente", "En trottinant.", 5, "orange")]
    if not court:
        s += reps(4, "Côte relâchée", "30 s en côte, relâché (RPE 7).", 0.5, 1) + [sg("Récup", "Redescente au trot.", 1, "orange")]
    s.append(sg("Retour au calme", ("15'" if court else "10'") + " en Z1.", 15 if court else 10, cible="ef"))
    seg_txt = ("Choisi une fois pour toutes : goudronné, régulier, sans feux ni escaliers, 4 à 6 min d'effort (ton segment Strava habituel à Fourvière par exemple). Évite les rues pavées comme le Gourguillon, glissantes en hiver."
               + (" À choisir cette semaine, avant mardi : repère-le en marchant ou pendant l'échauffement de lundi, et note le point de départ et d'arrivée." if premier else ""))
    return cle(f"Test montée de référence n°{n}" + (" — version semaine de course" if course else ""), "Test / recalibrage",
               "Chrono sur ton segment fixe de Fourvière, " + ("régulier, RPE 8,5 maximum" if premier else "à fond mais régulier"), km, dur, jour, but,
               "20' en Z2 + 3' de gammes + 4 lignes droites.", corps, ("15'" if court else "10'") + " en Z1.", critere, sinon, s, "test-montee",
               accent=PRIM, fill=82, rpe="8-8,5" if premier else "9", typm="Test montée",
               extra=[("Le segment", seg_txt),
                      ("À noter", "Chrono, FC moyenne et max, conditions (vent, sol mouillé, sommeil).")],
               benef="Ton repère chiffré de force en côte, refait dans les mêmes conditions (29/12, 23/02, 13/04) : ta progression d'ici novembre se lira là.")


def longue(dur, km, dplus, lieu, jour, but, corps, critere, sinon, prises=(), echauf="15' en Z1-Z2.", w=15, retour="10' en Z1.", c=10,
           titre=None, extra=(), blocs=None, nutri=None, shoe=CASC, benef=None, fill=64, allure=P_EF, fc=F_EF):
    s = [sg("Échauffement", echauf, w, cible="ef")]
    t = w
    fin_corps = dur - c
    evts = sorted([(p, "prise") for p in prises])
    if blocs:  # (debut_min, [(minutes, coul, nom, role), ...])
        evts.append((blocs[0], "blocs"))
        evts.sort()
    k = 0
    for at, kind in evts:
        if kind == "prise":
            if at > t:
                s.append(sg("Corps EF", "Z2, marche active dans les pentes raides.", at - t, cible="ef"))
            k += 1
            s.append(sg(f"Prise {k}", "Barre, gel ou pâte de fruits + quelques gorgées, même sans faim.", 1, "violet"))
            t = at + 1
        else:
            if at > t:
                s.append(sg("Corps EF", "Z2, marche active dans les pentes raides.", at - t, cible="ef"))
            t = at
            for mins, coul, nom, role in blocs[1]:
                s.append(sg(nom, role, mins, coul, "effort" if coul == "bleu" else ("ef" if coul == "vert" else None)))
                t += mins
    if fin_corps > t:
        s.append(sg("Corps EF", "Z2, marche active dans les pentes raides.", fin_corps - t, cible="ef"))
    s.append(sg("Retour au calme", retour, c, cible="ef"))
    struct = _st(("Échauffement", echauf), ("Corps de séance", corps), *extra, ("Retour au calme", retour))
    return fiche(titre or f"Sortie longue {_h(dur)}" + (f" · {lieu}" if lieu else ""), "Sortie longue",
                 f"{_h(dur)}" + (f" · ~{dplus} m D+" if dplus else "") + (f" · {lieu}" if lieu else ""), km, dur, jour, but, struct,
                 benef or "La séance la plus importante pour la SaintéLyon : durée, dénivelé, nutrition.",
                 "Si ça ne va pas : " + sinon + " Douleur qui modifie ta foulée : on coupe.",
                 [{"titre": "Critère de réussite", "texte": critere},
                  {"titre": "Marche active", "texte": MARCHE}], accent=OCRE, fill=fill, rpe="4-5", typm="Longue", dplus=dplus, allure=allure, fc=fc,
                 segs=s, fit="sortie-longue", nutri=nutri, shoe=shoe,
                 legende=[{"c": GREEN, "l": "Facile / EF"}] + ([{"c": GRIS, "l": "Prise alimentaire"}] if prises else [])
                 + ([{"c": PRIM, "l": "Effort course"}] if blocs else []))


def _n_sl(prises_txt, eau="Quelques gorgées à chaque prise.", g=None):
    items = [("Prises", prises_txt)]
    if g:
        items.append(("Quantité", g))
    items += [("Eau", eau),
              ("Où", "Dans les passages calmes : marche, plat, FC sous ~150. Jamais en plein effort ni à FC élevée."),
              ("Carnet", "Note après la sortie : produit, quantité, heure, tolérance (ventre, nausée). On monte la dose saison après saison."),
              ("Règle", "Manger avant d'avoir faim : sur la SaintéLyon, tu mangeras 15 à 20 fois.")]
    return _nutri("Nutrition de la sortie longue", *items)


# ═════════════════════════════════════════════════════════════════════════════
# Semaines (clé = numéro interne ; plan S1 = 49)
# ═════════════════════════════════════════════════════════════════════════════
SEMAINES27 = {}

# ── BLOC 0 — Récupération & fondations ──
SEMAINES27[49] = [  # S1 · 30 nov. → 6 déc.
    renfoB(1, JEU, doux=True),
    recup(30, 4, VEN, "Footing test 30'", "Vérifier que tout va bien, sur le plat (berges).", terrain="sur le plat (berges)"),
    footing(40, 6, DIM, "Premier vrai footing.", sous="40' en Z2 sur le plat"),
]
SEMAINES27[50] = [  # S2 · 7 → 13 déc.
    footing(40, 6.5, LUN, "Le volume qui ne fatigue pas."),
    renfoB(1, LUN, note="Le gainage, c'est ta posture au 60e km."),
    cle("Footing + 6 lignes droites", "EF + technique", "Réveiller la foulée sans aucune fatigue", 7, 45, MAR,
        "Réveiller la foulée (fréquence, relâchement) sans aucune fatigue. Une foulée plus économique, ce sont des dizaines de milliers de pas moins coûteux sur la SaintéLyon.",
        "10' en Z1 qui glissent vers la Z2.",
        "25' en Z2, puis 6 lignes droites de 80 m (accélération progressive jusqu'à ~allure 5 km, RPE 6-7 en fin de ligne), retour en marchant (~1').",
        "5' en Z1.", "La 6e ligne droite est aussi fluide que la 1re, et tu n'es pas essoufflé au départ de la suivante.",
        "jambes lourdes → 40' en Z2 sans lignes droites.",
        [sg("Échauffement", "10' Z1 → Z2.", 10, cible="ef"), sg("Footing Z2", "25' en Z2.", 25, cible="ef")]
        + reps(6, "Ligne droite", "80 m en accélération progressive, RPE 6-7.", 1 / 3, 1, "Retour en marchant.", cible="effort")
        + [sg("Retour au calme", "5' en Z1.", 5, cible="ef")],
        "lignes-droites", accent=GREEN, fill=34, rpe="3-4 (lignes 6-7)", allure=P_EF, fc=F_EF, typm="EF + lignes droites",
        extra=[("Lignes droites", LD)], shoe=None,
        benef="Réveiller la foulée sans fatigue : la seule touche de vivacité d'une semaine encore entièrement facile."),
    renfoA(1, MER, tours=2, note="2 tours pour cette 1re fois. Courbatures le lendemain : normal.", pourquoi="Apprendre les mouvements."),
    vallonne(50, 7.5, JEU, "relâché", "3 descentes de ~1', pas courts et rapides, épaules basses, regard loin.",
             "On commence à éduquer les cuisses et la technique de descente."),
    longue(75, 11, None, "terrain souple", SAM,
           "Retrouver la durée en douceur. Le terrain souple (aqueducs de Beaunant, Parilly ou Monts d'Or) limite les chocs pour des tendons qui récupèrent encore.",
           "55' en Z2. Montre réglée pour n'afficher que la durée, pas l'allure. Marche dans les montées raides.",
           "Tu finis avec la sensation que tu aurais pu faire 30' de plus.", "coupe à 50'.",
           echauf="Les 15 premières minutes en Z1, plus lentement que tu ne le voudrais.", retour="5' en Z1, puis quelques minutes de marche.", c=5,
           titre="Sortie 1h15 terrain souple", benef="Retrouver la durée sans chocs. La sortie longue est samedi pour laisser un jour libre avant le fartlek de lundi."),
    fiche("Cross-training : sortie vélo", "Cross-training", "Vélo facile, en plus du plan : du volume aérobie sans impact", 15.5, 56, VEN,
          "Ajouter de la circulation et un peu de volume aérobie sans chocs, en Z1.",
          _st(("Corps", "Vélo facile sur les quais, en Z1 (FC < 134), sans chercher la vitesse.")),
          "Circulation et récupération active, sans impact sur les tendons.",
          "Reste facile : la sortie longue du samedi passe avant.",
          [{"titre": "Le vélo en plus", "texte": "Une sortie vélo facile ne remplace pas une séance de course : elle s'ajoute sans fatigue d'impact."}],
          accent=GREEN, fill=22, rpe="2-3", allure="Vélo facile", fc=F_REC, typm="Cross-training", sport="Vélo", opt=True),
]
SEMAINES27[51] = [  # S3 · 14 → 20 déc.
    cle("Fartlek de réveil 8 × 1'", "Fartlek", "Premier rappel de rythme, en mode jeu", 7.5, 45, LUN,
        "Premier rappel de rythme depuis la SaintExpress, en mode jeu. On réhabitue cœur et jambes à changer d'allure, sans créer de fatigue.",
        "15' en Z2 + 3' de gammes.",
        "8 × (1' « vite et relâché » / 1' au trot). « Vite » = Z3, ~5:05/km (allure semi), RPE 6. Pas plus vite : ce n'est pas une séance de VMA.",
        "10' en Z1, puis Renfo B.", "Tu aurais pu en faire 4 de plus, et la 8e est aussi relâchée que la 1re.",
        "6 × 1', ou 40' en Z2 avec 4 lignes droites.",
        [sg("Échauffement", "15' en Z2.", 15, cible="ef"), sg("Gammes", GAMMES, 3, cible="effort")]
        + reps(8, "Vite et relâché", "1' en Z3, ~5:05/km, RPE 6.", 1, 1, "1' au trot.", cible="semi")
        + [sg("Retour au calme", "10' en Z1.", 10, cible="ef")],
        "fartlek", fill=45, rpe="6", allure="~5:05/km (Z3)", fc="154-167", typm="Fartlek", shoe=None,
        benef="Changer d'allure sans fatigue : le cœur et les jambes se rappellent le rythme, la base reste intacte."),
    renfoB(1, LUN),
    renfoA(1, MER, tours=3, note="1er circuit complet.", pourquoi="1er circuit complet. Le step-down est LE mouvement anti-descente."),
    vallonne(55, 8, JEU, "silencieux", "4 descentes de ~1' en posant les pieds sans bruit.",
             "Un pied silencieux est un pied léger : moins de choc pour les quadriceps."),
    footing(45, 7.5, VEN, "Le volume qui ne fatigue pas, à la place de mardi (journée GP)."),
    longue(75, 11, 275, "Fourvière / Croix-Rousse ou Monts d'Or", DIM,
           "Remettre du dénivelé dans la sortie longue, en montée comme en descente. C'est la matière première de la SaintéLyon.",
           "50' en Z2. En montée, tu ralentis jusqu'à pouvoir parler, et tu passes en marche active dès que ça coince. En descente, relâché.",
           "FC ≤ 150 même en montée (quitte à marcher), et aucune douleur le lendemain.", "1 h sur le plat.",
           echauf="15' en Z1-Z2 sur le plat avant la première montée.", retour="10' en Z1 sur le plat.",
           titre="Sortie 1h15 vallonnée (dimanche, ou samedi)"),
]
SEMAINES27[52] = [  # S4 · 21 → 27 déc.
    footing(40, 6.5, LUN),
    renfoB(1, LUN),
    cle("Footing + 6 × 20 s en côte", "Côtes — force / économie", "Premier contact avec les côtes, version très courte", 7, 45, MAR,
        "Premier contact avec les côtes. 20 secondes, c'est trop court pour fatiguer, mais assez pour réveiller les fibres de force. On prépare les côtes du bloc 1.",
        "20' en Z2 + 3' de gammes, jusqu'au pied d'une côte régulière (6-8 %).",
        "6 × 20 s en côte, RPE 7 : relâché, fréquence rapide, buste droit. Ne cherche pas la vitesse maximale. Récup en redescendant en marchant (~1').",
        "12' en Z1-Z2.", "La 6e se monte avec la même foulée que la 1re, et les mollets ne sont pas raides le lendemain.",
        "4 × 20 s, ou 6 lignes droites sur le plat.",
        [sg("Échauffement", "20' en Z2.", 20, cible="ef"), sg("Gammes", GAMMES, 3, cible="effort")]
        + reps(6, "Côte", "20 s, RPE 7, relâché.", 1 / 3, 1, "Redescente en marchant.") + [sg("Retour au calme", "12' en Z1-Z2.", 12, cible="ef")],
        "cotes-courtes", fill=48, rpe="7", typm="Côtes",
        benef="Premier contact avec les côtes, version très courte : réveiller les fibres de force sans fatigue, dans une semaine allégée."),
    renfoA(1, MER, tours=2, note="Semaine allégée : l'allègement vaut aussi pour le renfo.", pourquoi="L'allègement vaut aussi pour le renfo."),
    footing(40, 6, JEU, "Le plaisir avant tout.", terrain="vallonné tranquille, sans regarder la montre", titre="Footing du réveillon 40'"),
    longue(60, 9, None, "parc, Monts d'Or", DIM,
           "Digérer les fêtes et la semaine. C'est aussi une sortie pour la tête.", "45' en Z2, sans objectif d'allure.",
           "Tu rentres avec plus d'énergie qu'au départ.", "45', ou repos si les fêtes ont été rudes.",
           echauf="10' en Z1.", w=10, retour="5' en Z1.", c=5, titre="Sortie 1 h nature (samedi ou dimanche)",
           benef="Garder le rythme des 4 sorties dans une semaine allégée, et arriver frais au test du 29/12."),
]
# ── BLOC 1 — Construction générale ──
SEMAINES27[53] = [  # S5 · 28 déc. → 3 janv.
    footing(55, 8, LUN, "1re mesure : note allure, FC moyenne, météo, sommeil.", boucle=True),
    renfoB(1, LUN),
    test_montee(MAR, 1, "Ton premier repère chiffré de force en côte. On refera exactement la même montée le 23/02, puis la semaine du LUT. Ta progression d'ici novembre se lira là.",
                "Tu as tenu le même effort jusqu'en haut, sans « exploser » à mi-pente, et tu arrives vidé mais pas arrêté.",
                "malade, mal dormi ou sol verglacé → décale au jeudi 31 (et le footing vallonné au mardi). Un test fait dans de mauvaises conditions ne sert à rien."),
    renfoA(1, MER, note="À préparer pour la phase 2, lestée, qui commence le mercredi 13/01 : un sac à dos, 5-8 kg de charge (bouteilles d'eau, livres) et une marche ou un banc stable.",
           pourquoi="Quadriceps et fessiers : la force qui te fera monter sans t'épuiser."),
    vallonne(50, 7.5, JEU, "marche active", "4 montées d'escaliers en marche active rapide (mains sur les cuisses) + 3 descentes relâchées. " + MARCHE,
             "Sur la SaintéLyon, tu marcheras 20-30 % du temps : la marche rapide en montée, ça s'entraîne."),
    longue(90, 13, 300, "Monts d'Or", DIM,
           "Première sortie de 1h30 et première habitude de nutrition : manger avant d'avoir faim. Elle reste à 1h30 : le test montée de mardi est le premier effort maximal depuis la SaintExpress.",
           "1h05 en Z2. Marche active dès que la FC dépasse 150 en montée. Prise à 1 h : 25-30 g de glucides (1 barre ou 1 gel + quelques gorgées d'eau), même sans faim, dans un passage calme (marche ou plat).",
           "FC moyenne en Z2, prise faite à 1 h, et la dernière demi-heure aussi fluide que la première.",
           "1 h sur un parcours plus plat, en gardant la prise à 1 h.", prises=(60,),
           nutri=_n_sl("1 prise à 1 h : 1 barre ou 1 gel, même sans faim.", g="25-30 g"), titre="Sortie longue 1h30 · Monts d'Or",
           extra=[("Matériel", "Pour la phase 2 du renfo (Renfo B lundi 11/01, Renfo A lesté mercredi 13/01) : sac à dos lestable ou haltères, mini-bande élastique, coussin d'équilibre. À te procurer d'ici le 8/01.")]),
]
SEMAINES27[54] = [  # S6 · 4 → 10 janv.
    footing(55, 9, LUN, "Volume facile, et le moyen fessier qui stabilise ton bassin à chaque foulée."),
    renfoB(1, LUN),
    cotes(8, 30, 1.5, MAR, "La force en montée. Les côtes courtes recrutent les fibres « de force » et améliorent l'économie de course, avec très peu de fatigue.",
          "Repère l'endroit où tu arrives à la 1re (un lampadaire, un panneau) : la 8e l'atteint aussi.", "6 × 30 s. Très fatigué → 50' en Z2 avec 4 lignes droites.",
          km=9.5, dur=60),
    renfoA(1, MER, plus=2, note="Dernière séance de la phase 1 : +2 répétitions par série (14 squats, 10 step-down / jambe, 12 ponts / jambe, 17 montées sur pointes). Mercredi prochain, la phase 2 se fait lestée : sac à dos et 5-8 kg prêts.", pourquoi="On prépare le passage au lesté."),
    vallonne(60, 9, JEU, "fréquence", "4 × 1' de descente ; sur les 20 dernières secondes, compte tes appuis du pied droit. Objectif : +2 appuis sur la 4e par rapport à la 1re.",
             "Des pas plus courts et plus rapides = moins de choc par pas pour les quadriceps."),
    longue(120, 17, 400, "Monts du Lyonnais", DIM,
           "Allonger la durée. Thème du jour : en montée, l'EF, c'est marcher dès que le souffle s'emballe. Sur la SaintéLyon, marcher au bon moment, c'est ce qui permet de courir encore à Lyon.",
           "1h35 en Z2. Règle : FC > 150 ou phrase impossible → marche active. Prises alimentaires à 45' et à 1h30.",
           "FC moyenne en Z2, quasiment rien au-dessus de 160, les 2 prises faites.", "1h40 sur un parcours moins pentu.", prises=(45, 90),
           nutri=_n_sl("2 prises, à 45' et à 1h30.", g="25-30 g par prise (~30 g/h)"),
           extra=[("Matériel", "Rappel pour lundi 11/01 (phase 2 du renfo) : sac à dos lestable ou haltères, mini-bande élastique, coussin d'équilibre.")]),
]
SEMAINES27[55] = [  # S7 · 11 → 17 janv.
    footing(60, 10, LUN, "Le volume facile, la veille de la première pyramide."),
    renfoB(2, LUN),
    cle("Pyramide 1-2-3-4-3-2-1'", "Puissance aérobie (pyramide)", "Le moteur : tu montes les marches, puis tu les redescends", 10.5, 60, MAR,
        "Développer le moteur aérobie. Plus ton plafond est haut, plus l'allure SaintéLyon représente un petit pourcentage de ta capacité, et moins elle te coûte pendant 10 h.",
        "15' en Z2 + 3' de gammes + 3 lignes droites, sur le plat (berges).",
        "1' – 2' – 3' – 4' – 3' – 2' – 1', récup au trot égale à la moitié de l'effort (30 s, 1', 1'30, 2', 1'30, 1'). Les 1' et 2' en Z4 haut, à allure 10 km (~4:40/km, RPE 8). "
        "Les 3' et 4' un cran en dessous, à allure seuil (~4:55/km, RPE 7). Plus c'est long, moins c'est vite. Première pyramide : cale-toi sur le RPE (8 pour les 1' et 2', 7 pour les 3' et 4'), pas sur la montre ; les allures ne sont que des repères.",
        "10' en Z1.", "La descente de la pyramide est aussi rapide que la montée (le 2e « 2' » au moins aussi vite que le 1er), et tu finis le dernier 1' avec l'envie d'accélérer.",
        "1-2-3-3-2-1' (on retire le 4'), ou tout à allure seuil.",
        _ech(15) + [sg("1'", "Allure 10 km ~4:40/km, RPE 8.", 1, "bleu", "10k"), sg("Récup", "30 s au trot.", 0.5, "orange"),
                    sg("2'", "Allure 10 km ~4:40/km, RPE 8.", 2, "bleu", "10k"), sg("Récup", "1' au trot.", 1, "orange"),
                    sg("3'", "Allure seuil ~4:55/km, RPE 7.", 3, "bleu", "seuil"), sg("Récup", "1'30 au trot.", 1.5, "orange"),
                    sg("4'", "Allure seuil ~4:55/km, RPE 7.", 4, "bleu", "seuil"), sg("Récup", "2' au trot.", 2, "orange"),
                    sg("3'", "Allure seuil ~4:55/km, RPE 7.", 3, "bleu", "seuil"), sg("Récup", "1'30 au trot.", 1.5, "orange"),
                    sg("2'", "Allure 10 km ~4:40/km, RPE 8.", 2, "bleu", "10k"), sg("Récup", "1' au trot.", 1, "orange"),
                    sg("1'", "Allure 10 km ~4:40/km, RPE 8.", 1, "bleu", "10k"), sg("Retour au calme", "10' en Z1.", 10, cible="ef")],
        "pyramide", accent=ROUGE, fill=70, rpe="7-8", allure="4:40-4:55/km", fc="Z4 (167-177)", typm="Pyramide",
        benef="Plafond aérobie (seuil et VO2max) : l'allure ultra devient un petit pourcentage de ta capacité."),
    renfoA(2, MER, tours=2, note="1re séance lestée, charge minimale (sac de 5 kg au plus) : la pyramide est la veille et la plus longue sortie du cycle dimanche ; le squat bulgare donne de bonnes courbatures la 1re fois.",
           pourquoi="On passe de l'apprentissage à la force."),
    vallonne(70, 10, JEU, "marche ou course ?", "La même volée d'escaliers 4 fois, en alternant course lente et marche active ; note le temps et la FC en haut. Puis 3 descentes relâchées.",
             "Tu vas découvrir que la marche active coûte moins pour presque la même vitesse : c'est toute la gestion d'un ultra."),
    longue(135, 18.5, 600, "tour des Monts d'Or", DIM,
           "La plus longue sortie du cycle. Thème : partir en dedans pour finir fort. Sur la SaintéLyon, ceux qui arrivent bien à Lyon sont ceux qui sont partis prudemment de Saint-Étienne.",
           "1h50 en Z2 (Mont Thou, Mont Cindre, Mont Verdun), marche active dans les pentes raides. Prises à 45' et à 1h30. Règle : la 2e moitié n'est pas plus dure que la 1re.",
           "Tu finis en te disant « j'aurais pu continuer », et la dernière montée se fait au même effort que la première.",
           "1h45 en coupant le Mont Verdun.", prises=(45, 90), nutri=_n_sl("2 prises, à 45' et à 1h30.", g="25-30 g par prise (~30 g/h)")),
]
SEMAINES27[56] = [  # S8 · 18 → 24 janv.
    footing(40, 6.5, LUN),
    renfoB(2, LUN),
    footing(40, 6.5, MAR, "Un footing facile avant le test de jeudi, sans renfo ce jour-là.", terrain="vallonné léger", lignes=4),
    renfoA(2, VEN, tours=2, note="Placé après le test 30' : un Renfo A lesté 48 h avant l'effort maximal alourdirait les jambes. Semaine allégée.", pourquoi="Après le test, jamais avant : les jambes sont fraîches pour l'effort de jeudi."),
    cle("Test 30'", "Test / recalibrage", "Fixer tes vraies zones : FC et allure seuil", 12, 65, JEU,
        "Fixer tes vraies zones. La FC moyenne des 20 dernières minutes donne ta FC seuil, l'allure moyenne ton allure seuil. Toutes les zones du plan, et plus tard ton allure SaintéLyon, en découlent.",
        "15' en Z2 + 3' de gammes + 3 lignes droites, puis 2' de marche.",
        "30' le plus vite possible, mais de façon régulière. Pars au RPE (7-8, « soutenu mais tenable 30' »), sans te fier à l'allure, les 5 premières minutes, puis accélère si tu peux : un départ trop rapide fausse la FC seuil. Appuie sur « tour » à 10' pour isoler les 20 dernières minutes.",
        "10' en Z1.", "Les 10 dernières minutes sont les plus rapides (ou égales), et tu n'aurais pas pu faire beaucoup plus.",
        "malade ou très fatigué → décale au samedi 23 et fais seulement 1 h en Z2 dimanche.",
        _ech(15) + [sg("Marche", "2' de marche.", 2, "orange"), sg("Test 0-10'", "Départ au RPE 7-8, régulier.", 10, "rouge", "effort"),
                    sg("Test 10-30'", "Les 20 minutes qui comptent : FC moyenne = FC seuil.", 20, "rouge", "effort"),
                    sg("Retour au calme", "10' en Z1.", 10, cible="ef")],
        "test-30", accent=PRIM, fill=82, rpe="9", allure="au RPE (7-8 puis plus fort)", fc="seuil", typm="Test 30'",
        extra=[("Où", "Sur le plat, seul, sans feux (berges du Rhône ou parc de la Tête d'Or). Ceinture cardio obligatoire : la montre au poignet est trop peu fiable pour fixer tes zones."),
               ("À noter", "FC moyenne et allure moyenne des 20 dernières minutes, FC max, météo (vent, température), sommeil et fatigue de la veille, repas : de quoi juger si le test est représentatif."),
               ("Contre-test", "Si le résultat te surprend (FC seuil sous 160 ou au-dessus de 175, ou allure hors de 4:35-5:10/km), ne fige pas les zones : refais un 30' à la place du fartlek de la semaine allégée suivante (S12).")],
        benef="Les zones de l'app ont été posées à partir de ton historique ; ce test les recale sur ta forme réelle de janvier."),
    longue(80, 11.5, 300, "Monts d'Or", DIM,
           "La semaine allégée, c'est là que le corps assimile les 3 semaines précédentes. Pas de défi aujourd'hui.",
           "1h05 en Z2, montre réglée pour n'afficher que la durée.", "Jambes « propres » malgré le test, et l'envie d'attaquer le cycle suivant.",
           "1 h sur le plat.", echauf="10' en Z1.", w=10, retour="5' en Z1.", c=5, titre="Sortie 1h20 EF · Monts d'Or",
           benef="Assimiler le cycle. Bilan du cycle 1 dimanche : chrono du test montée, test 30', renfos faits, allure moyenne des footings EF."),
]
SEMAINES27[57] = [  # S9 · 25 → 31 janv.
    footing(60, 10, LUN, "2e mesure : à ~6:15/km, ta FC a-t-elle baissé depuis le 28/12 ?", boucle=True),
    renfoB(2, LUN),
    cotes(10, 30, 1.5, MAR, "Suite directe des 8 × 30 s du 5/01 : +2 répétitions, soit +25 % de travail de force à la même intensité. La force en montée progresse.",
          "La 10e atteint le même repère que la 1re.", "8 × 30 s, comme le 5/01.", km=10, dur=60,
          sous="10 × 30 s sur la même côte que le 5/01"),
    renfoA(2, MER, pourquoi="Squat bulgare et step-down lesté : ta réserve de quadriceps pour la 2e moitié de la SaintéLyon."),
    vallonne(70, 10, JEU, "fréquence", "5 × 1' de descente, en comptant tes appuis sur les 20 dernières secondes.",
             "Les cuisses s'habituent à freiner : c'est l'excentrique « naturel »."),
    footing(45, 7, VEN, "Le bonus ajoute du volume facile, jamais de l'intensité.", opt=True, titre="Bonus : footing EF 45'"),
    longue(135, 19, 600, "Monts du Lyonnais", DIM,
           "Thème « marche active assumée ». Sur la SaintéLyon, marcher les montées raides n'est pas un échec : c'est la stratégie.",
           "1h50 en Z2. Chaque montée raide (~15 % et plus) ou FC au-dessus de la Z2 → marche active, sans culpabiliser. Prises à 45' et à 1h30 : teste un solide (barre, pâte de fruits) et un gel. Lequel passe le mieux ?",
           "FC moyenne dans ta Z2 (recalée par le test 30'), toutes les montées raides marchées « vite », les 2 prises faites.",
           "1h50 en évitant les plus grosses côtes.", prises=(45, 90), nutri=_n_sl("2 prises, à 45' et à 1h30 : un solide (barre, pâte de fruits) et un gel. Note lequel passe le mieux.", g="25-30 g par prise (~30 g/h)")),
]
SEMAINES27[58] = [  # S10 · 1 → 7 févr.
    footing(60, 10, LUN),
    renfoB(2, LUN),
    cle("VMA courte 2 × (8 × 30 s / 30 s)", "Puissance aérobie (VMA)", "Monter ton plafond, sur le plat (piste ou berges)", 10, 55, MAR,
        "Monter ton plafond. Plus ta VMA est haute, plus l'allure ultra représente un petit pourcentage de ta capacité, donc plus elle est confortable sur 10 h. Tu connais le format (15 × 30/30 l'an dernier).",
        "15' en Z2 + 3' de gammes + 3 lignes droites.",
        "2 séries de 8 × (30 s vite / 30 s au trot), 3' de trot entre les séries. Vite = Z5, ~4:15-4:20/km, RPE 9 : c'est de la VMA, pas un sprint. En 30 s à 4:15/km, tu couvres ~120 m : pose un repère et vise-le.",
        "10' en Z1.", "Chaque 30 s atteint le repère, y compris la 16e.", "8 + 6 répétitions, ou allure 4:25-4:30/km.",
        _ech(15) + reps(8, "30 s vite", "~4:15-4:20/km, RPE 9.", 0.5, 0.5, "30 s au trot.", cible="vma")
        + [sg("Trot", "3' de trot entre les séries.", 3, "orange")]
        + reps(8, "30 s vite", "~4:15-4:20/km, RPE 9.", 0.5, 0.5, "30 s au trot.", cible="vma")
        + [sg("Retour au calme", "10' en Z1.", 10, cible="ef")],
        "vma", accent=ROUGE, fill=75, rpe="9", allure="~4:15-4:20/km", fc="Z5 (≥ 177)", typm="VMA",
        benef="Vitesse de réserve : c'est elle qui rendra l'allure ultra confortable."),
    renfoA(2, MER, pourquoi="Mollets sur une jambe : tes tendons d'Achille pour les escaliers du LUT."),
    vallonne(75, 10.5, JEU, "escalier-relance", "4 montées d'escaliers en marche active, et en haut 10 foulées de relance avant de récupérer + 3 descentes relâchées.",
             "En course, on perd du temps en haut des montées. La relance, ça s'entraîne.",
             extra=("À la frontale", "Fais cette sortie en soirée, à la frontale (batterie chargée) : première répétition de la nuit de la SaintéLyon. Prends une prise de 25-30 g vers 40' pour la répéter dans le noir.")),
    footing(45, 7, VEN, "Le bonus ajoute du volume facile, jamais de l'intensité.", opt=True, titre="Bonus : footing EF 45'"),
    longue(150, 20.5, 700, "Monts du Lyonnais", DIM,
           "La nouvelle norme : 2h30, c'est ta sortie longue « standard » jusqu'au printemps. Thème : boire et manger à heure fixe, avant d'en avoir besoin.",
           "2h05 en Z2, marche active dans les pentes raides. Une prise de 25-30 g toutes les 40' (40', 1h20, 2h), soit ~40 g de glucides/h, dans les passages calmes (marche, plat), et ~400-500 ml d'eau par heure. Programme une alerte sur ta montre.",
           "3 prises faites à l'heure, pas de « fringale », la dernière heure au même effort que la première.", "2h15 en coupant une boucle.",
           prises=(40, 80, 120), nutri=_n_sl("Toutes les 40' (40', 1h20, 2h) : 25-30 g par prise, soit ~40 g de glucides/h.", "~400-500 ml par heure, alerte programmée sur la montre.", g="25-30 g par prise (~40 g/h)")),
]
SEMAINES27[59] = [  # S11 · 8 → 14 févr.
    footing(65, 10.5, LUN),
    renfoB(2, LUN),
    cotes(8, 45, 2, MAR, "Des montées plus longues. On passe de la force pure à la puissance qui dure, exactement ce que demandent les montées du LUT (1 à 4 min). Fil des côtes : 8 × 30 s → 10 × 30 s → 8 × 45 s.",
          "Même repère d'arrivée de la 1re à la 8e, et la même posture (buste droit) jusqu'en haut.", "6 × 45 s.", km=11, dur=70,
          sous="8 × 45 s en côte (6-8 %) · la FC qui grimpe vers la Z5 en fin de répétition, c'est normal"),
    renfoA(2, MER),
    vallonne(75, 10.5, JEU, "regard loin", "3 × 1' de descente sur sentier, le regard 3-4 m devant, jamais sur tes pieds ; puis 3 descentes d'escaliers en technique (regard 3 marches devant, main près de la rampe), la spécialité du LUT.",
             "De nuit, la frontale éclaire quelques mètres devant toi : on apprend à lire le terrain à l'avance. Les escaliers du LUT s'apprivoisent ici."),
    footing(50, 8, VEN, "Le bonus ajoute du volume facile, jamais de l'intensité.", opt=True, titre="Bonus : footing EF 50'"),
    longue(150, 21, 750, "tour des Monts d'Or, version longue", DIM,
           "Courir propre sur jambes fatiguées, le thème central de la SaintéLyon, dont la 2e moitié descend vers Lyon.",
           "2h05 en Z2 (Mont Thou, Mont Cindre, Mont Verdun), prises toutes les 40-45'. Les 30 dernières minutes : focus technique en descente (pas courts, pieds silencieux, regard loin), même si les jambes sont lourdes.",
           "La dernière descente est aussi propre que la première (pas de pieds qui « claquent »).",
           "2h15, en gardant le focus des 30 dernières minutes.", prises=(45, 90, 130), nutri=_n_sl("Toutes les 40-45' : 25-30 g par prise, ~40 g/h.", g="25-30 g par prise (~40 g/h)")),
]
SEMAINES27[60] = [  # S12 · 15 → 21 févr.
    footing(45, 7.5, LUN),
    renfoB(2, LUN),
    cle("Fartlek « à la carte »", "Fartlek", "C'est toi qui choisis les repères, la montre ne dicte rien", 8.5, 50, MAR,
        "Garder du rythme sans fatigue, et le plaisir de courir. C'est toi qui choisis les repères, la montre ne dicte rien.",
        "15' en Z2.", "~25' avec 8 accélérations de 30 s à 1'30, au choix, déclenchées par le terrain (un pont, une montée, un lampadaire). RPE 6-7 (Z3 → bas de Z4), jamais à fond. Récup au trot aussi longue que l'accélération.",
        "10' en Z1.", "Aucune accélération au-dessus du RPE 7, et tu rentres avec le sourire.", "45' en Z2 avec 4 lignes droites.",
        [sg("Échauffement", "15' en Z2.", 15, cible="ef"), sg("Fartlek libre", "8 accélérations de 30 s à 1'30 au choix, RPE 6-7, récup égale.", 25, "bleu", "effort"),
         sg("Retour au calme", "10' en Z1.", 10, cible="ef")],
        "fartlek", fill=45, rpe="6-7", allure="au feeling (Z3 → bas de Z4)", fc="154-170", typm="Fartlek", shoe=None,
        benef="Semaine allégée : on progresse pendant la récupération, pas pendant l'effort."),
    renfoA(2, MER, tours=2, note="Semaine allégée.", pourquoi="L'allègement vaut aussi pour le renfo."),
    vallonne(50, 7.5, JEU, pourquoi="Juste le plaisir du terrain, sans jeu."),
    longue(105, 15, 500, "Monts d'Or ou Monts du Lyonnais", DIM,
           "Assimiler. Une sortie longue « courte » qui garde l'habitude sans creuser.", "1h30 en Z2, une prise à 45' (l'habitude).",
           "Jambes légères, aucune fatigue le lendemain.", "1h30.", echauf="10' en Z1.", w=10, retour="5' en Z1.", c=5, prises=(45,),
           titre="Sortie 1h45", nutri=_n_sl("1 prise à 45' (25-30 g), pour l'habitude.", g="25-30 g"),
           benef="Bilan du cycle 2 dimanche : ressenti des 2h30, nutrition (qu'est-ce qui passe bien ?), renfos faits, footings EF dans ta Z2."),
]
SEMAINES27[61] = [  # S13 · 22 → 28 févr.
    footing(65, 10.5, LUN, "3e mesure de la boucle.", boucle=True),
    renfoB(2, LUN),
    test_montee(MAR, 2, "Mesurer 8 semaines de travail, dans les mêmes conditions de fraîcheur que le 29/12 (juste après une semaine allégée).",
                "Chrono plus rapide, ou même chrono avec une FC moyenne plus basse.",
                "pluie, vent fort ou malade → décale au jeudi 25 (et le footing vallonné au mardi). Un test ne vaut que s'il est comparable."),
    renfoA(2, MER),
    vallonne(75, 10.5, JEU, "mix", "5 descentes, une consigne par descente (relâché, silencieux, fréquence, regard loin), puis la 5e en combinant tout ; une des descentes se fait dans des escaliers.",
             "On assemble tout ce que tu as appris depuis décembre."),
    footing(50, 8, VEN, "Le bonus ajoute du volume facile, jamais de l'intensité.", opt=True, titre="Bonus : footing EF 50'"),
    longue(170, 24, 1000, "Monts du Lyonnais", DIM,
           "La plus longue et la plus grosse sortie de l'hiver : ~1 000 m de D+, plus d'un tiers du dénivelé de la SaintéLyon, et le pont vers la durée du Pilatrail (4 h sur le tracé en S22). Thème : monter en marche active, descendre en technique.",
           "2h25 en Z2, sous le plafond de l'allure ultra : FC ≤ 150 sur le plat, ≤ 160 en montée. Prises toutes les 40' (30-35 g chacune, ~45-50 g/h), ~500 ml d'eau par heure. Dans chaque descente, applique le jeu « mix » de jeudi.",
           "FC en Z2 dans les montées grâce à la marche, les 4 prises passées sans gêne, et des quadriceps encore « présents » dans la dernière descente.",
           "2h30 et ~700 m de D+ si les jambes sont lourdes (jamais moins de 2h15).", prises=(40, 80, 120, 155),
           nutri=_n_sl("Toutes les 40' (40', 1h20, 2h, 2h35) : 30-35 g par prise, soit ~45-50 g/h.", "~500 ml par heure.", g="30-35 g par prise (~45-50 g/h)"),
           titre="Sortie longue 2h50 · Monts du Lyonnais",
           allure="~7:05/km de moyenne, marche comprise (FC plafonnée)", fc="≤ 150 plat · ≤ 160 montée"),
]
SEMAINES27[62] = [  # S14 · 1 → 7 mars (EVG du 5 au 7)
    footing(60, 10, LUN),
    renfoB(2, LUN),
    cle("Seuil 3 × 8'", "Seuil (puissance aérobie)", "Confortablement dur, sur le plat", 11.5, 65, MAR,
        "Le seuil, c'est l'allure que tu tiendras dans les longues montées et les relances du LUT, et ce qui repousse le moment où tu « coinces ». On prépare le bloc 2.",
        "15' en Z2 + 3' de gammes + 3 lignes droites.",
        "3 × 8' à allure seuil (celle issue du test du 21/01 ; provisoire ~4:55/km), récup 2' au trot. Bas de la Z4, RPE 7 : « confortablement dur », tu pourrais dire 3-4 mots.",
        "10' en Z1.", "Le 3e bloc à la même allure que le 1er (± 5 s/km), sans dépasser le haut de ta FC seuil.", "3 × 6', ou 2 × 8'.",
        _ech(15) + reps(3, "Seuil", "8' à allure seuil (~4:55/km), RPE 7.", 8, 2, "2' au trot.", cible="seuil")
        + [sg("Retour au calme", "10' en Z1.", 10, cible="ef")],
        "seuil", accent=GRIS, fill=70, rpe="7", allure="~4:55/km (seuil)", fc="bas de Z4 (167-172)", typm="Seuil 3×8",
        benef="Élever le seuil : l'allure des longues montées du LUT, et ce qui repousse le moment où tu coinces."),
    renfoA(2, MAR, tours=2, sans="Squat bulgare", note="Le soir, sans squat bulgare : le seuil est le matin et la sortie longue arrive jeudi, 36 h plus tard. Dernière séance de la phase 2.",
           pourquoi="Dernière séance de la phase 2."),
    footing(45, 7.5, MER, "Vraiment facile : la sortie longue est demain.", terrain="sur le plat"),
    longue(135, 17, 700, None, JEU,
           "Garder ta sortie longue de la semaine malgré l'EVG. 48 h après le seuil, c'est une sortie de pure endurance.",
           "1h50 en Z2, marche active dans les pentes raides, prises toutes les 40' (30-35 g).", "Tu finis frais, prêt pour le week-end.", "1h45.",
           prises=(40, 80, 120), titre="Sortie longue 2h15 · avancée au jeudi (EVG)", nutri=_n_sl("Toutes les 40' : 30-35 g par prise, ~45-50 g/h.", g="30-35 g par prise (~45-50 g/h)"),
           extra=[("Matériel", "Pour lundi 8/03 (phase 3 du renfo) : une corde à sauter.")]),
    recup(30, 5, VEN, "Option : footing récup 30' avant l'EVG", "Vendredi matin, si tu en as envie avant de partir. Une activité sportive prévue au week-end compte.", opt=True),
]
# ── BLOC 2 — Spécifique LUT ──
SEMAINES27[63] = [  # S15 · 8 → 14 mars
    footing(50, 8, LUN, "Remise en route. Pas de boucle de référence ce lundi : au lendemain de l'EVG, la FC serait faussée (prochaine mesure : 29/03)."),
    renfoB(3, LUN),
    cle("Côtes longues 6 × 2'30", "Côtes — force / économie", "L'effort d'un 10 km, la durée des montées du LUT", 12, 75, MAR,
        "Les montées du LUT durent 1 à 4 min : on travaille exactement cette durée. Fil des côtes : 30 s → 45 s → 2'30, de la force à la puissance qui dure. Pour la SaintéLyon, c'est ta « caisse » en montée.",
        "20' en Z2 + 3' de gammes + 3 lignes droites.",
        "6 × 2'30 en côte (5-7 %), l'effort d'un 10 km : Z4, RPE 7-8, régulier du début à la fin. FC en fin de répétition dans le haut de ta Z4 (≤ 177) : si tu la dépasses, ralentis à la suivante. Récup en redescendant au trot (~2'30-3').",
        "15' en Z1.", "Même point d'arrivée de la 1re à la 6e (à 10 m près), et la 6e n'est pas la plus dure.", "5 × 2'30, ou 6 × 2'.",
        _ech() + reps(6, "Côte longue", "2'30 à l'effort 10 km, Z4, RPE 7-8.", 2.5, 2.75) + [sg("Retour au calme", "15' en Z1.", 15, cible="ef")],
        "cotes-longues", fill=68, rpe="7-8", fc="Z4 (167-177)", typm="Côtes longues",
        extra=[("Plan B", "Si l'EVG a été arrosé ou que tu as peu dormi : lundi et mardi en Z2, séance clé (+ Renfo A) au mercredi, jeudi tout en technique et sortie longue dimanche.")]),
    renfoA(3, MAR, tours=2, series=2, charge="8-10 kg", note="1re séance de la phase 3, allégée : sauts 2 × 5, circuit 2 tours, sac de 8-10 kg pour entrer dans la phase, de préférence le soir (jambes plus fraîches pour les sauts).",
           pourquoi="Jour dur vraiment dur, jour facile vraiment facile : mercredi devient repos."),
    vallonne(75, 10.5, JEU, "escaliers", "6 descentes d'escaliers ; les 3 premières en technique pure (pieds légers, regard 3 marches devant, main près de la rampe), "
             "les 3 suivantes plus vite si les cuisses sont libres. Cuisses encore raides du renfo → tout en technique.",
             "La spécialité du LUT, et pour la SaintéLyon, la confiance en descente."),
    footing(50, 8, VEN, "Le bonus ajoute du volume facile, jamais de l'intensité.", opt=True, titre="Bonus : footing EF 50'"),
    longue(135, 19.5, 750, None, DIM,
           "Courir fort après 1h30. Au LUT, il faudra encore monter fort au bout de 2 h ; à la SaintéLyon, relancer fatigué. Premier test de ta nutrition de course.",
           "1h15 en Z2 (marche active dans les pentes raides), puis 2 × 10' en montée (une longue côte ou un enchaînement de montées) à effort course LUT : RPE 7, du haut de la Z3 au bas de la Z4. "
           "Récup 5' en Z1-Z2 entre les deux. Prises à 45' et à 1h30 (juste avant le 1er bloc).",
           "Le 2e bloc au même effort que le 1er, sans dépasser le RPE 7.", "un seul bloc de 10', ou 2 h tout en Z2.", prises=(45,),
           retour="15-20' en Z1-Z2.", c=20, titre="Sortie longue 2h15 dont 2 × 10' à effort course",
           blocs=(90, [(1, "violet", "Prise 2", "Juste avant le 1er bloc."), (10, "bleu", "Bloc course 1/2", "10' en montée à effort course LUT, RPE 7."),
                       (5, "vert", "Récup", "5' en Z1-Z2."), (10, "bleu", "Bloc course 2/2", "10' en montée à effort course LUT, RPE 7.")]),
           nutri=_nutri("Nutrition de course (1er test)", ("Prises", "À 45' et à 1h30, juste avant le 1er bloc : les produits que tu prévois pour le LUT, 30-35 g par prise (~45 g/h)."),
                        ("Eau", "Quelques gorgées toutes les 10-15'.")), shoe=NOVA_J,
           benef="Relancer et monter fort sur jambes fatiguées, et premier test de la nutrition de course."),
]
SEMAINES27[64] = [  # S16 · 15 → 21 mars (mariage du 19 au 21)
    footing(50, 8, LUN),
    renfoB(3, LUN),
    cle("Séance « urban trail » 5 × (2' + 1')", "Spécifique trail urbain", "Montée forte + descente technique, à la Croix-Rousse", 10, 70, MAR,
        "Enchaîner montée forte et descente technique, comme en course. C'est la séance la plus proche du LUT, à 19 jours de la course : le bon moment pour un dernier stimulus spécifique. Pour la SaintéLyon, c'est aussi apprendre à relancer en bas d'une descente.",
        "20' en Z2 jusqu'aux pentes + 3' de gammes + 2 montées d'escaliers tranquilles.",
        "5 × [2' de montée forte (escaliers, montée de la Grande-Côte), RPE 8, Z4, enchaînées avec 1' de descente technique rapide], récup 2' au trot ou en marchant sur le plat. "
        "Petites marches : courues. Marches hautes : marche active rapide. En descente : pieds légers, regard 3 marches devant, rampe à portée de main.",
        "15' en Z1.", "À la 5e, tu atteins en 2' le même point qu'à la 1re, et aucune descente n'est « subie ».", "4 répétitions, ou montées à RPE 7.",
        [sg("Échauffement", "20' en Z2 jusqu'aux pentes.", 20, cible="ef"), sg("Gammes + escaliers", "3' de gammes + 2 montées d'escaliers tranquilles.", 5, cible="effort")]
        + sum([[sg(f"Montée forte {i + 1}/5", "2' de montée, RPE 8, Z4.", 2, "bleu", "effort", "×5"),
                sg(f"Descente technique {i + 1}/5", "1' de descente rapide et propre.", 1, "bleu", "effort", "×5")]
               + ([sg(f"Récup {i + 1}", "2' au trot ou en marchant sur le plat.", 2, "orange")] if i < 4 else []) for i in range(5)], [])
        + [sg("Retour au calme", "15' en Z1.", 15, cible="ef")],
        "urban-trail", accent=PRIM, fill=68, rpe="8", fc="Z4 (167-177)", typm="Urban trail",
        benef="Le dernier stimulus spécifique avant le LUT : montée forte, descente technique, relance."),
    renfoA(3, MAR, tours=2, series=2, charge="8-10 kg", note="Le soir, version mariage : sauts 2 × 5, circuit 2 tours, mêmes charges que la semaine dernière. Les courbatures culminent 24 à 72 h après : elles seront passées samedi.",
           pourquoi="Renfo allégé avant le mariage."),
    footing(40, 6.5, JEU, "Garder des jambes vives. Si la logistique déborde, c'est la séance qu'on saute sans regret.", lignes=4),
]
SEMAINES27[65] = [  # S17 · 22 → 28 mars
    recup(40, 6, LUN, "Footing de décrassage 40'", "Relancer la circulation après 3 jours sans courir, sans rien demander au corps. Nuit très courte → repos, et lundi-mardi glissent d'un jour (jeudi et samedi ne bougent pas).",
          extra=("Zone", "Z1-Z2, sur le plat.")),
    renfoB(3, LUN),
    footing(50, 8, MAR, "À 12 jours de la course, on entretient la force sans en construire : une grosse séance ne serait pas digérée à temps.", cotes=6),
    renfoA(3, MAR, tours=2, series=2, charge="6-8 kg", note="Le soir, le dernier avant le LUT : on entretient, rien de nouveau. Sauts 2 × 5, circuit 2 tours, charges −20 % (sac de 6-8 kg).",
           pourquoi="Entretenir la force sans en construire."),
    vallonne(55, 8, JEU, "escaliers", "4 montées en marche active + 10 foulées de relance en haut, 4 descentes d'escaliers en technique.",
             "Les gestes du LUT doivent devenir automatiques."),
    recup(35, 5.5, VEN, "Footing récup 35'", "Semaine complète : la sortie de samedi se prépare avec des jambes qui tournent. Si la fatigue du mariage est encore là, passe-le en marche."),
    cle("Sortie vallonnée Lyon 1h50 · 2 × 10' à effort course", "Spécifique trail urbain", "Fourvière, Saint-Jean, Croix-Rousse · escaliers · ~650 m D+ · départ 9 h", 17, 110, SAM,
        "Pas de reco du parcours (semaine du mariage) : cette sortie la remplace. Elle répète tout ce que le jour J demande : départ à 9 h, petit-déjeuner à la même heure, gels à 40' et 1h20, escaliers et relances à effort course. Dernière grosse séance avant le LUT, à J-8.",
        "15' en Z2 + 3' de gammes + 3 lignes droites.",
        "20' de Z2 vallonné, prise à 40', puis ~25' d'escaliers et de relances en marche active. Ensuite 2 × 10' à effort course LUT (RPE 7, haut de la Z3 sur le plat, RPE 8 maximum dans les montées, 10 foulées de relance en haut de chaque montée), 5' de récup entre les deux avec la prise à 1h20, puis 15' en Z2.",
        "5' en Z1, puis marche.",
        "Les 2 blocs au même effort (pas plus de 5 pulsations de dérive), les 2 prises passent sans gêne digestive, et tu finis en pouvant encore relancer.",
        "encore fatigué du mariage → 1h30 avec un seul bloc de 10'. Vraiment cuit → 1h15 en Z2 seulement, et on règle l'effort au bilan.",
        _ech(15) + [sg("Z2 vallonné", "20' en Z2, marche active dans les escaliers raides.", 20, cible="ef"),
                    sg("Prise 1", "Gel du jour J, 30-35 g, dans un passage calme.", 1, "violet"),
                    sg("Escaliers et relances", "24' en Z2 : escaliers en marche active, 10 foulées de relance en haut de chaque montée.", 24, cible="ef"),
                    sg("Bloc course 1/2", "10' à effort course LUT, RPE 7 (8 maximum en montée).", 10, "bleu", "effort", "×2"),
                    sg("Récup", "4' en Z1-Z2.", 4, "orange"),
                    sg("Prise 2", "Gel du jour J, 30-35 g, avant le 2e bloc.", 1, "violet"),
                    sg("Bloc course 2/2", "10' à effort course LUT, RPE 7 (8 maximum en montée).", 10, "bleu", "effort", "×2"),
                    sg("Z2", "15' en Z2.", 15, cible="ef"), sg("Retour au calme", "5' en Z1, puis marche.", 5, cible="ef")],
        "sortie-lyon", accent=PRIM, fill=72, rpe="7-8", fc="haut de Z3 (160-167)", typm="Sortie Lyon", dplus=650,
        extra=[("Départ à 9 h", "Pars à 9 h, comme le jour J (départ probable), et prends le même petit-déjeuner 3 h avant, vers 6 h. Rien de neuf."),
               ("Parcours", "Fourvière, Saint-Jean, pentes de la Croix-Rousse : enchaîne les escaliers que tu connais. Si la trace officielle du 25 km est publiée d'ici là, reprends-en les passages les plus techniques."),
               ("Nutrition (répétition générale)", "Les gels du jour J, à 40' et à 1h20, 30-35 g chacun, dans un passage calme (marche ou plat) avec quelques gorgées d'eau. Note la tolérance : si tout passe, tu peux viser 40-50 g/h au LUT.")],
        nutri=_nutri("Répétition générale de la nutrition LUT", ("Avant", "Petit-déjeuner de course 3 h avant un départ à 9 h, vers 6 h."),
                     ("Prises", "À 40' et à 1h20, avec les produits du jour J, 30-35 g chacune."),
                     ("Où", "Dans un passage calme : marche, plat, FC sous ~150.")),
        shoe=NOVA_V, benef="Répéter le jour J (heure, petit-déjeuner, gels, escaliers, effort course) à J-8. Dimanche : bilan pré-LUT (objectif chrono, consigne de course)."),
]
SEMAINES27[66] = [  # S18 · 29 mars → 4 avril (LUT)
    footing(55, 8.5, LUN, "4e mesure, jambes fraîches.", boucle=True),
    renfoB(3, LUN, note="Sans ajouter de charge. Le seul renfo de la semaine, à 6 jours de la course."),
    cle("Rappel côte 4-5 × 1'", "Côtes — force / économie", "4-5 × 1' en côte à RPE 7 · non chronométré", 6.5, 40, MAR,
        "Garder une touche d'intensité à J-5, sans fatigue : un rappel court, pas un test. Le test montée n°3 est reporté au mardi 13 avril (S20), après la récupération du LUT, quand il se comparera honnêtement aux n°1 et n°2.",
        "15' en Z2 + 3' de gammes + 3 lignes droites, jusqu'au pied d'une côte.",
        "4 à 5 × 1' en côte à RPE 7 (soutenu, jamais à fond), sans chrono ni repère de temps. Récup en redescendant en marchant. Si les jambes sont lourdes, 4 suffisent.",
        "10' en Z1.", "Tu finis en ayant l'impression d'en avoir gardé, et sans courbatures le lendemain.",
        "jambes lourdes, nuit courte ou météo pourrie → 4 lignes droites sur le plat, sans côte.",
        _ech(15) + reps(5, "Côte", "1' en côte, RPE 7, non chronométré.", 1, 1, "Redescente en marchant.") + [sg("Retour au calme", "10' en Z1.", 10, cible="ef")],
        "rappel-cotes", fill=50, rpe="7", typm="Rappel côtes",
        extra=[("Test montée n°3", "Reporté au mardi 13 avril (S20). Pas de chrono cette semaine : le LUT passe avant la mesure.")],
        benef="Rappel d'intensité à J-5, sans fatigue ni chrono."),
    footing(30, 5, JEU, "Garder la foulée vive, sans fatigue.", lignes=4),
    footing(20, 3, SAM, "Les jambes restent éveillées, et ça calme les nerfs.", lignes=3, opt=True,
            titre="Déblocage 20' + 3 lignes droites (ou repos)"),
]


def _lut():
    return fiche("LUT 25 km / ~1 050 m D+ (à confirmer)", "Course — Objectif LUT", "La seule course de l'année où tu as le droit de te lâcher · en dedans au début, tout donner à la fin",
                 25, 170, DIM,
                 "Valider le travail de force et d'intensité de l'hiver sur un format court et rythmé. Tu as le droit de te lâcher, et on va le faire intelligemment : en dedans au début, tout donner à la fin. "
                 "Pour la SaintéLyon, c'est ta première répétition de gestion d'allure et de ravito en course.",
                 _st(("Objectif chrono", "Fixé au bilan du 28/03 à partir de ta sortie vallonnée du 27/03 (fourchette de départ : 2h45-3h10, durée ~2h50). Ta vraie consigne reste l'effort par tiers, pas le chrono."),
                     ("La veille", "Dîner normal, riche en glucides (pâtes, riz), sans excès de fibres ni d'alcool. Sac prêt : dossard, épingles, gels, flasque, tenue déjà testée. Rien de neuf."),
                     ("Le matin", "Le petit-déjeuner testé le 27/03, 3 h avant le départ (départ probable à 9 h, à confirmer). ~500 ml d'eau en petites gorgées dans les 2 h qui précèdent."),
                     ("Échauffement (20', terminé 10-15' avant le départ)", "10' en Z1-Z2, 3' de gammes, 3 lignes droites à allure course, 2 montées de 15 s (marches ou côte) au rythme course. Garde une couche jusqu'au départ."),
                     ("Km 0 → 7 · RPE 6 · Z3", "En dedans. Ne te bats pas dans les premiers escaliers : les bouchons sont normaux, et doubler dans les marches coûte cher."),
                     ("Km 7 → 18 · RPE 7 · haut de Z3, Z4 en montée", "Ton allure. Marches hautes en marche active, petites marches courues. En haut de chaque montée, 10 foulées de relance."),
                     ("Km 18 → arrivée · RPE 8-9", "Tu te lâches. Si tu as respecté les deux premiers tiers, c'est là que tu doubles."),
                     ("Descentes d'escaliers", "Pieds légers, regard 3 marches devant, main près de la rampe dans la foule ou sur marches mouillées. Tu gagnes plus de temps en relançant en bas qu'en prenant des risques dans les marches."),
                     ("Après le LUT", "1 jour de récup par 10 km de course. Lundi et mardi repos (marche), mercredi footing 30' en Z1 si les jambes sont d'accord. Pas de renfo avant jeudi.")),
                 "Valider la force et l'intensité de l'hiver, et répéter la gestion d'allure et le ravito avant la saison de trail.",
                 "Repère FC : en Z4 sur le plat pendant la première heure = parti trop vite, lève le pied tout de suite. Coup de moins bien → marche 1-2', mange, relance. "
                 "Crampe → marche, bois, étire doucement. Douleur qui modifie ta foulée → règle n°4 : on s'arrête, l'objectif de l'année reste la SaintéLyon. "
                 "Fièvre ou malade le matin → pas de départ. Si ça coince en course → tu finis en Z2, sans regret : c'est une course B.",
                 [{"titre": "Critère de réussite", "texte": "Le dernier tiers est ton plus fort (tu doubles plus que tu n'es doublé), le ravito est suivi, et tes descentes d'escaliers restent maîtrisées jusqu'au bout."},
                  {"titre": "Départ et parcours à confirmer", "texte": "Date confirmée : dimanche 4 avril 2027. Départ probable à 9 h ; distance (25 km) et D+ à confirmer à la publication du parcours. Si le plan bouge, on garde la logique : sortie spécifique à J-8, rappel à J-5, Renfo B au plus tard à J-3."}],
                 accent=ROUGE, fill=100, rpe="6 → 9", allure="par tiers (RPE 6 → 9)", fc="Z3 puis Z4", typm="Course B", dplus=1050,
                 nutri=_nutri("Ravito LUT (~2h45 d'effort)", ("Gels", "3 gels ou équivalent à 40', 1h20 et 2h (30-35 g chacun), plus 1 gel de secours. 40-50 g de glucides/h si la tolérance est confirmée le 27/03."),
                              ("Eau", "Flasque de 500 ml remplie à chaque ravito, quelques gorgées toutes les 10-15'."),
                              ("Quand", "De préférence au pied d'une montée, en marchant.")),
                 shoe=NOVA_V, legende=[{"c": ROUGE, "l": "Course"}])


SEMAINES27[66].append(_lut())

# ── BLOC 3 — Trail & montagne → Pilatrail (S19-S25, 5 avril → 23 mai) ──
# Esquisse de l'audit coach (docs/saison-2027/AUDIT-COACH.md §3.2, audit A §6.3), validée par Loïc le 7/12/2026 :
# 1 semaine de récupération, 4 de charge, 2 d'affûtage ; pic à ~59 km et ~2 100 m D+ (et non 65-80 km) ;
# sortie longue 1h30 → 2h45 → 3h15 → 4 h (reco du 1er mai) → week-end choc ; descente dédiée en S21 ;
# renfo excentrique dès S22 ; nutrition 50 → 60-70 g/h ; allure Pilatrail = plafond de FC (provisoire, recalé au lot 2).
PLAF = "FC ≤ 150 sur le plat, ≤ 160 en montée"
FC_PLAF = "≤ 150 plat · ≤ 160 montée"


def _al(km, dur):
    """Allure moyenne réaliste d'une sortie en montagne (marche comprise) : 25 km en 240 min -> '~9:36/km de moyenne (FC plafonnée)'."""
    t = dur * 60 / km
    return f"~{int(t // 60)}:{int(t % 60):02d}/km de moyenne, marche comprise (FC plafonnée)"  # plafond provisoire de l'allure ultra (audit A §7) : à recaler au lot 2
C_PLAF = {"titre": "L'allure Pilatrail",
          "texte": f"{PLAF}, marche active dès ~15 % de pente ou dès que la FC dépasse le plafond. C'est l'allure de 6-7 h d'effort, et le brouillon de celle de la SaintéLyon : "
                   "la SaintExpress, courue à FC 158 de moyenne, a montré ce que coûte une allure trop haute."}


def _n_course(titre, g, prises_txt, solide=None, eau="500-750 ml par heure, avec du sel (boisson d'effort ou pastilles) au-delà de 3 h."):
    items = [("Prises", prises_txt), ("Quantité", g)]
    if solide:
        items.append(("Solide salé", solide))
    items += [("Eau", eau),
              ("Où", "Dans les passages calmes : montée en marche ou plat, FC sous ~150. Jamais en pleine descente ni à FC haute : c'est la leçon de la SaintExpress."),
              ("Carnet", "Produit, quantité, heure, FC au moment de la prise, tolérance. Le menu du 23 mai se décide sur ces notes.")]
    return _nutri(titre, *items)


def descente(jour):
    s = (_ech(20, lignes=2)
         + sum([[sg(f"Descente {i + 1}/6", "3' de descente rapide et relâchée : pas courts et rapides, pieds légers, regard 5-10 m devant.", 3, "bleu", "effort", "×6")]
                + ([sg(f"Remontée {i + 1}", "~5' de remontée en marche active, Z2.", 5, "orange")] if i < 5 else []) for i in range(6)], [])
         + [sg("Retour au calme", "10' en Z1 sur le plat.", 10, cible="ef")])
    return cle("Descentes 6 × 3'", "Descente — excentrique", "6 × 3' de descente rapide sur sentier · remontée en marche active", 11, 78, jour,
               "La première vraie séance de descente du printemps, à 5 semaines du Pilatrail. Les quadriceps s'adaptent dès la première grosse séance de descente : "
               "les courbatures des suivantes (reco, week-end choc, course) seront bien moindres. C'est pour ça qu'elle arrive tôt, et pas la semaine de course.",
               "20' en Z2 jusqu'en haut d'un sentier de 8-12 % (Monts d'Or : Mont Cindre ou Mont Thou ; à défaut, les chemins de Fourvière) + 3' de gammes + 2 lignes droites.",
               "6 × 3' de descente rapide sur sentier roulant, RPE 6-7 : pas courts et rapides (fréquence avant amplitude), pieds légers et silencieux, regard 5-10 m devant, "
               "bras un peu écartés pour l'équilibre, buste légèrement en avant (jamais en arrière, assis sur les talons). Remontée en marche active (~5', Z2) : c'est la récup. "
               "~400 m de descente au total.",
               "10' en Z1 sur le plat.",
               "La 6e descente aussi rapide et aussi silencieuse que la 1re, sans douleur au genou.",
               "4 descentes au lieu de 6. Douleur au genou ou sous la rotule → stop, retour en marchant.",
               s, "descente", accent=PRIM, fill=62, rpe="6-7", allure="rapide en descente, à l'aise", fc="Z2-Z3 (la FC monte peu en descente)",
               typm="Descente", shoe=CASC, dplus=400,
               extra=[("Les courbatures", "Elles culminent 24 à 72 h après (jeudi-vendredi) : c'est normal et c'est le but. Jeudi, on ne descend pas vite. Elles ne doivent plus être là dimanche.")],
               benef="Les quadriceps apprennent à freiner : c'est ce qui décidera du Pilatrail (finir en courant les descentes) et de la SaintéLyon, qui finit en descente vers Lyon.")


def seuil_cote(jour):
    s = _ech(15) + reps(3, "Seuil en côte", "10' en montée de 4-6 %, haut de Z3-bas de Z4, RPE 7.", 10, 5, "Redescente au trot (~5').", cible="effort") \
        + [sg("Retour au calme", "10' en Z1.", 10, cible="ef")]
    return cle("Seuil en côte 3 × 10'", "Seuil en côte (puissance aérobie)", "3 × 10' en faux-plat montant, confortablement dur", 12, 70, jour,
               "Le seuil en montée, c'est ce qui rend l'allure Pilatrail confortable : plus ton seuil monte, plus le plafond de 160 en montée devient une allure facile. "
               "Après le seuil sur le plat (S14) et les côtes longues (S15), on assemble les deux.",
               "15' en Z2 + 3' de gammes + 3 lignes droites, jusqu'au pied d'une longue montée de 4-6 %.",
               "3 × 10' en montée régulière de 4-6 %, haut de Z3 à bas de Z4 (160-172), RPE 7 : « confortablement dur », tu pourrais dire 3-4 mots. "
               "En courant du début à la fin (la pente est douce). Récup en redescendant au trot (~5').",
               "10' en Z1.", "Le 3e bloc au même effort et au même point d'arrivée (± 50 m) que le 1er, sans dépasser 172.", "2 × 10', ou 3 × 8'.",
               s, "seuil-cote", accent=GRIS, fill=70, rpe="7", fc="haut de Z3-bas de Z4 (160-172)", typm="Seuil côte", shoe=CASC, dplus=400,
               extra=[("Le parcours", "Une longue route ou piste en faux-plat montant de 4-6 % sur 2 km environ (Monts d'Or, côté Saint-Cyr ou Saint-Didier). Pas de montée trouvée : 3 × 10' sur tapis à 5 %.")],
               benef="Élever le seuil en montée : l'allure Pilatrail devient plus facile, et le plafond de FC de la SaintéLyon aussi.")


def cotes_pilat(jour):
    s = _ech(15) + reps(5, "Montée", "3' en montée à effort Pilatrail : FC ≤ 160, marche active si la pente dépasse ~15 %.", 3, 3, "Redescente au trot.", coul="bleu") \
        + [sg("Descente propre", "10' de descente continue, relâchée, à l'allure de course.", 10, "bleu", "effort"), sg("Retour au calme", "10' en Z1.", 10, cible="ef")]
    return cle("Montées à effort Pilatrail 5 × 3' + 10' de descente", "Spécifique trail", "Répéter l'allure de course en montée et en descente · sans fatigue", 10, 67, jour,
               "À 12 jours de la course, on ne construit plus : on répète. 5 montées au plafond de FC du jour J, puis une longue descente à l'allure de course, pour que le geste "
               "et le rythme soient automatiques le 23 mai.",
               "15' en Z2 + 3' de gammes + 3 lignes droites, jusqu'au pied d'une côte de 8-15 % (Fourvière ou Monts d'Or).",
               "5 × 3' en montée à effort Pilatrail : " + PLAF.split(", ")[1] + ", course lente ou marche active selon la pente. Récup en redescendant au trot (~3'). "
               "Puis 10' de descente continue à l'allure de course : relâché, pas courts, regard loin.",
               "10' en Z1.", "Les 5 montées sous 160 sans y penser, et une descente fluide du début à la fin.",
               "3 montées, et la descente en 5'.",
               s, "effort-pilat", accent=PRIM, fill=52, rpe="5-6", fc="≤ 160 en montée", typm="Effort Pilatrail", shoe=CASC, dplus=350,
               benef="Automatiser l'allure de course en montée et en descente, sans fatigue avant l'affûtage.")


def rappel_z3(jour):
    s = _ech(15) + reps(4, "Côte", "2' en côte, Z3 (154-167), RPE 6-7.", 2, 2, "Redescente en marchant.") + [sg("Retour au calme", "10' en Z1.", 10, cible="ef")]
    return cle("Rappel côte 4 × 2' en Z3", "Côtes — force / économie", "Garder du tonus à J-5 · 4 × 2' en Z3", 7, 44, jour,
               "Une touche d'intensité à J-5, sans fatigue : les jambes restent vives sans rien demander à la réserve.",
               "15' en Z2 + 3' de gammes + 3 lignes droites, jusqu'au pied d'une côte.",
               "4 × 2' en côte, Z3 (154-167), RPE 6-7 : soutenu, jamais à fond. Récup en redescendant en marchant.",
               "10' en Z1.", "Tu finis avec l'impression d'en avoir gardé, sans courbatures le lendemain.",
               "jambes lourdes ou nuit courte → 4 lignes droites sur le plat, sans côte.",
               s, "rappel-cotes", fill=48, rpe="6-7", fc="Z3 (154-167)", typm="Rappel côtes",
               benef="Rappel d'intensité à J-5, sans fatigue.")


SEMAINES27[67] = [  # S19 · 5 → 11 avril (récupération du LUT)
    recup(30, 5, MER, "Footing de reprise 30'", "Le premier footing après le LUT, si les jambes sont d'accord. Courbatures encore marquées → 30-45' de marche à la place.",
          extra=("Lundi et mardi", "Repos : marche 30-45' si tu en as envie. Mardi soir, bilan du bloc 2. Pas de renfo avant jeudi.")),
    footing(45, 7.5, JEU, "La foulée revient, toujours sans forcer."),
    renfoA(3, JEU, tours=2, series=2, charge="6-8 kg", sans="Sauts", note="Sans les sauts, sac de 6-8 kg : on relance la force sans chocs, 4 jours après le LUT.",
           pourquoi="Reprendre la force sans chocs, 4 jours après le LUT."),
    footing(40, 6.5, SAM, "Du volume facile, sur le plat."),
    renfoB(3, SAM),
    longue(90, 13, 400, "Monts d'Or", DIM,
           "Retrouver la durée et les chemins, 7 jours après le LUT, sans rien construire : c'est le pont vers la reprise trail de lundi.",
           "1h05 en Z2 vallonné sur chemins, marche active dans les pentes raides. Une prise à 45' pour garder l'habitude.",
           "Tu finis frais, avec l'envie d'en faire plus. Aucune douleur.", "1h15, ou 1 h sur le plat si les jambes du LUT sont encore là.",
           prises=(45,), nutri=_n_sl("Une prise à 45' (30 g).", g="30 g"), titre="Sortie vallonnée 1h30 · Monts d'Or",
           benef="Retrouver la durée et les sentiers après le LUT, sans fatigue."),
]
SEMAINES27[68] = [  # S20 · 12 → 18 avril (reprise trail)
    footing(55, 8.5, LUN, "5e mesure de la boucle, 8 jours après le LUT.", boucle=True),
    renfoB(3, LUN),
    test_montee(MAR, 3, "Mesurer l'hiver entier, 9 jours après le LUT, dans les mêmes conditions de fraîcheur que les n°1 et n°2 (après une semaine légère).",
                "Chrono plus rapide que le n°2, ou même chrono avec une FC moyenne plus basse.",
                "jambes encore lourdes du LUT, pluie ou vent fort → décale au jeudi 15 (et le footing vallonné au mardi). Un test ne vaut que s'il est comparable."),
    renfoA(3, MER, tours=2, series=2, charge="8-10 kg", note="Retour à la phase 3 complète, sauts compris, sac de 8-10 kg.",
           pourquoi="Retrouver la force et les sauts avant la descente de S21."),
    vallonne(65, 9.5, JEU, "marche active", "5 × 4' en côte mixte à Fourvière (montée du Chemin-Neuf, escaliers) : course tant que la pente est douce, marche active dès qu'elle dépasse ~15 %, "
             "FC ≤ 160. Buste penché, mains sur les cuisses, petits pas rapides. Redescente en trottinant.",
             "Au Pilatrail, tu marcheras 2 h sur 6 : la marche active devient une allure de travail, pas un repos.", lieu="Fourvière / Saint-Just"),
    longue(165, 21, 1000, "Monts du Lyonnais", DIM,
           "La reprise trail : 1 000 m de D+ et 2h45, la plus longue depuis S13. On remet la durée et le dénivelé avant d'ajouter la descente la semaine prochaine.",
           f"2h20 en Z2 sur chemins, à l'allure Pilatrail ({PLAF}), marche active dans les pentes raides. Prises toutes les 40' (30-35 g, ~50 g/h), ~500 ml d'eau par heure.",
           "FC sous le plafond dans les montées grâce à la marche, les 4 prises passées sans gêne, et des quadriceps encore présents dans la dernière descente.",
           "2h15 et ~700 m si les jambes sont lourdes.", prises=(40, 80, 120, 150),
           nutri=_n_sl("Toutes les 40' (40', 1h20, 2h, 2h30) : 30-35 g par prise, ~50 g/h.", "~500 ml par heure.", g="30-35 g par prise (~50 g/h)"),
           extra=[("Pas de bonus cette semaine", "La reprise du D+ suffit : 4 semaines sous 47 km viennent de passer, on remonte d'une marche à la fois.")],
           titre="Sortie longue 2h45 · Monts du Lyonnais", allure=_al(21, 165), fc=FC_PLAF),
]
SEMAINES27[69] = [  # S21 · 19 → 25 avril (charge 1 : la descente)
    footing(55, 9, LUN, "Le footing qui décide de la suite du bloc : jambes lourdes ou douleur > 3/10 ce matin → on refait S20 cette semaine, sans la descente (voir la semaine)."),
    renfoB(3, LUN),
    descente(MAR),
    renfoA(3, MAR, tours=2, series=2, charge="8-10 kg", sans="Step-down", note="Le soir, sans step-down : la descente du matin a fait tout le travail excentrique. Sauts facultatifs si les quadriceps tirent encore.",
           pourquoi="Jour dur vraiment dur, sans doubler l'excentrique."),
    vallonne(60, 8.5, JEU, "marche active", "4 × 3' de marche active rapide en montée raide, FC ≤ 160, redescente en marchant ou en trottinant très lentement : "
             "les quadriceps encore raides de mardi ne descendent pas vite cette semaine.",
             "Monter beaucoup, descendre peu : on travaille la marche pendant que les quadriceps récupèrent.", lieu="Fourvière / Saint-Just"),
    recup(30, 5, VEN, "Option : footing récup 30'", "Si les quadriceps sont encore raides de mardi, c'est lui qui les détend. Sinon, repos.", opt=True),
    longue(195, 23, 1050, "Monts du Lyonnais", DIM,
           "3h15, plus longue que tout l'hiver, et le passage à 60 g/h : l'estomac s'entraîne comme les jambes. La descente de mardi compte dans le D+ de la semaine.",
           f"2h50 en Z2 à l'allure Pilatrail ({PLAF}), marche active dans les pentes raides. Une prise de 30 g toutes les 30' (60 g/h), 500-750 ml d'eau par heure. "
           "Dans chaque descente, les consignes de mardi : pas courts, pieds légers, regard loin.",
           "Les 6 prises passées sans gêne, FC moyenne ≤ 150, et des descentes encore propres dans la dernière heure.",
           "2h45 et ~800 m (jamais moins de 2h30).", prises=(30, 60, 90, 120, 150, 180),
           nutri=_n_course("Nutrition : passage à 60 g/h", "30 g par prise, 60 g/h", "Toutes les 30' (6 prises), les produits que tu prévois pour le Pilatrail."),
           titre="Sortie longue 3h15 · Monts du Lyonnais", allure=_al(23, 195), fc=FC_PLAF),
]
SEMAINES27[70] = [  # S22 · 26 avril → 2 mai (charge 2 : la reco du Pilatrail)
    footing(45, 7.5, LUN),
    renfoB(3, LUN),
    seuil_cote(MAR),
    renfoA(4, MAR, tours=2, series=2, charge="8-10 kg", note="Le soir. 1re séance excentrique : charges légères, la lenteur de la descente compte plus que le poids. "
           "Courbatures probables 24 à 72 h : elles seront passées samedi.",
           pourquoi="Passer à l'excentrique spécifique de la descente, 4 semaines avant le Pilatrail."),
    vallonne(50, 7.5, JEU, pourquoi="Du vallonné facile, sans jeu : la reco est samedi, les jambes doivent y arriver fraîches."),
    longue(240, 25, 1500, "tracé du Pilatrail", SAM,
           "La répétition générale : 4 h sur le tracé, à l'heure de la course, avec tout le matériel et le menu du jour J. La plus longue sortie de ta vie avant le 23 mai, "
           "et ta première vraie grosse descente en montagne, 3 semaines avant : les quadriceps auront le temps de s'adapter.",
           f"3h35 à l'allure Pilatrail ({PLAF}), marche active dès ~15 % de pente. Une prise de 30-35 g toutes les 30' (60-70 g/h), 500-750 ml d'eau par heure. "
           "Dans chaque longue descente : pas courts, regard loin, relâché, sans freiner sur les talons.",
           "Les 7 prises passées sans gêne, FC moyenne ≤ 150, et des quadriceps encore capables de courir la dernière descente.",
           "3 h si les jambes sont lourdes ou la météo mauvaise (jamais moins de 2h45). Douleur au genou en descente → on marche les descentes et on raccourcit.",
           prises=(30, 60, 90, 120, 150, 180, 210), echauf="15' en marche active puis trot très lent : on s'échauffe dans la 1re montée, comme le jour J.",
           nutri=_n_course("Répétition du ravito Pilatrail", "30-35 g par prise, 60-70 g/h", "Toutes les 30' (7 prises), avec les produits du jour J.",
                           solide="Un premier essai : quelques crackers ou un morceau de pain et de fromage à 2 h, en marchant."),
           extra=[("Départ et trajet", "Départ à 8 h comme le jour J (Véranne est à ~1h15 de Lyon) : petit-déjeuner de course vers 5 h, celui que tu prendras le 23 mai."),
                  ("Parcours", "Le tracé officiel (trace GPX sur le site de la course) : en priorité la deuxième moitié, celle où se jouent les descentes. "
                               "Repère où marcher, les longues descentes, les endroits où manger, les ravitos."),
                  ("Matériel", "Tout ce que tu porteras le 23 mai : sac ou ceinture, flasques, veste, frontale si le règlement l'exige, chaussures. Vérifie l'usure des Cascadia 19 (~700 km)."),
                  ("Plan B", "Trajet impossible : 4 h dans les Monts du Lyonnais avec la plus longue descente disponible, au moins 400-500 m d'un seul tenant.")],
           titre="Reco du Pilatrail · 4 h sur le tracé", allure=_al(25, 240), fc=FC_PLAF, fill=78,
           benef="Répéter la course : heure, matériel, menu, allure et descentes, 3 semaines avant."),
    recup(30, 4.5, DIM, "Footing récup 30'", "Le lendemain de la reco, très lentement : repartir sur jambes fatiguées, premier pas vers le week-end choc. Courbatures marquées → 45' de marche."),
]
SEMAINES27[71] = [  # S23 · 3 → 9 mai (Ascension jeu. 6) — le pic : week-end choc
    footing(50, 8, LUN, "Encore un peu de la reco dans les jambes : vraiment facile."),
    renfoB(3, LUN),
    footing(55, 9, MAR, "La seule touche d'intensité de la semaine : courte, pour garder la force sans fatigue avant le week-end choc.", cotes=6),
    renfoA(4, MAR, tours=3, series=2, charge="10-12 kg", note="Le soir. Le seul circuit excentrique complet du bloc : 3 tours si les courbatures de la reco sont passées, sinon 2.",
           pourquoi="Construire la réserve de quadriceps, 18 jours avant la course."),
    vallonne(50, 7.5, JEU, pourquoi="Jeudi de l'Ascension : du vallonné facile, rien de plus. Le week-end choc arrive samedi."),
    longue(180, 21, 1200, "Pilat ou Monts du Lyonnais", SAM,
           "Jour 1 du week-end choc : 3 h avec le menu complet du jour J, solide salé compris. L'idée n'est pas la durée, c'est d'enchaîner demain sur jambes fatiguées, "
           "comme la 2e moitié du Pilatrail.",
           f"2h35 à l'allure Pilatrail ({PLAF}), marche active dès ~15 %. Une prise toutes les 30' (60-70 g/h), du solide salé à 1h30 et 2h30.",
           "Le menu complet passé sans gêne, et l'envie de repartir demain.", "2h30 et ~900 m.",
           prises=(30, 60, 90, 120, 150),
           nutri=_n_course("Menu du jour J (week-end choc, jour 1)", "30-35 g par prise, 60-70 g/h", "Toutes les 30' (5 prises).",
                           solide="À 1h30 et 2h30 : crackers, pain et fromage, ou ce que tu as toléré à la reco. On le mange en marchant, en montée."),
           extra=[("Si tu fais le pont", "Le choc peut se faire jeudi 6 et vendredi 7 : le week-end devient repos samedi et footing de 40' dimanche.")],
           titre="Week-end choc 1/2 · 3 h", allure=_al(21, 180), fc=FC_PLAF),
    longue(110, 13, 700, None, DIM,
           "Jour 2 du week-end choc : repartir fatigué, et finir par une descente technique sur jambes lourdes. C'est la situation exacte des dernières heures du Pilatrail.",
           "1h15 en Z2 vallonné, marche active dans les pentes raides, puis 15' de descente propre : pas courts, regard loin, relâché, sans freiner sur les talons.",
           "La descente finale courue propre, sans perdre la technique, malgré la fatigue d'hier.", "1h30 sans la descente finale si les quadriceps sont trop raides.",
           prises=(45,), blocs=(85, [(15, "bleu", "Descente technique", "15' de descente propre sur jambes fatiguées : pas courts, regard loin, relâché.")]),
           nutri=_n_sl("Une prise à 45' (30-35 g).", g="30-35 g"), titre="Week-end choc 2/2 · 1h50 · fin en descente technique",
           benef="Courir et descendre sur jambes fatiguées : la fin du Pilatrail, et un avant-goût de la SaintéLyon."),
]
SEMAINES27[72] = [  # S24 · 10 → 16 mai (affûtage, −30 %)
    recup(40, 6, LUN, "Footing récup 40'", "Le lendemain du week-end choc : faire circuler, rien d'autre. Courbatures marquées → marche."),
    renfoB(3, LUN),
    cotes_pilat(MAR),
    renfoA(4, MAR, tours=2, series=2, charge="8-10 kg", note="Le soir, le dernier avant la course : 2 tours, charges −20 %, rien de nouveau.",
           pourquoi="Entretenir l'excentrique sans en construire, 12 jours avant."),
    footing(50, 8, JEU, "Garder la foulée vive pendant que le volume baisse.", lignes=4),
    longue(120, 14, 800, "Monts d'Or", SAM,
           "La dernière sortie longue : 2 h avec exactement le matériel et le menu du 23 mai. Plus rien ne change après.",
           f"1h35 à l'allure Pilatrail ({PLAF}). Une prise toutes les 30' avec les produits du jour J.",
           "Rien n'a gêné : ni le sac, ni les chaussures, ni l'estomac.", "1h30.", prises=(30, 60, 90),
           nutri=_n_course("Dernier test du menu", "30-35 g par prise, 60-70 g/h", "Toutes les 30', les produits du jour J, rien de neuf."),
           extra=[("Matériel", "Sac, flasques, veste, chaussures du jour J : tout ce qui gêne aujourd'hui se règle cette semaine, pas la veille.")],
           titre="Sortie longue 2 h · dernier test du matériel", allure=_al(14, 120), fc=FC_PLAF),
    footing(40, 6, DIM, "Le bonus ajoute du volume facile, jamais de l'intensité.", opt=True, titre="Bonus : footing EF 40'"),
]
SEMAINES27[73] = [  # S25 · 17 → 23 mai (lun. de Pentecôte) — semaine du Pilatrail
    footing(40, 6.5, LUN, "Lundi de Pentecôte : un footing facile, jambes fraîches."),
    renfoB(3, LUN, note="Sans ajouter de charge. Le seul renfo de la semaine, à 6 jours de la course."),
    rappel_z3(MAR),
    footing(30, 5, JEU, "Garder la foulée vive, sans fatigue.", lignes=4),
    footing(20, 3, SAM, "Les jambes restent éveillées, et ça calme les nerfs avant le trajet.", lignes=3, opt=True,
            titre="Déblocage 20' + 3 lignes droites (ou repos)"),
]


def _pilatrail():
    return fiche("Pilatrail — Tour des Crêts · 42 km / ~2 400 m D+", "Course — Objectif Pilat",
                 "Ta première course de plus de 6 h · finir en courant les descentes", 42, 390, DIM,
                 "Courir le Pilatrail comme une course B avec consigne : allure d'endurance, FC plafonnée, ravito suivi, et des jambes dans les descentes jusqu'au bout. "
                 "C'est ta première course de plus de 6 h : tout ce que tu y apprends (allure, estomac, quadriceps) sert directement la SaintéLyon.",
                 _st(("Objectif", "Pas de chrono : estimation 6h15-7 h (calcul à partir de la SaintExpress et du Gypaète). Ta consigne, c'est la FC, la marche et le ravito, pas le temps."),
                     ("La veille", "Dîner normal, riche en glucides, sans excès de fibres ni d'alcool. Sac prêt : dossard, matériel obligatoire (liste du règlement 2027), "
                                   "produits du ravito comptés. Coucher tôt ; Véranne est à ~1h15 de Lyon (départ vers 5h45, ou nuit sur place)."),
                     ("Le matin", "Le petit-déjeuner de la reco, vers 5 h, 3 h avant le départ de 8 h. ~500 ml d'eau en petites gorgées."),
                     ("Échauffement", "10' de marche et 5' de trot très lent. Le vrai échauffement, c'est la première montée, en dedans."),
                     ("0 → 2 h · en dedans", f"{PLAF}. Marche active dès ~15 % de pente ou dès que la FC dépasse 160. Laisse partir les autres : tu les retrouveras dans les descentes."),
                     ("2 h → 4h30 · ton allure", "Même plafond. Une prise toutes les 30', du solide salé toutes les 2 h. Descentes propres, sans freiner fort."),
                     ("Après 4h30 · les descentes", "Tu accélères seulement si les quadriceps répondent dans les descentes ; sinon tu gardes l'allure. L'objectif, c'est de finir en courant les descentes."),
                     ("Descentes", "Pas courts et rapides, regard loin, bras écartés, buste légèrement en avant. Dans les longues descentes, varie les appuis, et marche quelques pas si les cuisses brûlent."),
                     ("Après le Pilatrail", "1 jour de récup par 10 km : 4 jours sans course (marche), puis 30' en Z1 si les courbatures sont passées. "
                                            "Bilan du bloc 3 le mardi 25 mai. Le bloc 4 (été) démarre lundi 24 par la récupération.")),
                 "Valider le bloc 3 (durée, D+, descentes, nutrition) et poser la première pierre de l'allure SaintéLyon.",
                 "Repère FC : au-dessus de 160 dans la première heure = trop vite, marche. Coup de moins bien → marche, mange, bois. Crampe → marche, sel et boisson. "
                 "Estomac qui coince → arrête de manger 15', petites gorgées d'eau, reprends avec du liquide sucré, puis du solide salé quand la FC est basse. "
                 "Douleur qui modifie ta foulée → règle n°4 : on s'arrête, l'objectif de l'année reste la SaintéLyon. Fièvre ou malade le matin → pas de départ.",
                 [{"titre": "Critère de réussite", "texte": "Les descentes de la dernière heure courues propres, aucune prise sautée (60-70 g/h), FC moyenne ≤ 150, et l'envie de repartir."},
                  C_PLAF,
                  {"titre": "Date, parcours et repli", "texte": "Dimanche 23 mai 2027, Véranne (Loire), départ 8 h, 42 km / ~2 400 m D+ : à confirmer à la publication du parcours 2027 "
                                                                "(barrières horaires, ravitos, matériel obligatoire). Course complète : un trail de 35-45 km avec 1 800-2 500 m D+ entre mi-mai et mi-juin, même consigne."},
                  {"titre": "Chaussures", "texte": "Les Cascadia 19 auront ~700-800 km au Pilatrail. Vérifie la semelle à la reco du 1er mai : si elle est lisse, une paire trail neuve, rodée sur au moins 50 km avant la course."}],
                 accent=ROUGE, fill=100, rpe="5 → 7", allure="endurance active (FC plafonnée)", fc="≤ 150 plat · ≤ 160 montée", typm="Course B", dplus=2400,
                 nutri=_n_course("Ravito Pilatrail (~6h30 d'effort)", "60-70 g de glucides/h, la dose validée à la reco et au week-end choc",
                                 "Une prise de 30-35 g toutes les 30', dès la 30e minute.",
                                 solide="Toutes les 2 h, ce que tu as toléré à la reco et au week-end choc, en marchant, en montée.",
                                 eau="500-750 ml par heure selon la chaleur, avec du sel au-delà de 3 h. Remplis les flasques à chaque ravito (positions sur le road-book 2027)."),
                 shoe=CASC, legende=[{"c": ROUGE, "l": "Course"}])


SEMAINES27[73].append(_pilatrail())

# ── Zones recalées après le test 30' (lot 2 de l'audit coach, voir docs/saison-2027/LOT2-APRES-TEST.md) ──
# Les FC et allures de S9 à S25 sont écrites en dur (valeurs provisoires issues des zones de l'app). Après le test 30' du
# 21/01/2027, on remplit ZONES_APRES_TEST : { texte provisoire : texte recalé }. Le remplacement s'applique à tous les
# textes des fiches des semaines >= PREMIERE_SEMAINE_ZONES (S9). Vide = aucun changement. Une clé introuvable fait échouer le build.
PREMIERE_SEMAINE_ZONES = 57
ZONES_APRES_TEST = {}


def _zones(o, vus):
    if isinstance(o, str):
        for a in sorted(ZONES_APRES_TEST, key=len, reverse=True):
            if a in o:
                vus.add(a)
                o = o.replace(a, ZONES_APRES_TEST[a])
        return o
    if isinstance(o, list):
        return [_zones(x, vus) for x in o]
    if isinstance(o, dict):
        return {k: (v if k in ("cible", "couleur", "bloc", "fitslug") else _zones(v, vus)) for k, v in o.items()}
    return o


_vus = set()
for _n in SEMAINES27:
    if _n >= PREMIERE_SEMAINE_ZONES:
        SEMAINES27[_n] = _zones(SEMAINES27[_n], _vus)
_absents = set(ZONES_APRES_TEST) - _vus
if _absents:
    raise SystemExit(f"ZONES_APRES_TEST : texte introuvable dans les fiches S9-S25 : {sorted(_absents)}")

# ═════════════════════════════════════════════════════════════════════════════
# Semaines (fiche SEMAINES) et phases
# (num, phase, thème, km, charge, répartition, objectif)
# ═════════════════════════════════════════════════════════════════════════════
META27 = [
    (49, 'bloc0', 'Laisser réparer', 11, 'Légère', '100 % facile',
     "Laisser muscles et tendons réparer après le marathon et la SaintExpress, et poser un premier renfo sans toucher aux jambes. Pas de séance clé : marche et vélo très facile (Z1) font circuler, le Renfo B doux de jeudi lance l'habitude, le footing test de vendredi vérifie que tout va bien, celui de dimanche est le premier vrai footing. "
     "Semaine réussie si dimanche le footing se fait sans douleur, en Z2, avec l'envie d'en faire plus. Douleur > 3/10 qui persiste ou jambes lourdes vendredi : marche à la place, et on décale la reprise d'une semaine. Rien ne presse : la SaintéLyon est dans un an."),
    (50, 'bloc0', 'Reprendre le fil', 33, 'Légère', '100 % facile',
     "Revenir à 4 sorties par semaine en restant 100 % en endurance, et apprendre les deux renfos. Lundi relance le volume et le Renfo B, mardi réveille la foulée avec des lignes droites, jeudi 1er jeu de descente, samedi on retrouve la durée sur terrain souple (samedi, pour laisser un jour libre avant le fartlek de lundi)."),
    (51, 'bloc0', 'Remettre un peu de rythme', 34, 'Légère', '≈ 95 % facile',
     "Remettre un tout petit peu de rythme (fartlek léger) et du dénivelé dans la sortie longue, sans créer de fatigue : on est encore en récupération. Le fartlek est lundi (mardi 15 = journée GP), mercredi premier Renfo A complet, jeudi le jeu de descente passe à 4 répétitions, vendredi un footing EF remplace la séance de mardi."),
    (52, 'bloc0', 'Semaine de Noël, allégée', 29, 'Légère', '≈ 95 % facile',
     "Semaine allégée de Noël : on garde le rythme des 4 sorties, on goûte aux côtes, et on arrive frais au bloc 1 et au test du 29/12. "
     "Bilan du bloc 0 (dim. 27/12) : heures de course et D+ des 4 semaines, renfos faits (objectif 6 sur les 7 prévus) ? Footings EF plus lents que 5:50/km ? Douleurs résiduelles ?"),
    (53, 'bloc1', 'Point de départ', 38, 'Modérée', '≈ 90 % facile · test',
     "Poser tes repères de départ (boucle de référence, test montée) et faire la première sortie longue avec une prise alimentaire. D+ ~550 m. Lundi la boucle mesure ton endurance, mardi le test montée mesure ta force en côte, frais après la semaine allégée, jeudi on apprend la marche active, l'arme n°1 de l'ultra."),
    (54, 'bloc1', 'Côtes courtes', 44, 'Modérée', '≈ 85 % facile · 15 % qualité',
     "Première vraie séance de force en côte (8 × 30 s) et sortie longue à 2 h. 44 km, D+ ~650 m, charge 2/3. Mercredi, dernier Renfo A de la phase 1 ; jeudi on apprend à descendre en pas rapides."),
    (55, 'bloc1', 'Le moteur', 48, 'Soutenue', '≈ 85 % facile · 15 % qualité',
     "Développer le moteur (seuil et VO2max) avec une pyramide ludique, passer le renfo en phase 2 (lesté) et faire la plus longue sortie du cycle (2h15). 48 km, D+ ~800 m : la semaine la plus chargée du cycle."),
    (56, 'bloc1', 'Allégée + test', 37, 'Légère', '≈ 90 % facile · test',
     "Assimiler les 3 semaines de charge et arriver frais au test 30' de jeudi, qui fixe tes vraies zones pour la suite. D+ ~420 m. Footings courts lundi et mardi, repos mercredi, test jeudi, Renfo A vendredi (après le test, pas avant), sortie longue courte et facile. "
     "Bilan du cycle 1 (dim. 24/01) : heures de course et D+ du cycle, chrono du test montée, résultat du test 30', renfos faits, allure moyenne des footings EF."),
    (57, 'bloc1', 'Nouvelles zones', 49, 'Modérée', '≈ 85 % facile · 15 % qualité',
     "Appliquer tes nouvelles zones, et faire progresser la force en côte de 8 à 10 répétitions. 49 km (56 avec le bonus), D+ ~950 m, charge 1/3. La sortie longue remonte à 2h15, marche active assumée."),
    (58, 'bloc1', 'Vitesse de réserve', 51, 'Soutenue', '≈ 85 % facile · 15 % qualité',
     "Monter ton plafond (VMA) et atteindre 2h30 de sortie longue, la future durée « standard ». 51 km (58 avec le bonus), D+ ~900 m, charge 2/3. Jeudi, on apprend à relancer en haut des escaliers ; la sortie longue se mange à heure fixe."),
    (59, 'bloc1', 'Côtes de 45 s', 54, 'Élevée', '≈ 85 % facile · 15 % qualité',
     "Passer de la force pure à la puissance qui dure (côtes de 45 s), et apprendre à courir propre sur jambes fatiguées. 54 km (62 avec le bonus), D+ ~1 100 m : le plus gros volume de l'hiver."),
    (60, 'bloc1', 'Allégée', 39, 'Légère', '≈ 90 % facile',
     "Assimiler le cycle (on progresse pendant la récupération, pas pendant l'effort) et arriver frais au test montée n°2. D+ ~650 m. Tout baisse d'un cran : footings plus courts, fartlek au feeling, Renfo A en 2 tours, jeudi sans jeu, sortie longue de 1h45. "
     "Bilan du cycle 2 (dim. 21/02) : heures de course et D+ du cycle, ressenti des 2h30, nutrition, renfos faits, footings EF bien dans ta Z2 ?"),
    (61, 'bloc1', 'Test n°2', 54, 'Soutenue', '≈ 85 % facile · test',
     "Mesurer 8 semaines de travail (boucle de référence, test montée n°2) et faire la plus grosse sortie de l'hiver en D+ (1 000 m) et la plus longue (2h50), le pont vers le Pilatrail. 54 km (62 avec le bonus), D+ ~1 350 m. Jeudi, on assemble toutes les consignes de descente, escaliers compris."),
    (62, 'bloc1', 'Seuil + EVG', 46, 'Modérée', '≈ 85 % facile · 15 % qualité',
     "Toucher le seuil (l'allure des longues montées du LUT) et garder ta sortie longue avant l'EVG (vendredi midi → dimanche) : la semaine est ramassée sur lundi-jeudi et compte comme semi-allégée. D+ ~750 m. EVG : aucune séance ; bois de l'eau, et rattrape du sommeil dimanche soir. "
     "Bilan du bloc 1 (lun. 8/03) : test montée n°1 vs n°2, boucle de référence × 3, volume moyen en heures et en D+, renfos faits / prévus, ressenti global."),
    (63, 'bloc2', 'Côtes longues', 50, 'Élevée', '≈ 80 % facile · 20 % qualité',
     "Entrer dans le spécifique LUT : côtes de la durée des montées du LUT, renfo phase 3, descentes d'escaliers, et courir fort en fin de sortie longue. 50 km (57 avec le bonus), D+ ~1 150 m. Mardi, jour dur vraiment dur (côtes longues + Renfo A) ; mercredi repos. "
     "Plan B si l'EVG a été arrosé : lundi et mardi en Z2, séance clé au mercredi, jeudi tout en technique, sortie longue dimanche."),
    (64, 'bloc2', 'Semaine du mariage', 25, 'Légère', '≈ 85 % facile',
     "Faire mardi la dernière séance spécifique LUT, puis arriver reposé au mariage. De vendredi à dimanche, ta seule mission : en profiter (et danser). D+ ~400 m. Rien de vendredi à dimanche : la semaine sert de semaine allégée. Bois de l'eau entre deux verres, mange, danse. "
     "Bilan hebdo jeudi 18 au soir : ressenti de l'urban trail et des renfos phase 3, sommeil, douleurs éventuelles."),
    (65, 'bloc2', 'Semaine complète', 45, 'Modérée', '≈ 85 % facile · sortie spécifique',
     "Récupérer du mariage en début de semaine, puis faire une semaine complète (~45 km) : la dernière grosse séance avant le LUT est la sortie vallonnée de samedi dans Lyon, 8 jours avant, avec escaliers, 2 × 10' à effort course, départ à 9 h et gels du jour J. Pas de reco du parcours cette année. D+ ~1 000 m. "
     "Bilan pré-LUT (dim. 28/03) : effort et FC des 2 blocs, escaliers, nutrition, fatigue post-mariage, sommeil, date et inscription LUT confirmées. On fixe l'objectif chrono et la consigne de course."),
    (66, 'bloc2', 'Semaine du LUT', 23, 'Course', 'Affûtage + course',
     "Affûter : on baisse le volume, on garde un rappel d'intensité, pour être au départ frais, vif et confiant. ~23 km + LUT 25 km (~48 km), D+ ~1 200 m. Lundi la boucle de référence et le seul renfo de la semaine, mardi un rappel de 4-5 × 1' en côte (non chronométré), samedi un déblocage, dimanche le LUT. "
     "Bilan du bloc 2 (mar. 6/04) : le LUT (chrono, tiers, ravito), heures et D+ du bloc, test montée n°1 → n°2, boucle × 4, renfos faits. Le test montée n°3 se fait mardi 13/04. Le bloc 3 (Trail & montagne → Pilatrail) démarre lundi 5 avril."),
    (67, 'bloc3', 'Récupérer du LUT', 32, 'Légère', '100 % facile',
     "Digérer le LUT : lundi et mardi en marche, reprise mercredi en Z1, Renfo A sans sauts jeudi, et une sortie vallonnée de 1h30 dimanche pour retrouver les chemins. D+ ~450 m. "
     "Bilan du bloc 2 (mar. 6/04) : le LUT (chrono, tiers, ravito), heures et D+ du bloc, boucle × 4, renfos faits, tolérance des gels. On y confirme la reco du Pilatrail du 1er mai."),
    (68, 'bloc3', 'Reprise trail', 48, 'Modérée', '≈ 90 % facile · test',
     "Remettre du D+ en volume et de la durée : test montée n°3 mardi (l'hiver entier mesuré), marche active en côte jeudi, sortie longue de 2h45 et ~1 000 m dimanche à 50 g/h. "
     "48 km, D+ ~1 400 m, ~5h40 de course. Pas de bonus : la reprise du dénivelé suffit."),
    (69, 'bloc3', 'La descente', 51, 'Soutenue', '≈ 85 % facile · 15 % qualité',
     "Charge 1 : la première vraie séance de descente (6 × 3' sur sentier) et une sortie longue de 3h15 à 60 g/h. 51 km (56 avec l'option), D+ ~1 700 m, ~6h30 de course. "
     "Garde-fou (lundi 19) : douleur > 3/10 ou jambes lourdes → on refait S20 sans la descente, la semaine S23 est supprimée et S22 devient le pic."),
    (70, 'bloc3', 'La reco', 57, 'Élevée', '≈ 85 % facile · 15 % qualité',
     "Charge 2 : seuil en côte mardi, premier renfo excentrique, et 4 h de reco sur le tracé du Pilatrail samedi 1er mai (férié), avec le matériel, l'heure et le menu du jour J. "
     "57 km, D+ ~2 100 m, ~7h15 de course. Reco impossible : 4 h dans les Monts du Lyonnais avec la plus longue descente disponible."),
    (71, 'bloc3', 'Week-end choc', 59, 'Élevée', '≈ 90 % facile · week-end choc',
     "Le pic : enchaîner sur jambes fatiguées. Samedi 3 h avec le menu complet (solide salé compris), dimanche 1h50 avec une fin en descente technique. "
     "59 km, D+ ~2 200 m, ~7h30 de course. Ascension jeudi 6 : footing vallonné facile. Si tu fais le pont, le choc peut passer au jeudi-vendredi."),
    (72, 'bloc3', 'Affûtage', 38, 'Modérée', '≈ 90 % facile · répétition',
     "Début d'affûtage (−30 %) : on garde la répétition de l'allure de course (5 montées au plafond de FC + 10' de descente) et une dernière sortie de 2 h avec tout le matériel du jour J. "
     "38 km (44 avec le bonus), D+ ~1 200 m. Plus rien ne change après samedi."),
    (73, 'bloc3', 'Semaine du Pilatrail', 19, 'Course', 'Affûtage + course',
     "Arriver frais, vif et confiant : ~19 km + Pilatrail 42 km / ~2 400 m D+ dimanche 23 mai, départ 8 h à Véranne. Lundi de Pentecôte footing et le seul renfo, mardi 4 × 2' en côte, "
     "jeudi lignes droites, samedi déblocage. Consigne : allure d'endurance, FC plafonnée, 60-70 g/h, finir en courant les descentes. "
     "Bilan du bloc 3 (mar. 25/05) : la course (temps, FC, ravito, descentes), heures et D+ du bloc, test montée n°3, renfos faits, et la projection SaintéLyon : temps du Pilatrail × 104/66 × 1,05-1,10 (6h30 → ~10h45-11h15). On construit ensuite le bloc 4 (été, grosse journée), plafonné à 70-75 km."),
]

PHASES27 = [
    {"id": 'bloc0', "nom": 'Bloc 0 · Récupération & fondations', "c": GREEN, "sem": 'S1 – S4',
     "role": "Digérer marathon et SaintExpress, et installer l'habitude du renfo pendant que la course prend peu de place. Aucune séance dure."},
    {"id": 'bloc1', "nom": 'Bloc 1 · Construction générale', "c": PRIM, "sem": 'S5 – S14',
     "role": "Gros moteur aérobie, force (renfo + côtes courtes), apprendre à courir lentement. Test terrain des zones en janvier. Sortie longue jusqu'à 2h30, puis 2h50 en S13."},
    {"id": 'bloc2', "nom": 'Bloc 2 · Spécifique LUT', "c": OCRE, "sem": 'S15 – S18',
     "role": "Puissance en côte, seuil, relances et descentes d'escaliers. Mariage en S16 (semaine allégée), sortie vallonnée dans Lyon en S17, LUT le 4 avril."},    {"id": 'bloc3', "nom": 'Bloc 3 · Trail & montagne → Pilatrail', "c": ROUGE, "sem": 'S19 – S25',
     "role": "Basculer vers le trail en 7 semaines : D+ en volume (450 → 2 200 m), descentes et renfo excentrique, sorties longues de 2h45 à 4 h (reco du tracé le 1er mai), week-end choc, nutrition à 60-70 g/h. Pic à ~59 km, Pilatrail le 23 mai."},
]

CLASSIQUE27 = {"PPG — renfo A (force)", "PPG — renfo B (gainage)", "EF + technique", "EF aérobie", "Récupération active", "Sortie longue"}
