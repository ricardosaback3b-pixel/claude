# EQUIPE: como um agente passa o trabalho para o outro

Pedido do dono (22/12/2026): "um agente que saiba de tudo sobre o que ele faz, e aí o outro que veja do zero, sem saber o que já tem, sem ser a mesma pessoa, que ela avalie, aí ela passa para outra".

## Onde vale
PILOTO: tarefa "Conto · Produzir e revisar (v2)", a partir de qua 23/12/2026. Nas outras tarefas ainda não vale: siga o texto delas. O dono decide quando aumentar.

## Quem é quem
A sessão da tarefa é o DIRETOR (dono, 22/12: "o diretor ele passa pra eles as tarefas"): leia `.claude/agents/diretor.md` e assuma esse papel. O diretor não escreve, não produz e não aprova. Ele chama cada agente com a ferramenta Agent e este pedido:
"Leia /home/claude/claude/.claude/agents/<nome>.md inteiro e assuma esse papel. Tarefa: <o que fazer>. Arquivos: <caminhos>. Não publique nada e não mexa em tarefas agendadas."
- Se os agentes do time já aparecerem na ferramenta Agent, use o próprio nome em subagent_type (ex.: "roteirista"); se não aparecerem, use "general-purpose" com o manual do agente.
- Em `description`, comece pelo nome do agente (ex.: "Roteirista: conto de hoje"), para o dono reconhecer quem é.
- Chame UM por vez, com run_in_background false. Se ele for para segundo plano mesmo assim, espere a resposta com sleep de até 4 minutos por vez. Nunca encerre a tarefa com agente trabalhando.
- São sempre as mesmas pessoas (dono, 22/12: "eu quero que sejam 17 agentes, 17 pessoas, não ficar mudando a pessoa toda hora"). Cada uma lê o próprio caderno em `.claude/agent-memory/<nome>/MEMORY.md` antes de começar e anota o que aprendeu ao terminar. Nunca invente agente novo.
- Quem fez nunca avalia. O revisor é sempre o revisor, com a experiência do caderno, mas olha cada vídeo do zero: não conte a ele quem fez, o que mudou nem o que já deu errado.
- Um agente recebe caminhos de arquivo, não a sua opinião.

## Passagem do conto
| Etapa | Agente | Recebe | Entrega |
|---|---|---|---|
| 1 | roteirista | a ficha de hoje e as regras de contos do AGENTE.md | roteiro final em historias/<slug>/historia.json |
| 2 | revisor, só do texto | APENAS as falas numeradas, sem ficha nem explicação | o que entendeu da história, onde se perdeu, o que cortaria |
| 3 | roteirista (só se a etapa 2 achou confusão) | a lista da etapa 2 | roteiro corrigido |
| 4 | produtor-2d | o roteiro final | vídeo, capa, versoes.unica preenchida, ficha "produzido" |
| 5 | revisor | APENAS os caminhos do vídeo, da capa e da legenda; o roteiro, só depois da primeira impressão | APROVADO ou REPROVADO, com lista |

A etapa 2 gasta pouco: o revisor lê só o texto e não precisa abrir vídeo nem fazer a parte técnica.

## Reprovou? Volta para quem errou
| Defeito | Volta para |
|---|---|
| história confusa, fala ruim | roteirista, depois produtor-2d |
| pronúncia, volume, música | sonoplasta, depois produtor-2d |
| cenário, rosto, corte, legenda na tela | produtor-2d |
| capa | capista |
Mande a lista exata, com os segundos. Conserte só o trecho. Depois, outro revisor avalia. No máximo 2 voltas. Se ainda houver defeito que reprova (não se entende, rosto quebrado, som ausente, fala trocada), marque "reprovado" com o motivo; se sobrou só coisa pequena, aprove e diga o que ficou.

## Para ninguém esquecer nada
Depois de cada etapa, o diretor acrescenta em fabrica/<data>/1452-passagem.md: etapa, agente, hora, o que entregou, o que achou e para quem passou. Os defeitos e a solução vão numa linha em skills/viral-predictor/APRENDIZADOS.md > "Registro". Commit e push a cada etapa: se a sessão cair, a próxima continua da última linha.

## Limites
- O horário manda. Passou das 13:20 sem aprovação: pare as voltas e fique com a melhor versão que não tenha defeito que reprova.
- Ferramenta Agent indisponível ou agente que falhou 2 vezes: faça a etapa você mesmo e escreva "SEM AGENTE SEPARADO" na passagem e no resumo.
- Só depois do APROVADO o diretor muda a ficha para "aprovado" e confere no GitHub. Quem posta continua sendo a tarefa "Conto · Publicar (v2)".
- Resumo final para o dono: título, quem fez cada etapa, o que o revisor achou, o que foi consertado e se ficou aprovado.
