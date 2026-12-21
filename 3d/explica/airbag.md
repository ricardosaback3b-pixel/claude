# TÉO EXPLICA — "Tem uma explosão no seu volante… e ela salva você?" (21/12/2026)
FORMATO MURALHA (E0): ~48 s, fato chocante em 0,0 s, 3 elos, recap de uma frase, "Me segue aí, que sexta tem outra." (segunda → o próximo sai sexta).
Modelo 1 (Char/TEO, cidade colorida). Composição: `src/eps/ExplicaAirbag.tsx` (+ `ExplicaAirbagCapa`). Falas/voz/tempos/som: `3d/ep_airbag/`.
Voz: só o Téo (Piper pt_BR-faber-medium, --length-scale 0.88; "airbag" escrito "érbégui" só para o Piper). Música: assets/musica/explicativo.mp3 (MC808, CC0).

## Fato chocante da abertura
O airbag do volante é cheio por uma reação química muito rápida (uma pequena explosão: um ignitor acende um propelente sólido que vira gás nitrogênio). A bolsa enche em ~30–50 milésimos de segundo, saindo a até ~320 km/h — mais rápido que uma piscada.

## Pesquisa (E18) — termo | o que faz | problema que resolve | número | fonte 1 | fonte 2
| termo | o que faz | problema que resolve | número usado | fonte 1 | fonte 2 |
|---|---|---|---|---|---|
| sensor de batida (acelerômetro) | sente a desaceleração brusca do carro | o corpo continua indo pra frente quando o carro para | dispara com batida equivalente a um muro a ~16–24 km/h (não dito no vídeo) | SlashGear ("front airbags use small electronic accelerometers that can detect when a car suddenly decelerates") | HowStuffWorks (sensor + ignitor; "10 to 15 mph" contra muro) / AAA ("stops much faster than it ever could by brakes alone") |
| gerador de gás (inflador) | ignitor (faísca elétrica) faz o pó (azida de sódio, ou substitutos mais novos) virar gás nitrogênio | precisa encher a bolsa antes da pessoa bater no volante | 130 g de azida → 67 L de N2 (não dito) | Scientific American (azida de sódio → nitrogênio) | Olhar Digital ("gerador de gás", azida de sódio libera nitrogênio) / HowStuffWorks |
| velocidade e tempo | a bolsa sai a até ~320 km/h e enche em ~1/25 a 1/20 s | — | "trezentos quilômetros por hora"; cartão 0,03 s | HowStuffWorks ("up to 200 mph (322 kph)", "one-twenty-fifth of a second") | AAA ("up to 200 mph", "1/20 of a second") / Scientific American (~30 ms) |
| mais rápido que uma piscada | comparação do dia a dia | — | piscada ~0,4 s (cartão "0,4 s") | Canaltech ("uma pessoa leva 400 milésimos de segundo para piscar") | SlashGear ("10 to 30 milliseconds, which is quicker than you can blink") |
| furos de ventilação | furinhos na bolsa deixam o gás sair e ela esvazia enquanto segura a pessoa | bolsa cheia e dura seria como bater numa parede | esvazia em ~1 s | HowStuffWorks ("about a second after inflating, gas escapes through tiny holes in the bag") | Scientific American (a pessoa bate na bolsa ~50 ms depois e o esvaziamento absorve a energia) / Olhar Digital (esvazia de forma controlada) |
| pó branco = talco | o "fumaça" que sai é amido de milho ou talco, que deixa a bolsa lubrificada guardada | (é por isso que) as pessoas acham que é fogo | — | HowStuffWorks ("regular cornstarch or talcum powder") | SlashGear ("that's just talcum powder being launched into the air") / AAA |

Contas: 200 mph × 1,609 = 322 km/h → "trezentos quilômetros por hora" (arredondado para baixo, "a até"). 30 ms = 0,03 s; 1/25 s = 0,04 s; 1/20 s = 0,05 s — todas abaixo de uma piscada (0,1–0,4 s).

Fontes:
- HowStuffWorks — Airbag Inflation — https://auto.howstuffworks.com/car-driving-safety/safety-regulatory-devices/airbag1.htm
- Scientific American — How do air bags work? — https://www.scientificamerican.com/article/how-do-airbags-work/
- AAA — How does an airbag work — https://mwg.aaa.com/via/car/how-does-airbag-work
- SlashGear — How Airbags Deploy So Quickly In A Crash — https://www.slashgear.com/2197980/how-airbags-deploy-so-quickly-in-a-crash-physics-explained/
- SlashGear — What's The Powder Inside Airbags? — https://www.slashgear.com/1888606/airbags-powder-dangers/
- Olhar Digital — Airbag: como ele funciona e como é acionado? — https://olhardigital.com.br/2024/01/06/carros-e-tecnologia/airbag-como-ele-funciona-e-como-e-acionado/
- Canaltech — Por que piscamos? — https://canaltech.com.br/saude/por-que-piscamos-191243/

## Roteiro (~154 palavras, 45,1 s de fala + 2,6 s de cartão) — frase | cenário / peça | etiqueta | HUD/cartão
0. "Tem uma explosão guardada no volante do seu carro… e ela salva a sua vida." — carro vermelho em corte encostado numa parede de espuma; o volante solta um clarão laranja e o airbag enche na cara do Téo (espantado). Texto gigante "TEM UMA EXPLOSÃO NO SEU VOLANTE" + "…E ELA SALVA VOCÊ?"; etiqueta "AIRBAG". Corte: o carro por fora "POW!"; corte: Téo afundado no airbag, "SALVOU! ✓".
1. "Sabe por quê?" — close do Téo no banco, dedo pra cima.
2. "Numa batida, o carro para de repente. Mas o seu corpo continua indo pra frente." — o carro bate na espuma (PAROU!); corte para dentro: o Téo vai pra frente até o volante, seta "CORPO ▶"; HUD CARRO ▶ ANDANDO → PAROU → SEU CORPO ▶ CONTINUA; X vermelho → REBOBINAR.
3. "Então um sensor sente essa freada, muito mais forte que qualquer freio." — raio-x do capô: sensor verde pulsando, etiqueta "SENSOR"; HUD FREADA ▼ FORTE DEMAIS; cartão "BATIDA = FREADA / MUITO MAIS FORTE".
4. "Esse é o acelerômetro." — cartão amarelo ACELERÔMETRO + etiqueta "① ACELERÔMETRO".
5. "Ele manda uma faísca pro volante, e um pozinho vira gás na hora." — faísca correndo pelo fio do sensor até o volante ("FAÍSCA ⚡"); corte: volante em corte com o cilindro e os grãos amarelos ("PÓ") virando bolhas azuis ("→ GÁS").
6. "Esse é o gerador de gás." — cartão GERADOR DE GÁS + etiqueta "② GERADOR DE GÁS"; a bolsa começa a sair.
7. "E o airbag infla a trezentos quilômetros por hora. Mais rápido que você pisca." — o airbag estoura na frente do Téo; HUD AIRBAG ▲ 0→300 km/h; corte: o Téo piscando; cartão lado a lado AIRBAG ENCHE 0,03 s × UMA PISCADA 0,4 s.
8. "Mas um saco duro desses seria igual bater numa parede." — airbag cinza "DURO 🧱", o Téo bate e volta "BONK!"; X → REBOBINAR.
9. "Então ele tem furinhos atrás, e vai esvaziando enquanto segura você." — furinhos em cima/atrás da bolsa soltando ar ("FURINHOS"); a bolsa murcha e o Téo afunda de boa ("FOFO ✓"); HUD AIRBAG ▼ ESVAZIANDO.
10. "Esses são os furos de ventilação." — cartão FUROS DE VENTILAÇÃO + etiqueta "③".
11. "É por isso que, depois da batida, sai aquela fumaça branca. Não é fogo. É talco, pra bolsa não colar." — o carro por fora soltando nuvem branca pelas janelas ("FUMAÇA?", "FOGO? ✕"); corte: dentro, pozinho branco no ar, "TALCO ✓"; cartão "A FUMAÇA BRANCA É / TALCO".
12. "E sim, dá vontade de espirrar." (piada) — o Téo cheio de talco espirra "ATCHIM!".
13. "Uma explosão no volante, mais rápida que uma piscada. É ela que segura você." (RECAP, volta ao fato) — câmera girando no carro, o airbag enchendo de novo; etiqueta "SEGURA VOCÊ"; cartão "MAIS RÁPIDA QUE UMA PISCADA / 0,03 s".
14. "Me segue aí, que sexta tem outra." — o Téo do lado do carro acenando; cartão final @mundoemhistorias + "SEGUNDA E SEXTA: TÉO EXPLICA".

É por isso que (E4): 11 (a fumaça branca depois da batida é talco). Comparações: mais rápido que uma piscada (0,03 s × 0,4 s); saco duro = bater numa parede; 300 km/h. Piada: o espirro do talco.
