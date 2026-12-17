#!/usr/bin/env python3
"""Testy zachowania w przeglądarce (Playwright, WebGL programowy). Numery odpowiadają docs/chronoverse/TESTY.md. To nie jest test na telefonie."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
PLIK = (pathlib.Path(__file__).resolve().parent.parent / 'chronoverse-3d.html').as_uri()
wyn, bledy, zad = [], [], []
def t(n, ok, info=''): wyn.append(ok); print(('zaliczony   ' if ok else 'NIEZALICZONY'), n, info if not ok else '')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
    c = b.new_context(viewport={'width': 412, 'height': 915}, has_touch=True)
    def nowa():
        pg = c.new_page(); pg.on('pageerror', lambda e: bledy.append(str(e))); pg.on('console', lambda m: bledy.append(m.text) if m.type == 'error' else None); pg.on('request', lambda r: zad.append(r.url) if r.url.startswith('http') else None)
        pg.goto(PLIK + '?test'); pg.wait_for_function('window.CHRONO&&CHRONO.S.gotowe', timeout=60000); pg.evaluate('CHRONO.S.staly=1;CHRONO.S.poziom=3'); return pg
    J = lambda e, *a: pg.evaluate(e, *a)
    def kl(n=8, d=.1): J("async([n,d])=>{for(let i=0;i<n;i++){CHRONO.klatka(d);await new Promise(r=>setTimeout(r,15));let k=0;while(!CHRONO.S.gotowe&&k++<300)await new Promise(r=>setTimeout(r,20))}}", [n, d])
    txt = lambda s: pg.inner_text(s)
    pg = nowa(); kl(4)
    t('18 pierwszy start: „Rozpocznij podróż”', txt('#s-podroz') == 'Rozpocznij podróż' and not pg.is_visible('#s-pocz'))
    pg.click('#s-podroz'); kl(6); t('podróż rusza od początku', J('CHRONO.st.gra') and J('CHRONO.w.e.id') == 'poczatek')
    kl(40); t('pokaz z drugiej perspektywy lub pierwszej', J('CHRONO.S.q') < 60); u0 = J('CHRONO.st.u'); pg.click('#t-play'); kl(12); t('13 pauza zatrzymuje czas', abs(J('CHRONO.st.u') - u0) < .03 and not J('CHRONO.st.gra')); T0 = J('CHRONO.S.T')
    kl(5)
    J("CHRONO.skok(5)"); kl(14); t('03 opis ekranu zgodny ze stanem', txt('#nazwa') == 'Neutralny wodór' and '380' in txt('#czas')); kam = J('[CHRONO.S.kam.o,CHRONO.S.kam.p]')
    J("CHRONO.S.kam.o=1.234;CHRONO.S.autor=0;CHRONO.S.lot=0"); kl(1, .001); pg.click('#akcja [data-prz=atom]'); kl(10); t('03 przekrój: nazwa, brak daty, powrót', txt('#nazwa') == 'Wnętrze atomu' and 'Model zjawiska' in txt('#czas') and 'Neutralny wodór' in txt('#b-powrot'))
    pg.click('#b-powrot'); kl(3, .001); t('03 powrót zachowuje położenie i kamerę', J('CHRONO.w.e.id') == 'rekombinacja' and J('CHRONO.st.u') == 5 and abs(J('CHRONO.S.kam.o') - 1.234) < .01, str(J('CHRONO.S.kam.o')))
    # 07: szybkie przeciąganie tam i z powrotem
    r = pg.locator('#os').bounding_box(); y = r['y'] + 24; pg.mouse.move(r['x'] + r['width'] * .4, y); pg.mouse.down()
    for f in (.5, .6, .7, .8, .9, .7, .5, .62, .3, .56): pg.mouse.move(r['x'] + r['width'] * f, y); kl(1, .02)
    t('07 podczas gestu widać nazwę i datę celu', pg.is_visible('#dymek') and len(txt('#dymek')) > 5); pg.mouse.up(); kl(10)
    t('07 po geście obraz, tytuł i akcje z jednej sceny', J("CHRONO.S.gotoweId===CHRONO.w.e.id&&CHRONO.S.e===CHRONO.w.e&&document.querySelector('#nazwa').textContent===CHRONO.w.e.n&&Number.isInteger(CHRONO.st.u)"))
    # 27: opóźnione modele A, B, C kończą się w kolejności C, A, B
    J("()=>{window.opz={};const S=CHRONO.S;for(const [k,o] of S.siatki)S.siatki.delete(k);S.opoznij=n=>new Promise(r=>opz[n]=r)}"); U = lambda i: J("i=>CHRONO.O.TRASY.pelna.find(j=>CHRONO.O.widok({...CHRONO.st,przekroj:null,u:j}).e.id===i)", i)
    for i in ('slady', 'las', 'mozg'): J('u=>{CHRONO.skok(u);CHRONO.klatka(.02)}', U(i))
    for n in ('mozg', 'stromatolity', 'las'): J("async n=>{opz[n]();for(let i=0;i<40;i++)await new Promise(r=>setTimeout(r,20));CHRONO.klatka(.02)}", n)
    t('27 zostaje ostatnio wybrana scena', J("CHRONO.S.gotoweId==='mozg'&&CHRONO.S.sia.naz==='mozg'&&CHRONO.S.siatki.size<=3&&document.querySelector('#nazwa').textContent==='Ewolucja mózgu'")); J('CHRONO.S.opoznij=null')
    # dotyk: karta -> tło -> schowanie -> przywrócenie
    J("CHRONO.skok(%d)" % U('dzis')); kl(12); pg.click('#punkty button:visible >> nth=0'); kl(2); t('dotknięcie obiektu otwiera opis i zatrzymuje narrację', pg.is_visible('#karta') and not J('CHRONO.st.gra')); J('CHRONO.dotyk(20,200)'); a = pg.is_visible('#karta'); J('CHRONO.dotyk(20,200)'); d = J("document.body.classList.contains('czysto')"); J('CHRONO.dotyk(206,300)'); t('tło: zamyka kartę, chowa interfejs, potem zawsze przywraca', not a and d and not J("document.body.classList.contains('czysto')"))
    n = J("[...document.querySelectorAll('#punkty button')].filter(b=>!b.hidden).length"); t('najwyżej trzy etykiety', n <= 3)
    # 19: laboratorium na kopii stanu
    for tryb in ('podroz', 'eksploracja'):
        J("t=>{CHRONO.skok(%d);CHRONO.st.tryb=t}" % U('gwiazdy'), tryb); kl(12); J("CHRONO.S.kam.o=.77;CHRONO.S.kam.dz=CHRONO.S.kam.z=.8;CHRONO.S.autor=0;CHRONO.S.lot=0;CHRONO.klatka(.0001)"); przed = J("JSON.stringify([CHRONO.st.u,CHRONO.st.tryb,CHRONO.st.przekroj,CHRONO.st.wyb])")
        J("CHRONO.labOtworz('ekspansja')"); kl(5); pg.click('#lab [data-obs="1"]'); J("()=>{const s=document.querySelector('#lab-skala');s.value=2;s.dispatchEvent(new Event('input',{bubbles:true}))}"); kl(3); ok = '2' in txt('#lab-sk') and all(x.endswith('2') for x in pg.locator('#lab tbody tr').all_inner_texts()); pg.click('#lab [data-reset]'); kl(2); ok2 = txt('#lab-sk') == '1'
        pg.select_option('#lab-wyb', 'galaktyki'); kl(4); pg.click('#lab [data-zd="1"]'); kl(170, .1); t(f'09 lab, zderzenie kończy się połączeniem ({tryb})', 'połączyły' in txt('#lab .wynik'), txt('#lab .wynik')); pg.click('#lab [data-koniec]'); kl(2, .0001)
        t(f'19, 20 laboratorium: wynik, reset i powrót w pauzie ({tryb})', ok and ok2 and J("JSON.stringify([CHRONO.st.u,CHRONO.st.tryb,CHRONO.st.przekroj,CHRONO.st.wyb])") == przed and not J('CHRONO.st.gra') and abs(J('CHRONO.S.kam.o') - .77) < .02 and abs(J('CHRONO.S.kam.z') - .8) < .02, f"{ok} {ok2} {J('CHRONO.S.kam.o')}")
    # 23: ścieżka skali i powrót
    J("CHRONO.skok(%d)" % U('siec')); kl(10); J("CHRONO.S.kam.o=.5;CHRONO.S.autor=0;CHRONO.S.lot=0;CHRONO.klatka(.0001)"); J("CHRONO.panel('skala')"); kl(1); lin = '#miarka' in pg.inner_html('#tresc') or pg.is_visible('#miarka'); pg.click('[data-sk=atom]'); kl(8); a = J('CHRONO.w.e.id'); J("CHRONO.panel('skala')"); pg.click('[data-wroc]'); kl(3, .0001); t('23 galaktyka–atom i powrót do źródła', lin and a == 'atom' and J('CHRONO.w.e.id') == 'siec' and abs(J('CHRONO.S.kam.o') - .5) < .02, f"{lin} {a} {J('CHRONO.w.e.id')} {J('CHRONO.S.kam.o')}")
    # 24: Wstecz
    J("CHRONO.przekroj('dna');CHRONO.panel('opis')"); kl(3); kol = []
    for _ in range(4): kol.append([J('CHRONO.wstecz()'), pg.is_visible('#arkusz'), J('CHRONO.st.przekroj'), J('CHRONO.start')])
    t('24 Wstecz: panel, przekrój, ekran startowy, wyjście', kol == [[True, False, 'dna', False], [True, False, None, False], [True, False, None, True], [False, False, None, True]], str(kol))
    t('18 „Kontynuuj” z nazwą sceny', txt('#s-podroz') == 'Kontynuuj • Sieć kosmiczna' and pg.is_visible('#s-pocz'), txt('#s-podroz')); J("CHRONO.A.zap.zakladki.push('las');CHRONO.A.ust('noc',true)"); pg.close()
    pg = nowa(); kl(3); t('17, 18 po zamknięciu wraca pozycja, zakładki i ustawienia', txt('#s-podroz') == 'Kontynuuj • Sieć kosmiczna' and J("CHRONO.A.zap.zakladki.includes('las')&&CHRONO.A.zap.ust.noc"))
    pg.click('#s-eks'); kl(4)
    # 13: tło
    J("()=>{CHRONO.graj(true);Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); g1 = J('CHRONO.st.gra'); u1 = J('CHRONO.st.u'); J("()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); kl(3); t('13 tło: pauza, bez nadrabiania i bez samoczynnego wznowienia', not g1 and J('CHRONO.st.u') == u1 and not J('CHRONO.st.gra'))
    # 15: 20 przełączeń ciężkich scen
    J("gc()"); g0 = J("[performance.memory.usedJSHeapSize]")[0]
    for i in range(20): J('u=>CHRONO.skok(u)', U(('las', 'ocean', 'mozg', 'slady', 'dzis')[i % 5])); kl(3, .05)
    J("gc()"); g1 = J("[performance.memory.usedJSHeapSize]")[0]; t('15 zasoby: najwyżej 3 siatki i 12 programów', J('CHRONO.S.siatki.size') <= 3 and J('CHRONO.S.programy.size') <= 12, f"{J('CHRONO.S.siatki.size')} {J('CHRONO.S.programy.size')}"); print('             pamięć skryptu MB:', round(g0 / 1e6, 1), '→', round(g1 / 1e6, 1))
    # 14: pola dotyku i przepełnienie przy dużym piśmie
    for pi in (1, 1.5, 2):
        J("p=>{CHRONO.A.ust('pismo',p);CHRONO.klatka(.01)}", pi); kl(2); zle = J("""()=>[...document.querySelectorAll('#dok button,#menu button,header button')].filter(b=>b.offsetParent&&!b.closest('.seg')&&!b.matches('.czyn')).filter(b=>{const r=b.getBoundingClientRect();return r.height<47.5||r.width<47.5||r.left<-1||r.right>innerWidth+1}).map(b=>b.id||b.textContent.trim()+b.className)"""); t(f'14 przyciski dostępne przy piśmie {int(pi*100)}%', not zle, str(zle)); t(f'14 brak przewijania w bok {int(pi*100)}%', J("document.documentElement.scrollWidth<=innerWidth"))
        for pan in ('opis', 'epoki', 'skala', 'tryb', 'ustawienia', 'dzwiek', 'tempo', 'pomoc', 'oapl', 'pomiar'): J("n=>CHRONO.panel(n)", pan); z = J("(()=>{const t=document.querySelector('#tresc');return t.scrollWidth-t.clientWidth})()"); wyn.append(z <= 1) if z <= 1 else t(f'14 panel {pan} mieści się przy {pi}', False, str(z))
        J("CHRONO.panel(null)")
    t('12 brak żądań sieciowych', not zad, str(zad[:3])); t('brak błędów w konsoli', not bledy, str(bledy[:3])); b.close()
print(f'{sum(wyn)} z {len(wyn)} zaliczonych'); sys.exit(0 if all(wyn) else 1)
