# (quem, texto, pausa_depois_s) — TÉO EXPLICA: "Os motores apagaram... e o avião não caiu" (18/12/2026). FORMATO MURALHA (E0).
# Só a voz do Téo (Piper faber 0.88).
FALAS = [
 ("teo", "Os dois motores desse avião apagaram a dez quilômetros de altura… e o avião voou mais cento e vinte quilômetros.", 0.15),  # 0 FATO CHOCANTE
 ("teo", "Sabe por quê?", 0.1),                                                                    # 1
 ("teo", "Motor não segura avião. Ele só empurra pra frente.", 0.1),                                  # 2
 ("teo", "Quem segura é a asa. Ela joga o ar pra baixo, e o ar empurra ela pra cima.", 0.1),     # 3
 ("teo", "Essa é a sustentação.", 0.15),                                                          # 4
 ("teo", "Mas, sem o empurrão do motor, o avião vai perdendo velocidade.", 0.75),                 # 5 (fracasso + rebobinar)
 ("teo", "Então o piloto abaixa o nariz e troca altura por velocidade, igual bicicleta na descida, sem pedalar.", 0.1), # 6
 ("teo", "Esse é o voo planado.", 0.1),                                                           # 7
 ("teo", "A cada quilômetro que ele desce, anda mais de dez pra frente.", 0.15),                  # 8
 ("teo", "Mas, sem motor, também falta energia pros controles.", 0.75),                           # 9 (fracasso + rebobinar)
 ("teo", "Então sai da barriga uma hélice pequena, que gira com o vento e gera energia.", 0.1),   # 10
 ("teo", "Essa é a turbina de ar de impacto.", 0.15),                                             # 11
 ("teo", "É por isso que, em dois mil e um, um avião sem combustível planou até uma ilha nos Açores. E todo mundo sobreviveu.", 0.15), # 12
 ("teo", "E não, ninguém precisou descer pra empurrar.", 0.2),                                    # 13 piada
 ("teo", "Motor apagado não faz o avião cair. Ele vira um planador gigante.", 0.2),                  # 14 RECAP (volta ao fato)
 ("teo", "Me segue, que segunda tem outra.", 0.5),                                                    # 15
]
PIPER = lambda t: t.replace('…', ',')
