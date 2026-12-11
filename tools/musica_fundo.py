"""Música de fundo do canal (pedido do dono em 07/12/2026: "Quero essa música nos vídeos").

Piano enviado pelo dono, em loop sem emenda, usado em TODOS os vídeos (3D do Téo e séries 2D).
Arquivo base: assets/musica/piano_fundo.wav (48 kHz, estéreo, 11,84 s, -13,5 LUFS).

Uso (abertura alta nos 3D: trilha(DUR, sr=SR, alvo_lufs=-44, mono=True, abertura_s=2.5, abertura_db=14)):
    import sys; sys.path.insert(0, '/home/claude/claude/tools')
    from musica_fundo import trilha
    mus = trilha(duracao_s, sr=48000)            # estéreo (N, 2), já em ~-40 LUFS
    mus_mono = trilha(duracao_s, sr=48000, mono=True)

A saída já vem no volume "bem baixinha" (alvo -40 LUFS sozinha). Some com a voz SEM
normalizar a música de novo (não fazer music / max(abs(music))), senão ela volta alta.
"""
import os
import wave

import numpy as np

ARQ = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "musica", "piano_fundo.wav")
LUFS_BASE = -13.5   # medido com ffmpeg ebur128 no arquivo base
ALVO_LUFS = -40.0   # regra do ESTILO.md: música sozinha ~-40 LUFS (nunca acima de -36)


ARQ_EXPLICA = os.path.join(os.path.dirname(ARQ), "explicativo.mp3")   # Téo Explica (dono 11/12): "MC808" (CC0)
LUFS_EXPLICA = -12.1   # medido com ffmpeg ebur128


def _carregar_qualquer(arq, sr):
    """Decodifica qualquer formato (mp3 etc.) com ffmpeg para estéreo float."""
    import subprocess
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-f", "s16le", "-ac", "2", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float64) / 32768


def _carregar(sr, arquivo=None):
    if arquivo and not arquivo.endswith(".wav"):
        return _carregar_qualquer(arquivo, sr)
    w = wave.open(arquivo or ARQ)
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float64) / 32768
    sr0 = w.getframerate()
    w.close()
    if sr0 != sr:
        from scipy.signal import resample_poly
        g = np.gcd(sr, sr0)
        x = resample_poly(x, sr // g, sr0 // g, axis=0)
    return x


def trilha(dur, sr=48000, alvo_lufs=ALVO_LUFS, mono=False, fade_in=1.0, fade_out=2.0, abertura_s=0.0, abertura_db=0.0, descida_s=1.2, arquivo=None, lufs_base=None):
    """arquivo/lufs_base: outra música (ex.: ARQ_EXPLICA, LUFS_EXPLICA no Téo Explica); sem eles, o piano.
    abertura_s/abertura_db: piano mais alto no começo (pedido do dono 7/12: 'música alta no começo para chamar atenção'),
    abertura_db acima do alvo durante abertura_s segundos, descendo ao alvo em descida_s."""
    base = _carregar(sr, arquivo)
    lb = LUFS_BASE if lufs_base is None else lufs_base
    n = int(round(dur * sr))
    reps = int(np.ceil(n / len(base))) + 1
    x = np.tile(base, (reps, 1))[:n]
    t = np.arange(n) / sr
    env = np.minimum(1, t / max(fade_in, 1e-3)) * np.clip((dur - t) / max(fade_out, 1e-3), 0, 1)
    if abertura_s > 0:
        env = np.clip((dur - t) / max(fade_out, 1e-3), 0, 1) * np.minimum(1, t / 0.05)   # sem fade lento: já entra forte
        k = np.clip((t - abertura_s) / max(descida_s, 1e-3), 0, 1)
        env = env * 10 ** (abertura_db * (1 - k) / 20)
    x = x * env[:, None] * 10 ** ((alvo_lufs - lb) / 20)
    return x.mean(1) if mono else x
