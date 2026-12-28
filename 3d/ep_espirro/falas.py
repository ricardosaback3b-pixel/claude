# (quem, texto, pausa_depois_s) — "Nessa cidade, todo espirro te troca de lugar" (roteiro 3d/historias/espirro-que-troca.md). MODELO 1, uma parte.
# 1ª fala: ElevenLabs recusou em 28/12 (fila grátis ocupada, nada cobrado) -> voz do Téo.
# ('atchim', n) = o MESMO arquivo audio/espirro-atchim.wav (bordão); ('atchim_caio', 1) = o mesmo arquivo com o ajuste de voz do Caio.
FALAS = [
 ("atchim_caio", 1, 0.1),                                                         # 0,0 s: o Caio espirra no ônibus (só som)
 ("teo", "Nessa cidade, todo espirro te troca de lugar.", 0.25),                 # R1
 ("teo", "Na hora, com a última pessoa em quem você encostou.", 0.3),             # R2
 ("teo", "A Lili, minha irmã, dança em dez minutos.", 0.25),                      # R3
 ("teo", "Eu prometi a primeira fila... e meu nariz começou a coçar.", 0.3),      # R4
 ("caio", "Mano, eu nem tenho carta!", 0.3),                                      # R5
 ("teo", "De manhã, a vó Zezé, de gripe, me deu um abraço.", 0.25),               # R6
 ("zeze", "Eu nunca vi a minha Lili dançar.", 0.3),                                     # R7
 ("teo", "E ela mora do outro lado da cidade.", 0.25),                            # R8
 ("teo", "Eu tentei dar a mão pro vizinho do lado.", 0.2),                            # R9
 ("teo", "Ninguém encosta em quem tá fungando.", 0.3),                            # R10
 ("teo", "Se eu espirrar, eu vou parar no sofá da vó.", 0.25),                    # R11
 ("teo", "Então eu fiz o óbvio: segurei.", 0.25),                                 # R12
 ("teo", "Errado. Espirro segurado volta em três.", 0.3),                           # R13
 ("atchim", 1, 0.1), ("teo", "Sofá da vó.", 0.2),                                 # R14
 ("atchim", 1, 0.1), ("teo", "Teatro.", 0.2),                                     # R15
 ("atchim", 1, 0.1), ("teo", "O sofá de novo.", 0.3),                               # R16
 ("teo", "E toda vez que eu espirrava, a vó caía na minha cadeira.", 0.25),                  # R17
 ("zeze", "Volta, Téo! O lugar é teu!", 0.3),                                     # R18
 ("teo", "Um minuto. Eu cheirei a pimenta da vó.", 0.25),                         # R19
 ("atchim", 1, 0.1), ("teo", "Primeira fila, com a pimenta na mão.", 0.3),        # R20
 ("teo", "A cortina abriu. A vó me ligou pra ver de longe.", 0.25),               # R21
 ("teo", "A imagem tava travando.", 0.3),                                         # R22
 ("teo", "Aí eu entendi: essa cadeira valia mais pra ela.", 0.3),                 # R23
 ("teo", "Eu cheirei a pimenta. De propósito.", 0.35),                               # R24
 ("atchim", 1, 0.35),                                                             # R25 (dourado)
 ("teo", "A vó caiu na primeira fila, bem na hora do giro.", 0.25),            # R26
 ("lili", "Vó, você veio!", 0.3),                                                 # R27
 ("teo", "E eu, no sofá dela, comendo bolo, vendo pelo celular.", 0.35),          # R28
 ("teo", "Nessa cidade, todo espirro te troca de lugar. O meu levou a vó pro lugar certo.", 0.6),  # R29
]
# ajustes só de pronúncia para o Piper (a legenda continua igual ao roteiro)
_P = {
 "De manhã, a vó Zezé, de gripe, me deu um abraço.": "De manhã, a vó, Zezé, de gripe, me deu um abraço.",   # sem as vírgulas sai "a voz exer"
}
PIPER = lambda t: _P.get(t, t).replace('-', ' ')
