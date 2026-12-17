#!/usr/bin/env python3
"""Robi zrzuty ekranu z prawdziwej aplikacji. Użycie: zrzuty.py <folder> <szer> <wys> <dpr> [epoka[:sekundy_po_zdarzeniu[:u]] ...]"""
import sys, pathlib, base64, time
from playwright.sync_api import sync_playwright
out, W, H, D = pathlib.Path(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
out.mkdir(parents=True, exist_ok=True); plik = pathlib.Path(__file__).resolve().parent.parent / 'chronoverse-3d.html'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=D)
    pg.on('console', lambda m: print('konsola:', m.text) if m.type in ('error', 'warning') and 'ERR_' not in m.text and 'GPU stall' not in m.text else None)
    pg.on('pageerror', lambda e: print('BŁĄD:', e))
    pg.goto(plik.as_uri() + '?test#atomy', wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    pg.evaluate("async()=>{await CHRONO.S.gotowe;CHRONO.S.staly=1;CHRONO.S.poziom=1}")
    for a in sys.argv[5:]:
        n, *r = a.split(':'); q = float(r[0]) if r and r[0] else None; u = float(r[1]) if len(r) > 1 and r[1] else 0
        t = time.time()
        pg.evaluate("""([n,q,u])=>{const K=CHRONO,S=K.S,i=[...document.querySelectorAll('#tasma button')].findIndex((x,j)=>S.suw.length&&K.id(j)===n);K.st.lot=null;K.st.reczny=0;S.u=i+u;S.T=14;S.q=S.q.map(()=>1e3);S.krok(.001,1);S.kam.o=S.doO;S.kam.p=S.doP;S.lot=0;S.autor=0;S.kam.z=S.kam.dz=1;S.kam.cel=[0,0,0];if(q!==null)S.q[i]=q;for(let j=0;j<12;j++)S.krok(.09,0);S.przes=S.celPrz;K.klatka(.001);S.przes=S.celPrz;K.klatka(.001)}""", [n, q, u])
        if len(r) > 2: pg.evaluate("n=>{CHRONO.panel(n);CHRONO.S.przes=CHRONO.S.celPrz;CHRONO.klatka(.001);CHRONO.klatka(.001)}", r[2])
        elif pg.evaluate("CHRONO.st.panel"): pg.evaluate("CHRONO.panel(null)")
        pg.wait_for_timeout(350); pg.screenshot(path=str(out / f"{a.replace(':', '_')}.png")); print(a, f'{time.time()-t:.1f}s')
    b.close()
