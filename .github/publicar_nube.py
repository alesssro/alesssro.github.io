#!/usr/bin/env python3
"""Publicador en la nube (GitHub Actions). La cola está en el borrador de release «cola-web», que nadie más ve:
calendario.json (pendientes) y programado.bundle (las fichas). La sube el PC (automatico/publicar.py).
OJO: este registro es PÚBLICO: no escribir nunca nombres de juegos que aún no han salido."""
import datetime, json, os, subprocess, sys, time
from zoneinfo import ZoneInfo

REPO = os.environ["GH_REPO"]; SIMULAR = bool(os.environ.get("SIMULAR")); ESPERA_MAX = 65 * 60

def ahora(): return datetime.datetime.now(ZoneInfo("Europe/Madrid")).replace(tzinfo=None)
def fecha(l): return datetime.datetime.strptime(l["fecha"], "%Y-%m-%d %H:%M")
def sh(*c, cwd=None):
    r = subprocess.run(c, cwd=cwd, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(f"{' '.join(c[:3])}: {(r.stderr or r.stdout).strip()[-400:]}")
    return r.stdout.strip()

def cola():
    sh("gh", "release", "download", "cola-web", "--clobber", "-D", "cola")
    return json.load(open("cola/calendario.json", encoding="utf-8"))["lanzamientos"]

def ya_en_web(lid, ref="origin/main"):
    return sh("git", "log", ref, "--format=%H", "-F", "--grep", f"[lanzamiento:{lid}]", cwd="web")

def publica(l):
    lid, tag = l["id"], l.get("release")
    if tag:
        info = json.loads(sh("gh", "release", "view", tag, "--json", "isDraft,assets"))
        if not info["assets"]: raise RuntimeError("la release no tiene archivos")
        if info["isDraft"] and not SIMULAR: sh("gh", "release", "edit", tag, "--draft=false", "--latest")
    for intento in range(3):
        sh("git", "fetch", "-q", "origin", "main", cwd="web"); sh("git", "reset", "-q", "--hard", "origin/main", cwd="web")
        if ya_en_web(lid): return False
        commit = sh("git", "log", "programado", "--format=%H", "-F", "--grep", f"[lanzamiento:{lid}]", cwd="web").split("\n")[0]
        if not commit: raise RuntimeError("no hay ficha en la cola")
        sh("git", "cherry-pick", commit, cwd="web")
        try: sh("git", "push", "-q", *(["--dry-run"] if SIMULAR else []), "origin", "HEAD:main", cwd="web"); return True
        except RuntimeError:
            if intento == 2: raise
            time.sleep(5)

def main():
    futuros = [(fecha(l) - ahora()).total_seconds() for l in cola()]
    cerca = [s for s in futuros if 0 < s <= ESPERA_MAX]
    if cerca and not SIMULAR and not any(s <= 0 for s in futuros):
        print("Hay un lanzamiento dentro de poco: espero a su hora.", flush=True); time.sleep(min(cerca) + 1)
    # se vuelve a leer la cola tras la espera, por si ha cambiado
    tocan = sorted((l for l in cola() if fecha(l) <= ahora()), key=fecha)
    if not tocan: print("Nada que publicar ahora."); return
    url = f"https://x-access-token:{os.environ['GH_TOKEN']}@github.com/{REPO}.git"
    sh("git", "clone", "-q", "--single-branch", "--branch", "main", url, "web")
    sh("git", "config", "user.name", sh("git", "log", "-1", "--format=%cn", cwd="web"), cwd="web")
    sh("git", "config", "user.email", sh("git", "log", "-1", "--format=%ce", cwd="web"), cwd="web")
    sh("git", "fetch", "-q", os.path.abspath("cola/programado.bundle"), "programado:programado", cwd="web")
    fallos = nuevos = 0
    for l in tocan:
        try:
            n = publica(l); nuevos += bool(n)
            print(f"{l['id']}: {'simulado, todo correcto' if SIMULAR else 'publicado' if n else 'ya estaba publicado'}", flush=True)
        except Exception as e:
            fallos += 1; print(f"::error::{l['id']}: {e}", flush=True)
    # un push hecho desde Actions no reconstruye Pages por sí solo: hay que pedirlo
    if nuevos: sh("gh", "api", "-X", "POST", f"repos/{REPO}/pages/builds"); print("Web: reconstrucción pedida")
    sys.exit(1 if fallos else 0)

main()
