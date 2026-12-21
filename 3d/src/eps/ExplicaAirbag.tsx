// TÉO EXPLICA — "Tem uma explosão no seu volante… e ela salva você?" (21/12/2026). FORMATO MURALHA (E0). Modelo 1 (Char/TEO, cidade colorida).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, Look, Cam } from "../Scene";
import { Expr } from "../tex";
import timing from "./airbag_timing.json";
import amp from "./airbag_amp.json";

// ================= tempo =================
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const AIRBAG_FRAMES = Math.ceil((TOTAL + 2.6) * 30);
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
  { at: L[3] - 0.72, d: 0.66, from: L[3] - 0.74, to: L[2] + 0.2 },
  { at: L[9] - 0.72, d: 0.66, from: L[9] - 0.74, to: L[8] + 0.2 },
];
const rewindAt = (t: number) => REW.find((r) => t >= r.at && t < r.at + r.d);
const sceneTime = (t: number) => {
  const r = rewindAt(t);
  if (!r) return t;
  const k = (t - r.at) / r.d;
  return lerp(r.from, r.to, k * k);
};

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

// ================= mundo =================
const NPCS: Look[] = [
  { skin: "#f0c8a0", shirt: "#e0a030", pants: "#3a4a6a", hair: "#a0522d", kind: "npc", style: "long", lash: true },
  { skin: "#7a4a2a", shirt: "#3a8fc0", pants: "#2a2a3a", hair: "#111", kind: "npc", style: "curly" },
  { skin: "#e8b890", shirt: "#c04a6a", pants: "#4a3a5a", hair: "#d8d8d8", kind: "npc", style: "bald" },
];
const Toon: React.FC<{ c: string; e?: string }> = ({ c, e }) => <meshToonMaterial color={c} emissive={e ?? "#000"} />;
const Cyl: React.FC<{ p: [number, number, number]; r: number; l: number; c: string; rot?: [number, number, number]; r2?: number; seg?: number; e?: string }> = ({ p, r, l, c, rot = [0, 0, Math.PI / 2], r2, seg = 24, e }) => (
  <mesh position={p} rotation={rot}>
    <cylinderGeometry args={[r2 ?? r, r, l, seg]} />
    <Toon c={c} e={e} />
  </mesh>
);
const Arrow: React.FC<{ from: [number, number, number]; dir: [number, number, number]; len: number; c: string; w?: number; k?: number }> = ({ from, dir, len, c, w = 0.35, k = 1 }) => {
  if (k <= 0.01) return null;
  const d = new THREE.Vector3(...dir).normalize();
  const L2 = len * k;
  const head = Math.min(L2 * 0.4, w * 3.2);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const shaft = new THREE.Vector3(...from).add(d.clone().multiplyScalar((L2 - head) / 2));
  const tip = new THREE.Vector3(...from).add(d.clone().multiplyScalar(L2 - head / 2));
  return (
    <group>
      <mesh position={shaft} quaternion={q}><cylinderGeometry args={[w, w, Math.max(0.01, L2 - head), 12]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
      <mesh position={tip} quaternion={q}><coneGeometry args={[w * 2.4, head, 16]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
    </group>
  );
};

// cidade colorida (fundo)
const HOUSES = Array.from({ length: 16 }).map((_, i) => ({
  x: -60 + i * 8.5, z: -16 - (i % 3) * 5, w: 5 + (i % 3), h: 5 + ((i * 7) % 6), c: ["#ff8a5a", "#5ab0ff", "#ffd25a", "#8ad06a", "#d07ad0", "#5ad0c0"][i % 6],
}));
const City: React.FC = () => (
  <group>
    <Sky c="#8fd0ff" fog={[50, 160]} />
    <Lights />
    <mesh position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[600, 600]} /><meshToonMaterial color="#7cc46a" /></mesh>
    <IBox size={[300, 0.06, 9]} color="#555a66" position={[0, -0.88, 0]} r={0.02} ink={0} />
    {Array.from({ length: 30 }).map((_, i) => <IBox key={i} size={[2, 0.04, 0.3]} color="#fff" position={[-100 + i * 7, -0.84, 3.2]} r={0.01} ink={0} />)}
    <IBox size={[300, 0.3, 2.4]} color="#c9c2b4" position={[0, -0.75, -5.8]} r={0.05} ink={0} />
    {HOUSES.map((h, i) => (
      <group key={i} position={[h.x, -0.9, h.z]}>
        <IBox size={[h.w, h.h, 5]} color={h.c} position={[0, h.h / 2, 0]} r={0.15} ink={0.05} />
        <IBox size={[h.w + 0.6, 0.6, 5.6]} color="#b0443a" position={[0, h.h + 0.3, 0]} r={0.1} ink={0.04} />
        {[-1, 1].map((s) => <IBox key={s} size={[1.1, 1.2, 0.1]} color="#2a4a6a" position={[s * h.w * 0.25, h.h * 0.62, 2.52]} r={0.06} ink={0.02} emissive="#123" />)}
        <IBox size={[1.2, 2, 0.1]} color="#7a4a2a" position={[0, 1, 2.52]} r={0.06} ink={0.02} />
      </group>
    ))}
    {[-40, -22, -6, 20, 34].map((x, i) => <group key={x} position={[x, -0.9, -8 - (i % 2)]}><IBox size={[0.5, 2.4, 0.5]} color="#7a5530" position={[0, 1.2, 0]} r={0.08} ink={0.03} /><mesh position={[0, 3.2, 0]}><sphereGeometry args={[1.5, 12, 10]} /><meshToonMaterial color="#3f9f4a" /></mesh></group>)}
  </group>
);
// parede de espuma (batida de teste)
const WALLX = 12.2;
const FoamWall: React.FC<{ hit: number }> = ({ hit }) => (
  <group>
    {[0, 1, 2].map((r) => [-1.3, 0, 1.3].map((z, j) => (
      <IBox key={r + "_" + j} size={[1.2, 1.2, 1.25]} color={(r + j) % 2 ? "#ff9a2a" : "#ffd23a"} position={[WALLX + 0.6 + hit * 0.25 * ((r + j) % 3), -0.3 + r * 1.22 + hit * 0.05 * r, z]} rotation={[0, 0, -hit * 0.06 * (j - 1)]} r={0.15} ink={0.04} />
    )))}
    <Label p={[WALLX + 0.7, 4.0, 0.8]} txt="ESPUMA" bg="#1f2f6b" s={[2.6, 0.7]} size={84} />
  </group>
);

// ---------- carro (nariz em +x; lado de perto = +z, aberto em corte) ----------
const CX0 = WALLX - 5.15; // carro parado encostado na espuma
const VOL: [number, number, number] = [1.35, 2.75, 0]; // volante (local)
const SENSOR: [number, number, number] = [4.55, 1.05, 0.95];
type CarP = {
  cx: number; lean?: number; bag?: number; defl?: number; hard?: boolean; holes?: boolean; t: number; flash?: number;
  xray?: boolean; powder?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; sensorGlow?: number; spark?: number;
  smoke?: number; hl?: string; sweat?: boolean; teoBob?: number; puffs?: number; cut?: boolean;
};
const wirePt = (u: number): [number, number, number] => {
  const a = SENSOR, b: [number, number, number] = [2.3, 1.7, 0.95], c: [number, number, number] = [VOL[0] + 0.25, VOL[1], 0];
  return u < 0.5 ? lv(a, b, u * 2) : lv(b, c, (u - 0.5) * 2);
};
const bagCenter = (k: number): [number, number, number] => [VOL[0] - 0.5 * k, VOL[1] + 0.12, 0];
const Car: React.FC<CarP> = ({ cx, lean = 0, bag = 0, defl = 0, hard, holes, t, flash = 0, xray, powder = 0, expr = "smile", mouth = 0, armR = -1.15, armL = -1.15, sensorGlow = 0, spark = -1, smoke = 0, hl, sweat, teoBob = 0, puffs = 0, cut }) => {
  const R = "#e0342a";
  const r = 0.95 * bag * (1 - 0.45 * defl);
  const bc = bagCenter(bag);
  return (
    <group position={[cx, 0, 0]}>
      {/* chassi */}
      <IBox size={[9.4, 0.5, 2.7]} color="#2a2a30" position={[0.2, 0.3, 0]} r={0.1} ink={0.03} />
      {[[-3, 1.35], [-3, -1.35], [3.1, 1.35], [3.1, -1.35]].map(([x, z], i) => (
        <group key={i}><Cyl p={[x, -0.1, z]} r={0.8} l={0.5} c="#1d1d22" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[x, -0.1, z + Math.sign(z) * 0.26]} r={0.42} l={0.04} c="#c9d0da" rot={[Math.PI / 2, 0, 0]} /></group>
      ))}
      {/* lado de longe */}
      <IBox size={[5.4, 1.7, 0.14]} color={R} position={[-0.3, 1.25, -1.33]} r={0.1} ink={0.04} />
      <IBox size={[3.6, 1.45, 0.06]} color="#bfe8ff" position={[-0.2, 3.0, -1.3]} r={0.1} ink={0.03} emissive="#2a4a5a" />
      {/* teto e colunas */}
      {!cut && <IBox size={[3.9, 0.22, 2.8]} color={R} position={[-0.35, 4.0, 0]} r={0.1} ink={0.04} />}
      <IBox size={[0.22, 1.9, 0.22]} color={R} position={[-2.2, 3.05, -1.3]} r={0.05} ink={0.03} />
      {!cut && <IBox size={[0.22, 1.9, 0.22]} color={R} position={[-2.2, 3.05, 1.3]} r={0.05} ink={0.03} />}
      {!cut && <IBox size={[0.2, 2.2, 0.2]} color={R} position={[2.15, 3.0, 1.3]} rotation={[0, 0, 0.62]} r={0.05} ink={0.03} />}
      <IBox size={[0.2, 2.2, 0.2]} color={R} position={[2.15, 3.0, -1.3]} rotation={[0, 0, 0.62]} r={0.05} ink={0.03} />
      {!cut && <mesh position={[2.15, 3.0, 0]} rotation={[0, 0, 0.62]}><boxGeometry args={[0.05, 2.15, 2.5]} /><meshBasicMaterial color="#cfefff" transparent opacity={0.22} /></mesh>}
      {/* porta-malas */}
      <IBox size={[2.0, 1.4, 2.7]} color={R} position={[-3.7, 1.2, 0]} r={0.2} ink={0.05} />
      <IBox size={[0.2, 0.35, 0.6]} color="#ff4a3a" position={[-4.7, 1.4, 0.9]} r={0.05} ink={0.02} emissive="#600" />
      {/* capô (some no raio-x) */}
      {!xray && <IBox size={[2.5, 1.1, 2.7]} color={R} position={[3.5, 1.1, 0]} r={0.2} ink={0.05} />}
      {xray && <IBox size={[1.2, 0.8, 1.4]} color="#6a7080" position={[3.4, 1.0, -0.4]} r={0.15} ink={0.03} />}
      <IBox size={[0.3, 0.55, 2.8]} color="#9aa2ae" position={[4.85, 0.7, 0]} r={0.1} ink={0.03} />
      {[0.85, -0.85].map((z) => <IBox key={z} size={[0.1, 0.35, 0.55]} color="#fff6c0" position={[4.78, 1.25, z]} r={0.05} ink={0.02} emissive="#887a30" />)}
      {/* sensor de batida + fio até o volante */}
      <IBox size={[0.45, 0.45, 0.45]} color={sensorGlow > 0 ? "#3fd16b" : "#4a8a5a"} position={SENSOR} r={0.06} ink={0.03} emissive={sensorGlow > 0 ? "#1a6a2a" : "#000"} />
      {sensorGlow > 0 && [0, 1, 2].map((k) => { const u = (t * 1.6 + k / 3) % 1; return <mesh key={k} position={SENSOR} scale={0.3 + u * 1.6}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#3fd16b" transparent opacity={0.45 * (1 - u) * sensorGlow} toneMapped={false} depthWrite={false} /></mesh>; })}
      {(xray || hl === "wire") && <><Rod a={SENSOR} b={[2.3, 1.7, 0.95]} r={0.05} c="#ffb020" /><Rod a={[2.3, 1.7, 0.95]} b={[VOL[0] + 0.25, VOL[1], 0]} r={0.05} c="#ffb020" /></>}
      {spark >= 0 && spark <= 1 && [0, 0.04, 0.08].map((d, i) => <mesh key={i} position={wirePt(Math.max(0, spark - d))} scale={0.28 - i * 0.07}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff27a" toneMapped={false} /></mesh>)}
      {/* painel, banco */}
      <IBox size={[0.9, 1.0, 2.5]} color="#33333c" position={[2.25, 2.0, 0]} r={0.12} ink={0.04} />
      <IBox size={[0.4, 2.2, 1.3]} color="#3a3a46" position={[-1.05, 2.0, -0.2]} rotation={[0, 0, 0.12]} r={0.15} ink={0.04} />
      <IBox size={[0.4, 0.6, 1.0]} color="#3a3a46" position={[-1.2, 3.4, -0.2]} rotation={[0, 0, 0.12]} r={0.15} ink={0.04} />
      {/* volante */}
      <Rod a={[2.2, 2.3, 0]} b={[VOL[0], VOL[1], 0]} r={0.08} c="#222" />
      <group position={VOL} rotation={[0, Math.PI / 2, 0.25]}>
        <mesh><torusGeometry args={[0.55, 0.09, 10, 28]} /><meshToonMaterial color="#1d1d22" /></mesh>
        <mesh position={[0, 0, -0.05]}><cylinderGeometry args={[0.26, 0.26, 0.18, 20]} /><meshToonMaterial color={hl === "vol" ? "#ffd21f" : "#2a2a30"} emissive={flash > 0 ? "#ff7a1f" : "#000"} /></mesh>
        <IBox size={[1.0, 0.08, 0.06]} color="#1d1d22" r={0.02} ink={0} />
      </group>
      {flash > 0 && <mesh position={[VOL[0] + 0.1, VOL[1], 0]} scale={0.25 + flash * 0.6}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#ffb02a" transparent opacity={0.85 * flash} toneMapped={false} depthWrite={false} /></mesh>}
      {/* AIRBAG */}
      {bag > 0.01 && (
        <group position={bc}>
          <mesh scale={[0.62 * r, r, 0.95 * r]}><sphereGeometry args={[1, 24, 18]} /><meshToonMaterial color={hard ? "#9aa0aa" : "#f6f4ec"} /></mesh>
          <mesh scale={[0.62 * r * 1.04, r * 1.04, 0.95 * r * 1.04]}><sphereGeometry args={[1, 24, 18]} /><meshBasicMaterial color="#111" side={THREE.BackSide} /></mesh>
          {holes && [0.35, -0.35].map((z) => <mesh key={z} position={[0.62 * r * 0.55, 0.78 * r, z * r]} rotation={[-Math.PI / 2, 0, 0.9]}><circleGeometry args={[0.12, 14]} /><meshBasicMaterial color="#222" side={THREE.DoubleSide} /></mesh>)}
          {holes && puffs > 0 && [0, 1, 2, 3, 4, 5].map((k) => { const u = (t * 1.3 + k / 6) % 1; const z = (k % 2 ? 0.35 : -0.35) * r; return <mesh key={k} position={[0.62 * r * 0.55 + u * 1.2, 0.8 * r + u * 1.3, z + (k % 3 - 1) * u * 0.3]} scale={0.1 + u * 0.35}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8 * (1 - u) * puffs} toneMapped={false} depthWrite={false} /></mesh>; })}
        </group>
      )}
      {/* Téo (inclina pra frente a partir do quadril) */}
      <group position={[0, 1.5 + teoBob, 0]} rotation={[0, 0, -lean]}>
        <Char look={TEO} pos={[0, -1.2, 0]} rotY={Math.PI / 2} expr={expr} mouth={mouth} armR={armR} armL={armL} sweat={sweat} />
        {powder > 0 && Array.from({ length: 18 }).map((_, k) => <mesh key={k} position={[0.6 + ((k * 37) % 10) / 30, 1.4 + ((k * 13) % 10) / 12, -0.5 + ((k * 7) % 10) / 9]} scale={0.05 + (k % 3) * 0.02}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color="#ffffff" transparent opacity={powder} toneMapped={false} /></mesh>)}
      </group>
      {/* porta de perto (só a parte de baixo: o carro está em corte) */}
      <IBox size={[5.4, 1.5, 0.14]} color={R} position={[-0.3, 1.15, 1.33]} r={0.1} ink={0.04} />
      <IBox size={[0.5, 0.12, 0.1]} color="#c9d0da" position={[0.6, 1.6, 1.42]} r={0.04} ink={0.02} />
      {/* talco no ar */}
      {powder > 0 && Array.from({ length: 30 }).map((_, k) => { const u = (t * 0.25 + k / 30) % 1; return <mesh key={k} position={[-1.5 + ((k * 53) % 40) / 10, 2.0 + u * 2.4, -1 + ((k * 29) % 20) / 10]} scale={0.06 + (k % 4) * 0.025}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85 * powder} toneMapped={false} depthWrite={false} /></mesh>; })}
      {/* "fumaça" branca saindo pelas janelas */}
      {smoke > 0 && Array.from({ length: 10 }).map((_, k) => { const u = (t * 0.6 + k / 10) % 1; return <mesh key={k} position={[-1.6 + (k % 5) * 0.8 + u * 0.6, 3.2 + u * 3.2, 1.2 + u * 1.6]} scale={(0.5 + u * 1.6) * smoke}><sphereGeometry args={[1, 12, 10]} /><meshToonMaterial color="#f4f4f4" transparent opacity={0.9 * (1 - u)} /></mesh>; })}
    </group>
  );
};

// ---------- volante em corte (gerador de gás) ----------
const WheelLab: React.FC<{ t: number; spark: number; gas: number; bag: number; hl?: boolean }> = ({ t, spark, gas, bag, hl }) => (
  <group>
    <Sky c="#2a3550" fog={[30, 80]} />
    <hemisphereLight args={["#d8ecff", "#2a2a3a", 1.4]} />
    <directionalLight position={[4, 8, 10]} intensity={1.6} />
    <pointLight position={[0, 0, 3]} color="#ffd27a" intensity={gas > 0 ? 18 : 4} distance={10} />
    {/* aro do volante grande, de frente */}
    <mesh><torusGeometry args={[3.2, 0.42, 14, 40]} /><meshToonMaterial color="#1d1d22" /></mesh>
    <IBox size={[6.2, 0.4, 0.3]} color="#1d1d22" position={[0, 0, -0.2]} r={0.1} ink={0.02} />
    {/* tampa do miolo, cortada ao meio */}
    <mesh position={[0, 0, -0.3]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.6, 1.6, 0.4, 32, 1, false, 0, Math.PI]} /><meshToonMaterial color="#2a2a30" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0, -0.55]}><circleGeometry args={[1.6, 32]} /><meshToonMaterial color="#3a3a44" /></mesh>
    {/* gerador de gás: cilindro de metal com o pozinho */}
    <Cyl p={[0, -0.5, -0.1]} r={0.75} l={0.5} c={hl ? "#ffd21f" : "#b8c0cc"} rot={[Math.PI / 2, 0, 0]} />
    {gas < 0.6 && Array.from({ length: 9 }).map((_, k) => <IBox key={k} size={[0.18, 0.18, 0.18]} color="#ffe14a" position={[-0.4 + (k % 3) * 0.4, -0.85 + Math.floor(k / 3) * 0.32, 0.25]} r={0.04} ink={0.02} emissive={gas > 0 ? "#aa6a00" : "#332200"} />)}
    {/* fio e faísca */}
    <Rod a={[-6, -4.5, 0.1]} b={[-0.6, -0.7, 0.1]} r={0.09} c="#ffb020" />
    {spark >= 0 && spark <= 1 && <mesh position={lv([-6, -4.5, 0.3], [-0.6, -0.7, 0.3], spark)} scale={0.45}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff27a" toneMapped={false} /></mesh>}
    {spark > 1 && spark < 1.4 && <mesh position={[-0.2, -0.6, 0.4]} scale={1.4 * (1.4 - spark) / 0.4 + 0.2}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#ffb02a" transparent opacity={0.85} toneMapped={false} /></mesh>}
    {/* gás (nitrogênio) saindo e enchendo a bolsa */}
    {gas > 0 && Array.from({ length: 14 }).map((_, k) => { const u = ((t * 1.8 + k / 14) % 1) * Math.min(1, gas * 1.5); const a = k * 2.4; return <mesh key={k} position={[Math.cos(a) * u * 2.4, -0.5 + u * 2.4 + Math.sin(a) * u * 0.8, 0.6 + u * 1.2]} scale={0.18 + u * 0.4}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#7ac8ff" transparent opacity={0.85 * (1 - u * 0.6)} toneMapped={false} depthWrite={false} /></mesh>; })}
    {bag > 0 && <mesh position={[0, 0.8, 1.2]} scale={[2.4 * bag, 2.4 * bag, 1.4 * bag]}><sphereGeometry args={[1, 24, 18]} /><meshToonMaterial color="#f6f4ec" transparent opacity={0.92} /></mesh>}
  </group>
);

// ================= planos =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; flash?: number; glow?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const P = (p: number[], cx = CX0): [number, number, number] => [p[0] + cx, p[1], p[2]];
// câmera 3/4 de frente dentro do carro (vê o rosto do Téo e o volante)
const IN0 = [4.6, 4.3, 6.6], INL = [0.7, 2.9, 0];
const gi = (lt: number, d: number, p0: number[], p1: number[], l0: number[], l1: number[], fov = 46, roll = 0) => glide(lt, d, P(p0), P(p1), P(l0), P(l1), fov, roll);
const tCrash = W(2, "para");
const carX = (t: number) => (t < tCrash ? CX0 - 15 * Math.max(0, tCrash - t) : CX0);

function shotAt(t: number, m: number, real: number): Shot {
  const list: [number, (lt: number) => Omit<S3, "kind">][] = [];
  const add = (at: number, f: (lt: number) => Omit<S3, "kind">) => list.push([at, f]);
  const world = (car: React.ReactNode, hit = 1, extra?: React.ReactNode, wall = true) => <><City />{wall && <FoamWall hit={hit} />}{car}{extra}</>;
  // ---------- 0: FATO CHOCANTE em 0,0 s: o volante explode e o airbag enche na cara do Téo
  const kOpen = (tt: number) => smooth(tt, 0.12, 0.42);
  add(0, (lt) => ({ flash: lt < 0.1 ? 0.3 : 0, cam: gi(lt, 1.9, [3.6, 6.0, 5.6], [3.2, 5.6, 5.0], [0.5, 3.1, 0], [0.5, 3.1, 0], 44, shake(t, 0.12, 0.05)), node: world(<Car cut cx={CX0} t={t} bag={kOpen(t)} flash={1 - smooth(t, 0.05, 0.6)} expr="shocked" mouth={m} armR={-1.15} armL={-1.15} lean={-0.12 * kOpen(t)} />, 1,
    <Tag p={P([3.6, 6.2, 2.2])} to={P([1.0, 3.3, 0.6])} txt="AIRBAG" bg="#e0242a" w={3.4} pop={smooth(lt, 0.45, 0.7)} />) }));
  // por fora: o carro na espuma, estalo no vidro
  add(W(0, "volante") - 0.05, (lt) => ({ cam: glide(lt, 1.1, [CX0 - 4, 3.2, 15], [CX0 - 2.5, 3, 13.5], [CX0 + 1, 2, 0], [CX0 + 1.4, 2, 0], 46), node: world(<Car cx={CX0} t={t} bag={1} expr="shocked" mouth={m} armR={-2.4} armL={-2.4} />, 1,
    <Label p={[CX0 + 1.2, 6.3, 1.5]} txt="POW!" bg="#ffd21f" fg="#e0242a" s={[2.8, 1.1]} size={110} pop={smooth(lt, 0, 0.15)} />) }));
  // e ela salva a sua vida: o Téo afundado no airbag, de boa
  add(W(0, "salva") - 0.1, (lt) => ({ glow: "rgba(63,209,107,0.16)", cam: gi(lt, 1.3, [3.0, 5.4, 4.4], [2.7, 5.2, 4.0], [0.4, 3.2, 0], [0.4, 3.2, 0], 42), node: world(<Car cut cx={CX0} t={t} bag={1} defl={0.15} expr="happy" mouth={m} armR={-0.4} armL={-0.4} lean={0.18} />, 1,
    <Label p={P([1.2, 5.0, 1.2])} txt="SALVOU! ✓" bg="#3fd16b" s={[2.8, 0.75]} size={88} pop={smooth(lt, 0.1, 0.3)} />) }));
  // ---------- 1: sabe por quê?
  add(L[1] - 0.05, (lt) => ({ cam: gi(lt, 0.8, [3.2, 3.9, 4.4], [2.9, 3.8, 4.0], [0.3, 3.2, 0], [0.3, 3.3, 0], 40), node: world(<Car cut cx={CX0} t={t} expr="smug" mouth={m} armR={-2.8} armL={-1.15} />) }));
  // ---------- 2: batida — o carro para, o corpo continua
  add(L[2], (lt) => { const cx = carX(t); return { cam: glide(lt, 1.6, [CX0 - 6, 4, 20], [CX0 - 3, 3.6, 17], [cx + 2, 1.6, 0], [CX0 + 2, 1.6, 0], 50, shake(t, tCrash, 0.25)), flash: Math.abs(t - tCrash) < 0.05 ? 0.3 : 0, node: world(<Car cx={cx} t={t} expr={t < tCrash ? "happy" : "shocked"} mouth={m} lean={t < tCrash ? 0 : 0.12 * smooth(t, tCrash, tCrash + 0.15)} />, smooth(t, tCrash, tCrash + 0.15), <>
    {t >= tCrash && <Label p={[WALLX, 5.4, 1.8]} txt="PAROU!" bg="#e0242a" s={[3.2, 1.0]} size={96} pop={smooth(t, tCrash, tCrash + 0.15)} />}
    {t < tCrash && <Arrow from={[cx + 5.4, 1.6, 1.8]} dir={[1, 0, 0]} len={2.6} c="#3fd16b" w={0.22} />}
  </>) }; });
  const leanK = (tt: number) => smooth(tt, W(2, "continua") - 0.1, W(2, "frente") + 0.15);
  add(W(2, "mas") - 0.1, (lt) => ({ tint: real > W(2, "frente") ? "rgba(255,40,40,0.08)" : undefined, cam: gi(lt, 1.9, [1.8, 4.4, 8.6], [1.6, 4.0, 7.6], [0.6, 2.8, 0], [0.8, 2.7, 0], 44, shake(t, W(2, "frente") + 0.1, 0.06)), node: world(<Car cut cx={CX0} t={t} expr={leanK(t) > 0.8 ? "shocked" : "worried"} mouth={m} lean={0.62 * leanK(t)} armR={-1.15 - 1.2 * leanK(t)} armL={-1.15 - 1.2 * leanK(t)} sweat />, 1, <>
    <Arrow from={P([-0.6, 4.3, 1.4])} dir={[1, 0, 0]} len={2.8} c="#e0242a" w={0.2} k={smooth(t, W(2, "corpo") - 0.1, W(2, "corpo") + 0.3)} />
    <Label p={P([-1.2, 5.0, 1.4])} txt="CORPO ▶" bg="#e0242a" s={[2.4, 0.7]} size={84} pop={smooth(t, W(2, "corpo"), W(2, "corpo") + 0.2)} />
  </>) }));
  // ---------- 3-4: o sensor (raio-x do capô)
  add(L[3], (lt) => ({ cam: glide(lt, 2.0, [CX0 + 10, 5.0, 10], [CX0 + 9, 4.4, 8.6], [CX0 + 4.0, 1.3, 0.6], [CX0 + 4.2, 1.2, 0.8], 44), node: world(<Car cx={CX0} t={t} xray sensorGlow={smooth(t, W(3, "sensor") - 0.1, W(3, "sensor") + 0.2)} />, 1,
    <Tag p={[CX0 + 6.4, 3.6, 2.2]} to={P(SENSOR)} txt="SENSOR" bg="#1f6fd0" w={2.8} pop={smooth(t, W(3, "sensor"), W(3, "sensor") + 0.25)} />, false) }));
  add(W(3, "muito") - 0.1, (lt) => ({ cam: glide(lt, 1.6, [CX0 + 8.6, 3.2, 6.4], [CX0 + 8.0, 3.0, 5.8], P(SENSOR), P(SENSOR), 40), node: world(<Car cx={CX0} t={t} xray sensorGlow={1} />, 1, undefined, false) }));
  add(L[4], (lt) => ({ glow: "rgba(255,210,31,0.18)", cam: glide(lt, 1.2, [CX0 + 9.6, 3.6, 7.6], [CX0 + 9.0, 3.4, 7.0], P([4.2, 1.6, 0.8]), P([4.2, 1.6, 0.8]), 40), node: world(<Car cx={CX0} t={t} xray sensorGlow={1} />, 1,
    <Tag p={P([3.4, 2.9, 0.6])} to={P(SENSOR)} txt="① ACELERÔMETRO" bg="#e0a400" w={2.8} pop={smooth(real, L[4], L[4] + 0.3)} />, false) }));
  // ---------- 5: a faísca corre pelo fio até o volante
  const sp = (tt: number) => smooth(tt, L[5], W(5, "volante") + 0.2);
  add(L[5], (lt) => ({ cam: glide(lt, 1.4, [CX0 + 6, 5.4, 7.6], [CX0 + 4.2, 4.8, 6.6], [CX0 + 3.4, 1.8, 0.6], [CX0 + 2.0, 2.4, 0.4], 46), node: world(<Car cx={CX0} t={t} xray hl="wire" sensorGlow={1} spark={sp(t)} />, 1,
    <Label p={P([3.2, 3.6, 1.6])} txt="FAÍSCA ⚡" bg="#ffd21f" fg="#111" s={[2.6, 0.75]} size={84} pop={smooth(t, W(5, "faísca"), W(5, "faísca") + 0.2)} />) }));
  // pozinho vira gás (volante em corte)
  const gasK = (tt: number) => smooth(tt, W(5, "vira") - 0.1, W(5, "gás") + 0.3);
  add(W(5, "volante") + 0.15, (lt) => ({ cam: glide(lt, 2.4, [1.5, 1.2, 9.5], [1.0, 0.8, 8.2], [0, -0.3, 0], [0, -0.2, 0], 46), node: <>
    <WheelLab t={t} spark={lerp(0.6, 1.5, smooth(lt, 0, 0.5))} gas={gasK(t)} bag={0} />
    <Label p={[-2.6, -2.6, 1.2]} txt="PÓ" bg="#ffd21f" fg="#111" s={[1.4, 0.7]} size={84} pop={smooth(t, W(5, "pozinho"), W(5, "pozinho") + 0.2)} />
    <Label p={[2.4, 2.6, 1.6]} txt="→ GÁS" bg="#2a7bff" s={[2.0, 0.7]} size={84} pop={smooth(t, W(5, "gás") - 0.1, W(5, "gás") + 0.15)} />
  </> }));
  add(L[6], (lt) => ({ glow: "rgba(255,210,31,0.18)", cam: glide(lt, 1.3, [0.8, 0.6, 8.0], [0.6, 0.4, 7.2], [0, 0, 0], [0, 0.1, 0], 46), node: <>
    <WheelLab t={t} spark={2} gas={1} bag={0.35 * smooth(lt, 0.2, 1.2)} hl />
    <Tag p={[-2.8, -2.9, 1.4]} to={[-0.3, -0.6, 0.4]} txt="② GERADOR DE GÁS" bg="#e0a400" w={5.0} pop={smooth(real, L[6], L[6] + 0.3)} />
  </> }));
  // ---------- 7: o airbag enche a 300 km/h (mais rápido que piscar)
  const kInf = (tt: number) => smooth(tt, W(7, "infla") - 0.05, W(7, "infla") + 0.22);
  add(L[7], (lt) => ({ flash: Math.abs(real - W(7, "infla")) < 0.05 ? 0.3 : 0, cam: glide(lt, 2.2, [IN0[0] + CX0, IN0[1], IN0[2]], [IN0[0] + CX0 - 0.6, IN0[1] - 0.3, IN0[2] - 0.9], P(INL), P([0.8, 3.0, 0]), 42, shake(t, W(7, "infla"), 0.05)), node: world(<Car cut cx={CX0} t={t} bag={kInf(t)} flash={kInf(t) > 0 && kInf(t) < 1 ? 1 - kInf(t) : 0} expr={kInf(t) > 0.5 ? "shocked" : "neutral"} mouth={m} lean={0.1 * kInf(t)} armR={-1.6} armL={-1.6} />, 1, <>
    {[0, 1, 2].map((i) => <IBox key={i} size={[0.9 + i * 0.3, 0.07, 0.07]} color="#ffffff" position={P([2.4 + i * 0.2, 2.7 + i * 0.35, 0.9])} r={0.02} ink={0} />)}
  </>) }));
  add(W(7, "mais") - 0.1, (lt) => ({ cam: gi(lt, 1.2, [2.6, 5.2, 3.4], [2.4, 5.0, 3.1], [0.1, 3.3, 0], [0.1, 3.3, 0], 40), node: world(<Car cut cx={CX0} t={t} bag={1} expr={Math.floor(real * 5) % 2 ? "shocked" : "neutral"} mouth={m} lean={0.1} armR={-2.6} armL={-1.4} />) }));
  // ---------- 8: saco duro = parede (fracasso)
  const hit = (tt: number) => smooth(tt, W(8, "bater") - 0.05, W(8, "bater") + 0.15) * (1 - smooth(tt, W(8, "parede") + 0.1, W(8, "parede") + 0.5) * 0.7);
  add(L[8], (lt) => ({ tint: real > W(8, "parede") ? "rgba(255,40,40,0.08)" : undefined, cam: gi(lt, 2.2, [2.0, 4.4, 7.4], [1.8, 4.1, 6.6], [0.5, 3.0, 0], [0.6, 3.0, 0], 42, shake(t, W(8, "bater") + 0.12, 0.08)), node: world(<Car cut cx={CX0} t={t} bag={1} hard expr={hit(t) > 0.5 ? "cry" : "worried"} mouth={m} lean={0.32 * hit(t) - 0.12 * smooth(t, W(8, "parede"), W(8, "parede") + 0.3)} armR={-1.0} armL={-1.0} sweat />, 1, <>
    <Label p={P([1.6, 5.0, 1.2])} txt="DURO 🧱" bg="#6a6a74" s={[2.6, 0.75]} size={84} pop={smooth(t, W(8, "duro"), W(8, "duro") + 0.2)} />
    {real >= W(8, "bater") + 0.1 && <Label p={P([-0.2, 4.9, 1.3])} txt="BONK!" bg="#e0242a" s={[2.4, 0.8]} size={90} pop={smooth(real, W(8, "bater") + 0.1, W(8, "bater") + 0.25)} />}
  </>) }));
  // ---------- 9-10: furinhos atrás, esvazia enquanto segura
  const defK = (tt: number) => smooth(tt, W(9, "esvaziando") - 0.2, L[10] + 0.6);
  add(L[9], (lt) => ({ cam: gi(lt, 1.8, [3.8, 6.6, 3.2], [3.4, 6.3, 2.8], [1.0, 3.4, 0], [1.0, 3.3, 0], 44), node: world(<Car cut cx={CX0} t={t} bag={1} holes puffs={smooth(t, W(9, "furinhos"), W(9, "furinhos") + 0.4)} defl={0.6 * defK(t)} expr="happy" mouth={m} lean={0.2} armR={-0.5} armL={-0.5} />, 1,
    <Label p={P([0.2, 4.8, -0.9])} txt="FURINHOS" bg="#1f6fd0" s={[2.0, 0.55]} size={84} pop={smooth(t, W(9, "furinhos"), W(9, "furinhos") + 0.2)} />) }));
  add(W(9, "vai") - 0.1, (lt) => ({ glow: "rgba(63,209,107,0.12)", cam: gi(lt, 1.9, [3.6, 3.9, 5.0], [3.2, 3.8, 4.5], [0.7, 3.0, 0], [0.7, 3.0, 0], 42), node: world(<Car cut cx={CX0} t={t} bag={1} holes puffs={1} defl={0.6 * defK(t)} expr="happy" mouth={m} lean={0.2 + 0.15 * defK(t)} armR={-0.5} armL={-0.5} />, 1,
    <Label p={P([1.4, 5.0, 1.2])} txt="FOFO ✓" bg="#3fd16b" s={[2.2, 0.7]} size={84} pop={smooth(t, W(9, "segura"), W(9, "segura") + 0.2)} />) }));
  add(L[10], (lt) => ({ glow: "rgba(255,210,31,0.18)", cam: gi(lt, 1.4, [3.2, 6.2, 2.6], [3.0, 6.0, 2.3], [1.0, 3.5, 0], [1.0, 3.5, 0], 42), node: world(<Car cut cx={CX0} t={t} bag={1} holes puffs={1} defl={0.6 * defK(t)} expr="happy" lean={0.3} armR={-0.5} armL={-0.5} />, 1,
    <Tag p={P([-0.4, 5.0, -0.9])} to={P([1.0, 3.6, 0.3])} txt="③ FUROS DE VENTILAÇÃO" bg="#e0a400" w={3.4} pop={smooth(real, L[10], L[10] + 0.3)} />) }));
  // ---------- 11: fumaça branca não é fogo, é talco
  add(L[11], (lt) => ({ cam: glide(lt, 2.6, [CX0 - 5, 4.5, 17], [CX0 - 3.5, 4.2, 15], [CX0 + 0.5, 3, 0], [CX0 + 0.5, 3.3, 0], 48), node: world(<Car cx={CX0} t={t} bag={0.5} smoke={smooth(t, W(11, "sai") - 0.2, W(11, "fumaça"))} expr="worried" />, 1, <>
    <Label p={[CX0 - 1.5, 7.6, 2]} txt="FUMAÇA?" bg="#6a6a74" s={[4.2, 1.3]} size={100} pop={smooth(t, W(11, "fumaça"), W(11, "fumaça") + 0.2)} />
    {real >= W(11, "fogo") - 0.05 && <Label p={[CX0 + 3.2, 6.6, 2]} txt="FOGO? ✕" bg="#e0242a" s={[3.0, 0.9]} size={90} pop={smooth(real, W(11, "fogo") - 0.05, W(11, "fogo") + 0.15)} />}
  </>) }));
  add(W(11, "talco") - 0.15, (lt) => ({ cam: gi(lt, 1.6, [3.0, 4.0, 4.2], [2.8, 3.9, 3.8], [0.4, 3.3, 0], [0.4, 3.3, 0], 40), node: world(<Car cut cx={CX0} t={t} bag={0.5} powder={1} expr="smile" mouth={m} armR={-0.5} armL={-0.5} />, 1,
    <Label p={P([1.0, 5.0, 1.0])} txt="TALCO ✓" bg="#3fd16b" s={[2.4, 0.75]} size={88} pop={smooth(t, W(11, "talco") - 0.1, W(11, "talco") + 0.1)} />) }));
  // ---------- 12: piada — atchim
  const sneeze = W(12, "espirrar") + 0.25;
  add(L[12], (lt) => ({ cam: gi(lt, 1.6, [2.6, 3.9, 3.6], [2.4, 3.8, 3.2], [0.2, 3.3, 0], [0.2, 3.3, 0], 40, shake(t, sneeze, 0.08)), node: world(<Car cut cx={CX0} t={t} bag={0.5} powder={1} expr={t < sneeze - 0.4 ? "smile" : t < sneeze ? "worried" : "shocked"} mouth={t > sneeze && t < sneeze + 0.3 ? 1 : m} lean={t > sneeze ? 0.25 * (1 - smooth(t, sneeze + 0.1, sneeze + 0.5)) : -0.08 * smooth(t, sneeze - 0.5, sneeze)} armR={-0.5} armL={-0.5} />, 1,
    real >= sneeze && <Label p={P([1.4, 4.6, 1.2])} txt="ATCHIM!" bg="#ffd21f" fg="#111" s={[2.6, 0.9]} size={96} pop={smooth(real, sneeze, sneeze + 0.12)} />) }));
  // ---------- 13: RECAP — volta ao fato
  add(L[13], (lt) => { const a = 0.55 + lt * 0.16; return { glow: "rgba(63,209,107,0.14)", cam: { pos: [CX0 + Math.sin(a) * 9, 4.8 + lt * 0.2, Math.cos(a) * 9], look: [CX0 + 0.8, 2.6, 0], fov: 46 }, node: world(<Car cx={CX0} t={t} bag={kOpen(lt)} flash={1 - smooth(lt, 0.05, 0.5)} expr={lt < 0.6 ? "shocked" : "happy"} mouth={m} lean={0.12} armR={-0.5} armL={-0.5} />, 1,
    <Tag p={P([3.4, 6.2, 1.8])} to={P([1.0, 3.3, 0.5])} txt="SEGURA VOCÊ" bg="#3fd16b" w={4.2} pop={smooth(real, W(13, "segura") - 0.1, W(13, "segura") + 0.2)} />) }; });
  // ---------- 14: segue
  add(L[14], (lt) => ({ cam: glide(lt, 2, [CX0 - 1, 3.6, 12], [CX0 - 1.2, 3.4, 10.5], [CX0 - 1, 2.6, 2.5], [CX0 - 1, 2.6, 2.5], 44), node: world(<Car cx={CX0} t={t} bag={0} />, 1,
    <Char look={TEO} pos={[CX0 - 1.2, -0.9, 3.2]} rotY={0.1} expr="happy" mouth={m} armR={-2.7 + Math.sin(t * 8) * 0.3} armL={-0.2} />) }));
  if (real >= TOTAL - 0.05) return { kind: "end", t: real - (TOTAL - 0.05) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  return { ...r, kind: "3d" } as S3;
}

// ================= HUD / textos (DOM) =================
const F = "Montserrat, Poppins, sans-serif";
const STAGE: [number, string, string][] = [
  [L[1], "POR QUÊ?", "#ffd21f"], [L[2], "A BATIDA", "#ff5a5a"], [L[3], "SENSOR", "#9fd0ff"], [L[5], "FAÍSCA", "#ffd21f"],
  [L[7], "300 km/h", "#3fd16b"], [L[8], "DURO?", "#ff5a5a"], [L[9], "FURINHOS", "#9fd0ff"],
  [L[11], "FUMAÇA BRANCA", "#ffffff"], [L[12], "ATCHIM!", "#ffd21f"], [L[13], "SALVA VOCÊ", "#3fd16b"], [L[14], "SEGUE!", "#ffd21f"],
];
const TERM: [number, string][] = [[L[4], "ACELERÔMETRO"], [L[6], "GERADOR DE GÁS"], [L[10], "FUROS DE VENTILAÇÃO"]];
const XS: [number, number][] = [[W(2, "frente") + 0.1, 1.0], [W(8, "parede"), 1.0], [W(11, "fogo"), 0.6]];
type Card = { a: number; b: number; lab: string; val: string; col?: string; vs?: [string, string, string, string] };
const CARDS: Card[] = [
  { a: W(3, "muito") - 0.1, b: L[4], lab: "BATIDA = FREADA", val: "MUITO MAIS FORTE", col: "#ff5a5a" },
  { a: W(7, "mais") - 0.1, b: L[8], lab: "", val: "", vs: ["AIRBAG ENCHE", "0,03 s", "UMA PISCADA", "0,4 s"] },
  { a: W(11, "talco") - 0.1, b: L[12], lab: "A FUMAÇA BRANCA É", val: "TALCO", col: "#3fd16b" },
  { a: L[13] + 0.3, b: L[14], lab: "MAIS RÁPIDA QUE UMA PISCADA", val: "0,03 s", col: "#3fd16b" },
];
const hud = (t: number): { lab: string; val: string; arrow?: "up" | "down" | "right"; col: string } | null => {
  if (t >= L[2] && t < L[3]) return t < tCrash ? { lab: "CARRO", val: "ANDANDO", arrow: "right", col: "#3fd16b" } : t < W(2, "corpo") ? { lab: "CARRO", val: "PAROU", col: "#ff5a5a" } : { lab: "SEU CORPO", val: "CONTINUA", arrow: "right", col: "#ff5a5a" };
  if (t >= L[3] && t < W(3, "muito") - 0.1) return { lab: "FREADA", val: "FORTE DEMAIS", arrow: "down", col: "#ff5a5a" };
  if (t >= L[7] && t < L[8]) return { lab: "AIRBAG", val: `${Math.round(300 * smooth(t, W(7, "infla") - 0.05, W(7, "infla") + 0.5))} km/h`, arrow: "up", col: "#3fd16b" };
  if (t >= W(9, "vai") - 0.1 && t < L[11]) return { lab: "AIRBAG", val: "ESVAZIANDO", arrow: "down", col: "#9fd0ff" };
  return null;
};
const stroke = (px: number, c = "#000") => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" as const });
const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const stg = [...STAGE].reverse().find((s) => t >= s[0]);
  const stgPop = stg ? 1 + 0.25 * (1 - smooth(t, stg[0], stg[0] + 0.15)) : 1;
  const term = TERM.find((x) => t >= x[0] && t < x[0] + 1.25);
  const x = XS.find((s) => t >= s[0] && t < s[0] + s[1]);
  const card = CARDS.filter((c) => t >= c.a && t < c.b).pop();
  const h = hud(t);
  const rw = rewindAt(t);
  const open = t < L[1];
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      {/* abertura: o FATO CHOCANTE escrito grande em 0,0 s */}
      {open && <div style={{ position: "absolute", top: 60, left: 30, right: 30, textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 92, color: "#fff", lineHeight: 1.02, ...stroke(16), textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>TEM UMA <span style={{ color: "#ff4a4a" }}>EXPLOSÃO</span><br />NO SEU VOLANTE</div>
        <div style={{ marginTop: 14, fontWeight: 900, fontSize: 80, color: "#ffd21f", lineHeight: 1.02, ...stroke(14), opacity: t >= W(0, "salva") - 0.15 ? 1 : 0, transform: `scale(${1 + 0.25 * (1 - smooth(t, W(0, "salva") - 0.15, W(0, "salva")))})` }}>…E ELA SALVA VOCÊ?</div>
      </div>}
      {!open && stg && t < TOTAL - 0.05 && <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontWeight: 900, fontSize: stg[1].length > 13 ? 76 : 92, letterSpacing: 3, color: stg[2], ...stroke(14), transform: `scale(${stgPop})`, textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>{stg[1]}</div>}
      {h && <div style={{ position: "absolute", top: 210, left: 50, background: "rgba(10,14,30,0.82)", border: "5px solid #000", borderRadius: 26, padding: "14px 28px", minWidth: 290 }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: "#b8c4e0", letterSpacing: 2 }}>{h.lab}</div>
        <div style={{ fontWeight: 900, fontSize: h.val.length > 9 ? 60 : 80, color: h.col, lineHeight: 1.05 }}>
          {h.arrow && <span style={{ marginRight: 10 }}>{h.arrow === "up" ? "▲" : h.arrow === "down" ? "▼" : "▶"}</span>}{h.val}
        </div>
      </div>}
      {term && <div style={{ position: "absolute", top: 760, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#ffd21f", border: "8px solid #000", borderRadius: 22, padding: "16px 34px", fontWeight: 900, fontSize: term[1].length > 16 ? 66 : 88, color: "#111", transform: `rotate(-4deg) scale(${0.6 + 0.4 * smooth(t, term[0], term[0] + 0.12) + 0.08 * Math.sin(smooth(t, term[0], term[0] + 0.25) * Math.PI)})`, boxShadow: "0 12px 0 rgba(0,0,0,0.5)", textAlign: "center", maxWidth: 960 }}>{term[1]}</div>
      </div>}
      {x && <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", fontWeight: 900, fontSize: 420, color: "#e0242a", lineHeight: 1, ...stroke(18), opacity: 0.92, transform: `scale(${1.4 - 0.4 * smooth(t, x[0], x[0] + 0.12)})` }}>✕</div>}
      {card && !card.vs && <div style={{ position: "absolute", bottom: 200, left: 70, right: 70, background: "rgba(12,16,32,0.9)", border: "5px solid #000", borderRadius: 30, padding: "16px 30px", textAlign: "center", transform: `translateY(${(1 - smooth(t, card.a, card.a + 0.18)) * 60}px)` }}>
        <div style={{ fontWeight: 800, fontSize: 32, color: "#b8c4e0", letterSpacing: 2 }}>{card.lab}</div>
        <div style={{ fontWeight: 900, fontSize: card.val.length > 12 ? 70 : 100, color: card.col, lineHeight: 1.08 }}>{card.val}</div>
      </div>}
      {card?.vs && <div style={{ position: "absolute", bottom: 200, left: 70, right: 70, display: "flex", gap: 24 }}>
        {[0, 1].map((i) => <div key={i} style={{ flex: 1, background: "rgba(12,16,32,0.9)", border: "5px solid #000", borderRadius: 28, padding: "14px 18px", textAlign: "center" }}>
          <div style={{ fontWeight: 800, fontSize: 30, color: "#b8c4e0" }}>{card.vs![i * 2]}</div>
          <div style={{ fontWeight: 900, fontSize: 72, color: i ? "#ff6a5a" : "#3fd16b" }}>{card.vs![i * 2 + 1]}</div>
          <div style={{ height: 22, background: "#333", borderRadius: 11, overflow: "hidden", marginTop: 8 }}><div style={{ height: "100%", width: `${(i ? 100 : 8) * smooth(t, card.a + i * 0.4, card.a + i * 0.4 + 0.7)}%`, background: i ? "#ff5a3a" : "#3fd16b" }} /></div>
        </div>)}
      </div>}
      {rw && <AbsoluteFill>
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.10) 3px, transparent 3px, transparent 9px)" }} />
        <div style={{ position: "absolute", top: 210, left: 60, fontWeight: 900, fontSize: 110, color: "#fff", ...stroke(10) }}>◀◀</div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez =================
const HOT = /explosão|volante|airbag|sensor|acelerômetro|faísca|pozinho|gás|gerador|trezentos|quilômetros|pisca|furinhos|furos|ventilação|talco|segura|salva|sexta/i;
const RED = /batida|mas|duro|parede|fogo|repente|corpo/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[1] - 0.1) return null; // na abertura o fato já está escrito grande
  const i = WORDS.findIndex((w, k) => t >= w.s && t < (WORDS[k + 1]?.line === w.line ? WORDS[k + 1].s : Math.min(END(w.line) - 0.05, w.s + 0.9)));
  if (i < 0) return null;
  const w = WORDS[i];
  const txt = w.w.replace(/[,.:!?…]+$/, "").toUpperCase();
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

export const ExplicaAirbag: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const real = frame / 30;
  const ts = sceneTime(real);
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(ts, mouth, real);
  const s3 = shot.kind === "3d" ? shot : null;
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
      {s3 && <Overlay t={real} />}
      {s3 && <Caption t={real} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (1080x1920; tudo importante na faixa central 1080x1440)
export const ExplicaAirbagCapa: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <CamRig cam={{ pos: [CX0 + 3.3, 5.7, 5.1], look: [CX0 + 0.5, 3.0, 0], fov: 46 }} />
        <City />
        <FoamWall hit={1} />
        <Car cut cx={CX0} t={0.3} bag={0.55} flash={0.8} expr="shocked" armR={-1.15} armL={-1.15} lean={-0.1} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 260, left: 30, right: 30, textAlign: "center", fontFamily: F }}>
        <div style={{ fontWeight: 900, fontSize: 96, color: "#fff", lineHeight: 1.0, ...stroke(18), textShadow: "0 10px 0 rgba(0,0,0,0.5)" }}>TEM UMA <span style={{ color: "#ff4a4a" }}>EXPLOSÃO</span><br />NO SEU VOLANTE…</div>
      </div>
      <div style={{ position: "absolute", top: 1330, left: 20, right: 20, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 84, color: "#ffd21f", ...stroke(18), lineHeight: 1, textShadow: "0 10px 0 rgba(0,0,0,0.5)" }}>E ELA SALVA VOCÊ?</div>
      <div style={{ position: "absolute", top: 1450, width: "100%", textAlign: "center", fontFamily: F }}>
        <span style={{ display: "inline-block", background: "#1f2f6b", color: "#ffd21f", fontWeight: 900, fontSize: 50, borderRadius: 18, padding: "8px 28px", border: "5px solid #000" }}>TÉO EXPLICA</span>
      </div>
    </AbsoluteFill>
  );
};
