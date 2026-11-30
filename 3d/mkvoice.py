import wave,numpy as np,json,glob
fs=sorted(glob.glob('/home/claude/claude/3d/voz/l*.wav'))
gap={15:0.7,16:0.5,14:0.2,10:0.25,18:0.35}
out=[np.zeros(int(22050*0.25),np.int16)];starts=[];t=0.25
for i,f in enumerate(fs,1):
    w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),np.int16)
    starts.append(round(t,3));out.append(a);t+=len(a)/22050
    g=gap.get(i,0.12);out.append(np.zeros(int(22050*g),np.int16));t+=g
out.append(np.zeros(int(22050*0.8),np.int16));t+=0.8
w=wave.open('/home/claude/claude/3d/voz/voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(22050);w.writeframes(np.concatenate(out).tobytes())
json.dump({"starts":starts,"total":round(t,3)},open('/home/claude/claude/3d/voz/lines.json','w'));print(starts,t)
