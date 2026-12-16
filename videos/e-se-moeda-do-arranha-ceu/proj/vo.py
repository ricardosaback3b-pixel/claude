import json, sys, wave, numpy as np
sys.path.insert(0, '/home/claude/claude')
import tts
f = json.load(open('fabrica/2026-12-16/1752.json'))
lines = [p['fala'] for p in f['pre_roteiro']['planos']]
SR = tts.SR
spec = {"voz": "kokoro:mix:pm_alex*0.6+pm_santa*0.4", "speed": 1.12}
out = []; t = 0.0; segs = []
gap = np.zeros(int(0.14*SR), np.float32)
for i, l in enumerate(lines):
    a = tts.synth(spec, l)
    segs.append([round(t,3), round(t+len(a)/SR,3), l])
    out += [a, gap]; t += len(a)/SR + len(gap)/SR
a = np.concatenate(out)
P = 'videos/e-se-moeda-do-arranha-ceu/proj/audio/'
with wave.open(P+'vo.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes())
json.dump(segs, open(P+'segs.json','w'), ensure_ascii=False, indent=1)
print(len(a)/SR); [print(s) for s in segs]
