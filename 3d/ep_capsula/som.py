# Som da cápsula: piano do canal + efeitos + voz -> out/capsula_mix.wav
import re, os
D = os.path.dirname(os.path.abspath(__file__))
src = open(f'{D}/../ep_ese_meia/som.py').read().replace('ese_meia', 'capsula').replace('__file__', "D+'/x'")
a = src.index('# 0: tique-taque'); b = src.index('# voz')
pre, pos = src[:a], src[b:]
exec(pre)
def ronco(d=0.55):
    n=int(d*SR); t=np.arange(n)/SR
    return lp(np.sign(np.sin(2*np.pi*(62+10*np.sin(2*np.pi*3*t))*t))*0.5+rng.standard_normal(n)*0.3, 600)*np.sin(np.pi*t/d)*1.3
def latido():
    n=int(0.16*SR); t=np.arange(n)/SR; f=520-900*t
    return lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.6+rng.standard_normal(n)*0.25,1800)*env(n,0.006,0.06)*1.4
def sobe(d):
    n=int(d*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(260*t+260*t*t/d))*0.16*np.minimum(1,t/0.1)*np.minimum(1,(d-t)/0.1)
def sino():
    n=int(1.6*SR); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*t)*g for f,g in((523,.5),(1046,.3),(1318,.25),(2093,.12)))*env(n,0.002,0.55)
def fogo():
    n=int(0.8*SR); return lp(rng.standard_normal(n),900)*env(n,0.002,0.15)*0.9+hp(rng.standard_normal(n),3500)*env(n,0.12,0.25)*0.2
P=lambda x,at,g=1.0: put(sfx,x,at,g)
P(whoosh(0.35),0.0,0.9); P(boom(0.9,130),0.3,1.5); P(toc(),0.55,0.7)
P(pop(),L[1],1.0); P(plim(),L[1]+0.35,0.5)
P(jet(2.4),L[2]+0.3,0.9)
d=W(4,9)-L[3]; P(sobe(d),L[3],0.9)
for k in range(12): P(tic(),L[3]+d*k/12,0.9)
P(plim(),W(4,9),1.1)
P(whoosh(0.4),L[5]-0.05,0.8); P(shimmer(1.4),L[5]+0.18,1.0); P(horn(0.6),L[5]+0.25,0.5)
P(whoosh(0.4),L[6]-0.1,0.6); P(pop(),L[6]+0.1,1.0)
for k in (4,6,8): P(whoosh(0.6),W(7,k)-0.1,0.6); P(pop(),W(7,k)+0.5,0.9)
P(whoosh(0.3),L[8],0.7); P(boom(0.4,160),L[8]+0.35,0.6)
P(pop(),L[9],0.8); P(ronco(0.4),L[9]+0.75,0.8); P(ronco(0.35),L[9]+1.2,0.8)
P(whoosh(0.3),L[10],0.7); P(carimbo(),L[10]+0.28,0.8); P(shimmer(0.9),L[10]+0.4,0.6)
P(boom(0.5,170),L[11],0.9)
P(latido(),L[12]+0.05,0.8); P(whoosh(0.5),L[12]+0.95,0.9); P(toc(),L[12]+1.45,1.0)
P(sino(),L[13],0.9); 
for k in (0.1,0.5,0.9,1.4,1.9,2.5): P(fogo(),L[13]+k,0.7)
P(jet(2.4),W(13,2),0.6)
P(whoosh(0.45),L[14],1.0); P(boom(0.9,120),L[14]+0.42,1.4); P(shimmer(1.5),W(14,11),1.0); P(horn(0.7),W(14,11)+0.1,0.5)
P(tic(),L[16]-0.3,0.8)
P(jet(1.7),L[16],0.3)
P(latido(),L[17]+0.1,0.7); P(latido(),L[17]+0.9,0.5); P(jet(3.6),L[17]-0.1,1.3); P(rolo(2.6),L[17],0.5)
for k in range(4): P(tic(),TOT+0.3+k*0.5,0.9)
# silêncio cômico no "probleminha": a música some e volta
pos = pos.replace("os.makedirs(", "tt=np.arange(N)/SR; g=np.interp(tt,[0,L[15]-0.15,L[15],L[16]+1.2,L[17]],[1,1,0,0,1]); mus=mus*g\nos.makedirs(",1)
exec(pos)
