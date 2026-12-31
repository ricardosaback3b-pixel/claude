# Vídeos do Instagram do Take One (kit do vídeo 1)
Cenas filmadas dentro do próprio jogo, sem ElevenLabs. Trabalhe numa cópia, nunca em take-one/.

1. `W=/home/claude/video; mkdir -p $W/site $W/voz $W/final $W/cam`; copie `take-one/.` para `$W/site`; `npm pack three@0.187.0`, extraia em `$W/site/three` e troque em `$W/site/index.html` o endereço `https://cdn.jsdelivr.net/npm/three@0.187.0/` por `./three/`.
2. Em `$W/site/cena.js` troque `k - passoAmb > .03` por `> .001` (luz sem degraus). Copie `filme.js`, `capa.html`, `arq.woff2` para `$W/site`; `gaivota-perto.js` por cima de `$W/site/gaivota.js`; `suave.py` e `narracao.py` para `$W/voz`; o resto para `$W`. Sirva `$W/site` na porta 8123.
3. `pip install --break-system-packages supertonic soundfile faster-whisper scipy`. VOZ OFICIAL (escolhida pelo dono em 30/12/2026): "3-doce" de suave.py (Supertonic, F2 .5 + F1 .5). "Take One" se escreve "Teique Uan" e "videomaker" se escreve "videomêiker" só no texto falado. Confira com faster-whisper (passe o áudio como array, não como arquivo).
4. `python3 narracao.py 3-doce`: cada frase tem um tempo fixo (lista F) e ele já cria voz.wav e legendas.json. Ajuste cenas.py, capa.html e som.py aos mesmos tempos.
5. `prova3.py`: fotos pequenas de cada cena ANTES do render. `render.py`: 900x1600, 30 qps, 2 a 5 s por quadro (30 s de vídeo = ~45 min): rode em segundo plano e não rode mais nada pesado junto. Uma cena por arquivo em lisa/.
6. `capa.py` gera as legendas em cam30/. Una com ffmpeg (concat + scale 1080:1920 lanczos + overlay + trilha com loudnorm -14), H.264 14 Mbit/s, faststart, menos de 90 MB.

Cuidados: `window.setInterval=()=>0` antes de abrir a página (senão o relógio troca a hora do dia no meio); `cam.near` >= .5 (menor cria uma faixa de areia no mar); não filmar pessoas de muito perto.
- filme.js fixa a quantidade de gente em todas as horas (HORAS[h].gente = .85): os guarda-sóis não podem sumir nem mudar de lugar entre as cenas.
- Procure linhas piscando e trancos comparando quadros vizinhos antes de publicar.
- Texto (pedidos do dono): um desenvolvedor só, em fase alfa, lança em breve. Não dizer "ainda não dá pra jogar" e não falar de IA.
- CAPA (modelo aprovado no vídeo 1): fotocapa.py tira a foto dentro do jogo e capa-post.html põe a logo em cima e o gancho embaixo, tudo entre y 240 e 1680 (área da grade do perfil). Salve em videos/take-one/NN-capa.jpg e publique com `cover_url` (link raw) NO LUGAR de `thumb_offset`: não aceita os dois.
