#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
preflight.py — Verification automatique AVANT chaque push (build Running PWA).

Encode chaque erreur passee en test mecanique : une erreur qui devient un
check ne peut plus etre oubliee. A lancer apres python src/build.py,
juste avant le push GitHub.

    python scripts/preflight.py

Sortie : liste PASS/FAIL. Si un seul FAIL critique => NE PAS PUSHER.
Chaque check reference la lecon correspondante dans docs/LESSONS.md.
"""
import os
import sys
for _d in (os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src")):
    if os.path.exists(os.path.join(_d, "paths.py")):
        sys.path.insert(0, _d)
from paths import WORK, OUT_HTML, html_url  # noqa: E402
import json
import os
import re
import subprocess
import sys

TMP = WORK
DATA = os.path.join(TMP, "data.json")
GEN = os.path.join(TMP, "gen.py")
APP = os.path.join(TMP, "app.js")

CRIT = []   # echecs bloquants
WARN = []   # avertissements non bloquants
OK = []


def crit(msg):
    CRIT.append(msg)


def warn(msg):
    WARN.append(msg)


def ok(msg):
    OK.append(msg)


# ─────────────────────────────────────────────────────────────
# L01 — Pipeline : gen.py et assemble.py doivent tourner depuis /tmp
#       Sinon assemble.py lit un data.json perime => HTML stale.
# ─────────────────────────────────────────────────────────────
def check_pipeline_fresh():
    if not os.path.exists(DATA):
        crit("L01 pipeline : data.json absent — lancer python src/build.py")
        return
    if not os.path.exists(OUT_HTML):
        crit("L01 pipeline : HTML de sortie absent — assemble.py n'a pas tourne")
        return
    # data.json doit etre plus recent que gen.py (regenere apres la derniere edition)
    if os.path.getmtime(DATA) < os.path.getmtime(GEN):
        crit("L01 pipeline : data.json plus vieux que gen.py — RELANCER python src/build.py")
    else:
        ok("L01 pipeline : data.json frais (posterieur a gen.py)")
    # HTML doit etre plus recent que data.json
    if os.path.getmtime(OUT_HTML) < os.path.getmtime(DATA):
        crit("L01 pipeline : HTML plus vieux que data.json — RELANCER python src/build.py")
    else:
        ok("L01 pipeline : HTML frais (posterieur a data.json)")


# ─────────────────────────────────────────────────────────────
# L02 — Le numero de build dans l'HTML doit matcher gen.py CHANGELOG[0]
#       Sinon on pousse un ancien build (arrive builds 60/61).
# ─────────────────────────────────────────────────────────────
def check_build_number():
    gen = open(GEN, encoding="utf-8").read()
    m = re.search(r'CHANGELOG=\[\s*\{"build":(\d+)', gen)
    if not m:
        crit("L02 build : impossible de lire CHANGELOG[0].build dans gen.py")
        return
    gen_build = int(m.group(1))
    meta = os.path.join(os.path.dirname(OUT_HTML), "data", "meta.json")
    if not os.path.exists(meta):
        crit("L02 build : data/meta.json introuvable dans le site construit")
        return
    hm = re.search(r'"build":\s*(\d+)', open(meta, encoding="utf-8").read())
    if not hm:
        crit("L02 build : numero de build introuvable dans data/meta.json")
        return
    html_build = int(hm.group(1))
    if gen_build != html_build:
        crit(f"L02 build : gen.py dit build {gen_build} mais HTML contient {html_build} "
             f"— HTML STALE, relancer le pipeline")
    else:
        ok(f"L02 build : coherent (build {gen_build})")


# ─────────────────────────────────────────────────────────────
# L03 — JS valide (node --check) — attrape les erreurs de syntaxe
#       introduites par un str_replace maladroit.
# ─────────────────────────────────────────────────────────────
def check_node():
    if not os.path.exists(APP):
        warn("L03 node : app.js absent du dossier de travail, check saute")
        return
    r = subprocess.run(["node", "--check", APP], capture_output=True, text=True)
    if r.returncode != 0:
        crit(f"L03 node : app.js invalide — {r.stderr.strip()[:200]}")
    else:
        ok("L03 node : app.js valide")


# ─────────────────────────────────────────────────────────────
# L04 — Pas de surrogate-pair d'emoji en dur dans app.js
#       ('\ud83d\udccd' casse la fonction JS silencieusement).
#       On tolere les emojis litteraux (1 codepoint) ; on interdit
#       les paires \uD8xx\uDCxx ecrites en toutes lettres.
# ─────────────────────────────────────────────────────────────
def check_surrogates():
    if not os.path.exists(APP):
        return
    src = open(APP, encoding="utf-8").read()
    # sequence textuelle \ud8xx suivie de \udcxx (echappement JS ecrit en clair)
    bad = re.findall(r'\\u[dD][89abAB][0-9a-fA-F]{2}\\u[dD][c-fC-F][0-9a-fA-F]{2}', src)
    if bad:
        crit(f"L04 emoji : {len(bad)} surrogate-pair(s) echappee(s) en dur dans app.js "
             f"(ex {bad[0]}) — utiliser \\U0001Fxxx ou le caractere litteral")
    else:
        ok("L04 emoji : aucune surrogate-pair echappee")


# ─────────────────────────────────────────────────────────────
# L05 — Coherence des semaines : chaque date realise doit tomber
#       dans la bonne semaine ISO (29 juin = lundi S27, pas S26).
# ─────────────────────────────────────────────────────────────
def _iso_week_monday_ref(dstr):
    """Retourne le numero de semaine du plan pour une date ISO,
    en se calant sur l'ancre connue : 9 mars 2026 = lundi = S11."""
    from datetime import date
    y, m, d = map(int, dstr.split("-"))
    target = date(y, m, d)
    anchor = date(2026, 3, 9)  # lundi S11
    delta_weeks = (target - anchor).days // 7
    # ajuste si la date est avant lundi de sa semaine
    monday_of_target = target.fromordinal(target.toordinal() - target.weekday())
    delta_weeks = (monday_of_target - anchor).days // 7
    return 11 + delta_weeks


def check_week_dates():
    if not os.path.exists(DATA):
        return
    d = json.load(open(DATA, encoding="utf-8"))
    sbw = d.get("SBW", {})
    problems = []
    for wk, seances in sbw.items():
        try:
            wknum = int(wk)
        except ValueError:
            continue
        for s in seances:
            r = s.get("realise", {})
            dt = r.get("date")
            if not dt or not re.match(r"\d{4}-\d{2}-\d{2}", dt):
                continue
            expected = _iso_week_monday_ref(dt)
            if expected != wknum:
                problems.append(f"S{wk} contient une seance datee {dt} "
                                f"qui appartient a S{expected}")
    if problems:
        for p in problems[:5]:
            crit(f"L05 semaine : {p}")
    else:
        ok("L05 semaine : toutes les dates realise tombent dans la bonne semaine ISO")


# ─────────────────────────────────────────────────────────────
# L06 — data.json parse + semaines continues, chaque semaine de seances a sa fiche
# ─────────────────────────────────────────────────────────────
def check_data_integrity():
    if not os.path.exists(DATA):
        return
    try:
        d = json.load(open(DATA, encoding="utf-8"))
    except Exception as e:
        crit(f"L06 data : data.json illisible — {e}")
        return
    n_sem = len(d.get("SEMAINES", []))
    n_sea = sum(len(v) for v in d.get("SBW", {}).values())
    # Multi-saison (build 312) : plus de compteur fige, on verifie que les semaines se suivent
    # sans trou et que chaque semaine de seances a sa fiche SEMAINES.
    nums = sorted(s.get("num") for s in d.get("SEMAINES", []))
    trous = [n for n in range(nums[0], nums[-1] + 1) if n not in nums] if nums else ["aucune"]
    orphelines = sorted(set(int(k) for k in d.get("SBW", {})) - set(nums))
    if trous or orphelines:
        warn(f"L06 data : semaines manquantes {trous[:5]} / seances sans semaine {orphelines[:5]}")
    else:
        ok(f"L06 data : {n_sem} semaines continues (S{nums[0]} a S{nums[-1]}) / {n_sea} seances")


# ─────────────────────────────────────────────────────────────
# L09 — Textes visibles : pas de code \uXXXX affiche, pas de mots francais sans accent
# L10 — Fraicheur : chaque carte du Cockpit declare sa source ; avertit au-dela de 14 jours
# ──────────────────────────────────────────────────────────
_ACCENT_KEYS = {"revue", "interpretation", "note", "txt", "vigilance", "objectif", "sub", "detail", "theme"}
_NO_ACCENT = re.compile(
    r"\b(seances?|realis[e]e?s?|derive|preparation|recuperation|tres|etait|apres|deja|meme|periode|"
    r"resultats?|probleme|difficulte|equilibre|premiere|derniere|entrainement|decision|energie|"
    r"kilometres?|donnees|accelere\w*|reflexe|durabilite|precis\w*)\b", re.I)


def _walk_strings(o, key=None):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == "CHANGELOG":
                continue
            yield from _walk_strings(v, k)
    elif isinstance(o, list):
        for v in o:
            yield from _walk_strings(v, key)
    elif isinstance(o, str):
        yield key, o


def check_texts():
    if not os.path.exists(DATA):
        return
    d = json.load(open(DATA, encoding="utf-8"))
    esc, noacc = [], []
    for key, txt in _walk_strings(d):
        if re.search(r"\\u[0-9a-fA-F]{4}", txt):
            esc.append(txt[:50])
        if key in _ACCENT_KEYS:
            m = _NO_ACCENT.search(re.sub(r"<[^>]+>", " ", txt))
            if m:
                noacc.append(f"{key}: « {m.group(0)} »")
    if esc:
        crit(f"L09 texte : {len(esc)} code(s) \\uXXXX affiche(s) tel(s) quel(s), ex. {esc[0]!r}")
    else:
        ok("L09 texte : aucun code \\uXXXX visible")
    if noacc:
        crit(f"L09 accents : {len(noacc)} mot(s) sans accent dans des textes visibles, ex. {noacc[0]}")
    else:
        ok("L09 accents : textes visibles accentues")


def check_freshness():
    if not os.path.exists(DATA):
        return
    d = json.load(open(DATA, encoding="utf-8"))
    src = d.get("COCKPIT_SOURCES")
    if not src:
        crit("L10 fraicheur : COCKPIT_SOURCES absent (chaque carte du Cockpit doit declarer sa source et sa date)")
        return
    import datetime
    ref = os.environ.get("RUNNING_TODAY")
    if not ref:
        try:
            ref = json.load(open(os.path.join(TMP, "site", "data", "meta.json"), encoding="utf-8")).get("BUILT_ON")
        except Exception:
            ref = None
    today = datetime.date.fromisoformat(ref) if ref else datetime.date.today()
    vieux = []
    for c in src:
        age = (today - datetime.date.fromisoformat(c["date"])).days
        if age > 14:
            vieux.append(f"{c['carte']} ({age} j)")
    if vieux:
        warn("L10 fraicheur : donnees de plus de 14 jours : " + ", ".join(vieux))
    else:
        ok(f"L10 fraicheur : {len(src)} cartes a jour (< 14 jours)")


# ──────────────────────────────────────────────────────────
# L07 — Aucun token GitHub en dur dans les fichiers pousses
# ─────────────────────────────────────────────────────────────
def check_no_token():
    for path in (GEN, APP):
        if not os.path.exists(path):
            continue
        src = open(path, encoding="utf-8").read()
        if re.search(r'github_pat_[A-Za-z0-9_]{20,}', src):
            crit(f"L07 secret : un token GitHub est present en dur dans {os.path.basename(path)}")
    if not any("L07" in c for c in CRIT):
        ok("L07 secret : aucun token en dur dans les sources")


# ─────────────────────────────────────────────────────────────
# L08 — HTML non vide + bien ferme
# ─────────────────────────────────────────────────────────────
def check_html_sane():
    if not os.path.exists(OUT_HTML):
        return
    html = open(OUT_HTML, encoding="utf-8").read()
    if len(html) < 100_000:
        warn(f"L08 html : taille suspecte ({len(html)} octets, attendu ~160k : page + CSS, donnees dans data/)")
    if not html.rstrip().endswith("</html>"):
        crit("L08 html : le fichier ne se termine pas par </html> (tronque ?)")
    if "\x00" in html:
        crit("L08 html : null byte detecte dans l'HTML")
    if not any("L08" in c for c in CRIT) and len(html) >= 100_000:
        ok(f"L08 html : sain ({len(html)} octets, ferme correctement)")


def main():
    check_pipeline_fresh()
    check_build_number()
    check_node()
    check_surrogates()
    check_week_dates()
    check_data_integrity()
    check_texts()
    check_freshness()
    check_no_token()
    check_html_sane()

    print("\n" + "=" * 56)
    print("  PREFLIGHT — verification avant push (Running PWA)")
    print("=" * 56)
    for m in OK:
        print(f"  \u2713 {m}")
    for m in WARN:
        print(f"  \u26a0 {m}")
    for m in CRIT:
        print(f"  \u2717 {m}")
    print("=" * 56)
    if CRIT:
        print(f"  RESULTAT : {len(CRIT)} echec(s) critique(s) — NE PAS PUSHER")
        print("=" * 56)
        sys.exit(1)
    print(f"  RESULTAT : OK ({len(WARN)} avertissement(s)) — push autorise")
    print("=" * 56)
    sys.exit(0)


if __name__ == "__main__":
    main()
