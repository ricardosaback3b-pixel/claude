# Caderno do agente produtor-3d

Só este agente usa. Regras de uso: seção "Seu caderno" do manual dele.

## O que o dono já decidiu (nunca apagar; regra nova dele entra aqui)
- Téo com o visual original; recusou o redesenho. (5/12)
- Câmera não pode ficar colada no personagem; enquadrar como nas referências. (30/11)
- Bordas arredondadas e cidade ficam como estão. (30/11)
- Modelo 2: braço colado ao corpo, em 3 peças, movimento fluido, roupa e cabelo detalhados, lanterna suave. (8/12)
- Quadro piscando: prevenir na hora de fazer e sempre corrigir. (1/12)
- E se…? no estilo da Cidade Dividida; nada de boneco genérico "todo estranho". (16/12)
- Personagem ou parte do corpo fora do lugar tem que ser consertado antes de entregar. (21/12)

## Lições
- 01/12/2026 · Render com concurrency 2 quebrou cerca de 8% dos quadros. → Sempre 1.
- 16/12/2026 · O dono rejeitou o boneco genérico do kit. → E se…? é com o Téo do Modelo 2.
- 22/12/2026 · Primeiro plano era uma chapa cinza sem leitura. → Mostrar o objeto inteiro e em ação no primeiro quadro.
- 22/12/2026 · Toque P2: fone citado na fala não aparecia, placa cortada na borda, relógio cobrindo outra placa. → Conferir na folha todo objeto que a fala cita.
- 24/12/2026 · Toque P3: na folha, 9 planos com câmera dentro de casa (Town: casas em x 7–15) ou atrás de figurante. → Na Town, câmera com |x| < 6; na multidão, esconder quem fica na linha da câmera (festa({hide})); close com cu dist ≥ 1,4; dois R6 lado a lado a ≥ 3,0 de distância, senão os braços se cruzam.
- 25/12/2026 · Cubo: luz fluorescente piscando em código virou 14 quadros trocados pelo limpar_quadros (pequenos congelamentos). → Luz de cena com brilho constante; piscar só no flash protegido. No 9:16, várias salas lado a lado ficam miúdas: empilhar na vertical. CharR6 `sit` só dobra as pernas: sentado no chão = pos y −1,08.
- 27/12/2026 · Cor: cidade cinza com cor só no pote saiu com camada CSS backdrop-filter grayscale + máscara com furos projetados do 3D (funciona no swangle, render 25 min). Folha 1 teve ~20 planos ilegíveis (câmera colada, cu com ângulo errado = nuca, touca cobrindo rosto, aditivo virando branco). → cu(a) = rotY do personagem; centro de chapéu/cone ≥ topo da cabeça + metade da altura; nada de AdditiveBlending em várias camadas coloridas; papel/placa: distância ≥ largura/(2·tan(fov/2)·0,56).
- 28/12/2026 · Espirro (Modelo 1): folha 1 com closes colados (câmera a 2,3 do rosto) e placa/poste entre câmera e rosto; celular vibrando em código (sin(t·50)) foi pego pelo limpar_quadros (12 quadros). Char ganhou sit/nose/skirt/scarf/shoes/redNose em Scene.tsx; render 20 min. → Close no Char = câmera a ≥ 4,3 do rosto; cortina/placas como plano de um lado só (câmera atrás delas enxerga através); tremida de objeto ≤ 1 px por quadro ou janela em --proteger.
- 28/12/2026 · Espirro volta 1: pele do Téo variou de 190,87,42 a 233,177,110 conforme a luz (toon), revisor 6/10. → TEO com flatSkin (MeshBasicMaterial na pele, Scene.tsx) dá #b9774f em toda cena; medir a pele de cada plano antes de entregar.
- 29/12/2026 · Vila (Modelo 2): CharR6 ganhou flatSkin (pele fixa 185,119,79 em todo plano) e rosto "whistle"; folha 1 teve placas cortadas porque o texto passava da largura do canvas (labelTex agora encolhe a fonte) e closes cu dist 1,5 só com cabeça. → No R6, close com cu dist ≥ 1,9; luz-chave do lado da câmera; render 70 s com sombras = 18 min.
