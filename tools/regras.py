"""Entrega a um especialista o caderno dele e TODAS as regras da área dele (sem ler os manuais inteiros).

Uso: python3 tools/regras.py <agente> [formato ...]   formatos: teo3d explica vlog ese heroi conto civilizacao explicativo especial serie
     python3 tools/regras.py --conferir            acusa seção de regra sem dono ou nome que mudou
As regras continuam nos arquivos originais; aqui só se diz de quem é cada seção."""
import json, os, re, subprocess, sys, tempfile
import rh
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D3 = {'teo3d', 'explica', 'vlog', 'ese', 'heroi'}; KIT = {'explicativo', 'especial'}; M2 = {'conto', 'civilizacao', 'serie'}
D2 = KIT | M2; TODOS = D3 | D2
# nomes que as fichas usam
APELIDO = {'votacao': 'serie', 'continua': 'serie', 'meta': 'serie', 'e_se': 'ese', 'heroi-edit': 'heroi'}
rot, som, p3, p2, cap, rev, est, pub, com, ana, fis = 'roteirista sonoplasta produtor-3d produtor-2d capista revisor estrategista publicador comentarios analista fiscal'.split()
# (arquivo, começo do título da seção, agentes, formatos). '' = o topo do arquivo, antes do 1º título.
MAPA = [
 ('AGENTE.md', '', {rot, p2, rev}, D2), ('AGENTE.md', 'Arquivos', {p2}, M2), ('AGENTE.md', 'Elenco salvo', {rot, p2, som}, M2),
 ('AGENTE.md', 'Estilos de personagens', {est, rot, p2, rev}, M2), ('AGENTE.md', 'Coerência entre partes', {rot, rev}, {'serie'}),
 ('AGENTE.md', 'Responder antes de apurar', {com, pub}, {'serie'}), ('AGENTE.md', 'Votação', {rot, com, pub}, {'serie'}),
 ('AGENTE.md', 'Formato do roteiro', {rot, p2}, M2), ('AGENTE.md', 'Vozes e falas', {rot, som, p2}, M2), ('AGENTE.md', 'Capa', {cap, rev}, M2),
 ('AGENTE.md', 'Legenda do post', {rot, pub}, {'serie'}), ('AGENTE.md', 'Para não perder alcance', {pub, com, est}, TODOS), ('AGENTE.md', 'Limites', {pub, com, rev, est}, TODOS),
 ('AGENTE.md', 'Textos na tela', {p2, rev}, M2), ('AGENTE.md', 'Trava do elenco', {est, rot, p2, som, rev}, M2), ('AGENTE.md', 'Cenários (30', {p2, rot}, M2),
 ('AGENTE.md', 'Cenário, zoom', {p2, rev}, M2), ('AGENTE.md', 'Cortes rápidos', {rot, p2, rev}, M2), ('AGENTE.md', 'Erros de geração', {p2, p3, rev}, TODOS),
 ('AGENTE.md', 'Alerta e urgência', {rot, p2, rev}, M2), ('AGENTE.md', 'Regras dos virais', {rot, est, rev}, M2), ('AGENTE.md', 'Final feliz', {rot, rev}, {'serie'}),
 ('AGENTE.md', 'Referências virais novas', {rot, est}, M2), ('AGENTE.md', 'Histórias de META', {rot, est, com}, {'serie'}), ('AGENTE.md', 'Anteriormente', {rot, p2, rev}, {'serie'}),
 ('AGENTE.md', 'Contos de uma parte', {est, rot, p2, rev}, {'conto'}), ('AGENTE.md', 'Cronograma semanal', {est, fis}, TODOS),
 ('AGENTE.md', 'Vídeo teste', {'espiao', est, rot, p2, p3, rev, pub, ana, fis}, KIT | {'ese', 'civilizacao'}), ('pesquisa/TESTES.md', '', {'espiao', est, ana}, KIT | {'ese', 'civilizacao'}),
 ('AGENTE.md', 'Histórias de civilização', {est, rot, p2, rev}, {'civilizacao'}), ('AGENTE.md', 'Contexto antes do pedido', {rot, rev}, {'serie'}),
 ('AGENTE.md', 'Regras de estilo dos virais (V1', {rot, p2, rev}, M2), ('AGENTE.md', 'Regras de estilo V8', {rot, p2, p3}, TODOS),
 ('AGENTE.md', 'Regras de estilo dos virais V14', {est, rot, p2, p3, com}, TODOS), ('AGENTE.md', 'Formatos novos', {est, p2}, KIT | {'ese'}),
 ('AGENTE.md', 'Calendário (estado', {est, fis}, TODOS), ('AGENTE.md', 'VIRAL.md', {est}, KIT), ('AGENTE.md', 'Mapa: formato', {est, p2}, KIT),
 ('AGENTE.md', 'Regras que valem para os 3', {est, rot, som, p2, rev}, KIT | {'ese'}), ('AGENTE.md', 'E se…? com o Téo', {est, rot, p3, rev}, {'ese'}), ('AGENTE.md', 'E se…? (estrutura)', {rot, rev}, {'ese'}),
 ('AGENTE.md', 'Explicativo (kurz', {est, rot, p2, rev}, {'explicativo'}), ('AGENTE.md', 'Termos técnicos', {rot, rev}, {'explicativo', 'explica', 'especial'}),
 ('AGENTE.md', 'Construção em blocos', {est, rot, p2, rev}, KIT), ('AGENTE.md', 'Téo nos vídeos de blocos', {rot, som, p2, rev}, KIT), ('AGENTE.md', 'Especial (domingo', {est, rot, p2, rev}, {'especial'}),
 ('AGENTE.md', 'Ficha dos formatos', {est, p2}, KIT | {'ese'}), ('AGENTE.md', 'Partes finais rápidas', {est, rot, p2, rev}, {'serie'}), ('AGENTE.md', 'Rótulo de IA', {pub}, TODOS),
 ('3d/ESTILO.md', '', {cap, rot, p3, rev}, {'teo3d', 'ese', 'heroi'}), ('3d/ESTILO.md', 'Título travado', {est, rot, cap, rev}, {'teo3d', 'heroi'}), ('3d/ESTILO.md', 'Formato', {rot, rev}, {'teo3d'}),
 ('3d/ESTILO.md', 'REGRA EXPLICADA ANTES', {rot, rev, est}, TODOS), ('3d/ESTILO.md', 'Estrutura', {rot}, {'teo3d', 'vlog', 'heroi'}), ('3d/ESTILO.md', 'Imagem e montagem', {p3, rev}, D3),
 ('3d/ESTILO.md', 'Música', {som, rev}, {'teo3d', 'vlog', 'ese'}), ('3d/ESTILO.md', 'Medidas tiradas', {p3, rev}, {'teo3d'}), ('3d/ESTILO.md', 'Referências de poderes', {est, rot}, {'teo3d', 'heroi'}),
 ('3d/ESTILO.md', 'Regras tiradas das histórias do Custki', {rot, p3}, {'teo3d', 'heroi'}), ('3d/ESTILO.md', 'Temática', {est, rot, som}, {'teo3d', 'vlog'}), ('3d/ESTILO.md', 'Nível de detalhe', {rot, p3, rev}, {'teo3d', 'vlog', 'heroi'}),
 ('3d/ESTILO.md', 'Comentário mais curtido', {est, rot, p3}, {'teo3d'}), ('3d/ESTILO.md', 'Técnicas de atenção', {rot, p3}, {'teo3d', 'heroi', 'ese'}), ('3d/ESTILO.md', 'DOIS MODELOS', {est, rot, p3}, {'teo3d', 'ese'}),
 ('3d/ESTILO.md', 'MODELO 1', {p3, rev, rot}, {'teo3d', 'vlog', 'explica'}), ('3d/ESTILO.md', 'MODELO 2', {p3, rev, rot}, {'teo3d', 'ese', 'heroi'}), ('3d/ESTILO.md', 'REGRAS DAS HISTÓRIAS DO MODELO 2', {est, rot, rev}, {'teo3d'}),
 ('3d/ESTILO.md', 'TÉO EXPLICA', {est, rot, som, p3, cap, rev, ana}, {'explica'}), ('3d/ESTILO.md', 'VLOG DO PRÉDIO', {est, rot, som, p3, cap, rev}, {'vlog'}), ('3d/ESTILO.md', 'HISTÓRIA DE HERÓI', {est, rot, som, p3, rev}, {'heroi'}),
 ('3d/README.md', 'Protagonista', {rot, som, p3, cap, rev}, D3), ('3d/README.md', 'Tom das séries', {rot}, {'teo3d'}), ('3d/README.md', 'Como rodar', {som, p3}, D3), ('3d/README.md', 'Arquivos', {p3}, D3),
 ('3d/README.md', 'Modelo de produção', {som, p3}, D3), ('3d/README.md', 'Render 3D', {p3}, D3), ('3d/README.md', 'OBRIGATÓRIO depois', {p3, rev}, D3),
 ('skills/VIRAL.md', '', {est, ana}, TODOS), ('skills/VIRAL.md', '0. O QUE FUNCIONA', {est, rot, rev, ana, 'espiao'}, TODOS), ('skills/VIRAL.md', '1. Os 3', {rot, p3, p2, rev}, TODOS), ('skills/VIRAL.md', '2. O meio', {rot, p3, p2}, TODOS),
 ('skills/VIRAL.md', '3. Duração', {est, rot}, TODOS), ('skills/VIRAL.md', '4. Final', {rot, rev}, TODOS), ('skills/VIRAL.md', '5. O que NÃO', {est, rot}, TODOS), ('skills/VIRAL.md', '6. Capa', {cap, rev}, TODOS),
 ('skills/VIRAL.md', '7. Por ferramenta', {p2, rot}, D2), ('skills/VIRAL.md', '8. Nota viral', {rev}, TODOS),
 ('skills/MAPA-SKILLS.md', 'Como usar', {'diretor'}, TODOS), ('skills/MAPA-SKILLS.md', 'Skills de base', {'diretor'}, TODOS), ('skills/MAPA-SKILLS.md', 'Por tarefa', {'diretor'}, TODOS), ('skills/MAPA-SKILLS.md', 'Fábrica 1', {'diretor', est}, TODOS), ('skills/MAPA-SKILLS.md', 'Fábrica 2', {'diretor', p2}, D2), ('skills/MAPA-SKILLS.md', 'Fábrica 3', {'diretor', rev}, D2),
 ('skills/MAPA-SKILLS.md', 'Pesquisa', {'espiao'}, TODOS), ('skills/MAPA-SKILLS.md', 'Fechamento', {ana}, TODOS),
 *[('skills/MAPA-SKILLS.md', x, {'diretor'}, TODOS) for x in ('Conto ·', 'Téo 3D', 'Téo Explica ·', 'Vlog do', 'Fechamento', 'Pesquisa')],
 ('skills/MAPA-SKILLS.md', 'Por tipo', {est, p2, p3}, TODOS),
 ('skills/MAPA-SKILLS.md', 'Higgsfield', {rev}, TODOS), ('skills/MAPA-SKILLS.md', 'Skills que NÃO', {'diretor', 'espiao'}, TODOS),
 ('skills/MAPA-SKILLS.md', 'Jogos', {'diretor', 'criador-de-sites', 'auditor-de-sites'}, set()),
 ('skills/viral-predictor/APRENDIZADOS.md', '', {rev}, TODOS), ('skills/viral-predictor/APRENDIZADOS.md', 'Erros que', {rot, p3, p2, rev}, TODOS), ('skills/viral-predictor/APRENDIZADOS.md', 'O que deu nota alta', {rot, est, rev}, TODOS),
 ('skills/viral-predictor/APRENDIZADOS.md', 'Calibração', {rev, ana, est}, TODOS), ('skills/viral-predictor/APRENDIZADOS.md', 'Registro', {ana}, TODOS),
 ('pesquisa/ACHADOS.md', '', {'espiao', est, rot}, TODOS), ('pesquisa/ACHADOS.md', 'Ganchos', {'espiao', est, rot}, TODOS), ('pesquisa/ACHADOS.md', 'Téo 3D', {'espiao', est, rot}, D3),
 ('pesquisa/ACHADOS.md', 'Contos e civ', {'espiao', est, rot}, M2), ('pesquisa/ACHADOS.md', 'Explicativos', {'espiao', est, rot, p2, p3}, KIT | {'explica'}), ('pesquisa/ACHADOS.md', 'Algoritmo', {'espiao', est, ana, pub}, TODOS),
 ('APRENDIZADOS.md', '', {est, ana}, TODOS), ('APRENDIZADOS.md', 'O que funciona', {est, rot, ana, rev, 'espiao'}, TODOS), ('APRENDIZADOS.md', 'O que não funciona', {est, rot, ana, rev, 'espiao'}, TODOS), ('APRENDIZADOS.md', 'Hipóteses', {est, ana}, TODOS),
 ('APRENDIZADOS.md', 'TikTok', {ana, est}, TODOS), ('APRENDIZADOS.md', 'Testes a fazer', {est, rot, ana}, TODOS), ('APRENDIZADOS.md', 'Recomendações', {est, rot, som, p3, p2, ana}, TODOS), ('APRENDIZADOS.md', 'Ranking', {est, ana}, TODOS),
 ('APRENDIZADOS.md', 'Histórico', {ana}, TODOS), ('APRENDIZADOS.md', 'Referência: Custki', {rot}, {'teo3d'}),
]
# regra antiga, substituída por outra mais nova: ninguém segue, mas fica registrada aqui para não parecer esquecida
APOSENTADAS = {('AGENTE.md', x) for x in ('Várias histórias', 'Passo a passo de cada', 'Criar história')} | {('3d/README.md', x) for x in ('', 'Formato e estilo', 'Séries escritas')} | {('skills/MAPA-SKILLS.md', '')}
ARQS = list(dict.fromkeys(m[0] for m in MAPA))

def ler(arq):
    # cópia parcial do repositório (sparse) não tem todos os arquivos: busca no git o que faltar
    p = os.path.join(R, arq)
    if os.path.exists(p): return open(p, encoding='utf-8').read()
    return subprocess.run(['git', '-C', R, 'show', 'HEAD:' + arq], capture_output=True, check=True).stdout.decode('utf-8')

def secoes(arq):
    out = []
    bruto = re.sub(r'(?m)^> EQUIPE \(.*\n+', '', ler(arq))
    for p in re.split(r'(?m)^(?=#{2,3} )', bruto):
        m = re.match(r'#{2,3} (.*)', p); out.append((m.group(1) if m else '', p.strip()))
    return out

def bate(tit, chave):
    return tit == '' if chave == '' else tit.startswith(chave)

def conferir():
    ruim = 0
    for arq in ARQS:
        S = secoes(arq)
        for tit, _ in S:
            if not any(a == arq and bate(tit, c) for a, c in [(m[0], m[1]) for m in MAPA] + list(APOSENTADAS)):
                ruim += 1; print('SEM DONO:', arq, '·', tit[:80])
        for c in [m[1] for m in MAPA if m[0] == arq]:
            if not any(bate(t, c) for t, _ in S): ruim += 1; print('SUMIU:', arq, '·', c)
    print('regras: tudo com dono' if not ruim else f'regras: {ruim} para resolver'); return ruim

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    # todo agente passa por aqui: liga o verificador de senhas (tools/segredos.py) nesta cópia do repositório
    subprocess.run(['git', '-C', R, 'config', 'core.hooksPath', '.githooks'], capture_output=True)
    if sys.argv[1] == '--conferir': sys.exit(1 if conferir() else 0)
    ag = sys.argv[1]; fs = {APELIDO.get(x, x) for x in sys.argv[2:]}
    if not os.path.exists(os.path.join(R, '.claude/agents', ag + '.md')): sys.exit('agente desconhecido: ' + ag)
    if fs - TODOS: sys.exit('formato desconhecido: ' + ' '.join(fs - TODOS) + ' · use ' + ' '.join(sorted(TODOS)))
    o = [ler(f'.claude/agent-memory/{ag}/MEMORY.md'),
         '# REGRAS DA SUA ÁREA' + (' · ' + ' + '.join(sorted(fs)) if fs else '') + '\nRegra com data mais nova vale por cima da antiga.\n']
    if ag in rh.MEDIDA and fs & {'teo3d', 'heroi'}: o.insert(0, rh.estilo(json.loads(ler('rh.json')), ag))
    for arq in ARQS:
        for tit, txt in secoes(arq):
            if any(a == arq and bate(tit, c) and ag in ags and (not fs or fs & f) for a, c, ags, f in MAPA):
                o.append(f'<!-- {arq} -->\n{txt}\n')
    o.append('FIM DAS REGRAS')
    # vai para arquivo: na tela, texto longo é cortado sem aviso
    out = os.path.join(tempfile.gettempdir(), 'regras-' + '-'.join([ag] + sorted(fs)) + '.md')
    s = '\n'.join(o); open(out, 'w', encoding='utf-8').write(s)
    print(f'{out} · {s.count(chr(10)) + 1} linhas\nLeia esse arquivo com a ferramenta Read até a linha "FIM DAS REGRAS" (se vier em partes, continue).')
