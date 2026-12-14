// TÉO EXPLICA — "Como funciona o elevador" (14/12/2026). Modelo 1 (Char/TEO, cidade colorida).
// Um mundo só (prédio em corte "de boneca" com o poço do elevador), o elevador ganhando peças ao longo do vídeo.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, Look, Cam } from "../Scene";
import { Expr } from "../tex";
import timing from "./elevador_timing.json";
import amp from "./elevador_amp.json";

// ================= tempo =================
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const ELEVADOR_FRAMES = Math.ceil((TOTAL + 3.0) * 30);
const W = (line: number, frag: string) => {
  const ws = WORDS.filter((x) => x.line === line);
  const f = ws.find((x) => x.w.toLowerCase().replace(/[^a-zà-úç0-9-]/g, "").startsWith(frag));
  return f ? f.s : L[line];
};
const END = (line: number) => (L[line + 1] ?? TOTAL);
const smooth = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lv = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];
const glide = (lt: number, d: number, p0: number[], p1: number[], l0: number[], l1: number[], fov = 46, roll = 0): Cam => {
  const k = smooth(lt, 0, d);
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov, roll };
};
const shake = (t: number, at: number, amt = 0.12) => {
  const f = (t - at) * 30;
  return f >= 0 && f < 10 ? (f % 2 ? -1 : 1) * (1 - f / 10) * amt : 0;
};

// ================= rebobinar (E20) =================
// depois de cada fracasso, ~0,7 s voltando no tempo até antes do fracasso
const REW = [
  { at: L[2] - 0.78, d: 0.72, from: L[2] - 0.8, to: 0.3 },
  { at: L[7] - 0.78, d: 0.72, from: L[7] - 0.8, to: L[6] + 0.3 },
  { at: L[11] - 0.78, d: 0.72, from: L[11] - 0.8, to: L[10] + 0.1 },
  { at: L[15] - 0.78, d: 0.72, from: L[15] - 0.8, to: L[13] + 0.2 },
  { at: L[21] - 0.78, d: 0.72, from: L[21] - 0.8, to: L[19] + 0.1 },
  { at: L[30] - 0.78, d: 0.72, from: L[30] - 0.8, to: L[29] + 0.1 },
];
const rewindAt = (t: number) => REW.find((r) => t >= r.at && t < r.at + r.d);
const sceneTime = (t: number) => {
  const r = rewindAt(t);
  if (!r) return t;
  const k = (t - r.at) / r.d;
  return lerp(r.from, r.to, k * k);
};

// ================= mundo =================
const FH = 4.5; // altura de um andar
const SNAP0 = 0.55; // a corda arrebenta já em 0,55 s (parada do dedo)
const NF = 11; // térreo + 10 andares
const TOPY = NF * FH; // 49.5: piso da casa de máquinas
const PX = 0.8, PY = TOPY + 3, PR = 1.8; // polia de tração
const CABX = -1.0, CWX = 2.6; // centro da cabine e do contrapeso
const PIT = -3.5;
const GX = [-2.75, 0.75]; // guias da cabine
const cwTopOf = (cy: number) => TOPY - 1 - cy;

const mkC = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
const texC = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  let t = texC.get(key);
  if (!t) {
    const c = mkC(w, h);
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    texC.set(key, t);
  }
  return t;
}
const labelTex = (txt: string, bg: string, fg: string, w: number, h: number, size: number) =>
  canvasTex("lab" + txt + bg + fg + w + h + size, w, h, (g) => {
    g.fillStyle = bg;
    const r = h * 0.22;
    g.beginPath();
    g.roundRect(6, 6, w - 12, h - 12, r);
    g.fill();
    g.strokeStyle = "#111";
    g.lineWidth = 12;
    g.stroke();
    g.font = `900 ${size}px Montserrat, Poppins`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = fg;
    g.fillText(txt, w / 2, h / 2 + 4, w - 40);
  });
const Label: React.FC<{ p: [number, number, number]; txt: string; bg: string; fg?: string; s?: [number, number]; size?: number; pop?: number }> = ({ p, txt, bg, fg = "#fff", s = [3.2, 0.9], size = 90, pop = 1 }) => (
  <mesh position={p} scale={0.4 + 0.6 * Math.min(1, pop) + 0.12 * Math.sin(Math.min(1, pop) * Math.PI)}>
    <planeGeometry args={s} />
    <meshBasicMaterial map={labelTex(txt, bg, fg, 768, Math.round((768 * s[1]) / s[0]), size)} toneMapped={false} transparent depthTest={false} />
  </mesh>
);
const Rod: React.FC<{ a: number[]; b: number[]; r?: number; c?: string; basic?: boolean }> = ({ a, b, r = 0.05, c = "#2a2a30", basic }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  if (len < 0.001) return null;
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 8]} />
      {basic ? <meshBasicMaterial color={c} toneMapped={false} depthTest={false} transparent /> : <meshToonMaterial color={c} />}
    </mesh>
  );
};
// etiqueta com seta apontando a peça (E6)
const Tag: React.FC<{ p: [number, number, number]; to: [number, number, number]; txt: string; bg: string; fg?: string; pop?: number; w?: number }> = ({ p, to, txt, bg, fg = "#fff", pop = 1, w = 4.4 }) => {
  if (pop <= 0) return null;
  const k = Math.min(1, pop);
  const end = lv(p, to, k * 0.97);
  return (
    <group>
      <Rod a={p} b={end} r={0.07} c="#111" basic />
      <mesh position={end}>
        <sphereGeometry args={[0.2, 10, 8]} />
        <meshBasicMaterial color={bg} toneMapped={false} depthTest={false} transparent />
      </mesh>
      <Label p={p} txt={txt} bg={bg} fg={fg} s={[w, 1.0]} size={78} pop={k} />
    </group>
  );
};
const Sky: React.FC<{ c: string; fog: [number, number] }> = ({ c, fog }) => {
  const { scene } = useThree();
  scene.background = new THREE.Color(c);
  scene.fog = new THREE.Fog(c, fog[0], fog[1]);
  return null;
};
const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam.pos);
  c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
  c.lookAt(new THREE.Vector3(...cam.look));
  c.fov = cam.fov;
  c.near = 0.1;
  c.far = 500;
  c.updateProjectionMatrix();
  return null;
};
const Lights: React.FC<{ sepia?: boolean }> = ({ sepia }) => (
  <>
    <hemisphereLight args={[sepia ? "#ffe2b0" : "#d8ecff", "#4a3a50", 1.6]} />
    <directionalLight position={[-14, 40, 30]} intensity={1.8} color={sepia ? "#ffd9a0" : "#fff4dc"} />
    <directionalLight position={[16, 10, 20]} intensity={0.7} color="#ffd8b0" />
  </>
);

const NPCS: Look[] = [
  { skin: "#f0c8a0", shirt: "#e0a030", pants: "#3a4a6a", hair: "#a0522d", kind: "npc", style: "long", lash: true },
  { skin: "#7a4a2a", shirt: "#3a8fc0", pants: "#2a2a3a", hair: "#111", kind: "npc", style: "curly" },
  { skin: "#e8b890", shirt: "#c04a6a", pants: "#4a3a5a", hair: "#d8d8d8", kind: "npc", style: "bald" },
  { skin: "#c08a60", shirt: "#5aa05a", pants: "#4a3a2a", hair: "#3a2a1a", kind: "npc", style: "short" },
  { skin: "#9a6040", shirt: "#8a5ac0", pants: "#2a3a5a", hair: "#2a1a10", kind: "npc", style: "bun", lash: true },
  { skin: "#f0d0b0", shirt: "#f0f0f0", pants: "#5a5a6a", hair: "#e0c040", kind: "npc", style: "braids", lash: true },
];
const OTIS: Look = { skin: "#e8c0a0", shirt: "#2a2a34", pants: "#2a2a34", hair: "#5a3a22", kind: "npc", style: "short", mustache: true };
const WALLS = ["#f2c45a", "#6fbf8f", "#5a9ad8", "#d87ab0", "#f2a05a", "#9b7ad8", "#e8735a", "#7fd0d0", "#f2c45a", "#6fbf8f", "#5a9ad8"];

// melancia (o "passageiro de teste")
const Melon: React.FC<{ p: [number, number, number]; smash?: number }> = ({ p, smash = 0 }) => {
  if (smash > 0) {
    const k = Math.min(1, smash * 3);
    return (
      <group position={p}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + k * 1.6, 1 + k * 1.2, 1]}>
          <circleGeometry args={[0.9, 20]} />
          <meshBasicMaterial color="#e8384f" toneMapped={false} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return <IBox key={i} size={[0.5, 0.22, 0.4]} color={i % 2 ? "#2f8f3a" : "#e8384f"} position={[Math.cos(a) * (0.5 + k * 1.4), 0.15 + Math.sin(k * Math.PI) * 0.9, Math.sin(a) * (0.5 + k * 1.1)]} rotation={[a, a * 2, 0]} r={0.08} ink={0.03} />;
        })}
      </group>
    );
  }
  return (
    <group position={[p[0], p[1] + 0.7, p[2]]}>
      <mesh scale={[1.2, 0.85, 0.85]}>
        <sphereGeometry args={[0.8, 20, 14]} />
        <meshToonMaterial color="#2f9a3a" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} rotation={[0, (i / 5) * Math.PI, 0]} scale={[1.21, 0.86, 0.86]}>
          <torusGeometry args={[0.8, 0.045, 6, 24]} />
          <meshToonMaterial color="#1d5e24" />
        </mesh>
      ))}
    </group>
  );
};

// ---------- estado do elevador em cada instante ----------
type St = {
  lvl: number; // peças montadas: 0 caixa+corda, 1 máquina, 2 contrapeso, 3 guias, 4 vários cabos, 5 limitador, 6 freio, 7 para-choque, 8 porta/botões
  cy: number;
  ropes: number;
  snap: boolean; // cabo arrebentado
  swing: number;
  motorBig: number;
  people: number;
  melon: boolean;
  smash: number;
  govOn: number;
  govLock: boolean;
  clamp: number;
  spring: number;
  door: number;
  notes: boolean;
  pulleySpin: number;
  hiRopes?: number; // destaque de cabos (17)
  xray: number;
  grow: { motor: number; cw: number; guides: number; gov: number; claws: number; buf: number; door: number; ropes: number };
};
const fallY = (t: number, t0: number, y0: number, y1: number) => {
  const d = t - t0;
  if (d <= 0) return y0;
  return Math.max(y1, y0 - 0.5 * 30 * d * d);
};
const fallEnd = (t0: number, y0: number, y1: number) => t0 + Math.sqrt((2 * (y0 - y1)) / 30);
function state(t: number): St {
  const s: St = { lvl: 0, cy: 0, ropes: 1, snap: false, swing: 0, motorBig: 0, people: 0, melon: false, smash: 0, govOn: 0, govLock: false, clamp: 0, spring: 0, door: 0, notes: false, pulleySpin: 0, xray: 0, grow: { motor: 0, cw: 0, guides: 0, gov: 0, claws: 0, buf: 0, door: 0, ropes: 0 } };
  const g = s.grow;
  g.motor = smooth(t, W(4, "motor") - 0.2, W(4, "motor") + 0.5);
  g.cw = smooth(t, W(7, "bloco") - 0.3, W(7, "bloco") + 0.5);
  g.guides = smooth(t, W(11, "trilhos") - 0.2, W(11, "topo") + 0.2);
  g.ropes = smooth(t, W(15, "vários") - 0.2, W(15, "aguenta"));
  g.gov = smooth(t, W(21, "roda") - 0.2, W(21, "roda") + 0.5);
  g.claws = smooth(t, W(24, "garras") - 0.3, W(24, "garras") + 0.3);
  g.buf = smooth(t, W(30, "molas") - 0.3, W(30, "molas") + 0.5);
  g.door = smooth(t, W(32, "porta") - 0.2, W(32, "porta") + 0.5);
  s.lvl = t < L[4] ? 0 : t < L[7] ? 1 : t < L[11] ? 2 : t < L[15] ? 3 : t < L[21] ? 4 : t < L[24] ? 5 : t < L[30] ? 6 : t < L[32] ? 7 : 8;
  s.ropes = Math.round(1 + 3 * g.ropes);
  // ---- abertura: caixa pendurada numa corda no 10º andar, a corda arrebenta
  const snap0 = SNAP0;
  if (t < L[2]) {
    s.melon = true;
    s.snap = t >= snap0;
    s.cy = fallY(t, snap0 + 0.15, 10 * FH, 0);
    s.smash = t > fallEnd(snap0 + 0.15, 10 * FH, 0) ? t - fallEnd(snap0 + 0.15, 10 * FH, 0) : 0;
    return s;
  }
  // ---- montagem
  if (t < L[4]) { s.cy = t > L[3] + 0.6 ? Math.abs(Math.sin((t - L[3]) * 7)) * 0.25 : 0; return s; }
  if (t < L[6]) { s.cy = smooth(t, W(4, "roda"), L[6]) * 3 * FH; s.pulleySpin = s.cy; return s; }
  if (t < L[7]) {
    s.cy = 3 * FH; s.people = smooth(t, L[6], L[6] + 0.6) > 0 ? 4 : 0;
    s.motorBig = smooth(t, W(6, "precisar"), W(6, "enorme") + 0.3);
    s.pulleySpin = 3 * FH + Math.sin(t * 30) * 0.1 * s.motorBig;
    return s;
  }
  if (t < L[10]) {
    s.people = t < L[9] ? 4 : 0;
    s.cy = lerp(3 * FH, 7 * FH, smooth(t, W(7, "desce"), L[8] + 0.5));
    s.pulleySpin = s.cy;
    return s;
  }
  s.cy = 7 * FH;
  if (t < L[11]) { s.swing = Math.sin((t - L[10]) * 7) * smooth(t, L[10], L[10] + 0.8) * 0.9; return s; }
  if (t < L[13]) return s;
  if (t < L[15]) {
    const sn = L[14] - 0.05;
    s.melon = true;
    s.snap = t >= sn;
    s.cy = fallY(t, sn + 0.1, 7 * FH, PIT);
    const fe = fallEnd(sn + 0.1, 7 * FH, PIT);
    s.smash = t > fe ? t - fe : 0;
    return s;
  }
  if (t < L[19]) {
    if (t >= L[17] && t < L[18]) s.hiRopes = 1;
    return s;
  }
  if (t < L[21]) {
    s.melon = true;
    const d = t - L[19];
    s.cy = Math.max(FH, 7 * FH - 0.5 * 4.2 * d * d);
    s.pulleySpin = s.cy;
    return s;
  }
  if (t < L[24] + 1) {
    // limitador: a cabine desce cada vez mais rápido até ele travar
    const tl = W(21, "trava");
    const d = t - L[21];
    s.cy = 7 * FH - 0.5 * 1.1 * d * d;
    s.govOn = 1;
    s.govLock = t >= tl;
    s.melon = true;
    s.pulleySpin = s.cy;
    if (t >= W(24, "mordem")) {
      const tm = W(24, "mordem");
      const dm = tm - L[21];
      s.cy = 7 * FH - 0.5 * 1.1 * dm * dm - Math.min(0.6, (t - tm) * 2);
      s.clamp = smooth(t, tm, tm + 0.25);
    }
    s.cy = Math.max(2 * FH, s.cy);
    return s;
  }
  const park = (() => { const tm = W(24, "mordem"); const dm = tm - L[21]; return Math.max(2 * FH, 7 * FH - 0.5 * 1.1 * dm * dm - 0.6); })();
  s.govOn = 1;
  if (t < L[29]) { s.cy = park; s.clamp = t < L[26] ? 1 : 0; s.govLock = t < L[26]; return s; }
  if (t < L[30]) {
    s.melon = true;
    const d = t - L[29];
    s.cy = Math.max(PIT, park - 0.5 * 9 * d * d);
    const fe = L[29] + Math.sqrt((2 * (park - PIT)) / 9);
    s.smash = t > fe ? t - fe : 0;
    return s;
  }
  if (t < L[32]) {
    const tl = W(30, "amortecer");
    const d = Math.max(0, t - tl + 0.6);
    s.melon = true;
    const top = PIT + 2.2;
    s.cy = Math.max(top - 0.9 * Math.exp(-Math.max(0, t - (tl + 0.4)) * 4) * smooth(t, tl + 0.3, tl + 0.4), FH - 0.5 * 4 * d * d);
    s.spring = s.cy < top ? (top - s.cy) / 0.9 : 0;
    return s;
  }
  s.door = smooth(t, W(32, "musiquinha") - 0.6, W(32, "musiquinha") - 0.2) * (t < L[33] ? 1 : 1 - smooth(t, L[33], L[33] + 0.5));
  if (t < L[35]) { s.cy = 0; s.notes = t > W(32, "musiquinha") - 0.2 && t < L[33]; if (t >= L[33]) s.cy = 0; return s; }
  if (t < L[36]) { s.cy = 0; return s; }
  s.cy = smooth(t, L[36] - 0.5, W(36, "começo")) * 10 * FH;
  s.pulleySpin = s.cy;
  return s;
}

// ---------- o prédio em corte ----------
const Building: React.FC<{ t: number; sepiaOff?: boolean }> = ({ t }) => (
  <group>
    <Sky c="#8fd3ff" fog={[90, 220]} />
    <Lights />
    {/* chão (com o buraco do poço) */}
    <IBox size={[80, 6, 120]} color="#6fbf6a" position={[-43.2, -3, 0]} r={0.05} ink={0} />
    <IBox size={[80, 6, 120]} color="#6fbf6a" position={[44.6 + 40 - 0.0, -3, 0]} r={0.05} ink={0} />
    <IBox size={[7.8, 6, 50]} color="#6fbf6a" position={[0.7, -3, -27.7]} r={0.05} ink={0} />
    <IBox size={[7.8, 6, 50]} color="#6fbf6a" position={[0.7, -3, 41]} r={0.05} ink={0} />
    <IBox size={[7.8, 0.4, 13.6]} color="#8a6a4a" position={[0.7, PIT - 0.2, 9.2]} r={0.05} ink={0} />
    <IBox size={[22, 0.12, 4]} color="#c9c4b8" position={[-6, 0.02, 4.4]} r={0.03} ink={0.02} />
    {/* poço: fundo, paredes, piso */}
    <IBox size={[7.8, 0.4, 5.4]} color="#7a6a5a" position={[0.7, PIT - 0.2, -0.3]} r={0.05} ink={0.03} />
    <IBox size={[7.8, TOPY - PIT + 0.4, 0.3]} color="#c8ccd6" position={[0.7, (TOPY + PIT) / 2, -2.85]} r={0.03} ink={0.03} />
    <IBox size={[0.4, TOPY - PIT + 8, 5.4]} color="#e9e2d0" position={[4.8, (TOPY + PIT + 8) / 2, -0.3]} r={0.03} ink={0.04} />
    {/* faixa amarela e preta no buraco */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <IBox key={i} size={[1.1, 0.5, 0.15]} color={i % 2 ? "#111" : "#ffd21f"} position={[-2.6 + i * 1.1, 0.6, 3.6]} r={0.02} ink={0} />)}
    {[-3.2, 4.4].map((x) => <IBox key={x} size={[0.15, 1.2, 0.15]} color="#555" position={[x, 0.6, 3.6]} r={0.02} ink={0} />)}
    {/* andares (apartamentos à esquerda) */}
    {Array.from({ length: NF }).map((_, f) => {
      const y = f * FH;
      return (
        <group key={f}>
          <IBox size={[13.6, 0.35, 5.2]} color={f === 0 ? "#d9cbb0" : "#efe6d4"} position={[-9.9, y - 0.17, -0.2]} r={0.03} ink={0.03} />
          <IBox size={[13.6, FH - 0.35, 0.3]} color={WALLS[f]} position={[-9.9, y + (FH - 0.35) / 2, -2.75]} r={0.02} ink={0.02} />
          {/* janela no fundo */}
          <IBox size={[2.4, 1.8, 0.1]} color="#bfe8ff" position={[-12, y + 2.4, -2.55]} r={0.05} ink={0.04} emissive="#20384a" />
          {/* batente da porta do andar, colado no poço */}
          <IBox size={[0.25, 3.8, 0.25]} color="#3a3a44" position={[-3.25, y + 1.9, 1.5]} r={0.03} ink={0.02} />
          <IBox size={[0.25, 3.8, 0.25]} color="#3a3a44" position={[-3.25, y + 1.9, -2.3]} r={0.03} ink={0.02} />
          {/* placa do andar no fundo do poço (D3) */}
          <Label p={[3.6, y + 3.4, -2.65]} txt={f === 0 ? "T" : String(f)} bg="#1f2f6b" s={[0.9, 0.9]} size={150} />
          {f > 0 && f % 2 === 0 && <IBox size={[2.6, 0.9, 1.1]} color="#e06b8b" position={[-13, y + 0.45, -1.6]} r={0.2} ink={0.04} />}
          {f > 0 && f % 2 === 1 && <IBox size={[0.6, 1.6, 0.6]} color="#3f8f4a" position={[-14.5, y + 0.8, -1.8]} r={0.25} ink={0.04} />}
        </group>
      );
    })}
    {/* laje do topo e casa de máquinas */}
    <IBox size={[21.6, 0.5, 5.4]} color="#d6d0c0" position={[-5.9, TOPY - 0.25, -0.3]} r={0.04} ink={0.04} />
    <IBox size={[9, 6, 0.3]} color="#8a93a6" position={[0.6, TOPY + 3, -2.75]} r={0.03} ink={0.03} />
    {/* fundo: prédios e nuvens da cidade */}
    {[-46, -34, -24, 18, 28, 40, 52].map((x, i) => <IBox key={x} size={[9, 18 + (i * 7) % 22, 8]} color={["#e8735a", "#5a9ad8", "#f2a05a", "#d87ab0", "#6fbf8f", "#9b7ad8", "#f2c45a"][i]} position={[x, (18 + (i * 7) % 22) / 2, -30]} r={0.2} ink={0.08} />)}
    {[0, 1, 2, 3].map((i) => <IBox key={i} size={[9, 2.4, 3]} color="#ffffff" position={[-40 + i * 26 + ((t * 0.6) % 6), 58 + (i % 2) * 8, -40]} r={1.1} ink={0} />)}
  </group>
);

// ---------- o elevador ----------
const Elevator: React.FC<{ s: St; t: number; hl?: string }> = ({ s, t, hl }) => {
  const g = s.grow;
  const cy = s.cy;
  const cx = CABX + s.swing;
  const top = cy + 4.2;
  const cwTop = cwTopOf(cy);
  const ropeOff = (i: number, n: number) => (n === 1 ? 0 : (i - (n - 1) / 2) * 0.28);
  const nR = s.ropes;
  const glowOf = (k: string) => (hl === k ? "#ffd21f" : undefined);
  const springTop = PIT + 2.2;
  return (
    <group>
      {/* CABINE (corte: sem a parede da frente) */}
      <group position={[cx, cy, -0.3]} rotation={[0, 0, s.swing * 0.12]}>
        <IBox size={[3.2, 0.3, 3.4]} color="#5a6274" position={[0, 0.15, 0]} r={0.05} ink={0.04} />
        <IBox size={[3.2, 0.3, 3.4]} color="#5a6274" position={[0, 4.05, 0]} r={0.05} ink={0.04} />
        <IBox size={[3.2, 3.9, 0.2]} color={s.lvl === 0 ? "#c99a5a" : "#b8c4d6"} position={[0, 2.1, -1.6]} r={0.03} ink={0.03} />
        <IBox size={[0.2, 3.9, 3.4]} color={s.lvl === 0 ? "#b5884a" : "#9fb0c8"} position={[-1.5, 2.1, 0]} r={0.03} ink={0.03} />
        <IBox size={[0.2, 3.9, 3.4]} color={s.lvl === 0 ? "#b5884a" : "#9fb0c8"} position={[1.5, 2.1, 0]} r={0.03} ink={0.03} />
        {s.lvl > 0 && <IBox size={[3.0, 0.12, 0.1]} color="#ffd21f" position={[0, 2.2, -1.48]} r={0.03} ink={0} />}
        {/* porta (só no fim) */}
        {g.door > 0 && <>
          <IBox size={[1.5, 3.8, 0.12]} color="#c8d0dc" position={[-0.76 - 1.3 * s.door, 2.1, 1.65]} r={0.03} ink={0.03} />
          <IBox size={[1.5, 3.8, 0.12]} color="#c8d0dc" position={[0.76 + 1.35 * Math.max(1 - g.door, s.door), 2.1, 1.65 + 0.15]} r={0.03} ink={0.03} />
        </>}
        {/* gancho no teto */}
        <IBox size={[0.5, 0.4, 0.5]} color="#333" position={[0, 4.4, 0]} r={0.05} ink={0.02} />
        {/* garras do freio de segurança (embaixo, nas guias) */}
        {g.claws > 0 && [GX[0] - CABX, GX[1] - CABX].map((x, i) => (
          <group key={i} position={[x, -0.15, 0]} scale={g.claws}>
            <IBox size={[0.55, 0.7, 0.9]} color={glowOf("freio") ?? "#e0242a"} position={[(i ? -1 : 1) * (0.32 - 0.12 * s.clamp), 0, 0.0]} r={0.06} ink={0.04} />
            <IBox size={[0.55, 0.7, 0.9]} color={glowOf("freio") ?? "#e0242a"} position={[0, 0, (0.55 - 0.2 * s.clamp)]} r={0.06} ink={0.04} />
          </group>
        ))}
        {s.people > 0 && [0, 1, 2, 3].map((i) => <Char key={i} look={NPCS[i]} pos={[-0.95 + (i % 2) * 1.6 - (i > 1 ? 0.4 : 0), 0.3, -0.9 + (i > 1 ? 1.2 : 0)]} scale={0.62} expr={s.motorBig > 0.4 ? "worried" : "smile"} rotY={0} />)}
        {s.melon && s.smash === 0 && <Melon p={[0, 0.3, 0.3]} />}
      </group>
      {s.smash > 0 && <Melon p={[cx, Math.max(cy, PIT) + 0.32, 1.4]} smash={s.smash} />}
      {/* CORDA / CABOS da cabine */}
      {s.lvl === 0 ? (
        <>
          <IBox size={[2.4, 0.4, 0.6]} color="#5a4a3a" position={[CABX, TOPY + 2.2, -0.3]} r={0.08} ink={0.04} />
          {!s.snap ? <Rod a={[CABX, top + 0.2, -0.3]} b={[CABX, TOPY + 2.0, -0.3]} r={0.07} c="#b8925a" /> : <>
            <Rod a={[CABX, TOPY + 2.0, -0.3]} b={[CABX + 0.2, TOPY - 1.5, -0.3]} r={0.07} c="#b8925a" />
            <Rod a={[cx, top + 0.2, -0.3]} b={[cx - 0.3, top + 2.2, -0.3]} r={0.07} c="#b8925a" />
          </>}
        </>
      ) : (
        Array.from({ length: nR }).map((_, i) => {
          const o = ropeOff(i, nR);
          const broken = s.snap;
          const dim = s.hiRopes !== undefined && i !== 1;
          const col = glowOf("cabos") ?? (s.hiRopes !== undefined && i === 1 ? "#ffd21f" : "#2a2a30");
          if (dim) return null;
          return (
            <group key={i}>
              {!broken ? <Rod a={[cx + o, top + 0.2, -0.3 + o * 0.3]} b={[PX - PR + o * 0.2, PY, -0.3 + o * 0.3]} r={0.06} c={col} /> : <>
                <Rod a={[PX - PR, PY, -0.3]} b={[PX - PR + 0.3, PY - 6, -0.3]} r={0.06} c={col} />
                <Rod a={[cx, top + 0.2, -0.3]} b={[cx + 0.4, top + 3, -0.3]} r={0.06} c={col} />
              </>}
              {g.cw > 0 && <Rod a={[CWX + o * 0.6, PY, -0.3 + o * 0.3]} b={[CWX + o * 0.6, broken ? PY - 6 : cwTop + 0.1, -0.3 + o * 0.3]} r={0.06} c={col} />}
            </group>
          );
        })
      )}
      {/* MÁQUINA DE TRAÇÃO: polia + motor */}
      {g.motor > 0 && (
        <group position={[PX, PY + (1 - g.motor) * 6, -0.3]}>
          <group rotation={[0, 0, -s.pulleySpin / PR]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[PR, PR, 0.5, 28]} />
              <meshToonMaterial color={glowOf("maquina") ?? "#ff8a1f"} />
            </mesh>
            {[0, 1, 2].map((i) => <IBox key={i} size={[PR * 2 - 0.3, 0.25, 0.6]} color="#7a3a10" rotation={[0, 0, (i * Math.PI) / 3]} r={0.04} ink={0.02} />)}
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.35, 0.35, 0.8, 12]} /><meshToonMaterial color="#333" /></mesh>
          </group>
          <group position={[0, 0.2 + s.motorBig * 1.5, -1.6]} scale={1 + s.motorBig * 2.2}>
            <IBox size={[2.4, 1.8, 1.6]} color={s.motorBig > 0.3 ? "#e0242a" : glowOf("maquina") ?? "#3a7bd5"} position={[0, 0, 0]} r={0.2} ink={0.05} />
            {[0, 1, 2, 3].map((i) => <IBox key={i} size={[0.12, 1.4, 1.7]} color="#24324f" position={[-0.9 + i * 0.6, 0, 0]} r={0.03} ink={0} />)}
          </group>
          <IBox size={[1, 3.2, 1]} color="#444" position={[0, -1.6, -1.6]} r={0.05} ink={0.03} />
          {s.motorBig > 0.5 && [0, 1, 2].map((i) => {
            const k = ((t * 0.9 + i / 3) % 1);
            return <mesh key={i} position={[-1 + i, 3 + s.motorBig * 3 + k * 4, -1.6]} scale={0.6 + k * 1.4}><sphereGeometry args={[0.6, 10, 8]} /><meshToonMaterial color="#9a9aa6" transparent opacity={1 - k} /></mesh>;
          })}
        </group>
      )}
      {/* CONTRAPESO */}
      {g.cw > 0 && (
        <group position={[CWX, cwTop - 5 + (1 - g.cw) * 8, -0.3]} scale={[1, g.cw, 1]}>
          <IBox size={[1.6, 5, 1.2]} color={glowOf("contrapeso") ?? "#6a6a78"} position={[0, 2.5, 0]} r={0.06} ink={0.05} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <IBox key={i} size={[1.5, 0.08, 1.25]} color="#3a3a44" position={[0, 0.65 + i * 0.62, 0]} r={0.01} ink={0} />)}
        </group>
      )}
      {/* GUIAS (trilhos de aço) */}
      {g.guides > 0 && [...GX, CWX - 1.0, CWX + 1.0].map((x, i) => {
        const h = (TOPY - PIT) * g.guides;
        return <IBox key={i} size={[0.22, h, 0.35]} color={glowOf("guias") ?? "#9aa4b8"} position={[x, PIT + h / 2, -0.3]} r={0.03} ink={0.03} />;
      })}
      {/* LIMITADOR DE VELOCIDADE: roda verde no alto + cabo vermelho em laço até o fundo */}
      {g.gov > 0 && (
        <group>
          <group position={[-2.45, TOPY + 1.0, 1.0]} scale={g.gov}>
            <group rotation={[0, 0, s.govLock ? 0.3 : -cy / 0.6]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.7, 0.7, 0.3, 20]} /><meshToonMaterial color={glowOf("limitador") ?? "#3fd16b"} /></mesh>
              <IBox size={[1.3, 0.18, 0.4]} color="#1d6b38" r={0.03} ink={0} />
            </group>
            {s.govLock && <IBox size={[0.3, 0.8, 0.3]} color="#e0242a" position={[0.6, 0.6, 0.3]} rotation={[0, 0, -0.6]} r={0.05} ink={0.03} />}
          </group>
          <Rod a={[-3.12, TOPY + 1.0, 1.0]} b={[-3.12, PIT + 0.6, 1.0]} r={0.035} c="#e0242a" />
          <Rod a={[-1.78, TOPY + 1.0, 1.0]} b={[-1.78, PIT + 0.6, 1.0]} r={0.035} c="#e0242a" />
          <mesh position={[-2.45, PIT + 0.6, 1.0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.67, 0.67, 0.2, 16]} /><meshToonMaterial color="#1d6b38" /></mesh>
          {/* braço que liga o cabo do limitador à cabine */}
          <Rod a={[-1.78, cy + 0.4, 1.0]} b={[cx - 0.4, cy + 0.4, 0.6]} r={0.07} c="#e0242a" />
        </group>
      )}
      {/* PARA-CHOQUE: molas no fundo do poço */}
      {g.buf > 0 && [CABX - 0.8, CABX + 0.8, CWX].map((x, i) => {
        const hgt = 2.2 * (i < 2 ? 1 - 0.4 * clamp01(s.spring) : 1);
        return (
          <group key={i} position={[x, PIT, -0.3]} scale={[1, g.buf, 1]}>
            <IBox size={[0.9, 0.25, 0.9]} color="#333" position={[0, 0.12, 0]} r={0.04} ink={0.02} />
            {Array.from({ length: 7 }).map((_, k) => (
              <mesh key={k} position={[0, 0.3 + (k * (hgt - 0.5)) / 6, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.36, 0.08, 6, 16]} />
                <meshToonMaterial color={glowOf("parachoque") ?? "#ffd21f"} />
              </mesh>
            ))}
            <IBox size={[0.9, 0.2, 0.9]} color="#333" position={[0, hgt, 0]} r={0.04} ink={0.02} />
          </group>
        );
      })}
      {/* botões no térreo */}
      {g.door > 0 && <group position={[-3.6, 1.8, 1.9]} scale={g.door}>
        <IBox size={[0.7, 1.2, 0.15]} color="#d0d4dc" r={0.06} ink={0.03} />
        <mesh position={[0, 0.25, 0.1]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#ffd21f" toneMapped={false} /></mesh>
        <mesh position={[0, -0.25, 0.1]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
      </group>}
      {s.notes && [0, 1, 2, 3].map((i) => {
        const k = ((t * 0.7 + i / 4) % 1);
        return <Label key={i} p={[cx - 2.2 + i * 1.5, cy + 3.2 + k * 2.5, 0.6]} txt={i % 2 ? "♪" : "♫"} bg="#9b7ad8" s={[0.5, 0.5]} size={120} />;
      })}
    </group>
  );
};

// ---------- 1854: a demonstração do freio de segurança (sépia) ----------
const Expo1854: React.FC<{ lt: number; t: number; cut: boolean; drop: number }> = ({ t, cut, drop }) => (
  <group>
    <Sky c="#d9c29a" fog={[40, 120]} />
    <Lights sepia />
    <IBox size={[60, 0.4, 40]} color="#a8875a" position={[0, -0.2, 0]} r={0.05} ink={0} />
    <IBox size={[40, 20, 0.5]} color="#c8ab7a" position={[0, 10, -10]} r={0.05} ink={0.04} />
    {[-14, -7, 7, 14].map((x) => <IBox key={x} size={[0.8, 18, 0.8]} color="#8a6a42" position={[x, 9, -9]} r={0.05} ink={0.04} />)}
    {/* torre de madeira com guias e catraca */}
    {[-2, 2].map((x) => <IBox key={x} size={[0.5, 14, 0.5]} color="#7a5530" position={[x, 7, -1]} r={0.04} ink={0.04} />)}
    {[-2, 2].map((x) => Array.from({ length: 12 }).map((_, k) => <IBox key={x + "_" + k} size={[0.3, 0.12, 0.4]} color="#3a2a1a" position={[x + (x < 0 ? 0.35 : -0.35), 2 + k, -1]} rotation={[0, 0, x < 0 ? -0.4 : 0.4]} r={0.02} ink={0} />))}
    <IBox size={[4.6, 0.5, 0.5]} color="#7a5530" position={[0, 14, -1]} r={0.04} ink={0.04} />
    <group position={[0, 8 - drop, -1]}>
      <IBox size={[3.4, 0.3, 2.6]} color="#9a7044" position={[0, 0, 0]} r={0.04} ink={0.04} />
      <IBox size={[3.6, 0.2, 0.2]} color="#555" position={[0, 0.3, 0]} r={0.02} ink={0.02} />
      <Char look={OTIS} pos={[0, 0.15, 0.3]} expr={cut ? "happy" : "determined"} armR={cut ? -2.6 : -0.6} mouth={0} />
      {/* cartola */}
      <group position={[0, 3.95, 0.3]}>
        <mesh position={[0, cut ? 0.7 : 0.4, 0]}><cylinderGeometry args={[0.55, 0.55, 0.9, 16]} /><meshToonMaterial color="#151515" /></mesh>
        <mesh position={[0, cut ? 0.25 : -0.05, 0]}><cylinderGeometry args={[0.85, 0.85, 0.08, 16]} /><meshToonMaterial color="#151515" /></mesh>
      </group>
      {!cut ? <Rod a={[0, 0.3, 0]} b={[0, 14 - 8 + drop, 0]} r={0.08} c="#b8925a" /> : <Rod a={[0, 14 - 8 + drop - 0.1, 0]} b={[0.4, 14 - 8 + drop - 2.4, 0]} r={0.08} c="#b8925a" />}
    </group>
    {/* ajudante com o machado, e o público */}
    <Char look={NPCS[3]} pos={[3.6, 0, 1.2]} rotY={-0.8} expr={cut ? "shocked" : "determined"} armR={cut ? -2.2 : -1.0} />
    {[-6, -4.5, -3, 4.8, 6.4].map((x, i) => <Char key={x} look={NPCS[(i + 1) % 6]} pos={[x, 0, 5 + (i % 2) * 1.4]} rotY={Math.PI + (x < 0 ? -0.4 : 0.4)} expr={cut ? "shocked" : "worried"} />)}
    <Label p={[0, 16.2, -1]} txt="1854 · NOVA YORK" bg="#5a3a1a" fg="#ffe7b0" s={[6.4, 1.1]} size={84} />
    {cut && <Label p={[2.0, 10.2, 0.8]} txt="CORTOU!" bg="#e0242a" s={[3.2, 0.9]} size={90} />}
  </group>
);

// ================= planos =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; flash?: number; glow?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const TEOX = -5.4;
const floorBelow = (y: number) => Math.max(0, Math.min(10, Math.floor((y + 0.5) / FH))) * FH;

function shotAt(t: number, m: number, real: number): Shot {
  const st = state(t);
  const say = (line: number) => (real >= L[line] && real < END(line) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (at: number, f: (lt: number) => R) => list.push([at, f]);
  const teo = (y: number, expr: Expr = "smile", extra: Partial<React.ComponentProps<typeof Char>> = {}) => <Char look={TEO} pos={[TEOX, y, 1.0]} rotY={0.55} expr={expr} mouth={m} armL={-1.7} {...extra} />;
  const world = (extra?: React.ReactNode, hl?: string) => <><Building t={t} /><Elevator s={st} t={t} hl={hl} />{extra}</>;
  const cyc = st.cy;
  const front = (y: number, d = 16, fov = 46, dx = -1.5): Cam => ({ pos: [dx, y + 2.5, d], look: [-0.6, y + 1.2, -0.3], fov });
  // ---------- 0: abertura — caixa numa corda no 10º andar
  const Y10 = 10 * FH;
  add(0, (lt) => ({ cam: glide(lt, 0.6, [3.2, Y10 + 5.2, 13], [2.8, Y10 + 4.8, 12], [CABX, Y10 + 3.2, -0.3], [CABX, Y10 + 3.4, -0.3], 48), node: world(<>{teo(Y10, "smile", { armL: -1.9 })}<Tag p={[2.6, Y10 + 7.2, 1.2]} to={[CABX, Y10 + 5.4, -0.3]} txt="SÓ UMA CORDA" bg="#e0242a" pop={smooth(lt, 0.05, 0.3)} w={4.6} /></>) }));
  const sn = SNAP0;
  add(sn - 0.12, (lt) => ({ flash: Math.abs(t - sn) < 0.06 ? 0.4 : 0, cam: glide(lt, 0.4, [1.2, TOPY + 1.5, 7], [1.0, TOPY + 1.2, 6], [CABX, TOPY - 0.5, -0.3], [CABX, TOPY + 0.2, -0.3], 44, shake(t, sn, 0.1)), node: world(t > sn ? <Label p={[CABX + 2.2, TOPY + 1.8, 1]} txt="TÉC!" bg="#ffd21f" fg="#111" s={[2, 0.8]} size={100} pop={smooth(t, sn, sn + 0.12)} /> : null) }));
  // rajada de cortes da queda
  const f0 = sn + 0.15;
  const land0 = fallEnd(f0, Y10, 0);
  [0, 0.35, 0.7, 1.0, 1.3].forEach((d, i) => add(f0 + 0.25 + d, (lt) => ({ cam: i % 2 === 0 ? { pos: [6 - i, cyc + 4 + i, 12 - i], look: [CABX, cyc + 1, -0.3], fov: 48, roll: (i - 2) * 0.05 } : { pos: [CABX + 3, cyc - 6, 9], look: [CABX, cyc + 2, -0.3], fov: 52, roll: 0.08 }, node: world() })));
  add(land0 - 0.05, (lt) => ({ flash: lt < 0.08 ? 0.3 : 0, cam: glide(lt, 1.2, [3, 4, 11], [2.5, 4.2, 10], [CABX, 1, 0.5], [CABX, 1.2, 0.5], 46, shake(t, land0, 0.25)), node: world(<><Label p={[CABX + 2.6, 4.8, 2]} txt="POF!" bg="#ffd21f" fg="#111" s={[2, 0.9]} size={110} pop={smooth(lt, 0, 0.15)} /></>) }));
  // a altura da queda: 30 m (10 andares)
  add(land0 + 1.0, (lt) => ({ cam: glide(lt, 2.6, [4, 3, 30], [3, 5, 34], [0, 20, -0.3], [0, 24, -0.3], 62), node: world(<>
    <Rod a={[1.2, 0.1, 3.2]} b={[1.2, 0.1 + Y10 * smooth(lt, 0.1, 1.2), 3.2]} r={0.22} c="#e0242a" />
    <Label p={[1.2, Math.max(3, Y10 * smooth(lt, 0.1, 1.2) * 0.55), 3.4]} txt="30 m" bg="#e0242a" s={[5.6, 2.4]} size={150} />
    <Label p={[1.2, Y10 + 3.6, 3.4]} txt="10º ANDAR" bg="#1f2f6b" s={[7, 1.9]} size={110} pop={smooth(lt, 1.2, 1.4)} />
  </>) }));
  add(L[1] + 0.2, (lt) => ({ cam: glide(lt, 1, [TEOX + 1.6, 3.4, 7], [TEOX + 1.3, 3.3, 6.2], [TEOX, 2.6, 1], [TEOX, 2.7, 1], 40), node: world(teo(0, "shocked", { armL: -2.6, armR: -2.6, rotY: 0.2 })) }));
  // ---------- 2: calma, foi só uma melancia... vamos construir
  add(L[2], (lt) => ({ cam: glide(lt, 1.6, [TEOX + 2.4, 3.6, 8], [TEOX + 2.0, 3.4, 7], [TEOX + 1, 2.4, 0.5], [TEOX + 1, 2.5, 0.5], 42), node: world(teo(0, "smile", { armL: -1.4, armR: -0.4 })) }));
  add(W(2, "vamos"), (lt) => ({ cam: glide(lt, 2.6, [-2, 4, 24], [-1, 10, 34], [0, 3, -0.3], [0, 12, -0.3], 50), node: world(teo(0, "happy", { armR: -2.6, armL: -2.6 })) }));
  // ---------- 3: alguém tem que puxar essa caixa (Téo puxando com a mão)
  add(L[3], (lt) => ({ cam: glide(lt, 2.2, [3, 5, 12], [2, 5, 11], [CABX - 1, 2.6, 0], [CABX - 1, 2.8, 0], 46), node: world(<><Char look={TEO} pos={[-2.6, 0, 2.3]} rotY={-0.4} expr="determined" sweat armR={-2.9} armL={-2.9} bob={Math.abs(Math.sin(t * 7)) * 0.1} /><Rod a={[-2.3, 3.7, 2.2]} b={[CABX, 4.4, -0.3]} r={0.06} c="#b8925a" /><Label p={[1.8, 6.6, 1]} txt="UFF!" bg="#ffffff" fg="#111" s={[1.8, 0.8]} size={100} pop={smooth(lt, 0.8, 1.0)} /></>) }));
  // ---------- 4-5: máquina de tração
  add(L[4], (lt) => ({ cam: glide(lt, 2.6, [6, TOPY - 6, 18], [4, TOPY + 3, 15], [0, TOPY - 2, -0.3], [PX, PY - 0.5, -0.3], 48), node: world() }));
  add(W(4, "roda"), (lt) => ({ cam: glide(lt, 2.4, [PX + 3, PY + 1, 8], [PX + 2, PY + 0.5, 7], [PX, PY, -0.3], [PX - 0.5, PY - 0.5, -0.3], 46), node: world(<Tag p={[PX - 3.6, PY + 4.2, 1.2]} to={[PX - 0.6, PY + 0.6, 0]} txt="① MÁQUINA DE TRAÇÃO" bg="#ff8a1f" pop={smooth(real, L[5], L[5] + 0.3)} w={6.4} />, real >= L[5] ? "maquina" : undefined) }));
  // ---------- 6: mas... motor enorme
  add(L[6], (lt) => ({ cam: glide(lt, 2.2, [3, 3 * FH + 4, 11], [2.4, 3 * FH + 3.6, 10], [CABX, 3 * FH + 2, -0.3], [CABX, 3 * FH + 2.2, -0.3], 46), node: world(<><Label p={[CABX + 3.6, 3 * FH + 5.4, 1]} txt="+ 4 PESSOAS" bg="#e0242a" s={[3.4, 0.9]} size={80} pop={smooth(lt, 0.4, 0.7)} />{teo(3 * FH, "worried")}</>) }));
  add(W(6, "precisar"), (lt) => ({ tint: "rgba(255,40,40,0.08)", cam: glide(lt, 2, [PX + 6, PY + 4, 22], [PX + 5, PY + 6, 24], [PX, PY + 2, -1], [PX, PY + 4, -1], 50, shake(t, W(6, "enorme"), 0.1)), node: world(<Label p={[PX + 5.8, PY + 9, 0]} txt="MOTOR ENORME" bg="#e0242a" s={[4.6, 0.9]} size={84} pop={smooth(lt, 0.6, 0.9)} />) }));
  // ---------- 7-9: contrapeso
  add(L[7], (lt) => ({ cam: glide(lt, 2.6, [9, TOPY - 2, 20], [8, TOPY - 8, 20], [CWX, TOPY - 4, -0.3], [CWX, TOPY - 9, -0.3], 48), node: world() }));
  add(W(7, "desce"), (lt) => ({ cam: glide(lt, 3, [10, 4 * FH, 42], [10, 5 * FH, 44], [0.6, 5 * FH, -0.3], [0.6, 5.5 * FH, -0.3], 52), node: world() }));
  add(W(7, "igual"), (lt) => {
    const a = Math.sin((t - W(7, "igual")) * 3) * 0.25;
    return { cam: glide(lt, 1.6, [TEOX + 4, 3.2, 9], [TEOX + 3.4, 3.2, 8.4], [TEOX + 1.5, 1.6, 1.5], [TEOX + 1.5, 1.7, 1.5], 44), node: world(<>{teo(0, "happy", { armL: -1.2 })}<group position={[TEOX + 2.6, 0, 2.2]}><IBox size={[0.4, 0.6, 0.4]} color="#e0242a" position={[0, 0.3, 0]} r={0.05} ink={0.03} /><group position={[0, 0.65, 0]} rotation={[0, 0, a]}><IBox size={[3.6, 0.15, 0.5]} color="#ffd21f" r={0.04} ink={0.03} /><IBox size={[0.6, 0.6, 0.6]} color="#5a6274" position={[-1.5, 0.38, 0]} r={0.06} ink={0.03} /><IBox size={[0.6, 0.6, 0.6]} color="#6a6a78" position={[1.5, 0.38, 0]} r={0.06} ink={0.03} /></group></group></>) };
  });
  add(L[8], (lt) => ({ cam: glide(lt, 2.2, [CWX + 5, cwTopOf(cyc) - 1, 11], [CWX + 4.2, cwTopOf(cyc) - 1.2, 10], [CWX, cwTopOf(cyc) - 2.5, -0.3], [CWX, cwTopOf(cyc) - 2.4, -0.3], 46), node: world(<Tag p={[CWX + 2.8, cwTopOf(cyc) + 2.2, 1.2]} to={[CWX + 0.4, cwTopOf(cyc) - 1.5, 0.4]} txt="② CONTRAPESO" bg="#6a6a78" pop={smooth(real, L[8], L[8] + 0.3)} w={5.2} />, "contrapeso") }));
  add(W(8, "cabine"), (lt) => ({ cam: glide(lt, 2.6, [1, 4.4 * FH, 34], [2, 4.6 * FH, 32], [0.6, 4.6 * FH, -0.3], [0.6, 4.6 * FH, -0.3], 52), node: world(<><Label p={[CABX - 4.6, cyc + 2, 3]} txt="CABINE" bg="#3a7bd5" s={[5, 1.5]} size={100} /><Label p={[CWX + 2, cwTopOf(cyc) - 2.5, 3]} txt="CABINE + 40–50%" bg="#6a6a78" s={[7.6, 1.5]} size={90} /></>, "contrapeso") }));
  add(L[9], (lt) => ({ cam: glide(lt, 2.4, [PX + 4, PY + 1.5, 10], [PX + 3, PY + 1, 9], [PX, PY - 0.5, -1], [PX, PY, -1], 46), node: world(<Label p={[PX + 2.8, PY + 3.8, 0]} txt="TRANQUILO" bg="#3fd16b" s={[3.6, 0.9]} size={90} pop={smooth(lt, 0.3, 0.6)} />) }));
  add(W(9, "diferença") - 0.6, (lt) => ({ cam: glide(lt, 2, [TEOX + 2, 7 * FH + 3.5, 8], [TEOX + 1.6, 7 * FH + 3.4, 7], [TEOX, 7 * FH + 2.6, 1], [TEOX, 7 * FH + 2.7, 1], 42), node: world(teo(7 * FH, "smug", { armR: -1.6 })) }));
  // ---------- 10: balança e bate
  add(L[10], (lt) => ({ cam: glide(lt, 2, [2, 7 * FH + 4, 12], [1.6, 7 * FH + 3.6, 11], [CABX, 7 * FH + 2, -0.3], [CABX, 7 * FH + 2, -0.3], 48, Math.abs(st.swing) > 0.8 ? shake(t, t - 0.03, 0.05) : 0), node: world(<Label p={[CABX + (st.swing > 0 ? 3.4 : -3.6), 7 * FH + 3.4, 1.4]} txt="BONK!" bg="#ffffff" fg="#e0242a" s={[2.2, 0.9]} size={100} pop={Math.abs(st.swing) > 0.6 ? 1 : 0} />) }));
  add(W(10, "paredes"), (lt) => ({ cam: glide(lt, 1.4, [TEOX + 1.4, 7 * FH + 3.4, 7], [TEOX + 1.2, 7 * FH + 3.3, 6.4], [TEOX, 7 * FH + 2.6, 1], [TEOX, 7 * FH + 2.7, 1], 40), node: world(teo(7 * FH, "shocked", { armL: -2.6, armR: -2.6, rotY: 0.3 })) }));
  // ---------- 11-12: guias
  add(L[11], (lt) => ({ cam: glide(lt, 3, [9, PIT + 4, 22], [9, TOPY - 4, 22], [-1, PIT + 2, -0.3], [-1, TOPY - 6, -0.3], 52), node: world() }));
  add(L[12], (lt) => ({ cam: glide(lt, 1.6, [2.4, 7 * FH + 1.5, 9], [2, 7 * FH + 1.5, 8], [GX[1], 7 * FH + 1, -0.3], [GX[1], 7 * FH + 1.2, -0.3], 44), node: world(<Tag p={[GX[1] + 3.6, 7 * FH + 3.6, 1.2]} to={[GX[1] + 0.1, 7 * FH + 1, 0]} txt="③ GUIAS" bg="#5a6a8a" pop={smooth(real, L[12], L[12] + 0.3)} w={4} />, "guias") }));
  // ---------- 13-14: e se o cabo arrebentar? térreo expresso!
  add(L[13], (lt) => ({ cam: glide(lt, 1.4, [PX - 1, PY - 3, 8], [PX - 1.2, PY - 3.2, 7], [CABX, PY - 4, -0.3], [CABX, PY - 4, -0.3], 44, shake(t, t - (t % 0.2), 0.02)), node: world(<Label p={[CABX + 2.6, PY - 2.4, 1]} txt="E SE...?" bg="#e0242a" s={[2.6, 0.9]} size={90} pop={smooth(lt, 0.2, 0.4)} />) }));
  const sn2 = L[14] - 0.05;
  [0, 0.3, 0.55, 0.8].forEach((d, i) => add(sn2 + 0.1 + d, (lt) => ({ flash: i === 0 && lt < 0.06 ? 0.3 : 0, cam: i % 2 === 0 ? { pos: [5, cyc + 5, 11], look: [CABX, cyc + 1, -0.3], fov: 50, roll: (i - 1) * 0.07 } : { pos: [CABX + 2.4, cyc - 7, 8], look: [CABX, cyc + 2, -0.3], fov: 54, roll: -0.06 }, node: world() })));
  const land2 = fallEnd(sn2 + 0.1, 7 * FH, PIT);
  add(land2 - 0.04, (lt) => ({ flash: lt < 0.08 ? 0.3 : 0, cam: glide(lt, 1, [3, 2, 10], [2.6, 2.2, 9], [CABX, PIT + 1.2, 0.5], [CABX, PIT + 1.4, 0.5], 48, shake(t, land2, 0.25)), node: world(<Label p={[CABX + 2.6, PIT + 5, 2]} txt="POF!" bg="#ffd21f" fg="#111" s={[2, 0.9]} size={110} pop={smooth(lt, 0, 0.15)} />) }));
  // ---------- 15-18: vários cabos (cabos de suspensão)
  add(L[15], (lt) => ({ cam: glide(lt, 2.2, [CABX + 3, 7 * FH + 7, 10], [CABX + 2.4, 7 * FH + 6.6, 9], [CABX, 7 * FH + 5.4, -0.3], [CABX, 7 * FH + 5.6, -0.3], 44), node: world(<Label p={[CABX + 3, 7 * FH + 8.4, 1]} txt={`${st.ropes} CABOS`} bg="#2a2a30" s={[2.8, 0.9]} size={90} pop={1} />) }));
  add(W(15, "aguenta"), (lt) => ({ cam: glide(lt, 1.6, [TEOX + 2, 7 * FH + 3.5, 8], [TEOX + 1.6, 7 * FH + 3.4, 7], [TEOX, 7 * FH + 2.6, 1], [TEOX, 7 * FH + 2.7, 1], 42), node: world(teo(7 * FH, "determined", { armR: -2.0 })) }));
  add(L[16], (lt) => ({ cam: glide(lt, 2.2, [CABX + 4, 7 * FH + 9, 12], [CABX + 3, 7 * FH + 9.5, 11], [CABX, 7 * FH + 7, -0.3], [CABX, 7 * FH + 8, -0.3], 46), node: world(<Tag p={[CABX + 4.2, 7 * FH + 11, 1.2]} to={[CABX + 0.1, 7 * FH + 8.5, 0]} txt="④ CABOS DE SUSPENSÃO" bg="#2a2a30" pop={smooth(real, L[16], L[16] + 0.3)} w={6.8} />, "cabos") }));
  add(W(16, "doze"), (lt) => ({ cam: glide(lt, 2.4, [CABX + 2, 7 * FH + 6, 9], [CABX + 1.6, 7 * FH + 6.4, 8], [CABX, 7 * FH + 5.5, -0.3], [CABX, 7 * FH + 6.5, -0.3], 44), node: world(<Label p={[CABX + 2.8, 7 * FH + 8.6, 1]} txt="12×" bg="#ffd21f" fg="#111" s={[2, 0.9]} size={110} pop={smooth(lt, 0, 0.2)} />, "cabos") }));
  add(L[17], (lt) => ({ cam: glide(lt, 2.2, [3, 7 * FH + 5, 14], [2.6, 7 * FH + 5, 13], [CABX, 7 * FH + 4, -0.3], [CABX, 7 * FH + 4.4, -0.3], 46), node: world(<Label p={[CABX + 3.4, 7 * FH + 6.6, 1]} txt="1 CABO: SEGURA!" bg="#3fd16b" s={[4.4, 0.9]} size={78} pop={smooth(lt, 0.4, 0.6)} />) }));
  add(L[18], (lt) => ({ cam: glide(lt, 2.6, [CABX + 1.5, 7 * FH + 13, 6], [CABX + 1.2, 7 * FH + 10, 6], [CABX, 7 * FH + 4, -0.3], [CABX, 7 * FH + 4, -0.3], 46), node: world() }));
  // ---------- 19-20: rápido demais
  add(L[19], (lt) => ({ tint: "rgba(255,40,40,0.06)", cam: { pos: [4, cyc + 6, 14], look: [CABX, cyc + 2, -0.3], fov: 48, roll: 0 }, node: world() }));
  add(L[20], (lt) => ({ tint: "rgba(255,40,40,0.12)", cam: { pos: [CABX + 2.6, cyc - 5, 8], look: [CABX, cyc + 2, -0.3], fov: 54, roll: Math.sin(t * 20) * 0.03 }, node: world() }));
  add(L[20] + 0.5, (lt) => ({ tint: "rgba(255,40,40,0.12)", cam: { pos: [6, cyc + 3, 10], look: [CABX, cyc + 1, -0.3], fov: 50, roll: -0.08 }, node: world() }));
  // ---------- 21-22: limitador
  add(L[21], (lt) => ({ cam: glide(lt, 2.4, [-0.4, TOPY + 3, 9], [-1, TOPY + 2.6, 8], [-2.45, TOPY + 0.6, 1], [-2.45, TOPY + 0.8, 1], 44), node: world() }));
  add(W(21, "passou"), (lt) => ({ cam: glide(lt, 2.4, [-0.4, TOPY + 2.4, 6], [-0.8, TOPY + 2.2, 5.4], [-2.45, TOPY + 1, 1], [-2.45, TOPY + 1, 1], 42, shake(t, W(21, "trava"), 0.1)), node: world(real >= W(21, "trava") ? <Label p={[-0.3, TOPY + 2.6, 1.6]} txt="TRAVOU!" bg="#e0242a" s={[2.6, 0.8]} size={90} pop={smooth(real, W(21, "trava"), W(21, "trava") + 0.15)} /> : null) }));
  add(L[22], (lt) => ({ cam: glide(lt, 1.6, [0.6, TOPY + 2.8, 9], [0.2, TOPY + 2.6, 8], [-2.45, TOPY + 0.6, 1], [-2.45, TOPY + 0.7, 1], 44), node: world(<Tag p={[1.6, TOPY + 4.0, 1.6]} to={[-2.2, TOPY + 1.0, 1.2]} txt="⑤ LIMITADOR" bg="#1d9b4a" pop={smooth(real, L[22], L[22] + 0.3)} w={4.8} />, "limitador") }));
  // ---------- 23: mas ele só percebe
  add(L[23], (lt) => ({ cam: glide(lt, 1.4, [TEOX + 1.6, floorBelow(cyc) + 3.4, 7], [TEOX + 1.3, floorBelow(cyc) + 3.3, 6.2], [TEOX, floorBelow(cyc) + 2.6, 1], [TEOX, floorBelow(cyc) + 2.7, 1], 40), node: world(teo(floorBelow(cyc), "worried", { armL: -1.0, armR: -1.0 })) }));
  add(W(23, "quem"), (lt) => ({ tint: "rgba(255,40,40,0.06)", cam: { pos: [4, cyc + 5, 13], look: [CABX, cyc + 2, -0.3], fov: 48 }, node: world() }));
  // ---------- 24-25: freio de segurança (raio-x embaixo da cabine)
  add(L[24], (lt) => ({ tint: "rgba(30,60,140,0.10)", cam: glide(lt, 2.4, [CABX + 3, cyc - 2.2, 7], [CABX + 2.4, cyc - 1.6, 6], [CABX, cyc, -0.3], [CABX, cyc + 0.2, -0.3], 46, shake(t, W(24, "mordem"), 0.12)), node: world(real >= W(24, "mordem") ? <Label p={[CABX + 2.6, cyc - 1.6, 1.4]} txt="CRÉC!" bg="#ffd21f" fg="#111" s={[2, 0.8]} size={100} pop={smooth(real, W(24, "mordem"), W(24, "mordem") + 0.15)} /> : null) }));
  add(L[25], (lt) => ({ cam: glide(lt, 1.6, [CABX + 3.4, cyc - 1, 8], [CABX + 3, cyc - 0.8, 7.4], [CABX, cyc, -0.3], [CABX, cyc + 0.1, -0.3], 44), node: world(<Tag p={[CABX + 3.4, cyc - 2.6, 1.6]} to={[GX[1] - 0.1, cyc - 0.1, 0.3]} txt="⑥ FREIO DE SEGURANÇA" bg="#e0242a" pop={smooth(real, L[25], L[25] + 0.3)} w={6.6} />, "freio") }));
  // ---------- 26-27: Otis, 1854
  const cut = W(26, "cortar") + 0.35;
  const drop = (tt: number) => (tt > cut ? Math.min(0.25, (tt - cut) * 2) : 0);
  add(L[26], (lt) => ({ tint: "rgba(120,80,20,0.18)", cam: glide(lt, 3, [0, 9, 24], [0, 9, 20], [0, 8, -1], [0, 9, -1], 50), node: <Expo1854 lt={lt} t={t} cut={t > cut} drop={drop(t)} /> }));
  add(W(26, "subiu"), (lt) => ({ tint: "rgba(120,80,20,0.18)", cam: glide(lt, 2, [2, 12, 9], [1.6, 12, 8], [0, 10.6, -1], [0, 10.8, -1], 44), node: <Expo1854 lt={lt} t={t} cut={t > cut} drop={drop(t)} /> }));
  add(cut - 0.1, (lt) => ({ flash: lt > 0.1 && lt < 0.16 ? 0.3 : 0, tint: "rgba(120,80,20,0.18)", cam: glide(lt, 1.2, [5, 12.5, 11], [4.4, 12.4, 10], [0.6, 11.6, -1], [0.6, 11.8, -1], 46, shake(t, cut, 0.1)), node: <Expo1854 lt={lt} t={t} cut={t > cut} drop={drop(t)} /> }));
  add(L[27], (lt) => ({ tint: "rgba(120,80,20,0.18)", cam: glide(lt, 1.8, [1.4, 11, 8], [1.2, 11, 7], [0, 10, -1], [0, 10.4, -1], 42), node: <Expo1854 lt={lt} t={t} cut drop={drop(t)} /> }));
  add(W(27, "corajoso"), (lt) => ({ cam: glide(lt, 1.4, [TEOX + 1.6, floorBelow(cyc) + 3.4, 7], [TEOX + 1.3, floorBelow(cyc) + 3.3, 6.2], [TEOX, floorBelow(cyc) + 2.6, 1], [TEOX, floorBelow(cyc) + 2.7, 1], 40), node: world(teo(floorBelow(cyc), "shocked", { armL: -0.6, armR: -2.4 })) }));
  // ---------- 28: o nome Otis
  add(L[28], (lt) => ({ cam: glide(lt, 2.4, [CABX + 2, cyc + 3, 8], [CABX + 1.6, cyc + 2.8, 7], [CABX, cyc + 2, -0.3], [CABX, cyc + 2.2, -0.3], 44), node: world(<><Label p={[CABX, cyc + 2.6, -1.3]} txt="OTIS" bg="#e9e2d0" fg="#1f2f6b" s={[1.6, 0.5]} size={120} /><Label p={[CABX + 2.4, cyc + 4.6, 1.2]} txt="SOBRENOME DELE" bg="#5a3a1a" fg="#ffe7b0" s={[4.4, 0.8]} size={74} pop={smooth(lt, 0.5, 0.8)} /></>) }));
  // ---------- 29-31: passa do fundo — para-choque
  add(L[29], (lt) => ({ cam: { pos: [4, Math.max(cyc, PIT) + 5, 14], look: [CABX, Math.max(cyc, PIT) + 1.5, -0.3], fov: 48 }, node: world() }));
  const land3 = L[29] + Math.sqrt((2 * (Math.max(2 * FH, 0) - PIT)) / 9);
  add(Math.min(land3 - 0.4, L[30] - 1.2), (lt) => ({ flash: Math.abs(t - land3) < 0.06 ? 0.3 : 0, cam: glide(lt, 1.2, [3, 1.5, 10], [2.6, 1.6, 9], [CABX, PIT + 1, 0.5], [CABX, PIT + 1.2, 0.5], 48, shake(t, land3, 0.25)), node: world(t > land3 ? <Label p={[CABX + 2.6, PIT + 5, 2]} txt="POF!" bg="#ffd21f" fg="#111" s={[2, 0.9]} size={110} pop={smooth(t, land3, land3 + 0.15)} /> : null) }));
  add(L[30], (lt) => ({ tint: "rgba(30,60,140,0.08)", cam: glide(lt, 3, [3, PIT + 4, 11], [2.4, PIT + 3, 9.5], [CABX, PIT + 1.5, -0.3], [CABX, PIT + 1.6, -0.3], 46), node: world(st.spring > 0.2 ? <Label p={[CABX + 2.8, PIT + 4.6, 1.4]} txt="BOING!" bg="#ffd21f" fg="#111" s={[2.4, 0.8]} size={96} /> : null) }));
  add(L[31], (lt) => ({ cam: glide(lt, 1.6, [2.6, PIT + 3, 9], [2.2, PIT + 2.8, 8.4], [CABX, PIT + 1.2, -0.3], [CABX, PIT + 1.2, -0.3], 44), node: world(<Tag p={[CABX + 3.4, PIT + 5.0, 1.6]} to={[CABX + 0.8, PIT + 1.2, 0]} txt="⑦ PARA-CHOQUE" bg="#d9a400" pop={smooth(real, L[31], L[31] + 0.3)} w={5.2} />, "parachoque") }));
  // ---------- 32: porta, botões, musiquinha
  add(L[32], (lt) => ({ cam: glide(lt, 2.2, [-1, 4, 12], [-1.4, 3.8, 10.5], [-2, 2.2, 0.5], [-2, 2.3, 0.5], 46), node: world() }));
  add(W(32, "musiquinha") - 0.3, (lt) => ({ cam: glide(lt, 1.6, [CABX + 1.4, 3.4, 11], [CABX + 1.1, 3.3, 10], [CABX, 2.3, -0.3], [CABX, 2.4, -0.3], 44), node: world(<Char look={TEO} pos={[CABX, 0.3, 0.2]} expr="happy" armL={-2.6 + Math.sin(t * 8) * 0.4} armR={-2.6 - Math.sin(t * 8) * 0.4} bob={Math.abs(Math.sin(t * 8)) * 0.12} />) }));
  // ---------- 33-34: recapitulando (montagem)
  add(L[33], (lt) => { const a = lt * 0.35; return { glow: "rgba(255,210,31,0.15)", cam: { pos: [Math.sin(a) * 50 + 0.5, 24 + lt, Math.cos(a) * 50], look: [-1, 24, -0.3], fov: 56 }, node: world() }; });
  const REC: [string, string, () => Cam][] = [
    ["máquina", "maquina", () => ({ pos: [PX + 3, PY + 1, 8], look: [PX, PY, -0.3], fov: 46 })],
    ["contrapeso", "contrapeso", () => ({ pos: [CWX + 4, cwTopOf(cyc) - 1, 9], look: [CWX, cwTopOf(cyc) - 2.5, -0.3], fov: 46 })],
    ["guias", "guias", () => ({ pos: [3, 12, 12], look: [-1, 10, -0.3], fov: 48 })],
    ["cabos", "cabos", () => ({ pos: [CABX + 3, PY - 6, 9], look: [CABX, PY - 9, -0.3], fov: 46 })],
    ["limitador", "limitador", () => ({ pos: [0, TOPY + 2.6, 7], look: [-2.45, TOPY + 0.8, 1], fov: 44 })],
    ["freio", "freio", () => ({ pos: [CABX + 2.6, cyc - 1, 6], look: [CABX, cyc, -0.3], fov: 46 })],
    ["para-choque", "parachoque", () => ({ pos: [2.6, PIT + 3, 9], look: [CABX, PIT + 1.2, -0.3], fov: 44 })],
  ];
  REC.forEach(([w, hl, c]) => add(W(34, w.slice(0, 5)), (lt) => { const b = c(); return { cam: { ...b, pos: [b.pos[0] - lt * 0.6, b.pos[1], b.pos[2] - lt * 0.5] }, node: world(null, hl) }; }));
  // ---------- 35: parabéns
  add(L[35], (lt) => { const a = 0.3 + lt * 0.15; return { glow: "rgba(255,210,31,0.25)", flash: lt < 0.1 ? 0.25 : 0, cam: { pos: [Math.sin(a) * 46, 20, Math.cos(a) * 46], look: [-1, 22, -0.3], fov: 56 }, node: world(<>{Array.from({ length: 40 }).map((_, i) => { const k = ((lt * 0.5 + i / 40) % 1); return <IBox key={i} size={[0.5, 0.5, 0.08]} color={["#ffd21f", "#e0242a", "#3fd16b", "#3aa8ff", "#ff5fb0"][i % 5]} position={[-14 + (i * 7.3) % 28, 52 - k * 50, 4 + (i % 3)]} rotation={[t * 3 + i, t * 2, 0]} r={0.02} ink={0} />; })}</>) }; });
  // ---------- 36: queda de 30 m... 4 coisas no caminho
  add(L[36], (lt) => ({ cam: glide(lt, 2, [10, 24, 56], [8, 26, 54], [0, 24, -0.3], [0, 25, -0.3], 54), node: world() }));
  add(W(36, "agora"), (lt) => ({ glow: "rgba(63,209,107,0.15)", cam: glide(lt, 2.4, [6, 26, 48], [6, 26, 46], [0, 24, -0.3], [0, 24, -0.3], 54), node: world(<>
    <Label p={[-1, 40, 4]} txt="✓ CABOS" bg="#2a2a30" s={[10, 3]} size={120} pop={smooth(lt, 0.0, 0.2)} />
    <Label p={[-1, 34, 4]} txt="✓ LIMITADOR" bg="#1d9b4a" s={[12, 3]} size={120} pop={smooth(lt, 0.4, 0.6)} />
    <Label p={[-1, 28, 4]} txt="✓ FREIO" bg="#e0242a" s={[10, 3]} size={120} pop={smooth(lt, 0.8, 1.0)} />
    <Label p={[-1, 22, 4]} txt="✓ PARA-CHOQUE" bg="#d9a400" s={[13, 3]} size={120} pop={smooth(lt, 1.2, 1.4)} />
  </>) }));
  // ---------- 37-38: chamada
  add(L[37], (lt) => ({ cam: glide(lt, 2.2, [TEOX + 2.2, 3.6, 9], [TEOX + 1.8, 3.4, 8], [TEOX + 0.6, 2.4, 1], [TEOX + 0.6, 2.5, 1], 44), node: world(teo(0, "happy", { armL: -2.2, armR: -0.8, mouth: say(37) })) }));
  add(L[38], (lt) => ({ cam: glide(lt, 3, [0, 4, 16], [2, 10, 30], [-1.5, 2.5, 0], [-1, 8, 0], 50), node: world(teo(0, "happy", { armR: -2.6 + Math.sin(t * 8) * 0.3, armL: -0.2, mouth: say(38) })) }));
  if (real >= TOTAL - 0.1) return { kind: "end", t: real - (TOTAL - 0.1) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  return { ...r, kind: "3d" } as S3;
}

// ================= HUD / textos (DOM) =================
const F = "Montserrat, Poppins, sans-serif";
const STAGE: [number, string, string][] = [
  [0, "CAIXA + CORDA", "#ff8a1f"], [L[3], "PUXAR", "#ffd21f"], [L[4], "MOTOR", "#ff8a1f"], [L[6], "PESADO!", "#ff5a5a"],
  [L[7], "CONTRAPESO", "#c8c8d4"], [L[10], "BALANÇA!", "#ff5a5a"], [L[11], "TRILHOS", "#9fd0ff"], [L[13], "ARREBENTOU?", "#ff5a5a"],
  [L[15], "VÁRIOS CABOS", "#ffffff"], [L[19], "RÁPIDO DEMAIS", "#ff5a5a"], [L[21], "SENSOR", "#3fd16b"], [L[23], "SEGURAR", "#ff5a5a"],
  [L[24], "GARRAS", "#ff6a5a"], [L[26], "1854", "#ffcf7a"], [L[29], "O FUNDO", "#ff5a5a"], [L[30], "MOLAS", "#ffd21f"],
  [L[32], "ACABAMENTO", "#d0a8ff"], [L[33], "TUDO JUNTO", "#ffd21f"], [L[35], "PARABÉNS!", "#3fd16b"], [L[37], "COMENTA!", "#ffd21f"],
];
const KIT: [number, string][] = [[L[5], "MÁQUINA"], [L[8], "CONTRAPESO"], [L[12], "GUIAS"], [L[16], "CABOS"], [L[22], "LIMITADOR"], [L[25], "FREIO"], [L[31], "PARA-CHOQUE"]];
const TERM: [number, string][] = [[L[5], "MÁQUINA DE TRAÇÃO"], [L[8], "CONTRAPESO"], [L[12], "GUIAS"], [L[16], "CABOS DE SUSPENSÃO"], [L[22], "LIMITADOR DE VELOCIDADE"], [L[25], "FREIO DE SEGURANÇA"], [L[31], "PARA-CHOQUE"]];
const XS: [number, number][] = [
  [SNAP0 + 0.05, 0.8], [W(6, "enorme"), 1.4], [W(10, "paredes"), 1.0], [L[14] + 0.1, 1.2], [L[20], 1.2], [W(23, "quem"), 0.8], [L[29] + 1.2, 1.4],
];
// cartões de dado (E16)
type Card = { a: number; b: number; lab: string; val: string; col?: string; vs?: [string, string, string, string] };
const CARDS: Card[] = [
  { a: W(0, "décimo") - 0.2, b: L[2] - 0.8, lab: "QUEDA DO 10º ANDAR (≈ 3 m POR ANDAR)", val: "30 m", col: "#ff5a5a" },
  { a: W(8, "quarenta"), b: L[9] + 0.2, lab: "CONTRAPESO", val: "CABINE + 40–50%", col: "#ffd21f" },
  { a: L[9], b: L[10], lab: "", val: "", vs: ["CABINE + GENTE", "100%", "CONTRAPESO", "≈ 95%"] },
  { a: W(16, "doze") - 0.3, b: L[18], lab: "CADA CABO (3 OU MAIS) AGUENTA", val: "12× A FORÇA", col: "#ffd21f" },
  { a: W(21, "cento"), b: L[22] + 1, lab: "O LIMITADOR TRAVA EM", val: "115% DA VELOCIDADE", col: "#3fd16b" },
  { a: L[26] + 0.6, b: L[27] + 1.5, lab: "ELISHA OTIS · NOVA YORK", val: "1854", col: "#ffcf7a" },
  { a: W(36, "trinta"), b: L[37], lab: "QUEDA DE 30 m", val: "4 COISAS NO CAMINHO", col: "#3fd16b" },
];
const hud = (t: number, st: St): { lab: string; val: string; arrow?: "up" | "down"; col: string } | null => {
  if (t < L[2]) return { lab: t < SNAP0 ? "ANDAR" : "QUEDA", val: t < SNAP0 ? "10º" : `${Math.round(((10 * FH - st.cy) / FH) * 3)} m`, arrow: t < SNAP0 ? undefined : "down", col: t < SNAP0 ? "#ffffff" : "#ff5a5a" };
  if (t >= L[6] && t < L[7]) return { lab: "FORÇA DO MOTOR", val: `${Math.round(100 + 400 * st.motorBig)}%`, arrow: "up", col: "#ff5a5a" };
  if (t >= L[9] && t < L[10]) return { lab: "FORÇA DO MOTOR", val: "SÓ A DIFERENÇA", arrow: "down", col: "#3fd16b" };
  if (t >= L[19] && t < L[21] - 0.8) { const d = t - L[19]; return { lab: "VELOCIDADE", val: `${Math.min(390, Math.round(100 + d * 70))}%`, arrow: "up", col: "#ff5a5a" }; }
  if (t >= L[21] && t < L[26]) {
    const d = t - L[21];
    const v = st.clamp > 0.5 ? 0 : Math.round(100 + d * 1.1 * 10);
    const lock = t >= W(21, "trava");
    return { lab: "VELOCIDADE", val: st.clamp > 0.5 ? "0% · PAROU" : lock ? "115% · TRAVA!" : `${Math.min(115, v)}%`, arrow: st.clamp > 0.5 ? "down" : "up", col: st.clamp > 0.5 ? "#3fd16b" : lock ? "#ff5a5a" : "#ffffff" };
  }
  if (t >= L[1] - 0 && t < L[3]) return null;
  if (t >= L[33]) return null;
  return { lab: "ANDAR", val: st.cy < -0.5 ? "POÇO" : st.cy < 1 ? "TÉRREO" : `${Math.round(st.cy / FH)}º`, col: "#ffffff" };
};
const stroke = (px: number, c = "#000") => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" as const });
const Overlay: React.FC<{ t: number; st: St; ts: number }> = ({ t, st, ts }) => {
  const stg = [...STAGE].reverse().find((s) => t >= s[0])!;
  const stgPop = 1 + 0.25 * (1 - smooth(t, stg[0], stg[0] + 0.15));
  const kitN = KIT.filter((k) => t >= k[0]).length;
  const lastKit = KIT.filter((k) => t >= k[0]).pop();
  const kitPop = lastKit ? 1 + 0.3 * (1 - smooth(t, lastKit[0], lastKit[0] + 0.2)) : 1;
  const term = TERM.find((x) => t >= x[0] && t < x[0] + 1.7);
  const x = XS.find((s) => t >= s[0] && t < s[0] + s[1]);
  const card = CARDS.filter((c) => t >= c.a && t < c.b).pop();
  const h = hud(t, st);
  const rec = t >= L[33] && t < L[35];
  const showKit = t >= L[4] && t < L[35] && !rec;
  const rw = rewindAt(t);
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      {/* palavra da etapa (E12) */}
      {t < TOTAL - 0.1 && <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontWeight: 900, fontSize: 92, letterSpacing: 4, color: stg[2], ...stroke(14), transform: `scale(${stgPop})`, textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>{stg[1]}</div>}
      {/* HUD com número grande */}
      {h && <div style={{ position: "absolute", top: 210, left: 50, background: "rgba(10,14,30,0.82)", border: "5px solid #000", borderRadius: 26, padding: "14px 28px", minWidth: 300 }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: "#b8c4e0", letterSpacing: 2 }}>{h.lab}</div>
        <div style={{ fontWeight: 900, fontSize: h.val.length > 9 ? 54 : 84, color: h.col, lineHeight: 1.05 }}>
          {h.arrow && <span style={{ color: h.arrow === "up" ? (h.col === "#3fd16b" ? "#3fd16b" : "#ff5a5a") : h.col === "#3fd16b" ? "#3fd16b" : "#ff5a5a", marginRight: 10 }}>{h.arrow === "up" ? "▲" : "▼"}</span>}
          {h.val}
        </div>
      </div>}
      {/* KIT ELEVADOR n/7 (E11) */}
      {showKit && <div style={{ position: "absolute", top: 210, right: 44, background: "rgba(255,255,255,0.94)", border: "5px solid #000", borderRadius: 22, padding: "12px 22px", width: 330 }}>
        <div style={{ fontWeight: 900, fontSize: 34, color: "#1f2f6b", transform: `scale(${kitPop})`, transformOrigin: "left center" }}>KIT ELEVADOR {kitN}/7</div>
        {KIT.slice(0, kitN).map((k, i) => <div key={i} style={{ fontWeight: 800, fontSize: 27, color: "#1d6b38", lineHeight: 1.25 }}>✓ {k[1]}</div>)}
      </div>}
      {/* recapitulando: lista enchendo (E11) */}
      {rec && <div style={{ position: "absolute", top: 220, left: 140, right: 140, background: "rgba(255,255,255,0.95)", border: "6px solid #000", borderRadius: 28, padding: "18px 36px" }}>
        <div style={{ fontWeight: 900, fontSize: 44, color: "#1f2f6b", textAlign: "center" }}>KIT ELEVADOR 7/7</div>
        {KIT.map((k, i) => { const on = i === 0 ? t >= L[33] + 0.3 : t >= W(34, ["máqui", "contr", "guias", "cabos", "limit", "freio", "para-"][i]); return <div key={i} style={{ fontWeight: 900, fontSize: 36, color: on ? "#1d6b38" : "#c8c8d4", lineHeight: 1.3 }}>{on ? "✓" : "○"} {k[1]}</div>; })}
      </div>}
      {/* cartão do termo técnico (E19) */}
      {term && <div style={{ position: "absolute", top: 760, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#ffd21f", border: "8px solid #000", borderRadius: 22, padding: "16px 34px", fontWeight: 900, fontSize: term[1].length > 16 ? 64 : 84, color: "#111", transform: `rotate(-4deg) scale(${0.6 + 0.4 * smooth(t, term[0], term[0] + 0.12) + 0.08 * Math.sin(smooth(t, term[0], term[0] + 0.25) * Math.PI)})`, boxShadow: "0 12px 0 rgba(0,0,0,0.5)", textAlign: "center", maxWidth: 940 }}>{term[1]}</div>
      </div>}
      {/* X vermelho no que falha */}
      {x && <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", fontWeight: 900, fontSize: 420, color: "#e0242a", lineHeight: 1, ...stroke(18), opacity: 0.92, transform: `scale(${1.4 - 0.4 * smooth(t, x[0], x[0] + 0.12)})` }}>✕</div>}
      {/* cartão de dado embaixo (E16) */}
      {card && !card.vs && <div style={{ position: "absolute", bottom: 210, left: 70, right: 70, background: "rgba(12,16,32,0.9)", border: "5px solid #000", borderRadius: 30, padding: "18px 30px", textAlign: "center", transform: `translateY(${(1 - smooth(t, card.a, card.a + 0.18)) * 60}px)` }}>
        <div style={{ fontWeight: 800, fontSize: 32, color: "#b8c4e0", letterSpacing: 2 }}>{card.lab}</div>
        <div style={{ fontWeight: 900, fontSize: card.val.length > 14 ? 58 : 96, color: card.col, lineHeight: 1.08 }}>{card.val}</div>
      </div>}
      {card?.vs && <div style={{ position: "absolute", bottom: 210, left: 70, right: 70, display: "flex", gap: 24 }}>
        {[0, 1].map((i) => <div key={i} style={{ flex: 1, background: "rgba(12,16,32,0.9)", border: "5px solid #000", borderRadius: 28, padding: "14px 18px", textAlign: "center" }}>
          <div style={{ fontWeight: 800, fontSize: 28, color: "#b8c4e0" }}>{card.vs![i * 2]}</div>
          <div style={{ fontWeight: 900, fontSize: 64, color: i ? "#9fd0ff" : "#ff8a6a" }}>{card.vs![i * 2 + 1]}</div>
          <div style={{ height: 22, background: "#333", borderRadius: 11, overflow: "hidden", marginTop: 8 }}><div style={{ height: "100%", width: `${(i ? 95 : 100) * smooth(t, card.a, card.a + 0.8)}%`, background: i ? "#3aa8ff" : "#ff5a3a" }} /></div>
        </div>)}
      </div>}
      {/* PARABÉNS (E14) */}
      {t >= L[35] && t < L[36] && <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "#3fd16b", border: "8px solid #000", borderRadius: 30, padding: "10px 40px", fontWeight: 900, fontSize: 120, color: "#fff", ...stroke(10), transform: `rotate(-3deg) scale(${0.5 + 0.5 * smooth(t, L[35], L[35] + 0.2)})` }}>PARABÉNS!</div>
        <div style={{ marginTop: 24, fontWeight: 900, fontSize: 54, color: "#fff", ...stroke(10) }}>VOCÊ CONSTRUIU UM ELEVADOR</div>
      </div>}
      {/* chamada das duas palavras (E8) */}
      {t >= L[37] && t < TOTAL - 0.1 && <div style={{ position: "absolute", top: 440, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 26 }}>
        {[["JÁ SABIA?", "TÉCNICO", "#3fd16b", W(37, "já")], ["NÃO SABIA?", "PASSAGEIRO", "#3aa8ff", W(37, "não")]].map(([a, b, c, at], i) => (
          <div key={i} style={{ background: c as string, border: "7px solid #000", borderRadius: 30, padding: "12px 26px", textAlign: "center", transform: `scale(${0.5 + 0.5 * smooth(t, at as number, (at as number) + 0.18)})`, opacity: t >= (at as number) ? 1 : 0 }}>
            <div style={{ fontWeight: 800, fontSize: 40, color: "#111" }}>{a} COMENTA</div>
            <div style={{ fontWeight: 900, fontSize: 96, color: "#fff", ...stroke(10) }}>{b}</div>
          </div>
        ))}
      </div>}
      {/* rebobinar (E20) */}
      {rw && <AbsoluteFill>
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.10) 3px, transparent 3px, transparent 9px)" }} />
        <AbsoluteFill style={{ background: "rgba(40,60,120,0.18)", top: `${((t * 900) % 1920) - 60}px`, height: 60 }} />
        <div style={{ position: "absolute", top: 210, left: 60, fontWeight: 900, fontSize: 110, color: "#fff", ...stroke(10) }}>◀◀</div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /motor|roda|tração|contrapeso|guias|cabos|suspensão|doze|limitador|velocidade|freio|segurança|para-choque|otis|1854|trinta|metros|melancia|gangorra|elevador|técnico|passageiro|garras|molas|térreo|expresso|parabéns/i;
const RED = /arrebentar|cair|enorme|balança|bate|rápido|demais|mas/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = WORDS.findIndex((w, k) => t >= w.s && t < (WORDS[k + 1]?.line === w.line ? WORDS[k + 1].s : Math.min(END(w.line) - 0.05, w.s + 0.9)));
  if (i < 0) return null;
  const w = WORDS[i];
  const txt = w.w.replace(/[,.:!?]+$/, "").toUpperCase();
  const pop = 1 + 0.18 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = HOT.test(w.w) ? "#ffd400" : RED.test(w.w) ? "#ff4a4a" : "white";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 1150, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: txt.length > 11 ? 92 : 112, color: col, ...stroke(16), transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>{txt}</div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: F, fontWeight: 900, fontSize: 84, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      @mundoemhistorias
      <div style={{ marginTop: 40, display: "inline-block", background: "#1f2f6b", color: "#ffd21f", borderRadius: 24, padding: "18px 36px", fontSize: 56 }}>SEGUNDA E SEXTA:<br />TÉO EXPLICA</div>
    </div>
  </AbsoluteFill>
);

export const Elevador: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const real = frame / 30;
  const ts = sceneTime(real);
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(ts, mouth, real);
  const s3 = shot.kind === "3d" ? shot : null;
  const st = state(ts);
  const rw = rewindAt(real);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {s3 ? (
        <AbsoluteFill style={{ transform: rw ? `translateX(${Math.sin(real * 90) * 6}px)` : undefined, filter: rw ? "saturate(0.6) contrast(1.15)" : undefined }}>
          <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
            <CamRig cam={s3.cam} />
            {s3.node}
          </ThreeCanvas>
        </AbsoluteFill>
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.tint && <AbsoluteFill style={{ background: s3.tint }} />}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.3) 100%)" }} />}
      {s3 && <Overlay t={real} st={st} ts={ts} />}
      {s3 && <Caption t={real} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (1080x1920; tudo importante na faixa central 1080x1440)
export const ElevadorCapa: React.FC = () => {
  const { width, height } = useVideoConfig();
  const st = state(L[35] + 0.5);
  st.cy = 2 * FH;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <CamRig cam={{ pos: [6, 2 * FH + 4.5, 21], look: [-2.6, 2 * FH + 2.4, -0.3], fov: 50 }} />
        <Building t={0} />
        <Elevator s={st} t={0} />
        <Char look={TEO} pos={[TEOX + 0.4, 2 * FH, 1.6]} rotY={0.5} expr="happy" armL={-2.2} armR={-0.4} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: F }}>
        <div style={{ display: "inline-block", background: "#1f2f6b", color: "#ffd21f", fontWeight: 900, fontSize: 58, borderRadius: 18, padding: "10px 30px", border: "5px solid #000" }}>COMO FUNCIONA</div>
      </div>
      <div style={{ position: "absolute", top: 1240, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 150, color: "#ffd21f", ...stroke(18), lineHeight: 1, textShadow: "0 10px 0 rgba(0,0,0,0.5)" }}>O ELEVADOR</div>
      <div style={{ position: "absolute", top: 1420, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 52, color: "#fff", ...stroke(10) }}>TÉO EXPLICA</div>
    </AbsoluteFill>
  );
};
