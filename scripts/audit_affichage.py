#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
audit_affichage.py — les chiffres AFFICHES sont-ils justes, aujourd'hui et l'annee prochaine ?

Audit QA du 31/12/2026 : 22 erreurs etaient visibles dans l'app alors que tous les controles etaient verts. Ils
verifiaient les donnees, pas les calculs poses dessus. Ce script recalcule chaque KPI a part (sans le code de l'app),
le compare a l'ecran, puis reconstruit l'app avec une sortie fictive de janvier suivant (passage d'annee).

    python scripts/audit_affichage.py            (apres python src/build.py)
"""
import datetime as dt
import functools
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "src"))
from paths import html_url  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

KO, N = [], [0]


class _Muet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def check(nom, ok, detail=""):
    N[0] += 1
    print(("  OK   " if ok else "  !!   ") + nom + ("" if ok else f" : {detail}"))
    if not ok:
        KO.append(nom)


def lire(base, nom):
    return json.load(open(os.path.join(base, "data", nom + ".json"), encoding="utf-8"))


def minutes(t):
    t = re.sub(r"\([^)]*\)", "", str(t or "")).strip()
    m = re.match(r"^(\d+)h(\d+)?:?(\d+)?$", t)
    if m:
        return int(m[1]) * 60 + int(m[2] or 0) + int(m[3] or 0) / 60
    q = [int(x) for x in t.split(":")]
    return q[0] * 60 + q[1] + q[2] / 60 if len(q) == 3 else q[0] + q[1] / 60


def chrono(t):
    q = [int(x) for x in str(t).replace("h", ":").split(":")]
    return q[0] * 3600 + q[1] * 60 + q[2] if len(q) == 3 else q[0] * 60 + q[1]


def ouvre(p, url, jour):
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="Europe/Paris", locale="fr-FR").new_page()
    err = []
    pg.on("pageerror", lambda e: err.append(str(e)))
    pg.clock.install(time=dt.datetime.fromisoformat(jour + "T12:00:00+01:00"))
    pg.goto(url)
    pg.wait_for_function("typeof showTab==='function'", timeout=20000)
    for _ in range(5):
        pg.clock.run_for(1000)
        pg.wait_for_timeout(100)
    return b, pg, err


TXT = """()=>{const o=[];['accueil','plan','cockpit','palmares'].forEach(v=>{showTab(v);if(v==='cockpit'){_ckRenderAll(8);}
 const w=document.createTreeWalker(document.getElementById('vue-'+v),NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){
 if(!/STYLE|SCRIPT/.test(n.parentNode.tagName)&&!n.parentNode.closest('.rev-coach,.jour-item,details')&&n.nodeValue.trim())o.push(n.nodeValue.trim());}});return o.join(' | ');}"""


def audit(p, base, url, jour):
    S, H, P = lire(base, "seances")["SEANCES_BY_WEEK"], lire(base, "historique"), lire(base, "plan")
    auj = dt.date.fromisoformat(jour)
    faites = [(int(w), s, s["realise"]) for w, a in S.items() for s in a
              if (s.get("realise") or {}).get("statut") in ("fait", "partiel") and s["realise"].get("km") and s.get("date")]
    b, pg, err = ouvre(p, url, jour)
    pg.evaluate("showTab('cockpit')")
    pg.wait_for_timeout(200)

    # 1. annee
    an = max(int(s["date"][:4]) for _, s, _ in faites)
    SA = H["SAISON_AN"]
    de_l_an = [x for x in faites if x[1]["date"][:4] == str(an)]
    check(f"annee affichee = {an}", SA["annee"] == an, SA["annee"])
    if an > 2026:
        check("total de l'annee = somme des sorties", SA["sorties"] == len(de_l_an) and abs(SA["km"] - sum(r["km"] for _, _, r in de_l_an)) <= 1, SA)
        check("2026 garde dans les annees precedentes", any(x["annee"] == 2026 and x["sorties"] >= 202 for x in SA["precedentes"]), SA)
    else:
        hist = sum(h["km"] for h in H["HIST"])
        check("somme des semaines = total de l'annee", abs(hist - SA["km"]) <= 3, f"{hist:.0f} / {SA['km']}")
    jours = {k for k in H["HEATMAP"] if k.startswith(str(an))}
    check("jours courus de l'annee", f"<strong>{len(jours)}</strong> jours courus" in pg.evaluate("hmStats()"), len(jours))

    # 2. fitness / fatigue : independantes de la fenetre, egales au calcul jour par jour
    F = [pg.evaluate(f"_pmcCompute({n}).slice(-1)[0]") for n in (2, 4, 8, 12)]
    check("fitness identique sur 2, 4, 8 et 12 semaines", len({(x["ctl"], x["atl"]) for x in F}) == 1, F)
    lun0, prem = dt.date(2025, 12, 29), min(int(w) for w in S)
    re_j = [0.0] * ((auj - lun0).days + 1)
    for h in H["HIST"]:
        w = int(h["sem"][1:])
        if w < prem:
            for d in range(7):
                re_j[(w - 1) * 7 + d] = h["re"] / 7
    for _, s, r in faites:
        re_j[(dt.date.fromisoformat(s["date"]) - lun0).days] += r.get("re") or 0
    c = a = sum(re_j[:28]) / 28
    for x in re_j:
        c += (x - c) / 42
        a += (x - a) / 7
    check("fitness et fatigue justes", abs(F[2]["ctl"] - c) < .2 and abs(F[2]["atl"] - a) < .2, f"{F[2]} / {c:.1f} {a:.1f}")

    # 3. saison en chiffres
    W = pg.evaluate("_wrappedData()")
    att = {"n": len(faites), "km": sum(r["km"] for *_, r in faites), "dplus": sum(r.get("elevation_gain") or 0 for *_, r in faites),
           "heures": sum(minutes(r["temps"]) for *_, r in faites) / 60}
    for k, v in att.items():
        check(f"saison en chiffres : {k}", abs(W[k] - v) <= 1, f"{W[k]} / {v:.0f}")

    # 4. nature : meme resultat en Python et en JS ; une allure facile est vraiment facile
    js = pg.evaluate("""()=>Object.entries(SEANCES_BY_WEEK).flatMap(([w,a])=>a.filter(_estCourue).map(s=>{const r=Object.assign({},s.realise);delete r.nature;
        return [w+'-'+s.id,s.realise.nature,_nature(Object.assign({},s,{realise:r})),_facileRoute(s),s.realise.fc_moy]}))""")
    check("nature des seances identique au build et dans l'app", all(x[1] == x[2] for x in js), [x for x in js if x[1] != x[2]][:5])
    check("aucune allure facile au-dessus de 154 bpm", all(x[4] <= 154 for x in js if x[3]), "")
    check("aucune seance remplacee comptee comme qualite", not [1 for _, s, r in faites if r["nature"] == "qualite" and re.search(r"footing.*\(.*remplac", s.get("titre", "").lower())], "")

    # 5. projection marathon
    PR = pg.evaluate("(()=>{const p=marathonProjection();return {sec:p.sec,src:p.sources}})()")
    mar = [x for x in P["PALMARES"] if x["type"] == "marathon" and x["date"] >= "2026-06-15"]
    check("projection : marathons courus pris en compte", all(any(q["date"] == m["date"] and abs(q["sec"] - chrono(m["temps"])) < 1 for q in PR["src"]) for m in mar), PR["src"])
    check("projection : pas de reference aberrante", all(abs(q["sec"] / PR["sec"] - 1) < .12 for q in PR["src"]), PR)

    # 6. records : jamais battus par un effort connu
    cles = {"5 km": ("5K",), "10 km": ("10K",), "Semi 21,1": ("Half-Marathon", "1/2 marathon")}
    dossier = os.path.join(base, "data")
    eff = [(m[0], m[1]) for f in os.listdir(dossier) if f.startswith("rewind-") for m in (json.load(open(os.path.join(dossier, f), encoding="utf-8")).get("meilleurs") or [])]
    for rec in H["RECORDS_PERF"]:
        t = [s for k, s in eff if k in cles.get(rec["dist"], ())]
        check(f"record {rec['dist']} non battu, recent coherent", (not t or chrono(rec["temps_rec"]) <= min(t)) and chrono(rec["temps_rec"]) <= chrono(rec["temps_act"])
              and rec["date_act"] >= (auj - dt.timedelta(weeks=26)).isoformat(), rec)

    # 7. durees affichees : aucune minute perdue
    perdues = []
    for d in sorted({str(s["metriques"].get("Durée")) for x in S.values() for s in x if s["metriques"].get("Durée")}):
        vu = re.sub(r"<[^>]+>", "", pg.evaluate("d=>_acChiffre('Durée',d)", d)).replace("Durée", "")
        if re.findall(r"\d+", d) != re.findall(r"\d+", vu):
            perdues.append((d, vu))
    check("durees des seances affichees en entier", not perdues, perdues[:4])

    # 8. dates de fraicheur, zone grise, calories
    fac = max(s["date"] for (w, s, r), x in zip(sorted(faites, key=lambda z: (z[0], z[1]["id"])), sorted(js, key=lambda z: tuple(map(int, z[0].split("-"))))) if x[3])
    src = {x["carte"]: x["date"] for x in H["COCKPIT_SOURCES"]}
    check("allure Z2 datee de la derniere sortie facile", src["Z2 pace"] == fac, f"{src['Z2 pace']} / {fac}")
    check("toutes les sorties ont leurs calories", all(r.get("kcal") for *_, r in faites), [s["date"] for _, s, r in faites if not r.get("kcal")][:4])
    sem = [int(h["sem"][1:]) for h in H["HIST"]]
    check("aucune semaine sautee dans l'historique", sem == list(range(1, max(sem) + 1)), sem[-5:])

    # 9. textes : aucune course passee annoncee comme a venir
    T = pg.evaluate(TXT)
    check("aucun « J-0 » hors jour de course", "J-0" not in re.sub(r"J-0\d", "", T) or any(r["date"] == jour for r in P["RACES"]), "")
    fin = pg.evaluate("_wrFin()")
    fut = sorted((r["date"], r["nom"]) for r in P["RACES"] if r["date"] > jour)
    check("prochain chapitre = prochaine course", not fut or fut[0][1].split(" — ")[0] in fin["big"], fin)
    for mot in ("undefined", "NaN", "Infinity", "Indice Nice", "Prochain chapitre : 3h45"):
        check(f"texte « {mot} » absent", mot not in T, T[max(0, T.find(mot) - 60):T.find(mot) + 60])
    check("bouton « semaine en cours »", pg.evaluate("(()=>{showTab('plan');return !!document.getElementById('wk-'+semPlan(new Date()))&&!/isoWeek/.test(document.getElementById('fab-jump-week').getAttribute('onclick'))})()"), "")
    check("aucune erreur JavaScript", not err, err[:3])
    b.close()


def main():
    jour = lire(ROOT, "meta")["BUILT_ON"]
    with sync_playwright() as p:
        print(f"── App au {jour}")
        audit(p, ROOT, html_url(), jour)
        # passage d'annee : premiere seance de course a faire de l'annee suivante, courue
        S = lire(ROOT, "seances")["SEANCES_BY_WEEK"]
        suiv = str(int(jour[:4]) + 1)
        c = [(s["date"], w, s["id"]) for w, a in S.items() for s in a if s.get("date", "")[:4] == suiv
             and (s.get("realise") or {}).get("statut") in (None, "a_faire") and "km" in str((s.get("metriques") or {}).get("Distance", ""))]
        if c:
            d, w, i = min(c)
            tmp = tempfile.mkdtemp()
            try:
                copie = os.path.join(tmp, "app")
                shutil.copytree(ROOT, copie, ignore=shutil.ignore_patterns(".git", "build", "strava", ".claude", "docs", "tests", "node_modules"))
                json.dump({"seance": {"chaussure_realise": "ASICS Gel Pulse 16"}, "realise": {"statut": "fait", "km": 9.0, "temps": "54:00", "allure": "6:00/km",
                           "fc_moy": 143, "fc_max": 152, "re": 60, "cadence": 172, "elevation_gain": 40, "kcal": 650, "terrain": "route", "pr": 0, "ach": 0,
                           "commentaire": "Sortie fictive (test du passage d'annee)."}}, open(os.path.join(copie, "src", "logs", f"S{w}-{i}.json"), "w", encoding="utf-8"))
                env = dict(os.environ, RUNNING_TODAY=d, RUNNING_WORK=os.path.join(copie, "build"), PYTHONUTF8="1")
                r = subprocess.run([sys.executable, os.path.join(copie, "src", "build.py")], cwd=copie, env=env, capture_output=True, text=True)
                check("build de l'annee suivante", r.returncode == 0, r.stdout[-400:] + r.stderr[-400:])
                if r.returncode == 0:
                    srv = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_Muet, directory=os.path.join(copie, "build", "site")))
                    threading.Thread(target=srv.serve_forever, daemon=True).start()
                    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
                    print(f"── App au {d}, avec une sortie fictive")
                    audit(p, copie, url, d)
            finally:
                shutil.rmtree(tmp, ignore_errors=True)
    print(f"\n  RESULTAT : {len(KO)} ecart(s) sur {N[0]} controle(s)")
    sys.exit(1 if KO else 0)


if __name__ == "__main__":
    main()
