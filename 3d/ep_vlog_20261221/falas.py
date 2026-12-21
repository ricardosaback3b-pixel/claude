# (quem, texto, pausa_depois_s) — Vlog do Prédio 21/12/2026: HISTÓRIA "A voz de esquilo" (formato historia-predio, regra V0)
# quem: teo | teoz (Téo com voz de esquilo) | exp (agente do Téo Explica) | cart (cartazista) | dir (diretor do set) | sono (agente da voz, dorminhoco)
FALAS = [
 ("teo", "Em dez minutos eu gravo... e a minha voz virou isso:", 0.15),   # 0  gancho em 0,0 s
 ("teoz", "Oi, gente!", 0.45),                                                    # 1
 ("teo", "Eu gravo toda segunda no set do Prédio Claude.", 0.1),                  # 2  R1/R2
 ("teo", "Aqui, cada sala tem um agente que faz uma parte dos meus vídeos.", 0.1), # 3
 ("teo", "E um deles faz a minha voz.", 0.35),                                     # 4  mesa vazia "VOZ"
 ("teo", "Subi correndo pro sexto andar.", 0.1),                                           # 5  elevador
 ("teo", "O elevador nunca foi tão devagar.", 0.2),                                # 6
 ("teo", "O agente que explica tudo me olhou...", 0.1),                            # 6
 ("exp", "Isso eu explico... em vinte minutos.", 0.3),                             # 7
 ("teoz", "Eu tenho oito!", 0.3),                                                  # 8
 ("teo", "Ele começou a explicar mesmo assim.", 0.3),                              # 9
 ("teo", "A moça dos cartazes foi pior.", 0.1),                                    # 9
 ("cart", "Já fiz o cartaz! O Téo Esquilo!", 0.3),                                   # 10
 ("teoz", "Não!", 0.3),                                                            # 12
 ("teo", "E aí, o pior de todos:", 0.1),                                           # 13
 ("dir", "Ô Téo! O set fica pronto em cinco minutos!", 0.35),                        # 12
 ("teo", "Eu me escondi na sala de descanso.", 0.1),                               # 13
 ("teo", "Nem o videogame ajudou.", 0.1),                                       # 16
 ("teo", "Fiquei do lado de um agente que dorme desde ontem.", 0.3),                      # 17
 ("teo", "Era o fim. Eu ia gravar com voz de esquilo.", 0.5),                         # 15 ponto baixo
 ("teo", "Foi aí que eu vi o notebook na barriga dele.", 0.1),                     # 16 virada
 ("teo", "Ele dormiu com o dedo... no botão da minha voz.", 0.3),                  # 17
 ("teoz", "Acorda, acorda!", 0.3),                                                         # 18
 ("sono", "Hã? Ah... foi mal.", 0.35),                                             # 19 clique
 ("teo", "Testando... Voltou!", 0.3),                                              # 24
 ("teo", "Aí eu desci correndo pra gravar.", 0.1),                                          # 25
 ("dir", "Gravando!", 0.3),                                                        # 26
 ("teo", "Gravei com um segundo sobrando.", 0.2),                                  # 21
 ("teo", "Agora, toda segunda, alguém acorda ele antes de mim.", 0.3),             # 28 fecho
 ("teo", "E o cartaz do Téo Esquilo? Ela guardou de lembrança.", 0.4),             # 29
 ("teo", "Você quer ver esse prédio trabalhando agora, ao vivo? Link na bio.", 0.2),    # 23 link na bio
]
PIPER = lambda t: t.replace('Link na bio', 'Línque na bío').replace('Téo', 'Téo').replace('Hã?', 'Hã?')
