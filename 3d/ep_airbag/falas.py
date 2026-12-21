# (quem, texto, pausa_depois_s) — TÉO EXPLICA: "Tem uma explosão no seu volante… e ela salva a sua vida?" (21/12/2026). FORMATO MURALHA (E0).
# Só a voz do Téo (Piper faber 0.88).
FALAS = [
 ("teo", "Tem uma explosão guardada no volante do seu carro… e ela salva a sua vida.", 0.15),        # 0 FATO CHOCANTE
 ("teo", "Sabe por quê?", 0.1),                                                                      # 1
 ("teo", "Numa batida, o carro para de repente. Mas o seu corpo continua indo pra frente.", 0.75),   # 2 problema (fracasso + rebobinar)
 ("teo", "Então um sensor sente essa freada, muito mais forte que qualquer freio.", 0.1),            # 3
 ("teo", "Esse é o acelerômetro!", 0.15),                                                            # 4
 ("teo", "Ele manda uma faísca pro volante, e um pozinho vira gás na hora.", 0.1),                   # 5
 ("teo", "Esse é o gerador de gás!", 0.15),                                                          # 6
 ("teo", "E o airbag infla a trezentos quilômetros por hora. Mais rápido que você pisca.", 0.15),    # 7
 ("teo", "Mas um saco duro desses seria igual bater numa parede.", 0.75),                            # 8 fracasso + rebobinar
 ("teo", "Então ele tem furinhos atrás, e vai esvaziando enquanto segura você.", 0.1),               # 9
 ("teo", "Esses são os furos de ventilação.", 0.15),                                                 # 10
 ("teo", "É por isso que, depois da batida, sai aquela fumaça branca. Não é fogo. É talco, pra bolsa não colar.", 0.15), # 11
 ("teo", "E sim, dá vontade de espirrar.", 0.2),                                                     # 12 piada
 ("teo", "Uma explosão no volante, mais rápida que uma piscada. É ela que segura você.", 0.2),        # 13 RECAP (volta ao fato)
 ("teo", "Me segue aí, que sexta tem outra.", 0.5),                                                        # 14
]
PIPER = lambda t: t.replace('…', ',').replace('airbag', 'érbégui')
