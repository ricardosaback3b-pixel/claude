# Vídeos do Instagram do Take One (kit do vídeo 1)
Cenas filmadas dentro do próprio jogo, sem ElevenLabs. Trabalhe numa cópia, nunca em take-one/.

1. `W=/home/claude/video; mkdir -p $W/site $W/voz $W/final $W/cam`; copie `take-one/.` para `$W/site`; `npm pack three@0.187.0`, extraia em `$W/site/three` e troque em `$W/site/index.html` o endereço `https://cdn.jsdelivr.net/npm/three@0.187.0/` por `./three/`.
2. Copie `filme.js`, `capa.html`, `arq.woff2` para `$W/site`; `gaivota-perto.js` por cima de `$W/site/gaivota.js`; `voz.py` e `narracao.py` para `$W/voz`; o resto para `$W`. Sirva `$W/site` na porta 8123.
3. `pip install --break-system-packages kokoro-onnx soundfile faster-whisper scipy`. Voz do jogo: mistura "a" de voz.py (pf_dora .6 + af_heart .4), speed .93, tom 1.07. "Take One" se escreve "Têique Uan" e "videomaker" se escreve "videomêiquer" só no texto falado. Confira com faster-whisper (passe o áudio como array, não como arquivo).
4. `narracao.py` cria voz.wav e tempos.json. Monte legendas.json ([início, fim, texto]) e ajuste os tempos em cenas.py, capa.html e som.py.
5. `prova3.py`: fotos pequenas de cada cena ANTES do render. `render.py`: 900x1600, 24 qps, 2 a 5 s por quadro (30 s de vídeo = ~45 min): rode em segundo plano e não rode mais nada pesado junto. Uma cena por arquivo em final/.
6. `capa.py` gera as legendas em cam/. Una com ffmpeg (concat + scale 1080:1920 lanczos + overlay + trilha com loudnorm -14), H.264 14 Mbit/s, faststart, menos de 90 MB.

Cuidados: `window.setInterval=()=>0` antes de abrir a página (senão o relógio troca a hora do dia no meio); `cam.near` >= .5 (menor cria uma faixa de areia no mar); não filmar pessoas de muito perto.
