// TÉO EXPLICA — "Os motores apagaram... e o avião não caiu" (18/12/2026). FORMATO MURALHA (E0). Modelo 1 (Char/TEO, céu colorido).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, Look, Cam } from "../Scene";
import { Expr } from "../tex";
import timing from "./aviao_timing.json";
import amp from "./aviao_amp.json";

// ================= tempo =================
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const AVIAO_FRAMES = Math.ceil((TOTAL + 2.6) * 30);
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
  { at: L[6] - 0.72, d: 0.66, from: L[6] - 0.74, to: L[5] + 0.2 },
  { at: L[10] - 0.72, d: 0.66, from: L[10] - 0.74, to: L[9] + 0.2 },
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
  { skin: "#c08a60", shirt: "#5aa05a", pants: "#4a3a2a", hair: "#3a2a1a", kind: "npc", style: "short" },
  { skin: "#9a6040", shirt: "#8a5ac0", pants: "#2a3a5a", hair: "#2a1a10", kind: "npc", style: "bun", lash: true },
];
const PILOT: Look = { skin: "#e8c0a0", shirt: "#1f2f6b", pants: "#1f2f6b", hair: "#3a2a1a", kind: "npc", style: "short", mustache: true };

// ---------- estado (tudo é função do tempo, para o rebobinar funcionar) ----------
type St = { pitch: number; speed: number; off: number; power: number; rat: number; ratSpin: number; fan: number; smoke: number };
const speedAt = (t: number) => {
  if (t < L[5]) return 14;
  if (t < L[6]) return lerp(14, 4, smooth(t, L[5], W(5, "perdendo") + 0.6));
  return lerp(4, 18, smooth(t, W(6, "nariz"), W(6, "velocidade")));
};
function state(t: number): St {
  let off = 0;
  for (let x = 0; x < t; x += 0.05) off += speedAt(x) * Math.min(0.05, t - x);
  const pitch = t < L[5] ? 0 : t < L[6] ? 0.07 * smooth(t, L[5], L[5] + 1.6) : lerp(0.07, -0.12, smooth(t, W(6, "nariz") - 0.2, W(6, "nariz") + 0.6));
  const p0 = t >= W(9, "falta") - 0.1 ? 1 - smooth(t, W(9, "falta") - 0.1, W(9, "falta") + 0.4) : 1;
  const ratK = smooth(t, W(10, "hélice") - 0.3, W(10, "hélice") + 0.35);
  const power = t >= W(10, "gera") ? Math.max(p0, smooth(t, W(10, "gera"), W(10, "energia") + 0.2)) : p0;
  return {
    pitch, speed: speedAt(t), off, power, rat: ratK, ratSpin: Math.max(0, t - W(10, "hélice")) * 26,
    fan: 9 * (1 - Math.exp(-t * 1.6)), smoke: t < L[2] ? 1 : 0.35,
  };
}

// ---------- peças ----------
const Toon: React.FC<{ c: string; e?: string }> = ({ c, e }) => <meshToonMaterial color={c} emissive={e ?? "#000"} />;
const Cyl: React.FC<{ p: [number, number, number]; r: number; l: number; c: string; rot?: [number, number, number]; r2?: number; seg?: number }> = ({ p, r, l, c, rot = [0, 0, Math.PI / 2], r2, seg = 24 }) => (
  <mesh position={p} rotation={rot}>
    <cylinderGeometry args={[r2 ?? r, r, l, seg]} />
    <Toon c={c} />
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
const Cloud: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[[0, 0, 0, 2.2], [2.2, -0.3, 0.4, 1.7], [-2.2, -0.4, 0.2, 1.6], [0.9, 0.9, -0.4, 1.6], [-1, 0.7, 0.5, 1.4], [3.6, -0.6, 0, 1.1], [-3.5, -0.7, -0.2, 1.0]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={[1, 0.78, 0.9]}><sphereGeometry args={[r, 16, 12]} /><meshToonMaterial color="#ffffff" emissive="#3a4a60" /></mesh>
    ))}
  </group>
);
const CLOUDS: [number, number, number, number][] = Array.from({ length: 34 }).map((_, i) => {
  const x = ((i * 97) % 300) - 150;
  const side = i % 3;
  const y = side === 0 ? -18 - ((i * 13) % 26) : side === 1 ? 14 + ((i * 7) % 16) : -6 + ((i * 11) % 18);
  const z = side === 2 ? -40 - ((i * 17) % 50) : -30 + ((i * 23) % 60);
  return [x, y, z, 1.3 + ((i * 7) % 10) / 6];
});
const SkyWorld: React.FC<{ st: St; dim?: number }> = ({ st }) => (
  <group>
    <Sky c="#7fc6ff" fog={[110, 420]} />
    <Lights />
    <mesh position={[0, -140, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2000, 2000]} /><meshToonMaterial color="#2f7fd0" /></mesh>
    {CLOUDS.map(([x, y, z, s], i) => <Cloud key={i} p={[((((x - st.off) % 300) + 450) % 300) - 150, y, z]} s={s} />)}
  </group>
);

// avião: nariz em +x, lado esquerdo virado para a câmera (+z)
const Plane: React.FC<{ st: St; t: number; p?: [number, number, number]; s?: number; hl?: string; smokeOn?: boolean; ratOn?: boolean; gear?: boolean }> = ({ st, t, p = [0, 0, 0], s = 1, hl, smokeOn = true, ratOn = true, gear }) => {
  const wingC = hl === "asa" ? "#ffd21f" : "#d8dde6";
  return (
    <group position={p} rotation={[0, 0, st.pitch]} scale={s}>
      {/* fuselagem */}
      <Cyl p={[0, 0, 0]} r={2} l={22} c="#f4f6fa" />
      <mesh position={[11, 0, 0]} scale={[2.2, 1, 1]}><sphereGeometry args={[2, 24, 16]} /><Toon c="#f4f6fa" /></mesh>
      <mesh position={[-12.6, 0.5, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.9]}><coneGeometry args={[2, 5, 24]} /><Toon c="#f4f6fa" /></mesh>
      {/* faixas e janelas */}
      {[1, -1].map((sd) => (
        <group key={sd}>
          <IBox size={[22, 0.35, 0.1]} color="#1f6fd0" position={[0, -0.55, sd * 1.98]} r={0.05} ink={0} />
          <IBox size={[22, 0.16, 0.1]} color="#f2b632" position={[0, -0.95, sd * 1.97]} r={0.04} ink={0} />
          {Array.from({ length: 15 }).map((_, i) => <IBox key={i} size={[0.42, 0.55, 0.12]} color="#1a2a44" position={[-8.6 + i * 1.2, 0.35, sd * 1.96]} r={0.12} ink={0} emissive={st.power > 0.5 ? "#6a5a20" : "#000"} />)}
        </group>
      ))}
      {/* cabine dos pilotos */}
      <IBox size={[1.4, 0.7, 3.0]} color="#1a2a44" position={[13.4, 0.75, 0]} rotation={[0, 0, -0.45]} r={0.15} ink={0.03} emissive={st.power > 0.5 ? "#103050" : "#000"} />
      {/* leme amarelo com o globo */}
      <IBox size={[4.6, 5.4, 0.45]} color="#f2b632" position={[-11.2, 4.3, 0]} rotation={[0, 0, 0.35]} r={0.2} ink={0.05} />
      <mesh position={[-11.6, 4.6, 0.26]}><circleGeometry args={[1.1, 20]} /><meshBasicMaterial color="#1f6fd0" toneMapped={false} /></mesh>
      <mesh position={[-11.6, 4.6, -0.26]} rotation={[0, Math.PI, 0]}><circleGeometry args={[1.1, 20]} /><meshBasicMaterial color="#1f6fd0" toneMapped={false} /></mesh>
      <IBox size={[2.8, 0.3, 9]} color="#d8dde6" position={[-11.6, 0.9, 0]} r={0.1} ink={0.04} />
      {/* asas */}
      <IBox size={[5.2, 0.45, 30]} color={wingC} position={[1, -1.1, 0]} r={0.18} ink={0.05} />
      <IBox size={[1.2, 1.4, 0.3]} color="#f2b632" position={[-0.6, -0.4, 15]} r={0.1} ink={0.03} />
      <IBox size={[1.2, 1.4, 0.3]} color="#f2b632" position={[-0.6, -0.4, -15]} r={0.1} ink={0.03} />
      {/* motores (apagados) */}
      {[6.2, -6.2].map((z, i) => (
        <group key={z} position={[3.2, -2.6, z]}>
          <IBox size={[1.6, 1.0, 0.5]} color="#b8c0cc" position={[-0.4, 0.9, 0]} r={0.1} ink={0.03} />
          <Cyl p={[0, 0, 0]} r={1.15} l={4.2} c={hl === "motor" ? "#ffd21f" : "#c9d0da"} />
          <Cyl p={[2.15, 0, 0]} r={1.0} l={0.2} c="#2a2a32" />
          {smokeOn && t < 1.6 && <mesh position={[-2.3, 0, 0]} scale={(1.6 - t) * (0.8 + 0.3 * Math.sin(t * 40 + i))}><sphereGeometry args={[1.0, 12, 10]} /><meshBasicMaterial color="#ff7a1f" toneMapped={false} /></mesh>}
          <group position={[2.3, 0, 0]} rotation={[st.fan * 3 + i, 0, 0]}>
            {[0, 1, 2, 3, 4, 5].map((k) => <IBox key={k} size={[0.08, 1.8, 0.28]} color="#8a93a6" rotation={[(k * Math.PI) / 3, 0, 0]} r={0.03} ink={0} />)}
          </group>
          {smokeOn && [0, 1, 2, 3].map((k) => {
            const u = (t * 0.8 + k / 4) % 1;
            return <mesh key={k} position={[-2.4 - u * 10, 0.2 + u * 1.6, 0]} scale={(0.8 + u * 2.2) * st.smoke}><sphereGeometry args={[0.8, 10, 8]} /><meshToonMaterial color="#34343c" transparent opacity={0.92 * (1 - u)} /></mesh>;
          })}
        </group>
      ))}
      {gear && [[8, -2.6, 0], [0.5, -2.6, 1.6], [0.5, -2.6, -1.6]].map((q, i) => <group key={i} position={q as [number, number, number]}><IBox size={[0.25, 1.2, 0.25]} color="#555" position={[0, 0.3, 0]} r={0.03} ink={0} /><Cyl p={[0, -0.4, 0]} r={0.5} l={0.4} c="#222" rot={[Math.PI / 2, 0, 0]} /></group>)}
      {/* turbina de ar de impacto (sai da barriga) */}
      {ratOn && st.rat > 0 && (
        <group position={[-1.6, -1.7, 1.3]} rotation={[0, 0, -Math.PI / 2 * (1 - st.rat) * 0.9]}>
          <IBox size={[0.3, 2.0, 0.3]} color={hl === "rat" ? "#ffd21f" : "#8a93a6"} position={[0, -1.0, 0]} r={0.05} ink={0.02} />
          <group position={[0.35, -2.0, 0]}>
            <Cyl p={[0, 0, 0]} r={0.28} l={0.6} c="#f2b632" />
            <group rotation={[st.ratSpin, 0, 0]} position={[0.35, 0, 0]}>
              <IBox size={[0.14, 3.4, 0.5]} color={hl === "rat" ? "#ffd21f" : "#e0242a"} r={0.05} ink={0.03} />
            </group>
          </group>
        </group>
      )}
    </group>
  );
};

// ---------- asa em corte (sustentação) ----------
const foil = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(-5, 0);
  sh.bezierCurveTo(-5, 1.3, -2.5, 1.9, 0, 1.6);
  sh.bezierCurveTo(2.5, 1.3, 4, 0.5, 5.2, -0.15);
  sh.bezierCurveTo(3, -0.35, -2, -0.7, -4, -0.6);
  sh.bezierCurveTo(-4.8, -0.5, -5, -0.3, -5, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 5, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, -2.5);
  return g;
})();
const WingLab: React.FC<{ t: number; down: number; up: number; glow?: boolean }> = ({ t, down, up, glow }) => (
  <group>
    <Sky c="#8fd0ff" fog={[60, 200]} />
    <Lights />
    {[[-14, 8, -20, 2], [12, -9, -25, 2.4], [16, 10, -30, 1.8], [-16, -10, -22, 2]].map(([x, y, z, s], i) => <Cloud key={i} p={[x, y, z]} s={s} />)}
    <group rotation={[0, 0, 0.12]}>
      <mesh geometry={foil}><meshToonMaterial color={glow ? "#ffd21f" : "#d8dde6"} /></mesh>
      <mesh geometry={foil} scale={[1.015, 1.06, 1.0]}><meshBasicMaterial color="#111" side={THREE.BackSide} /></mesh>
    </group>
    {/* linhas de ar */}
    {[-3.2, -2.2, -1.2, 2.2, 3.2, 4.2].map((y0, j) =>
      Array.from({ length: 12 }).map((_, k) => {
        const x = ((t * 7 + k * 2.2 + j * 0.7) % 26) - 13;
        const above = y0 > 0;
        const bump = above ? 0.9 * Math.exp(-(x * x) / 10) * (1.6 / y0) : -0.3 * Math.exp(-(x * x) / 10);
        const dn = (2.6 / (1 + Math.abs(y0) * 0.25)) * smooth(x, -1, 10) * (0.35 + 0.65 * down);
        return <mesh key={j + "_" + k} position={[x, y0 + bump - dn, 2.7]}><sphereGeometry args={[0.2, 8, 6]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>;
      })
    )}
    {[6, 8.5, 11].map((x, i) => <Arrow key={x} from={[x, -1.5 - i * 0.2, 2.8]} dir={[0.25, -1, 0]} len={3.2} c="#2a7bff" w={0.22} k={down} />)}
    <Arrow from={[0.2, 1.8, 2.8]} dir={[0, 1, 0]} len={6.2} c="#ffd21f" w={0.5} k={up} />
  </group>
);

// ---------- ladeira de bicicleta ----------
const Bike: React.FC<{ spin: number }> = ({ spin }) => (
  <group>
    {[-1.1, 1.1].map((x) => <group key={x} position={[x, 0.8, 0]} rotation={[0, 0, -spin]}><mesh><torusGeometry args={[0.8, 0.1, 8, 24]} /><meshToonMaterial color="#222" /></mesh><IBox size={[1.5, 0.06, 0.06]} color="#aaa" r={0.01} ink={0} /><IBox size={[0.06, 1.5, 0.06]} color="#aaa" r={0.01} ink={0} /></group>)}
    <Rod a={[-1.1, 0.8, 0]} b={[0, 1.9, 0]} r={0.08} c="#e0242a" />
    <Rod a={[1.1, 0.8, 0]} b={[0.6, 2.1, 0]} r={0.08} c="#e0242a" />
    <Rod a={[0, 1.9, 0]} b={[0.6, 2.1, 0]} r={0.08} c="#e0242a" />
    <Rod a={[0, 0.9, 0]} b={[0, 1.9, 0]} r={0.08} c="#e0242a" />
    <Rod a={[-1.1, 0.8, 0]} b={[0, 0.9, 0]} r={0.06} c="#e0242a" />
    <Rod a={[0.6, 2.1, -0.5]} b={[0.6, 2.1, 0.5]} r={0.06} c="#333" />
  </group>
);
const SLOPE = -0.32;
const Hill: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const x = lerp(-10, 10, u);
  const y = -x * Math.tan(-SLOPE);
  return (
    <group>
      <Sky c="#8fd0ff" fog={[60, 200]} />
      <Lights />
      <group rotation={[0, 0, SLOPE]}>
        <IBox size={[60, 6, 20]} color="#6fbf6a" position={[0, -3, 0]} r={0.1} ink={0} />
        <IBox size={[60, 0.1, 3]} color="#555a66" position={[0, 0.03, 0]} r={0.02} ink={0} />
        {Array.from({ length: 12 }).map((_, i) => <IBox key={i} size={[1.4, 0.12, 0.2]} color="#fff" position={[-27 + i * 5, 0.06, 0]} r={0.02} ink={0} />)}
      </group>
      {[-20, -8, 6, 18].map((xx, i) => <group key={xx} position={[xx, -xx * Math.tan(-SLOPE) + 0.1, -5 - (i % 2) * 3]}><IBox size={[0.5, 2, 0.5]} color="#7a5530" position={[0, 1, 0]} r={0.08} ink={0.03} /><mesh position={[0, 2.8, 0]}><sphereGeometry args={[1.4, 12, 10]} /><meshToonMaterial color="#3f9f4a" /></mesh></group>)}
      <group position={[x, y, 0.2]} rotation={[0, 0, SLOPE]}>
        <Bike spin={u * 24} />
        <Char look={TEO} pos={[0.1, 1.25, 0]} rotY={Math.PI / 2 - 0.35} expr="happy" armL={-1.2} armR={-1.2} scale={0.8} />
        {[0, 1, 2].map((i) => <IBox key={i} size={[1.6 + i * 0.4, 0.08, 0.08]} color="#ffffff" position={[-2.6 - i * 0.3, 1.2 + i * 0.6, 0.3]} r={0.02} ink={0} />)}
      </group>
      <Label p={[x - 1.5, y + 5.4, 1]} txt="SEM PEDALAR!" bg="#3fd16b" s={[4.2, 0.9]} size={84} />
    </group>
  );
};

// ---------- cabine dos pilotos ----------
const Cockpit: React.FC<{ t: number; power: number; happy?: boolean }> = ({ t, power, happy }) => {
  const scr = (i: number) => (power > 0.5 ? ["#3fd1ff", "#3fd16b", "#ffd21f", "#3fd1ff"][i] : "#0a0e18");
  const warn = power < 0.5 && Math.floor(t * 4) % 2 === 0;
  return (
    <group>
      <Sky c={power > 0.5 ? "#8fd0ff" : "#4a6a8a"} fog={[30, 120]} />
      <hemisphereLight args={["#d8ecff", "#2a2a3a", power > 0.5 ? 1.5 : 0.7]} />
      <directionalLight position={[4, 10, 8]} intensity={power > 0.5 ? 1.4 : 0.5} />
      {warn && <pointLight position={[0, 2.5, 0]} color="#ff2020" intensity={30} distance={14} />}
      <IBox size={[10, 0.3, 8]} color="#3a3f4a" position={[0, -0.15, 0]} r={0.05} ink={0} />
      <IBox size={[9, 1.6, 1.6]} color="#2a2f3a" position={[0, 1.6, -2.4]} rotation={[-0.3, 0, 0]} r={0.15} ink={0.04} />
      {[-3, -1, 1, 3].map((x, i) => <IBox key={x} size={[1.6, 1.0, 0.08]} color={scr(i)} position={[x, 1.9, -1.55]} rotation={[-0.3, 0, 0]} r={0.06} ink={0.02} emissive={power > 0.5 ? scr(i) : "#000"} />)}
      {warn && <Label p={[0, 3.1, -1.4]} txt="SEM ENERGIA" bg="#e0242a" s={[3.6, 0.8]} size={80} />}
      {/* para-brisa com céu */}
      <IBox size={[9, 2.6, 0.2]} color="#bfe8ff" position={[0, 4.3, -3.4]} rotation={[0.25, 0, 0]} r={0.2} ink={0.05} emissive={power > 0.5 ? "#40607a" : "#101820"} />
      <IBox size={[0.3, 3, 0.3]} color="#2a2f3a" position={[0, 4.3, -3.3]} r={0.05} ink={0.02} />
      {/* manches */}
      {[-2.2, 2.2].map((x) => <group key={x}><IBox size={[0.2, 1.4, 0.2]} color="#222" position={[x, 0.9, -0.6]} r={0.05} ink={0.02} /><IBox size={[1.0, 0.18, 0.18]} color="#222" position={[x, 1.6, -0.6]} r={0.05} ink={0.02} /></group>)}
      <Char look={PILOT} pos={[-2.2, -0.2, 0.9]} rotY={Math.PI} expr={happy ? "happy" : "worried"} armL={-1.1} armR={-1.1} />
      <Char look={NPCS[4]} pos={[2.2, -0.2, 0.9]} rotY={Math.PI} expr={happy ? "happy" : "shocked"} armL={-1.1} armR={-1.1} />
    </group>
  );
};

// ---------- ilha com pista (Açores, 2001) ----------
const Island: React.FC<{ t: number; px: number; py: number; land: boolean; cheer: boolean; st: St }> = ({ t, px, py, land, cheer, st }) => (
  <group>
    <Sky c="#8fd0ff" fog={[120, 420]} />
    <Lights />
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1200, 1200]} /><meshToonMaterial color="#2f7fd0" /></mesh>
    <IBox size={[150, 3, 60]} color="#e8d49a" position={[10, 0.6, -6]} r={1.2} ink={0} />
    <IBox size={[130, 4, 46]} color="#6fbf6a" position={[10, 1.2, -10]} r={1.5} ink={0} />
    <IBox size={[34, 14, 24]} color="#4f9f5a" position={[30, 6, -26]} r={4} ink={0} />
    <IBox size={[110, 0.3, 7]} color="#4a4e58" position={[0, 3.3, 4]} r={0.05} ink={0} />
    {Array.from({ length: 14 }).map((_, i) => <IBox key={i} size={[3, 0.1, 0.5]} color="#fff" position={[-50 + i * 7.6, 3.5, 4]} r={0.02} ink={0} />)}
    <IBox size={[2.4, 9, 2.4]} color="#e9e2d0" position={[-20, 7.5, -6]} r={0.2} ink={0.05} />
    <IBox size={[4, 2, 4]} color="#2a4a6a" position={[-20, 13, -6]} r={0.3} ink={0.05} emissive="#123" />
    <Label p={[-20, 16.5, -6]} txt="AÇORES" bg="#1f2f6b" s={[7, 1.8]} size={110} />
    {[-6, -3, 0, 3, 6].map((x, i) => <Char key={x} look={NPCS[i % 5]} pos={[x - 10, 3.5, 13]} rotY={Math.PI * 0.95} expr={cheer ? "happy" : "worried"} armL={cheer ? -2.8 + Math.sin(t * 9 + i) * 0.3 : -0.2} armR={cheer ? -2.8 - Math.sin(t * 9 + i) * 0.3 : -0.2} bob={cheer ? Math.abs(Math.sin(t * 9 + i)) * 0.3 : 0} scale={1.2} />)}
    <Plane st={{ ...st, pitch: land ? 0 : -0.06 }} t={t} p={[px, py, 4]} s={0.55} smokeOn={false} gear />
    {land && [0, 1, 2].map((k) => { const u = (t * 1.5 + k / 3) % 1; return <mesh key={k} position={[px - 4 - u * 8, 3.8 + u, 4]} scale={0.8 + u * 2}><sphereGeometry args={[0.8, 10, 8]} /><meshToonMaterial color="#d8d0c0" transparent opacity={0.7 * (1 - u)} /></mesh>; })}
  </group>
);

// ================= planos =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; flash?: number; glow?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const TEO_C: [number, number, number] = [12.5, -7.2, 28]; // nuvem do Téo, perto da câmera

function shotAt(t: number, m: number, real: number): Shot {
  const st = state(t);
  const list: [number, (lt: number) => Omit<S3, "kind">][] = [];
  const add = (at: number, f: (lt: number) => Omit<S3, "kind">) => list.push([at, f]);
  const teoCloud = (expr: Expr = "smile", extra: Partial<React.ComponentProps<typeof Char>> = {}, pos: [number, number, number] = TEO_C) => (
    <group>
      <Cloud p={[pos[0], pos[1] - 0.9, pos[2]]} s={1.05} />
      <Char look={TEO} pos={[pos[0], pos[1] + 0.4, pos[2] + 0.6]} rotY={-0.35} expr={expr} mouth={m} armL={-1.6} {...extra} />
    </group>
  );
  const sky = (extra?: React.ReactNode, hl?: string, smokeOn = true) => <><SkyWorld st={st} /><Plane st={st} t={t} hl={hl} smokeOn={smokeOn} />{extra}</>;
  // ---------- 0: FATO CHOCANTE em 0,0 s: motores apagados, Téo espantado na nuvem
  add(0, (lt) => ({ cam: glide(lt, 2.2, [16, -4, 46], [13, -3.4, 40], [4, -2.6, 4], [4, -2.4, 4], 50), node: sky(<>
    {teoCloud("shocked", { armL: -2.9, armR: -2.9, rotY: -0.15 })}
    <Tag p={[-1.5, -9.4, 9]} to={[3.4, -3.4, 6.6]} txt="MOTOR 1 ✕" bg="#e0242a" w={4.4} pop={smooth(lt, 0.15, 0.4)} />
    <Tag p={[10.5, 4.6, 2]} to={[5.0, -2.2, -4.8]} txt="MOTOR 2 ✕" bg="#e0242a" w={4.4} pop={smooth(lt, 0.45, 0.7)} />
  </>) }));
  // altura: 10 km
  add(W(0, "dez") - 0.15, (lt) => ({ cam: glide(lt, 1.4, [70, -40, 190], [80, -50, 210], [0, -60, 0], [0, -66, 0], 52), node: sky(<>
    <Rod a={[8, -139, 14]} b={[8, -139 + 138 * smooth(lt, 0.05, 0.6), 14]} r={1.4} c="#e0242a" />
    <Label p={[30, -70, 14]} txt="10 km" bg="#e0242a" s={[30, 13]} size={170} pop={smooth(lt, 0.3, 0.5)} />
  </>) }));
  // e voou mais 120 km (rota até a ilha)
  add(W(0, "voou") - 0.1, (lt) => {
    const k = smooth(lt, 0.1, 1.6);
    return { cam: glide(lt, 2.2, [40, 60, 150], [60, 55, 160], [70, -40, 0], [90, -50, 0], 60), node: <>
      <SkyWorld st={st} />
      <Plane st={{ ...st, pitch: -0.1 }} t={t} p={[lerp(0, 150, k), lerp(0, -112, k), 0]} s={1} smokeOn={false} />
      {Array.from({ length: 24 }).map((_, i) => { const u = i / 24; if (u > k) return null; return <IBox key={i} size={[4, 0.8, 0.8]} color="#ffd21f" position={[lerp(0, 170, u) - 10, lerp(0, -124, u) - 2, 0]} rotation={[0, 0, -0.63]} r={0.2} ink={0} />; })}
      <group position={[200, -140, 0]}>
        <IBox size={[60, 6, 40]} color="#6fbf6a" position={[0, 2, 0]} r={2} ink={0} />
        <IBox size={[54, 0.4, 5]} color="#4a4e58" position={[0, 5.2, 0]} r={0.05} ink={0} />
      </group>
      <Label p={[110, -20, 10]} txt="+120 km" bg="#3fd16b" s={[44, 16]} size={170} pop={smooth(lt, 0.6, 0.85)} />
    </> };
  });
  // ---------- 1: sabe por quê?
  add(L[1] - 0.05, (lt) => ({ cam: glide(lt, 0.8, [TEO_C[0] + 3.2, TEO_C[1] + 3.6, TEO_C[2] + 9], [TEO_C[0] + 2.8, TEO_C[1] + 3.4, TEO_C[2] + 8], [TEO_C[0], TEO_C[1] + 2.8, TEO_C[2]], [TEO_C[0], TEO_C[1] + 2.9, TEO_C[2]], 40), node: sky(teoCloud("smug", { armR: -2.7, armL: -0.3 })) }));
  // ---------- 2: motor não segura, só empurra
  add(L[2], (lt) => ({ cam: glide(lt, 2.6, [12, -2, 20], [10.5, -2.4, 18], [3, -2.6, 6.2], [3.6, -2.6, 6.2], 46), node: sky(<>
    <Arrow from={[3.2, -1.2, 9]} dir={[0, 1, 0]} len={5} c="#e0242a" w={0.35} k={smooth(real, W(2, "segura") - 0.1, W(2, "segura") + 0.2) * (real < W(2, "empurra") ? 1 : 0)} />
    {real >= W(2, "segura") && real < W(2, "empurra") && <Label p={[3.2, 5, 9]} txt="SEGURA? ✕" bg="#e0242a" s={[4.2, 1]} size={88} />}
    <Arrow from={[6, -2.6, 8]} dir={[1, 0, 0]} len={7} c="#3fd16b" w={0.4} k={smooth(real, W(2, "empurra") - 0.1, W(2, "empurra") + 0.3)} />
    {real >= W(2, "empurra") && <Label p={[9.6, -0.4, 8]} txt="EMPURRA ▶" bg="#3fd16b" s={[4.4, 1]} size={90} />}
  </>, "motor", false) }));
  // ---------- 3-4: a asa (sustentação)
  add(L[3], (lt) => ({ cam: glide(lt, 1.6, [-12, 4, 32], [-9, 2, 28], [2, -1.2, 5], [2, -1.2, 5], 50), node: sky(<Tag p={[-4, 6, 14]} to={[1, -1, 10]} txt="A ASA" bg="#1f6fd0" w={3.4} pop={smooth(lt, 0.2, 0.4)} />, "asa", false) }));
  const down = (tt: number) => smooth(tt, W(3, "baixo") - 0.2, W(3, "baixo") + 0.4);
  const up = (tt: number) => smooth(tt, W(3, "cima") - 0.3, W(3, "cima") + 0.4);
  add(W(3, "ela") - 0.1, (lt) => ({ cam: glide(lt, 3.4, [1.6, 0.5, 27], [0.8, 0.8, 24], [1.5, 0.4, 0], [1.4, 0.6, 0], 50), node: <>
    <WingLab t={t} down={down(t)} up={up(t)} />
    <Label p={[9.5, -6.2, 3]} txt="AR ▼" bg="#2a7bff" s={[2.6, 0.9]} size={90} pop={down(t)} />
    <Label p={[4.6, 5.6, 3]} txt="PRA CIMA ▲" bg="#e0a400" s={[4.4, 1]} size={88} pop={up(t)} />
    <Char look={TEO} pos={[-5.2, -9.2, 5]} rotY={0.5} expr="happy" mouth={m} armR={-2.6} armL={-0.4} />
  </> }));
  add(L[4], (lt) => ({ glow: "rgba(255,210,31,0.18)", cam: glide(lt, 1.4, [-6, 3, 21], [-5, 3.4, 19], [0.5, 0.8, 0], [0.5, 1.2, 0], 50), node: <>
    <WingLab t={t} down={1} up={1} glow />
    <Tag p={[-3, 7.6, 4]} to={[0.2, 3, 2.5]} txt="① SUSTENTAÇÃO" bg="#e0a400" w={5.4} pop={smooth(real, L[4], L[4] + 0.3)} />
  </> }));
  // ---------- 5: sem empurrão, perde velocidade (fracasso)
  add(L[5], (lt) => ({ cam: glide(lt, 2, [18, 2, 52], [16, 1, 48], [0, 0, 0], [0, -0.5, 0], 50), node: sky(teoCloud("worried", { armL: -0.8, armR: -0.8 }), undefined, false) }));
  add(W(5, "perdendo") - 0.1, (lt) => ({ tint: "rgba(255,40,40,0.08)", cam: glide(lt, 1.6, [TEO_C[0] + 3.2, TEO_C[1] + 3.6, TEO_C[2] + 9], [TEO_C[0] + 2.8, TEO_C[1] + 3.4, TEO_C[2] + 8], [TEO_C[0], TEO_C[1] + 2.8, TEO_C[2]], [TEO_C[0], TEO_C[1] + 2.9, TEO_C[2]], 40), node: sky(teoCloud("shocked", { armL: -2.6, armR: -2.6, sweat: true }), undefined, false) }));
  // ---------- 6: abaixa o nariz (troca altura por velocidade) + bicicleta
  add(L[6], (lt) => ({ cam: glide(lt, 2.4, [30, 6, 40], [34, 2, 34], [2, -1, 0], [4, -2, 0], 50, shake(t, W(6, "velocidade"), 0.03)), node: sky(<>
    <Arrow from={[14, 3, 3]} dir={[1, -0.35, 0]} len={7} c="#3fd16b" w={0.4} k={smooth(real, W(6, "nariz"), W(6, "nariz") + 0.4)} />
    <Label p={[20, 6, 3]} txt="NARIZ ▼" bg="#3fd16b" s={[4, 1]} size={90} pop={smooth(real, W(6, "nariz"), W(6, "nariz") + 0.3)} />
  </>, undefined, false) }));
  add(W(6, "igual") - 0.1, (lt) => {
    const u = smooth(lt, 0, 2.6) * 0.9 + lt * 0.05;
    return { cam: glide(lt, 2.4, [lerp(-8, 6, u), 6, 22], [lerp(-8, 6, u) + 2, 3, 20], [lerp(-10, 10, u), -lerp(-10, 10, u) * 0.33 + 1.5, 0], [lerp(-10, 10, u), -lerp(-10, 10, u) * 0.33 + 1.5, 0], 50), node: <Hill t={t} u={u} /> };
  });
  // ---------- 7: voo planado
  add(L[7], (lt) => ({ cam: glide(lt, 1.2, [-22, 12, 60], [-16, 8, 56], [0, -2, 0], [2, -3, 0], 52), node: sky(<>
    {Array.from({ length: 12 }).map((_, i) => <IBox key={i} size={[3, 0.5, 0.5]} color="#ffd21f" position={[-14 - i * 5, 2 + i * 1.6, 0]} rotation={[0, 0, -0.3]} r={0.15} ink={0} />)}
    <Tag p={[6, 10, 6]} to={[0, 0.5, 2]} txt="② VOO PLANADO" bg="#1f6fd0" w={5.6} pop={smooth(real, L[7], L[7] + 0.3)} />
  </>, undefined, false) }));
  // ---------- 8: desce 1, anda mais de 10
  add(L[8], (lt) => {
    const kd = smooth(real, W(8, "desce") - 0.2, W(8, "desce") + 0.3);
    const ka = smooth(real, W(8, "anda") - 0.1, W(8, "frente") + 0.3);
    return { cam: glide(lt, 2.8, [8, 2, 64], [10, 0, 60], [6, -3, 0], [8, -4, 0], 52), node: <>
      <SkyWorld st={st} />
      <Plane st={{ ...st, pitch: -0.08 }} t={t} p={[-12 + 26 * ka, 3 - 3 * Math.max(kd, ka) - 0.6 * ka, 0]} s={0.42} smokeOn={false} />
      <IBox size={[0.8, 4 * kd + 0.01, 0.8]} color="#e0242a" position={[-14, 4 - 2 * kd - 2, 2]} r={0.1} ink={0.03} />
      <Label p={[-19, 0.2, 3]} txt="DESCE 1 km" bg="#e0242a" s={[7.4, 1.6]} size={92} pop={kd} />
      <IBox size={[38 * ka + 0.01, 0.8, 0.8]} color="#3fd16b" position={[-14 + 19 * ka, -2.4, 2]} r={0.1} ink={0.03} />
      <Label p={[6, -6, 3]} txt="ANDA + DE 10 km ▶" bg="#3fd16b" s={[13, 1.8]} size={96} pop={ka} />
    </> };
  });
  // ---------- 9: falta energia (fracasso)
  add(L[9], (lt) => ({ cam: glide(lt, 2.6, [0.5, 5.6, 8.5], [0.4, 5.2, 7.5], [0, 2.4, -2], [0, 2.4, -2.2], 52), node: <Cockpit t={t} power={st.power} /> }));
  // ---------- 10-11: turbina de ar de impacto
  add(L[10], (lt) => ({ cam: glide(lt, 2.6, [4, -10, 16], [2, -9, 13], [-1.2, -3.4, 1], [-1.6, -3.8, 1], 50), node: sky(<>
    {real > W(10, "gera") && Array.from({ length: 8 }).map((_, i) => { const u = (t * 1.6 + i / 8) % 1; return <mesh key={i} position={[lerp(-1.2, 13, u), -1.4 + Math.sin(u * 9) * 0.2, 2.1]}><sphereGeometry args={[0.28, 8, 6]} /><meshBasicMaterial color="#ffe14a" toneMapped={false} /></mesh>; })}
    {real > W(10, "gera") && <Label p={[6, -6.4, 3]} txt="⚡ ENERGIA" bg="#ffd21f" fg="#111" s={[4.2, 1]} size={88} pop={smooth(real, W(10, "gera"), W(10, "gera") + 0.2)} />}
  </>, real >= L[11] ? "rat" : undefined, false) }));
  add(L[11], (lt) => ({ cam: glide(lt, 1.2, [1.5, -7, 11], [1, -6.6, 10], [-1.4, -3.6, 1.3], [-1.4, -3.6, 1.3], 46), node: sky(<Tag p={[3.4, -8.6, 4]} to={[-1.2, -3.8, 1.4]} txt="③ TURBINA DE AR DE IMPACTO" bg="#e0242a" w={8.4} pop={smooth(real, L[11], L[11] + 0.3)} />, "rat", false) }));
  add(W(11, "impacto") + 0.1, (lt) => ({ flash: lt < 0.08 ? 0.25 : 0, cam: glide(lt, 1.2, [0.5, 5.6, 8.5], [0.4, 5.4, 8], [0, 2.4, -2], [0, 2.4, -2.1], 52), node: <><Cockpit t={t} power={1} happy /><Label p={[0, 3.3, -1.2]} txt="LIGOU!" bg="#3fd16b" s={[3, 0.8]} size={90} /></> }));
  // ---------- 12: 2001, Açores
  const tLand = W(12, "açores") + 0.4;
  const land = (tt: number) => {
    if (tt < tLand) { const k = smooth(tt, L[12] - 0.2, tLand); return { x: lerp(-95, -30, k), y: lerp(34, 4.6, k * k * 0.3 + k * 0.7) }; }
    return { x: -30 + Math.min(40, (tt - tLand) * 18 - Math.max(0, tt - tLand - 1.5) * 9), y: 4.6 };
  };
  add(L[12], (lt) => { const q = land(t); return { cam: glide(lt, 3, [-40, 22, 96], [-28, 16, 90], [-50, 14, 0], [-30, 8, 0], 54), node: <Island t={t} px={q.x} py={q.y} land={t >= tLand} cheer={false} st={st} /> }; });
  add(tLand - 0.2, (lt) => { const q = land(t); return { flash: Math.abs(t - tLand) < 0.07 ? 0.25 : 0, cam: glide(lt, 1.6, [q.x + 16, 9, 36], [q.x + 18, 8, 32], [q.x, 5, 4], [q.x + 4, 5, 4], 50, shake(t, tLand, 0.12)), node: <Island t={t} px={q.x} py={q.y} land cheer={false} st={st} /> }; });
  add(W(12, "todo") - 0.1, (lt) => { const q = land(t); return { cam: glide(lt, 1.8, [-10, 9, 34], [-10, 8.5, 31], [-10, 6, 10], [-10, 6.4, 10], 50), node: <Island t={t} px={q.x} py={q.y} land cheer st={st} /> }; });
  // ---------- 13: ninguém desceu pra empurrar (piada)
  add(L[13], (lt) => ({ cam: glide(lt, 2, [-13, 3.4, 15], [-13.6, 3.2, 13.5], [-19, 1.8, 0.8], [-19, 2, 0.8], 50), node: sky(<>
    <Cloud p={[-19.5, -1.3, 0]} s={1.5} />
    {[[-18.5, 0.0, 1.6], [-19.2, 0.0, -0.6], [-20, 0.0, 2.8]].map((q, i) => <Char key={i} look={i === 0 ? TEO : NPCS[i]} pos={q as [number, number, number]} rotY={Math.PI / 2} expr="determined" sweat armL={-1.5} armR={-1.5} mouth={i === 0 ? m : 0} bob={Math.abs(Math.sin(t * 8 + i)) * 0.1} />)}
    {real >= W(13, "empurrar") && <Label p={[-18, 5.6, 3]} txt="NÃO PRECISA!" bg="#e0242a" s={[5.6, 1.2]} size={96} pop={smooth(real, W(13, "empurrar"), W(13, "empurrar") + 0.15)} />}
  </>, undefined, false) }));
  // ---------- 14: recap — vira um planador gigante
  add(L[14], (lt) => { const a = -0.5 + lt * 0.18; return { glow: "rgba(63,209,107,0.14)", cam: { pos: [Math.sin(a) * 58 + 2, 8 + lt * 1.5, Math.cos(a) * 58], look: [2, -1, 0], fov: 52 }, node: sky(<>
    {Array.from({ length: 14 }).map((_, i) => <IBox key={i} size={[3, 0.5, 0.5]} color="#ffd21f" position={[-14 - i * 5, 2 + i * 1.6, 0]} rotation={[0, 0, -0.3]} r={0.15} ink={0} />)}
    <Tag p={[4, 11.5, 6]} to={[1, 1.5, 1]} txt="PLANADOR GIGANTE" bg="#3fd16b" w={6.8} pop={smooth(real, W(14, "planador") - 0.1, W(14, "planador") + 0.2)} />
  </>, undefined, false) }; });
  // ---------- 15: segue
  add(L[15], (lt) => ({ cam: glide(lt, 2, [TEO_C[0] + 4, TEO_C[1] + 4, TEO_C[2] + 12], [TEO_C[0] + 3, TEO_C[1] + 3.6, TEO_C[2] + 10], [TEO_C[0] - 1, TEO_C[1] + 2.4, TEO_C[2]], [TEO_C[0] - 1, TEO_C[1] + 2.6, TEO_C[2]], 46), node: sky(teoCloud("happy", { armR: -2.6 + Math.sin(t * 8) * 0.3, armL: -0.2 }), undefined, false) }));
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
  [L[1], "POR QUÊ?", "#ffd21f"], [L[2], "MOTOR = EMPURRA", "#3fd16b"], [L[3], "A ASA", "#9fd0ff"], [L[5], "SEM EMPURRÃO", "#ff5a5a"],
  [L[6], "DESCIDA", "#3fd16b"], [L[8], "1 PRA 10", "#ffd21f"], [L[9], "SEM ENERGIA", "#ff5a5a"], [L[10], "HÉLICE", "#ffd21f"],
  [L[12], "2001 · AÇORES", "#ffcf7a"], [L[13], "EMPURRAR?", "#ff8a6a"], [L[14], "PLANADOR GIGANTE", "#3fd16b"], [L[15], "SEGUE!", "#ffd21f"],
];
const TERM: [number, string][] = [[L[4], "SUSTENTAÇÃO"], [L[7], "VOO PLANADO"], [L[11], "TURBINA DE AR DE IMPACTO"]];
const XS: [number, number][] = [[W(5, "perdendo"), 1.1], [W(9, "falta"), 1.1], [W(13, "empurrar") + 0.1, 0.7]];
type Card = { a: number; b: number; lab: string; val: string; col?: string; vs?: [string, string, string, string] };
const CARDS: Card[] = [
  { a: W(0, "dez") - 0.1, b: W(0, "voou") - 0.1, lab: "MOTORES APAGADOS A", val: "10 km DE ALTURA", col: "#ff5a5a" },
  { a: W(0, "voou") - 0.1, b: L[1] + 0.6, lab: "E SEM MOTOR AINDA VOOU", val: "120 km", col: "#3fd16b" },
  { a: W(6, "igual"), b: L[7], lab: "IGUAL BICICLETA NA DESCIDA", val: "SEM PEDALAR", col: "#3fd16b" },
  { a: W(8, "desce"), b: L[9], lab: "", val: "", vs: ["DESCE", "1 km", "ANDA", "+10 km"] },
  { a: L[12] + 0.5, b: L[13], lab: "AÇORES · 2001 · 306 PESSOAS", val: "TODO MUNDO VIVO", col: "#3fd16b" },
  { a: L[14] + 0.3, b: L[15], lab: "MOTORES 0/2 → VOOU MAIS", val: "120 km", col: "#3fd16b" },
];
const hud = (t: number, st: St): { lab: string; val: string; arrow?: "up" | "down" | "right"; col: string } | null => {
  if (t < W(0, "voou") - 0.1) return { lab: "ALTURA", val: "10 km", col: "#ffffff" };
  if (t < L[2]) return { lab: "DISTÂNCIA SEM MOTOR", val: `${Math.round(120 * smooth(t, W(0, "voou"), L[1]))} km`, arrow: "right", col: "#3fd16b" };
  if (t >= L[5] && t < L[6]) return { lab: "VELOCIDADE", val: "CAINDO", arrow: "down", col: "#ff5a5a" };
  if (t >= L[6] && t < L[7]) return t < W(6, "nariz") ? null : { lab: "VELOCIDADE", val: "SUBINDO", arrow: "up", col: "#3fd16b" };
  if (t >= L[9] && t < W(9, "falta") - 0.1) return null;
  if (t >= L[9] && t < L[12]) return st.power > 0.5 ? (t < L[9] + 0.6 ? null : { lab: "ENERGIA", val: "LIGADA", arrow: "up", col: "#3fd16b" }) : { lab: "ENERGIA", val: "0%", arrow: "down", col: "#ff5a5a" };
  if (t >= L[12] && t < L[13]) return { lab: "A BORDO", val: "306", col: "#ffffff" };
  return null;
};
const stroke = (px: number, c = "#000") => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" as const });
const Overlay: React.FC<{ t: number; st: St }> = ({ t, st }) => {
  const stg = [...STAGE].reverse().find((s) => t >= s[0]);
  const stgPop = stg ? 1 + 0.25 * (1 - smooth(t, stg[0], stg[0] + 0.15)) : 1;
  const term = TERM.find((x) => t >= x[0] && t < x[0] + 1.25);
  const x = XS.find((s) => t >= s[0] && t < s[0] + s[1]);
  const card = CARDS.filter((c) => t >= c.a && t < c.b).pop();
  const h = hud(t, st);
  const rw = rewindAt(t);
  const open = t < L[1];
  const showMot = t < L[12] && !open;
  return (
    <AbsoluteFill style={{ fontFamily: F }}>
      {/* abertura: o FATO CHOCANTE escrito grande em 0,0 s */}
      {open && <div style={{ position: "absolute", top: 60, left: 40, right: 40, textAlign: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 96, color: "#fff", lineHeight: 1.02, ...stroke(16), textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>OS 2 MOTORES<br /><span style={{ color: "#ff4a4a" }}>APAGARAM</span></div>
        <div style={{ marginTop: 14, fontWeight: 900, fontSize: 84, color: "#ffd21f", lineHeight: 1.02, ...stroke(14), opacity: t >= W(0, "voou") - 0.1 ? 1 : 0, transform: `scale(${1 + 0.25 * (1 - smooth(t, W(0, "voou") - 0.1, W(0, "voou") + 0.05))})` }}>…E NÃO CAIU?</div>
      </div>}
      {!open && stg && t < TOTAL - 0.05 && <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontWeight: 900, fontSize: stg[1].length > 13 ? 76 : 92, letterSpacing: 3, color: stg[2], ...stroke(14), transform: `scale(${stgPop})`, textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>{stg[1]}</div>}
      {/* HUD */}
      {h && <div style={{ position: "absolute", top: open ? 400 : 210, left: 50, background: "rgba(10,14,30,0.82)", border: "5px solid #000", borderRadius: 26, padding: "14px 28px", minWidth: 290 }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: "#b8c4e0", letterSpacing: 2 }}>{h.lab}</div>
        <div style={{ fontWeight: 900, fontSize: h.val.length > 7 ? 62 : 84, color: h.col, lineHeight: 1.05 }}>
          {h.arrow && <span style={{ marginRight: 10 }}>{h.arrow === "up" ? "▲" : h.arrow === "down" ? "▼" : "▶"}</span>}{h.val}
        </div>
      </div>}
      {/* motores 0/2 */}
      {(showMot || open) && <div style={{ position: "absolute", top: open ? 400 : 210, right: 44, background: "rgba(10,14,30,0.82)", border: "5px solid #000", borderRadius: 26, padding: "14px 26px", textAlign: "center" }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: "#b8c4e0", letterSpacing: 2 }}>MOTORES</div>
        <div style={{ fontWeight: 900, fontSize: 84, color: "#ff4a4a", lineHeight: 1.05 }}>0/2</div>
      </div>}
      {/* termo técnico */}
      {term && <div style={{ position: "absolute", top: 760, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#ffd21f", border: "8px solid #000", borderRadius: 22, padding: "16px 34px", fontWeight: 900, fontSize: term[1].length > 16 ? 66 : 88, color: "#111", transform: `rotate(-4deg) scale(${0.6 + 0.4 * smooth(t, term[0], term[0] + 0.12) + 0.08 * Math.sin(smooth(t, term[0], term[0] + 0.25) * Math.PI)})`, boxShadow: "0 12px 0 rgba(0,0,0,0.5)", textAlign: "center", maxWidth: 940 }}>{term[1]}</div>
      </div>}
      {x && <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", fontWeight: 900, fontSize: 420, color: "#e0242a", lineHeight: 1, ...stroke(18), opacity: 0.92, transform: `scale(${1.4 - 0.4 * smooth(t, x[0], x[0] + 0.12)})` }}>✕</div>}
      {card && !card.vs && <div style={{ position: "absolute", bottom: 200, left: 70, right: 70, background: "rgba(12,16,32,0.9)", border: "5px solid #000", borderRadius: 30, padding: "16px 30px", textAlign: "center", transform: `translateY(${(1 - smooth(t, card.a, card.a + 0.18)) * 60}px)` }}>
        <div style={{ fontWeight: 800, fontSize: 32, color: "#b8c4e0", letterSpacing: 2 }}>{card.lab}</div>
        <div style={{ fontWeight: 900, fontSize: card.val.length > 12 ? 70 : 100, color: card.col, lineHeight: 1.08 }}>{card.val}</div>
      </div>}
      {card?.vs && <div style={{ position: "absolute", bottom: 200, left: 70, right: 70, display: "flex", gap: 24 }}>
        {[0, 1].map((i) => <div key={i} style={{ flex: 1, background: "rgba(12,16,32,0.9)", border: "5px solid #000", borderRadius: 28, padding: "14px 18px", textAlign: "center" }}>
          <div style={{ fontWeight: 800, fontSize: 30, color: "#b8c4e0" }}>{card.vs![i * 2]}</div>
          <div style={{ fontWeight: 900, fontSize: 72, color: i ? "#3fd16b" : "#ff6a5a" }}>{card.vs![i * 2 + 1]}</div>
          <div style={{ height: 22, background: "#333", borderRadius: 11, overflow: "hidden", marginTop: 8 }}><div style={{ height: "100%", width: `${(i ? 100 : 10) * smooth(t, card.a + i * 0.5, card.a + i * 0.5 + 0.8)}%`, background: i ? "#3fd16b" : "#ff5a3a" }} /></div>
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
const HOT = /motor|avião|asa|sustentação|planado|planador|nariz|bicicleta|quilômetro|dez|cento|vinte|hélice|turbina|impacto|energia|açores|2001|dois|gigante|segunda/i;
const RED = /apagaram|apagado|mas|perdendo|falta|cair|sem/i;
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

export const ExplicaAviao: React.FC = () => {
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
      {s3 && <Overlay t={real} st={st} />}
      {s3 && <Caption t={real} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (1080x1920; tudo importante na faixa central 1080x1440)
export const ExplicaAviaoCapa: React.FC = () => {
  const { width, height } = useVideoConfig();
  const st = { ...state(0.4), off: 20 };
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <CamRig cam={{ pos: [15, -5, 44], look: [5, -4.5, 4], fov: 50 }} />
        <SkyWorld st={st} />
        <Plane st={st} t={0.6} />
        <Cloud p={[TEO_C[0], TEO_C[1] - 0.9, TEO_C[2]]} s={1.05} />
        <Char look={TEO} pos={[TEO_C[0], TEO_C[1] + 0.4, TEO_C[2] + 0.6]} rotY={-0.35} expr="shocked" armL={-2.6} armR={-2.0} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 270, left: 40, right: 40, textAlign: "center", fontFamily: F }}>
        <div style={{ fontWeight: 900, fontSize: 118, color: "#fff", lineHeight: 1.0, ...stroke(18), textShadow: "0 10px 0 rgba(0,0,0,0.5)" }}>OS 2 MOTORES<br /><span style={{ color: "#ff4a4a" }}>APAGARAM…</span></div>
      </div>
      <div style={{ position: "absolute", top: 1330, left: 40, right: 40, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 124, color: "#ffd21f", ...stroke(18), lineHeight: 1, textShadow: "0 10px 0 rgba(0,0,0,0.5)" }}>E NÃO CAIU?</div>
      <div style={{ position: "absolute", top: 1480, width: "100%", textAlign: "center", fontFamily: F }}>
        <span style={{ display: "inline-block", background: "#1f2f6b", color: "#ffd21f", fontWeight: 900, fontSize: 50, borderRadius: 18, padding: "8px 28px", border: "5px solid #000" }}>TÉO EXPLICA</span>
      </div>
    </AbsoluteFill>
  );
};
