"""Sobreposições da REFERÊNCIA VIRAL 25/11 (alerta + POV), desenhadas com PIL, sem mexer no motor.

Uso (renderiza igual ao render_part.py, com as sobreposições ligadas):
  python3 tools/sobreposicoes.py <slug> <n>

O que dá para pôr no roteiro (tudo opcional; sem esses campos o vídeo sai igual ao render_part.py):
  script.banner = {"remetente": "SIRENE DA CIDADE · 17:59", "titulo": "FALTAM 60 SEGUNDOS",
                   "instrucao": "Entre em casa. Não olhe pra cima.", "cor": [200, 20, 40]}
      -> R1: banner de alerta no terço de cima da cena 1, desde 0,0 s (entra no lugar do gancho_tela).
         Alerta ficcional da própria história: nunca imite marca, app ou órgão real.
  cena.etiquetas = [{"texto": "PONTEIRO · 10 s", "x": 260, "y": 900, "cor": [200, 20, 40]}]
      -> R5: etiqueta com número sobre o lugar (x, y em pixels do fundo, 1231x2188; acompanha a câmera).
  script.cartao_escolha = {"a": "ESCADA · 40 degraus", "b": "JANELA · 3 m"}
      -> R5: cartão final "O QUE VOCÊ FARIA?" com botão A vermelho, B azul e "Comenta aqui embaixo ↓"
         no lugar da tela final (o vídeo termina ali).
  cena.barra = {"saldo": "R$ 87", "meta": 400, "y": 1250, "cor": [20, 140, 60]}
      -> BARRA DE PROGRESSO da história de META (regra do dono 1/12, só no bloco do pedido, depois de ~55%):
         trilho com o preenchimento proporcional e "R$ 87 / R$ 400" em cima (y em pixels do fundo).
         "saldo" aceita texto ("R$ 1.230") ou número; "titulo" opcional em cima da barra.
  cena.anteriormente = true
      -> bloco "ANTERIORMENTE..." (pedido do dono 30/11, partes 2+): filtro sépia leve + faixa
         "ANTERIORMENTE" no topo. Use em 3–4 cenas curtas logo depois da cena 1 (gancho), máx. 5 s no total.
  script.placar = {"cor": [170, 40, 120]} + cena.placar = "TER · 10H · FALTAM 4 DIAS"
      -> V2 (regra do dono 1/12): PLACAR FIXO no topo (pílula pequena logo abaixo do título da parte), com o
         prazo/lugar/hora da história. A cena sem "placar" herda o valor da anterior; não aparece na cena 1
         (banner do gancho) nem nas cenas "anteriormente". Mesmo estilo em todas as partes (historia.json > placar).
  V13 (cartão demonstrado): python3 tools/sobreposicoes.py cta <entrada.mp4> <saida.mp4> <PALAVRA> <inicio_do_cartao>
      -> caixa de comentário com a palavra digitada letra a letra + "Publicar" tocado, sobre o cartão dividido.
  script.sem_total = true -> selo do topo "PARTE N" sem o "/6".
  cena.cam = "shake" / "zoom_tremido" já fazem o tremor (R3) no motor.
  cena.luzes = {"onde": "laje"|"casa", "texto": "OI CAIO", "modo": "acesas"|"piscar", "aviao": true}
      -> PISCA-PISCA (conto 30/12): lâmpadas coloridas com brilho no contorno da laje (cenário telhado) ou do
         telhado e da cerca (cenário casa); "texto" escreve palavras com lâmpadas no céu (matriz de pontos);
         "acesas" fica no fundo (atrás dos personagens); "piscar" pisca 3 vezes entre 15% e 75% da cena e apaga;
         "aviao" = luz de avião (vermelha/verde piscando) cruzando o céu durante a cena. "onde" pode faltar
         (só texto e/ou avião). Reutilizável em qualquer cena de luzes de Natal/festa.
Funções soltas (banner_img, etiqueta_img, cartao_escolha_img) também servem para cartazes.
"""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tools")]
import engine  # noqa: E402
from PIL import Image, ImageDraw, ImageFilter  # noqa: E402

W, H = engine.W, engine.H
_meta_atual = {}
_cache = {}
_etq_fixas = {}  # id -> lista de etiquetas desenhadas por cima do quadro final (script.etiquetas_fixas)
_AVISO_24H = "Ainda não saiu? Chega em até 24h"


def etiquetas_fixas_img(lista):
    """Etiquetas em coordenadas do quadro final (1080x1920), por cima de personagens e câmera.
    x/y das etiquetas continuam no padrão do fundo (1231x2188) e são convertidos; y é a BASE da etiqueta,
    presa entre 560 (abaixo do placar) e 1300 (acima do nome de quem fala e da legenda)."""
    key = ("etqf", repr(lista))
    if key in _cache:
        return _cache[key]
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for e in lista:
        et = etiqueta_img(e["texto"], tuple(e.get("cor", (200, 20, 40))))
        fx = e.get("x", 615) * W / 1231
        fy = min(max(e.get("y", 900) * H / 2188, 560), 1300)
        x = int(min(max(fx - et.width / 2, 20), W - et.width - 20))
        lay.alpha_composite(et, (x, int(fy - et.height)))
    _cache[key] = lay
    return lay


def _f(path, size, bold=False):
    return engine.font(path, size, bold)


def banner_img(remetente, titulo, instrucao="", cor=(200, 20, 40)):
    """Banner de notificação/alerta no terço de cima (camada W x H transparente)."""
    key = ("banner", remetente, titulo, instrucao, tuple(cor))
    if key in _cache:
        return _cache[key]
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    x0, x1, y0 = 50, W - 50, 306  # abaixo da faixa "PARTE N" (antes 250 tapava a faixa)
    ft = _f(engine.ANTON, 108)
    linhas = engine.wrap(titulo.upper(), ft, x1 - x0 - 90)
    while len(linhas) > 2 and ft.size > 80:
        ft = _f(engine.ANTON, ft.size - 8)
        linhas = engine.wrap(titulo.upper(), ft, x1 - x0 - 90)
    fi = _f(engine.MONT, 44, True)
    inst = engine.wrap(instrucao, fi, x1 - x0 - 90) if instrucao else []
    h = 110 + len(linhas) * int(ft.size * 1.05) + len(inst) * 56 + 62
    # sombra
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([x0 + 6, y0 + 14, x1 + 6, y0 + h + 14], 46, fill=(0, 0, 0, 170))
    lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([x0, y0, x1, y0 + h], 46, fill=(250, 248, 244, 248), outline=tuple(cor), width=8)
    d.rounded_rectangle([x0, y0, x1, y0 + 92], 46, fill=tuple(cor))
    d.rectangle([x0, y0 + 50, x1, y0 + 92], fill=tuple(cor))
    # ícone de alerta (triângulo) + remetente
    tx = x0 + 50
    d.polygon([(tx, y0 + 70), (tx + 26, y0 + 22), (tx + 52, y0 + 70)], fill=(255, 255, 255))
    d.text((tx + 26, y0 + 58), "!", font=_f(engine.ANTON, 36), fill=tuple(cor), anchor="mm")
    fr = _f(engine.MONT, 36, True)
    d.text((tx + 72, y0 + 46), remetente.upper(), font=fr, fill=(255, 255, 255), anchor="lm")
    d.text((x1 - 40, y0 + 46), "agora", font=_f(engine.MONT, 32), fill=(255, 235, 235), anchor="rm")
    y = y0 + 110 + ft.size * 0.5
    for ln in linhas:
        d.text((x0 + 45, y), ln, font=ft, fill=(20, 16, 16), anchor="lm")
        y += ft.size * 1.05
    y += 6
    for ln in inst:
        d.text((x0 + 45, y), ln, font=fi, fill=(70, 60, 60), anchor="lm")
        y += 56
    _cache[key] = lay
    return lay


def etiqueta_img(texto, cor=(200, 20, 40)):
    """Etiqueta com número (pílula com seta para baixo), para colar sobre o lugar."""
    f = _f(engine.ANTON, 64)
    tw = int(f.getlength(texto.upper()))
    w, h = tw + 70, 104
    im = Image.new("RGBA", (w, h + 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h], 30, fill=tuple(cor), outline=(255, 255, 255), width=6)
    d.polygon([(w / 2 - 24, h - 3), (w / 2 + 24, h - 3), (w / 2, h + 32)], fill=(255, 255, 255))
    d.polygon([(w / 2 - 15, h - 6), (w / 2 + 15, h - 6), (w / 2, h + 20)], fill=tuple(cor))
    d.text((w / 2, h / 2 + 2), texto.upper(), font=f, fill=(255, 255, 255), anchor="mm")
    return im


def _num(v):
    if isinstance(v, (int, float)):
        return float(v)
    dig = "".join(ch for ch in str(v).split(",")[0] if ch.isdigit())
    return float(dig) if dig else 0.0


def barra_img(saldo, meta, titulo="", cor=(20, 140, 60), largura=1000):
    """Barra de progresso da META: '{saldo} / R$ meta' em cima e o preenchimento proporcional."""
    atual, total = _num(saldo), max(1.0, _num(meta))
    frac = max(0.0, min(1.0, atual / total))
    txt_s = saldo if isinstance(saldo, str) else "R$ " + f"{int(atual):,}".replace(",", ".")
    txt_m = meta if isinstance(meta, str) else "R$ " + f"{int(total):,}".replace(",", ".")
    ft = _f(engine.ANTON, 78)
    fh = _f(engine.MONT, 40, True)
    h_tit = 56 if titulo else 0
    w, h = largura, h_tit + 104 + 120
    im = Image.new("RGBA", (w + 20, h + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w + 19, h + 19], 40, fill=(10, 10, 14, 200))
    y = 18
    if titulo:
        d.text((w / 2 + 10, y + 22), titulo.upper(), font=fh, fill=(255, 255, 255), anchor="mm")
        y += h_tit
    d.text((w / 2 + 10, y + 46), f"{txt_s.upper()} / {txt_m.upper()}", font=ft, fill=(255, 255, 255), anchor="mm",
           stroke_width=4, stroke_fill=(0, 0, 0))
    y += 104
    x0, x1 = 40, w - 20
    d.rounded_rectangle([x0, y, x1, y + 80], 40, fill=(235, 235, 235), outline=(255, 255, 255), width=5)
    if frac > 0:
        xf = x0 + max(80, (x1 - x0) * frac)
        d.rounded_rectangle([x0, y, xf, y + 80], 40, fill=tuple(cor))
    d.text(((x0 + x1) / 2, y + 40), f"{int(round(frac * 100))}%", font=_f(engine.ANTON, 56), fill=(30, 30, 30),
           anchor="mm")
    return im


def cartao_escolha_img(a, b, pergunta="O QUE VOCÊ FARIA?"):
    """Cartão final de escolha: pergunta + botão A (vermelho) e B (azul) + 'Comenta aqui embaixo ↓'."""
    key = ("cartao", a, b, pergunta)
    if key in _cache:
        return _cache[key]
    im = engine.vgrad(W, H, (40, 8, 14), (8, 6, 20)).convert("RGBA")
    d = ImageDraw.Draw(im)
    fp = _f(engine.ANTON, 140)
    y = 520
    for ln in engine.wrap(pergunta, fp, W - 120):
        d.text((W / 2, y), ln, font=fp, fill=engine.YELLOW, anchor="mm", stroke_width=10, stroke_fill=(0, 0, 0))
        y += 150
    y += 60
    fb = _f(engine.ANTON, 70)
    for lab, txt, cor in (("A", a, (210, 30, 40)), ("B", b, (30, 90, 210))):
        d.rounded_rectangle([90, y, W - 90, y + 190], 50, fill=cor, outline=(255, 255, 255), width=8)
        d.ellipse([125, y + 35, 245, y + 155], fill=(255, 255, 255))
        d.text((185, y + 97), lab, font=_f(engine.ANTON, 90), fill=cor, anchor="mm")
        ls = engine.wrap(txt.upper(), fb, W - 400)
        ty = y + 95 - (len(ls) - 1) * 38
        for ln in ls[:2]:
            d.text((275, ty), ln, font=fb, fill=(255, 255, 255), anchor="lm")
            ty += 76
        y += 230
    y += 40
    d.text((W / 2, y), "Comenta aqui embaixo ↓", font=_f(engine.MONT, 58, True), fill=(255, 255, 255), anchor="mm")
    d.text((W / 2, y + 90), engine.HANDLE, font=_f(engine.ANTON, 70), fill=engine.YELLOW, anchor="mm")
    _cache[key] = im
    return im


def cartao_palavra_img(a, b, pergunta="COMENTA UMA PALAVRA"):
    """V7: cartão final em tela dividida. A vermelho à esquerda, B azul à direita, palavra grande de cada lado,
    'COMENTA UMA PALAVRA' no meio de cima e o @ embaixo."""
    key = ("cartao_palavra", a, b, pergunta)
    if key in _cache:
        return _cache[key]
    im = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(im)
    meio = W // 2
    for x0, x1, c0, c1 in ((0, meio, (225, 40, 50), (120, 10, 20)), (meio, W, (40, 100, 225), (10, 30, 120))):
        g = engine.vgrad(x1 - x0, H, c0, c1).convert("RGBA")
        im.alpha_composite(g, (x0, 0))
    d.line([(meio, 0), (meio, H)], fill=(255, 255, 255), width=10)
    # pergunta no topo
    fp = _f(engine.ANTON, 104)
    y = 360
    for ln in engine.wrap(pergunta.upper(), fp, W - 120):
        d.text((W / 2, y), ln, font=fp, fill=engine.YELLOW, anchor="mm", stroke_width=10, stroke_fill=(0, 0, 0))
        y += 118
    # letra + palavra de cada lado
    for cx, lab, txt in ((meio / 2, "A", a), (meio + meio / 2, "B", b)):
        d.ellipse([cx - 80, 760, cx + 80, 920], fill=(255, 255, 255))
        d.text((cx, 842), lab, font=_f(engine.ANTON, 110), fill=(30, 30, 30), anchor="mm")
        t = txt.upper()
        f = _f(engine.ANTON, 190)
        while f.getlength(t) > meio - 70 and f.size > 60:
            f = _f(engine.ANTON, f.size - 6)
        d.text((cx, 1130), t, font=f, fill=(255, 255, 255), anchor="mm", stroke_width=8, stroke_fill=(0, 0, 0))
    d.text((W / 2, 1420), "OU", font=_f(engine.ANTON, 90), fill=(255, 255, 255), anchor="mm",
           stroke_width=8, stroke_fill=(0, 0, 0))
    d.text((W / 2, 1600), "Comenta aqui embaixo ↓", font=_f(engine.MONT, 58, True), fill=(255, 255, 255),
           anchor="mm", stroke_width=4, stroke_fill=(0, 0, 0))
    d.text((W / 2, 1700), engine.HANDLE, font=_f(engine.ANTON, 70), fill=engine.YELLOW, anchor="mm",
           stroke_width=5, stroke_fill=(0, 0, 0))
    _cache[key] = im
    return im


def cta_digitando_img(palavra, k, tocado=False):
    """V13 (regra do dono 10/12): caixa de comentário com as k primeiras letras da palavra digitadas e o botão
    'Publicar' (aceso quando tocado=True, com um toque). Sem números nem perfis. Transparente fora da caixa;
    feita para o espaço entre a palavra e o "OU" do cartão dividido (y ~1238–1348)."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 90, 1238, W - 90, 1348
    d.rounded_rectangle([x0 + 6, y0 + 8, x1 + 6, y1 + 8], 60, fill=(0, 0, 0, 120))
    d.rounded_rectangle([x0, y0, x1, y1], 60, fill=(255, 255, 255, 255), outline=(30, 30, 30), width=4)
    f = _f(engine.MONT, 54, True)
    txt = palavra.upper()[:k]
    cy = (y0 + y1) // 2
    if txt:
        d.text((x0 + 50, cy), txt, font=f, fill=(20, 20, 20), anchor="lm")
        cx = x0 + 50 + f.getlength(txt) + 6
    else:
        d.text((x0 + 50, cy), "Adicione um comentário...", font=_f(engine.MONT, 40), fill=(150, 150, 150), anchor="lm")
        cx = x0 + 48
    if not tocado:
        d.line([(cx, cy - 30), (cx, cy + 30)], fill=(30, 120, 240), width=5)
    bx0, bx1 = x1 - 270, x1 - 22
    cor = (20, 110, 240) if tocado else (120, 170, 240)
    d.rounded_rectangle([bx0, y0 + 18, bx1, y1 - 18], 40, fill=cor)
    d.text(((bx0 + bx1) / 2, cy), "Publicar", font=_f(engine.MONT, 44, True), fill=(255, 255, 255), anchor="mm")
    if tocado:
        tx, ty = bx1 - 20, cy + 34
        d.ellipse([tx - 30, ty - 30, tx + 30, ty + 30], fill=(255, 255, 255, 90), outline=(255, 255, 255), width=4)
    return im


def cta_digitando_video(entrada, saida, palavra, inicio, fps=24):
    """Põe a V13 por cima de um vídeo pronto: a partir de `inicio` (s, quando o cartão começa) a caixa aparece,
    a palavra é digitada letra por letra (~0,15 s cada) e o 'Publicar' é tocado; fica até o fim."""
    import subprocess, tempfile
    tmp = tempfile.mkdtemp()
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                entrada], capture_output=True, text=True).stdout)
    n = max(1, int((dur - inicio) * fps))
    t_dig0, por_letra = 0.35, 0.15
    t_toque = t_dig0 + por_letra * len(palavra) + 0.25
    for i in range(n):
        t = i / fps
        k = 0 if t < t_dig0 else min(len(palavra), int((t - t_dig0) / por_letra) + 1)
        cta_digitando_img(palavra, k, t >= t_toque).save(os.path.join(tmp, f"{i:04d}.png"))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", entrada, "-framerate", str(fps), "-itsoffset", str(inicio),
                    "-i", os.path.join(tmp, "%04d.png"), "-filter_complex",
                    "[0:v][1:v]overlay=0:0:eof_action=pass[v]", "-map", "[v]", "-map", "0:a?", "-c:a", "copy",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", saida], check=True)


def placar_img(texto, cor=(170, 40, 120)):
    """V2: placar fixo no topo (camada W x H), entre o título da parte e o terço de cima. Não cobre rosto nem legenda."""
    key = ("placar", texto, tuple(cor))
    if key in _cache:
        return _cache[key]
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    f = _f(engine.ANTON, 46)
    t = texto.upper()
    while f.getlength(t) > W - 200 and f.size > 30:
        f = _f(engine.ANTON, f.size - 2)
    tw = f.getlength(t)
    y = 348  # abaixo da faixa branca 'PARTE N' (que vai até ~y 295); em 300 ficava meio coberto
    d.rounded_rectangle([W / 2 - tw / 2 - 56, y - 34, W / 2 + tw / 2 + 28, y + 34], 34, fill=(18, 18, 24, 215),
                        outline=tuple(cor) + (255,), width=5)
    d.ellipse([W / 2 - tw / 2 - 40, y - 9, W / 2 - tw / 2 - 22, y + 9], fill=tuple(cor) + (255,))
    d.text((W / 2 + 14, y + 1), t, font=f, fill=(255, 255, 255), anchor="mm")
    _cache[key] = lay
    return lay


def faixa_anteriormente_img():
    """Faixa "ANTERIORMENTE..." logo abaixo da faixa branca da parte."""
    if "anteriormente" in _cache:
        return _cache["anteriormente"]
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    f = _f(engine.ANTON, 92)
    t = "ANTERIORMENTE..."
    tw = f.getlength(t)
    y = 400
    d.rounded_rectangle([W / 2 - tw / 2 - 40, y - 64, W / 2 + tw / 2 + 40, y + 64], 26, fill=(20, 16, 12, 225),
                        outline=(235, 205, 150, 255), width=5)
    d.text((W / 2, y), t, font=f, fill=(245, 222, 170), anchor="mm")
    _cache["anteriormente"] = lay
    return lay


def filtro_anteriormente(frame):
    """Sépia/desaturado leve para separar a recapitulação do presente."""
    import numpy as np
    a = np.asarray(frame.convert("RGB")).astype(np.float32)
    g = a @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    sep = np.stack([g * 1.07 + 18, g * 0.95 + 8, g * 0.78], -1)
    out = np.clip(a * 0.35 + sep * 0.65, 0, 255).astype(np.uint8)
    im = Image.fromarray(out).convert("RGBA")
    im.alpha_composite(faixa_anteriormente_img())
    return im


def instalar():
    """Liga as sobreposições no motor (só nesta execução; os arquivos do motor não mudam)."""
    import render_part
    if getattr(engine, "_sobreposicoes", False):
        return
    engine._sobreposicoes = True
    _resolve, _build, _gancho, _end, _render = (render_part.resolve, engine.build_scene, engine.gancho_img,
                                                 engine.end_card, engine.render)

    import inspect, textwrap
    _src = textwrap.dedent(inspect.getsource(_end)).replace(repr(_AVISO_24H).replace("'", '"'),
                                                          'meta.get("aviso_fim", "")').replace(
        'f"A Parte {nxt} fica no perfil"',
        '(f"A Parte {nxt} sai no perfil" if meta.get("aviso_fim") else f"A Parte {nxt} fica no perfil")')
    _ns = dict(vars(engine))
    exec(_src.replace("def end_card(", "def _end_aviso_fn("), _ns)
    _end_aviso = _ns["_end_aviso_fn"]

    def resolve(story, part):
        data = _resolve(story, part)
        sc = part["script"]
        for k in ("banner", "cartao_escolha"):
            if sc.get(k):
                data["meta"][k] = sc[k]
        if sc.get("cartao_escolha"):  # R5: cartão final de 2–3 s (nunca 3 s+ de imagem parada)
            data["meta"]["fim_dur"] = float(sc["cartao_escolha"].get("dur", 3.0))
        for c in data["scenes"]:
            if c.get("anteriormente"):
                c["filtro"] = "tv"
                c["tv_hora"] = "__ANTERIORMENTE__"  # o filtro_tv abaixo troca pela sépia + faixa
        if sc.get("aviso_fim") is not None:  # troca o "Chega em até 24h" do cartão final (rodízio 2–4 dias)
            data["meta"]["aviso_fim"] = sc["aviso_fim"]
        if sc.get("etiquetas_fixas"):  # etiquetas por cima do quadro final (não somem no zoom nem atrás do personagem)
            for i, c in enumerate(data["scenes"]):
                if c.get("etiquetas"):
                    _etq_fixas[i] = c.pop("etiquetas")
                    c["_etq"] = i
        if sc.get("sem_total"):  # faixa do topo "PARTE N" sem "/6"
            data["meta"]["total"] = None
        if sc.get("placar") is not None:  # V2: placar fixo (herda o valor da cena anterior)
            cor = tuple((sc["placar"] or {}).get("cor", (170, 40, 120)))
            atual = None
            for i, c in enumerate(data["scenes"]):
                if c.get("placar"):
                    atual = c["placar"]
                if i == 0 or c.get("anteriormente") or not atual or c.get("filtro") == "tv":
                    continue
                c["filtro"] = "tv"
                c["tv_hora"] = "__PLACAR__|" + atual + "|" + ",".join(str(int(v)) for v in cor) + \
                    ("|" + str(c["_etq"]) if c.get("_etq") is not None else "")
        for c in data["scenes"]:
            if c.get("anteriormente") and c.get("_etq") is not None:  # etiqueta também no recap (V1)
                c["tv_hora"] = "__ANTERIORMENTE__|" + str(c["_etq"])
            if c.get("_etq") is not None and c.get("filtro") != "tv":
                c["filtro"] = "tv"
                c["tv_hora"] = "__ETQ__|" + str(c["_etq"])
        if sc.get("banner") and not data["meta"].get("gancho_tela"):
            data["meta"]["gancho_tela"] = sc["banner"].get("titulo", " ")  # liga o desenho na cena 1
        return data

    def build_scene(sc):
        img = _build(sc)
        if sc.get("etiquetas"):
            img = img.convert("RGBA")
            bw, bh = img.size
            for e in sc["etiquetas"]:
                et = etiqueta_img(e["texto"], tuple(e.get("cor", (200, 20, 40))))
                x = int(min(max(e.get("x", bw / 2) - et.width / 2, 20), bw - et.width - 20))
                y = int(min(max(e.get("y", bh / 3) - et.height, 20), bh - et.height - 20))
                img.alpha_composite(et, (x, y))
            img = img.convert("RGB")
        if sc.get("barra"):
            b = sc["barra"]
            img = img.convert("RGBA")
            bw, bh = img.size
            bi = barra_img(b.get("saldo", 0), b.get("meta", 400), b.get("titulo", ""),
                           tuple(b.get("cor", (20, 140, 60))))
            x = int((bw - bi.width) / 2)
            y = int(min(max(b.get("y", bh * 0.57) - bi.height / 2, 20), bh - bi.height - 20))
            img.alpha_composite(bi, (x, y))
            img = img.convert("RGB")
        return img

    def gancho_img(texto):
        b = _meta_atual.get("banner")
        if b:
            return banner_img(b.get("remetente", "ALERTA"), b.get("titulo", texto), b.get("instrucao", ""),
                              tuple(b.get("cor", (200, 20, 40))))
        return _gancho(texto)

    def end_card(meta, base):
        c = meta.get("cartao_escolha")
        if c and c.get("palavra"):
            return cartao_palavra_img(c["a"], c["b"], c.get("pergunta", "COMENTA UMA PALAVRA")).convert("RGB")
        if c:
            return cartao_escolha_img(c["a"], c["b"], c.get("pergunta", "O QUE VOCÊ FARIA?")).convert("RGB")
        if meta.get("aviso_fim") is not None:
            return _end_aviso(meta, base)
        return _end(meta, base)

    def render(script, out_dir):
        _meta_atual.clear()
        _meta_atual.update(script["meta"])
        return _render(script, out_dir)

    _tv = engine.filtro_tv

    def filtro_tv(frame, ft, *a, **k):
        if str(k.get("hora", "")).startswith("__ANTERIORMENTE__"):
            frame = filtro_anteriormente(frame)
            if "|" in k["hora"]:
                frame = frame.convert("RGBA")
                frame.alpha_composite(etiquetas_fixas_img(_etq_fixas[int(k["hora"].split("|")[1])]))
            return frame
        if str(k.get("hora", "")).startswith("__ETQ__|"):
            frame = frame.convert("RGBA")
            frame.alpha_composite(etiquetas_fixas_img(_etq_fixas[int(k["hora"].split("|")[1])]))
            return frame
        if str(k.get("hora", "")).startswith("__PLACAR__|"):
            partes = k["hora"].split("|")
            txt, cor = partes[1], partes[2]
            frame = frame.convert("RGBA")
            frame.alpha_composite(placar_img(txt, tuple(int(v) for v in cor.split(","))))
            if len(partes) > 3:
                frame.alpha_composite(etiquetas_fixas_img(_etq_fixas[int(partes[3])]))
            return frame
        return _tv(frame, ft, *a, **k)

    engine.filtro_tv = filtro_tv
    render_part.resolve = resolve
    engine.build_scene = build_scene
    engine.gancho_img = gancho_img
    engine.end_card = end_card
    engine.render = render
    instalar_luzes()


# ------------------------------------------------------------------ pisca-pisca (cena.luzes)
_CORES_LUZ = [(255, 70, 70), (80, 230, 110), (255, 215, 60), (90, 160, 255), (255, 140, 220), (255, 250, 235)]


def _caminhos_luz(onde):
    """Segmentos (pontos de pendurar) em coordenadas do fundo 1231x2188, batendo com cenarios.telhado/casa."""
    BW = engine.BW
    if onde == "laje":
        return [[(x, 1262) for x in range(-20, BW + 60, 205)],      # beiral da laje
                [(x, 1528) for x in range(-20, BW + 60, 180)]]      # parapeito
    if onde == "casa":
        return [[(190, 832), (437, 661), (685, 492)], [(685, 492), (933, 661), (1181, 832)],  # telhado
                [(190, 836), (520, 836), (850, 836), (1181, 836)],                            # beiral
                [(x, 1528) for x in range(-20, BW + 60, 175)]]                                # cerca
    return []


def _pontos_guirlanda(pts, passo=34, queda=26):
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = max(1.0, ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5)
        n = max(2, int(L / passo))
        for i in range(n):
            t = i / n
            out.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + queda * 4 * t * (1 - t)))
    return out


def _matriz_texto(texto, cx, cy, altura=200, passo=20):
    """Pontos (lâmpadas) desenhando o texto em matriz, com espaço entre as letras para ler em 1 s."""
    f = _f(engine.ANTON, int(altura * 1.3))
    gap = int(altura * 0.16)
    larg = [f.getlength(ch) if ch != " " else altura * 0.35 for ch in texto]
    tw = int(sum(larg) + gap * (len(texto) - 1)) + 40
    m = Image.new("L", (tw, int(altura * 1.9)), 0)
    dm = ImageDraw.Draw(m)
    x = 20
    for ch, w in zip(texto, larg):
        if ch != " ":
            dm.text((x, m.height / 2), ch, font=f, fill=255, anchor="lm")
        x += w + gap
    bb = m.getbbox() or (0, 0, tw, m.height)
    m = m.crop(bb)
    esc = min(1.0, 840 / max(1, m.width))
    m = m.resize((max(1, int(m.width * esc)), max(1, int(m.height * esc))))
    px = m.load()
    out = []
    for y in range(passo // 2, m.height, passo):
        for x in range(passo // 2, m.width, passo):
            if px[x, y] > 110:
                out.append((cx - m.width / 2 + x, cy - m.height / 2 + y))
    return out


def luzes_layer(spec):
    """Camada RGBA (tamanho do fundo) com as lâmpadas acesas e o brilho."""
    key = ("luz", repr({k: spec.get(k) for k in ("onde", "texto", "texto_y")}))
    if key in _cache:
        return _cache[key]
    BW, BH = engine.BW, engine.BH
    pts = []
    for cam in _caminhos_luz(spec.get("onde")):
        pts += [(x, y, 11) for x, y in _pontos_guirlanda(cam)]
    fio = Image.new("RGBA", (BW, BH), (0, 0, 0, 0))
    df = ImageDraw.Draw(fio)
    for cam in _caminhos_luz(spec.get("onde")):
        g = _pontos_guirlanda(cam, passo=8)
        df.line(g, fill=(20, 30, 20, 230), width=3)
    if spec.get("texto"):
        pts += [(x, y, 7) for x, y in _matriz_texto(spec["texto"], BW / 2, spec.get("texto_y", 560))]
    bulb = Image.new("RGBA", (BW, BH), (0, 0, 0, 0))
    db = ImageDraw.Draw(bulb)
    for i, (x, y, r) in enumerate(pts):
        c = _CORES_LUZ[i % len(_CORES_LUZ)]
        if r == 7:
            c = (255, 226, 120) if i % 5 else (255, 120, 90)
        db.ellipse([x - r, y - r, x + r, y + r], fill=c + (255,))
    brilho = bulb.filter(ImageFilter.GaussianBlur(14))
    a = brilho.getchannel("A").point(lambda v: min(255, v * 3))
    brilho.putalpha(a)
    lay = Image.new("RGBA", (BW, BH), (0, 0, 0, 0))
    lay.alpha_composite(fio)
    lay.alpha_composite(brilho)
    lay.alpha_composite(brilho)
    hl = Image.new("RGBA", (BW, BH), (0, 0, 0, 0))
    dh = ImageDraw.Draw(hl)
    for x, y, r in pts:
        dh.ellipse([x - r * 0.4 - 2, y - r * 0.5 - 2, x - r * 0.4 + 2, y - r * 0.5 + 2], fill=(255, 255, 255, 220))
    lay.alpha_composite(bulb)
    lay.alpha_composite(hl)
    _cache[key] = (lay, fio)
    return _cache[key]


def aviao_img(piscar_on):
    key = ("aviao", piscar_on)
    if key in _cache:
        return _cache[key]
    im = Image.new("RGBA", (260, 120), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(30, 60), (200, 52), (230, 60), (200, 68)], fill=(170, 175, 190, 255))   # fuselagem
    d.polygon([(100, 58), (140, 20), (155, 20), (130, 60)], fill=(150, 155, 170, 255))  # asa
    d.polygon([(100, 62), (140, 100), (155, 100), (130, 60)], fill=(150, 155, 170, 255))
    d.polygon([(30, 60), (18, 38), (34, 38), (50, 58)], fill=(150, 155, 170, 255))      # cauda
    for x in range(120, 200, 14):
        d.ellipse([x, 56, x + 5, 61], fill=(255, 230, 150, 255))                          # janelinhas acesas
    g = Image.new("RGBA", im.size, (0, 0, 0, 0))
    dg = ImageDraw.Draw(g)
    dg.ellipse([222, 52, 238, 68], fill=(255, 255, 240, 255))                            # farol
    if piscar_on:
        dg.ellipse([136, 12, 154, 30], fill=(255, 40, 40, 255))
        dg.ellipse([136, 92, 154, 110], fill=(60, 255, 90, 255))
    gb = g.filter(ImageFilter.GaussianBlur(7))
    im.alpha_composite(gb)
    im.alpha_composite(gb)
    im.alpha_composite(g)
    im = im.resize((390, 180), Image.LANCZOS)
    _cache[key] = im
    return im


def _luzes_dinamicas(img, spec, t):
    out = img.convert("RGBA")
    if spec.get("modo") == "piscar":
        lay, fio = luzes_layer(spec)
        out.alpha_composite(fio)
        if 0.12 <= t < 0.78 and int((t - 0.12) / 0.11) % 2 == 0:  # 3 piscadas (acesa, apagada, ...) e apaga
            out.alpha_composite(lay)
    if spec.get("aviao"):
        BW = engine.BW
        av = aviao_img(int(t * 9) % 2 == 0)
        x = int(-av.width + (BW + av.width) * (0.1 + 0.8 * t))
        y = int(spec.get("aviao_y", 330) - 40 * t)
        lay = Image.new("RGBA", out.size, (0, 0, 0, 0))
        lay.paste(av, (x, y), av)
        out.alpha_composite(lay)
    return out.convert("RGB")


def instalar_luzes():
    """Liga cena.luzes no motor (só nesta execução)."""
    if getattr(engine, "_luzes", False):
        return
    engine._luzes = True
    _build, _cam = engine.build_scene, engine.camera

    def build_scene(sc):
        spec = sc.get("luzes")
        if not spec:
            return _build(sc)
        stat = dict(spec)
        if spec.get("modo") == "piscar":
            stat = {}
        sc2 = dict(sc)
        img = _build(sc2).convert("RGBA")
        if stat.get("onde") or stat.get("texto"):
            lay, _ = luzes_layer(stat)
            img.alpha_composite(lay)
        img = img.convert("RGB")
        if spec.get("modo") == "piscar" or spec.get("aviao"):
            img.info["luzes"] = spec
        return img

    def camera(img, cam, t, foco=None, extra=1.0):
        spec = getattr(img, "info", {}).get("luzes")
        if spec:
            img = _luzes_dinamicas(img, spec, max(0.0, min(1.0, t)))
        return _cam(img, cam, t, foco, extra)

    engine.build_scene = build_scene
    engine.camera = camera


if __name__ == "__main__":
    if sys.argv[1] == "cta":  # V13: python3 tools/sobreposicoes.py cta <entrada.mp4> <saida.mp4> <PALAVRA> <inicio_do_cartao_s>
        cta_digitando_video(sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5]))
        sys.exit(0)
    instalar()
    import render_part
    render_part.main(sys.argv[1], int(sys.argv[2]))
