import json,subprocess,numpy as np,soundfile as sf
import voz
F=[("Esse pássaro não existe.",.35),("Essa praia também não.",.45),("Tudo o que você está vendo é um jogo.",.2),("Feito aqui no Brasil.",.55),
("Repara na luz.",.3),("O sol vai descendo, as janelas vão acendendo, e a cidade inteira muda de cor.",.6),
("E você não está aqui a passeio.",.2),("Você é um videomêiquer.",.4),("Começa só com um celular na mão.",.2),("E cada prédio desses pode ser o seu próximo trabalho.",.6),
("O nome é Têique Uan: Vida de Videomêiquer.",.55),("Ainda não dá pra jogar.",.35),("Mas quem chegou agora, chegou no começo.",1.6)]
v=voz.mix(voz.OPC['a']); out=[np.zeros(int(24000*.15),np.float32)]; t=.15; ini=[]
for f,p in F:
    a,sr=voz.k.create(f,voice=v,speed=.93,lang='pt-br'); e=np.where(np.abs(a)>.01)[0]; a=a[max(0,e[0]-600):e[-1]+2400]
    ini.append([round(t,3),round(t+len(a)/sr,3),f]); out+=[a,np.zeros(int(sr*p),np.float32)]; t+=len(a)/sr+int(sr*p)/sr
sf.write('cru.wav',np.concatenate(out),24000)
subprocess.run(['ffmpeg','-y','-v','error','-i','cru.wav','-af','aresample=48000,rubberband=pitch=1.07:formant=preserved,highpass=f=90,equalizer=f=240:t=q:w=1:g=1.5,equalizer=f=9000:t=q:w=1:g=2,deesser=i=0.35,acompressor=threshold=0.1:ratio=2.5:attack=8:release=140:makeup=1.8,aecho=0.9:0.4:38|61:0.10|0.06','-ac','1','voz.wav'],check=True)
json.dump(ini,open('tempos.json','w'),ensure_ascii=False); print(t); [print(*i) for i in ini]
