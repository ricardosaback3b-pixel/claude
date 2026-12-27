# (quem, texto, pausa_depois_s) — "Nessa cidade, ninguém enxerga as cores" (roteiro 3d/historias/cidade-sem-cor.md). MODELO 2, uma parte.
# 1ª fala: ElevenLabs recusou em 27/12 (fila grátis ocupada) -> voz do Téo.
FALAS = [
 ("teo", "Nessa cidade, ninguém enxerga as cores: elas ficam presas neste pote.", 0.3),   # 1
 ("teo", "E a Flora, minha melhor amiga, muda de cidade amanhã sem nunca ter visto o próprio cabelo laranja.", 0.3),  # 2
 ("teo", "Só o guardião do pote enxerga colorido, e esse ano o guardião sou eu.", 0.3),     # 3
 ("teo", "Tinta nova não adianta: o seu Jairo pintou a casa de azul, e secou cinza.", 0.3), # 4
 ("teo", "E ele usa meia roxa há trinta e um anos, sem saber.", 0.3),                      # 5
 ("teo", "Ninguém me conta por que só um pode ver.", 0.3),                                 # 6
 ("teo", "Na última noite, levei o pote escondido até a janela da Flora.", 0.3),           # 7
 ("teo", "Abri a tampa sozinho, e o cabelo dela acendeu laranja!", 0.3),                   # 8
 ("teo", "Por três segundos. Depois, cinza de novo.", 0.3),                                # 9
 ("flora", "Téo, o que foi isso?", 0.3),                                                 # 10
 ("teo", "E a rua inteira viu o clarão.", 0.3),                                            # 11
 ("teo", "No fundo do pote vazio, tinha um bilhete.", 0.3),                                # 12
 ("teo", "Duas palavras: abrir junto.", 0.4),                                              # 13 VIRADA
 ("teo", "O pote nunca foi pra um só guardar.", 0.3),                                      # 14
 ("teo", "Eu chamei a rua toda pra praça, e cada um pôs a mão na tampa.", 0.3),               # 15
 ("jairo", "Se não der nada, eu volto pra cama.", 0.3),                                    # 16
 ("teo", "A gente girou junto.", 0.3),                                                     # 17
 ("teo", "A cor subiu e caiu primeiro no cabelo da Flora.", 0.3),                          # 18
 ("flora", "É laranja mesmo!", 0.3),                                                       # 19
 ("teo", "Depois, o céu, as casas e a meia roxa do seu Jairo.", 0.3),                      # 20
 ("jairo", "Meia roxa?! Trinta e um anos!", 0.3),                                               # 21
 ("teo", "A Flora se mudou com o cabelo mais laranja da estrada.", 0.3),                   # 22
 ("teo", "Nessa cidade, ninguém enxergava as cores. Faltava abrir junto.", 0.3),           # 23
]
# ajustes só de pronúncia para o Piper (a legenda continua igual ao roteiro)
_P = {
 "Duas palavras: abrir junto.": "Duas palavras: abrir, junto.",          # sem a vírgula sai "abri junto"
 "E ele usa meia roxa há trinta e um anos, sem saber.": "E ele usa meia rôxa há trinta e um anos, sem saber.",  # "roxa" saía com o aberto ("rocha")
 "Depois, o céu, as casas e a meia roxa do seu Jairo.": "Depois, o céu, as casas e a meia rôxa do seu Jairo.",
 "Meia roxa?! Trinta e um anos!": "Meia rôxa?! Trinta e um anos!",
}
PIPER = lambda t: _P.get(t, t).replace('-', ' ')
