"""Tempo NOVO (voz do Téo) -> tempo ANTIGO da cena (animação dos blocos já pronta)."""
import json
VO = json.load(open('/home/claude/teo/vo_teo.json'))
FPS = 30
END = round(VO[-1]['t1'] + 1.6, 2)
OLD_START = {2: 7.0, 3: 11.1, 4: 13.45, 5: 20.5, 6: 22.55, 7: 25.45, 8: 30.65, 9: 33.55, 10: 36.55, 11: 39.0, 12: 40.75, 13: 41.8}
KN = [(0.0, 1.0), (VO[3]['t0'] - .05, 1.0), (VO[3]['t0'], 1.45), (VO[4]['t0'] - .25, 2.7)]
for v in VO[4:]:
    KN.append((v['t0'] - .25 if v['old'] != 2 else v['t0'] - .25 + .001, OLD_START[v['old']]))
KN.append((END, 44.8))
KN = sorted(KN)
def old(T):
    for (a, x), (b, y) in zip(KN, KN[1:]):
        if a <= T <= b:
            if x == 1.0 and y == 1.0: return 1.0
            return x + (y - x) * (T - a) / (b - a) if b > a else y
    return KN[-1][1] if T > KN[-1][0] else KN[0][1]
def new_of_old(t):   # inverso (para efeitos sonoros antigos)
    for (a, x), (b, y) in zip(KN, KN[1:]):
        if x < y and x <= t <= y: return a + (b - a) * (t - x) / (y - x)
    return None
NF = int(round(END * FPS))
if __name__ == '__main__':
    json.dump([[round(old(f / FPS), 4), round(f / FPS, 4)] for f in range(NF)], open('/home/claude/teo/web/times.json', 'w'))
    print(END, NF); [print(k) for k in KN]
