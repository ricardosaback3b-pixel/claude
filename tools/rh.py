"""RH da equipe: mede quem está na vaga, demite quem não dá resultado e põe outro estilo na mesma vaga.

Uso: python3 tools/rh.py                                          mostra o quadro
     python3 tools/rh.py estilo <vaga>                            estilo de quem está na vaga
     python3 tools/rh.py video <AAAA-MM-DD> <slug> <views> <pulo%> <assistido%>   Téo 3D com 72 h (data do post)
     python3 tools/rh.py contratar <vaga> <nome> "<estilo>"       põe candidato na fila
     python3 tools/rh.py --teste
Os dados ficam em rh.json. A regra está em EQUIPE.md, seção 6b."""
import datetime as dt, json, os, sys
from statistics import median
ARQ = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'rh.json')
PROVA, PISO, METADE = 4, 0.9, 0.5  # vídeos por avaliação; fração da meta para ficar; queda que demite antes
MEDIDA = {'estrategista': 'views', 'roteirista': 'pulo', 'produtor-3d': 'assistido'}

def meta(d, vaga, m):
    # vídeo de quem foi demitido não conta, senão resultado ruim baixaria a meta
    fora = [(x['desde'], x['ate']) for x in d['vagas'][vaga]['demitidos']]
    desde = d['vagas'][vaga]['atual']['desde']
    return median(v[m] for v in d['videos'] if v[m] is not None and v['data'] < desde and not any(a <= v['data'] <= b for a, b in fora))

def meus(d, vaga):
    return sorted((v for v in d['videos'] if v['data'] >= d['vagas'][vaga]['atual']['desde']), key=lambda v: v['data'])

def fracao(d, vaga, vs):
    m = MEDIDA[vaga]; x, alvo = median(v[m] for v in vs), meta(d, vaga, m)
    return alvo / max(x, 0.1) if m == 'pulo' else x / alvo  # pulo: menor é melhor

def decidir(d, hoje):
    """Demite no máximo um por vez: com duas trocas juntas não dá para saber qual funcionou."""
    novos = [g for g, x in d['vagas'].items() if x['demitidos'] and len(meus(d, g)) < PROVA]
    ruins = []
    for g in novos or d['vagas']:
        vs = meus(d, g)
        if len(vs) >= 2 and all(v['views'] < METADE * meta(d, g, 'views') for v in vs[-2:]):
            ruins.append((fracao(d, g, vs[-2:]), g, 'dois vídeos seguidos com menos da metade das views da meta'))
        elif vs and len(vs) % PROVA == 0 and fracao(d, g, vs[-PROVA:]) < PISO:
            ruins.append((fracao(d, g, vs[-PROVA:]), g, f'{MEDIDA[g]} abaixo da meta em {PROVA} vídeos'))
    if not ruins: return 'RH: ninguém sai.'
    fr, g, motivo = min(ruins); x = d['vagas'][g]; sai = x['atual']
    if not x['fila']:
        return f'RH: {sai["nome"]} ({g}) deveria sair ({motivo}), mas a fila está vazia. Crie um estilo novo com "contratar": a troca acontece na hora.'
    entra = x['fila'].pop(0)
    x['demitidos'].append({**sai, 'ate': hoje, 'motivo': motivo, 'resultado': f'{fr:.0%} da meta'})
    x['atual'] = {**entra, 'desde': (dt.date.fromisoformat(hoje) + dt.timedelta(1)).isoformat()}
    return f'RH: {sai["nome"]} saiu da vaga {g} ({motivo}; {fr:.0%} da meta). Entra {entra["nome"]}: {entra["estilo"]}'

def video(d, data, slug, views, pulo, assistido, hoje):
    dia = dt.date.fromisoformat(data); views, pulo, assistido = int(views), float(pulo), float(assistido)
    if (dt.date.fromisoformat(hoje) - dia).days < 3: raise ValueError('ainda não tem 72 h')
    if any(v['slug'] == slug for v in d['videos']): raise ValueError('vídeo já registrado')
    if views < 0 or not 0 <= pulo <= 100 or not 0 < assistido <= 100: raise ValueError('número fora do possível')
    d['videos'].append({'data': data, 'slug': slug, 'views': views, 'pulo': pulo, 'assistido': assistido})
    return decidir(d, hoje)

def contratar(d, vaga, nome, estilo, hoje):
    x = d['vagas'][vaga]
    if not nome.strip() or not estilo.strip(): raise ValueError('faltou nome ou estilo')
    if any(nome == y['nome'] for y in [x['atual'], *x['fila'], *x['demitidos']]): raise ValueError('esse nome já passou pela vaga')
    vazia = not x['fila']; x['fila'].append({'nome': nome, 'estilo': estilo})
    return f'RH: {nome} na fila de {vaga}. ' + (decidir(d, hoje) if vazia else '')

def estilo(d, vaga):
    a = d['vagas'][vaga]['atual']
    return (f'# QUEM ESTÁ NA VAGA: {a["nome"]}, desde {a["desde"]}\nEstilo (só no Téo 3D): {a["estilo"]}\n'
            'O caderno e as regras são da vaga e continuam valendo. Regra do dono vence o estilo.\n')

def quadro(d):
    o = []
    for g, x in d['vagas'].items():
        vs = meus(d, g); m = MEDIDA[g]; a = x['atual']
        o.append(f'{g}: {a["nome"]} · {len(vs)} vídeo(s) · {m} ' + (f'{median(v[m] for v in vs):g}' if vs else '-') + f' (meta {meta(d, g, m):g}) · fila: '
                 + (', '.join(y['nome'] for y in x['fila']) or 'VAZIA') + ' · saíram: ' + (', '.join(y['nome'] for y in x['demitidos']) or 'ninguém'))
    return '\n'.join(o)

def teste():
    def novo():
        return {'videos': [{'data': f'2026-01-0{i}', 'slug': f's{i}', 'views': 1000, 'pulo': 20, 'assistido': 70} for i in (1, 2, 3)],
                'vagas': {g: {'atual': {'nome': 'A', 'estilo': 'a', 'desde': '2026-02-01'}, 'fila': [{'nome': 'B', 'estilo': 'b'}], 'demitidos': []} for g in MEDIDA}}
    def roda(d, dia, *n): return video(d, f'2026-02-{dia:02}', f'v{dia}', *n, f'2026-02-{dia + 3:02}')
    d = novo(); r = [roda(d, i, 1000, 20, 70) for i in range(1, 5)]; assert all('ninguém' in x for x in r)
    d = novo(); r = [roda(d, i, 1000, 30, 70) for i in range(1, 5)]  # só o pulo piorou: sai o roteirista, no 4º vídeo
    assert 'ninguém' in r[2] and 'vaga roteirista' in r[3] and d['vagas']['produtor-3d']['atual']['nome'] == 'A'
    assert d['vagas']['roteirista']['atual']['desde'] == '2026-02-08' and meta(d, 'roteirista', 'pulo') == 20
    r = [roda(d, i, 1000, 20, 30) for i in range(8, 11)]; assert all('ninguém' in x for x in r)  # novato em teste: os outros esperam
    d = novo(); roda(d, 1, 400, 20, 70); assert 'estrategista' in roda(d, 2, 400, 20, 70)  # trava de queda
    d = novo(); d['vagas']['roteirista']['fila'] = []; r = [roda(d, i, 1000, 30, 70) for i in range(1, 5)]
    assert 'vazia' in r[3] and 'saiu' in contratar(d, 'roteirista', 'C', 'c', '2026-02-07')
    for ruim in (('2026-02-20', 'x', 1, 1, 1, '2026-02-21'), ('2026-02-01', 'v1', 1, 1, 1, '2026-02-20'), ('2026-02-05', 'y', 1, 101, 1, '2026-02-20')):
        try: video(d, *ruim); assert 0, ruim
        except ValueError: pass
    print('rh: ok')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['--teste']: teste(); sys.exit()
    d = json.load(open(ARQ, encoding='utf-8'))
    hoje = dt.datetime.now(dt.timezone(dt.timedelta(hours=-3))).date().isoformat()
    try:
        if not a: print(quadro(d)); sys.exit()
        if a[0] == 'estilo' and len(a) == 2: print(estilo(d, a[1])); sys.exit()
        if a[0] == 'video' and len(a) == 6: r = video(d, *a[1:], hoje)
        elif a[0] == 'contratar' and len(a) == 4: r = contratar(d, *a[1:], hoje)
        else: sys.exit(__doc__)
    except (ValueError, KeyError) as e: sys.exit(f'RH: não gravei: {e}')
    with open(ARQ + '.tmp', 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(ARQ + '.tmp', ARQ); print(r)
