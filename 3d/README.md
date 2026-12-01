# Motor 3D do @mundoemhistorias (Remotion + three.js)

Vídeos verticais 1080x1920 com personagens de blocos, legenda palavra por palavra, telas de "robô" e som sintetizado. Primeiro teste: "Quem parou o relógio da praça?" Parte 1 (ROTEIRO.md).

## Protagonista do canal: TÉO (travado)
Ficha: teo_mascote.png. Nunca muda de físico nem de voz.
- Pele marrom (#b9774f), topete preto em bloco, moletom amarelo (#f2b632) com o globo-livro do canal no peito, calça azul (#2f4f8f), tênis preto, relógio de pulso azul.
- Bordão: "Nessa cidade... nada é normal."
- Voz: Piper pt_BR-faber-medium, --length-scale 0.88 (a voz do vídeo teste, aprovada pelo dono em 30/11).
- Outros personagens 3D já desenhados em src/Scene.tsx: Seu Bento (relojoeiro), Guarda, robô Tico (voz = mesma voz com efeito robótico, ver mkvoice/ffmpeg em ROTEIRO), pombos.
- Variações de voz para outros personagens: mesma voz com tom mais agudo (Bia) ou mais grave (Bento, prefeito) via ffmpeg asetrate.

## Formato e estilo (regra do dono, 30/11 22h)
Cada vídeo 3D é uma HISTÓRIA COMPLETA (90–150 s) com FINAL FELIZ, no estilo de 3d/ESTILO.md. Roteiros em 3d/historias/<slug>.md. Não há mais séries em partes no 3D.

## Tom das séries (regra do dono, 30/11)
Cada série é marcada como LEVE ou SÉRIA na bíblia.
- LEVE: usa gírias e memes virais do momento, no máximo 1 ou 2 por episódio, sempre na fala de um personagem (ex.: "xilindró", "blz tung tung"), nunca como o tema.
- SÉRIA: sem gírias virais nem memes nas falas, legendas e telas; humor só em reações leves.
- "Voltar no tempo apaga um rosto" = SÉRIA. "Cada mentira apaga uma luz" = LEVE. Teste do relógio = LEVE.

## Séries escritas para o 3D (docs do dono)
- "Nessa cidade, voltar no tempo apaga um rosto" (6 partes, escolhida pelo dono): https://claude.ai/artifact/Bq9cHGmn3BMfisbCGoKaC2
- "Nessa cidade, cada mentira apaga uma luz" (alternativa): https://claude.ai/artifact/S1od9b1PLnBXbob4yMoR5f

## Como rodar
```
cd 3d && npm install
pip install --break-system-packages piper-tts faster-whisper scipy numpy
curl -sSL -o voz/pt_BR-faber-medium.onnx https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx
# 1 linha por fala em falas.txt -> voz/lNN.wav (python3 -m piper ... --length-scale 0.88), depois:
python3 mkvoice.py            # junta as falas, gera voz/voice.wav e voz/lines.json
cp voz/voice.wav public/      # e gere src/timing.json + src/amp.json (ver Histórico abaixo)
npx remotion still src/index.ts Relogio out/s.png --frame=30 --browser-executable=/usr/bin/google-chrome --gl=swangle --scale=0.5
npx remotion render src/index.ts Relogio out/video.mp4 --codec h264 --crf 18 --concurrency=2 --browser-executable=/usr/bin/google-chrome --gl=swangle
python3 som.py                # trilha + efeitos + voz -> out/mix.wav
ffmpeg -i out/video.mp4 -i out/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -af loudnorm=I=-14:TP=-1.5 -shortest out/final.mp4
```
Render: ~11 min para 54 s em 2 núcleos (swangle). Revisar por folha de quadros: `ffmpeg -i out/final.mp4 -vf "fps=1/2,scale=160:-1,tile=14x2" -frames:v 1 folha.jpg`.

## Arquivos
- src/Scene.tsx: personagens (Char), cenários (praça com torre do relógio, cadeia, sala da torre, escada), câmera.
- src/Video.tsx: linha do tempo das cenas (shotAt), telas do robô, legenda, card de comentário, faixa "PARTE N".
- src/tex.ts: rostos desenhados (expressões), relógio, texturas, logo do canal.
- src/Mascote.tsx: ficha do Téo (composition "Mascote").
- edge-tts NÃO funciona neste ambiente (websocket); use Piper.
