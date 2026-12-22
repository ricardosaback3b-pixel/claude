"""Barra senha, chave ou token antes de ir para o GitHub (o repositório é público).

Uso: python3 tools/segredos.py          confere o que está pronto para o commit (o gancho .githooks/pre-commit chama sozinho)
     python3 tools/segredos.py --tudo   confere todos os arquivos de texto da versão atual
Alarme falso confirmado: escreva "segredo-falso" na mesma linha. Nunca mostra o segredo inteiro."""
import re, subprocess, sys
CHAVES = [('chave Anthropic/OpenAI', r'\bsk-[A-Za-z0-9_-]{20,}'), ('chave ElevenLabs/Stripe', r'\b[sr]k_(?:live_|test_)?[A-Za-z0-9]{24,}'),
          ('token do GitHub', r'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})'), ('chave Google', r'\bAIza[0-9A-Za-z_-]{35}'),
          ('chave AWS', r'\bAKIA[0-9A-Z]{16}\b'), ('token do Slack', r'\bxox[abprs]-[0-9A-Za-z-]{20,}'), ('token da Meta', r'\bEAA[0-9A-Za-z]{60,}'),
          ('token Hugging Face', r'\bhf_[A-Za-z0-9]{30,}'), ('chave privada', r'-----BEGIN [A-Z ]*PRIVATE KEY-----'),
          ('token de login (JWT)', r'\beyJ[\w-]{15,}\.eyJ[\w-]{15,}\.[\w-]{20,}'), ('senha dentro de endereço', r'\b[a-z]{3,12}://[^\s/:@"\']+:[^\s/@"\'{}<>$]{6,}@'),
          ('senha ou chave escrita no código', r'(?i)\b\w*(?:senha|password|passwd|secret|api_?key|access_?token|auth_?token)["\']?\s*[:=]\s*["\'](?=[^"\']*\d)(?=[^"\']*[A-Za-z])[^\s"\'{}<>$]{16,}["\']')]
CHAVES = [(n, re.compile(p)) for n, p in CHAVES]
ARQ = re.compile(r'(^|/)(\.env(\.(?!example$|exemplo$)[\w-]+)?|id_(rsa|ed25519)|credentials\.json|[^/]+\.(pem|p12|pfx|key))$')
def git(*a): return subprocess.run(['git', '-c', 'core.quotePath=false', *a], capture_output=True, check=True).stdout.decode('utf-8', 'replace')
def olha(onde, linha):
    if 'segredo-falso' in linha: return []
    return [f'{onde}: {n} ({m.group(0)[:6]}…)' for n, r in CHAVES for m in [r.search(linha)] if m]
def main():
    achou = []
    if '--tudo' in sys.argv:
        nomes = git('ls-files').splitlines()
        for l in subprocess.run(['git', 'grep', '-nIE', 'sk-|k_|gh[pousr]_|github_pat_|AIza|AKIA|xox|EAA|hf_|PRIVATE KEY|eyJ|://[^ /]+:|[Ss]enha|[Pp]ass|[Ss]ecret|[Kk]ey|[Tt]oken', 'HEAD', '--', ':!*package-lock.json'], capture_output=True).stdout.decode('utf-8', 'replace').splitlines():
            p = l.split(':', 3)
            if len(p) == 4: achou += olha(f'{p[1]}:{p[2]}', p[3])
    else:
        nomes = git('diff', '--cached', '--name-only', '--diff-filter=ACMR').splitlines(); arq = n = None
        for l in git('diff', '--cached', '-U0', '--no-color', '--no-ext-diff', '--', '.', ':!*package-lock.json').splitlines():
            if l.startswith('+++ '): arq = l[6:]
            elif l.startswith('@@'): n = int(re.search(r'\+(\d+)', l).group(1))
            elif l.startswith('+') and n is not None: achou += olha(f'{arq}:{n}', l[1:]); n += 1
    achou += [f'{x}: arquivo de senha não pode ir para o GitHub' for x in nomes if ARQ.search(x)]
    if achou:
        print('PAROU: parece ter segredo aqui.\n' + '\n'.join('- ' + x for x in achou) + '\nTire do arquivo. Se já foi enviado antes, o dono precisa trocar a chave no serviço. Alarme falso: escreva "segredo-falso" na linha. Não use --no-verify.')
        return 1
    if '--tudo' in sys.argv: print(f'segredos: nada encontrado em {len(nomes)} arquivos')
    return 0
if __name__ == '__main__': sys.exit(main())
