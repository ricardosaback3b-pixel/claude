// "Fala A!" — comédia curta (30/12/2026, pedido do dono: "o cara examinando, pede pra falar, aí começa a música, destruindo tudo").
// Modelo 2 (CharR6): TEO_R6 paciente, Dr. Nilo examinando. Som: ep_grito/som.py. Cortes nas trocas de acorde (T.drops).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6, CharR6, R6Look } from "../CharR6";
import T from "./grito_timing.json";
import { Cam, smooth, lerp, glide, cu, B, Cyl, Label, Glow, Sky, CamRig, canvasTex, mix, VIZ1, VIZ3, VIZ4 } from "./trem_parts";
import { Sun } from "./divida_parts";
import { Carro } from "./divida2_parts";

export type V3 = [number, number, number];
const PI = Math.PI;
const { S, Q, s2, s3, sa, sm } = T;
const [D1, D2, D3, D4] = T.drops;
export const GRITO_FRAMES = Math.round(T.total * 30);
const NILO: R6Look = { skin: "#e3b48f", top: "#f6f6f2", pants: "#4a6a8a", tie: "#c8382e", tag: "DR", mustache: true, hair: "#8a8a92", hairStyle: "short", boots: "#2a2a2a" };
const NILO_Q: R6Look = { ...NILO, top: "#cfc9bd", pants: "#46586a", tie: "#8a3a30", hair: "#17171a", hairStyle: "none" };
export const h01 = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const hr = (i: number, k: number, a: number, b: number) => a + (b - a) * h01(i, k);
export const jit = (t: number, a: number) => [Math.sin(t * 71) * a, Math.sin(t * 93 + 2) * a] as const;
export const shk = (c: Cam, t: number, a: number): Cam => { const [x, y] = jit(t, a); return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], look: [c.look[0] + x * 0.6, c.look[1] - y * 0.6, c.look[2]], roll: (c.roll ?? 0) + Math.sin(t * 57) * a * 0.12 }; };

// ================= boca gigante =================
const HH = 0.9; // cabeça do CharR6
export const eyeTex = (k: "aperta" | "abre" | "doce") => canvasTex("eyeG" + k, 512, 256, (g) => {
  g.lineCap = "round"; g.lineJoin = "round";
  for (const sd of [-1, 1]) {
    const x = 256 + sd * 118;
    if (k === "aperta") { g.strokeStyle = "#1a1016"; g.lineWidth = 26; g.beginPath(); g.moveTo(x + sd * 52, 82); g.lineTo(x - sd * 46, 138); g.lineTo(x + sd * 52, 190); g.stroke(); }
    else {
      g.fillStyle = "#fff"; g.strokeStyle = "#1a1016"; g.lineWidth = 12; g.beginPath(); g.ellipse(x, 140, 62, 76, 0, 0, 2 * PI); g.fill(); g.stroke();
      g.fillStyle = "#1a1016"; g.beginPath(); g.arc(x - sd * 8, 146, 24, 0, 2 * PI); g.fill();
      g.strokeStyle = "#1a1016"; g.lineWidth = 20; g.beginPath(); g.moveTo(x - sd * 58, 52); g.lineTo(x + sd * 58, 22); g.stroke();
    }
  }
});
const M = (c: string, r = 0.5) => <meshStandardMaterial color={c} roughness={r} />;
export const RB: React.FC<{ s: V3; p: V3; c: string; r?: V3; basic?: boolean }> = ({ s, p, c, r, basic }) => <mesh position={p} rotation={r}><boxGeometry args={s} />{basic ? <meshBasicMaterial color={c} toneMapped={false} /> : M(c)}</mesh>;
const cx0 = (g: THREE.Path, w: number, h: number, r: number, oy = 0) => { const x = w / 2, y = h / 2; g.moveTo(-x + r, -y + oy); g.lineTo(x - r, -y + oy); g.quadraticCurveTo(x, -y + oy, x, -y + r + oy); g.lineTo(x, y - r + oy); g.quadraticCurveTo(x, y + oy, x - r, y + oy); g.lineTo(-x + r, y + oy); g.quadraticCurveTo(-x, y + oy, -x, y - r + oy); g.lineTo(-x, -y + r + oy); g.quadraticCurveTo(-x, -y + oy, -x + r, -y + oy); };
const moldura = (W: number, H: number, r: number, w: number, h: number, q: number, oy: number) => { const a = new THREE.Shape(); cx0(a, W, H, r); const b = new THREE.Path(); cx0(b, w, h, Math.max(0.01, q), oy); a.holes.push(b); return a; };
/** o = abertura (0..1.4): o queixo desce e a boca vira um túnel com dentes, língua e campainha */
export const Boca: React.FC<{ o: number; t: number; eyes?: "aperta" | "abre"; skin?: string }> = ({ o, t, eyes = "aperta", skin = "#b9774f" }) => {
  const w = HH * (0.86 + 0.42 * o), hh = 0.16 + 1.15 * o, z = HH / 2, wob = 1 + Math.sin(t * 62) * 0.03 * o;
  const top = -0.13, cy = top - hh / 2, F = 0.12 + 0.1 * o; // F: quanto a boca avança
  const lip = "#8f4f38", n = 6, tw = (w - 0.2) / n, rr = Math.min(hh, w) * 0.24;
  return (
    <group scale={[wob, 2 - wob, 1]}>
      <RB s={[HH * 0.98, 0.42, F]} p={[0, 0.1, z + F / 2]} c={skin} basic />
      <mesh position={[0, 0.115, z + F + 0.035]}><planeGeometry args={[HH * 0.96, HH * 0.46]} /><meshBasicMaterial map={eyeTex(eyes)} transparent toneMapped={false} /></mesh>
      <mesh position={[0, cy - 0.03, z - 0.3]}><extrudeGeometry args={[moldura(w + 0.22, hh + 0.24, rr + 0.1, w, hh, rr, 0.03), { depth: F + 0.3, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 }]} /><meshBasicMaterial color={skin} toneMapped={false} /></mesh>
      <mesh position={[0, cy, z + F - 0.01]}><extrudeGeometry args={[moldura(w + 0.05, hh + 0.05, rr + 0.02, w - 0.05, hh - 0.05, rr - 0.02, 0), { depth: 0.04, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 10 }]} />{M(lip)}</mesh>
      {/* fundo escuro, campainha e língua */}
      <RB s={[w, hh, 0.02]} p={[0, cy, z + 0.03]} c="#2a0508" basic />
      <RB s={[w * 0.62, hh * 0.62, 0.02]} p={[0, cy + 0.03 * o, z + 0.05]} c="#0c0103" basic />
      {o > 0.35 && <group position={[0, top - 0.04, z + 0.12]} rotation={[0, 0, Math.sin(t * 40) * 0.35]}><mesh position={[0, -0.12 * o, 0]}><capsuleGeometry args={[0.05, 0.16 * o, 4, 10]} />{M("#e0584f")}</mesh><mesh position={[0, -0.26 * o, 0]}><sphereGeometry args={[0.085 * (0.6 + 0.4 * o), 14, 10]} />{M("#e8665c", 0.3)}</mesh></group>}
      <mesh position={[0, top - hh + 0.1, z + F * 0.55]} scale={[w * 0.36, 0.13 + 0.09 * o, 0.16 + Math.sin(t * 50) * 0.012]}><sphereGeometry args={[1, 20, 14]} />{M("#ee7a6a", 0.35)}</mesh>
      {/* dentes */}
      {Array.from({ length: n }, (_, i) => { const x = -w / 2 + 0.1 + tw * (i + 0.5), e = i === 0 || i === n - 1 ? 0.7 : 1; return <group key={i}>
        <RB s={[tw * 0.9, (0.1 + 0.11 * o) * e, 0.09]} p={[x, top - 0.03 - (0.05 + 0.055 * o) * e, z + F - 0.02]} c="#fffaf0" />
        <RB s={[tw * 0.9, (0.08 + 0.08 * o) * e, 0.09]} p={[x, top - hh + 0.03 + (0.04 + 0.04 * o) * e, z + F - 0.02]} c="#fffaf0" />
      </group>; })}
    </group>
  );
};
export const Teo: React.FC<{ pos: V3; rotY?: number; o: number; t: number; eyes?: "aperta" | "abre"; tilt?: number; arm?: number; out?: number; sit?: number; scale?: number }> = ({ pos, rotY = 0, o, t, eyes, tilt = -0.12, arm = -0.35, out = 0, sit = 1, scale = 1 }) =>
  <CharR6 lamp={false} flatSkin look={TEO_R6} pos={pos} rotY={rotY} sit={sit} idle={0} headTilt={tilt} armR={arm} armL={arm} armOut={out} noFace scale={scale} headKids={<Boca o={o} t={t} eyes={eyes} />} />;

export const fuligem = () => canvasTex("fulig", 256, 256, (g) => { for (const [x, y, r] of [[36, 200, 30], [60, 214, 22], [212, 60, 26], [226, 84, 18], [200, 206, 24], [30, 50, 16]]) for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(40,34,30,0.22)"; g.beginPath(); g.ellipse(x + hr(i, x, -r, r) * 0.5, y + hr(i, y, -r, r) * 0.4, r * hr(i, 3, 0.5, 1), r * hr(i, 4, 0.35, 0.7), hr(i, 5, 0, 3), 0, 7); g.fill(); } });
export const Puffs: React.FC<{ p: V3; k: number; n?: number; r?: number; s?: number; c?: string[] }> = ({ p, k, n = 22, r = 9, s = 1.6, c = ["#f4ead8", "#ffd890", "#e8ddca"] }) => k <= 0 || k > 1.6 ? null : <group position={p}>{Array.from({ length: n }, (_, i) => { const a = h01(i, 1) * 2 * PI, e = 1 - Math.exp(-k * 3), d = r * e * hr(i, 2, 0.4, 1); return <mesh key={i} position={[Math.cos(a) * d, Math.abs(Math.sin(i * 2.1)) * d * 0.45 + 0.3, Math.sin(a) * d * 0.8]} scale={s * hr(i, 3, 0.6, 1.4) * (0.4 + e)}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={c[i % c.length]} transparent opacity={Math.max(0, 0.9 - k * 0.75)} depthWrite={false} roughness={1} /></mesh>; })}</group>;
// ================= doutor =================
const Dr: React.FC<{ pos: V3; rotY?: number; r?: V3; expr?: string; mouth?: number; armR?: number; armL?: number; out?: number; q?: boolean; blow?: number; t?: number; tilt?: number; tool?: boolean }> = ({ pos, rotY = 0, r = [0, 0, 0], expr = "neutral", mouth = 0, armR = 0, armL = 0, out = 0, q, blow = 0, t = 0, tilt = 0, tool }) => (
  <group position={pos} rotation={[r[0], rotY + r[1], r[2]]}>
    <CharR6 lamp={false} flatSkin look={q ? NILO_Q : NILO} pos={[0, 0, 0]} idle={t} expr={expr as never} mouth={mouth} armR={armR} armL={armL} armOut={out} headTilt={tilt}
      headKids={<group>
        {/* óculos de aro + refletor na testa */}
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.17, 0.05, HH / 2 + 0.06]} rotation={[0, 0, q && sd > 0 ? 0.3 : 0]}><torusGeometry args={[0.135, 0.022, 8, 24]} />{M("#2a2a30", 0.3)}</mesh>)}
        <RB s={[0.08, 0.025, 0.03]} p={[0, 0.06, HH / 2 + 0.06]} c="#2a2a30" />
        {!q && <><RB s={[HH + 0.05, 0.1, HH + 0.05]} p={[0, 0.31, 0]} c="#3a3f4a" /><mesh position={[0, 0.36, HH / 2 + 0.09]} rotation={[PI / 2 - 0.2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.04, 24]} /><meshStandardMaterial color="#e8eef4" metalness={0.7} roughness={0.2} /></mesh></>}
        {q && Array.from({ length: 22 }, (_, i) => { const a = (i % 6) / 5 - 0.5, b = Math.floor(i / 6) / 3 - 0.5; return <mesh key={i} position={[a * 0.86, HH / 2 + 0.17, b * 0.8]} rotation={[b * 0.9, 0, -a * 1.1]}><coneGeometry args={[0.09, 0.55 + h01(i) * 0.25, 5]} />{M("#17171a", 0.9)}</mesh>; })}
        {q && <mesh position={[0, 0, HH / 2 + 0.012]}><planeGeometry args={[HH * 0.96, HH * 0.96]} /><meshBasicMaterial map={fuligem()} transparent toneMapped={false} /></mesh>}
        {blow > 0 && Array.from({ length: 5 }, (_, i) => <RB key={i} s={[0.14, 0.1, 0.5 * blow]} p={[-0.36 + i * 0.18, 0.5 + Math.sin(t * 50 + i) * 0.04, -0.55 - 0.2 * blow]} c={i % 2 ? "#8a8a92" : "#6e6e78"} r={[0.35 + Math.sin(t * 60 + i * 2) * 0.12, 0, 0]} />)}
      </group>} />
    {/* aba do jaleco */}
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.38, 1.36, -0.1 - blow * 0.5]} rotation={[blow * (0.9 + Math.sin(t * 55 + sd) * 0.15), 0, sd * 0.04]} castShadow><boxGeometry args={[0.7, 1.0, 0.86]} />{M(q ? "#c4beb2" : "#efefe9", 0.8)}</mesh>)}
    {tool && <group position={[-1.08, 1.95, 1.05]} rotation={[1.35, 0, 0.1]}><RB s={[0.13, 0.95, 0.04]} p={[0, 0.35, 0]} c={q ? "#6a5236" : "#e8c890"} /></group>}
  </group>
);

// ================= consultório =================
const azul = () => canvasTex("azulejo", 256, 256, (g) => { g.fillStyle = "#dfeef0"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#b4d2d6"; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } });
const letras = () => canvasTex("letras", 384, 512, (g) => { g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 384, 512); g.strokeStyle = "#2a5a8a"; g.lineWidth = 14; g.strokeRect(7, 7, 370, 498); g.fillStyle = "#16202c"; g.textAlign = "center"; ["A", "A A", "A A A", "A A A A", "A A A A A"].forEach((s, i) => { g.font = `900 ${150 - i * 28}px Montserrat, sans-serif`; g.fillText(s, 192, [150, 262, 350, 418, 468][i]); }); });
const CHR: V3 = [0, -0.36, 0]; // Téo sentado na maca (assento em y = 1.08)
export const Maca: React.FC = () => (
  <group>
    <B s={[2.3, 0.3, 2.0]} p={[0, 0.9, -0.25]} c="#2fa39a" rough={0.5} />
    <B s={[2.0, 0.03, 2.02]} p={[0, 1.06, -0.25]} c="#f8f8f4" />
    <B s={[2.1, 0.45, 1.6]} p={[0, 0.52, -0.3]} c="#e6ebee" />
    {[-0.9, 0.9].map((x) => <B key={x} s={[0.16, 0.34, 1.4]} p={[x, 0.16, -0.3]} c="#7a848c" metal={0.5} />)}
  </group>
);
// peças da sala que voam: [tamanho, posição, cor]
const TR: { s: V3; p: V3; c: string }[] = [
  ...Array.from({ length: 10 }, (_, i) => ({ s: [0.34, 0.6, 0.34] as V3, p: [-3.5 + (i % 5) * 0.55, 2.55 + Math.floor(i / 5) * 1.15, -3.3] as V3, c: ["#e85d3a", "#3aa8ff", "#ffd400", "#3fd16b", "#c86aff"][i % 5] })),
  { s: [0.9, 1.3, 0.9], p: [3.4, 0.65, -2.6], c: "#8ab0c8" }, { s: [0.9, 0.9, 0.9], p: [-3.7, 0.45, 0.6], c: "#e0a040" },
  { s: [1.6, 0.12, 0.9], p: [3.0, 1.9, -0.6], c: "#cfd8de" }, { s: [0.5, 0.35, 0.1], p: [2.9, 2.15, -0.6], c: "#fff" },
];
/** boom: segundos desde a explosão (<0 = intacta); vento: 0..1 treme tudo */
export const Sala: React.FC<{ t: number; boom?: number; vento?: number; vo?: { tex: () => THREE.Texture; pecas: { s: V3; p: V3; c: string }[]; chao: [string, string, string] } }> = ({ t, boom = -1, vento = 0, vo }) => {
  const k = Math.max(0, boom), e = 1 - Math.exp(-k * 3.2);
  const wall = (key: string, s: V3, p: V3, dir: V3, i: number) => {
    // cada parede se parte em 3x3 pedaços
    const ax = s[0] < 0.5 ? 2 : 0, out: React.ReactNode[] = [];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const id = i * 9 + a * 3 + b, sz: V3 = ax === 0 ? [s[0] / 3, s[1] / 3, s[2]] : [s[0], s[1] / 3, s[2] / 3];
      const off = (a - 1), oy = (b - 1) * s[1] / 3;
      const q: V3 = [p[0] + (ax === 0 ? off * s[0] / 3 : 0), p[1] + oy, p[2] + (ax === 2 ? off * s[2] / 3 : 0)];
      const v = hr(id, 1, 14, 26);
      out.push(<mesh key={key + a + b} castShadow receiveShadow position={[q[0] + dir[0] * v * e + off * e * 5 * (ax === 0 ? 1 : 0), q[1] + e * hr(id, 2, 4, 14) - k * k * 1.5, q[2] + dir[2] * v * e + off * e * 5 * (ax === 2 ? 1 : 0)]} rotation={[k * hr(id, 3, -5, 5), k * hr(id, 4, -5, 5), k * hr(id, 5, -5, 5)]}><boxGeometry args={sz} /><meshStandardMaterial map={vo ? vo.tex() : azul()} roughness={0.8} /></mesh>);
    }
    return out;
  };
  const tr = vento * 0.05;
  return (
    <group>
      <B s={[10, 0.2, 9]} p={[0, -0.1, 0]} c={vo ? vo.chao[0] : "#c9d6d4"} />
      {Array.from({ length: 20 }, (_, i) => <B key={i} s={[1.9, 0.01, 1.7]} p={[-4 + (i % 5) * 2, 0.006, -3.4 + Math.floor(i / 5) * 2]} c={(i + Math.floor(i / 5)) % 2 ? (vo ? vo.chao[1] : "#e6efee") : vo ? vo.chao[2] : "#a9cdc9"} cast={false} />)}
      {wall("b", [10, 6, 0.2], [0, 3, -4], [0, 0, -1], 0)}
      {wall("l", [0.2, 6, 8], [-5, 3, 0], [-1, 0, 0], 1)}
      {wall("r", [0.2, 6, 8], [5, 3, 0], [1, 0, 0], 2)}
      {!vo && <Maca />}
      {(vo ? vo.pecas : TR).map((o, i) => { const j = Math.sin(t * 60 + i * 3) * tr; const dx = o.p[0], dz = o.p[2] - 0.5, l = Math.hypot(dx, dz) || 1, v = hr(i, 7, 8, 18); return <mesh key={i} castShadow position={[o.p[0] + j + (dx / l) * v * e, o.p[1] + Math.abs(j) + e * hr(i, 8, 3, 9), o.p[2] + (dz / l) * v * e]} rotation={[k * hr(i, 9, -9, 9), k * 4, j * 3 + k * hr(i, 10, -9, 9)]}><boxGeometry args={o.s} />{M(o.c)}</mesh>; })}
      {!vo && k === 0 && <><B s={[3.2, 0.1, 0.5]} p={[-2.4, 2.2, -3.4]} c="#a8703a" /><B s={[3.2, 0.1, 0.5]} p={[-2.4, 3.35, -3.4]} c="#a8703a" /></>}
      {!vo && <><mesh position={[1.7 + e * 6, 4.0 + e * 8, -3.86 - e * 14]} rotation={[k * 6, k * 3, Math.sin(t * 60) * tr * 2]} castShadow><planeGeometry args={[1.35, 1.8]} /><meshStandardMaterial map={letras()} side={THREE.DoubleSide} /></mesh>
      <group position={[-1.2 - e * 9, 4.7 + e * 6, -3.85 - e * 9]} rotation={[k * 4, 0, k * 7]}><RB s={[0.9, 0.28, 0.08]} p={[0, 0, 0]} c="#e0302a" /><RB s={[0.28, 0.9, 0.08]} p={[0, 0, 0]} c="#e0302a" /></group></>}
    </group>
  );
};
export const SalaLuz = () => <><Sun at={[0, 1, 0]} span={12} c="#fff0d8" i={2.3} hemi={["#eaf4ff", "#8a9a98", 1.5]} /></>;

// ================= ondas, detritos, cidade =================
export const Onda: React.FC<{ p: V3; k: number; max: number; rot?: V3; c?: string; w?: number }> = ({ p, k, max, rot = [0, 0, 0], c = "#fff", w = 0.05 }) => k <= 0 || k >= 1 ? null : (
  <mesh position={p} rotation={rot} scale={max * k}><torusGeometry args={[1, w * (1.2 - k), 10, 64]} /><meshBasicMaterial color={c} transparent opacity={(1 - k) * 0.85} depthWrite={false} toneMapped={false} /></mesh>
);
export const Ondas: React.FC<{ p: V3; t: number; max: number; rot?: V3; per?: number; n?: number; w?: number; c?: string }> = ({ t, per = 0.55, n = 3, ...o }) => <>{Array.from({ length: n }, (_, i) => <Onda key={i} k={((t + (i * per) / n) % per) / per} {...o} />)}</>;
export const Riscos: React.FC<{ t: number; from: V3; dir: V3; n?: number; sp?: number; len?: number; w?: number; spread?: number }> = ({ t, from, dir, n = 26, sp = 30, len = 2.2, w = 0.035, spread = 5 }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...dir).normalize());
  return <group position={from} quaternion={q}>{Array.from({ length: n }, (_, i) => { const z = ((t * sp + i * 7.3) % 26), g = 0.25 + z / 14; return <mesh key={i} position={[hr(i, 1, -spread, spread) * g, hr(i, 2, -spread, spread) * g, z]}><boxGeometry args={[w, w, len]} /><meshBasicMaterial color="#fff" transparent opacity={0.65} toneMapped={false} /></mesh>; })}</group>;
};
export const janTex = (c: string) => canvasTex("jan" + c, 256, 512, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = h01(x + y * 9, 3) > 0.35 ? "#bfe6ff" : "#5a7a9a"; g.fillRect(20 + x * 58, 22 + y * 60, 42, 38); g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(20 + x * 58, 22 + y * 60, 42, 7); } });
export const CB = ["#f0a050", "#e8705a", "#6ab8d8", "#f4d06a", "#8ac88a", "#c89ad8", "#f6efe0"];
const PRD = Array.from({ length: 46 }, (_, i) => { const row = i % 2 ? 1 : -1, j = Math.floor(i / 2); return { x: row * hr(i, 1, 9, 15 + (i % 3) * 11), z: -4 - j * 7 + hr(i, 2, -1.5, 1.5), w: hr(i, 3, 4, 6.4), h: hr(i, 4, 7, 21), c: CB[i % CB.length] }; });
const Arv: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => <group position={p} rotation={r}><B s={[0.4, 2.2, 0.4]} p={[0, 1.1, 0]} c="#6a4426" /><B s={[2.3, 1.8, 2.3]} p={[0, 3.0, 0]} c="#3f9a3a" /><B s={[1.5, 1.2, 1.5]} p={[0.1, 4.2, 0]} c="#58b648" /></group>;
/** frente: z da onda de choque (vem de +z para -z); prédio atingido se parte em 3 andares e voa */
export const Cidade: React.FC<{ t: number; frente: number; vel?: number }> = ({ t, frente, vel = 40 }) => (
  <group>
    <B s={[400, 0.2, 420]} p={[0, -0.12, -120]} c="#8cc86a" cast={false} />
    <B s={[11, 0.06, 420]} p={[0, 0, -120]} c="#4a4e58" cast={false} />
    {[-1, 1].map((s) => <B key={s} s={[2, 0.16, 420]} p={[s * 6.5, 0.03, -120]} c="#d8d2c4" cast={false} />)}
    {Array.from({ length: 24 }, (_, i) => <B key={i} s={[0.3, 0.02, 2.4]} p={[0, 0.05, 8 - i * 6]} c="#fff" cast={false} />)}
    {PRD.map((b, i) => { const k = Math.max(0, (b.z - frente) / vel), s = Math.sign(b.x); return [0, 1, 2].map((f) => { const id = i * 3 + f, e = 1 - Math.exp(-k * 2.2);
      const y = b.h / 6 + (f * b.h) / 3; return <mesh key={id} castShadow receiveShadow position={[b.x + s * e * hr(id, 1, 4, 26), y + e * hr(id, 2, 4, 30) * (0.5 + f * 0.4) + (k > 0 ? 0 : Math.max(0, Math.sin(t * 40 + i)) * 0.06), b.z - e * hr(id, 3, 18, 46)]} rotation={[-k * hr(id, 4, 0.5, 4), k * hr(id, 5, -3, 3), k * hr(id, 6, -3, 3)]}><boxGeometry args={[b.w, b.h / 3, b.w]} /><meshStandardMaterial map={janTex(b.c)} roughness={0.85} /></mesh>; }); })}
    {Array.from({ length: 16 }, (_, i) => { const x = (i % 2 ? 1 : -1) * 6.6, z = -1 - i * 5, k = Math.max(0, (z - frente) / vel), e = 1 - Math.exp(-k * 2.6); return <Arv key={i} p={[x * (1 + e * 1.5), e * hr(i, 2, 5, 20), z - e * hr(i, 3, 15, 40)]} r={[-k * 5, 0, k * hr(i, 5, -6, 6)]} />; })}
    {Array.from({ length: 9 }, (_, i) => { const x = i % 2 ? 2.6 : -2.6, z = -3 - i * 7, k = Math.max(0, (z - frente) / vel), e = 1 - Math.exp(-k * 2.0); return <group key={i} position={[x + e * hr(i, 1, -7, 7), 0.05 + e * hr(i, 2, 5, 17), z - e * hr(i, 3, 6, 30)]} rotation={[-k * hr(i, 4, 3, 7), 0, k * hr(i, 5, -4, 4)]}><Carro p={[0, 0, 0]} rotY={PI / 2} c={["#e0302a", "#ffd400", "#2f6db3", "#f4f4f4", "#3fa34d"][i % 5]} /></group>; })}
  </group>
);
export const Nuvens: React.FC<{ z?: number; y?: number; n?: number; dx?: number }> = ({ z = -150, y = 48, n = 9, dx = 0 }) => <>{Array.from({ length: n }, (_, i) => <group key={i} position={[-110 + i * 28 + dx, y + hr(i, 1, -10, 16), z]}>{[0, 1, 2].map((k) => <mesh key={k} position={[k * 7 - 7, k === 1 ? 2 : 0, 0]}><boxGeometry args={[12, 6 + (k === 1 ? 3 : 0), 5]} /><meshBasicMaterial color="#ffffff" fog={false} /></mesh>)}</group>)}</>;

// ================= caramelo surfando numa porta =================
export const Caramelo: React.FC<{ p: V3; r?: V3; s?: number; t: number; cach?: boolean; porta?: boolean; oculos?: boolean; calmo?: boolean }> = ({ p, r, s = 1, t, cach, porta = true, oculos = true, calmo }) => (
  <group position={p} rotation={r} scale={s}>
    {cach && <><B s={[1.05, 0.34, 1.0]} p={[0, 1.42, 0.62]} c="#e8302a" /><B s={[0.3, 1.0, 0.12]} p={[0.36, 0.95, 1.06]} c="#e8302a" r={[calmo ? 0 : -0.5 + Math.sin(t * 40) * 0.2, 0, 0]} /><B s={[0.32, 0.2, 0.13]} p={[0.36, 0.62, 1.07]} c="#fff4d8" /></>}
    {porta && <B s={[2.0, 0.14, 3.6]} p={[0, -0.08, 0]} c="#7a4a2a" />}{porta && <mesh position={[0.75, 0.04, -1.2]}><sphereGeometry args={[0.11, 12, 8]} /><meshStandardMaterial color="#f2c230" metalness={0.7} roughness={0.3} /></mesh>}
    {[[-0.32, 0.6], [0.32, 0.6], [-0.32, -0.7], [0.32, -0.7]].map(([x, z], i) => <B key={i} s={[0.26, 0.75, 0.28]} p={[x, 0.37, z]} c="#d08a3a" />)}
    <B s={[0.95, 0.8, 1.9]} p={[0, 1.05, -0.05]} c="#dc9a48" /><B s={[0.6, 0.5, 0.1]} p={[0, 0.95, 0.92]} c="#f6e2c0" />
    <group position={[0, 1.85, 0.95]}>
      <B s={[0.95, 0.85, 0.8]} p={[0, 0, 0]} c="#dc9a48" /><B s={[0.5, 0.36, 0.4]} p={[0, -0.18, 0.55]} c="#f6e2c0" /><B s={[0.22, 0.16, 0.1]} p={[0, -0.03, 0.78]} c="#1a1016" />
      <B s={[0.22, 0.34, 0.05]} p={[0.05, -0.42, 0.72]} c="#ee7a8a" r={[0.4 + Math.sin(t * (calmo ? 12 : 40)) * 0.3, 0, 0]} />
      {[-1, 1].map((k) => <group key={k}><B s={[0.24, 0.6, 0.16]} p={[k * 0.52, 0.12, -0.4]} c="#a8642a" r={[calmo ? 0.1 : -1.1 + Math.sin(t * 50 + k) * 0.25, 0, k * 0.2]} /></group>)}
      {oculos ? <B s={[0.86, 0.26, 0.08]} p={[0, 0.12, 0.42]} c="#111118" rough={0.1} metal={0.3} /> : [-1, 1].map((k) => <B key={k} s={[0.14, 0.18, 0.06]} p={[k * 0.24, 0.12, 0.41]} c="#1a1016" />)}
    </group>
    <B s={[0.2, 0.2, 0.9]} p={[0, 1.5, -1.3]} c="#dc9a48" r={[0.6, Math.sin(t * 22) * 0.5, 0]} />
  </group>
);

// ================= mar que abre =================
export const Mar: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <group>
    <B s={[200, 0.3, 40]} p={[0, -0.15, 12]} c="#f4dc9a" cast={false} />
    <B s={[200, 0.2, 200]} p={[0, -0.5, -108]} c="#dcc48a" cast={false} />
    {[-1, 1].map((sd) => Array.from({ length: 20 }, (_, i) => { const z = -10 - i * 7, a = Math.max(0, Math.min(1, k * 2.2 - i * 0.06)), gap = 5 * smooth(a, 0, 1), H = 1 + 10 * smooth(a, 0, 1); return <group key={sd + "-" + i}>
      <mesh position={[sd * (gap + 45), H / 2 - 0.4, z]} receiveShadow><boxGeometry args={[90, H, 7.05]} /><meshStandardMaterial color={i % 2 ? "#1f8fd0" : "#2a9ade"} roughness={0.25} /></mesh>
      <mesh position={[sd * (gap + 1.6), H - 0.1 + Math.sin(t * 9 + i) * 0.3, z]}><boxGeometry args={[4, 1.3, 7.05]} /><meshStandardMaterial color="#f4fcff" /></mesh>
    </group>; }))}
    {Array.from({ length: 34 }, (_, i) => { const a = Math.max(0, k * 1.6 - (i % 9) * 0.06); return a > 0 ? <mesh key={i} position={[hr(i, 1, -9, 9) * (0.4 + a), Math.max(-0.4, hr(i, 2, 6, 22) * a * (1.7 - a)), -12 - hr(i, 3, 0, 40)]}><boxGeometry args={[0.5, 0.5, 0.5]} /><meshStandardMaterial color="#d8f2ff" /></mesh> : null; })}
  </group>
);
export const Guarda: React.FC<{ p: V3; c: string; r?: V3 }> = ({ p, c, r }) => <group position={p} rotation={r}><Cyl p={[0, 1.8, 0]} r={0.07} h={3.6} c="#f4f4f4" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <mesh key={i} position={[0, 3.6, 0]} rotation={[0, (i * PI) / 4, 0]}><coneGeometry args={[2.1, 0.9, 2, 1, false, 0, PI / 4]} /><meshStandardMaterial color={i % 2 ? "#fff" : c} side={THREE.DoubleSide} /></mesh>)}</group>;

// ================= espaço =================
export const terraTex = () => canvasTex("terraG", 2048, 1024, (g) => {
  const X = (lon: number) => ((lon + 180) / 360) * 2048, Y = (lat: number) => ((90 - lat) / 180) * 1024;
  g.fillStyle = "#1f74cc"; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(255,255,255,0.035)"; g.fillRect(h01(i, 1) * 2048, h01(i, 2) * 1024, 60, 5); }
  const poly = (pts: number[][], c: string) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b)))); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 5; g.stroke(); };
  poly([[-80, 10], [-72, 12], [-60, 10], [-50, 2], [-35, -6], [-39, -20], [-48, -27], [-57, -38], [-66, -50], [-70, -55], [-75, -48], [-71, -18], [-81, -5]], "#46a84a");
  poly([[-165, 65], [-140, 70], [-95, 72], [-62, 55], [-75, 40], [-81, 25], [-97, 18], [-88, 14], [-83, 9], [-90, 15], [-105, 20], [-118, 33], [-125, 48], [-150, 60]], "#6ab04a");
  poly([[-17, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [32, -28], [20, -35], [12, -18], [9, 4], [-8, 5]], "#d0a85a");
  poly([[-10, 36], [-9, 44], [0, 50], [10, 55], [25, 70], [60, 72], [100, 77], [140, 72], [170, 66], [142, 52], [122, 30], [108, 20], [98, 8], [80, 12], [57, 25], [36, 36]], "#5aa848");
  g.fillStyle = "#f2f8fc"; g.fillRect(0, Y(-72), 2048, 400); g.fillRect(0, 0, 2048, Y(78));
  for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(h01(i, 4) * 2048, 160 + h01(i, 5) * 700, 30 + h01(i, 6) * 70, 9 + h01(i, 7) * 10, 0, 0, 2 * PI); g.fill(); }
});
const luaTex = () => canvasTex("luaG", 1024, 512, (g) => { g.fillStyle = "#c9c9d2"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 60; i++) { const x = h01(i, 1) * 1024, y = h01(i, 2) * 512, r = 8 + h01(i, 3) * 34; g.fillStyle = "#a9a9b6"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#b9b9c6"; g.beginPath(); g.arc(x + r * 0.15, y + r * 0.15, r * 0.75, 0, 7); g.fill(); } });
export const Lua: React.FC<{ p: V3; r: number; rot?: V3; t: number; tapa?: number }> = ({ p, r, rot = [0, 0, 0], t, tapa = 0 }) => (
  <group position={p} rotation={rot} scale={r}>
    <mesh><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial map={luaTex()} roughness={1} /></mesh>
    <mesh position={[0, 0.18, 0.99]}><planeGeometry args={[1.05, 0.52]} /><meshBasicMaterial map={eyeTex(tapa > 0.5 ? "aperta" : "abre")} transparent toneMapped={false} /></mesh>
    <mesh position={[0, -0.32, 0.96]} scale={[1.5, tapa > 0.5 ? 0.35 : 1, 0.5]}><sphereGeometry args={[0.13, 16, 12]} /><meshBasicMaterial color="#3a1a22" /></mesh>
    {/* mãozinhas tapando os "ouvidos" */}
    {[-1, 1].map((sd) => <group key={sd} position={[sd * lerp(1.5, 1.04, tapa), lerp(-0.5, 0.05, tapa), 0.35]} rotation={[0, 0, sd * Math.sin(t * 40) * 0.08]}><mesh castShadow><boxGeometry args={[0.24, 0.5, 0.5]} />{M("#f6f6fa")}</mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.34, -0.16 + i * 0.16]}><boxGeometry args={[0.2, 0.24, 0.12]} />{M("#f6f6fa")}</mesh>)}</group>)}
  </group>
);
export const Estrelas = () => <>{Array.from({ length: 130 }, (_, i) => <mesh key={i} position={[hr(i, 1, -150, 150), hr(i, 2, -170, 170), -190]}><boxGeometry args={[0.7, 0.7, 0.1]} /><meshBasicMaterial color={i % 7 ? "#fff" : "#ffd890"} toneMapped={false} fog={false} /></mesh>)}</>;
export const SOL_BR: V3 = [-0.2, -0.66, 0]; // gira a Terra para mostrar o Brasil

// ================= ruínas =================
const Ruinas: React.FC<{ t: number; q: number }> = ({ q }) => (
  <group>
    <B s={[300, 0.2, 300]} p={[0, -0.12, -60]} c="#b8a487" cast={false} />
    <B s={[10, 0.12, 9]} p={[0, -0.03, 0]} c="#b4beba" />
    {Array.from({ length: 12 }, (_, i) => <B key={i} s={[1.9, 0.01, 1.7]} p={[-4 + (i % 5) * 2, 0.036, -3.4 + Math.floor(i / 5) * 2]} c={i % 2 ? "#ccd4d2" : "#93b0ac"} cast={false} />)}
    <Maca />
    {Array.from({ length: 60 }, (_, i) => { const a = h01(i, 1) * 2 * PI, r = hr(i, 2, 4.8, 26), s = hr(i, 3, 0.3, 1.3); return <B key={i} s={[s * 1.4, s, s]} p={[Math.cos(a) * r, s * 0.25, Math.sin(a) * r - 6]} r={[hr(i, 4, -0.6, 0.6), h01(i, 5) * 3, hr(i, 6, -0.6, 0.6)]} c={["#dfeef0", "#e8705a", "#f0a050", "#8a857c", "#6ab8d8"][i % 5]} />; })}
    {Array.from({ length: 11 }, (_, i) => { const h = hr(i, 4, 1.2, 5); return <mesh key={i} castShadow position={[-34 + i * 7, h / 2, -30 - hr(i, 2, 0, 16)]} rotation={[0, hr(i, 3, -0.4, 0.4), hr(i, 5, -0.16, 0.16)]}><boxGeometry args={[4.4, h, 4]} /><meshStandardMaterial map={janTex(CB[i % 7])} color="#b8aea0" /></mesh>; })}
    {Array.from({ length: 5 }, (_, i) => Array.from({ length: 6 }, (_, j) => <mesh key={i + "-" + j} position={[-26 + i * 13 + Math.sin(q + j) * 0.6, 3 + j * 2.4 + ((q * 1.6) % 2.4), -28]}><sphereGeometry args={[0.7 + j * 0.32, 14, 10]} /><meshStandardMaterial color="#5a544e" transparent opacity={0.55 - j * 0.08} depthWrite={false} /></mesh>))}
    <B s={[0.55, 0.3, 0.3]} p={[2.3, q < 0.42 ? 0.2 + 6 * (1 - (q / 0.42) ** 2) : 0.2 + Math.abs(Math.sin((q - 0.42) * 22)) * 0.5 * Math.exp(-(q - 0.42) * 9), 1.6]} r={[0, 0.5, q < 0.42 ? q * 9 : 0]} c="#e8705a" />
    {Array.from({ length: 22 }, (_, i) => <B key={i} s={[0.07, 0.01, 0.1]} p={[hr(i, 1, -4, 4) + Math.sin(q * 2 + i) * 0.4, ((hr(i, 2, 0, 7) - q * 0.9 + 14) % 7), hr(i, 3, -3, 3)]} r={[q * 2 + i, i, 0]} c="#6a625a" cast={false} />)}
  </group>
);
const CEU = "#7cc4f4", POS = "#b4cbd6";

// ================= planos =================
type Shot = { sky: string; fog: [number, number]; cam: Cam; node: React.ReactNode; flash?: number; tint?: string };
const DRP: V3 = [-2.35, 0, 1.5], DRR = 1.5; // doutor em pé, de frente para o Téo
const shotAt = (t: number): Shot => {
  const talk = (a: number, d: number) => (t > a && t < a + d ? 0.35 + 0.35 * Math.sin((t - a) * 26) : 0);
  // --- 1. exame ---
  if (t < 0.62) return { sky: CEU, fog: [60, 260], cam: glide(t, 0.7, [1.5, 3.1, 8.6], [1.3, 3.0, 7.7], [-1.3, 2.35, 0.4], [-1.2, 2.45, 0.4], 51),
    node: <><SalaLuz /><Sala t={t} /><CharR6 lamp={false} flatSkin look={TEO_R6} pos={CHR} sit={1} idle={t} expr="smile" armR={-0.3} armL={-0.3} headTilt={-0.05} /><Dr pos={DRP} rotY={DRR} expr="talk" mouth={talk(T.s0, T.d[0])} armR={-1.45} tool t={t} tilt={0.08} /></> };
  const doutor = (lt: number, d: number, expr: string, m: number, tool = true, tilt = 0.1): Shot => ({ sky: CEU, fog: [60, 260], cam: glide(lt, d, [0.55, 3.15, 0.75], [0.35, 3.1, 0.95], [-0.75, 2.95, 3.2], [-0.8, 2.95, 3.2], 50), node: <><SalaLuz /><pointLight position={[0.5, 3.6, 1.0]} intensity={7} distance={6} color="#fff2d0" /><group rotation={[0, PI, 0]}><Sala t={t} /></group><Dr pos={[-0.85, 0, 3.3]} rotY={PI - 0.42} expr={expr} mouth={m} armR={-1.1} t={t} tilt={tilt} />{tool && <group position={[-0.28, 2.62, 1.75]} rotation={[0.28, -0.35, 0.1]}><RB s={[0.12, 0.035, 1.1]} p={[0, 0, 0]} c="#ecc98e" /><RB s={[0.3, 0.3, 0.34]} p={[0, -0.03, 0.62]} c="#e3b48f" /></group>}</> });
  if (t < sa - 0.08) return doutor(t - 0.62, sa - 0.7, "talk", talk(T.s0, T.d[0])); // olhar do paciente
  if (t < sm - 0.06) { const lt = t - sa, on = lt > 0 && lt < T.d[1]; // um "A" normal, educado
    return { sky: CEU, fog: [60, 260], cam: glide(lt + 0.08, sm - sa, [0.5, 3.0, 6.0], [0.3, 2.95, 5.5], [0, 2.6, 0], [0, 2.6, 0], 44), node: <><SalaLuz /><Sala t={t} /><CharR6 lamp={false} flatSkin look={TEO_R6} pos={CHR} sit={1} idle={t} expr={on ? "talk" : "happy"} mouth={on ? 0.75 : 0} armR={-0.3} armL={-0.3} headTilt={on ? -0.12 : -0.02} /></> }; }
  if (t < sm + 0.72) return doutor(t - sm, 0.8, t < sm + 0.35 ? "happy" : "talk", talk(sm, T.d[2]), false, 0.1 * Math.sin((t - sm) * 9)); // aprova
  if (t < S) { const lt = t - sm - 0.72; // "um pouquinho mais alto": os dois juntos
    return { sky: CEU, fog: [60, 260], cam: glide(lt, S - sm - 0.72, [1.4, 3.1, 8.2], [1.1, 3.0, 7.3], [-1.25, 2.45, 0.4], [-1.15, 2.5, 0.4], 51), node: <><SalaLuz /><Sala t={t} /><CharR6 lamp={false} flatSkin look={TEO_R6} pos={CHR} sit={1} idle={t} expr={t > S - 0.45 ? "determined" : "smile"} armR={-0.3} armL={-0.3} headTilt={-0.05 - 0.22 * smooth(t, S - 0.35, S)} /><Dr pos={DRP} rotY={DRR} expr="talk" mouth={talk(sm, T.d[2])} armR={-1.45} tool t={t} tilt={0.08} /></> }; }
  // --- 2. o grito (antes da batida) ---
  const g = t - S, pre = D1 - S;
  if (g < 0.95) { const o = 0.12 + 0.95 * smooth(g, 0, 0.55) + 0.12 * smooth(g, 0.5, 0.95);
    return { sky: CEU, fog: [60, 260], cam: shk(glide(g, 0.95, [0.5, 3.0, 5.4], [0.1, 2.8, 4.5], [0, 2.75, 0], [0, 2.4, 0], 46), t, 0.05 * smooth(g, 0.1, 0.6)), node: <><SalaLuz /><Sala t={t} vento={smooth(g, 0.2, 0.7)} /><Teo pos={CHR} o={o} t={t} eyes={g < 0.28 ? "abre" : "aperta"} /></> }; }
  if (g < 1.8) { const lt = g - 0.95, b = 0.6 + 0.4 * smooth(lt, 0, 0.4);
    return { sky: CEU, fog: [60, 260], cam: shk(glide(lt, 0.9, [0.1, 3.0, -0.9], [0.0, 3.0, -0.4], [-0.8, 3.25, 3.4], [-0.8, 3.2, 3.4], 58), t, 0.07), node: <><SalaLuz /><group rotation={[0, PI, 0]}><Sala t={t} vento={1} /></group><pointLight position={[0.3, 3.6, 0.6]} intensity={16} distance={8} color="#fff2d0" /><Dr pos={[-0.85, 0, 3.6]} rotY={PI - 0.3} r={[-0.22 - 0.1 * Math.sin(t * 45), 0, Math.sin(t * 60) * 0.04]} expr="shocked" mouth={0.9} armR={-2.4 + Math.sin(t * 50) * 0.2} armL={-2.3 + Math.sin(t * 47) * 0.2} out={0.5} blow={b} t={t} /><Riscos t={t} from={[0.1, 3.0, -0.2]} dir={[-0.28, 0, 1]} spread={3} n={20} /></> }; }
  if (t < D1) { const lt = g - 1.8, dd = pre - 1.8; // entra na garganta
    return { sky: CEU, fog: [60, 260], cam: shk(glide(lt, dd * 1.05, [0.4, 2.5, 4.0], [0, 2.38, 1.95], [0, 2.5, 0], [0, 2.38, 0], 50), t, 0.05), node: <><SalaLuz /><Sala t={t} vento={1} /><Teo pos={CHR} o={1.2 + 0.1 * Math.sin(t * 30)} t={t} out={0.25} /></>, flash: smooth(t, D1 - 0.1, D1) * 0.9 }; }
  // --- 3. batida 1: a sala explode ---
  const fl = (a: number) => Math.max(0, 1 - (t - a) / 0.16) * 0.9;
  if (t < D1 + 1.3) { const lt = t - D1;
    return { sky: CEU, fog: [80, 300], cam: shk(glide(lt, 1.3, [2.6, 2.8, 7.2], [3.8, 4.2, 12.4], [0, 2.4, 0], [0, 3.6, -1], 58), t, 0.12), node: <><SalaLuz /><B s={[300, 0.2, 300]} p={[0, -0.25, -40]} c="#8cc86a" cast={false} /><Nuvens /><Sala t={t} boom={lt + 0.03} /><Teo pos={CHR} rotY={0.25} o={1.35} t={t} out={1.1} arm={-0.6} /><Dr pos={[-1.6 - lt * 4.2, 0.5 + lt * 5.5, 2.4 + lt * 1.6]} rotY={DRR} r={[-lt * 5, 0, lt * 3]} expr="shocked" mouth={0.9} armR={-2.6} armL={-2.6} out={0.8} blow={1} t={t} /><Puffs p={[0, 0, -11]} k={lt} r={15} n={26} s={1.7} /><Ondas p={[0, 2.5, 0.8]} t={t} max={13} rot={[0, 0.25, 0]} /></>, flash: fl(D1) }; }
  if (t < D2) { const lt = t - D1 - 1.3, dd = D2 - D1 - 1.3; // rua: onda leva os prédios
    return { sky: CEU, fog: [90, 330], cam: shk(glide(lt, dd, [1.2, 6, 14], [0.4, 8.5, 6], [0, 7, -40], [0, 9, -46], 62), t, 0.14), node: <><Sun at={[0, 0, -25]} span={46} i={2.6} /><Nuvens /><Cidade t={t} frente={8 - lt * 62} vel={55} />{[0, 1, 2, 3, 4, 5].map((i) => <Puffs key={i} p={[i % 2 ? 19 : -19, 1, -22 - Math.floor(i / 2) * 20]} k={lt - 0.2 - Math.floor(i / 2) * 0.32} r={9} n={12} s={2.4} />)}<Ondas p={[0, 4, -6]} t={t} max={30} n={3} per={0.6} /></> }; }
  // --- 4. batida 2: carros e o caramelo ---
  if (t < D2 + 1.25) { const lt = t - D2;
    return { sky: CEU, fog: [90, 330], cam: shk(glide(lt, 1.3, [0, 1.3, -66], [0, 1.8, -72], [0, 7, -30], [0, 14, -34], 66, 0.1), t, 0.12), node: <><Sun at={[0, 0, -40]} span={46} i={2.4} hemi={["#e6f0ff", "#a89a88", 1.9]} /><Nuvens /><Cidade t={t} frente={-12 - lt * 44} vel={34} />{[0, 1, 2, 3].map((i) => <Puffs key={i} p={[i % 2 ? 18 : -18, 1, -18 - Math.floor(i / 2) * 18]} k={lt - 0.1 - Math.floor(i / 2) * 0.4} r={9} n={12} s={2.4} />)}</>, flash: fl(D2) }; }
  if (t < D3) { const lt = t - D2 - 1.25, dd = D3 - D2 - 1.25; // caramelo surfando, de óculos, tranquilo
    return { sky: CEU, fog: [70, 260], cam: { pos: [3.2 - lt * 0.7, 21.2, 7.6], look: [lerp(-0.5, 0.2, lt / dd), 21.0, 0], fov: 50, roll: Math.sin(lt * 4) * 0.08 }, node: <><Sun at={[0, 20, 0]} span={12} i={2.5} hemi={["#eaf4ff", "#c8a888", 1.8]} /><pointLight position={[2.5, 22, 5]} intensity={40} distance={14} color="#fff0d8" /><Nuvens y={26} z={-90} dx={-lt * 40} n={10} />{Array.from({ length: 16 }, (_, i) => { const x = ((hr(i, 1, 0, 60) + lt * 34) % 60) - 30; return <mesh key={i} position={[x, 21 + hr(i, 2, -9, 11), -7 - hr(i, 3, 0, 16)]} rotation={[t * 4 + i, t * 3, i]} castShadow>{i % 4 ? <boxGeometry args={[1.8, 1.3, 1.6]} /> : <boxGeometry args={[4, 5, 4]} />}<meshStandardMaterial map={janTex(CB[i % 7])} /></mesh>; })}<Caramelo p={[0, 19.6 + Math.sin(lt * 7) * 0.35, 0]} r={[Math.sin(lt * 5) * 0.1, 0.42, 0.12 + Math.sin(lt * 6) * 0.12]} t={t} s={1.15} />{Array.from({ length: 14 }, (_, i) => <mesh key={"r" + i} position={[((hr(i, 4, 0, 30) + t * 50) % 30) - 15, 21 + hr(i, 5, -7, 8), hr(i, 6, -5, 3)]}><boxGeometry args={[2.6, 0.05, 0.05]} /><meshBasicMaterial color="#fff" transparent opacity={0.7} /></mesh>)}</> }; }
  // --- 5. batida 3: boca maior + o mar abre ---
  if (t < D3 + 0.85) { const lt = t - D3;
    return { sky: CEU, fog: [70, 260], cam: shk(glide(lt, 0.85, [-0.7, 2.4, 5.4], [-0.25, 2.5, 4.4], [0, 2.5, 0], [0, 2.3, 0], 54, -0.08), t, 0.09), node: <><Sun at={[0, 1, 0]} span={12} i={2.5} /><Nuvens y={40} z={-90} /><B s={[300, 0.2, 300]} p={[0, -0.1, -40]} c="#8cc86a" cast={false} /><Maca />{Array.from({ length: 22 }, (_, i) => <B key={i} s={[0.8, 0.6, 0.6]} p={[hr(i, 1, -14, 14), 1 + ((hr(i, 2, 0, 16) + t * 14) % 16), -6 - hr(i, 3, 0, 14)]} r={[t * 5 + i, t * 4, i]} c={CB[i % 7]} />)}<Teo pos={CHR} o={1.5 + 0.08 * Math.sin(t * 34)} t={t} out={1.2} arm={-0.7} tilt={-0.25} /></>, flash: fl(D3) }; }
  if (t < D4) { const lt = t - D3 - 0.85, dd = D4 - D3 - 0.85, k = smooth(lt, 0, dd * 0.95);
    return { sky: CEU, fog: [110, 380], cam: shk(glide(lt, dd, [1.6, 5.2, 14], [0.4, 11.5, 15.5], [0, 2.6, -14], [0, 5.2, -24], 62), t, 0.08), node: <><Sun at={[0, 0, -10]} span={40} i={2.7} /><Nuvens y={52} /><Mar t={t} k={k} /><Ondas p={[0, 4, -3]} t={t} max={16} />
      <Guarda p={[-5 - k * 4, k * 7, 3 - k * 8]} c="#e8302a" r={[-k * 3, 0, k * 4]} /><Guarda p={[5.4 + k * 5, k * 9, 1 - k * 12]} c="#ffd400" r={[-k * 4, 0, -k * 3]} />
      <CharR6 lamp={false} flatSkin look={VIZ1} pos={[-2.6, 0, 3.0]} rotY={PI + 0.5} expr="shocked" armR={-2.7} armL={-2.7} idle={t} /><CharR6 lamp={false} flatSkin look={VIZ3} pos={[2.9, 0, 2.6]} rotY={PI - 0.4} expr="shocked" armR={-2.7} armL={-2.7} idle={t} /></> }; }
  // --- 6. batida 4: espaço, a Lua tapa os ouvidos e foge ---
  if (t < D4 + 1.2) { const lt = t - D4;
    return { sky: "#050818", fog: [600, 900], cam: shk(glide(lt, 1.3, [0, 6, 54], [0, 3, 66], [0, 0, 0], [0, 4, 0], 50), t, 0.2), node: <><ambientLight intensity={0.7} /><directionalLight position={[-30, 30, 50]} intensity={2.6} /><Estrelas /><mesh rotation={SOL_BR}><sphereGeometry args={[15, 64, 48]} /><meshStandardMaterial map={terraTex()} roughness={0.7} /></mesh><Glow p={[0, 0, -8]} s={52} c="#5ab4ff" o={0.8} />
      <Ondas p={[0, 1, 15.5]} t={t} max={20} per={0.7} w={0.035} /><Glow p={[0, 1, 15.8]} s={7 + Math.sin(t * 40)} c="#fff4c0" />
      {Array.from({ length: 34 }, (_, i) => { const a = h01(i, 1) * 2 * PI, r = 1 + (lt + 0.1) * hr(i, 2, 5, 17); return <mesh key={i} position={[Math.cos(a) * r, 1 + Math.sin(a) * r, 17 + lt * hr(i, 3, 2, 16)]} rotation={[t * 4 + i, t * 3, 0]}><boxGeometry args={[0.9, 0.9, 0.9]} />{M(CB[i % 7])}</mesh>; })}
      <Lua p={[10, 23, -10]} r={5.5} rot={[0.15, -0.25, 0]} t={t} /></>, flash: fl(D4) }; }
  if (t < Q) { const lt = t - D4 - 1.2, dd = Q - D4 - 1.2, away = smooth(lt, dd * 0.55, dd * 1.1);
    return { sky: "#050818", fog: [600, 900], cam: shk({ pos: [0, -0.8, 19], look: [0, -0.8, 0], fov: 46 }, t, 0.06), node: <><ambientLight intensity={0.8} /><directionalLight position={[-20, 20, 40]} intensity={2.4} /><Estrelas /><Lua p={[away * 30, away * 34, -away * 120]} r={3.0} rot={[Math.sin(t * 50) * 0.03, Math.sin(t * 43) * 0.05, away * 9]} t={t} tapa={smooth(lt, 0.12, 0.35)} /><Ondas p={[0, -9, 6]} t={t} max={16} rot={[1.1, 0, 0]} w={0.03} />
      <mesh position={[0, -21, -6]} rotation={SOL_BR}><sphereGeometry args={[13, 48, 32]} /><meshStandardMaterial map={terraTex()} /></mesh></> }; }
  // --- 7. silêncio ---
  const q = t - Q, luz = <Sun at={[0, 1, 0]} span={20} c="#ffd9a8" i={2.4} hemi={["#ffe6c8", "#7a6a58", 1.2]} />;
  if (t < s2 - 0.12) return { sky: POS, fog: [30, 120], cam: glide(q, 1.6, [0.9, 3.1, 10.2], [0.8, 3.0, 9.6], [-1.35, 2.3, 0], [-1.35, 2.3, 0], 50), node: <>{luz}<Ruinas t={t} q={q} /><CharR6 lamp={false} flatSkin look={TEO_R6} pos={CHR} sit={1} idle={t} expr={q > 0.75 ? "smile" : "neutral"} armR={-0.3} armL={-0.3} /><Dr q pos={[-2.5, 0, 0.7]} rotY={0.75} expr="neutral" armL={-0.1} armR={-0.75} tool t={t} /></> };
  if (t < s3 - 0.16) { const lt = t - s2; return { sky: POS, fog: [30, 120], cam: glide(lt, 1.7, [-0.8, 3.2, 5.9], [-1.0, 3.2, 5.4], [-2.4, 3.05, 0.7], [-2.4, 3.05, 0.7], 44), node: <>{luz}<Ruinas t={t} q={q} /><Dr q pos={[-2.5, 0, 0.7]} rotY={0.35} expr="talk" mouth={talk(s2, T.d[3])} armL={-0.1} armR={-0.75} tool t={t} tilt={0.05} /></> }; }
  if (t < s3 + T.d[4] + 0.06) { const lt = t - s3; return { sky: POS, fog: [30, 120], cam: glide(lt, 0.9, [0.6, 3.1, 8.6], [0.5, 3.0, 8.0], [-1.35, 2.5, 0.2], [-1.35, 2.5, 0.2], 52), node: <>{luz}<Ruinas t={t} q={q} /><CharR6 lamp={false} flatSkin look={TEO_R6} pos={CHR} sit={1} idle={t} expr={lt > 0.35 ? "shocked" : "smile"} armR={-0.3} armL={-0.3} /><Dr q pos={[-2.5, 0, 0.7]} rotY={0.75} expr="talk" mouth={talk(s3, T.d[4])} armL={-0.1} armR={-0.75} tool t={t} /></> }; }
  const lt = t - s3 - T.d[4] - 0.06, k = smooth(lt, 0, 0.6); // puxa o ar... e corta
  return { sky: POS, fog: [30, 120], cam: glide(lt, 0.66, [0.3, 3.0, 5.2], [0, 2.95, 4.0], [0, 2.8, 0], [0, 2.75, 0], 44), node: <>{luz}<Ruinas t={t} q={q} /><Teo pos={CHR} o={0.05 + 0.2 * k} t={0} eyes="abre" tilt={-0.05 - 0.35 * k} arm={-0.3 - 0.2 * k} out={0.3 * k} /></> };
};

// ================= legenda =================
const LEG: [number, string, boolean?][] = [[0, "ABRE"], [T.s0 + 0.22, "A BOCA"], [T.s0 + 0.66, "E FALA"], [T.s0 + 1.02, "A!", true], [sa, "a", true], [sm, "ISSO!", true], [sm + 0.78, "AGORA"], [sm + 1.06, "FALA"], [sm + 1.36, "UM POUQUINHO"], [sm + 1.74, "MAIS ALTO", true], [s2, "FICOU"], [s2 + 0.28, "SÓ UM"], [s2 + 0.5, "POUQUINHO"], [s2 + 0.95, "VERMELHA", true], [s3, "AGORA"], [s3 + 0.36, "TOSSE", true]];
const FIM: [number, number][] = [[0, sa - 0.05], [sa, sa + T.d[1] + 0.12], [sm, S], [s2, s2 + T.d[3] + 0.2], [s3, T.total]];
export const Txt: React.FC<{ c: string; s: number; y: number; sc?: number; children: React.ReactNode }> = ({ c, s, y, sc = 1, children }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: y }}><div style={{ whiteSpace: "nowrap", fontFamily: "Poppins, Montserrat", fontWeight: 800, fontSize: s, lineHeight: 1, WebkitTextStroke: "20px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: c, transform: `scale(${sc})` }}>{children}</div></AbsoluteFill>
);
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  if (t >= S && t < Q) { const n = Math.min(9, 1 + Math.floor((t - S) * 5)), hit = [S, ...T.drops].reduce((a, d) => (t >= d ? d : a), S); const sz = Math.min(230, 1000 / (n * 0.76));
    return <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 80) * 7}px, ${Math.sin(t * 67) * 7}px)` }}><Txt c="#ffd400" s={sz} y={540} sc={1 + (n > 6 ? 0.07 : 0.28) * (1 - smooth(t, hit, hit + 0.18))}>{"A".repeat(n)}</Txt></AbsoluteFill>; }
  if (!FIM.some(([a, b]) => t >= a && t < b)) return null;
  const w = [...LEG].reverse().find((x) => t >= x[0]); if (!w) return null;
  return <Txt c={w[2] ? "#ffd400" : "#fff"} s={w[1].length > 8 ? 124 : 140} y={540} sc={1 + 0.16 * (1 - smooth(t, w[0], w[0] + 0.1))}>{w[1]}</Txt>;
};
const Cena: React.FC<{ t: number }> = ({ t }) => {
  const { width, height } = useVideoConfig(); const s = shotAt(t);
  return <>
    <ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}><Sky c={s.sky} fog={s.fog} /><CamRig cam={s.cam} />{s.node}</ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.32) 100%)" }} />
    {s.flash ? <AbsoluteFill style={{ background: `rgba(255,250,225,${Math.min(1, s.flash)})` }} /> : null}
  </>;
};
export const Grito: React.FC = () => { const t = useCurrentFrame() / 30; return <AbsoluteFill style={{ background: "#000" }}><Cena t={t} /><Legenda t={t} /></AbsoluteFill>; };
// quadro limpo (sem legenda) para a capa
export const GritoLimpo: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Cena t={useCurrentFrame() / 30} /></AbsoluteFill>;
