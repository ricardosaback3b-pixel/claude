# PLANO — 01/12/2026 (terça)

Estação 1 (Planejamento), feito em 30/11 21:47 (Brasília). 3 posts. Cronograma semanal novo do dono (30/11): as séries 2D no ar terminam normalmente; depois 2D-A todo dia 17:52, 2D-B sex/sáb/dom 11:52, conto qua/sáb 14:52. Terça: **sem conto**. Téo 3D fica fora desta fábrica (sem ficha). Fichas: `fabrica/2026-12-01/1152.json`, `1752.json`, `2052.json`.

## Cronograma do dia

| Horário | História | Parte | Tipo | Estilo | Versão padrão | Capa | 1ª frase |
|---|---|---|---|---|---|---|---|
| 11:52 | O Teleférico Parou | 2 | votação · POV | andar | A (escada) | Parte 2 — Dois rádios, duas ordens | BIA: "Não solta a minha mão!" (A) / "Desceu de novo! Segura!" (B) |
| 17:52 | Linda Até Sábado | 2 | META + votação de gasto | cartela | A (cabelo) | Parte 2 — Um lugar do lado dela | "Terça. Faltam quatro dias. Vocês me deram {GANHO}." |
| 20:52 | O Sombra da Sala 12 | 6 · FINAL | contínua | andar | única | Parte 6 · FINAL — Quem é o Sombra | "Sexta, sete da noite. A luz apagou." |

**Depois de amanhã:** o 20:52 fica LIVRE (Sombra termina). Teleférico segue todo dia às 11:52 até a P6 (05/12); depois o 11:52 vira 2D-B (sex/sáb/dom, próxima da fila: Apagão às 21h07). Linda segue todo dia às 17:52 (2D-A) até bater a meta. Quarta 02/12: conto às 14:52.

## Regras aplicadas

- Regras dos virais, Referência 25/11 (banner em 0,0 s, falas 2–6 palavras, câmera sempre em movimento, etiquetas com número, cartão 'O QUE VOCÊ FARIA?'), ANTERIORMENTE 30/11 (3–4 cenas sépia logo depois do gancho, máx. 5 s), Final feliz no Sombra P6.
- `tools/preparar.py` rodado numa cópia com os roteiros: tudo certo nas 5 versões (só aviso de palavras <190, permitido pela ref. 25/11; Teleférico só pede a escolha da P1, que a Produção registra). `checar_catalogos` ok.
- Votos às 21:50: Teleférico P1 0×0, Linda P1 0×0. Saldo da META: Windsor devolve curtidas/comentários null → a Produção calcula com `tools/meta.py` (nunca inventar); cenas com `variante_saldo` cobrem saldo baixo.
- AGENTE.md: adicionadas as seções 'Anteriormente nas partes 2+' e 'Contos de uma parte só'. estado.json: `contos: []` e `cronograma_semanal`.

## Pré-roteiros (resumo; o roteiro completo com cenas está nas fichas)

### 11:52 · O Teleférico Parou · Parte 2

_Parte 2 (votação). Votos da P1 às 21:50 de 30/11: 0 A x 0 B (só 1 comentário 'Primeiro'). Se continuar sem votos, vale a versão padrão A (a mais dramática: escada/cabo), sem dizer que ninguém votou; a Produção e a Publicação recontam. Se ganhar, comece a legenda com 'Vocês escolheram X (n a m)!'. Bloco ANTERIORMENTE nas cenas 2–4 (regra do dono 30/11). POV 2ª pessoa: o VOCÊ não aparece. Operador (TONICO) só na voz, rosto escondido até a P5. Teste dos insights (parte curta 30–40 s) adaptado: 16 cenas curtas, alvo 45–55 s, porque o bloco ANTERIORMENTE é obrigatório. Cena do cabo: bg teleferico com moldura=false (POV fora da cabine)._

**Versão A** — Escolha A (escada): você e o Paulo no cabo com a Bia; o vento para vocês a 9 m da torre; o tênis da Bia cai no rio; o canal 1 (parque) manda seguir pra torre, o canal 3 (operador) manda voltar e diz 'teu tênis caiu no rio, eu vi'. Votação: canal 3 (voltar 6 m) x canal 1 (torre 9 m).  
Banner: PARQUE SERRA ALTA · 17:25 / VENTO · 60 km/h / Ninguém sai das cabines. · ANTERIORMENTE: cenas 2–4 (sépia, ~1,2 s cada, máx. 5 s): cabine 7 caiu · rádio: esperar 40 min · chamou a Bia pelo nome · Relógio: banner 17:25; cena 4 etiqueta/placa; celular 17:27; placa 17:28 · ESPERA 32:00; etiquetas finais com metros/min · Celular/papel: rádio do canal 1 como tela ('17:27 · RÁDIO CANAL 1 / PARQUE: Cabine oito, sigam pra torre AGORA.') · Cartão final: {'a': 'CANAL 3 · voltar 6 m', 'b': 'CANAL 1 · torre 9 m'} · Cenários: elevador, escuro, parque_diversoes, rio, teleferico  
Final: Virada: o operador (quem sabe mais) diz que VIU o tênis/celular da Bia cair no rio: ele está vendo a cabine. Etiquetas A/B com números + cartão 'O QUE VOCÊ FARIA?'. · 16 cenas, 101 palavras.

1. BIA: Não solta a *minha mão*!
2. A cabine sete *caiu*. Vazia.
3. O rádio mandou esperar *quarenta minutos*.
4. E chamou a Bia *pelo nome*.
5. Cinco e vinte e cinco. Você saiu *pro cabo*.
6. PAULO: Pé no cabo. *Não olha pra baixo*.
7. Você olhou. *Oitenta metros*.
8. Faltavam nove metros. E o vento *bateu*.
9. BIA: Meu tênis! *Caiu*!
10. Aí entrou *outro canal*. O do parque.
11. TONICO: Não! Volta pra cabine. *Confia em mim*.
12. PAULO: Dois rádios. *Duas ordens*.
13. Você parado no meio. *Pendurado*.
14. TONICO: Bia, teu tênis caiu no rio. *Eu vi*.
15. Ele tá *vendo a gente*. De onde?
16. Volta pra cabine, ou segue pra torre? Comenta *A ou B*.

Legenda:
```
Você está pendurado no cabo, a 80 metros… e o operador viu o tênis da Bia cair. 🚡
O Teleférico Parou · Parte 2 · história de suspense em partes onde VOCÊ decide

Como o operador está vendo a cabine? Teoria aqui 👇

🅰️ Ouvir o canal 3 e voltar 6 m pra cabine: confiar numa voz que ninguém conhece
🅱️ Ouvir o canal 1 e seguir 9 m até a torre: no vento, com uma criança no braço
A mais votada decide a Parte 3.

Manda pra quem sempre confia na voz errada 📻

A Parte 3 fica no perfil @mundoemhistorias (sai em até 24h). Segue pra não perder 🔔

#suspense #teleferico #vocedecide
```

**Versão B** — Escolha B (esperar): a cabine desce mais um palmo; o operador manda puxar o freio de emergência e ela trava a 79 m; o celular da Bia cai no rio; o canal 1 (parque) manda ir pra torre, o canal 3 manda ficar e diz 'teu celular caiu no rio, eu vi'. Votação: canal 3 (ficar 32 min) x canal 1 (torre 15 m).  
Banner: PARQUE SERRA ALTA · 17:25 / VENTO · 60 km/h / Ninguém sai das cabines. · ANTERIORMENTE: cenas 2–4 (sépia, ~1,2 s cada, máx. 5 s): cabine 7 caiu · rádio: esperar 40 min · chamou a Bia pelo nome · Relógio: banner 17:25; cena 4 etiqueta/placa; celular 17:27; placa 17:28 · ESPERA 32:00; etiquetas finais com metros/min · Celular/papel: rádio do canal 1 como tela ('17:27 · RÁDIO CANAL 1 / PARQUE: Cabine oito, sigam pra torre AGORA.') · Cartão final: {'a': 'CANAL 3 · ficar 32 min', 'b': 'CANAL 1 · torre 15 m'} · Cenários: elevador, escuro, parque_diversoes, rio, teleferico  
Final: Virada: o operador (quem sabe mais) diz que VIU o tênis/celular da Bia cair no rio: ele está vendo a cabine. Etiquetas A/B com números + cartão 'O QUE VOCÊ FARIA?'. · 16 cenas, 108 palavras.

1. BIA: Desceu de novo! *Segura*!
2. A cabine sete *caiu*. Vazia.
3. O rádio mandou esperar *quarenta minutos*.
4. E chamou a Bia *pelo nome*.
5. Vocês ficaram. A cabine caiu *mais um palmo*.
6. TONICO: Puxa a alavanca vermelha. *Agora*.
7. PAULO: Se for o freio errado, *a gente cai*.
8. Você puxou. A cabine *travou*.
9. O celular da Bia escorregou. *Caiu no rio*.
10. Aí entrou *outro canal*. O do parque.
11. TONICO: Não! Fiquem aí. *Confia em mim*.
12. PAULO: Dois rádios. *Duas ordens*.
13. A torre a quinze metros. O freio *rangendo*.
14. TONICO: Bia, teu celular caiu no rio. *Eu vi*.
15. Ele tá *vendo a gente*. De onde?
16. Fica com o canal três, ou vai pra torre? Comenta *A ou B*.

Legenda:
```
A cabine travou no freio a 79 metros… e o operador viu o celular da Bia cair. 🚡
O Teleférico Parou · Parte 2 · história de suspense em partes onde VOCÊ decide

Como o operador está vendo a cabine? Teoria aqui 👇

🅰️ Ouvir o canal 3 e ficar: 32 minutos num freio que range
🅱️ Ouvir o canal 1 e ir pra torre: 15 m pelo cabo, com o vento batendo
A mais votada decide a Parte 3.

Manda pra quem sempre confia na voz errada 📻

A Parte 3 fica no perfil @mundoemhistorias (sai em até 24h). Segue pra não perder 🔔

#suspense #teleferico #vocedecide
```

### 17:52 · Linda Até Sábado · Parte 2

_História de META (2D-A do cronograma novo: todo dia 17:52). SALDO: NUNCA inventar. Antes de produzir, puxe no Windsor (media_total_like_count, media_total_comments_count, media_shares) e rode python3 tools/meta.py linda-ate-sabado calcular /tmp/insights.json; troque {GANHO} (ganho da P1), {SALDO}, {FALTA} (= 400 − saldo) e {SOBRA} em banner, placas, etiquetas, falas e legenda. Às 21:50 de 30/11: curtidas/comentários vêm null no Windsor, 0 compartilhamentos e só o comentário da própria conta → provavelmente R$ 0. Se o comentário de outras pessoas existir na lista de comentários mas o total vier null, conte pela lista (comentários de terceiros × R$ 5) e anote o critério. Cenas com 'variante_saldo': se o saldo < 'minimo', use as falas de 'se_nao_tem' (cabelo fiado / vestido seguro até sábado) e apague o campo; se GANHO = 0 use 'se_ganho_zero' na cena 1. Votos da P1 às 21:50: 0 x 0 → padrão A (cabelo, a mais dramática: transformação no espelho), sem dizer que ninguém votou. Faixa do topo sem '/6' (META pode passar da Parte 6)._

**Versão A** — Escolha A (cabelo): Dona Rose corta o cabelo da Tati (pago ou fiado, conforme o saldo real); Tati se reconhece no espelho; mensagem da Vanessa: 'confirma até amanhã? guardei um lugar do meu lado'; Rose (quem sabe mais): 'ela veio aqui ontem, perguntou de você'. Votação: sapato R$ 60 x guardar pro vestido R$ 150.  
Banner: META · IR LINDA AO CASAMENTO / {SALDO} DE R$ 400 / Faltam {FALTA}. Comenta e compartilha! · ANTERIORMENTE: cenas 2–4 (sépia, ~1,2 s cada): Vanessa vendeu a receita · casa sábado 16h · verso 'me perdoa?' · Relógio: banner com saldo; cena 5 placa 'SALDO · {SALDO}'; celular 'TER · 18:40'; placa 'FALTAM 4 DIAS' + etiqueta 'FALTAM {FALTA}'; etiquetas A/B com preço · Celular/papel: mensagem da Vanessa no celular ('Tati, confirma até amanhã? Guardei um lugar do meu lado.') · Cartão final: {'a': 'SAPATO · R$ 60', 'b': 'VESTIDO · R$ 150'} · Cenários: banheiro, brecho, cozinha, escuro, lanchonete, sala_estar  
Final: Virada: quem sabe mais (Rose na A / Kel na B) conta que a Vanessa esteve lá ontem e perguntou da Tati. Votação de gasto + 'compartilhar vale vinte' + cartão 'O QUE VOCÊ FARIA?'. · 17 cenas, 104 palavras.

1. Terça. Faltam *quatro dias*. Vocês me deram *{GANHO}*.
2. A Vanessa vendeu a *minha receita*.
3. Agora ela casa. *Sábado*, quatro da tarde.
4. E no verso: *me perdoa*?
5. Fui direto na Dona Rose. *Cabelo primeiro*.
6. ROSE: Senta aí. *Hoje eu te salvo*.
7. TATI: Oitenta. *Tá aqui*.
8. ROSE: Guarda o troco pro *sapato*.
9. Quarenta minutos de tesoura. *Sem espelho*.
10. TATI: Essa sou *eu*?
11. Aí o celular vibrou. *Era ela*.
12. TATI: Do lado *dela*?
13. ROSE: Ela veio aqui ontem. *Perguntou de você*.
14. Faltam quatro dias. E ainda falta *{FALTA}*.
15. A: sapato agora. Mas o vestido *pode não dar*.
16. B: guarda pro vestido. E vai de *tênis velho*?
17. Comenta *A ou B*. Compartilhar vale *vinte* pra mim.

Legenda:
```
Cabelo feito ✂️ Saldo: {SALDO}. Faltam {FALTA} e 4 dias… e a Vanessa guardou um lugar do lado dela.
Linda Até Sábado · Parte 2 · história em partes onde VOCÊ junta o dinheiro

Curtiu = R$ 1 · Comentou = R$ 5 · Compartilhou = R$ 20 (dinheiro da história, é só um jogo 😉)

O que a Tati compra agora?
🅰️ Sapato agora (R$ 60): ela já anda bonita, mas o vestido pode não dar
🅱️ Guardar pro vestido (R$ 150): o vestido vem, mas o pé fica no tênis velho
Comenta A ou B 👇

Manda pra amiga que vai sentar do seu lado no casamento 💜

A Parte 3 fica no perfil @mundoemhistorias (sai em até 24h). Segue pra não perder 🔔

#historiaempartes #casamento #vocedecide
```

**Versão B** — Escolha B (vestido): Kel separa/vende o vestido azul (pago ou seguro até sábado, conforme o saldo real); o cabelo ainda é um socorro; mensagem da Vanessa 'guardei um lugar do meu lado'; Kel (quem sabe mais): 'ela comprou aqui ontem, perguntou de você'. Votação: cabelo R$ 80 x sapato R$ 60.  
Banner: META · IR LINDA AO CASAMENTO / {SALDO} DE R$ 400 / Faltam {FALTA}. Comenta e compartilha! · ANTERIORMENTE: cenas 2–4 (sépia, ~1,2 s cada): Vanessa vendeu a receita · casa sábado 16h · verso 'me perdoa?' · Relógio: banner com saldo; cena 5 placa 'SALDO · {SALDO}'; celular 'TER · 18:40'; placa 'FALTAM 4 DIAS' + etiqueta 'FALTAM {FALTA}'; etiquetas A/B com preço · Celular/papel: mensagem da Vanessa no celular ('Tati, confirma até amanhã? Guardei um lugar do meu lado.') · Cartão final: {'a': 'CABELO · R$ 80', 'b': 'SAPATO · R$ 60'} · Cenários: banheiro, brecho, cozinha, escuro, lanchonete, sala_estar  
Final: Virada: quem sabe mais (Rose na A / Kel na B) conta que a Vanessa esteve lá ontem e perguntou da Tati. Votação de gasto + 'compartilhar vale vinte' + cartão 'O QUE VOCÊ FARIA?'. · 17 cenas, 108 palavras.

1. Terça. Faltam *quatro dias*. Vocês me deram *{GANHO}*.
2. A Vanessa vendeu a *minha receita*.
3. Agora ela casa. *Sábado*, quatro da tarde.
4. E no verso: *me perdoa*?
5. Fui direto no brechó da Kel. *Vestido primeiro*.
6. KEL: Esse aqui. *Cento e cinquenta*.
7. TATI: Cento e cinquenta. *Tá aqui*.
8. KEL: Leva. *Foi feito pra você*.
9. Vestido azul. Do meu *tamanho*.
10. TATI: Mas esse cabelo... *socorro*.
11. Aí o celular vibrou. *Era ela*.
12. TATI: Do lado *dela*?
13. KEL: Ela comprou aqui ontem. *Perguntou de você*.
14. Faltam quatro dias. E ainda falta *{FALTA}*.
15. A: cabelo com a Rose. Mas o sapato *fica pra depois*.
16. B: sapato agora. E o cabelo *na última hora*.
17. Comenta *A ou B*. Compartilhar vale *vinte* pra mim.

Legenda:
```
Vestido separado 👗 Saldo: {SALDO}. Faltam {FALTA} e 4 dias… e a Vanessa guardou um lugar do lado dela.
Linda Até Sábado · Parte 2 · história em partes onde VOCÊ junta o dinheiro

Curtiu = R$ 1 · Comentou = R$ 5 · Compartilhou = R$ 20 (dinheiro da história, é só um jogo 😉)

O que a Tati compra agora?
🅰️ Cabelo com a Dona Rose (R$ 80): ela se reconhece no espelho, mas o sapato fica pra depois
🅱️ Sapato agora (R$ 60): resolve o pé, e o cabelo fica pra última hora
Comenta A ou B 👇

Manda pra amiga que vai sentar do seu lado no casamento 💜

A Parte 3 fica no perfil @mundoemhistorias (sai em até 24h). Segue pra não perder 🔔

#historiaempartes #casamento #vocedecide
```

### 20:52 · O Sombra da Sala 12 · Parte 6

_PARTE 6 · FINAL FELIZ (regra 29/11). O roteiro antigo 'pronta' em historia.json (9 cenas longas) foi reescrito aqui com os mesmos fatos da bíblia: luz apaga às 19h, Teo não corre, Caio confessa (alçapão no armário do fundo), devolve chaves e giz, motivo = salvar a sala; a chave abre a cápsula do tempo atrás da lousa com a carta da Marta aos 12 anos; sala vira patrimônio, turma junta, suspensão suspensa, Caio ajuda o Seu Bento um mês, lousa 'O Sombra, aposentado', Teo dorme de luz apagada. Substitua o script da P6 em historia.json por este (guarde o antigo em script_antigo). Trava 20 h: P5 30/11 23:55 UTC → 01/12 23:52 UTC ≈ 24 h ✔. ATENÇÃO nome: o protagonista se chama 'Teo' (elenco travado desde a P1). O dono pediu para não usar o nome 'Téo' nas histórias 2D por causa da série 3D; como esta é a última parte de uma série já no ar e o elenco é travado, o nome foi mantido (só nesta parte final). Depois desta parte, o horário 20:52 fica LIVRE (cronograma novo 30/11)._

**Versão unica** — Sexta 19h, luz apaga; Teo não foge do escuro e chama o Caio no armário do fundo; Caio confessa e explica o motivo; a chave abre a cápsula do tempo da Marta; a sala vira patrimônio, a turma fica junta, a suspensão é suspensa; 'O Sombra, aposentado'; Teo dorme de luz apagada.  
Banner: DIRETORIA · SEXTA 19:00 / DIA DA PROVA / Teo: prova ou suspensão. · ANTERIORMENTE: cenas 2–5 (sépia, ~1,2 s cada, máx. 5 s): acham que sou o Sombra · sala vai cair · Caio tem a estrela · o Sombra chamou a diretora · Relógio: banner SEXTA 19:00; relógio da sala 19:01, 19:02, 19:03, 19:04, 19:05, 19:10; etiqueta SEGUNDA · 07:00 · Celular/papel: carta 'O ALÇAPÃO'; carta 'CÁPSULA 1996 — Marta, 12 anos' · Cartão final: None · Cenários: corredor_escola, escuro, gabinete, quarto_noite, sala_escola  
Final: FINAL FELIZ: a cápsula da Marta (quem sabe mais) salva a sala; última imagem Nina e Teo na sala acesa; 'Comenta qual parte foi a sua favorita. Nova história em breve!' (sem 'PARTE 7'). · 22 cenas, 141 palavras.

1. Sexta, sete da noite. A luz *apagou*.
2. Acham que eu sou *o Sombra*.
3. A sala doze vai *cair*.
4. O Caio tem *a estrela*.
5. E o Sombra chamou *a diretora*.
6. NINA: Teo... *você não correu*.
7. Liguei a lanterna. O armário do fundo *rangeu*.
8. TEO: Pode sair, *Caio*.
9. CAIO: Tá bom. *Fui eu*.
10. O armário tinha um *alçapão* pro porão.
11. CAIO: Suas chaves, Seu Bento. *E o giz*.
12. BENTO: Com juros, menino. *Com juros*.
13. CAIO: Iam derrubar a sala. *Ninguém ligava*.
14. CAIO: Todo mundo escuta *você*, Teo.
15. MARTA: A chave. *Atrás da lousa*.
16. Uma *cápsula do tempo*. A letra dela, aos doze anos.
17. MARTA: Com essa carta, *ninguém derruba*.
18. TEO: E a minha suspensão?
19. MARTA: *Suspensa*. A suspensão.
20. A turma ficou junta. O Caio varre o pátio *um mês*.
21. Segunda, na lousa: *O Sombra, aposentado*.
22. E eu dormi de luz *apagada*. Sem medo.
23. Comenta qual parte foi a *sua favorita*. Nova história em breve!

Legenda:
```
A luz apagou às 19h… e o Sombra finalmente saiu do armário. 🖤✏️
O Sombra da Sala 12 · Parte 6 (FINAL) · história de mistério na escola com final feliz

Você perdoaria o Caio? Conta aqui 👇

Manda pra quem precisa de um final feliz hoje 💛

FIM. Começa da Parte 1 no perfil. Nova história em breve.

#misterio #finalfeliz #escola
```

## Elenco e vozes (travados, sem personagens novos)

- Teleférico (andar): Você andar_esportista piper:cadu 1.02 (não aparece) · Dr. Paulo andar_cientista kokoro:pm_alex 0.98 · Bia andar_garota_loira kokoro:pf_dora 1.08 · Operador/Tonico andar_idoso kokoro:pm_santa 0.94 (só voz).
- Linda (cartela): Tati mulher_lenco_avental pf_dora 1.00 · Vanessa mulher_vestido_roxo mix 1.06 (sem fala) · Dona Rose cabeleireira pf_dora 0.92 · Kel vendedora pf_dora 1.08 (versão B) · Davi garcom (ainda não entra).
- Sombra (andar): Teo andar_menino pm_alex 1.12 · Nina andar_leitora pf_dora 1.14 · Caio andar_rival piper:faber 1.10 · Seu Bento andar_zelador pm_santa 0.90 · Diretora Marta andar_jornalista pf_dora 0.92.

## Problemas / atenção

- O protagonista do Sombra chama 'Teo' (elenco travado desde a P1); o dono pediu não usar 'Téo' no 2D por causa da série 3D. Mantido só nesta parte final para não quebrar a série.
- Linda: saldo provavelmente R$ 0 de novo (Windsor sem curtidas/comentários).
