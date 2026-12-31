// Qualidade automática: mede os quadros por segundo de verdade e acha o melhor visual que esta máquina aguenta sem travar.
// px: pontos desenhados · msaa: borda lisa · sombra: tamanho do mapa e de quantos em quantos quadros refaz · lod: quanto detalhe de perto
export const NIVEIS = [
  { nome: 'Muito leve', px: 6e5, msaa: 0, ao: false, raios: false, brilho: false, sombra: 2048, cada: 8, lod: .3 },
  { nome: 'Leve', px: 9.5e5, msaa: 2, ao: false, raios: false, brilho: true, sombra: 2048, cada: 5, lod: .5 },
  { nome: 'Média', px: 1.6e6, msaa: 4, ao: false, raios: true, brilho: true, sombra: 4096, cada: 3, lod: .75 },
  { nome: 'Alta', px: 2.4e6, msaa: 4, ao: true, raios: true, brilho: true, sombra: 4096, cada: 2, lod: 1 },
  { nome: 'Máxima', px: 8.3e6, msaa: 4, ao: true, raios: true, brilho: true, sombra: 4096, cada: 1, lod: 1 }
];
export function placa(gl) { const e = gl.getExtension('WEBGL_debug_renderer_info'), s = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return { nome: (s.match(/^ANGLE \([^,]*, ?(.*?)(?: \(0x|,| Direct3D| OpenGL)/)?.[1] ?? s).replace(/^ANGLE Metal Renderer: /, '').trim().slice(0, 70), semPlaca: /swiftshader|llvmpipe|basic render|software/i.test(s) }; }
export const palpite = p => p.semPlaca ? 0 : /RTX|RX [5-9]\d{3}|GTX (10[6-8]|16)|Apple M\d|Arc.*A[57]/i.test(p.nome) ? 3 : /NVIDIA|GeForce|Radeon (RX|Pro)/i.test(p.nome) ? 2 : 1;
/** decide a partir do ritmo; `agora` em ms. Sem tela, para testar sozinho (testa-ritmo.mjs) */
export function criarRitmo(nivel, aoMudar) {
  let l = [], ult = 0, teto = 4, bom = 0, espera = 0, desceu = null, travado = false; const e = { get nivel() { return nivel; }, fps: 0, solta() { l = []; ult = 0; }, por(n) { nivel = n; teto = 4; travado = false; l = []; } }, vai = (n, t) => { nivel = Math.max(0, Math.min(4, n)); l = []; bom = 0; espera = t + 1200; aoMudar(nivel); };
  e.quadro = t => {
    const d = ult ? t - ult : 0; ult = t; if (d > 1500 || d <= 0 || t < espera) return; l.push(d); const soma = l.reduce((a, b) => a + b, 0); if (soma < 1500 || l.length < 6) return;
    const o = [...l].sort((a, b) => a - b), fps = 1000 / (soma / l.length), lento = 1000 / o[Math.floor(o.length * .9)]; l = []; e.fps = Math.round(fps); if (travado) return;
    if (fps < 46 || lento < 26) { // piorou logo depois de subir: esse é o limite
      if (desceu && nivel < desceu.nivel && fps < desceu.fps * 1.08 && nivel === 0) { travado = true; return vai(1, t); } // baixar não adiantou: o limite é outro (bateria, monitor de 30 Hz)
      if (nivel === 0) return; desceu ??= { nivel, fps }; teto = Math.min(teto, nivel - 1); return vai(nivel - (fps < 24 ? 2 : 1), t); }
    if (fps > 56) { if (++bom >= 6 && nivel < teto) vai(nivel + 1, t); } else bom = 0;
  }; return e;
}
