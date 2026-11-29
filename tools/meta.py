"""Histórias de META (formato do dono, 29/11): o protagonista está sem dinheiro e o PÚBLICO faz o saldo dele
crescer com as interações reais nos vídeos da história. Valores (dinheiro da história, fictício):
    curtida = R$ 1    comentário = R$ 5    compartilhamento = R$ 20
A meta é um valor que dá pra bater (ex.: R$ 2.000). A história continua até bater a meta e termina com final feliz.

Configuração em historia.json:
  "meta": {"valor": 2000, "objetivo": "pagar a cirurgia da vó Lurdes",
           "valores": {"curtida": 1, "comentario": 5, "compartilhamento": 20},
           "historico": []}

Uso:
  1) Puxe no Windsor.ai (connector "instagram", account 17841437436804359, get_data, date_preset "last_30dT")
     os campos media_id, media_total_like_count, media_total_comments_count, media_shares e salve a lista em
     /tmp/insights.json (como o Windsor devolve: lista de objetos).
  2) python3 tools/meta.py <slug> calcular /tmp/insights.json
     -> soma o ganho de cada parte publicada (só com números reais), grava meta.historico e meta.saldo em
        historia.json e imprime o saldo, quanto falta e o banner/etiquetas prontos para o roteiro da próxima parte.
Nunca invente números: se faltar o dado de uma parte, ela entra com ganho 0 e o motivo fica anotado.
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PADRAO = {"curtida": 1, "comentario": 5, "compartilhamento": 20}


def reais(v):
    return "R$ " + f"{int(round(v)):,}".replace(",", ".")


def calcular(slug, insights_path):
    path = os.path.join(ROOT, "historias", slug, "historia.json")
    h = json.load(open(path))
    meta = h.get("meta")
    if not meta or not meta.get("valor"):
        sys.exit(f"'{slug}' não é história de meta (falta 'meta.valor' em historia.json)")
    val = {**PADRAO, **(meta.get("valores") or {})}
    dados = json.load(open(insights_path))
    if isinstance(dados, dict):
        dados = dados.get("data", [])
    por_id = {}
    for r in dados:
        mid = str(r.get("media_id") or "")
        if mid:
            por_id[mid] = r
    hist, saldo = [], 0
    for p in sorted(h.get("partes", []), key=lambda x: x["n"]):
        mid = str(p.get("media_id") or "")
        if p.get("status") != "publicada" or not mid:
            continue
        r = por_id.get(mid)
        if not r:
            hist.append({"parte": p["n"], "media_id": mid, "ganho": 0, "obs": "sem dado no Windsor ainda"})
            continue
        cur = int(r.get("media_total_like_count") or 0)
        com = int(r.get("media_total_comments_count") or 0)
        sha = int(r.get("media_shares") or 0)
        ganho = cur * val["curtida"] + com * val["comentario"] + sha * val["compartilhamento"]
        saldo += ganho
        hist.append({"parte": p["n"], "media_id": mid, "curtidas": cur, "comentarios": com,
                     "compartilhamentos": sha, "ganho": ganho, "saldo": saldo})
    meta["historico"] = hist
    meta["saldo"] = saldo
    meta["batida"] = saldo >= meta["valor"]
    json.dump(h, open(path, "w"), ensure_ascii=False, indent=1)
    falta = max(0, meta["valor"] - saldo)
    ultimo = hist[-1]["ganho"] if hist else 0
    sug = {
        "banner": {"remetente": f"META · {meta.get('objetivo', '').upper()}"[:40],
                   "titulo": f"{reais(saldo)} DE {reais(meta['valor'])}",
                   "instrucao": ("META BATIDA!" if meta["batida"] else f"Faltam {reais(falta)}. Comenta e compartilha!"),
                   "cor": [20, 140, 60]},
        "etiqueta_regras": f"CURTIU {reais(val['curtida'])} · COMENTOU {reais(val['comentario'])} · COMPARTILHOU {reais(val['compartilhamento'])}",
        "fala_retomada": (f"Vocês me deram {reais(ultimo)} ontem. Agora eu tenho {reais(saldo)}." if hist else
                          f"Eu tenho R$ 0. Cada curtida vale {reais(val['curtida'])}, cada comentário {reais(val['comentario'])}, "
                          f"cada compartilhamento {reais(val['compartilhamento'])}."),
    }
    print(json.dumps({"saldo": saldo, "meta": meta["valor"], "falta": falta, "batida": meta["batida"],
                      "historico": hist, "sugestao_roteiro": sug}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    if len(sys.argv) < 4 or sys.argv[2] != "calcular":
        sys.exit(__doc__)
    calcular(sys.argv[1], sys.argv[3])
