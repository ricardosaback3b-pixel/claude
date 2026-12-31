// "Tô no bailão, vó" (31/12/2026, pedido do dono: meme do "bailão batendo coxa"). História original; música do meme no vídeo que o dono enviou. BT = meia batida: gente bate coxa em cada BT, gigantes (prédios, vó) a cada 2.
// Abre dancando → a vó liga → "tô no bailão" → a vó aparece → danca e cresce até virar gigante → a mãe liga (emenda no começo).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6, CharR6, R6Look } from "../CharR6";
import T from "./bailao_timing.json";
import { Cam, smooth, lerp, glide, B, Cyl, Glow, Sky, CamRig, Label, canvasTex, BIA, VIZ1, VIZ2, VIZ3, VIZ4 } from "./trem_parts";
import { Sun } from "./divida_parts";
import { V3, h01, hr, shk, CB, Txt, Puffs, Onda, Estrelas } from "./Grito";
import { Vo, Casa, pop } from "./Pneu";

const PI = Math.PI, { s: S, d: D, BT, R0, D1, Q, D2, FG, E2 } = T;
export const BAILAO_FRAMES = Math.round(T.total * 30);
const VOL: R6Look = { skin: "#e3b48f", top: "#8a6ab8", pants: "#5a4a6a", pockets: true, apron: "#d8c8a8", hair: "#e4e4ea", hairStyle: "bun", lash: true, boots: "#f48ab4" };
type CP = Partial<React.ComponentProps<typeof CharR6>> & { pos: V3 };
const C: React.FC<CP & { look: R6Look }> = (p) => <CharR6 lamp={false} flatSkin {...p} />;

// ================= danca =================
/** b = tempo em batidas. Coxas batem no inteiro; braços trocam a cada 2 batidas. */
const passo = (b: number, forca = 1, estilo = 0) => {
  const f = ((b % 1) + 1) % 1, c = Math.floor(b), ab = Math.pow(Math.sin(PI * f), 0.55);
  const m = (((Math.floor(c / 4) + estilo) % 3) + 3) % 3, sw = Math.sin(PI * b / 2);
  const o = { coxa: 0.02 + 0.92 * forca * ab, headTilt: 0.05 + 0.2 * (1 - ab), armR: 0, armL: 0, armOut: 0, rotY: sw * 0.16 * forca };
  if (m === 0) return { ...o, armR: -2.95, armL: -2.95, armOut: -0.16 + 0.3 * ab };            // mãos lá em cima
  if (m === 1) return { ...o, armR: -0.75, armL: -0.75, armOut: 0.1 + 0.3 * ab };               // mãos no joelho
  return { ...o, armR: sw > 0 ? -2.7 : -0.5, armL: sw > 0 ? -0.5 : -2.7, armOut: 0.25 };        // um braço de cada vez
};
const Dan: React.FC<CP & { look: R6Look; b: number; forca?: number; estilo?: number }> = ({ b, forca = 1, estilo = 0, rotY = 0, ...o }) => { const p = passo(b, forca, estilo); return <C {...p} idle={b} expr="happy" {...o} rotY={rotY + p.rotY} />; };

// ================= predinho com pernas =================
const fach = (c: string, e: boolean) => canvasTex("fach" + c + e, 256, 384, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 256, 384); g.fillStyle = "rgba(0,0,0,0.14)"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 366, 256, 18);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { if (y === 1 || y === 2) continue; g.fillStyle = h01(x + y * 7, c.length + y) > 0.25 ? "#ffe08a" : "#3a4668"; g.fillRect(28 + x * 74, 34 + y * 68, 50, 44); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(51 + x * 74, 34 + y * 68, 4, 44); }
  g.lineWidth = 9; g.strokeStyle = "#1a1016"; for (const x of [78, 178]) { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, 142, 36, 42, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#1a1016"; g.beginPath(); g.arc(x + 4, 148, 17, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 10, 140, 6, 0, 7); g.fill(); }
  g.fillStyle = "#3a1018"; g.beginPath(); if (e) g.arc(128, 200, 30, 0, PI); else g.ellipse(128, 212, 14, 16, 0, 0, 7); g.fill(); g.stroke();
});
const Pred: React.FC<{ p: V3; w: number; h: number; c: string; b: number; danca?: boolean; rotY?: number }> = ({ p, w, h, c, b, danca = true, rotY = 0 }) => {
  const f = ((b % 1) + 1) % 1, a = danca ? 0.85 * Math.pow(Math.sin(PI * f), 0.55) : 0, lw = w * 0.3, sg = w * 0.6, y0 = sg + sg * Math.cos(a), t = danca ? Math.sin(PI * b) * 0.09 : 0;
  return <group position={p} rotation={[0, rotY, 0]}>
    {[-1, 1].map((sd) => <group key={sd} position={[sd * lw * 0.52, y0 + 0.05, 0]} rotation={[0, 0, sd * a]}><B s={[lw, sg * 1.12, lw]} p={[0, -sg / 2, 0]} c="#5f82f0" e="#2a3a90" ei={0.5} /><group position={[0, -sg, 0]} rotation={[0, 0, -sd * a]}><B s={[lw * 0.96, sg, lw * 0.96]} p={[0, -sg / 2, 0]} c="#5272dc" e="#2a3a90" ei={0.5} /><B s={[lw * 1.15, sg * 0.3, lw * 1.7]} p={[0, -sg * 0.86, lw * 0.3]} c="#f4f4f4" /><B s={[lw * 1.17, sg * 0.1, lw * 1.72]} p={[0, -sg * 0.95, lw * 0.3]} c="#e8302a" /></group></group>)}
    <group position={[0, y0, 0]} rotation={[0, 0, t]}>
      <B s={[w, h, w * 0.8]} p={[0, h / 2, 0]} c={c} /><mesh position={[0, h / 2, w * 0.4 + 0.02]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={fach(c, danca)} emissive="#ffffff" emissiveMap={fach(c, danca)} emissiveIntensity={0.35} /></mesh>
      <B s={[w * 1.08, 0.3, w * 0.88]} p={[0, h + 0.12, 0]} c="#f4ead8" /><B s={[w * 0.26, 1.0, w * 0.26]} p={[w * 0.22, h + 0.7, 0]} c="#6a4a8a" />
      {[-1, 1].map((sd) => <B key={sd} s={[lw * 0.5, h * 0.34, lw * 0.5]} p={[sd * (w / 2 + lw * 0.45), h * (danca ? 0.72 : 0.42), 0]} r={[0, 0, danca ? -sd * (0.5 + 0.35 * Math.sin(PI * b * 2)) : sd * 0.12]} c={c} />)}
    </group></group>;
};

// ================= bailão =================
const COR = ["#ff3a8a", "#3affd0", "#ffd400", "#8a5aff", "#ff7a2a"];
const Caixa: React.FC<{ p: V3; k: number; rotY?: number }> = ({ p, k, rotY = 0 }) => <group position={p} rotation={[0, rotY, 0]}>{[0, 1, 2].map((i) => <group key={i} position={[0, 1.1 + i * 2.2, 0]}><B s={[2.3, 2.12, 1.7]} p={[0, 0, 0]} c="#1c1c26" rough={0.6} /><B s={[2.36, 0.08, 1.74]} p={[0, 1.05, 0]} c={COR[i]} e={COR[i]} ei={1.2} />
  <mesh position={[0, -0.05, 0.82 + 0.1 * k]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.8 * (1 + 0.05 * k), 0.5, 0.18, 28]} /><meshStandardMaterial color="#3a3a4a" roughness={0.5} /></mesh><mesh position={[0, -0.05, 0.92 + 0.18 * k]}><sphereGeometry args={[0.28, 18, 12]} /><meshStandardMaterial color="#c8ccd8" metalness={0.5} roughness={0.3} /></mesh><mesh position={[0, -0.05, 0.87]}><torusGeometry args={[0.86, 0.06, 8, 32]} /><meshStandardMaterial color="#5a5a6a" /></mesh></group>)}</group>;
const GENTE: R6Look[] = [BIA, VIZ1, VIZ3, VIZ2, VIZ4, { ...VIZ2, top: "#3aa8ff", stripes: undefined, cap: "#e8302a" }, { ...VIZ3, top: "#ff7aa8", hair: "#2a1a10", skin: "#8d5a3b" }, { ...VIZ1, top: "#3fd16b", skin: "#a8693f", hairStyle: "spiky" }];
const POSG: V3[] = [[-2.9, 0, -0.9], [2.9, 0, -0.8], [-4.6, 0, -2.6], [4.7, 0, -2.5], [-1.7, 0, -3.2], [1.8, 0, -3.3], [-6.4, 0, -0.6], [6.5, 0, -0.7]];
const PREDS: { p: V3; w: number; h: number; c: string }[] = [{ p: [-9.5, 0, -15], w: 5.2, h: 8.5, c: "#e8705a" }, { p: [-2.6, 0, -18], w: 5.6, h: 12, c: "#4ab0d8" }, { p: [4.4, 0, -17], w: 5.0, h: 9.5, c: "#f0a83a" }, { p: [11, 0, -15], w: 5.4, h: 11, c: "#8a6ad8" }, { p: [-17, 0, -17], w: 5.6, h: 11, c: "#4fb86a" }, { p: [18.5, 0, -18], w: 5.4, h: 8.5, c: "#e85a8a" }];
/** b = batida (null = parado) */
const Rua: React.FC<{ t: number; b: number | null; gente?: boolean; caixas?: boolean; abre?: number; faixa?: boolean; olha?: boolean }> = ({ t, b, gente = true, caixas = true, abre = 0, faixa = true, olha }) => {
  const bb = b ?? 0, k = b === null ? 0 : kick(bb), on = b !== null, ci = Math.floor(bb / 2);
  return <group>
    <B s={[260, 0.2, 260]} p={[0, -0.1, -40]} c="#3c3a58" cast={false} />
    {Array.from({ length: 35 }, (_, i) => { const x = i % 7, z = Math.floor(i / 7), c = COR[(x + z * 2 + ci + 50) % 5]; return <mesh key={i} position={[-6 + x * 2, 0.02, -5 + z * 2]} rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.9, 1.9]} /><meshStandardMaterial color={on ? c : "#5a5878"} emissive={on ? c : "#000"} emissiveIntensity={on ? 0.25 + 0.55 * k : 0} roughness={0.5} /></mesh>; })}
    {PREDS.map((o, i) => <Pred key={i} {...o} b={bb / 2} danca={on} />)}
    {caixas && [-1, 1].map((s) => <Caixa key={s} p={[s * 5.6, 0, -6.4]} rotY={-s * 0.25} k={k} />)}
    {faixa && <><Label p={[0, 6.9, -6.2]} txt="BAILÃO DA VIRADA" bg="#ff2a7a" fg="#fff" s={[8.2, 1.5]} glow /><B s={[8.5, 1.8, 0.12]} p={[0, 6.9, -6.3]} c="#ffd400" e="#ffd400" ei={0.6} />{[-4, 4].map((x) => <Cyl key={x} p={[x, 3.4, -6.35]} r={0.09} h={6.8} c="#c8ccd8" />)}</>}
    {[-3.4, 2.2].map((z, j) => Array.from({ length: 17 }, (_, i) => { const u = i / 16, x = -9 + 18 * u, y = 8.6 - Math.sin(PI * u) * 1.5; return <mesh key={j + "-" + i} position={[x, y, z - 4]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color={on ? COR[(i + ci + 50) % 5] : "#ffe8b0"} toneMapped={false} /></mesh>; }))}
    {gente && GENTE.map((l, i) => { const [x, y, z] = POSG[i], p: V3 = [x + Math.sign(x) * abre * (Math.abs(x) < 4 ? 2.2 : 0.8), y, z]; return on ? <Dan key={i} look={l} pos={p} b={bb} estilo={i % 3} rotY={-x * 0.03} forca={0.85} /> : <C key={i} look={l} pos={p} rotY={olha ? PI - Math.sign(x) * 0.5 : -x * 0.1} expr="shocked" idle={t + i} armR={-0.1} armL={-0.1} />; })}
    {on && [0, 1, 2, 3].map((i) => <mesh key={i} position={[-6 + i * 4, 6.5, -8]} rotation={[0, 0, Math.sin(bb * PI / 2 + i * 1.3) * 0.5]}><coneGeometry args={[1.5, 13, 20, 1, true]} /><meshBasicMaterial color={COR[(i + ci + 50) % 5]} transparent opacity={0.13} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} /></mesh>)}
  </group>;
};
const LuzN: React.FC<{ k?: number; at?: V3; span?: number }> = ({ k = 0, at = [0, 0, -4], span = 22 }) => <><Sun at={at} span={span} c="#ffe2c8" i={2.0 + 0.5 * k} hemi={["#b8a8ff", "#6a4a7a", 1.5]} /><pointLight position={[-4, 5, 4]} intensity={40 + 50 * k} distance={18} color="#ff4a9a" /><pointLight position={[4, 5, 4]} intensity={40 + 50 * k} distance={18} color="#3ad8ff" /></>;
const CEU = "#2a1a5e", LuaC: React.FC<{ p?: V3 }> = ({ p = [16, 46, -110] }) => <><mesh position={p}><sphereGeometry args={[6, 28, 18]} /><meshBasicMaterial color="#fff0c0" fog={false} toneMapped={false} /></mesh><Glow p={[p[0], p[1], p[2] - 4]} s={34} c="#ffe0a0" o={0.55} /></>;
const Ceu: React.FC = () => <><Estrelas /><LuaC /></>;

// ================= fogos =================
const Fogos: React.FC<{ t: number; z?: number; y?: number; sp?: number; r?: number }> = ({ t, z = -34, y = 26, sp = 22, r = 9 }) => t < 0 ? null : <>{Array.from({ length: 14 }, (_, i) => { const q = t - i * 0.36; if (q < 0 || q > 1.5) return null; const c = COR[i % 5], x = hr(i, 1, -sp, sp), yy = y + hr(i, 2, -7, 10), e = 1 - Math.exp(-q * 4.5), o = Math.max(0, 1 - q / 1.5);
  return <group key={i} position={[x, yy - q * q * 1.6, z]}><Glow p={[0, 0, 0]} s={r * 2.6 * Math.max(0, 1 - q * 2.2)} c={c} />{Array.from({ length: 34 }, (_, j) => { const a = (j / 34) * 2 * PI * 5.2, ph = Math.acos(1 - (2 * (j + 0.5)) / 34), R = r * e * (0.85 + 0.25 * h01(j, i)); return <mesh key={j} position={[Math.cos(a) * Math.sin(ph) * R, Math.cos(ph) * R, Math.sin(a) * Math.sin(ph) * R]} scale={0.25 + 0.75 * o}><boxGeometry args={[0.55, 0.55, 0.55]} /><meshBasicMaterial color={j % 4 ? c : "#fff"} transparent opacity={o} toneMapped={false} fog={false} /></mesh>; })}</group>; })}</>;

// ================= objetos =================
const telaTex = (a: string, b: string) => canvasTex("cel" + a + b, 256, 480, (g) => { g.fillStyle = "#14202e"; g.fillRect(0, 0, 256, 480); g.fillStyle = "#e3b48f"; g.beginPath(); g.arc(128, 170, 74, 0, 7); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 120px Montserrat, sans-serif"; g.fillText(a[0], 128, 212); g.font = "900 62px Montserrat, sans-serif"; g.fillText(a, 128, 312); g.font = "700 30px Montserrat, sans-serif"; g.fillText(b, 128, 354); g.fillStyle = "#2fd06a"; g.beginPath(); g.arc(188, 420, 32, 0, 7); g.fill(); g.fillStyle = "#f0403a"; g.beginPath(); g.arc(68, 420, 32, 0, 7); g.fill(); });
const Cel: React.FC<{ p: V3; r?: V3; s?: number; quem?: string; t?: number; vib?: boolean }> = ({ p, r = [0, 0, 0], s = 1, quem = "VÓ", t = 0, vib }) => <group position={[p[0] + (vib ? Math.sin(t * 90) * 0.02 : 0), p[1], p[2]]} rotation={r} scale={s}><B s={[0.6, 1.1, 0.09]} p={[0, 0, 0]} c="#15151d" rough={0.3} /><mesh position={[0, 0, 0.05]}><planeGeometry args={[0.53, 1.0]} /><meshBasicMaterial map={telaTex(quem, "ligando...")} toneMapped={false} /></mesh><B s={[0.2, 0.2, 0.03]} p={[-0.14, 0.38, -0.055]} c="#3a3a4a" /></group>;
const Bolsa: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => <group position={p} rotation={r} scale={s}><B s={[1.0, 0.72, 0.42]} p={[0, 0, 0]} c="#c8283a" rough={0.4} /><B s={[1.04, 0.26, 0.46]} p={[0, 0.25, 0]} c="#a01c2c" rough={0.4} /><B s={[0.2, 0.16, 0.08]} p={[0, 0.12, 0.25]} c="#ffd34a" metal={0.6} /><mesh position={[0, 0.42, 0]}><torusGeometry args={[0.3, 0.05, 10, 24, PI]} /><meshStandardMaterial color="#7a1420" /></mesh></group>;
const Pincher: React.FC<{ p: V3; b: number; s?: number; rotY?: number }> = ({ p, b, s = 1, rotY = 0 }) => { // caramelo em pé, batendo coxa
  const f = ((b % 1) + 1) % 1, a = 0.8 * Math.pow(Math.sin(PI * f), 0.55), y = 0.5 + 0.5 * Math.cos(a), w = Math.sin(PI * b);
  return <group position={p} rotation={[0, rotY + w * 0.15, 0]} scale={s}>{[-1, 1].map((k) => <group key={k} position={[k * 0.24, y, 0]} rotation={[0, 0, k * a]}><B s={[0.42, 0.56, 0.42]} p={[0, -0.25, 0]} c="#dc9a48" /><group position={[0, -0.5, 0]} rotation={[0, 0, -k * a]}><B s={[0.36, 0.5, 0.38]} p={[0, -0.25, 0]} c="#d08a3a" /><B s={[0.42, 0.18, 0.62]} p={[0, -0.41, 0.12]} c="#f6e2c0" /></group></group>)}
    <group position={[0, y, 0]}><B s={[0.95, 1.2, 0.7]} p={[0, 0.6, 0]} c="#dc9a48" /><B s={[0.6, 0.95, 0.06]} p={[0, 0.55, 0.36]} c="#f6e2c0" />{[-1, 1].map((k) => <B key={k} s={[0.26, 0.85, 0.28]} p={[k * 0.62, 1.25, 0.05]} r={[0, 0, -k * (0.25 + 0.3 * Math.sin(PI * b * 2))]} c="#d08a3a" />)}
      <group position={[0, 1.62, 0.1]} rotation={[0.1 * w, 0, w * 0.12]}><B s={[0.95, 0.82, 0.8]} p={[0, 0, 0]} c="#dc9a48" /><B s={[0.5, 0.34, 0.36]} p={[0, -0.18, 0.52]} c="#f6e2c0" /><B s={[0.22, 0.15, 0.1]} p={[0, -0.03, 0.72]} c="#1a1016" /><B s={[0.2, 0.3, 0.05]} p={[0.05, -0.42, 0.6]} r={[0.3, 0, 0]} c="#ee7a8a" /><B s={[0.9, 0.25, 0.08]} p={[0, 0.14, 0.42]} c="#111118" rough={0.1} metal={0.3} />{[-1, 1].map((k) => <B key={k} s={[0.22, 0.6, 0.16]} p={[k * 0.54, 0.02 + 0.1 * Math.abs(w), -0.1]} r={[0, 0, k * (0.15 + 0.5 * a)]} c="#a8642a" />)}</group>
    </group></group>; };
const Poeira: React.FC<{ b: number; n?: number; r?: number; p?: V3; s?: number }> = ({ b, p = [0, 0.1, 0], r = 3, s = 1 }) => { const f = ((b % 1) + 1) % 1; return <><Onda p={[p[0], p[1], p[2]]} k={0.05 + f * 0.95} max={r} rot={[PI / 2, 0, 0]} c="#fff6d8" w={0.045 * s} /></>; };

// ================= planos =================
type Shot = { sky: string; fog: [number, number]; cam: Cam; node: React.ReactNode; flash?: number };
const NOITE = { sky: CEU, fog: [50, 170] as [number, number] };
const say = (t: number, k: keyof typeof S) => (t > S[k] && t < S[k] + D[k] ? 0.4 + 0.35 * Math.sin((t - S[k]) * 26) : 0);
const kick = (b: number) => Math.pow(1 - (((b / 2 % 1) + 1) % 1), 3);
const zoomB = (c: Cam, b: number, a = 0.9): Cam => ({ ...c, fov: c.fov - a * kick(b) });
const shotAt = (t: number): Shot => {
  // --- 1. abre dancando (0,0 s) ---
  if (t < R0) { const b = t / BT + 1; // +1: a música entra na meia batida ímpar
    if (b < 5) return { ...NOITE, cam: zoomB(glide(t, 1.9, [0, 1.7, 8.6], [0.3, 2.6, 11.5], [0, 2.9, 0], [0, 4.2, -2], 58), b, 1.6), node: <><LuzN k={kick(b)} /><Ceu /><Rua t={t} b={b} /><Dan look={TEO_R6} pos={[0, 0, 1]} b={b} estilo={2} /><Poeira b={b} p={[0, 0.06, 1]} /></> };
    return { ...NOITE, cam: zoomB(glide(t - 4 * BT, 1.4, [3.0, 1.2, 9.6], [2.0, 1.2, 8.8], [0.7, 2.6, 1], [0.7, 2.7, 1], 56, 0.05), b, 1.6), node: <><LuzN k={kick(b)} /><Ceu /><Rua t={t} b={b} /><Dan look={TEO_R6} pos={[-0.6, 0, 1]} b={b} estilo={1} rotY={0.15} /><Pincher p={[2.0, 0, 1.8]} b={b} rotY={0.2} s={0.95} /><Poeira b={b} p={[0, 0.06, 1]} /></> }; }
  // --- 2. o telefone toca ---
  if (t < S.v1 - 0.1) { const lt = t - R0; return { ...NOITE, cam: glide(lt, 0.6, [0.6, 3.2, 10.4], [0.4, 3.2, 9.4], [0.1, 2.75, 1], [0.1, 2.75, 1], 44), node: <><LuzN /><Ceu /><Rua t={t} b={null} /><C look={TEO_R6} pos={[0, 0, 1]} idle={t} expr="shocked" armR={-1.35} armL={-0.1} headTilt={0.12} /><Cel p={[1.02, 3.32, 2.42]} r={[-0.12, -0.2, -0.06]} s={1.15} t={t} vib /></> }; }
  if (t < S.t1 - 0.12) { const lt = t - S.v1, dd = S.t1 - S.v1, m = say(t, "v1"), meio = S.v1 + 1.28; // a vó, brava
    const nodo = <><Sun at={[0, 1, 0]} span={12} c="#ffd8a0" i={1.7} hemi={["#ffe8c8", "#6a5a78", 1.25]} /><pointLight position={[1.5, 4, 3]} intensity={12} distance={9} color="#ffd090" /><Casa t={t} /><mesh position={[0, 3.4, -3.7]}><planeGeometry args={[2.6, 2.5]} /><meshBasicMaterial color="#1c1a4a" toneMapped={false} /></mesh><Label p={[0, 5.25, -3.6]} txt="23:50" bg="#101018" fg="#ff4a4a" s={[2.0, 0.9]} glow /><Vo look={VOL} pos={[0, 0, 0.6]} rotY={0.05} t={t} expr="angry" mouth={m} armR={-1.5 + Math.sin(t * 18) * 0.22} armL={-0.3} armOut={0.05} headTilt={0.06 * Math.sin(t * 9)} /></>;
    return t < meio ? { sky: "#c79a62", fog: [60, 260], cam: glide(lt, 1.4, [0.3, 3.4, 6.0], [0.1, 3.35, 5.0], [0, 3.2, 0.6], [0, 3.25, 0.6], 44), node: nodo } : { sky: "#c79a62", fog: [60, 260], cam: glide(t - meio, dd - 1.28, [0.9, 3.2, 10.6], [0.5, 3.2, 9.4], [0, 3.0, 0], [0, 3.05, 0], 46), node: nodo }; }
  if (t < S.t2 - 0.1) { const lt = t - S.t1; return { ...NOITE, cam: glide(lt, 1.5, [-0.7, 3.2, 8.8], [-0.4, 3.2, 8.0], [0.1, 2.75, 1], [0.1, 2.8, 1], 44), node: <><LuzN /><Ceu /><Rua t={t} b={null} /><C look={TEO_R6} pos={[0, 0, 1]} idle={t} expr="talk" mouth={say(t, "t1")} armR={-1.35} armL={-0.1} headTilt={0.02} /><Cel p={[1.02, 3.32, 2.42]} r={[-0.12, PI - 0.5, 0.06]} s={1.15} /></> }; }
  if (t < D1) { const lt = t - S.t2; return { ...NOITE, cam: glide(lt, D1 - S.t2, [0.15, 3.3, 7.0], [0.0, 3.3, 5.6], [0, 3.0, 1], [0, 3.1, 1], 42), node: <><LuzN /><Ceu /><Rua t={t} b={null} /><C look={TEO_R6} pos={[0, 0, 1]} idle={t} expr={lt > D.t2 * 0.9 ? "smug" : "neutral"} mouth={say(t, "t2")} headTilt={0.03} /></> }; }
  // --- 3. refrão: tudo danca ---
  if (t < Q) { const b = (t - D1) / BT + 1, fl = Math.max(0, 1 - (t - D1) / 0.16) * 0.85;
    if (b < 4) return { ...NOITE, cam: zoomB(glide(t - D1, 1.4, [0, 0.7, 6.6], [0, 1.1, 8.0], [0, 2.35, 1], [0, 2.75, 1], 56), b, 2.2), node: <><LuzN k={kick(b)} /><Ceu /><Rua t={t} b={b} gente={false} caixas /><Dan look={TEO_R6} pos={[0, 0, 1]} b={b} estilo={1} expr="smug" /><Poeira b={b} p={[0, 0.06, 1]} r={4} /></>, flash: fl };
    if (b < 8) { const lt = t - D1 - 3 * BT; return { ...NOITE, cam: zoomB(glide(lt, 1.4, [-2.6, 1.9, 11.2], [-1.2, 2.1, 10.4], [0.1, 3.0, 0], [0, 3.1, 0], 54, -0.05), b, 1.8), node: <><LuzN k={kick(b)} /><Ceu /><Rua t={t} b={b} /><Dan look={TEO_R6} pos={[-1.2, 0, 1.6]} b={b} estilo={0} rotY={-0.1} /><Pincher p={[1.35, 0, 2.6]} b={b} rotY={-0.25} s={1.05} /></> }; }
    const lt = t - D1 - 7 * BT; return { ...NOITE, cam: zoomB(glide(lt, 1.9, [0, 3.0, 7], [0, 3.6, 10.5], [0.8, 7.2, -17], [0.8, 7.2, -17], 62), b, 2.0), node: <><LuzN k={kick(b)} at={[0, 0, -12]} span={30} /><Ceu /><Rua t={t} b={b} faixa={false} caixas={false} gente={false} /><Dan look={TEO_R6} pos={[-1.7, 0, 0]} b={b} estilo={2} /><Pincher p={[1.7, 0, 0.4]} b={b} s={1.0} /></> }; }
  // --- 4. a música para: a vó chegou ---
  const q = t - Q;
  if (q < 0.5) return { ...NOITE, cam: glide(q, 0.5, [0.6, 3.1, 9.6], [0.45, 3.15, 8.8], [0, 2.9, 1], [0, 2.95, 1], 46), node: <><LuzN /><Ceu /><Rua t={t} b={null} olha /><C look={TEO_R6} pos={[0, 0, 1]} idle={0} expr="shocked" armR={-2.9} armL={-2.9} coxa={0.75} /></> };
  if (t < S.v2 - 0.08) { const lt = q - 0.5, k = smooth(lt, 0, 1.1); return { ...NOITE, cam: glide(lt, 1.1, [0.5, 1.5, 9.4], [0.2, 1.8, 7.6], [0, 3.0, -2], [0, 2.9, -1], 50), node: <><LuzN /><Ceu /><Rua t={t} b={null} abre={0.32 * smooth(lt, -0.1, 0.35)} olha /><pointLight position={[0, 5, 2.5]} intensity={45} distance={12} color="#fff0d0" /><Glow p={[0, 3.2, -5.4]} s={13} c="#ffd890" o={1} />{[-1, 1].map((k2) => <Puffs key={k2} p={[k2 * 1.6, 0, -3.5]} k={0.25 + lt * 0.5} n={9} r={2.4} s={0.7} />)}<Vo look={VOL} pos={[0, 0, lerp(-4.6, -1.4, k)]} t={t} walk={lt * 8.5} expr="angry" armR={0} /><Bolsa p={[1.25, 1.35, lerp(-4.4, -1.2, k)]} s={0.95} /></> }; }
  if (t < S.v3 - 0.1) { const lt = t - S.v2; return { ...NOITE, cam: glide(lt, 1.6, [0.6, 3.3, 12.6], [0.4, 3.3, 11.6], [0.05, 2.95, 1], [0.05, 2.95, 1], 47), node: <><LuzN /><Ceu /><Rua t={t} b={null} abre={1} /><C look={TEO_R6} pos={[1.35, 0, 1]} rotY={-0.75} idle={t} expr="worried" armR={-0.1} armL={-0.1} headTilt={0.12} /><Vo look={VOL} pos={[-1.35, 0, 0.9]} rotY={0.65} t={t} expr="angry" mouth={say(t, "v2")} armL={-1.4 + Math.sin(t * 16) * 0.15} armR={-0.1} /></> }; }
  if (t < D2) { const lt = t - S.v3, vai = smooth(lt, 0.5, 0.85); return { ...NOITE, cam: glide(lt, 1.7, [0.3, 3.3, 12.0], [0.2, 3.3, 11.2], [0.05, 2.9, 1], [0.05, 2.9, 1], 47), node: <><LuzN /><Ceu /><Rua t={t} b={null} abre={1} /><C look={TEO_R6} pos={[1.35, 0, 1]} rotY={-0.45} idle={t} expr={vai > 0.5 ? "shocked" : "worried"} armR={-1.25 * vai} armL={-1.25 * vai} /><Bolsa p={[lerp(-0.35, 0.93, vai), lerp(2.0, 2.05, vai) + Math.sin(PI * vai) * 0.7, lerp(2.1, 2.2, vai)]} r={[0, -0.3, (1 - vai) * 0.3]} /><Vo look={VOL} pos={[-1.35, 0, 0.9]} rotY={0.4} t={t} expr={lt > 0.95 ? "smug" : "talk"} mouth={say(t, "v3")} armL={-1.3 * (1 - vai)} armR={-0.1} /></>, flash: 0 }; }
  // --- 5. refrão da vó: cresce a cada batida ---
  if (t < E2) { const b = (t - D2) / BT + 1, lt = t - D2, fl = Math.max(0, 1 - lt / 0.18) * 0.9, vp = passo(b, 1.08, 0);
    const vo = (o: Partial<CP> & { pos: V3 }, est = 0) => { const p = passo(b, 1.08, est); return <Vo look={VOL} t={b} expr="happy" {...p} {...o} rotY={(o.rotY ?? 0) + p.rotY} />; };
    if (b < 4) return { ...NOITE, cam: zoomB(glide(lt, 1.9, [0, 0.7, 6.8], [0.2, 1.1, 8.4], [0, 2.4, 0.8], [0, 2.8, 0.8], 58), b, 2.4), node: <><LuzN k={kick(b)} /><Ceu /><Rua t={t} b={b} abre={1} gente={false} />{vo({ pos: [0, 0, 0.8] }, 1)}<Poeira b={b} p={[0, 0.06, 0.8]} r={5} /></>, flash: fl };
    if (b < 8) { const l = lt - 3 * BT; return { ...NOITE, cam: zoomB(glide(l, 1.9, [2.6, 2.4, 13.0], [1.6, 2.6, 12.4], [0.3, 3.2, 1], [0.3, 3.4, 1], 52, 0.03), b, 2.0), node: <><LuzN k={kick(b)} /><Ceu /><Rua t={t} b={b} abre={1} gente={false} />{vo({ pos: [-1.2, 0, 0.8], scale: 1 + 0.12 * Math.floor(b - 4) }, 2)}<C look={TEO_R6} pos={[2.3, 0, 1.5]} rotY={-0.6} idle={t} expr="shocked" armR={-1.25} armL={-1.25} /><Bolsa p={[1.72, 2.05, 2.65]} r={[0, -0.5, 0]} /><Poeira b={b} p={[-1.2, 0.06, 0.8]} r={6} /></> }; }
    // meia-noite: fogos e a vó gigante, crescendo em degraus na batida
    const g = (b - 8) / 2, st = Math.floor(g), sc = lerp(2.0 + st * 0.62, 2.0 + (st + 1) * 0.62, smooth(g - st, 0, 0.3)), S9 = Math.min(6.8, sc), z = -9;
    const l = t - FG, mz = Math.max(0, 1 - l / 0.16) * 0.7;
    const cid = <><LuzN k={kick(b)} at={[0, 6, -10]} span={34} /><directionalLight position={[6, 22, 34]} intensity={1.5} color="#ffd8f0" /><Ceu /><Fogos t={l} /><Rua t={t} b={b} faixa={false} caixas={false} gente={false} />{(() => { const q2 = passo(b / 2, 1.08, Math.floor(b / 8)); return <Vo look={VOL} t={b} expr="happy" {...q2} pos={[0, 0, z]} scale={S9} />; })()}<Poeira b={b / 2} p={[0, 0.15, z]} r={7 + S9 * 2} s={2} /><Puffs p={[0, 0, z + 2]} k={(((b % 2) + 2) % 2) * BT * 1.3} n={14} r={5 + S9} s={0.7 + S9 * 0.16} c={["#d8c8f0", "#f4d8e8", "#b8a8d8"]} /></>;
    const pe = (c: Cam) => shk(zoomB(c, b, 1.6), t, 0.05 * kick(b) * (1 + S9 * 0.35));
    if (b < 16) return { ...NOITE, fog: [90, 260], cam: pe(glide(l, 8 * BT, [0, 2.2, 14], [0, 2.6, 21], [0, 7, z], [0, 12.5, z], 62)), node: <>{cid}{GENTE.slice(0, 6).map((o, i) => <Dan key={i} look={o} pos={[(i < 3 ? -1 : 1) * (2.4 + (i % 3) * 1.9), 0, 1.4 - (i % 3) * 0.9]} b={b} estilo={i % 3} rotY={i < 3 ? 0.35 : -0.35} scale={0.8} />)}</>, flash: mz };
    const l3 = t - D2 - 15 * BT; return { ...NOITE, fog: [90, 260], cam: pe(glide(l3, 8 * BT, [13, 16, 21], [6, 19, 24], [0, 11.5, z], [0, 12, z], 60, 0.04)), node: cid }; }
  // --- 6. a mãe liga ---
  if (t < T.total - 0.72) { const lt = t - E2; return { ...NOITE, cam: glide(lt, 1.6, [0.6, 3.2, 10.6], [0.4, 3.25, 9.6], [0, 2.75, 1], [0, 2.75, 1], 45), node: <><LuzN /><Ceu /><Fogos t={lt + 1} z={-60} y={30} r={7} /><Rua t={t} b={null} abre={1} olha faixa={false} caixas={false} /><C look={TEO_R6} pos={[0, 0, 1]} idle={t} expr={lt < 0.6 ? "shocked" : "worried"} armR={-1.35} armL={-0.95} headTilt={0.1} /><Cel p={[1.02, 3.32, 2.42]} r={[-0.12, -0.2, -0.06]} s={1.15} quem="MÃE" t={t} vib={lt < 0.65} /><Bolsa p={[-1.08, 1.45, 1.95]} r={[0, 0.1, -0.05]} s={0.9} /></> }; }
  const lt = t - T.total + 0.72, cai = Math.min(1, (lt / 0.16) ** 2); // o chinelo gigante pisa atrás dele
  return { ...NOITE, cam: shk(glide(lt, 0.7, [0.4, 4.4, 15.5], [0.3, 4.6, 16.2], [0, 3.7, 0], [0, 3.9, 0], 54), t, lt > 0.14 ? 0.35 * Math.exp(-(lt - 0.14) * 7) : 0), node: <><LuzN /><Ceu /><Fogos t={lt + 2} z={-60} y={30} r={7} /><Rua t={t} b={null} gente={false} faixa={false} caixas={false} />
    <group position={[1.7, (1 - cai) * 14, -3.4]} rotation={[0, -0.18, 0]} scale={0.72}><B s={[6.4, 2.6, 8]} p={[0, 1.3, 0]} c="#f48ab4" /><B s={[6.6, 0.7, 8.2]} p={[0, 0.35, 0]} c="#fff" /><B s={[5.4, 14, 5]} p={[0, 9.4, -1.3]} c="#8f7ab0" e="#5a4a7a" ei={0.35} /><mesh position={[0, 2.9, 2.6]}><sphereGeometry args={[1.0, 20, 14]} /><meshStandardMaterial color="#fff" /></mesh></group>
    <Puffs p={[0, 0, -2]} k={Math.max(0, lt - 0.14) * 1.4} n={24} r={8} s={0.9} c={["#d8c8f0", "#f4d8e8", "#b8a8d8"]} />
    <C look={TEO_R6} pos={[-2.1, lt > 0.15 ? Math.sin(Math.min(1, (lt - 0.15) / 0.3) * PI) * 0.9 : 0, 3.2]} idle={0} rotY={0.35} expr="shocked" armR={-1.35} armL={-0.95} /><Bolsa p={[-2.8, 1.45, 4.45]} s={0.9} /></> };
};

// ================= legenda =================
const HOT = /meia-noite|bailão|coxa|bolsa|avó|tá\?/i, FIMK: Record<string, number> = {};
(Object.keys(S) as (keyof typeof S)[]).forEach((k) => (FIMK[k] = S[k] + D[k] + 0.18));
const QT: Record<string, number[]> = { v1: [1, 3, 1, 3, 2], t1: [3, 2], t2: [1, 1], v2: [2, 2, 2], v3: [1, 2, 1], m1: [1, 3, 2] };
const GR = (Object.keys(QT) as (keyof typeof S)[]).flatMap((k) => { const ws = T.words.filter((x) => x.k === k); let i = 0; return QT[k].map((n) => { const g = ws.slice(i, i + n); i += n; return { k, s: g[0].s, w: g.map((x) => x.w).join(" ") }; }); });
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const b = t < R0 ? t / BT + 1 : t >= D1 && t < Q ? (t - D1) / BT + 1 : t >= D2 && t < E2 ? (t - D2) / BT + 1 : null;
  if (b !== null) { // refrão: a palavra bate junto
    if (t >= FG && t < FG + 1.9) return <Txt c="#ffd400" s={150} y={-660} sc={0.95 + 0.12 * kick(b)}>MEIA-NOITE!</Txt>;
    if (t >= FG) return null;
    const c = Math.floor(b / 2) % 2; return <Txt c={c ? "#ffd400" : "#fff"} s={c ? 230 : 170} y={-660} sc={0.94 + 0.16 * kick(b)}>{c ? "COXA" : "BATENDO"}</Txt>;
  }
  const w = [...GR].reverse().find((x) => t >= x.s - 0.03 && t < FIMK[x.k]); if (!w) return null;
  return <Txt c={HOT.test(w.w) ? "#ffd400" : "#fff"} s={w.w.length > 10 ? 118 : 146} y={560} sc={1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1))}>{w.w.replace(/[.,]/g, "").toUpperCase()}</Txt>;
};
const Cena: React.FC<{ t: number }> = ({ t }) => {
  const { width, height } = useVideoConfig(), s = shotAt(t);
  return <><ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}><Sky c={s.sky} fog={s.fog} /><CamRig cam={s.cam} />{s.node}</ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(10,0,40,0.35) 100%)" }} />
    {s.flash ? <AbsoluteFill style={{ background: `rgba(255,250,225,${Math.min(1, s.flash)})` }} /> : null}</>;
};
export const Bailao: React.FC = () => { const t = useCurrentFrame() / 30; return <AbsoluteFill style={{ background: "#000" }}><Cena t={t} /><Legenda t={t} /></AbsoluteFill>; };
export const BailaoLimpo: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Cena t={useCurrentFrame() / 30} /></AbsoluteFill>;
