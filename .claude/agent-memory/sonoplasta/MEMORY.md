# Caderno do agente sonoplasta

Só este agente usa. Regras de uso: seção "Seu caderno" do manual dele.

## O que o dono já decidiu (nunca apagar; regra nova dele entra aqui)
- Cada personagem tem a sua voz, e ela nunca muda. (23/11)
- Voz grátis do Téo aprovada. ElevenLabs só no gancho. (30/11)
- Piano do canal em todos os vídeos. (7/12)
- Abertura da música em volume médio, depois baixinha. (8/12)
- Téo Explica com a música própria dele. (11/12)
- História de herói sem piano: música tensa de edit, ritmo "bem massa". (22/12)

## Lições
- 08/12/2026 · A abertura da música do HUSS! ficou forte demais para o dono. → Abertura em volume médio.
- 13/12/2026 · Piper fala mal "torres" e "Arroz!" sozinho. → Trocar a palavra ou pôr numa frase.
- 22/12/2026 · "Espirrou" sai enrolado; no Toque P2, "Galpão", "Cedo" e "Oi, Téo" confundiram o transcritor. → Testar esses antes e avisar o dono do segundo exato.
- 24/12/2026 · Toque P3: HuggingFace deu 429 no faster-whisper; "nunca prendeu" virava "aprendeu" e "Ele dava" virava "e lhe dava"; ElevenLabs do gancho funcionou (63 créditos). → Baixar config/model.bin/tokenizer/vocabulary por curl e usar FW_MODEL=pasta; trocar "nunca" por "não" antes de verbo com "p"; final com volume+alimiter a 192 kHz (loudnorm sozinho deu -15,1 e pico -1,2).
- 25/12/2026 · Cubo das salas: Piper engoliu a 2ª metade de "segunda-feira" e "quebra-cabeça"; "Só a Nina" virou "Sony na", "tapou os" virou "está pôs", "Portinha errada" virou "aterrada"; ElevenLabs gancho 71 créditos. → No falas.py, PIPER troca "-" por espaço; testar frases suspeitas com um script de 2 tomadas + whisper antes de gravar tudo; trocar por "Menos a Nina: ela canta", "tampou", "Portinha trocada".
- 27/12/2026 · Cidade sem cor: ElevenLabs recusou ("fila grátis ocupada", nada cobrado) → gancho na voz do Téo; HF deu 429 no 1º curl e passou no 2º. Piper diz "roxa" com o aberto ("rocha") → escrever "rôxa" no PIPER; "abrir junto" sai "abri junto" → "abrir, junto"; "Chamei" no começo vira "Te amei" → "Eu chamei"; "Téo," na voz aguda dura 0,2 s e o whisper nunca pega (14 tomadas) → avisar o segundo ao dono.
- 28/12/2026 · Espirro que troca: ElevenLabs recusou de novo ("fila grátis ocupada", nada cobrado) → Téo. Piper erra R depois de consoante: "gripada", "pirueta", "Erro" sozinho, "Tentei" no começo, "a cada" ("cara"); "espirro" acerta ~1 em 3; "vó Zezé" vira "voz é" → "a vó, Zezé,"; "vi a Lili" na voz zeze vira "havia lhe" → "vi a minha Lili". → Usar ep_espirro/melhor.py (8 tomadas, guarda a que o whisper ouve igual) e trocar "de gripe", "giro", "Errado", "Eu tentei", "toda vez que". Lili e Caio têm o MESMO ajuste em estado3d.json.
- 29/12/2026 · Vila da cerca: ElevenLabs recusou pela 3ª vez seguida (fila grátis, nada cobrado) → Téo. Piper não fala onomatopeia sozinha ("Plém.", "Plim!") → pôr o próprio som do sino no lugar da palavra (voz.py) e alinhar o tempo como palavra 0. "assobiando" vira "subindo" → escrever "volta, assoviando," no PIPER; "Toma" no começo (voz vicente) vira "Como" → "Tome"; "Ganhou" no começo vira "Tenhou" → "E ganhou"; "A vó riu tanto" vira "Avorriu" → "A vó caiu na risada"; "Pipoca" no começo vira "e pouca" → "Mas pipoca".
