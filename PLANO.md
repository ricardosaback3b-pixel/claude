# PLANO — 02/12/2026 (quarta)

Estação 1 (Planejamento), feito em 01/12 21:47 (Brasília). Quarta = 2 posts: **14:52 conto** + **17:52 série 2D**. Fichas: `fabrica/2026-12-02/1452.json` e `1752.json`. Téo 3D fica fora desta fábrica.

## Cronograma do dia

| Horário | História | Parte | Tipo | Estilo | Versão padrão | Capa | 1ª frase |
|---|---|---|---|---|---|---|---|
| 14:52 | O Bolo da Vó Nena | conto | única · final feliz | andar | única | O Bolo da Vó Nena | "Faltam duas horas pros oitenta anos da minha vó. E o bolo caiu no chão." |
| 17:52 | Linda Até Sábado | 2 | META + votação de gasto | cartela | A (cabelo) | Parte 2 — Um lugar do lado dela | "Faltam quatro dias pro casamento da Vanessa." |

## Mudanças do dono em 1/12 aplicadas nesta noite

- **Contexto antes do pedido:** seção nova no AGENTE.md. Linda P2 reordenada: banner do CONVITE (magenta) em 0,0 s → ANTERIORMENTE → história (salão/brechó, mensagem da Vanessa, virada de quem sabe mais) → **bloco do pedido** só depois de ~55% (Rose/Kel "Sozinha não dá" → Tati olhando pra câmera com a regra → saldo real + **barra de progresso** "{SALDO} / R$ 400") → A/B → cartão. reordenado em 1/12 a pedido do dono · pedido em ~35 s de 59 s (59%; o bloco abre em ~32 s com a fala de quem sabe mais) (A).
- **Barra de progresso:** `cena.barra` novo em `tools/sobreposicoes.py` (trilho verde proporcional + "R$ X / R$ 400" + %), testado num quadro.
- **Cronograma em rodízio:** seção "Cronograma semanal" do AGENTE.md reescrita; calendário completo em `estado.json > cronograma_semanal > calendario`. Sombra da Sala 12 concluída (P6 em 1/12). Linda termina na P6 (18/12), `pode_passar_da_parte_6: false`.
- Fichas de 24/11 apagadas (mais de 7 dias).

## Calendário do rodízio (2D + contos)

| Dia | Horário | História | Parte | Obs. |
|---|---|---|---|---|
| qua 2/12 | 14:52 | O Bolo da Vó Nena | — | conto (criado na véspera) |
| qua 2/12 | 17:52 | Linda Até Sábado | 2 |  |
| qui 3/12 | 17:52 | A Ponte Caída | 2 | retomada |
| sex 4/12 | 11:52 | O Teleférico Parou | 2 |  |
| sex 4/12 | 17:52 | O Último Ônibus | 3 | retomada |
| sáb 5/12 | 11:52 | Apagão às 21h07 | 1 | ESTREIA |
| sáb 5/12 | 14:52 | Conto (novo, criado na véspera) | — | conto (criado na véspera) |
| sáb 5/12 | 17:52 | Linda Até Sábado | 3 |  |
| dom 6/12 | 11:52 | A Ponte Caída | 3 |  |
| dom 6/12 | 17:52 | O Teleférico Parou | 3 |  |
| seg 7/12 | 17:52 | O Último Ônibus | 4 |  |
| ter 8/12 | 17:52 | Apagão às 21h07 | 2 |  |
| qua 9/12 | 14:52 | Conto (novo, criado na véspera) | — | conto (criado na véspera) |
| qua 9/12 | 17:52 | Linda Até Sábado | 4 |  |
| qui 10/12 | 17:52 | A Ponte Caída | 4 |  |
| sex 11/12 | 11:52 | Trancado no Shopping | 1 | ESTREIA |
| sex 11/12 | 17:52 | O Teleférico Parou | 4 |  |
| sáb 12/12 | 11:52 | O Último Ônibus | 5 |  |
| sáb 12/12 | 14:52 | Conto (novo, criado na véspera) | — | conto (criado na véspera) |
| sáb 12/12 | 17:52 | Apagão às 21h07 | 3 |  |
| dom 13/12 | 11:52 | Linda Até Sábado | 5 |  |
| dom 13/12 | 17:52 | A Ponte Caída | 5 |  |
| seg 14/12 | 17:52 | Trancado no Shopping | 2 |  |
| ter 15/12 | 17:52 | O Teleférico Parou | 5 |  |
| qua 16/12 | 14:52 | Conto (novo, criado na véspera) | — | conto (criado na véspera) |
| qua 16/12 | 17:52 | O Último Ônibus | 6 | FINAL |
| qui 17/12 | 17:52 | Apagão às 21h07 | 4 |  |
| sex 18/12 | 11:52 | Linda Até Sábado | 6 | FINAL |
| sex 18/12 | 17:52 | A Ponte Caída | 6 | FINAL |
| sáb 19/12 | 11:52 | Trancado no Shopping | 3 |  |
| sáb 19/12 | 14:52 | Conto (novo, criado na véspera) | — | conto (criado na véspera) |
| sáb 19/12 | 17:52 | O Teleférico Parou | 6 | FINAL |
| dom 20/12 | 11:52 | Apagão às 21h07 | 5 |  |
| dom 20/12 | 17:52 | Trancado no Shopping | 4 |  |
| seg 21/12 | 17:52 | Apagão às 21h07 | 6 | FINAL |
| ter 22/12 | 17:52 | Trancado no Shopping | 5 |  |
| qua 23/12 | 14:52 | Conto (novo, criado na véspera) | — | conto (criado na véspera) |
| qua 23/12 | 17:52 | Trancado no Shopping | 6 | FINAL |

Por quê: Partes 1 rendem 1,4–1,6 mil views e partes 2+ 129–315 → estreias espalhadas (Apagão 5/12, Shopping 11/12); todo dia tem post; finais espalhados. **A fila de histórias novas acaba em 23/12**: o dono precisa liberar histórias novas para manter uma estreia a cada ~6 dias (aviso a partir de 10/12).

## Pré-roteiros

### 14:52 · O Bolo da Vó Nena (conto, `o-bolo-da-vo-nena`)

Duda derruba o bolo da festa de 80 anos da Vó Nena 2 h antes; o prédio inteiro ajuda; o Marcos, menino que a vó alimentava há 20 anos, aparece com um bolo feito com a receita dela. · 37 cenas, 263 palavras · Banner leve: LEMBRETE · 15:00 / FESTA DA VÓ · 17H / Não esquece as velinhas! · Relógio: banner 15:00/17H; celular 15:02 e 15:10; etiquetas FALTAM 1h50, 1h20, 10 min; celular 16:05; etiqueta 17:00 · Celular/papel: lembrete 15:02 'Bolo: NO CHÃO'; padaria 'Só com 2 dias'; lista BOLO DA VÓ; mensagem 16:05 'Aqui é o Marcos, do 101.' · Cenários: corredor_predio, cozinha, elevador, escuro, mercadinho, sala_estar · Final: Virada feliz: o Marcos chega com o bolo feito com a receita da vó ('Hoje quem traz o lanche sou eu'); pudim da Lurdes; piada do gato; 'Manda pra quem tem uma vó que alimenta o prédio inteiro.'

1. Faltam duas horas pros oitenta anos da minha vó. E o bolo *caiu no chão*.
2. Três andares de chocolate. *Todos no piso*.
3. DUDA: Ela *não pode* saber!
4. A vó Nena tá na sala. Achando que vai ser *um cafezinho*.
5. NENA: Duda? *Que barulho foi esse*?
6. DUDA: Nada, vó! *Foi o gato*!
7. A gente *não tem gato*.
8. Bolo novo? Só com *dois dias* de antecedência.
9. Eu tinha *uma hora e cinquenta*. E um prédio.
10. LURDES: Bolo caiu? *Entra, menina*.
11. A Dona Lurdes tinha ovos. *Só dois*.
12. JUCA: Farinha eu tenho. *Açúcar também*.
13. Em dez minutos, o prédio inteiro *sabia*.
14. Só faltava o principal: *chocolate*.
15. Três e quarenta. A massa foi *pro forno*. Branca.
16. DUDA: Sem chocolate, vira *bolo de nada*.
17. NENA: Duda, cadê *todo mundo*?
18. DUDA: Já vai, vó! *Daqui a pouco*!
19. Aí chegou uma mensagem. *De um número novo*.
20. DUDA: Marcos? *Que Marcos*?
21. JUCA: O menino do cento e um! *Lembra*?
22. Vinte anos atrás, a vó dava lanche pra ele. *Todo dia*.
23. A mãe dele chegava tarde. A vó *esperava ele na escada*.
24. MARCOS: Tô indo. *Não deixa ela descer*.
25. LURDES: Ai. O bolo *afundou no meio*.
26. Quatro e cinquenta. Faltavam *dez minutos*.
27. Aí a porta do elevador *abriu*.
28. MARCOS: Bolo de chocolate. *Três andares*.
29. DUDA: Como você *sabia*?
30. MARCOS: Ela me ensinou. *A receita é dela*.
31. Cinco em ponto. A gente *entrou na sala*.
32. NENA: Marcos? *Meu menino do cento e um*?
33. MARCOS: Hoje quem traz o lanche *sou eu*, Dona Nena.
34. Ela chorou. Eu chorei. O Seu Juca *fingiu que não*.
35. LURDES: E o meu bolo afundado? *Virou pudim*. De propósito.
36. NENA: Duda... e esse *gato*, hein?
37. Oitenta velinhas. Manda pra quem tem uma vó que *alimenta o prédio inteiro*.

Legenda:
```
História curta com final feliz: o bolo da vó caiu duas horas antes da festa de 80 anos 🎂
E o prédio inteiro entrou na missão… até chegar uma mensagem de um número novo.

Manda pra quem tem uma vó que alimenta o prédio inteiro 💛

Segue @mundoemhistorias pra mais histórias com final feliz 🔔

#historiacurta #finalfeliz #vó
```

### 17:52 · Linda Até Sábado · Parte 2 (`linda-ate-sabado`)

Saldo: NUNCA inventar — a Produção puxa no Windsor e roda `tools/meta.py`, troca {GANHO}/{SALDO}/{FALTA} e aplica `variante_saldo`. Votos da P1 em 1/12: 0 × 0 → padrão A.

**Versão A (padrão: cabelo)** — Escolha A (cabelo): Dona Rose corta o cabelo da Tati (pago ou fiado, conforme o saldo real); Tati se reconhece no espelho; mensagem da Vanessa: 'confirma até amanhã? guardei um lugar do meu lado'; Rose (quem sabe mais): 'ela veio aqui ontem, perguntou de você'. Depois (bloco do pedido, ~57%): Rose/Kel 'sozinha não dá', Tati explica a regra olhando pra câmera e mostra o saldo real com barra. Votação: sapato R$ 60 x vestido R$ 150.  
ANTERIORMENTE: cenas 2–5 (sépia, ~1,2 s cada, ~4,8 s): Vanessa vendeu a receita · casa sábado 16h · verso 'me perdoa?' · e eu, com zero reais · Bloco do pedido: cenas 15–17: Rose/Kel 'Quer chegar linda? Sozinha não dá.' → Tati olhando pra câmera com as regras (etiquetas verdes) → 'Ontem vocês me deram {GANHO}. Tenho {SALDO}.' com BARRA '{SALDO} / R$ 400' + placa FALTAM 4 DIAS + etiqueta FALTAM {FALTA} · Relógio: banner do convite 'Faltam 4 dias.' (0,0 s); bg banheiro '4 DIAS'; celular 'TER · 18:40'; placa 'FALTAM 4 DIAS' + etiqueta 'FALTAM {FALTA}' + barra '{SALDO} / R$ 400' no bloco do pedido; etiquetas A/B com preço · 20 cenas, 131 palavras · pedido em ~35 s de 59 s (59%; o bloco abre em ~32 s com a fala de quem sabe mais)

1. Faltam *quatro dias* pro casamento da Vanessa.
2. A Vanessa vendeu a *minha receita*.
3. Agora ela casa. *Sábado*, quatro da tarde.
4. E no verso: *me perdoa*?
5. E eu, com *zero reais*.
6. Fui direto na Dona Rose. *Cabelo primeiro*.
7. ROSE: Senta aí. *Hoje eu te salvo*.
8. TATI: Oitenta. *Tá aqui*.
9. ROSE: Guarda o troco pro *sapato*.
10. Quarenta minutos de tesoura. *Sem espelho*.
11. TATI: Essa sou *eu*?
12. Aí o celular vibrou. *Era ela*.
13. TATI: Do lado *dela*?
14. ROSE: Ela veio aqui ontem. *Perguntou de você*.
15. ROSE: Quer chegar linda? *Sozinha não dá*.
16. TATI: Mas eu tenho *vocês*. Curtida, um real. Comentário, cinco. Compartilhar, *vinte*.
17. Ontem vocês me deram *{GANHO}*. Tenho *{SALDO}*.
18. A: sapato agora. Mas o vestido *pode não dar*.
19. B: guarda pro vestido. E vai de *tênis velho*?
20. Ela guardou um lugar pra mim. Eu chego *linda*? Comenta *A ou B*.

**Versão B (vestido)** — Escolha B (vestido): Kel separa/vende o vestido azul (pago ou seguro até sábado, conforme o saldo real); o cabelo ainda é um socorro; mensagem da Vanessa 'guardei um lugar do meu lado'; Kel (quem sabe mais): 'ela comprou aqui ontem, perguntou de você'. Depois (bloco do pedido, ~57%): Rose/Kel 'sozinha não dá', Tati explica a regra olhando pra câmera e mostra o saldo real com barra. Votação: cabelo R$ 80 x sapato R$ 60. · 20 cenas, 135 palavras

1. Faltam *quatro dias* pro casamento da Vanessa.
2. A Vanessa vendeu a *minha receita*.
3. Agora ela casa. *Sábado*, quatro da tarde.
4. E no verso: *me perdoa*?
5. E eu, com *zero reais*.
6. Fui direto no brechó da Kel. *Vestido primeiro*.
7. KEL: Esse aqui. *Cento e cinquenta*.
8. TATI: Cento e cinquenta. *Tá aqui*.
9. KEL: Leva. *Foi feito pra você*.
10. Vestido azul. Do meu *tamanho*.
11. TATI: Mas esse cabelo... *socorro*.
12. Aí o celular vibrou. *Era ela*.
13. TATI: Do lado *dela*?
14. KEL: Ela comprou aqui ontem. *Perguntou de você*.
15. KEL: Quer chegar linda? *Sozinha não dá*.
16. TATI: Mas eu tenho *vocês*. Curtida, um real. Comentário, cinco. Compartilhar, *vinte*.
17. Ontem vocês me deram *{GANHO}*. Tenho *{SALDO}*.
18. A: cabelo com a Rose. Mas o sapato *fica pra depois*.
19. B: sapato agora. E o cabelo *na última hora*.
20. Ela guardou um lugar pra mim. Eu chego *linda*? Comenta *A ou B*.

Legenda (A):
```
A amiga que vendeu minha receita guardou um lugar do lado dela no casamento. 💍
Linda Até Sábado · Parte 2 · Cabelo feito ✂️ e faltam 4 dias

Aqui VOCÊ ajuda a Tati: curtiu = R$ 1 · comentou = R$ 5 · compartilhou = R$ 20 (dinheiro da história, é só um jogo 😉)
Saldo: {SALDO} de R$ 400 · faltam {FALTA}

O que a Tati compra agora?
🅰️ Sapato agora (R$ 60): ela já anda bonita, mas o vestido pode não dar
🅱️ Guardar pro vestido (R$ 150): o vestido vem, mas o pé fica no tênis velho
Comenta A ou B 👇

Manda pra amiga que vai sentar do seu lado no casamento 💜

Segue @mundoemhistorias pra não perder a Parte 3 🔔

#historiaempartes #casamento #vocedecide
```

## Elenco e vozes

- **O Bolo da Vó Nena** (novo, estilo `andar`): Duda: andar_artista, kokoro:pf_dora pitch 1.05 speed 1.04; Vó Nena: andar_idosa, kokoro:pf_dora pitch 0.94 speed 0.9; Dona Lurdes: andar_vizinha, kokoro:mix:pf_dora*0.85+pm_alex*0.15 pitch 0.99 speed 1.0; Marcos: andar_cozinheiro, piper:cadu pitch 1.0 speed 1.0; Seu Juca: andar_vizinho, kokoro:pm_santa pitch 0.95 speed 0.92.
- **Linda Até Sábado** (travado): Tati mulher_lenco_avental pf_dora 1.0; Vanessa mulher_vestido_roxo mix 1.06; Dona Rose cabeleireira pf_dora 0.92; Kel vendedora pf_dora 1.08; Davi garcom faber 1.0.

## Conferências

- `checar_catalogos` ok em todas as histórias; `tools/preparar.py` sem erros no conto e nas versões A e B da Linda P2 (numa cópia com saldo de teste; só aviso de palavras < 190, permitido pela ref. 25/11).
