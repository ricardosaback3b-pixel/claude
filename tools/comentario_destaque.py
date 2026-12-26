"""COMENTÁRIO MAIS CURTIDO vira a ideia do próximo vídeo (regra do dono, 10/12/2026).

Subcomandos:
  python3 tools/comentario_destaque.py escolher <media_id> <comentarios.json> [saida.json]
      Lê as linhas do Windsor (connector "instagram": media_id, comment_id, comment_text,
      comment_username, comment_like_count, comment_parent_id, comment_timestamp) e escolhe o
      comentário principal mais curtido de OUTRA pessoa no vídeo <media_id>. Empate: o mais antigo.
      Descarta: respostas, a própria conta, comentários sem texto útil (só emoji, "A", "B",
      "parte 2", "kkk", menos de 3 palavras), links, @ de terceiros, palavrão/ofensa, dados pessoais.
      Imprime JSON {comment_id, usuario, texto, curtidas} ou {"nenhum": true, "motivo": ...}.
      ATENÇÃO: o filtro é só o primeiro corte; quem usa ainda confere se a ideia é segura e cabe
      nas regras (final feliz, sem copiar personagem/obra de terceiros: adapte para algo original).

  python3 tools/comentario_destaque.py inicio <entrada.mp4> <saida.mp4> <usuario> "<texto>" [segundos]
      Balão de comentário no CANTO SUPERIOR ESQUERDO, de 0,0 s até [segundos] (padrão 3,5 s):
      ícone de comentário + @usuario + o texto. Sem "ganhou", sem curtidas, sem narração.

  python3 tools/comentario_destaque.py final <entrada.mp4> <saida.mp4> [segundos] [fim]
      Faixa preta e amarela com ícone + "O COMENTÁRIO MAIS CURTIDO VIRA O PRÓXIMO VÍDEO" durante [segundos]
      (padrão 2,5 s) terminando em [fim] (padrão: fim do vídeo). No 2D com cartão final (palavra/A-B ou tela
      @mundoemhistorias), passe [fim] = segundo em que o cartão começa, para a faixa nunca cobrir o cartão.

  python3 tools/comentario_destaque.py png <usuario> "<texto>" <saida.png>   (só a imagem, para conferir)
"""
import json, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT_DIR = "/usr/share/fonts/truetype/google-fonts/ofl"
ANTON = f"{FONT_DIR}/anton/Anton-Regular.ttf"
MONT = f"{FONT_DIR}/montserrat/Montserrat[wght].ttf"
CONTA = "mundoemhistorias"

PROIBIDAS = re.compile(
    r"\b(porra|caralho|merda|puta|fdp|vsf|vtnc|cu|buceta|piroca|pau no|corno|viado|macaco|"
    r"retardad\w*|idiota|burr[oa]|lix[oa]|odeio|matar|morr[ae]|suic\w*|nazi\w*|pix|whats\w*|"
    r"telegram|segue (a|o) |sigam|link na bio|ganhe|promo\w*)\b", re.I)
VAZIOS = re.compile(r"^(a|b|🅰️|🅱️|letra [ab]|opç[aã]o [ab]|parte ?\d+|kk+|haha+|rs+|top|amei|lindo|"
                    r"perfeito|massa|show|primeiro|first|\W+)$", re.I)


def _font(path, size, peso=None):
    f = ImageFont.truetype(path, size)
    if peso and "Montserrat" in path:
        try:
            f.set_variation_by_axes([peso])
        except Exception:
            pass
    return f


def _util(c):
    t = (c.get("comment_text") or "").strip()
    u = (c.get("comment_username") or "").strip().lstrip("@")
    if not t or not u or u.lower() == CONTA:
        return False, "sem texto/usuário ou da própria conta"
    if c.get("comment_parent_id"):
        return False, "é resposta"
    if VAZIOS.match(t) or len(re.findall(r"\w{2,}", t)) < 3:
        return False, "curto ou só voto/emoji"
    if re.search(r"https?://|www\.|\.com\b|@\w", t):
        return False, "link ou marca outra conta"
    if PROIBIDAS.search(t):
        return False, "palavra proibida/ofensa/spam"
    if re.search(r"\d{4,}", t.replace(" ", "")):
        return False, "parece dado pessoal (número longo)"
    return True, ""


def escolher(media_id, rows):
    cands = []
    for c in rows:
        if str(c.get("media_id")) != str(media_id) or not c.get("comment_id"):
            continue
        ok, _ = _util(c)
        if ok:
            cands.append(c)
    if not cands:
        return {"nenhum": True, "motivo": "nenhum comentário útil de outra pessoa"}
    cands.sort(key=lambda c: (-int(c.get("comment_like_count") or 0), c.get("comment_timestamp") or ""))
    c = cands[0]
    return {"comment_id": c["comment_id"], "usuario": c["comment_username"].lstrip("@"),
            "texto": c["comment_text"].strip(), "curtidas": int(c.get("comment_like_count") or 0),
            "candidatos": len(cands)}


def _wrap(txt, f, maxw, d):
    out, cur = [], ""
    for w in txt.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            if cur:
                out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out


def _icone(d, x, y, s, cor):
    """Balãozinho de comentário (contorno), canto (x, y), tamanho s."""
    w = max(3, s // 9)
    d.rounded_rectangle([x, y, x + s, y + int(s * 0.78)], int(s * 0.3), outline=cor, width=w)
    d.polygon([(x + s * 0.22, y + s * 0.74), (x + s * 0.18, y + s), (x + s * 0.48, y + s * 0.76)], fill=cor)


def balao_png(usuario, texto, W=1080, H=1920):
    """Camada W x H transparente com o balão no canto superior esquerdo."""
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    # compacto, entre a linha do título/"PARTE N" e o banner do gancho do 2D (y 306), sem cobrir o selo central
    x0, y0, maxw = 24, 96, 404
    fu = _font(MONT, 28, 800)
    ft = _font(MONT, 27, 600)
    if len(texto) > 100:
        texto = texto[:97].rsplit(" ", 1)[0] + "…"
    linhas = _wrap(texto, ft, maxw - 48, d)
    if len(linhas) > 4:
        linhas = linhas[:4]
        linhas[-1] = linhas[-1].rstrip(".,;") + "…"
    h = 20 + 34 + 6 + len(linhas) * 33 + 14
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([x0 + 4, y0 + 10, x0 + maxw + 4, y0 + h + 10], 34, fill=(0, 0, 0, 150))
    lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([x0, y0, x0 + maxw, y0 + h], 26, fill=(255, 255, 255, 250))
    _icone(d, x0 + 22, y0 + 20, 32, (30, 30, 30))
    if d.textlength("@" + usuario, font=fu) > maxw - 90:
        fu = _font(MONT, 22, 800)
    d.text((x0 + 66, y0 + 36), "@" + usuario, font=fu, fill=(20, 20, 20), anchor="lm")
    y = y0 + 20 + 34 + 6 + 16
    for ln in linhas:
        d.text((x0 + 24, y), ln, font=ft, fill=(40, 40, 40), anchor="lm")
        y += 33
    return lay


def final_png(W=1080, H=1920):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    f = _font(ANTON, 64)
    linhas = ["O COMENTÁRIO MAIS CURTIDO", "VIRA O PRÓXIMO VÍDEO"]
    x0, x1, y0 = 70, W - 70, int(os.environ.get("FAIXA_Y", 1380))  # FAIXA_Y: sobe/desce a faixa se cobrir a legenda
    h = 82 + len(linhas) * 78 + 40
    d.rounded_rectangle([x0, y0, x1, y0 + h], 40, fill=(18, 18, 18, 240), outline=(255, 214, 0), width=6)
    _icone(d, W // 2 - 30, y0 + 22, 60, (255, 214, 0))
    y = y0 + 122
    for ln in linhas:
        d.text((W // 2, y), ln, font=f, fill=(255, 214, 0), anchor="mm")
        y += 78
    return lay


def _dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", p]).decode().strip())


def _wh(p):
    s = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                 "stream=width,height", "-of", "csv=p=0", p]).decode().strip()
    w, h = s.split(",")[:2]
    return int(w), int(h)


def _overlay(entrada, saida, lay, t0, t1):
    w, h = _wh(entrada)
    if lay.size != (w, h):
        lay = lay.resize((w, h), Image.LANCZOS)
    tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False).name
    lay.save(tmp)
    fade = f"fade=t=in:st={t0}:d=0.2:alpha=1,fade=t=out:st={max(t0, t1 - 0.25)}:d=0.25:alpha=1"
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", entrada, "-loop", "1", "-t", str(_dur(entrada)),
                           "-i", tmp, "-filter_complex",
                           f"[1:v]format=rgba,{fade}[o];[0:v][o]overlay=0:0:enable='between(t,{t0},{t1})'[v]",
                           "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
                           "-c:a", "copy", "-movflags", "+faststart", saida])
    os.unlink(tmp)


def main(a):
    if not a:
        print(__doc__); return
    cmd = a[0]
    if cmd == "escolher":
        rows = json.load(open(a[2]))
        rows = rows.get("data", rows) if isinstance(rows, dict) else rows
        r = escolher(a[1], rows)
        s = json.dumps(r, ensure_ascii=False, indent=1)
        if len(a) > 3:
            open(a[3], "w").write(s)
        print(s)
    elif cmd == "inicio":
        seg = float(a[5]) if len(a) > 5 else 3.5
        _overlay(a[1], a[2], balao_png(a[3].lstrip("@"), a[4]), 0, seg)
    elif cmd == "final":
        seg = float(a[3]) if len(a) > 3 else 2.5
        fim = float(a[4]) if len(a) > 4 else _dur(a[1]) + 1
        ini = max(0, (min(fim, _dur(a[1]))) - seg)
        _overlay(a[1], a[2], final_png(), ini, fim)
    elif cmd == "png":
        balao_png(a[1].lstrip("@"), a[2]).save(a[3])
    else:
        print(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
