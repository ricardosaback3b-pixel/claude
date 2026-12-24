# (quem, texto, pausa_depois_s) — SÉRIE "Toque de Silêncio" PARTE 3/3 FINAL (roteiro 3d/historias/toque-de-silencio-p3.md). MODELO 2.
# 'gancho' = 1ª frase na voz ElevenLabs (3d/audio/toque-de-silencio-p3-gancho.mp3). 'hic' = SOLUÇO (3d/audio/toque-hic.wav, no som.py).
FALAS = [
 ("gancho", "Dentro do galpão, tinha mil pessoas dançando... sem som nenhum.", 0.3),
 ("teo", "Anteriormente: o caminhão me levou, e a Bia me chamou.", 0.3),
 ("bia", "Bem-vindo à festa do silêncio!", 0.25),
 ("teo", "Era a Bia. De confete no cabelo.", 0.25),
 ("teo", "Todo mundo que era levado vinha pra cá. Uma festa de fone de ouvido.", 0.25),
 ("teo", "Lá fora, silêncio. Aqui dentro, música alta.", 0.3),
 ("teo", "Mas por quê?", 0.45),
 ("teo", "Por causa do bebê do prefeito.", 0.3),
 ("teo", "Ele só queria que o bebê dormisse. Então, quem fazia barulho ganhava festa, longe do berço.", 0.25),
 ("teo", "O caminhão não prendeu ninguém. Ele dava carona.", 0.3),
 ("teo", "E por que ninguém contava?", 0.2),
 ("bia", "Se todo mundo soubesse, todo mundo ia fazer barulho de propósito!", 0.25),
 ("teo", "Eu ia bater panela todo dia.", 0.3),
 ("teo", "Por isso a Bia não falava comigo. Ela prometeu guardar o segredo.", 0.3),
 ("teo", "Aí...", 0.1),
 ("hic", "HIC!", 0.3),
 ("teo", "Todo mundo parou e olhou pra mim.", 0.3),
 ("teo", "A Bia gravou o meu soluço e botou na música.", 0.2),
 ("hic3", "HIC-HIC-HIC", 0.1),
 ("teo", "O bebê do prefeito dormiu no ritmo do meu soluço.", 0.25),
 ("teo", "E o prefeito mudou a regra: toda sexta, festa de fone pra cidade inteira. Sem caminhão.", 0.3),
 ("teo", "E a Bia voltou a falar comigo.", 0.3),
 ("teo", "Nessa cidade, quem faz barulho... ganha uma festa.", 0.4),
]
# ajustes só de pronúncia para o Piper (o texto da legenda continua igual ao roteiro)
_P = {"O bebê do prefeito dormiu no ritmo do meu soluço.": "O bebê do prefeito dormiu, no ritmo do meu soluço."}
PIPER = lambda t: _P.get(t, t)
