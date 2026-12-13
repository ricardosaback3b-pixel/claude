import sys, json, numpy as np, wave
sys.path.insert(0,'/home/claude/claude'); import tts
SR=tts.SR
F=["Essa muralha foi colada com comida.",
"São vinte e um mil, cento e noventa e seis quilômetros, somando todos os trechos.",
"Primeiro, terra socada. Camada por camada, batida até endurecer.",
"Mas terra pura, com chuva, esfarela.",
"Então vieram tijolo e pedra. Na dinastia Ming, de mil trezentos e sessenta e oito a mil seiscentos e quarenta e quatro.",
"Mas o que gruda um tijolo no outro?",
"Argamassa de cal... com sopa de arroz grudento.",
"O arroz tem amilopectina. Ela deixa a cal mais compacta, dura e resistente à água.",
"Essa receita tem uns mil e quinhentos anos.",
"Por cima, torres de vigia, pra avisar de longe.",
"Por isso tem trecho em pé até hoje.",
"O segredo da muralha?","Arroz.","Segue o perfil: todo domingo, uma construção nova."]
GAP=[.25,.3,.3,.35,.3,.3,.3,.3,.35,.3,.4,.35,.55,.1]
out=[np.zeros(int(.05*SR),np.float32)]; t=.05; tl=[]
for f,g in zip(F,GAP):
    a=tts.synth({"voz":"kokoro:pm_santa","speed":1.06},f)
    tl.append({"txt":f,"t0":round(t,3),"t1":round(t+len(a)/SR,3)})
    out+= [a, np.zeros(int(g*SR),np.float32)]; t+=len(a)/SR+g
a=np.concatenate(out)
with wave.open("vo.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes())
json.dump(tl,open("vo.json","w"),ensure_ascii=False,indent=1)
print(t); [print(x) for x in tl]
