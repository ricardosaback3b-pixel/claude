# encaixa cada frase num tempo fixo do vídeo; se passar do espaço, acelera só ela
import sys,json,numpy as np
from suave import *
F=[(.15,2.0,"Esse pássaro não existe.",["Esse pássaro","não existe."]),(2.15,3.95,"Essa praia também não.",["Essa praia","também não."]),(4.2,6.5,"Tudo o que você está vendo é um jogo.",["Tudo o que você","está vendo","é um jogo."]),(6.7,8.45,"Feito aqui no Brasil.",["Feito aqui","no Brasil."]),
(8.75,10.1,"Repara na luz.",["Repara na luz."]),(10.25,15.6,"O sol vai descendo, as janelas vão acendendo, e a cidade inteira muda de cor.",["O sol vai descendo,","as janelas","vão acendendo,","e a cidade inteira","muda de cor."]),
(15.95,17.95,"E você não está aqui a passeio.",["E você não está","aqui a passeio."]),(18.1,19.75,"Você é um videomêiker.",["Você é um","videomaker."]),(19.95,22.1,"Começa só com um celular na mão.",["Começa só com","um celular na mão."]),(22.25,25.95,"E cada prédio desses pode ser o seu próximo trabalho.",["E cada prédio desses","pode ser o seu","próximo trabalho."]),
(26.3,29.4,"O nome é Teique Uan: Vida de Videomêiker.",[]),(29.75,32.5,"Um desenvolvedor só está criando tudo isso.",["Um desenvolvedor só","está criando","tudo isso."]),(32.65,34.4,"Ainda está em fase alfa.",["Ainda está","em fase alfa."]),(34.55,35.9,"E lança em breve.",["E lança em breve."]),(36.1,38.7,"Quem chegou agora, chegou no começo.",["Quem chegou agora,","chegou no começo."])]
v=mistura(VOZES[sys.argv[1]]); SR=t.sample_rate; tr=np.zeros(int(39*SR),np.float32); L=[]
for a,b,x,leg in F:
    vel=.93
    for _ in range(4):
        w,_s=fala(x,v,vel); e=np.where(np.abs(w)>.012)[0]; w=w[max(0,e[0]-int(.02*SR)):e[-1]+int(.08*SR)]; d=len(w)/SR
        if d<=b-a: break
        vel*=d/(b-a)*1.02
    i=int(a*SR); w=w[:len(tr)-i]; tr[i:i+len(w)]+=w; print(round(a,2),round(a+d,2),'limite',b,'vel',round(vel,2),x)
    n=sum(map(len,leg)) or 1; q=a
    for k,l in enumerate(leg): z=d*len(l)/n; L.append([round(q-.03,3),round(q+z+(.25 if k==len(leg)-1 else -.03),3),l]); q+=z
acaba(tr,SR,'voz.wav'); json.dump(L,open('../legendas.json','w'),ensure_ascii=False)
