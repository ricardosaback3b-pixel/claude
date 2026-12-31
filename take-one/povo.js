// O povo da orla: centenas de pessoas em movimento em poucas chamadas. O movimento vem de uma textura (uma linha por quadro).
import * as THREE from 'three';
const { PI, sin, hypot } = Math, TIPO = { i2: Int16Array, i1: Int8Array, u1: Uint8Array, u2: Uint16Array };
const PERTO = 45, N_PERTO = 10; // metros, e quantos de cada tipo no modelo completo
export async function criarPovo() {
  const r = await fetch(new URL('./assets/gente/povo.bin', import.meta.url)), b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const tipos = h.map(t => {
    const a = {}; for (const [k, tp, o, c] of t.a) a[k] = new TIPO[tp](b, 4 + n + o, c); const T = t.pts * t.q, pos = new Uint16Array(T * 4), nor = new Uint8Array(T * 4), h16 = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < T; i++) for (let k = 0; k < 3; k++) { pos[i * 4 + k] = h16(a.pos[i * 3 + k] / 32767 * t.e); nor[i * 4 + k] = a.nor[i * 3 + k] + 128; }
    const tex = (d, tipo) => { const x = new THREE.DataTexture(d, t.pts, t.q, THREE.RGBAFormat, tipo); x.needsUpdate = true; return x; }, U = { mP: { value: tex(pos, THREE.HalfFloatType) }, mN: { value: tex(nor, THREE.UnsignedByteType) } }, NQ = t.q.toFixed(1);
    const move = (s, normal) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform highp sampler2D mP, mN; attribute vec2 passo; vec3 le(sampler2D m, float q){ return texelFetch(m, ivec2(gl_VertexID, int(mod(q, ${NQ}))), 0).xyz; }`)
      .replace('#include <begin_vertex>', 'float q0 = floor(passo.x), qf = passo.x - q0; vec3 transformed = mix(le(mP, q0), le(mP, q0 + 1.), qf);');
      if (normal) { s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mix(le(mN, floor(passo.x)), le(mN, floor(passo.x) + 1.), fract(passo.x)) * 2. - 1.;').replace('#include <color_vertex>', 'vColor = color; vColor.rgb *= vColor.rgb; vColor.rgb *= mix(vec3(passo.y), instanceColor.rgb, color.a); vColor.a = 1.;'); } };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: 1.3 }), som = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); mat.onBeforeCompile = s => move(s, true); som.onBeforeCompile = s => move(s, false); mat.customProgramCacheKey = som.customProgramCacheKey = () => 'povo' + t.q;
    const lote = (tri, max) => { const g = new THREE.BufferGeometry(), p = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2); p.setUsage(THREE.DynamicDrawUsage); const q = new Float32Array(t.pts * 3); for (let i = 0; i < q.length; i++) q[i] = a.pos[i] / 32767 * t.e; g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(t.pts * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(a.cor, 4, true)); g.setIndex(new THREE.BufferAttribute(tri, 1)); g.setAttribute('passo', p);
      const m = new THREE.InstancedMesh(g, mat, max); m.customDepthMaterial = som; m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color(1, 1, 1)); m.userData.semAO = true; return m; };
    return { ...t, tri: [a.perto, a.longe], lote, gente: [] };
  }), porNome = Object.fromEntries(tipos.map(t => [t.n, t])), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), E = new THREE.Vector3(), COR = [0xf3efe6, 0x2f7fb8, 0xd8402f, 0xf2b233, 0x2f9b77, 0x274b7a, 0xe9733a, 0x8a5a83, 0x23262b, 0xc9b79a].map(c => new THREE.Color(c));
  let fracao = 1, lod = 1, conta = 0;
  return {
    // p: { x, z, y(x), giro, fase, anda:[z0,z1] } na coordenada da costa
    poe(n, p) { const t = porNome[n]; t.gente.push({ e: .95 + p.sorte * .1, tom: .95 + (p.sorte * 7.3 % 1) * .45, cor: COR[Math.floor(p.sorte * 97) % COR.length], tipo: n, v: t.v, f: p.sorte * t.q, dir: p.sorte > .5 ? 1 : -1, ordem: conta++, ...p }); },
    fechar(add) { this.lotes = tipos.flatMap(t => { if (!t.gente.length) return []; t.m = [t.lote(t.tri[0], N_PERTO), t.lote(t.tri[1], t.gente.length)]; add(t.m[0], 3); add(t.m[1], 2); return t.m; }); },
    quantos(f) { fracao = f; }, detalhar(k) { lod = k; }, livrar(x, z, r) { for (const t of tipos) for (const p of t.gente) if (p.anda ? p.x > 20 && p.x < 44 : hypot(p.wx - x, p.wz - z) < r) p.fora = true; },
    passo(dt, olho, dobra, vista) {
      const cand = []; // quem está perto vira gente completa
      if (this.vivos) { for (const t of tipos) for (const p of t.gente) { const w = dobra(p.x, p.z); p.wx = w.x; p.wz = w.z; p.wa = w.a; p.dd = Math.hypot(w.x - olho.x, w.z - olho.z); if (!p.fora && p.ordem % 100 < fracao * 100 && p.dd < this.vivos.perto + (p.vivo ? 6 : 14) && (p.vivo || p.dd < 13 || !vista.ve(w.x, p.y + 1, w.z, .5) || !vista.andou)) cand.push(p); } cand.sort((a, b) => a.dd - b.dd); this.vivos.passo(dt, cand, olho, vista, !!vista.foco); }
      for (const t of tipos) { if (!t.m) continue; t.m[0].count = t.m[1].count = 0;
        for (const p of t.gente) {
          if (p.anda && dt) { p.z += p.dir * t.v * dt; if (p.z < p.anda[0] || p.z > p.anda[1]) { p.dir *= -1; p.z = Math.min(p.anda[1], Math.max(p.anda[0], p.z)); } } p.f += dt * t.cad * t.q; const w = dobra(p.x, p.z); p.wx = w.x; p.wz = w.z; if (p.fora || p.vivo || p.ordem % 100 >= fracao * 100) continue;
          const d = hypot(w.x - olho.x, w.z - olho.z), k = d < PERTO * lod && t.m[0].count < N_PERTO * lod ? 0 : 1, m = t.m[k]; if (d > 900 || d > 12 && !vista.ve(w.x, p.y + 1, w.z, 1.2)) continue; const i = m.count++;
          m.setMatrixAt(i, M.compose(V.set(w.x, p.y, w.z), Q.setFromAxisAngle(Y, w.a + (p.anda ? (p.dir > 0 ? 0 : PI) : p.giro)), E.setScalar(p.e))); m.setColorAt(i, p.cor); m.geometry.attributes.passo.setXY(i, p.f % t.q, p.tom);
        }
        for (const m of t.m) { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.geometry.attributes.passo.needsUpdate = true; } }
    }
  };
}
