# (quem, texto, pausa_depois_s) — "Nessa cidade, quem atravessa perde a voz" (roteiro 3d/historias/vila-da-cerca.md). MODELO 2, uma parte, 24 falas.
# 1ª fala: ElevenLabs recusou em 29/12 (fila grátis ocupada, nada cobrado) -> voz do Téo.
# Assobio (Juca/Téo) e sino PLÉM entram no som.py (3d/audio/vila-assobio.wav e vila-sino-plem.wav).
FALAS = [
 ("teo", "Nessa cidade, quem passa dos postes amarelos perde a voz.", 0.25),               # 1
 ("teo", "E o xarope de tosse da vó Dita só tem do outro lado.", 0.3),                     # 2
 ("teo", "Na primeira vez, você volta assobiando por um dia. Na segunda, pra sempre.", 0.3),  # 3
 ("teo", "Ninguém passa escondido: pisou na linha, o sino toca e os anciãos chegam.", 0.3),    # 4
 ("teo", "A vó canta comigo toda noite. Agora, ela só tosse.", 0.35),                      # 5 (tosse no som)
 ("teo", "O seu Juca atravessou e voltou pedindo pão assobiando. E ganhou bolo de fubá.", 0.6), # 6 (assobio do Juca na pausa)
 ("teo", "Mesmo assim, de madrugada, eu tentei.", 0.3),                                    # 7
 ("teo", "Plém. O sino tocou.", 0.3),                                                      # 8: o "Plém." é o próprio sino (Piper não diz a palavra), Téo diz "O sino tocou."
 ("abilio", "Toma um chazinho, menino. É pra acalmar.", 0.3),                                # 9
 ("teo", "De manhã, eu só assobiava.", 0.75),                                              # 10 (assobio do Téo na pausa)
 ("teo", "A vó caiu na risada e tossiu mais.", 0.3),                                          # 11
 ("teo", "Mais uma vez, e era pra sempre.", 0.4),                                          # 12
 ("teo", "Só que tinha uma coisa estranha.", 0.3),                                         # 13 re-gancho
 ("teo", "Toda quinta, os anciãos voltavam da reunião cheirando a pipoca.", 0.25),         # 14
 ("teo", "Mas pipoca não dá no mato.", 0.3),                                                   # 15
 ("teo", "Na quinta, eu fui atrás. O seu Abílio segurou o sino, e todos passaram.", 0.35), # 16
 ("teo", "Do outro lado, nada de monstro: uma cidade normal, com farmácia e pipoqueiro.", 0.3), # 17
 ("teo", "E eu falava normal. Quem tirava a voz era o chá.", 0.35),                        # 18
 ("abilio", "A gente só queria que ninguém fosse embora.", 0.35),                          # 19
 ("teo", "Fica sussa, seu Abílio. Quem tem a vó Dita sempre volta.", 0.35),                # 20
 ("teo", "E a vila abriu um portão nos postes.", 0.3),                                     # 21
 ("teo", "E a vó voltou a cantar. Comigo.", 0.25),                                         # 22
 ("dita", "Lá-lá-lá!", 0.6),     # assobio do Juca na pausa                                                               # 23
 ("teo", "Quem passa dos postes amarelos, agora, volta cantando.", 0.6),                   # 24
]
# ajustes só de pronúncia para o Piper (a legenda continua igual ao roteiro)
_P = {
 "Lá-lá-lá!": "Lá, lá, lá!",
 "Toma um chazinho, menino. É pra acalmar.": "Tome um chazinho, menino. É pra acalmar.",   # "Toma" no começo sai "Como"
 "Plém. O sino tocou.": "O sino tocou.",
 "Na primeira vez, você volta assobiando por um dia. Na segunda, pra sempre.": "Na primeira vez, você volta, assoviando, por um dia. Na segunda, pra sempre.",
 "De manhã, eu só assobiava.": "De manhã, eu só assoviava.",
}
PIPER = lambda t: _P.get(t, t).replace('-', ' ')
