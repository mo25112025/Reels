"""Schreibt compositions/untertitel.html und index.html aus lib/plan.js (Zeiten der Sprachaufnahme)."""
import json, os, html
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
s = open("lib/plan.js").read(); P = json.loads(s[s.index("{"):s.rindex("}") + 1])
SC, VO, PH, TOT = P["scenes"], P["vo"], P["phrases"], P["total"]
f = lambda v: f"{v:.3f}".rstrip("0").rstrip(".")
def w(k, i, j=0): return [p for p in PH if p["k"] == k][i]["w"][j][1]

# ---------- Untertitel ----------
H, J = [], []
seen = []
for p in PH:                                   # Kapitelzeile: eine je zusammenhaengendem Kapitel
    if p["tag"] and p["k"] != "logo":
        a, b = SC[p["k"]]
        if seen and seen[-1][0] == p["tag"]: seen[-1][2] = b
        else: seen.append([p["tag"], a, b])
for i, (t, a, b) in enumerate(seen):
    H.append(f'    <div id="k{i}" class="clip" data-start="{f(a)}" data-duration="{f(b - a)}" data-track-index="1"><div class="tag"><span id="kt{i}">{html.escape(t)}</span></div></div>')
    J.append(f'tl.fromTo("#kt{i}", {{ clipPath: "inset(0% 100% 0% 0%)" }}, {{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.35, ease: "power3.out" }}, {f(a + .08)});')
n = 0
for i, p in enumerate(PH):
    if p["k"] == "logo": continue
    ws = []
    for t, at in p["w"]:
        ws.append(f'<b id="w{n}">{html.escape(t)}</b>'); J.append(f'tl.to("#w{n}", {{ color: "#ffffff", duration: 0.12 }}, {f(at)});'); n += 1
    # Satzende mitten im Untertitel: neue Zeile
    if len(" ".join(t for t, _ in p["w"])) > 19:
        for j, (t, _) in enumerate(p["w"][:-1]):
            if t[-1] in ".?:": ws[j] += "<br />"
    H.append(f'    <div id="u{i}" class="clip" data-start="{f(p["s"])}" data-duration="{f(p["e"] - p["s"] - .004)}" data-track-index="2"><p class="zt{"" if p["tag"] else " o"}"><span>{" ".join(ws)}</span></p></div>')

# ---------- Arbeitsschritte: [Text, erledigt ab] ----------
ST = {
    "lager": [("Sortieren", w("lager", 1, 4)), ("Kontrollieren", w("lager", 2, 1)), ("Tour zuteilen", w("lager", 3, 4))],
    "tour1": [("Beladen", w("tour1", 2, 2)), ("Fahren", w("tour1", 3, 1)), ("Zustellen", w("tour1", 3, 6))],
    "tour2": [("Beladen", w("tour2", 0, 0)), ("Zustellen", w("tour2", 2, 1)), ("Montieren", w("tour2", 3, 5))],
    "weit": [("Langstrecke", w("weit", 0, 4)), ("Übernachtung gebucht", w("weit", 1, 3))],
    "check": [("Schäden", w("check", 2, 1)), ("Service", w("check", 2, 3))],
}
ticks = []
for k, L in ST.items():
    a, b = SC[k]
    H.append(f'    <div id="s-{k}" class="clip" data-start="{f(a)}" data-duration="{f(b - a)}" data-track-index="3"><div class="st">' + "".join(f'<div id="s-{k}{i}" class="s"><i><svg viewBox="0 0 24 24"><path id="h-{k}{i}" d="M5 12.5l4.6 4.7L19 7.4" pathLength="1" /></svg><u id="g-{k}{i}"></u></i><em>{t}</em></div>' for i, (t, _) in enumerate(L)) + "</div></div>")
    for i, (t, at) in enumerate(L):
        J.append(f'tl.fromTo("#s-{k}{i}", {{ y: 60, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "power3.out" }}, {f(a + .25 + i * .09)});')
        J.append(f'tl.fromTo("#g-{k}{i}", {{ scale: 0 }}, {{ scale: 1, duration: 0.2, ease: "back.out(2)" }}, {f(at)});')
        J.append(f'tl.fromTo("#h-{k}{i}", {{ strokeDashoffset: 1 }}, {{ strokeDashoffset: 0, duration: 0.22, ease: "power2.out" }}, {f(at + .08)});')
        ticks.append(at)

# ---------- Zurueckspulen und die drei Wege ----------
r = w("tuer", 1)
H.append(f'    <div id="rw" class="clip" data-start="{f(r)}" data-duration="{f(SC["tuer"][1] - r)}" data-track-index="3"><div class="st"><div class="s" id="rwb"><svg id="rwi" viewBox="0 0 48 24"><path id="rw1" d="M23 2v20L5 12z" /><path id="rw2" d="M44 2v20L26 12z" /></svg><em>Zurück zum Anfang</em></div></div></div>')
J.append(f'tl.fromTo("#rwb", {{ y: 60, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3, ease: "power3.out" }}, {f(r)});')
J.append(f'tl.fromTo("#rwi path", {{ opacity: 1 }}, {{ opacity: 0.25, duration: 0.25, repeat: 9, yoyo: true, stagger: {{ each: 0.12, from: "end" }}, ease: "none" }}, {f(r + .1)});')
a, b = SC["hof"]
W3 = ["Feste Tour, ein Mann", "Feste Tour, zwei Mann", "Express und Langstrecke"]
H.append(f'    <div id="wege" class="clip" data-start="{f(a)}" data-duration="{f(b - a)}" data-track-index="3"><div class="wg">' + "".join(f'<div class="s" id="wg{i}"><strong>{i + 1}</strong><em>{t}</em></div>' for i, t in enumerate(W3)) + "</div></div>")
for i in range(3):
    J.append(f'tl.fromTo("#wg{i}", {{ x: -70, opacity: 0 }}, {{ x: 0, opacity: 1, duration: 0.32, ease: "power3.out" }}, {f(w("hof", 1) - .1 + i * .2)});')

open("compositions/untertitel.html", "w").write('''<template>
  <style>
    #root { position: absolute; inset: 0; font-family: "Poppins", sans-serif; }
    .tag { position: absolute; left: 120px; top: 272px; }
    .tag span { display: inline-block; background: #14803c; color: #ffffff; font-weight: 600; font-size: 40px; line-height: 1.2; padding: 9px 24px 9px; }
    .zt { position: absolute; left: 120px; top: 346px; width: 890px; font-weight: 600; font-size: 63px; line-height: 1.42; letter-spacing: -0.015em; text-wrap: balance; }
    .zt.o { top: 290px; }
    .zt span { background: #0c211e; padding: 6px 24px 8px; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
    .zt b { font-weight: 600; color: #93aca4; }
    .st { position: absolute; left: 120px; top: 566px; width: 890px; display: flex; gap: 14px; }
    .wg { position: absolute; left: 120px; top: 574px; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
    .s { display: flex; align-items: center; gap: 14px; background: #ffffff; padding: 14px 22px 14px 16px; white-space: nowrap; }
    .s em { font-style: normal; font-weight: 600; font-size: 32px; line-height: 1.2; color: #0c211e; }
    .s i { position: relative; width: 38px; height: 38px; border-radius: 50%; border: 4px solid #b9c4c0; }
    .s u { position: absolute; inset: -4px; border-radius: 50%; background: #14803c; }
    .s i svg { position: absolute; inset: -4px; width: 38px; height: 38px; z-index: 1; }
    .s i path { fill: none; stroke: #ffffff; stroke-width: 3; stroke-dasharray: 1; }
    .s strong { width: 44px; height: 44px; background: #14803c; color: #ffffff; font-weight: 700; font-size: 32px; line-height: 44px; text-align: center; }
    .wg .s em { font-size: 38px; }
    #rwi { width: 60px; height: 30px; }
    #rwi path { fill: #14803c; }
  </style>
  <div id="root" data-composition-id="untertitel" data-width="1080" data-height="1920">
''' + "\n".join(H) + '''
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      ''' + "\n      ".join(J) + '''
      window.__timelines["untertitel"] = tl;
    })();
  </script>
</template>
''')

# ---------- Ton ----------
LEN = dict(line.split() for line in os.popen('for f in assets/sfx/*.mp3 assets/vo/*.mp3; do echo "$f $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)"; done').read().strip().split("\n"))
A = [(f"assets/vo/{k}.mp3", v[0], 1, 0, None) for k, v in VO.items()]
fx = lambda n, at, v, off=0, d=None: A.append((f"assets/sfx/{n}.mp3", max(0, at), v, off, d))
e = SC["express"][0]
fx("chime", .32, .75)
fx("whoosh", r - .1, .3); fx("whoosh-cinematic", r, .22, 0, 2.9)
for t in [7.05, 8.4, 9.75, 11.1]: fx("ping", t, .1)
fx("whoosh-short", SC["lager"][0] - .1, .3)
for i in range(3): fx("whoosh-short", w("hof", 1) - .1 + i * .2, .16)
fx("strasse", SC["hof"][0] + .8, .3, 1.5, 1.83)
fx("impact-bass-1", SC["tour1"][0] + 3.3, .3)
fx("strasse", w("tour1", 3) - .15, .4, 1.8, 2.0)
c = w("tour2", 2) - .12
fx("whoosh-short", c - .1, .28)
for d in (0.4, .75, 1.02, 1.27, 1.52): fx("click", c + d, .22)
fx("key-press", c + 2.5, .4)
fx("whoosh-short", e, .28); fx("notification", e + .85, .22); fx("pop", w("express", 1, 1), .3); fx("ping", w("express", 2, 1), .2); fx("pop", e + 6.4, .32); fx("whoosh", e + 6.85, .28)
for t in (w("plan", 1, 3), w("plan", 1, 5), w("plan", 2) + .5, w("plan", 3, 2) + .5): fx("click-soft", t, .4)
fx("strasse", SC["weit"][0], .85, .6, SC["weit"][1] - SC["weit"][0])
d0 = w("doku", 1) - .1
for i in range(6): fx("key-press", d0 + i * .62 + .4, .3)
fx("whoosh-short", SC["check"][0] - .05, .25)
for t in (w("steuer", 0, 2), w("steuer", 0, 3), w("steuer", 1, 1)): fx("whoosh-short", t - .25, .22)
fx("impact-bass-1", w("steuer", 1, 2) + .75, .28)
fx("chime", w("ende", 1, 2) - .02, .55)
fx("whoosh", SC["logo"][0] - .1, .3); fx("impact-bass-2", SC["logo"][0] + .3, .35)
for t in ticks: fx("click-soft", t, .3)
rows, lanes = [], []
for i, (src, at, v, off, d) in enumerate(sorted(A, key=lambda q: (not q[0].startswith("assets/vo"), q[1]))):
    d = min(d or 9e9, float(LEN[src]) - off, TOT - at) - .001
    vo = src.startswith("assets/vo")
    if vo: lane = 9
    else:
        lane = next((j for j, x in enumerate(lanes) if x <= at), len(lanes))
        lanes[lane:lane + 1] = [at + d]; lane += 10
    rows.append(f'      <audio id="{"vo-" + os.path.basename(src)[:-4] if vo else "fx" + str(i)}" src="{src}" data-start="{f(at)}" data-duration="{f(d)}"' + (f' data-media-start="{f(off)}"' if off else "") + f' data-volume="{v}" data-track-index="{lane}"></audio>')
def host(i, a, b, z, kind="graphics"): return f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{f(a)}" data-duration="{f(b - a)}" data-track-index="{z}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index: {z}"></div>'
wa, wb = SC["weit"]
open("index.html", "w").write(f'''<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
''' + "\n".join(f'    <script src="lib/{x}.js"></script>' for x in ["gsap.min", "three-bundle", "kit", "van", "leute", "plan", "world"]) + '''
    <style>
''' + "\n".join(f'      @font-face {{ font-family: "Poppins"; font-weight: {x}; src: url("assets/fonts/poppins-latin-{x}-normal.woff2") format("woff2"); }}' for x in (500, 600, 700)) + f'''
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #0c211e; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
      #world {{ position: absolute; inset: 0; width: 1080px; height: 1920px; display: block; }}
      #autobahn {{ position: absolute; left: 0; top: 700px; width: 1536px; height: 1024px; z-index: 1; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{f(TOT)}" data-width="1080" data-height="1920">
      <canvas id="world" width="1080" height="1920" data-layout-ignore></canvas>
      <video id="autobahn" src="assets/clip/autobahn.mp4" data-start="{f(wa)}" data-duration="{f(wb - wa)}" data-track-index="0" muted playsinline data-layout-allow-overflow></video>
''' + "\n".join([host("weit", wa, wb, 2), host("handy", e, e + 7.65, 3), host("marke", *SC["logo"], 4), host("untertitel", 0, SC["logo"][0], 5, "captions")] + rows) + f'''
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      let ready = false, want = 0;
      const boot = World.init(document.getElementById("world")).then(() => {{ ready = true; World.render(want); }});
      window.__hf = window.__hf || {{}};
      window.__hf.buildReady = window.__hf.buildReady || {{}};
      window.__hf.buildReady.world = boot;
      window.addEventListener("hf-seek", (e) => {{
        want = e.detail.time;
        if (ready) World.render(want);
        else if (e.detail.waitUntil) e.detail.waitUntil(boot);
      }});
      const tl = gsap.timeline({{ paused: true }});
      /* Kamera folgt dem Transporter im echten Clip */
      tl.fromTo("#autobahn", {{ x: -250 }}, {{ x: -270, duration: 1.7, ease: "none" }}, {f(wa)});
      tl.to("#autobahn", {{ x: -456, duration: 1.3, ease: "sine.inOut" }}, {f(wa + 1.7)});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
''')
print(len(rows), "Tonspuren", TOT)
