# Fluxo completo nas duas telas: python3 testa-telas.py [pasta das fotos]. Usa os arquivos dos colegas enquanto não estiverem nesta pasta.
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); FOTOS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/telas'; os.makedirs(FOTOS, exist_ok=True)
FORA = {'mercado.js': '/home/claude/equipe/contratos/take-one/mercado.js', 'clientes.js': '/home/claude/equipe/historia/take-one/clientes.js'}
class S(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        a = super().translate_path(p); return a if os.path.exists(a) else FORA.get(os.path.basename(a), a)
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=AQUI)); threading.Thread(target=s.serve_forever, daemon=True).start()
MEDE = '''() => { const r = []; for (const b of document.querySelectorAll('#pc button')) { const q = b.getBoundingClientRect(); if (q.height < 43.9 || q.width < 43.9) r.push('pequeno: ' + b.textContent); if (q.right > innerWidth + 1 || b.scrollWidth > b.clientWidth + 2) r.push('cortado: ' + b.textContent); }
 for (const x of document.querySelectorAll('.telas .rola,.painel,#pc-corpo,#pc-abas')) if (x.scrollWidth > x.clientWidth + 1) r.push('sobra lateral: ' + x.className + x.id); return r; }'''
with sync_playwright() as pw:
    n = pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w, h in ((1366, 768), (844, 390)):
        c = n.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce'); p = c.new_page(); erros = []; p.on('pageerror', lambda e: erros.append(str(e)))
        p.goto(f'http://127.0.0.1:{s.server_port}/telas-teste.html'); p.wait_for_selector('.item'); k = [0]
        E = lambda x: p.evaluate('teste.estado.' + x); B = lambda t: p.get_by_role('button', name=t, exact=True)
        def foto(nome):
            m = p.evaluate(MEDE); assert not m, (w, nome, m); k[0] += 1; p.wait_for_timeout(150); p.screenshot(path=f'{FOTOS}/{w}-{k[0]}-{nome}.png')
        foto('propostas'); of = E('propostas[0].oferta')
        B('Pedir 50 reais a mais').focus(); p.keyboard.press('Enter'); assert p.locator('.preco strong').inner_text().endswith(str(of + 150))
        while B('Pedir 50 reais a mais').is_enabled(): B('Pedir 50 reais a mais').click()
        B('Negociar').click(); assert E('propostas[0].conversas') == 1, (E('propostas'), E('aviso')); assert 'não paga' in p.locator('.aviso').inner_text(); assert p.evaluate("document.activeElement !== document.body"); foto('negociou')
        a = E('agenda.length'); p.locator('[data-f=aceitar]').click(); assert E('agenda.length') == a + 1
        t = E('propostas.length'); B('Recusar').click(); assert E('propostas.length') == t - 1
        B('Encerrar o dia').click(); p.wait_for_timeout(50)
        while E('propostas.length') == 0: B('Encerrar o dia').click()
        p.locator('[data-f=aceitar]').click(); assert E('agenda.length') == 2
        B('Galeria').click(); B('Ir gravar').click(); foto('galeria'); B('Editar no automático').click(); assert E('galeria.length') == 1; foto('entregue')
        B('Postar no perfil').click(); assert E('posts.length') == 1; assert p.locator('.perfil h2').inner_text() == '<b>Rica</b>'
        B('Galeria').click(); p.locator('.lista .item').first.click(); B('Ir gravar').click(); B('Editar na mão').click(); B('Entregar vídeo').is_disabled() or sys.exit('entregou vazio')
        for i in (2, 0, 4, 1): p.locator(f'[data-f=trecho{i}]').click()
        B('Tirar').click(); p.locator('[data-f=bloco1]').click(); B('Para trás').click(); foto('edicao')
        assert abs(p.evaluate("import('./telas.js').then(m => m.notaCorte([{cena:'a',segundos:8},{cena:'b',segundos:8}],['a','b']))") - 1) < 1e-9
        assert p.evaluate("import('./telas.js').then(m => m.notaCorte([{cena:'b',segundos:8},{cena:'a',segundos:8,tremido:true}],['a','b']))") < .7
        B('Entregar vídeo').click(); assert E('galeria.length') == 2 and len(E('galeria[1].fotos')) == 3 and E('galeria[1].nota') > 80
        p.evaluate("teste.estado.semente = 1"); s0 = 1 # procura uma semente que viraliza no motor de verdade
        p.evaluate("async () => { const M = await import('./mercado.js'), e = teste.estado; for (let s = 1; s < 5000; s++) { const x = structuredClone(e); x.semente = s; if (M.postar(x, e.galeria[1].id).viral) { e.semente = s; break; } } }")
        B('Postar no perfil').click(); assert E('viral') > 0; foto('viral')
        B('Carreira').click(); t = E('propostas.length'); B('Encerrar o dia').click(); B('Encerrar o dia').click(); assert E('propostas.length') >= t + 2; foto('carreira')
        B('Propostas').click(); foto('propostas-lotadas'); assert not erros, erros; print(w, h, 'ok'); c.close()
    n.close()
