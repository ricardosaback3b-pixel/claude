> EQUIPE (dono, 22/12/2026, 18h35: "atualize todas as tarefas para o diretor distribuir", "nota abaixo de 7 manda de volta"; vale POR CIMA do texto de QUALQUER tarefa agendada em QUEM faz, QUEM avalia e O QUE ler): PARE AQUI. Leia `EQUIPE.md`, ache a sua tarefa na tabela e siga. Não leia este arquivo inteiro, mesmo que a tarefa mande: as regras da sua área saem com `python3 tools/regras.py <agente> <formato>`, que indica um arquivo para ler até o fim. O que entregar, horários, travas, contas e publicação continuam os da tarefa.

> SKILLS (dono, 13/12/2026): antes de começar, leia `skills/MAPA-SKILLS.md` e use as skills da seção da sua tarefa e do tipo de vídeo. Ele manda por cima de listas de skills mais antigas.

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
npx remotion render src/index.ts Relogio out/video.mp4 --codec h264 --crf 18 --concurrency=1 --browser-executable=/usr/bin/google-chrome --gl=swangle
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

## Modelo de produção de uma história completa (feito em 30/11 para "voltar-no-tempo")
- ep_rosto/falas.py (falas, quem fala, pausas) → ep_rosto/voz.py (Piper + efeitos de voz + gancho do ElevenLabs em 3d/audio/) → ep_rosto/tempos.py (tempos por palavra com faster-whisper + boca) → src/eps/rosto_timing.json e rosto_amp.json.
- src/eps/Rosto.tsx: cenários (cidade de dia/noite, cozinha, quarto, padaria, relojoaria, escola, close do relógio de pulso), elenco, planos (shotAt), legenda em grupos de 1–3 palavras com palavra-chave amarela, rebobinar, galeria do Tico, cartão final. Para uma história nova, copie para src/eps/<Nome>.tsx e troque só elenco, planos e telas.
- Música (desde 07/12/2026): piano do dono em assets/musica/piano_fundo.wav via tools/musica_fundo.py (ver ESTILO.md). Os ep_*/som.py antigos usavam caixinha de música sintetizada; não copiar esse bloco.
- ep_rosto/som.py (antigo): caixinha de música + pad e efeitos. Mix: voz -16 LUFS, música -26 dB (~-42 LUFS), efeitos +4 dB; loudnorm -14 no mux.
- Conferir planos rápido: node stills.mjs <Composição> out/x_ <frames separados por vírgula> 0.25 (um bundle só) e montar folha com ffmpeg tile.
- Cuidados do Piper: "Robô" no começo de frase sai "ou bom" → use "Um robô...". Não deixe a câmera dentro das casas (fileira de casas da frente em z=21, de trás em z=-9).

## Render 3D sem quadros piscando (testado em 1/12/2026)
Renderize SEMPRE com --concurrency=1 (nunca 2): com 2 o Chrome capturou ~8% dos quadros "em faixas" (13 em 240); com 1 foram 0 em 240 e ainda ficou mais rápido (~0,3 s por quadro, ~16 min para 100 s).
  npx remotion render src/index.ts <Comp> out/<x>.mp4 --codec h264 --crf 18 --concurrency=1 --browser-executable=/usr/bin/google-chrome --gl=swangle

## OBRIGATÓRIO depois de todo render 3D: limpar quadros que piscam (1/12/2026)
O render em CPU (swangle) às vezes captura quadros "em faixas" (o topo da imagem repetido 5 vezes, sem legenda) — na tela parece que algo pisca com as cores. Depois do render e do mux, rode SEMPRE:
  python3 3d/limpar_quadros.py <video_com_audio>.mp4 <video_final>.mp4
Ele detecta esses quadros e troca cada um pelo quadro bom vizinho (invisível a 30 fps), mantendo o áudio. O QC confere de novo (nenhum quadro em faixas, nenhuma piscada de 1 quadro) antes de aprovar.

Efeitos de propósito que piscam (luz em código, flash da virada): passe as janelas para o limpador não apagá-las (10/12/2026, poco-da-luz):
  python3 3d/limpar_quadros.py <entrada> <saida> --proteger 32.6-34.1,69.0-70.5
Quadros em faixas continuam sendo consertados em qualquer lugar.
