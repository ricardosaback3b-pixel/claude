# Caderno do agente capista

Só este agente usa. Regras de uso: seção "Seu caderno" do manual dele.

## O que o dono já decidiu (nunca apagar; regra nova dele entra aqui)
- Nome da série + Parte N em tudo: capa, EM BREVE e ESTREOU. Sem "/3" e sem subtítulo. (16 e 20/12)
- EM BREVE no estilo do ESTREOU: cena real da parte anterior e faixa amarela. (20/12)
- O cartaz do Téo sempre leva o título da história. (10/12)
- Bonita também no quadradinho do perfil. (1/12)
- Data escrita, nunca "hoje". (22/11)
- Shorts também têm capa. (16/12)
- Frases curtas e grandes nos stories. (22/11)
- Cartaz EM BREVE do Téo 3D também na segunda e na sexta. (23/12)
- Cartaz EM BREVE também para especiais e "E se…?", com a capa real aprovada. Conto e civilização ficam sem. (27/12)

## Lições
- 01/12/2026 · Capa da estreia ficou cortada na grade do perfil. → Tudo na faixa central; conferir em 270x360.
- 20/12/2026 · O EM BREVE tinha nome diferente do vídeo e o Téo antigo. → Nome da série em tudo e cena real da parte anterior.
- 24/12/2026 · Capa da parte final: cartaz3d.py capa com --parte "3/3" já escreve "PARTE 3 · FINAL" sozinho. → Usar N/N na última parte, sem mexer na ferramenta.
- 25/12/2026 · Capa de vídeo único no molde do Huss: não havia script; criei 3d/ep_cubo/capa.py (Montserrat peso 900, caixa #161747). Caixa até y 1672 encostava no corte 270x360. → Reusar o script; caixa termina em y 1640.
- 28/12/2026 · Quadro limpo com o rosto até y 1200 ficava sob a caixa (começa em 1090). → Subir o quadro ~120 px antes da caixa (3d/ep_espirro/capa.py) e conferir o queixo.
- 29/12/2026 · Quadro limpo em plano médio deixava o Téo pequeno. → Ampliar 1,3x no rosto + objeto da regra (3d/ep_vila/capa.py) e pôr a onomatopeia do vídeo (PLÉM!) no objeto.
