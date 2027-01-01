// "A Caixa Esquecida no Espaço" — cápsula do tempo da virada (pedido do dono, 31/12/2026). Modelo 2 (TEO_R6), Caramelo, JORGE, vó Dita/AVO.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6, CharR6 } from "../CharR6";
import T from "./capsula_timing.json";
import amp from "./capsula_amp.json";
import { Cam, smooth, lerp, glide, shake, B, Cyl, Label, Glow, Sky, CamRig, canvasTex, CP } from "./trem_parts";
import { Sun, JORGE } from "./divida_parts";
import { AVO } from "./rei_parts";
import { Caramelo, Puffs, h01, hr, terraTex } from "./Grito";

type V3 = [number, number, number];
const PI = Math.PI;
const L = T.starts, TOT = T.total;
const END = 2.6;
export const CAPSULA_FRAMES = Math.ceil((TOT + END) * 30);
const W = (line: number, k: number) => { const ws = T.words.filter((x) => x.line === line); return ws[Math.min(k, ws.length - 1)].s; };
const NOITE = "#1b1450";
const FUN = "900 100px Montserrat, sans-serif";

// ================= peças =================
const Bolha: React.FC<{ p: V3; r?: number }> = ({ p, r = 0.86 }) => (
  <group position={p}>
    <mesh renderOrder={5}><sphereGeometry args={[r, 32, 24]} /><meshStandardMaterial color="#cfefff" transparent opacity={0.16} roughness={0.05} metalness={0.1} depthWrite={false} /></mesh>
    <mesh position={[0, -r * 0.86, 0]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[r * 0.56, 0.08, 10, 32]} /><meshStandardMaterial color="#e9eef6" roughness={0.3} metalness={0.3} /></mesh>
  </group>
);
/** personagem com capacete de vidro */
const A: React.FC<CP & { armOut?: number; noHelm?: boolean }> = ({ noHelm, pos, rotY = 0, scale = 1, ...p }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
    <CharR6 lamp={false} flatSkin {...p} pos={[0, 0, 0]} idle={p.idle ?? 0} />
    {!noHelm && <Bolha p={[0, 3.42, 0]} r={0.95} />}
  </group>
);
const Dog: React.FC<{ p: V3; r?: V3; s?: number; t: number; chin?: boolean }> = ({ p, r, s = 1, t, chin }) => (
  <group position={p} rotation={r} scale={s}><Caramelo p={[0, 0, 0]} t={t} porta={false} oculos={false} calmo /><Bolha p={[0, 1.95, 1.05]} r={1.0} />{chin && <Chinelo p={[0, 1.35, 2.25]} r={[0.3, PI / 2, 0]} s={0.9} />}</group>
);
const Chinelo: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => <group position={p} rotation={r} scale={s}><B s={[0.62, 0.14, 1.35]} p={[0, 0, 0]} c="#1e8fe0" /><B s={[0.54, 0.04, 1.25]} p={[0, 0.08, 0]} c="#f4f8ff" />{[-1, 1].map((k) => <B key={k} s={[0.1, 0.1, 0.62]} p={[k * 0.15, 0.2, 0.18]} r={[-0.25, k * 0.42, 0]} c="#1e8fe0" />)}</group>;
const pedra = () => canvasTex("pedraC", 1024, 512, (g) => { g.fillStyle = "#a79bc8"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 110; i++) { const x = h01(i, 1) * 1024, y = h01(i, 2) * 512, r = 5 + h01(i, 3) * 22; g.fillStyle = "#8579ac"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#968abb"; g.beginPath(); g.arc(x + r * 0.16, y + r * 0.18, r * 0.76, 0, 7); g.fill(); } });
const Pedra: React.FC = () => <group><mesh position={[0, -9.97, 0]} receiveShadow><sphereGeometry args={[10, 64, 48]} /><meshStandardMaterial map={pedra()} roughness={1} /></mesh>{[[-5.2, -1.2, 1.1], [5.6, -1.6, 0.8], [-3.6, -0.7, -3.4], [4.0, -0.9, -3.9]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[i, i * 2, 0]} castShadow><dodecahedronGeometry args={[0.55 + (i % 2) * 0.3]} /><meshStandardMaterial color="#8d80b6" roughness={1} flatShading /></mesh>)}</group>;
const Ceu: React.FC<{ c?: V3 }> = ({ c = [0, 0, 0] }) => <group position={c}>{Array.from({ length: 170 }, (_, i) => { const a = h01(i, 1) * 2 * PI, y = hr(i, 2, -0.8, 0.95), r = Math.sqrt(1 - y * y) * 230, s = hr(i, 3, 0.7, 2.0); return <Glow key={i} p={[Math.cos(a) * r, y * 230, Math.sin(a) * r]} s={s * 2.2} c={i % 6 ? "#fff" : "#ffd890"} />; })}</group>;
const Terra: React.FC<{ p: V3; r: number; ry?: number; cara?: boolean; t?: number }> = ({ p, r, ry = -0.35, cara, t = 0 }) => (
  <group position={p}>
    <Glow p={[0, 0, -r * 0.3]} s={r * 3.1} c="#5ab4ff" o={0.75} />
    <mesh rotation={[0.1, ry + t * 0.05, 0]}><sphereGeometry args={[r, 64, 48]} /><meshStandardMaterial map={terraTex()} roughness={0.8} emissive="#16406a" emissiveIntensity={0.35} /></mesh>
    {cara && <>{[-1, 1].map((k) => <group key={k} position={[k * r * 0.3, r * 0.12, r * 0.95]}><mesh scale={[1, 1.25, 0.4]}><sphereGeometry args={[r * 0.15, 20, 16]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh><mesh position={[r * 0.03, 0, r * 0.05]} scale={[1, 1.2, 0.4]}><sphereGeometry args={[r * 0.08, 16, 12]} /><meshBasicMaterial color="#14102a" toneMapped={false} /></mesh></group>)}<mesh position={[0, -r * 0.2, r * 0.97]} rotation={[0, 0, PI]}><torusGeometry args={[r * 0.15, r * 0.03, 8, 24, PI]} /><meshBasicMaterial color="#14102a" toneMapped={false} /></mesh></>}
  </group>
);
// desenhos nas cartas (sem emoji de fonte)
const cartaTex = (txt: string, cor = "#1f2f6b") => canvasTex("carta" + txt, 512, 340, (g) => {
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 512, 340);
  for (let i = 0; i < 17; i++) { g.fillStyle = i % 2 ? "#e8302a" : "#2a7ad8"; for (const y of [0, 322]) { g.beginPath(); g.moveTo(i * 32, y); g.lineTo(i * 32 + 24, y); g.lineTo(i * 32 + 16, y + 18); g.lineTo(i * 32 - 8, y + 18); g.fill(); } }
  g.fillStyle = cor;
  if (txt === "<3") { g.fillStyle = "#ff2f5a"; g.beginPath(); g.moveTo(256, 280); g.bezierCurveTo(60, 160, 120, 40, 256, 120); g.bezierCurveTo(392, 40, 452, 160, 256, 280); g.fill(); return; }
  if (txt === "*") { g.fillStyle = "#ffb800"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? 52 : 125; g.lineTo(256 + Math.cos(a) * r, 178 + Math.sin(a) * r); } g.fill(); return; }
  if (txt === ":)") { g.fillStyle = "#ffcc22"; g.beginPath(); g.arc(256, 170, 120, 0, 7); g.fill(); g.fillStyle = "#2a1a10"; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(256 + k * 42, 145, 14, 22, 0, 0, 7); g.fill(); } g.lineWidth = 14; g.strokeStyle = "#2a1a10"; g.lineCap = "round"; g.beginPath(); g.arc(256, 180, 60, 0.3, PI - 0.3); g.stroke(); return; }
  const ls = txt.split("|"); let sz = ls.length > 2 ? 78 : ls.length > 1 ? 104 : 170; g.font = FUN.replace("100", String(sz));
  while (Math.max(...ls.map((l) => g.measureText(l).width)) > 450) { sz -= 4; g.font = FUN.replace("100", String(sz)); }
  g.textAlign = "center"; g.textBaseline = "middle"; ls.forEach((l, i) => g.fillText(l, 256, 175 + (i - (ls.length - 1) / 2) * sz * 1.08));
});
const Carta: React.FC<{ p: V3; r?: V3; s?: number; txt: string; cor?: string }> = ({ p, r, s = 1, txt, cor }) => <group position={p} rotation={r} scale={s}><mesh castShadow><boxGeometry args={[1.5, 1.0, 0.05]} /><meshStandardMaterial color="#fff4e0" /></mesh>{[1, -1].map((k) => <mesh key={k} position={[0, 0, k * 0.028]} rotation={[0, k > 0 ? 0 : PI, 0]}><planeGeometry args={[1.5, 1.0]} /><meshBasicMaterial map={cartaTex(txt, cor)} toneMapped={false} /></mesh>)}</group>;
const TXT = ["ANA", "<3", "OI", "PASSAR|DE ANO", "*", "JOÃO", ":)", "VER|O MAR", "LUCAS", "CASA|PRÓPRIA", "<3", "BIA", "OI"];
const CORES = ["#1f2f6b", "#c8282a", "#1f8a4a", "#7a3ab8"];
/** caixa de correio gigante: abre (0..1) levanta a tampa */
const CX: V3 = [-1.5, 0, -0.6];
const Caixa: React.FC<{ p?: V3; r?: V3; abre?: number; pulo?: number; ok?: boolean; cheia?: boolean }> = ({ p = CX, r, abre = 0, pulo = 0, ok, cheia }) => (
  <group position={[p[0], p[1] + pulo, p[2]]} rotation={r}>
    <B s={[3.1, 2.7, 2.3]} p={[0, 1.45, 0]} c="#e8342c" rough={0.45} />
    <B s={[3.3, 0.24, 2.5]} p={[0, 0.14, 0]} c="#f6c12e" rough={0.4} />
    {[-1, 1].map((k) => <B key={k} s={[0.22, 2.7, 2.4]} p={[k * 1.5, 1.45, 0]} c="#f6c12e" rough={0.4} />)}
    <B s={[2.9, 0.06, 2.1]} p={[0, 2.8, 0]} c="#3a0a0e" />
    <group position={[0, 2.84, -1.2]} rotation={[-abre * 1.9, 0, 0]}><B s={[3.3, 0.42, 2.5]} p={[0, 0.2, 1.2]} c="#ff5148" rough={0.4} /><B s={[0.8, 0.5, 0.14]} p={[0, 0.02, 2.5]} c="#f6c12e" metal={0.4} rough={0.3} /></group>
    <Label p={[0, 1.98, 1.17]} txt={ok ? "CHEGOU!" : "SÓ ABRE NO"} bg={ok ? "#1f9a4a" : "#1a1440"} fg="#fff" s={[2.5, 0.62]} size={100} glow />
    <Label p={[0, 1.2, 1.17]} txt={ok ? "2027" : "FIM DE 2027"} bg={ok ? "#1f9a4a" : "#1a1440"} fg="#ffd400" s={[2.5, 0.78]} size={110} glow />
    <B s={[1.5, 0.12, 0.05]} p={[0, 0.58, 1.17]} c="#3a0a0e" />
    <group position={[1.72, 1.7, 0.2]} rotation={[abre * -1.5, 0, 0]}><B s={[0.1, 1.5, 0.14]} p={[0, 0.7, 0]} c="#e9eef6" /><B s={[0.1, 0.5, 0.8]} p={[0, 1.3, 0.36]} c="#2a8af0" /></group>
    {cheia && abre > 0.3 && TXT.slice(0, 8).map((x, i) => <Carta key={i} p={[-1 + (i % 4) * 0.66, 3.0 + (i % 3) * 0.16, -0.4 + Math.floor(i / 4) * 0.7]} r={[-0.5, hr(i, 1, -0.4, 0.4), hr(i, 2, -0.5, 0.5)]} s={0.72} txt={x} cor={CORES[i % 4]} />)}
  </group>
);
const Foguete: React.FC<{ p: V3; r?: V3; s?: number; fogo?: number; t?: number; dog?: boolean }> = ({ p, r, s = 1, fogo = 0, t = 0, dog }) => (
  <group position={p} rotation={r} scale={s}>
    <Cyl p={[0, 2.3, 0]} r={1.0} h={3.2} c="#f4f6fb" /><mesh position={[0, 4.75, 0]} castShadow><coneGeometry args={[1.0, 1.7, 20]} /><meshStandardMaterial color="#ff7a1a" roughness={0.45} /></mesh><Cyl p={[0, 0.8, 0]} r={1.06} h={0.35} c="#ff7a1a" />
    {[0, 1, 2].map((i) => <group key={i} rotation={[0, (i * 2 * PI) / 3 + 0.5, 0]}><B s={[0.9, 1.5, 0.16]} p={[1.3, 0.75, 0]} r={[0, 0, 0.3]} c="#ff7a1a" /></group>)}
    <mesh position={[0, 3.0, 0.86]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.72, 0.72, 0.4, 28]} /><meshStandardMaterial color="#33415e" metalness={0.5} roughness={0.3} /></mesh>
    <mesh position={[0, 3.0, 1.07]}><circleGeometry args={[0.58, 28]} /><meshBasicMaterial color={dog ? "#ffe9b0" : "#8fd8ff"} toneMapped={false} /></mesh>
    {dog && <group position={[0, 2.0, 0.55]} scale={0.56}><Caramelo p={[0, 0, 0]} t={t * 0.6} porta={false} oculos={false} calmo /></group>}
    {fogo > 0 && <>{[["#ff6a1a", 0.8, 3.4], ["#ffd23a", 0.5, 2.4], ["#ffffff", 0.25, 1.4]].map(([c, w, h], i) => { const k = fogo * (1 + Math.sin(t * 55 + i) * 0.14); return <mesh key={i} position={[0, 0.5 - ((h as number) * k) / 2, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[w as number, (h as number) * k, 16]} /><meshBasicMaterial color={c as string} toneMapped={false} transparent opacity={0.92} /></mesh>; })}<Glow p={[0, -0.6, 0]} s={6 * fogo} c="#ffb040" o={0.8} /></>}
  </group>
);
const Coxinha: React.FC<{ p: V3; s?: number; r?: V3 }> = ({ p, s = 1, r }) => <group position={p} scale={s} rotation={r}><mesh castShadow><sphereGeometry args={[0.8, 28, 20]} /><meshStandardMaterial color="#d98a2e" roughness={0.9} /></mesh><mesh position={[0, 0.85, 0]} castShadow><coneGeometry args={[0.66, 1.35, 28]} /><meshStandardMaterial color="#e29a3c" roughness={0.9} /></mesh>{Array.from({ length: 46 }, (_, i) => { const a = h01(i, 1) * 2 * PI, y = hr(i, 2, -0.6, 0.45), r0 = Math.sqrt(0.66 - y * y); return <B key={i} s={[0.07, 0.07, 0.07]} p={[Math.cos(a) * r0, y, Math.sin(a) * r0]} r={[i, i, 0]} c={i % 2 ? "#f4bc62" : "#b86a1c"} cast={false} />; })}</group>;
const Confete: React.FC<{ k: number; p: V3; n?: number }> = ({ k, p, n = 70 }) => k < 0 ? null : <group position={p}>{Array.from({ length: n }, (_, i) => { const a = h01(i, 1) * 2 * PI, e = 1 - Math.exp(-k * 2.4), d = hr(i, 2, 1, 6) * e; return <B key={i} s={[0.2, 0.03, 0.13]} p={[Math.cos(a) * d, hr(i, 3, 1.5, 6.5) * e - k * 0.5, Math.sin(a) * d * 0.7]} r={[k * 6 + i, k * 4, i]} c={["#ff3b6a", "#ffd400", "#3fd16b", "#3aa8ff", "#ff8a2a", "#c86aff"][i % 6]} cast={false} />; })}</group>;
const Fogos: React.FC<{ t: number; c: V3; r: number; n?: number }> = ({ t, c, r, n = 7 }) => <>{Array.from({ length: n }, (_, b) => { const ph = (t * 0.9 + b * 0.37) % 1, a = (b / n) * 2 * PI + Math.floor(t * 0.9 + b * 0.37) * 1.3, cx = c[0] + Math.cos(a) * r * 1.15, cy = c[1] + Math.sin(a) * r * 1.05; return Array.from({ length: 12 }, (_, i) => { const q = (i / 12) * 2 * PI, d = r * 0.34 * (1 - Math.exp(-ph * 4)); return <Glow key={b + "-" + i} p={[cx + Math.cos(q) * d, cy + Math.sin(q) * d, c[2] + r * 0.9]} s={r * 0.16 * (1 - ph * 0.5)} c={["#ffd400", "#ff5a8a", "#6ad8ff", "#9aff6a", "#ff9a3a"][b % 5]} o={Math.min(1, (1 - ph) * 1.8)} />; }); })}</>;
const Luz: React.FC<{ span?: number }> = ({ span = 13 }) => <><Sun at={[0, 0, 0]} span={span} c="#fff0d8" i={2.5} hemi={["#b8c4ff", "#6a4a8a", 1.5]} /><directionalLight position={[6, 8, 30]} intensity={1.15} color="#fff2e0" /></>;

// ================= planos =================
type Shot = { cam: Cam; node: React.ReactNode; sky?: string; flash?: number };
const TE: V3 = [1.6, 0, 0.5]; // lugar do Téo, ao lado da caixa
const DOGP: V3 = [4.1, -0.9, -0.4];
const bob = (t: number, k = 0) => Math.abs(Math.sin(t * 2.6 + k)) * 0.12;
const DIAT = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const mesAt = (t: number) => Math.max(0, Math.min(11, Math.floor(((t - L[3]) / (W(4, 9) - L[3])) * 12)));
const Base: React.FC<{ t: number; terra?: V3; tr?: number; foguete?: boolean }> = ({ t, terra = [4, 11, -46], tr = 15, foguete = true }) => <><Ceu /><Pedra /><Luz /><Terra p={terra} r={tr} t={t} />{foguete && <Foguete p={[5.6, -1.9, -4.2]} r={[0, -0.3, -0.16]} s={0.9} />}</>;
// órbita vista de cima (inclinada)
const OR = 15;
const orb = (a: number): V3 => [Math.sin(a) * OR * 0.6, 0, Math.cos(a) * OR];
const Orbita: React.FC<{ a: number; t: number }> = ({ a, t }) => <group>
  <Ceu /><ambientLight intensity={0.9} /><pointLight position={[0, 2, 0]} intensity={900} distance={60} color="#fff0c0" />
  <mesh><sphereGeometry args={[3.6, 40, 30]} /><meshBasicMaterial color="#ffc31e" toneMapped={false} /></mesh><Glow p={[0, 0, 0]} s={22 + Math.sin(t * 7) * 0.8} c="#ffae2a" o={0.9} />
  {Array.from({ length: 72 }, (_, i) => { const q = (i / 72) * 2 * PI; return <mesh key={i} position={orb(q)} rotation={[0, q, 0]}><boxGeometry args={[0.75, 0.1, 0.16]} /><meshBasicMaterial color={q <= a ? "#ffd400" : "#6a60b0"} toneMapped={false} /></mesh>; })}
  <Terra p={orb(a)} r={2.3} ry={a * 3} />
  <group position={[0, 1.2, OR + 3.9]} scale={0.95}><Caixa p={[0, 0, 0]} r={[0, 0, Math.sin(t * 9) * 0.04]} /></group>
</group>;

function shotAt(t: number, m: number): Shot {
  const list: [number, (x: number) => Shot][] = [];
  const add = (a: number, f: (x: number) => Shot) => list.push([a, f]);
  const say = (i: number) => (t >= L[i] && t < (L[i + 1] ?? TOT) ? m : 0);
  // 0 gancho: a caixa cai na pedra, o Téo bate nela
  add(0, (x) => { const q = x < 0.3 ? 2.2 * (1 - (x / 0.3) ** 2) : Math.abs(Math.sin((x - 0.3) * 13)) * 0.35 * Math.exp(-(x - 0.3) * 7), s = shake(x, 0.3, 0.16); return { cam: glide(x, 1.9, [-0.35, 3.0 + s, 13.6], [0.3, 3.3 + s, 15.2], [-0.35, 1.1, 0], [0.3, 1.5, 0], 46), node: <><Base t={t} /><Caixa pulo={q} /><Puffs p={[CX[0], 0, 0.6]} k={x - 0.3} n={14} r={3.4} s={0.5} c={["#d8cef4", "#c4b8e6"]} /><A look={TEO_R6} pos={TE} rotY={-0.15} expr="happy" mouth={say(0)} idle={t} armL={-1.3 - Math.max(0, Math.sin(x * 9)) * 0.5} armR={-0.3} /><Dog p={DOGP} r={[0, -0.5, 0]} t={t} s={0.85} /></> }; });
  // 1 de propósito (close)
  add(L[1], (x) => ({ cam: glide(x, 1, [1.5, 3.6, 6.6], [1.6, 3.55, 5.4], [1.75, 3.2, 0.5], [1.75, 3.25, 0.5], 42, -0.05), node: <><Base t={t} /><Caixa /><A look={TEO_R6} pos={TE} rotY={0} expr="smug" mouth={say(1)} idle={t} armR={-1.9} headTilt={-0.06} /></> }));
  // 2 a Terra segue viagem
  add(L[2], (x) => { const k = smooth(x, 0.5, 2.6); return { cam: glide(x, 2.6, [-1.5, 4.6, 15], [0.5, 5.2, 18.5], [0.2, 3.6, 0], [0.6, 5.2, 0], 50), node: <><Base t={t} terra={[lerp(-1, 52, k), lerp(14, 22, k), lerp(-46, -95, k)]} /><Caixa /><A look={TEO_R6} pos={TE} rotY={PI - 0.5} idle={t} armR={-2.7 + Math.sin(t * 12) * 0.3} /><Dog p={DOGP} r={[0, PI + 0.3, 0]} t={t} s={0.85} /></> }; });
  // 3-4 volta no Sol
  add(L[3], (x) => { const a = 2 * PI * Math.min(0.985, ((t - L[3]) / (W(4, 9) - L[3])) ** 0.9); return { cam: glide(x, 3.6, [0, 33, 34], [0, 29, 38], [0, -1, 3], [0, -1, 3.4], 47), node: <Orbita a={a} t={t} /> }; });
  // 5 abre
  add(L[5], (x) => { const k = smooth(x, 0.12, 0.38); return { flash: x > 0.14 && x < 0.3 ? 0.35 : 0, cam: glide(x, 1.3, [0, 3.0, 11.5], [0, 4.2, 14], [-0.4, 1.3, 0], [0.1, 2.6, 0], 52), node: <><Base t={t} /><Caixa abre={k} cheia /><Glow p={[CX[0], 3.4, -0.4]} s={7 * k + 0.01} c="#ffe08a" o={0.8} />{TXT.map((s, i) => { const e = 1 - Math.exp(-Math.max(0, x - 0.18) * 2.6), a = (i / TXT.length) * 2 * PI; return e > 0 ? <Carta key={i} p={[CX[0] + Math.cos(a) * 3.6 * e, 2.9 + hr(i, 2, 1.2, 5.4) * e, 0.2 + Math.sin(a) * 2.2 * e]} r={[Math.sin(x * 3 + i) * 0.5, Math.sin(x * 2 + i) * 0.6, hr(i, 4, -0.5, 0.5)]} txt={s} cor={CORES[i % 4]} s={0.9} /> : null; })}<Confete k={x - 0.18} p={[CX[0], 3, 0.3]} /><A look={TEO_R6} pos={[TE[0] + 0.5, bob(t * 2), TE[2]]} rotY={-0.3} expr="happy" mouth={say(5)} idle={t} armL={-2.8} armR={-2.8} /></> }; });
  // 6 me manda uma carta: aponta para a câmera
  add(L[6], (x) => ({ cam: glide(x, 1.2, [0.2, 3.3, 8.0], [0.2, 3.4, 6.6], [0.2, 3.0, 0], [0.2, 3.05, 0], 44), node: <><Base t={t} /><Caixa p={[-3.5, 0, -2.4]} abre={1} cheia /><A look={TEO_R6} pos={[0.2, 0, 0]} expr="smile" mouth={say(6)} idle={t} armR={-1.5 + Math.sin(x * 10) * 0.08} armL={-0.3} /></> }));
  // 7 cartas voando para dentro: nome, emoji, sonho
  add(L[7], (x) => { const ks: [number, string, number][] = [[W(7, 4), "ANA", 0], [W(7, 6), ":)", 1], [W(7, 8), "VER|O MAR", 2]]; return { cam: glide(x, 2.5, [0.2, 5.0, 13.4], [0, 4.9, 12.2], [0.1, 2.1, 0], [0, 2.3, 0], 48), node: <><Base t={t} /><Caixa abre={1} cheia /><A look={TEO_R6} pos={[2.0, 0, 0]} rotY={-0.4} expr="talk" mouth={say(7)} idle={t} armL={-1.5} />{ks.map(([a, s, i]) => { const k = smooth(t, a - 0.12, a + 0.62); return t > a - 0.03 && k < 1 ? <Carta key={i} p={[lerp(0.9, CX[0], k), lerp(3.6, 3.1, k) + Math.sin(k * PI) * 2.0, lerp(4.4, -0.3, k)]} r={[-k * 0.8, k * 0.6, Math.sin(k * 7) * 0.2]} s={1.35 - k * 0.3} txt={s} cor={CORES[i]} /> : null; })}{Array.from({ length: 9 }, (_, i) => { const k = (x * 0.75 + i / 9) % 1, sd = i % 2 ? 1 : -1; return <Carta key={i} p={[lerp(sd * hr(i, 1, 5, 9), CX[0], k), lerp(hr(i, 2, 5, 9), 3.0, k * k), lerp(-5, -0.5, k)]} r={[x * 3 + i, x * 2, 0]} s={0.7} txt={TXT[i + 2]} cor={CORES[i % 4]} />; })}</> }; });
  // 8 só um oi: carta gigante esmaga a câmera
  add(L[8], (x) => ({ cam: { pos: [0, 3.2, 9 + shake(x, 0.5, 0.12)], look: [0, 3.0, 0], fov: 44 }, node: <><Base t={t} /><A look={TEO_R6} pos={[0, bob(t), 0]} expr="happy" mouth={say(8)} idle={t} armL={-2.95} armR={-2.95} /><Carta p={[0, 5.15 + Math.sin(t * 5) * 0.06, 0.55]} r={[0, 0, Math.sin(t * 5) * 0.06]} s={lerp(0.6, 1.9, smooth(x, 0.05, 0.4))} txt="OI" /></> }));
  // 9 vizinho ronca
  add(L[9], (x) => { const z = Math.sin(x * 7); return { cam: glide(x, 1.6, [0.6, 3.7, 11], [0.2, 3.6, 9.8], [0.1, 1.5, 0], [0, 1.5, 0], 46), node: <><Base t={t} /><Caixa p={[-2.9, 0, -2.2]} abre={1} cheia /><A look={JORGE} pos={[0, 0, 0]} expr={x < 0.75 ? "smile" : "happy"} headTilt={x < 0.75 ? 0 : 0.22 + z * 0.06} armL={-1.45} armR={-1.45} mouth={x > 0.75 ? 0.5 + 0.5 * z : 0} idle={t} /><Carta p={[0, 1.95, 1.95]} r={[-0.1, 0, 0.03]} s={1.45} txt="EM 2027|EU PARO DE|RONCAR" />{x > 0.75 && [0, 1, 2].map((i) => { const k = ((x - 0.75) * 1.3 + i / 3) % 1; return <group key={i} position={[0.9 + k * 1.3 + Math.sin(k * 6) * 0.2, 4.2 + k * 2, 0.6]} scale={0.5 + k}><Z /></group>; })}</> }; });
  // 10 vó com a coxinha
  add(L[10], (x) => ({ cam: glide(x, 1.4, [1.3, 4.3, 11], [0.8, 4.2, 9.6], [0.5, 1.6, 0], [0.5, 1.6, 0], 46), node: <><Base t={t} /><Caixa p={[-3.2, 0, -2.2]} abre={1} cheia /><A look={AVO} pos={[0.5, 0, 0]} rotY={-0.1} expr="happy" idle={t} armL={-1.7} armR={-1.7} /><Coxinha p={[0.5, 1.45 + lerp(1.6, 0, smooth(x, 0, 0.3)) + Math.sin(x * 9) * 0.05, 1.75]} s={lerp(0.5, 0.88, smooth(x, 0, 0.3))} r={[0, x, 0.06]} /><Glow p={[0.5, 4.5, 1.6]} s={1.6} c="#fff" o={0.25} /></> }));
  // 11 Vó, é um ano!
  add(L[11], (x) => ({ cam: glide(x, 1, [0.1, 3.5, 7.4], [0, 3.5, 6.0], [0, 3.2, 0], [0, 3.2, 0], 42, 0.05), node: <><Base t={t} /><A look={TEO_R6} pos={[0, 0, 0]} expr="shocked" mouth={say(11)} idle={t} armL={-2.6} armR={-2.6} armOut={0.15} /><Coxinha p={[1.75, 1.1, 1.0]} s={0.7} r={[0, x, -0.1]} /></> }));
  // 12 Caramelo e o chinelo
  add(L[12], (x) => { const k = smooth(x, 0.95, 1.5); return { cam: glide(x, 1.8, [3.2, 2.7, 8.2], [2.0, 3.3, 8.6], [0.9, 1.7, 0.4], [-0.2, 2.5, 0], 46), node: <><Base t={t} /><Caixa abre={1} cheia /><Dog p={[1.4, Math.sin(k * PI) * 0.5, 0.8]} r={[0, lerp(0.15, -0.9, smooth(x, 0.6, 1.0)), 0]} t={t} s={1.1} chin={x < 0.95} />{x >= 0.95 && k < 1 && <Chinelo p={[lerp(0.4, CX[0], k), lerp(1.7, 3.0, k) + Math.sin(k * PI) * 2.2, lerp(2.4, -0.3, k)]} r={[k * 9, 0.6, 0]} s={1.1} />}<A look={TEO_R6} pos={[4.1, -0.75, -1.6]} rotY={-0.6} expr="angry" idle={t} armL={-0.9} armR={-0.9} /></> }; });
  // 13 meia-noite: fogos, a Terra vai embora
  add(L[13], (x) => { const TP: V3 = [0, 13, -46]; return { flash: x < 0.08 ? 0.4 : 0, cam: glide(x, 1.2, [0, 3.6, 16], [0, 4.0, 17.5], [0, 5.6, 0], [0, 5.8, 0], 52), node: <><Base t={t} terra={TP} tr={14} /><Terra p={TP} r={14.05} cara /><Fogos t={t} c={TP} r={14} /><Caixa p={[-2.6, 0, -0.5]} /><A look={TEO_R6} pos={[1.2, bob(t * 2), 0]} rotY={PI} idle={t} armL={-2.9} armR={-2.9} /><Dog p={[3.6, -0.6, 0]} r={[0, PI, 0]} t={t} s={0.85} /></> }; });
  add(W(13, 2) - 0.05, (x) => { const k = smooth(x, 0.2, 2.4), TP: V3 = [lerp(13, 50, k), lerp(16, 30, k), lerp(-46, -130, k)]; return { cam: glide(x, 2.3, [-2.4, 3.3, 9.5], [-3.2, 3.8, 11.5], [1.6, 4.2, 0], [2.4, 5.4, 0], 50), node: <><Base t={t} terra={TP} tr={14} /><Terra p={TP} r={14.05} cara /><Fogos t={t} c={TP} r={14} n={5} /><A look={TEO_R6} pos={[1.0, 0, 0]} rotY={PI - 0.9} expr="happy" mouth={say(13)} idle={t} armR={-2.8} armL={-2.8 + Math.sin(t * 12) * 0.25} armOut={0.1} /><Caixa p={[-2.8, 0, -3.6]} /></> }; });
  // 14 já em 2027
  add(L[14], (x) => { const q = x < 0.42 ? 9 * (1 - (x / 0.42) ** 2) : Math.abs(Math.sin((x - 0.42) * 12)) * 0.5 * Math.exp(-(x - 0.42) * 6), k = smooth(x, W(14, 11) - L[14], W(14, 11) - L[14] + 0.3), s = shake(x, 0.42, 0.2); return { sky: "#8ed4ff", flash: x < 0.08 ? 0.5 : 0, cam: glide(x, 3.2, [1.4, 3.6 + s, 14], [0.3, 4.6 + s, 12], [0, 1.2, 0], [0, 2.3, 0], 46), node: <><Sun at={[0, 0, 0]} span={16} c="#fff0d0" i={2.6} hemi={["#dff2ff", "#6a9a5a", 1.4]} /><B s={[200, 0.2, 200]} p={[0, -0.1, -60]} c="#7ccb5e" cast={false} />{Array.from({ length: 9 }, (_, i) => <group key={i} position={[-20 + i * 5, 0, -15 - (i % 3) * 3]}><B s={[3.8, 3.4, 3.4]} p={[0, 1.7, 0]} c={["#f4a65a", "#f2d06a", "#e88a8a", "#8ac8e0"][i % 4]} /><mesh position={[0, 4.3, 0]} rotation={[0, PI / 4, 0]} castShadow><coneGeometry args={[3.3, 1.9, 4]} /><meshStandardMaterial color={i % 2 ? "#c8483a" : "#4a6a9a"} /></mesh><B s={[0.9, 1.6, 0.1]} p={[0, 0.8, 1.72]} c="#6a4426" />{[-1.2, 1.2].map((w) => <B key={w} s={[0.8, 0.8, 0.1]} p={[w, 2.0, 1.72]} c="#dff4ff" />)}</group>)}{[[-7, -7], [7.5, -8], [-4.6, -10]].map(([a, b], i) => <group key={i} position={[a, 0, b]}><B s={[0.5, 2, 0.5]} p={[0, 1, 0]} c="#7a4a2a" /><B s={[2.6, 2.2, 2.6]} p={[0, 3, 0]} c="#3f9f48" /><B s={[1.7, 1.2, 1.7]} p={[0, 4.6, 0]} c="#58b858" /></group>)}<Caixa p={[0, 0, 0]} pulo={q} abre={k} cheia ok={x > 0.42} /><Puffs p={[0, 0, 1]} k={x - 0.42} n={18} r={5} s={0.8} />{k > 0 && <><Glow p={[0, 3.4, 0]} s={8 * k} c="#ffe08a" o={0.7} /><Confete k={x - (W(14, 11) - L[14])} p={[0, 3, 0.4]} /><Carta p={[0, lerp(2.8, 5.0, k), lerp(0, 2.4, k)]} r={[0, 0, Math.sin(t * 4) * 0.08]} s={lerp(0.6, 1.9, k)} txt="A SUA|CARTA" cor="#c8282a" /></>}</> }; });
  // 15 probleminha (close, silêncio)
  add(L[15], (x) => ({ cam: glide(x, 1.5, [0.1, 3.5, 7.2], [0, 3.45, 5.2], [0, 3.2, 0], [0, 3.25, 0], 40), node: <><Base t={t} terra={[40, 30, -130]} tr={1} foguete={false} /><A look={TEO_R6} pos={[0, 0, 0]} expr={x < 0.95 ? "smile" : "worried"} mouth={say(15)} idle={0} armL={0} armR={0} /></> }));
  // 16 esqueci de ir junto: pequenininho na pedra
  add(L[16], (x) => ({ cam: glide(x, 1.7, [0, 4, 15], [0, 8, 44], [0, 2.5, 0], [0, 0.5, 0], 48), node: <><Base t={t} terra={[17, 27, -90]} tr={2.4} foguete={false} /><Caixa /><A look={TEO_R6} pos={TE} expr="worried" mouth={say(16)} idle={t} /></> }));
  // 17 Caramelo! no foguete
  add(L[17], (x) => { const d = smooth(x, 0.9, 4.2); return { cam: glide(x, 1.6, [-3.4, 3.4, 8.6], [-3.6, 3.9, 9.6], [1.2, 4.6, -2], [1.6, 5.2, -2], 50), node: <><Base t={t} terra={[10, 30, -90]} tr={3} foguete={false} /><Foguete p={[lerp(3.3, 12, d), lerp(3.6, 26, d) + Math.sin(t * 20) * 0.04, lerp(-3.4, -60, d)]} r={[0.05, -0.45, -0.22]} s={1.15} fogo={1} t={t} dog /><A look={TEO_R6} pos={[-0.9, bob(t * 3), 0.6]} rotY={PI - 0.55} expr="shocked" mouth={say(17)} idle={t} armR={-2.8 + Math.sin(t * 15) * 0.2} armL={-2.8 - Math.sin(t * 15) * 0.2} /></> }; });
  // 18 fim: sentado na caixa, esperando
  add(TOT - 0.05, (x) => ({ cam: glide(x, 2.7, [0.2, 4.6, 14], [0, 4.5, 11.8], [0, 4.4, 0], [0, 4.3, 0], 46), node: <><Base t={t} terra={[14, 26, -90]} tr={3} foguete={false} /><Caixa p={[0, 0, -0.4]} r={[0, PI, 0]} /><A look={TEO_R6} pos={[0, 1.72, 0.1]} sit={1} expr="worried" idle={t} headTilt={0.1} armL={-0.5} armR={-0.5} /></> }));
  let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++;
  return list[i][1](t - list[i][0]);
}
const Z = () => <>{[[0, 0.3, 0], [0, -0.3, 0]].map((p, i) => <mesh key={i} position={p as V3}><boxGeometry args={[0.7, 0.14, 0.1]} /><meshBasicMaterial color="#8fe0ff" toneMapped={false} /></mesh>)}<mesh rotation={[0, 0, 0.72]}><boxGeometry args={[0.76, 0.14, 0.1]} /><meshBasicMaterial color="#8fe0ff" toneMapped={false} /></mesh></>;

// ================= telas =================
const txt = (sz: number, c = "#fff"): React.CSSProperties => ({ fontFamily: "Montserrat", fontWeight: 900, fontSize: sz, color: c, WebkitTextStroke: `${Math.round(sz * 0.16)}px #120a30`, paintOrder: "stroke fill", lineHeight: 1.02, textAlign: "center" });
const pop = (x: number) => 0.6 + 0.4 * smooth(x, 0, 0.16) + 0.12 * Math.sin(Math.min(1, x / 0.3) * PI);
const Hud: React.FC<{ t: number }> = ({ t }) => {
  const at = (top: number, x: number, kids: React.ReactNode) => <AbsoluteFill style={{ top, alignItems: "center" }}><div style={{ transform: `scale(${pop(x)})` }}>{kids}</div></AbsoluteFill>;
  if (t < L[2]) return at(210, t + 0.2, <><div style={txt(88)}>ESTE VÍDEO SOME</div><div style={txt(108, "#ffd400")}>À MEIA-NOITE</div></>);
  if (t >= L[3] && t < L[5]) { const m = mesAt(t); return at(250, t - L[3], <><div style={txt(150)}>{DIAT[m]}</div><div style={txt(170, "#ffd400")}>2027</div></>); }
  if (t >= L[6] && t < L[8]) return at(260, t - L[6], <div style={{ background: "#fff", border: "12px solid #120a30", borderRadius: 60, padding: "18px 54px 26px", position: "relative" }}><span style={{ ...txt(112, "#7a2af0"), WebkitTextStroke: "0" }}>COMENTA!</span><div style={{ position: "absolute", bottom: -46, left: 120, width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: "48px solid #120a30" }} /></div>);
  if (t >= L[11] && t < L[12]) return at(260, t - L[11], <div style={txt(140, "#ffd400")}>365 DIAS!</div>);
  if (t >= L[13] && t < W(13, 2) - 0.05) return at(250, t - L[13], <div style={txt(230, "#3dff8a")}>00:00</div>);
  if (t >= L[14] && t < W(14, 11) - 0.05) return at(270, t - L[14], <div style={txt(190, "#ffd400")}>2027</div>);
  if (t >= TOT - 0.05) return at(250, t - TOT + 0.05, <><div style={txt(96)}>FALTAM</div><div style={txt(190, "#ffd400")}>365 DIAS</div></>);
  return null;
};
const Fim: React.FC<{ x: number }> = ({ x }) => x < 0.35 ? null : <AbsoluteFill style={{ top: 1230, alignItems: "center" }}><div style={{ transform: `scale(${pop(x - 0.35)})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}><div style={txt(84)}>O QUE VAI NA</div><div style={txt(104, "#ffd400")}>SUA CARTA?</div><div style={txt(48)}>@mundoemhistorias</div></div></AbsoluteFill>;
const HOT = /vídeo|sumir|volta$|escreve|caixa|espaço|propósito|terra|sol|dois|mil|vinte|sete|abre|carta|nome|emoji|sonho|oi\.|roncar|coxinha|ano!|chinelo|meia-noite|chegou|probleminha|esqueci|caramelo/i;
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  let i = -1; T.words.forEach((w, k) => { if (t >= w.s) i = k; });
  if (i < 0) return null;
  const w = T.words[i], nx = T.words[i + 1], end = nx && nx.line === w.line ? nx.s : (L[w.line + 1] ?? TOT) - 0.03;
  if (t >= end) return null;
  // "dois mil e vinte e sete" aparece como 2027
  const ws = T.words.filter((z) => z.line === w.line), a = ws.findIndex((z) => z.w === "dois"), k = ws.indexOf(w);
  const ano = a >= 0 && k >= a && k <= a + 5;
  const s = ano ? "2027" : w.w.replace(/[,.:;!?…]+$/, "");
  const ini = ano ? ws[a].s : w.s;
  return <AbsoluteFill style={{ top: 1230, alignItems: "center" }}><div style={{ fontFamily: "Poppins, Montserrat", fontWeight: 800, fontSize: s.length > 9 ? 112 : 136, textTransform: "uppercase", WebkitTextStroke: "20px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: ano || HOT.test(w.w) ? "#ffd400" : "#fff", transform: `scale(${1 + 0.16 * (1 - smooth(t, ini, ini + 0.1))})` }}>{s}</div></AbsoluteFill>;
};
export const Capsula: React.FC<{ limpo?: boolean }> = ({ limpo }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), t = f / 30;
  const s = shotAt(t, (amp as number[])[f] ?? 0);
  return (
    <AbsoluteFill style={{ background: NOITE }}>
      <ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10], far: 600 }}>
        <Sky c={s.sky ?? NOITE} fog={[200, 700]} /><CamRig cam={s.cam} />{s.node}
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(8,0,40,0.38) 100%)" }} />
      {!limpo && <><Hud t={t} /><Legenda t={t} />{t >= TOT && <Fim x={t - TOT} />}</>}
      {s.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${s.flash})` }} /> : null}
    </AbsoluteFill>
  );
};
export const CapsulaLimpo: React.FC = () => <Capsula limpo />;
