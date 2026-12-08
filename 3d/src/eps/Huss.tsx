import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, Look, Robot, toon, gradient, Cam } from "../Scene";
import { drawFace, Expr, stoneTex } from "../tex";
import timing from "./huss_timing.json";
import amp from "./huss_amp.json";
// ================= helpers =================
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const HUSS_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
const W = (line: number, k: number) => {
  const ws = (timing.words as { w: string; s: number; line: number }[]).filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
const smooth = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lv = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];
const glide = (t: number, d: number, p0: number[], p1: number[], l0: number[], l1: number[], fov: number, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov, roll };
};
// close-up on a character standing at p (head ~ y 3.05), camera at dist d, angle a (rad, 0 = front)
const cu = (t: number, d: number, p: number[], a = 0, dist = 3.2, h = 3.1, fov = 34, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  // enquadramento das referências: plano médio (cabeça até a cintura), com o cenário aparecendo em volta
  const r = lerp(dist * 2.2, dist * 2.2 * 0.9, k);
  return { pos: [p[0] + Math.sin(a) * r, p[1] + h - 0.35, p[2] + Math.cos(a) * r], look: [p[0], p[1] + h - 0.75, p[2]], fov: fov + 4, roll };
};
const shake = (t: number, at: number, amt = 0.12) => {
  const f = (t - at) * 30;
  return f >= 0 && f < 9 ? (f % 2 ? -1 : 1) * (1 - f / 9) * amt : 0;
};

// ================= cast =================
const MAE: Look = { skin: "#c98a5c", shirt: "#7a58a8", pants: "#56407a", hair: "#3a2416", kind: "npc", style: "bun", apron: "#f08a24", lash: true };
const BIA: Look = { skin: "#8d5a3b", shirt: "#3fa34d", pants: "#2b3a67", hair: "#1a1010", kind: "npc", style: "braids", lash: true };
const OSMAR: Look = { skin: "#d8a27a", shirt: "#2f6db3", pants: "#24324f", hair: "#7a7a7a", kind: "npc", style: "cap", cap: "#22305a", mustache: true };
const CELIA: Look = { skin: "#e3b48f", shirt: "#e06b8b", pants: "#5a4a6a", hair: "#6b3b1e", kind: "npc", style: "chef", apron: "#f4f1ea", lash: true };
const CAIO: Look = { skin: "#a8693f", shirt: "#e85d3a", pants: "#2b3a67", hair: "#222", kind: "npc", style: "cap", cap: "#1f8f5a" };
const PAI: Look = { skin: "#a8693f", shirt: "#4a6b8a", pants: "#333a48", hair: "#222", kind: "npc", style: "short" };
const NPCS: Look[] = [
  { skin: "#f0c8a0", shirt: "#e0a030", pants: "#3a4a6a", hair: "#a0522d", kind: "npc", style: "long", lash: true },
  { skin: "#7a4a2a", shirt: "#3a8fc0", pants: "#2a2a3a", hair: "#111", kind: "npc", style: "curly" },
  { skin: "#e8b890", shirt: "#c04a6a", pants: "#4a3a5a", hair: "#d8d8d8", kind: "npc", style: "bald" },
  { skin: "#c08a60", shirt: "#5aa05a", pants: "#4a3a2a", hair: "#3a2a1a", kind: "npc", style: "short" },
  { skin: "#9a6040", shirt: "#8a5ac0", pants: "#2a3a5a", hair: "#2a1a10", kind: "npc", style: "bun", lash: true },
  { skin: "#f0d0b0", shirt: "#f0f0f0", pants: "#5a5a6a", hair: "#e0c040", kind: "npc", style: "braids", lash: true },
];

// ================= 2D art (photos, paper, watch) =================
const mkC = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
type Head = { skin: string; hair: string; expr?: Expr; blank?: boolean; bun?: boolean; shirt: string };
function drawHead(g: CanvasRenderingContext2D, x: number, y: number, s: number, h: Head) {
  g.fillStyle = h.shirt;
  g.fillRect(x - s * 0.62, y + s * 0.55, s * 1.24, s * 0.6);
  g.fillStyle = h.hair;
  g.fillRect(x - s * 0.54, y - s * 0.62, s * 1.08, s * 0.3);
  if (h.bun) g.fillRect(x - s * 0.2, y - s * 0.85, s * 0.4, s * 0.28);
  g.fillStyle = h.skin;
  g.fillRect(x - s * 0.5, y - s * 0.45, s, s);
  g.strokeStyle = "#1a1016";
  g.lineWidth = s * 0.04;
  g.strokeRect(x - s * 0.5, y - s * 0.45, s, s);
  if (!h.blank) {
    const f = mkC(512, 512);
    drawFace(f.getContext("2d")!, h.expr ?? "smile", { lash: h.bun });
    g.drawImage(f, x - s * 0.5, y - s * 0.45, s, s);
  }
}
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
const paperTex = (key: string, draw: (g: CanvasRenderingContext2D) => void) =>
  canvasTex("paper" + key, 512, 640, (g) => {
    g.fillStyle = "#fdfdf6";
    g.fillRect(0, 0, 512, 640);
    g.strokeStyle = "#b9d3ee";
    g.lineWidth = 3;
    for (let y = 80; y < 640; y += 44) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    draw(g);
  });
// ================= sets =================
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
  c.far = 400;
  c.updateProjectionMatrix();
  return null;
};
const Lights: React.FC<{ mood: "day" | "night" | "warm" | "dark" }> = ({ mood }) => (
  <>
    <hemisphereLight args={[mood === "day" ? "#cfe6ff" : mood === "night" ? "#7f95ff" : mood === "dark" ? "#33406a" : "#ffe2c0", "#3a3050", mood === "dark" ? 0.7 : 1.5]} />
    <directionalLight position={[-10, 20, 14]} intensity={mood === "day" ? 1.9 : mood === "dark" ? 0.35 : 1.2} color={mood === "day" ? "#fff4dc" : mood === "night" ? "#b8c6ff" : "#ffe0b8"} />
    <directionalLight position={[8, 6, 18]} intensity={mood === "dark" ? 0.15 : 0.8} color="#ffd8b0" />
  </>
);

const HOUSE_COLS = ["#e8735a", "#f2c45a", "#6fbf8f", "#5a9ad8", "#d87ab0", "#f2a05a", "#9b7ad8"];
const House: React.FC<{ p: [number, number, number]; w: number; h: number; c: string; rotY?: number; lit?: boolean }> = ({ p, w, h, c, rotY = 0, lit }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <IBox size={[w, h, 6]} color={c} position={[0, h / 2, 0]} r={0.1} ink={0.07} />
    <mesh position={[0, h + 1.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w / 5.2, 1, 6 / 5.2]}>
      <coneGeometry args={[4.4, 2.6, 4]} />
      <meshToonMaterial color="#b8463a" gradientMap={gradient()} />
    </mesh>
    {[0, 1].map((k) =>
      [-w / 4, w / 4].map((dx) => (
        <IBox key={k + "" + dx} size={[1.1, 1.3, 0.12]} color={lit ? "#ffd36b" : "#bfe3ff"} emissive={lit ? "#d99a2b" : "#1d3a55"} position={[dx, 2.1 + k * 2.7, 3.02]} r={0.03} ink={0.04} />
      )),
    )}
    <IBox size={[1.3, 2.3, 0.14]} color="#6b3f22" position={[0, 1.15, 3.02]} r={0.04} ink={0.04} />
  </group>
);
const Tree: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[0.5, 2.6, 0.5]} color="#7a5230" position={[0, 1.3, 0]} r={0.08} ink={0.04} />
    <IBox size={[2.6, 2.4, 2.6]} color="#4caf50" position={[0, 3.4, 0]} r={0.6} ink={0.06} />
  </group>
);
const Bus: React.FC<{ x: number; z?: number; dir?: number }> = ({ x, z = 1.8, dir = -1 }) => (
  <group position={[x, 0, z]} rotation={[0, dir > 0 ? Math.PI : 0, 0]}>
    <IBox size={[11, 4.2, 3.2]} color="#f2b632" position={[0, 2.6, 0]} r={0.3} ink={0.08} />
    <IBox size={[11.1, 1.2, 3.3]} color="#9fd8ff" emissive="#1b3a55" position={[0, 3.4, 0]} r={0.1} ink={0.05} />
    <IBox size={[0.2, 1.6, 2.6]} color="#9fd8ff" emissive="#1b3a55" position={[-5.55, 3.0, 0]} r={0.05} ink={0.04} />
    <IBox size={[0.3, 0.5, 0.7]} color="#fff6c0" emissive="#ffe070" position={[-5.6, 1.3, 1.1]} r={0.05} ink={0.03} />
    <IBox size={[0.3, 0.5, 0.7]} color="#fff6c0" emissive="#ffe070" position={[-5.6, 1.3, -1.1]} r={0.05} ink={0.03} />
    {[-3.6, 3.6].map((dx) => [1.6, -1.6].map((dz) => <IBox key={dx + "" + dz} size={[1.3, 1.3, 0.5]} color="#222" position={[dx, 0.65, dz]} r={0.3} ink={0.03} />))}
  </group>
);
const Interior: React.FC<{ wall: string; floor: string; mood?: "warm" | "dark" | "day"; children?: React.ReactNode; window?: boolean; night?: boolean }> = ({ wall, floor, mood = "warm", children, window = true, night }) => {
  const fl = useMemo(() => stoneTex(floor, "#00000033", 2, 8, [6, 6]), [floor]);
  return (
    <group>
      <Sky c={mood === "dark" ? "#101626" : "#3a2a20"} fog={[30, 60]} />
      <Lights mood={mood === "day" ? "day" : mood} />
      <mesh position={[0, 6, -4]}>
        <planeGeometry args={[30, 14]} />
        <meshToonMaterial color={wall} gradientMap={gradient()} />
      </mesh>
      <mesh position={[-7, 6, 4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 14]} />
        <meshToonMaterial color={wall} gradientMap={gradient()} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshToonMaterial map={fl} gradientMap={gradient()} />
      </mesh>
      {window && (
        <group position={[3.5, 5, -3.9]}>
          <IBox size={[3.4, 2.8, 0.2]} color="#f4efe6" ink={0.05} />
          <IBox size={[3.0, 2.4, 0.1]} color={night ? "#1c2a5c" : "#9fd8ff"} emissive={night ? "#0a1230" : "#4a90c0"} position={[0, 0, 0.08]} ink={0} />
        </group>
      )}
      <pointLight position={[0, 8, 5]} color={mood === "dark" ? "#7f95ff" : "#ffdcae"} intensity={mood === "dark" ? 12 : 40} distance={22} decay={1.4} />
      {children}
    </group>
  );
};
const Kitchen: React.FC<{ morning?: boolean }> = ({ morning }) => (
  <Interior wall="#f2c94c" floor="#d97b5a" mood={morning ? "day" : "warm"}>
    <IBox size={[2.4, 1.9, 1.4]} color="#e8e8ea" position={[-1.5, 0.95, -3.2]} ink={0.05} />
    <IBox size={[2.4, 0.08, 1.4]} color="#2a2a30" position={[-1.5, 1.94, -3.2]} ink={0.02} />
    <IBox size={[0.8, 0.5, 0.8]} color="#c0392b" position={[-1.9, 2.25, -3.1]} r={0.2} ink={0.03} />
    <IBox size={[4, 1.9, 1.4]} color="#3fa3a0" position={[2.6, 0.95, -3.2]} ink={0.05} />
    <IBox size={[2.8, 0.2, 1.6]} color="#a8703c" position={[1.2, 1.7, 1.2]} ink={0.05} />
    {[[0, 0.6], [2.4, 0.6], [0, 1.8], [2.4, 1.8]].map(([x, z]) => (
      <IBox key={x + "" + z} size={[0.2, 1.7, 0.2]} color="#7a4f28" position={[x, 0.85, z]} ink={0.03} />
    ))}
  </Interior>
);
const Smoke: React.FC<{ p: [number, number, number]; t: number }> = ({ p, t }) => (
  <group position={p}>
    {[0, 1, 2, 3].map((i) => {
      const k = (t * 0.6 + i / 4) % 1;
      return <IBox key={i} size={[0.5 + k, 0.5 + k, 0.5 + k]} color="#4a4a50" position={[Math.sin(i * 2 + t) * 0.3, k * 2.4, 0]} r={0.25} ink={0} />;
    })}
  </group>
);
const Town: React.FC<{ mood: "day" | "night"; t: number; walkers?: number; busX?: number; stop?: boolean; rewind?: boolean }> = ({ mood, t, walkers = 0, busX, stop }) => {
  const road = useMemo(() => stoneTex("#4a4e5c", "#3c404c", 1, 1, [1, 1]), []);
  const side = useMemo(() => stoneTex("#c9c2b4", "#9e9788", 6, 6, [20, 2]), []);
  const houses = useMemo(() => {
    const out: { p: [number, number, number]; w: number; h: number; c: string; rotY: number }[] = [];
    let i = 0;
    for (let x = -40; x <= 40; x += 7.4) {
      out.push({ p: [x, 0, -9], w: 6.6, h: 6 + ((i * 7) % 4), c: HOUSE_COLS[i % HOUSE_COLS.length], rotY: 0 });
      out.push({ p: [x + 3.5, 0, 21], w: 6.6, h: 6 + ((i * 5) % 4), c: HOUSE_COLS[(i + 3) % HOUSE_COLS.length], rotY: Math.PI });
      i++;
    }
    return out;
  }, []);
  return (
    <group>
      <Sky c={mood === "day" ? "#8fd0ff" : "#1c2a5c"} fog={[45, 140]} />
      <Lights mood={mood} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.5]}>
        <planeGeometry args={[200, 8]} />
        <meshToonMaterial map={road} gradientMap={gradient()} />
      </mesh>
      {[-3.8, 9.6].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, z]}>
          <planeGeometry args={[200, z > 0 ? 18 : 5]} />
          <meshToonMaterial map={side} gradientMap={gradient()} />
        </mesh>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-2.5 + i * 1.0, 0.03, 2.5]}>
          <planeGeometry args={[0.6, 6]} />
          <meshBasicMaterial color="#f4f4f4" />
        </mesh>
      ))}
      {houses.map((h, i) => (
        <House key={i} {...h} lit={mood === "night"} />
      ))}
      {[-30, -18, -6, 6, 18, 30].map((x) => (
        <Tree key={x} p={[x, 0, -4.6]} />
      ))}
      {mood === "night" && (
        <mesh position={[-30, 40, -80]}>
          <sphereGeometry args={[5, 24, 24]} />
          <meshBasicMaterial color="#fff6d8" toneMapped={false} />
        </mesh>
      )}
      {stop && (
        <group position={[6, 0, -4.2]}>
          <IBox size={[0.25, 3.4, 0.25]} color="#3a3a44" position={[-2, 1.7, 0]} ink={0.03} />
          <IBox size={[0.25, 3.4, 0.25]} color="#3a3a44" position={[2, 1.7, 0]} ink={0.03} />
          <IBox size={[4.8, 0.25, 1.8]} color="#2f6db3" position={[0, 3.45, 0]} ink={0.04} />
          <IBox size={[3.2, 0.25, 0.8]} color="#7a5230" position={[0, 0.9, -0.2]} ink={0.03} />
          <IBox size={[1.3, 0.7, 0.1]} color="#ffffff" position={[0, 2.9, 0.9]} ink={0.02} />
        </group>
      )}
      {Array.from({ length: walkers }).map((_, i) => {
        const dir = i % 2 ? 1 : -1;
        const x = ((i * 9.7 + t * 1.6 * dir) % 50) - 25;
        return <Char key={i} look={NPCS[i % NPCS.length]} pos={[x, 0, i % 2 ? -3.4 : 8.4]} rotY={dir > 0 ? Math.PI / 2 : -Math.PI / 2} walk={t * 8 + i} />;
      })}
      {busX !== undefined && <Bus x={busX} />}
    </group>
  );
};
const Bedroom: React.FC<{ dark?: boolean; tico?: number; t: number; screenGlow?: number }> = ({ dark, tico = 0, t, screenGlow = 0 }) => (
  <Interior wall="#5a7ad0" floor="#8a6040" mood={dark ? "dark" : "warm"} night>
    <IBox size={[3.2, 0.9, 5]} color="#e8e0f0" position={[-3.5, 0.45, 0]} ink={0.05} />
    <IBox size={[3.2, 0.5, 4.4]} color="#e0457b" position={[-3.5, 1.1, 0.3]} ink={0.04} />
    <IBox size={[3.4, 2.2, 0.4]} color="#7a4f28" position={[-3.5, 1.1, -2.6]} ink={0.05} />
    <IBox size={[3, 0.2, 1.6]} color="#a8703c" position={[2.6, 1.9, -2.8]} ink={0.05} />
    <IBox size={[0.2, 1.9, 0.2]} color="#7a4f28" position={[1.3, 0.95, -2.2]} ink={0.03} />
    <IBox size={[0.2, 1.9, 0.2]} color="#7a4f28" position={[3.9, 0.95, -2.2]} ink={0.03} />
    <Robot pos={[2.8, 2.0, -2.9]} on={tico} t={t} />
    {screenGlow > 0 && <pointLight position={[-2.6, 3.2, 1.6]} color="#9fd8ff" intensity={18 * screenGlow} distance={5} />}
  </Interior>
);

// ================= poderes: cores, auras, ondas =================
const C = { agua: "#3aa8ff", vrum: "#ff8a1f", mais: "#3fd16b", pula: "#ff5fb0", sim: "#ffd21f", nao: "#9a9aa6" };
const NESTOR: Look = { skin: "#e8c0a0", shirt: "#6a6a72", pants: "#3a3a44", hair: "#d8d8d8", kind: "npc", style: "bald", mustache: true };
const BEBE: Look = { skin: "#b9774f", shirt: "#f2b632", pants: "#f2b632", hair: "#2b1a12", kind: "npc", style: "short" };

const Aura: React.FC<{ p: [number, number, number]; c: string; on?: number; t: number; s?: number }> = ({ p, c, on = 1, t, s = 1 }) => {
  if (on < 0.03) return null;
  return (
    <group position={p} scale={s}>
      <pointLight position={[0, 2.2, 1.2]} color={c} intensity={10 * on} distance={6} />
      <mesh position={[0, 1.9, 0]} scale={[1, 1.35, 1]}>
        <sphereGeometry args={[1.75, 24, 18]} />
        <meshBasicMaterial color={c} transparent opacity={0.07 * on} depthWrite={false} toneMapped={false} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => {
        const k = (t * 0.7 + i / 12) % 1;
        const a = i * 2.1 + t * 1.3;
        return (
          <mesh key={i} position={[Math.sin(a) * 1.25, 0.2 + k * 3.8, Math.cos(a) * 1.25]} rotation={[a, a, 0]}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
            <meshBasicMaterial color={c} transparent opacity={on * (1 - k * 0.6)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
const Wave: React.FC<{ p?: [number, number, number]; c: string; r: number; o?: number }> = ({ p = [0, 0, 0], c, r, o = 1 }) => (
  <group position={p}>
    <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[Math.max(0.01, r - 1.4), r, 64]} />
      <meshBasicMaterial color={c} transparent opacity={0.85 * o} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
    </mesh>
    <mesh>
      <sphereGeometry args={[r, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshBasicMaterial color={c} transparent opacity={0.22 * o} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
    </mesh>
    <pointLight position={[0, 4, 0]} color={c} intensity={30 * o} distance={r + 10} />
  </group>
);
const bubbleTex = (word: string, col: string) =>
  canvasTex("bub" + word + col, 512, 300, (g) => {
    g.fillStyle = "#ffffff";
    g.strokeStyle = "#111";
    g.lineWidth = 14;
    g.beginPath();
    g.roundRect(20, 20, 472, 190, 60);
    g.moveTo(200, 205);
    g.lineTo(230, 285);
    g.lineTo(290, 205);
    g.fill();
    g.stroke();
    g.fillStyle = "#fff";
    g.fillRect(205, 196, 80, 18);
    g.font = "900 120px Montserrat, Poppins";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 12;
    g.strokeStyle = "#111";
    g.strokeText(word, 256, 122);
    g.fillStyle = col;
    g.fillText(word, 256, 122);
  });
const Bubble: React.FC<{ p: [number, number, number]; word: string; c: string; s?: number; pop?: number }> = ({ p, word, c, s = 1, pop = 1 }) => (
  <mesh position={p} scale={s * (0.6 + 0.4 * Math.min(1, pop))}>
    <planeGeometry args={[2.6, 1.52]} />
    <meshBasicMaterial map={bubbleTex(word, c)} transparent toneMapped={false} depthTest={false} />
  </mesh>
);
const labelTex = (txt: string, bg: string, fg = "#fff", w = 512, h = 192, size = 110) =>
  canvasTex("lab" + txt + bg + fg + w, w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#111";
    g.lineWidth = 12;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.font = `900 ${size}px Montserrat, Poppins`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = fg;
    g.fillText(txt, w / 2, h / 2 + 6);
  });
const Label: React.FC<{ p: [number, number, number]; txt: string; bg: string; fg?: string; s?: [number, number]; rotY?: number; size?: number }> = ({ p, txt, bg, fg, s = [2.4, 0.9], rotY = 0, size }) => (
  <mesh position={p} rotation={[0, rotY, 0]}>
    <planeGeometry args={s} />
    <meshBasicMaterial map={labelTex(txt, bg, fg, 512, Math.round((512 * s[1]) / s[0]), size)} toneMapped={false} />
  </mesh>
);
const Cloud: React.FC<{ p: [number, number, number]; t: number; on?: number }> = ({ p, t, on = 1 }) => (
  <group position={p}>
    <IBox size={[2.4, 0.9, 1.4]} color="#e8eef8" r={0.4} ink={0.04} />
    <IBox size={[1.4, 0.9, 1.2]} color="#f4f7fc" position={[-0.6, 0.45, 0]} r={0.4} ink={0.04} />
    <IBox size={[1.2, 0.8, 1.1]} color="#f4f7fc" position={[0.7, 0.4, 0.1]} r={0.4} ink={0.04} />
    {on > 0.5 &&
      Array.from({ length: 14 }).map((_, i) => {
        const k = (t * 1.6 + i * 0.37) % 1;
        return (
          <mesh key={i} position={[-1 + (i % 7) * 0.33, -0.5 - k * 2.6, (i % 2) * 0.4 - 0.2]}>
            <boxGeometry args={[0.06, 0.28, 0.06]} />
            <meshBasicMaterial color={C.agua} toneMapped={false} />
          </mesh>
        );
      })}
  </group>
);
const Plants: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    {[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => (
      <group key={x} position={[x, 0, (i % 2) * 0.6]}>
        <IBox size={[0.8, 0.8, 0.8]} color="#c0623a" position={[0, 0.4, 0]} r={0.08} ink={0.04} />
        <IBox size={[0.9, 0.9 + (i % 3) * 0.3, 0.9]} color={["#4caf50", "#6bc85a", "#3a9a48"][i % 3]} position={[0, 1.2, 0]} r={0.35} ink={0.04} />
        {i % 2 === 0 && <IBox size={[0.3, 0.3, 0.3]} color={["#ff5f8a", "#ffd21f", "#ff8a1f"][i % 3]} position={[0.2, 1.8, 0.3]} r={0.12} ink={0.02} />}
      </group>
    ))}
  </group>
);
const Hammock: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[0.25, 3, 0.25]} color="#7a5230" position={[-2.2, 1.5, 0]} ink={0.03} />
    <IBox size={[0.25, 3, 0.25]} color="#7a5230" position={[2.2, 1.5, 0]} ink={0.03} />
    <IBox size={[4, 0.3, 1.4]} color="#ff7a5a" position={[0, 1.1, 0]} r={0.15} ink={0.04} />
    <IBox size={[4, 0.12, 1.42]} color="#ffd21f" position={[0, 1.22, 0]} r={0.05} ink={0.02} />
  </group>
);
const Fries: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.8, 0.7, 0.12, 24]} />
      <meshToonMaterial color="#ffffff" gradientMap={gradient()} />
    </mesh>
    <IBox size={[0.7, 0.6, 0.5]} color="#e0242a" position={[0, 0.4, 0]} r={0.05} ink={0.03} />
    {Array.from({ length: 7 }).map((_, i) => (
      <IBox key={i} size={[0.1, 0.6, 0.1]} color="#ffd24a" position={[-0.27 + i * 0.09, 0.75, (i % 2) * 0.1]} rotation={[0, 0, (i - 3) * 0.08]} r={0.02} ink={0.015} />
    ))}
  </group>
);
const Kite: React.FC<{ p: [number, number, number]; t: number }> = ({ p, t }) => (
  <group position={p} rotation={[0, 0, Math.sin(t * 3) * 0.15]}>
    <mesh rotation={[0, 0, Math.PI / 4]}>
      <planeGeometry args={[1.1, 1.1]} />
      <meshBasicMaterial color="#ff3b6b" side={THREE.DoubleSide} />
    </mesh>
    <IBox size={[0.06, 1.6, 0.06]} color="#222" position={[0, -1.4, 0]} ink={0} />
  </group>
);
const Lamp: React.FC<{ p: [number, number, number]; on: number }> = ({ p, on }) => (
  <group position={p}>
    <IBox size={[0.06, 1.6, 0.06]} color="#333" position={[0, 0.8, 0]} ink={0} />
    <mesh>
      <sphereGeometry args={[0.38, 20, 16]} />
      <meshBasicMaterial color={on > 0.5 ? "#fff2a0" : "#cfcfc0"} toneMapped={false} />
    </mesh>
    {on > 0.5 && (
      <>
        <pointLight color="#ffd21f" intensity={35} distance={12} />
        <mesh>
          <sphereGeometry args={[1.0, 20, 16]} />
          <meshBasicMaterial color="#ffd21f" transparent opacity={0.28} toneMapped={false} depthWrite={false} />
        </mesh>
      </>
    )}
  </group>
);
// Festa dos Poderes na praça (cidade à noite): escola, palco, bandeirinhas, balões, banco, multidão
const SCHOOL_X = -6.7;
const CROWD: { x: number; z: number; c: string; i: number }[] = [
  { x: -12, z: -2.8, c: C.mais, i: 0 }, { x: -9.5, z: 0.4, c: C.agua, i: 1 }, { x: -3.5, z: 1.2, c: C.vrum, i: 3 },
  { x: 2.6, z: 0.8, c: C.pula, i: 4 }, { x: 11.5, z: 1.4, c: C.mais, i: 5 }, { x: 14, z: -2.6, c: C.agua, i: 2 },
];
const Festa: React.FC<{ t: number; on: number; stageTilt?: number; crowd?: boolean; lights?: number; sparks?: boolean; balloon?: boolean; hide?: number[] }> = ({ t, on, stageTilt = 0, crowd = true, lights = 1, sparks, balloon = true, hide = [] }) => (
  <group>
    {/* escola */}
    <group position={[SCHOOL_X, 0, -8.6]}>
      <IBox size={[7.4, 11, 6]} color="#e8d27a" position={[0, 5.5, 0]} r={0.1} ink={0.07} />
      <IBox size={[7.8, 0.5, 6.4]} color="#b8463a" position={[0, 11.1, 0]} r={0.05} ink={0.05} />
      {[3.2, 6.4, 9.2].map((y) => [-2.2, 0, 2.2].map((x) => <IBox key={x + "" + y} size={[1.2, 1.4, 0.12]} color={lights > 0.5 ? "#ffd36b" : "#5a6a8a"} emissive={lights > 0.5 ? "#a8701b" : "#101828"} position={[x, y, 3.02]} r={0.03} ink={0.04} />))}
      <Label p={[0, 1.6, 3.06]} txt="ESCOLA" bg="#2f6db3" s={[3.2, 0.9]} />
    </group>
    {/* palco */}
    <group position={[8.5, 0, -3.6]} rotation={[0, 0, stageTilt]}>
      <IBox size={[6.4, 1.2, 3]} color="#7a3fa8" position={[0, 0.6, 0]} r={0.08} ink={0.05} />
      <IBox size={[0.3, 4.6, 0.3]} color="#333" position={[-3, 2.9, -1.2]} ink={0.03} />
      <IBox size={[0.3, 4.6, 0.3]} color="#333" position={[3, 2.9, -1.2]} ink={0.03} />
      <IBox size={[6.6, 0.3, 0.3]} color="#333" position={[0, 5.2, -1.2]} ink={0.03} />
      <Label p={[0, 4.4, -1.0]} txt="FESTA DOS PODERES" bg="#ff5fb0" s={[5.6, 1.1]} size={62} />
      {[-2.2, -0.7, 0.7, 2.2].map((x, i) => (
        <mesh key={x} position={[x, 5.0, -0.9]}>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshBasicMaterial color={lights > 0.5 ? [C.agua, C.vrum, C.mais, C.pula][i] : "#444"} toneMapped={false} />
        </mesh>
      ))}
    </group>
    {/* bandeirinhas e lanternas */}
    {[-1.6, 7.6].map((z) =>
      Array.from({ length: 22 }).map((_, i) => {
        const x = -22 + i * 2.1;
        const cols = [C.agua, C.vrum, C.mais, C.pula, C.sim];
        return (
          <mesh key={z + "_" + i} position={[x, 7.2 - Math.abs(Math.sin((i % 6) * 0.52)) * 0.7, z]}>
            <sphereGeometry args={[0.3, 12, 10]} />
            <meshBasicMaterial color={lights > 0.5 ? cols[i % 5] : "#3a3a48"} toneMapped={false} />
          </mesh>
        );
      }),
    )}
    {lights > 0.5 && <pointLight position={[0, 9, 4]} color="#ffcf7a" intensity={40} distance={40} />}
    {/* banco da praça */}
    <IBox size={[3, 0.2, 1]} color="#a8703c" position={[0, 0.9, -2.6]} ink={0.04} />
    <IBox size={[0.2, 0.9, 0.9]} color="#333" position={[-1.3, 0.45, -2.6]} ink={0.03} />
    <IBox size={[0.2, 0.9, 0.9]} color="#333" position={[1.3, 0.45, -2.6]} ink={0.03} />
    {/* poste com faíscas */}
    <group position={[4.2, 0, -3.2]}>
      <IBox size={[0.3, 7, 0.3]} color="#3a3a44" position={[0, 3.5, 0]} ink={0.03} />
      <IBox size={[1.4, 0.3, 0.3]} color="#3a3a44" position={[0.6, 7, 0]} ink={0.03} />
      {sparks &&
        Array.from({ length: 10 }).map((_, i) => {
          const k = (t * 2.2 + i * 0.29) % 1;
          return (
            <mesh key={i} position={[1.2 + Math.sin(i * 3) * k * 1.2, 6.8 - k * k * 3, Math.cos(i * 3) * k]}>
              <boxGeometry args={[0.12, 0.12, 0.12]} />
              <meshBasicMaterial color={i % 2 ? "#fff07a" : "#ffb020"} toneMapped={false} />
            </mesh>
          );
        })}
    </group>
    {balloon && (
      <group position={[SCHOOL_X + 1.5, 13.2 + Math.sin(t * 2) * 0.2, -5]}>
        <mesh>
          <sphereGeometry args={[0.8, 20, 16]} />
          <meshToonMaterial color="#e0242a" gradientMap={gradient()} />
        </mesh>
        <IBox size={[0.04, 2, 0.04]} color="#eee" position={[0, -1.6, 0]} ink={0} />
      </group>
    )}
    {crowd &&
      CROWD.map((m, k) =>
        hide.includes(k) ? null : (
          <group key={k}>
            <Char look={NPCS[m.i]} pos={[m.x, 0, m.z]} rotY={m.x > 0 ? -0.4 : 0.4} expr={on > 0.5 ? "happy" : "shocked"} bob={on > 0.5 ? Math.abs(Math.sin(t * 6 + k)) * 0.25 : 0} armR={on > 0.5 ? -2.4 + Math.sin(t * 6 + k) * 0.3 : 0} />
            <Aura p={[m.x, 0, m.z]} c={m.c} on={on} t={t + k} />
          </group>
        ),
      )}
  </group>
);
const fest = (t: number, on: number, extra?: Partial<React.ComponentProps<typeof Festa>>) => (
  <>
    <Town mood="night" t={t} />
    <Festa t={t} on={on} {...extra} />
  </>
);


// ================= "cada HUSS! te dá um poder aleatório" =================
const HC = { celia: "#a86bff", osmar: "#3fd16b", caio: "#ff5fb0", bia: "#ff8ad8", teo: "#ffffff", ouro: "#ffd21f" };
// onda de choque do HUSS! (anel que sai do corpo), lt = tempo desde o grito
const Shock: React.FC<{ p: [number, number, number]; lt: number; c?: string; big?: number }> = ({ p, lt, c = "#ffffff", big = 1 }) => {
  if (lt < 0 || lt > 0.7) return null;
  const k = lt / 0.7;
  return (
    <group position={[p[0], p[1] + 1.8, p[2]]}>
      {[0, 0.18].map((d, i) => {
        const kk = Math.max(0, k - d);
        if (kk <= 0) return null;
        const r = (0.6 + kk * 4.2) * big;
        return (
          <mesh key={i} rotation={[0, 0, 0]}>
            <torusGeometry args={[r, 0.09 * big * (1 - kk) + 0.02, 8, 64]} />
            <meshBasicMaterial color={c} transparent opacity={(1 - kk) * 0.95} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
      <mesh>
        <sphereGeometry args={[(0.5 + k * 2.2) * big, 24, 16]} />
        <meshBasicMaterial color={c} transparent opacity={0.25 * (1 - k)} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};
// Bolinha, a gata da vizinha (cinza, coleira vermelha)
const Cat: React.FC<{ p: [number, number, number]; rotY?: number; fluff?: number; gold?: number; mouth?: number }> = ({ p, rotY = 0, fluff = 0, gold = 0, mouth = 0 }) => {
  const fy = 1 + fluff * 0.25;
  const eye = gold > 0.5 ? "#ffd21f" : "#1a1a22";
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <IBox size={[1.3, 0.75 * fy, 0.8]} color="#8a8a96" position={[0, 0.55, 0]} r={0.3} ink={0.04} />
      {fluff > 0.3 && [-0.45, -0.15, 0.15, 0.45].map((x) => <IBox key={x} size={[0.12, 0.3, 0.12]} color="#9a9aa6" position={[x, 0.98 * fy, 0]} r={0.04} ink={0.02} />)}
      {[-0.45, 0.45].map((x) => [-0.25, 0.25].map((z) => <IBox key={x + "" + z} size={[0.2, 0.4, 0.2]} color="#7a7a86" position={[x, 0.2, z]} r={0.08} ink={0.02} />))}
      <group position={[0.75, 0.95, 0]}>
        <IBox size={[0.72, 0.66, 0.72]} color="#9a9aa6" r={0.22} ink={0.04} />
        {[-0.22, 0.22].map((z) => (
          <mesh key={z} position={[0, 0.42, z]}>
            <coneGeometry args={[0.15, 0.32, 4]} />
            <meshToonMaterial color="#8a8a96" gradientMap={gradient()} />
          </mesh>
        ))}
        {[-0.15, 0.15].map((z) => <IBox key={z} size={[0.05, 0.14, 0.1]} color={eye} position={[0.37, 0.08, z]} ink={0} />)}
        <IBox size={[0.05, 0.08 + mouth * 0.12, 0.12]} color="#3a1a20" position={[0.37, -0.14, 0]} ink={0} />
        {gold > 0.5 && <pointLight position={[0.8, 0, 0]} color="#ffd21f" intensity={6} distance={3} />}
      </group>
      <IBox size={[0.1, 0.12, 0.84]} color="#e0242a" position={[0.42, 0.78, 0]} ink={0.01} />
      <IBox size={[0.16, 1.0 * fy, 0.16]} color="#8a8a96" position={[-0.72, 1.0, 0]} rotation={[0, 0, 0.35 + fluff * 0.3]} r={0.06} ink={0.02} />
    </group>
  );
};
const Fridge: React.FC<{ p: [number, number, number]; rotY?: number; mad?: boolean }> = ({ p, rotY = 0, mad }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <IBox size={[1.5, 3.2, 1.3]} color="#eef2f6" position={[0, 1.6, 0]} r={0.15} ink={0.05} />
    <IBox size={[1.52, 0.06, 1.32]} color="#9aa6b2" position={[0, 2.2, 0]} ink={0} />
    <IBox size={[0.1, 0.6, 0.1]} color="#9aa6b2" position={[0.55, 2.7, 0.7]} ink={0.01} />
    {/* rosto da geladeira */}
    {[-0.3, 0.3].map((x) => <IBox key={x} size={[0.18, mad ? 0.08 : 0.18, 0.04]} color="#1a1a22" position={[x, 1.6, 0.66]} ink={0} />)}
    {mad && [-0.3, 0.3].map((x) => <IBox key={"b" + x} size={[0.34, 0.06, 0.04]} color="#1a1a22" position={[x, 1.78, 0.66]} rotation={[0, 0, x > 0 ? 0.35 : -0.35]} ink={0} />)}
    <IBox size={[0.5, 0.07, 0.04]} color="#1a1a22" position={[0, 1.2, 0.66]} rotation={[0, 0, mad ? 0 : 0]} ink={0} />
  </group>
);
const Confetti: React.FC<{ p: [number, number, number]; lt: number; n?: number; spread?: number }> = ({ p, lt, n = 40, spread = 1 }) => {
  if (lt < 0 || lt > 2.2) return null;
  const cols = ["#ff5fb0", "#ffd21f", "#3aa8ff", "#3fd16b", "#ff8a1f", "#a86bff"];
  return (
    <group position={p}>
      {Array.from({ length: n }).map((_, i) => {
        const a = i * 2.399;
        const v = 1.2 + (i % 7) * 0.35;
        const x = Math.cos(a) * v * lt * spread + 0.8 * lt * spread;
        const y = Math.sin(a * 0.7) * v * 0.6 * lt + 1.6 * lt - 2.2 * lt * lt;
        const z = Math.sin(a) * v * lt * 0.6 * spread;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[a + lt * 6, a, lt * 5]}>
            <boxGeometry args={[0.14, 0.04, 0.1]} />
            <meshBasicMaterial color={cols[i % 6]} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
// Bia invisível: só o cabelo (tranças) flutuando
const HairOnly: React.FC<{ p: [number, number, number]; t: number; c?: string }> = ({ p, t, c = "#1a1010" }) => (
  <group position={[p[0], p[1] + Math.sin(t * 3) * 0.05, p[2]]}>
    <IBox size={[1.08, 0.3, 1.0]} color={c} position={[0, 3.62, 0]} r={0.08} ink={0.04} />
    {[-0.5, 0.5].map((x) => <IBox key={x} size={[0.22, 1.0, 0.22]} color={c} position={[x, 2.95, -0.2]} r={0.08} ink={0.03} />)}
    {[-0.5, 0.5].map((x) => <IBox key={"t" + x} size={[0.26, 0.14, 0.26]} color="#ff5fb0" position={[x, 2.45, -0.2]} r={0.05} ink={0.02} />)}
  </group>
);
// bolo de 3 andares; roll = ângulo de rolar (deitado como roda); up = 0 deitado / 1 em pé
const BigCake: React.FC<{ p: [number, number, number]; roll?: number; up?: number; wobble?: number }> = ({ p, roll = 0, up = 1, wobble = 0 }) => {
  const tiers = [
    { r: 2.2, h: 1.4, c: "#ff9ac0" },
    { r: 1.6, h: 1.2, c: "#fff2d8" },
    { r: 1.0, h: 1.0, c: "#a86bff" },
  ];
  let y = 0;
  return (
    <group position={p} rotation={[(1 - up) * (Math.PI / 2), 0, -roll * (1 - up)]}>
      <group position={[0, -(1 - up) * 0, 0]}>
        {tiers.map((tr, i) => {
          const yy = y + tr.h / 2;
          y += tr.h;
          return (
            <group key={i}>
              <mesh position={[0, yy, 0]}>
                <cylinderGeometry args={[tr.r, tr.r, tr.h, 32]} />
                <meshToonMaterial color={tr.c} gradientMap={gradient()} />
              </mesh>
              <mesh position={[0, yy + tr.h / 2 - 0.08, 0]}>
                <cylinderGeometry args={[tr.r + 0.06, tr.r + 0.06, 0.22, 32]} />
                <meshToonMaterial color="#ffffff" gradientMap={gradient()} />
              </mesh>
              {Array.from({ length: 8 }).map((_, k) => (
                <mesh key={k} position={[Math.sin(k * 0.785) * (tr.r + 0.05), yy, Math.cos(k * 0.785) * (tr.r + 0.05)]}>
                  <sphereGeometry args={[0.13, 8, 6]} />
                  <meshBasicMaterial color={["#ffd21f", "#3aa8ff", "#3fd16b", "#ff5fb0"][(k + i) % 4]} toneMapped={false} />
                </mesh>
              ))}
            </group>
          );
        })}
        <mesh position={[0, y + 0.3, 0]} rotation={[0, 0, Math.sin(wobble * 18) * 0.35 * Math.exp(-wobble * 3)]}>
          <sphereGeometry args={[0.32, 14, 10]} />
          <meshToonMaterial color="#e0242a" gradientMap={gradient()} />
        </mesh>
      </group>
    </group>
  );
};
// ladeira com o bolo no alto e o parquinho embaixo
const SLOPE_A = Math.atan(10 / 30);
const slopeY = (x: number) => (x < -4 ? (-4 - x) / 3 : 0);
const SLIDE_X = 11;
const Playground: React.FC<{ kids?: Expr }> = ({ kids = "happy" }) => (
  <group position={[SLIDE_X, 0, 1.5]}>
    <IBox size={[0.2, 3.2, 0.2]} color="#e0242a" position={[0.9, 1.6, -0.8]} ink={0.03} />
    <IBox size={[0.2, 3.2, 0.2]} color="#e0242a" position={[0.9, 1.6, 0.8]} ink={0.03} />
    {[0.6, 1.2, 1.8, 2.4].map((y) => <IBox key={y} size={[0.12, 0.12, 1.6]} color="#ffd21f" position={[1.0, y, 0]} ink={0.02} />)}
    <IBox size={[1.2, 0.2, 1.8]} color="#3aa8ff" position={[0.3, 3.2, 0]} ink={0.03} />
    <group position={[-1.6, 1.7, 0]} rotation={[0, 0, -0.72]}>
      <IBox size={[4.4, 0.15, 1.3]} color="#ff8a1f" r={0.05} ink={0.03} />
    </group>
    <Char look={NPCS[5]} pos={[0.3, 3.3, 0]} rotY={-1.2} expr={kids} scale={0.6} />
    <Char look={NPCS[1]} pos={[-3.6, 0, 1.6]} rotY={-1.4} expr={kids} scale={0.6} />
    <Char look={NPCS[3]} pos={[2.6, 0, 1.2]} rotY={-1.6} expr={kids} scale={0.6} />
  </group>
);
const Ladeira: React.FC<{ t: number; table?: number; crowd?: Expr; kids?: Expr; flags?: boolean }> = ({ t, table = 0, crowd = "happy", kids = "happy", flags = true }) => {
  const road = useMemo(() => stoneTex("#4a4e5c", "#3c404c", 1, 1, [1, 1]), []);
  return (
    <group>
      <Sky c="#8fd0ff" fog={[55, 160]} />
      <Lights mood="day" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0, 0]}>
        <planeGeometry args={[60, 80]} />
        <meshToonMaterial color="#6cc46a" gradientMap={gradient()} />
      </mesh>
      {/* rampa */}
      <group position={[-19, 5, 2.5]} rotation={[0, 0, -SLOPE_A]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[31.6, 8]} />
          <meshToonMaterial map={road} gradientMap={gradient()} />
        </mesh>
        <IBox size={[31.6, 12, 30]} color="#5cb85c" position={[0, -6.1, -0.5]} ink={0.02} r={0.05} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.02, 2.5]}>
        <planeGeometry args={[14, 8]} />
        <meshToonMaterial map={road} gradientMap={gradient()} />
      </mesh>
      {/* platô no alto */}
      <IBox size={[16, 10, 30]} color="#5cb85c" position={[-42, 5, 2]} ink={0.02} />
      {/* casas ao lado da ladeira, em degraus */}
      {[-30, -22.6, -15.2, -7.8, 2, 9.4, 16.8].map((x, i) => (
        <House key={x} p={[x, slopeY(x), -9]} w={6.6} h={6 + ((i * 7) % 4)} c={HOUSE_COLS[i % HOUSE_COLS.length]} />
      ))}
      {[-26, -12, 4].map((x) => <Tree key={x} p={[x, slopeY(x), -4.6]} />)}
      {/* festa no alto */}
      {flags && (
        <>
          {Array.from({ length: 16 }).map((_, i) => {
            const x = -40 + i * 1.5;
            return (
              <mesh key={i} position={[x, slopeY(x) + 7.2 - Math.abs(Math.sin((i % 5) * 0.62)) * 0.5, 7.4]}>
                <sphereGeometry args={[0.26, 10, 8]} />
                <meshBasicMaterial color={["#ff5fb0", "#ffd21f", "#3aa8ff", "#3fd16b"][i % 4]} toneMapped={false} />
              </mesh>
            );
          })}
          <group position={[-34, 10, -2.2]}>
            <IBox size={[0.25, 6, 0.25]} color="#3a3a44" position={[-3.4, 3, 0]} ink={0.03} />
            <IBox size={[0.25, 6, 0.25]} color="#3a3a44" position={[3.4, 3, 0]} ink={0.03} />
            <Label p={[0, 5.4, 0.15]} txt="PARABÉNS, CIDADE!" bg="#ff5fb0" s={[7, 1.2]} size={60} />
          </group>
        </>
      )}
      {/* mesa do bolo */}
      <group position={[-31, 10, 2.5]}>
        <IBox size={[5, 0.3, 3]} color="#a8703c" position={[0, 1.6 - table * 1.2, 0]} rotation={[0, 0, table * 0.4]} ink={0.04} />
        {[-2.2, 2.2].map((x, i) => <IBox key={x} size={[0.25, 1.6, 0.25]} color="#7a4f28" position={[x, 0.8, 1.2]} rotation={[0, 0, i === 1 ? table * 0.9 : 0]} ink={0.03} />)}
      </group>
      <Playground kids={kids} />
      {/* moradores no alto */}
      {[OSMAR, CELIA, CAIO, NPCS[0], NPCS[2]].map((lk, i) => (
        <Char key={i} look={lk} pos={[-37 + i * 1.7, 10, -1.4 + (i % 2) * 0.9]} rotY={0.2} expr={crowd} bob={crowd === "happy" ? Math.abs(Math.sin(t * 6 + i)) * 0.2 : 0} />
      ))}
    </group>
  );
};
const cakeX = (lt: number) => lerp(-31, 5.3, Math.min(1, lt));
const cakeAt = (x: number): [number, number, number] => [x, slopeY(x) + 2.2, 2.5];
// banheiro
const Bathroom: React.FC<{ t: number; shake?: number; n?: string }> = ({ t, shake = 0, n }) => (
  <Interior wall="#9fd8e8" floor="#e8eef2" mood="day" window={false}>
    {Array.from({ length: 8 }).map((_, i) => <IBox key={i} size={[0.04, 14, 0.04]} color="#7ab8c8" position={[-12 + i * 3.4, 6, -3.95]} ink={0} />)}
    <IBox size={[4.4, 1.2, 2.4]} color="#ffffff" position={[0.4, 0.6, -2.6]} r={0.3} ink={0.05} />
    <IBox size={[4.8, 0.12, 0.12]} color="#9aa6b2" position={[0.4, 3.95, -1.3]} ink={0.02} />
    <IBox size={[4.6, 3.0, 0.08]} color="#ff8ad8" position={[0.4 + Math.sin(t * 40) * shake * 0.15, 2.4, -1.3]} rotation={[0, 0, Math.sin(t * 33) * shake * 0.05]} r={0.02} ink={0.03} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const k = (t * 0.4 + i / 6) % 1;
      return <IBox key={i} size={[0.6 + k, 0.6 + k, 0.6 + k]} color="#ffffff" position={[-1 + i * 0.6, 5 + k * 2.4, -1.8]} r={0.3} ink={0} />;
    })}
    {n && <Label p={[-3.6, 4.4, -3.9]} txt={n} bg="#ffffff" fg="#111" s={[2.6, 1.0]} size={110} />}
  </Interior>
);
// quarto com o contador riscado na parede
const Quarto: React.FC<{ t: number; n?: string; dark?: boolean; orbs?: number }> = ({ t, n, dark, orbs = 0 }) => (
  <>
    <Bedroom t={t} dark={dark} />
    {n && <Label p={[-1.0, 4.6, -3.9]} txt={n} bg="#ffffff" fg="#c0392b" s={[2.6, 1.0]} size={110} />}
    {orbs > 0 &&
      Array.from({ length: 90 }).map((_, i) => {
        const x = -6 + (i % 15) * 0.85 + Math.sin(i * 7.1) * 0.2;
        const y = 1 + Math.floor(i / 15) * 1.25 + Math.sin(t * 2 + i) * 0.12;
        return (
          <mesh key={i} position={[x, y, -3.7 + orbs * (0.3 + (i % 5) * 0.4)]}>
            <sphereGeometry args={[0.2, 10, 8]} />
            <meshBasicMaterial color="#ffd21f" transparent opacity={Math.min(1, orbs * 1.5)} toneMapped={false} />
          </mesh>
        );
      })}
    {orbs > 0 && <pointLight position={[0, 4, 0]} color="#ffd21f" intensity={30 * orbs} distance={16} />}
  </>
);
// rua com moradores nas janelas (fila de trás: frente em z = -6)
const HX = (k: number) => -40 + k * 7.4;
const WIN = [
  { k: 4, dx: -1.65, lk: OSMAR, c: HC.osmar }, { k: 5, dx: 1.65, lk: CELIA, c: HC.celia }, { k: 6, dx: -1.65, lk: CAIO, c: HC.caio },
  { k: 3, dx: 1.65, lk: NPCS[0], c: "#3aa8ff" }, { k: 7, dx: 1.65, lk: NPCS[4], c: "#ff8a1f" }, { k: 5, dx: -1.65, lk: MAE, c: "#ffd21f" },
];
const Janelas: React.FC<{ t: number; huss?: number[] }> = ({ t, huss = [] }) => (
  <>
    {WIN.map((w, i) => {
      const p: [number, number, number] = [HX(w.k) + w.dx, 1.75, -5.55];
      return (
        <group key={i}>
          <IBox size={[2.2, 0.25, 1.0]} color="#f4efe6" position={[p[0], 1.65, -5.4]} ink={0.04} />
          <IBox size={[2.2, 0.7, 0.1]} color="#f4efe6" position={[p[0], 2.0, -4.9]} ink={0.03} />
          <Char look={w.lk} pos={p} expr={huss.length ? "determined" : "happy"} armR={-2.4} armL={-2.4} bob={Math.abs(Math.sin(t * 5 + i)) * 0.08} />
          {huss.map((h, j) => <Shock key={j} p={[p[0], p[1] + 0.6, p[2] + 0.4]} lt={t - h - i * 0.03} c={w.c} big={0.5} />)}
        </group>
      );
    })}
  </>
);
const Escola: React.FC<{ t: number }> = ({ t }) => (
  <Interior wall="#f4e6c0" floor="#b98a5a" mood="day">
    <IBox size={[7, 3, 0.2]} color="#2f5a3a" position={[-1, 5, -3.85]} ink={0.05} />
    <Label p={[-1, 5.2, -3.7]} txt="PROVA" bg="#2f5a3a" fg="#ffffff" s={[3, 1.0]} size={110} />
    {[-3, 0, 3].map((x) => <IBox key={x} size={[2, 0.15, 1.3]} color="#c8a070" position={[x, 1.9, 1]} ink={0.04} />)}
  </Interior>
);

// ================= shots =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; flash?: number; glow?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const P = (p: Partial<React.ComponentProps<typeof Char>> & { look: Look; pos: [number, number, number] }) => <Char {...p} />;
const V3 = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
const hussTimes = (line: number) => (timing.words as { w: string; s: number; line: number }[]).filter((w) => w.line === line).map((w) => w.s);

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  const T0 = V3(0, 0, 0);
  const town = (extra?: Partial<React.ComponentProps<typeof Town>>) => <Town mood="day" t={t} {...extra} />;
  const lastHuss = (line: number) => {
    const hs = hussTimes(line).filter((h) => h <= t);
    return hs.length ? t - hs[hs.length - 1] : -1;
  };
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (at: number, f: (lt: number) => R) => list.push([at, f]);
  // ---------- 0: gancho — 4 moradores fazendo HUSS! com ondas coloridas
  const G4 = [
    { lk: CELIA, x: -4.5, z: -1.2, c: HC.celia, h: 0.15 }, { lk: OSMAR, x: -1.6, z: -2.2, c: HC.osmar, h: 0.45 },
    { lk: CAIO, x: 1.6, z: -2.0, c: HC.caio, h: 0.75 }, { lk: NPCS[0], x: 4.4, z: -1.0, c: "#3aa8ff", h: 1.05 },
  ];
  add(0, (lt) => ({ flash: G4.some((g) => lt - g.h > 0 && lt - g.h < 0.08) ? 0.18 : 0, cam: glide(lt, 1.8, [0, 3.6, 11.5], [0, 3.4, 9.8], [0, 2.6, -1], [0, 2.6, -1], 50, shake(t, 0.15, 0.03)), node: <>{town({ walkers: 2 })}{G4.map((g, i) => <group key={i}><P look={g.lk} pos={[g.x, 0, g.z]} rotY={-g.x * 0.08} expr={lt > g.h ? "happy" : "determined"} armR={-2.6} armL={-2.6} /><Shock p={[g.x, 0, g.z]} lt={lt - g.h} c={g.c} /><Aura p={[g.x, 0, g.z]} c={g.c} t={t} on={smooth(lt, g.h, g.h + 0.4)} /></group>)}</> }));
  add(W(0, 5), (lt) => ({ cam: glide(lt, 2, [-14, 9, 16], [-10, 8, 14], [-3, 6, -2], [-1, 6, -2], 50), node: <>{town({ walkers: 3 })}<P look={CELIA} pos={[-6 + lt * 2.4, 6 + Math.sin(t * 3) * 0.3, -1]} rotY={-Math.PI / 2} expr="happy" armR={-2.8} armL={-2.8} /><Aura p={[-6 + lt * 2.4, 6 + Math.sin(t * 3) * 0.3, -1]} c={HC.celia} t={t} /><P look={CAIO} pos={[2.2, 0, 1]} rotY={-0.4} expr="happy" /><Confetti p={[3.1, 3.0, 1.4]} lt={(lt % 1.2)} n={30} /><Label p={[-1, 7.6, -3]} txt="PODER ALEATÓRIO" bg="#a86bff" s={[5.2, 1.0]} size={70} /></> }));
  // ---------- 1-2: HUSS! do Téo... menos o meu
  add(L[1], (lt) => ({ flash: Math.max(0, 0.25 - (t - L[1]) * 2), cam: cu(lt, 1.2, T0, 0.1, 3.2, 3.1, 42, shake(t, L[1] + 0.05, 0.06)), node: <>{town({ walkers: 2 })}<P look={TEO} pos={T0} expr="determined" mouth={say(1)} armR={-2.6} armL={-2.6} /><Shock p={T0} lt={lastHuss(1)} /></> }));
  add(L[2], (lt) => ({ cam: glide(lt, 1.6, [1.6, 3.4, 6.4], [1.2, 3.3, 5.6], [0, 2.8, 0], [0, 2.9, 0], 42), node: <>{town()}<P look={TEO} pos={T0} expr="worried" mouth={say(2)} /><Label p={[-1.8, 4.6, -0.6]} txt="NADA" bg="#9a9aa6" s={[2, 0.8]} size={100} /><IBox size={[0.3, 0.3, 0.3]} color="#3aa8ff" position={[1.2, 2.2 + Math.abs(Math.sin(t * 6)) * 0.3, 0.6]} r={0.1} ink={0.02} /></> }));
  // ---------- 3: todo dia de manhã
  add(L[3], (lt) => ({ cam: glide(lt, 2.4, [-6, 4.6, 6], [-1, 4.6, 6], [-6, 3.6, -6], [-1, 3.6, -6], 46), node: <>{town()}<Janelas t={t} /></> }));
  // ---------- 4: Célia voa de ré
  const CEL = V3(-1.5, 0, -1);
  add(L[4], (lt) => ({ cam: cu(lt, 1.2, CEL, 0.2, 3.2, 3.1, 40), node: <>{town()}<P look={CELIA} pos={CEL} expr="determined" armR={-2.6} armL={-2.6} mouth={0.6} /><Shock p={CEL} lt={lt - 0.6} c={HC.celia} /></> }));
  add(W(4, 4), (lt) => { const x = -1 - lt * 3.2; return { cam: glide(lt, 2.2, [4, 6, 10], [3, 8, 9], [-2, 5, -1], [-5, 8, -1], 50), node: <>{town({ walkers: 2 })}<P look={CELIA} pos={[x, 2 + lt * 3.4, -1]} rotY={Math.PI / 2} expr="shocked" armR={-2.8} armL={-2.8} /><Aura p={[x, 2 + lt * 3.4, -1]} c={HC.celia} t={t} /><Label p={[x + 2.6, 5 + lt * 3.4, -1]} txt="SÓ DE RÉ" bg={HC.celia} s={[2.6, 0.8]} size={90} /></> }; });
  // ---------- 5: Osmar e a geladeira
  const OSM = V3(-2.2, 0, -1.2);
  const FRG = V3(0.6, 0, -1.6);
  add(L[5], (lt) => ({ cam: glide(lt, 2, [-0.6, 3.4, 6.4], [-0.6, 3.3, 5.6], [-0.8, 2.4, -1.4], [-0.8, 2.4, -1.4], 44), node: <><Kitchen /><P look={OSMAR} pos={OSM} rotY={0.7} expr="talk" mouth={Math.abs(Math.sin(t * 10)) * 0.5} armR={-1.4} /><Aura p={OSM} c={HC.osmar} t={t} /><Fridge p={FRG} rotY={-0.6} /></> }));
  add(W(5, 9), (lt) => ({ cam: cu(lt, 1.6, [FRG[0], -0.6, FRG[2]], -0.6, 2.6, 2.6, 42), node: <><Kitchen /><P look={OSMAR} pos={OSM} rotY={0.7} expr="worried" /><Fridge p={FRG} rotY={-0.6} mad /><Bubble p={[FRG[0] + 0.2, 3.9, FRG[2] + 0.8]} s={0.5} word="HUMPF" c="#3aa8ff" pop={smooth(lt, 0, 0.25)} /></> }));
  // ---------- 6: Caio espirra confete na prova
  add(L[6], (lt) => ({ cam: glide(lt, 2, [2.6, 3.4, 7.2], [2.2, 3.3, 6.4], [0, 2.4, 1], [0, 2.4, 1], 44), node: <><Escola t={t} /><P look={CAIO} pos={[0, 0, 0.2]} expr={lt < 0.9 ? "worried" : "shocked"} /><Aura p={[0, 0, 0.2]} c={HC.caio} t={t} s={0.8} /><Confetti p={[0.2, 3.0, 0.8]} lt={lt - 0.9} n={50} /><P look={NPCS[2]} pos={[2.6, 0, 2.6]} rotY={-2.4} expr={lt < 1.1 ? "neutral" : "shocked"} /></> }));
  add(W(6, 7), (lt) => ({ cam: cu(lt, 1.2, [2.6, 0, 2.6], -2.4 + Math.PI, 3.0, 3.1, 40), node: <><Escola t={t} /><P look={NPCS[2]} pos={[2.6, 0, 2.6]} rotY={-2.4} expr="angry" sweat /><Confetti p={[1.0, 3.6, 2.4]} lt={1.0 + lt * 0.3} n={60} spread={0.5} /><Label p={[1.6, 5.2, 1]} txt="NA PROVA!" bg={HC.caio} s={[2.6, 0.8]} size={90} /></> }));
  // ---------- 7: Bia invisível (só o cabelo)
  const BIP = V3(1.6, 0, 0.6);
  add(L[7], (lt) => ({ cam: glide(lt, 1.6, [2.4, 3.4, 7], [2.0, 3.3, 6.2], [0.8, 2.6, 0], [0.8, 2.6, 0], 42), node: <>{town()}<P look={TEO} pos={[-0.6, 0, 0.4]} rotY={0.5} expr="smile" /><P look={BIA} pos={BIP} rotY={-0.4} expr="happy" armR={-2.6} /></> }));
  add(W(7, 8), (lt) => ({ flash: Math.max(0, 0.25 - lt), cam: cu(lt, 1.6, BIP, -0.2, 3.0, 3.1, 40), node: <>{town()}<HairOnly p={BIP} t={t} /><Aura p={BIP} c={HC.bia} t={t} /><Label p={[BIP[0] + 1.8, 4.4, BIP[2]]} txt="SÓ O CABELO" bg={HC.bia} s={[2.8, 0.8]} size={80} /></> }));
  // ---------- 8-10: e eu? HUSS x3... nada
  add(L[8], (lt) => ({ cam: cu(lt, 1.0, T0, 0.0, 3.0, 3.1, 40), node: <>{town()}<P look={TEO} pos={T0} expr="smile" mouth={say(8)} armR={-1.4} /></> }));
  add(L[9], (lt) => ({ flash: lastHuss(9) >= 0 && lastHuss(9) < 0.06 ? 0.2 : 0, cam: cu(lt, 1.6, T0, -0.15, 3.3, 3.1, 44, shake(t, L[9] + Math.floor(lt / 0.8) * 0.8, 0.05)), node: <>{town()}<P look={TEO} pos={T0} expr="determined" mouth={say(9)} armR={-2.6} armL={-2.6} /><Shock p={T0} lt={lastHuss(9)} /></> }));
  add(L[10], (lt) => ({ cam: glide(lt, 1.6, [0.2, 3.0, 7], [0.2, 3.0, 6.4], [0, 2.4, 0], [0, 2.4, 0], 46), node: <>{town()}<P look={TEO} pos={T0} expr="worried" /><IBox size={[0.4, 0.3, 0.3]} color="#3a3a20" position={[1.6, 0.15 + Math.abs(Math.sin(t * 9)) * 0.4, 1]} r={0.1} ink={0.02} /><Label p={[0, 4.6, -0.4]} txt="NADA." bg="#9a9aa6" s={[2.2, 0.8]} size={100} /></> }));
  // ---------- 11-12: Caio zoando, rua riu
  const CAP = V3(2.0, 0, 0.6);
  add(L[11], (lt) => ({ cam: cu(lt, 1.4, CAP, -0.3, 3.0, 3.1, 40), node: <>{town()}<P look={CAIO} pos={CAP} rotY={-0.6} expr="smug" mouth={say(11)} armR={-1.6} /><Confetti p={[CAP[0] + 0.3, 3.0, CAP[2] + 0.5]} lt={lt % 1.1} n={14} spread={0.4} /></> }));
  add(L[12], (lt) => ({ cam: glide(lt, 1.6, [-4, 5, 4], [-2, 5, 4], [-4, 3.6, -6], [-2, 3.6, -6], 48), node: <>{town()}<Janelas t={t} /><P look={TEO} pos={[-2, 0, 0]} rotY={Math.PI} expr="worried" /></> }));
  // ---------- 13-14: mãe — nenhum HUSS se perde
  add(L[13], (lt) => ({ cam: glide(lt, 1.6, [3, 3.4, 9], [2.4, 3.3, 8], [0, 2.6, -1], [0, 2.6, -1], 44), node: <><Kitchen morning /><P look={MAE} pos={[-1.2, 0, -1]} rotY={0.5} expr="smile" armR={-1.4} /><P look={TEO} pos={[1.6, 0, 0.4]} rotY={-0.6} expr="worried" scale={0.92} /></> }));
  add(L[14], (lt) => ({ glow: "rgba(255,210,31,0.12)", cam: cu(lt, 1.8, [-1.2, 0, -1], 0.35, 3.0, 3.1, 36), node: <><Kitchen morning /><P look={MAE} pos={[-1.2, 0, -1]} rotY={0.5} expr="smile" mouth={say(14)} /></> }));
  // ---------- 15: Bolinha arrepiada, olhos dourados (pista)
  const GAT = V3(3.4, 1.6, -3.2);
  add(L[15], (lt) => ({ cam: glide(lt, 1.6, [-2, 3.4, 6], [-1.4, 3.3, 5.2], [1, 2, -1.6], [1.4, 2, -1.6], 44), node: <>{town()}<IBox size={[6, 1.6, 0.6]} color="#d8cfc0" position={[3.4, 0.8, -3.2]} ink={0.04} /><Cat p={GAT} rotY={-2.2} /><P look={TEO} pos={[-0.8, 0, 0]} rotY={0.6} expr="determined" armR={-2.4} /></> }));
  add(W(15, 10), (lt) => { const g = lt > 0.5 && lt < 0.6; return { cam: glide(lt, 1.6, [GAT[0] - 2.4, 3.0, 0.2], [GAT[0] - 2.0, 2.9, -0.4], [GAT[0], 2.2, GAT[2]], [GAT[0], 2.2, GAT[2]], 38), node: <>{town()}<IBox size={[6, 1.6, 0.6]} color="#d8cfc0" position={[3.4, 0.8, -3.2]} ink={0.04} /><Cat p={GAT} rotY={-2.2} fluff={smooth(lt, 0.2, 0.4)} gold={g ? 1 : 0} /></> }; });
  // ---------- 16-22: treino (antes da escola, depois, banho)
  add(L[16], (lt) => ({ cam: glide(lt, 1.6, [2, 3.4, 8], [1.6, 3.3, 7], [0, 2.4, 0], [0, 2.4, 0], 46), node: <>{town()}<P look={TEO} pos={T0} expr="determined" armR={-1.0} /><Label p={[-3, 5.4, -2]} txt="6:00" bg="#ffd21f" fg="#111" s={[2, 0.8]} size={100} /></> }));
  add(L[17], (lt) => ({ flash: lastHuss(17) >= 0 && lastHuss(17) < 0.06 ? 0.15 : 0, cam: cu(lt, 2, T0, 0.25, 3.3, 3.1, 44, shake(t, hussTimes(17).filter((h) => h <= t).pop() ?? -9, 0.05)), node: <>{town()}<P look={TEO} pos={T0} expr="determined" mouth={say(17)} armR={-2.6} armL={-2.6} /><Shock p={T0} lt={lastHuss(17)} /><Label p={[-2.2, 4.8, -1]} txt="1.204" bg="#ffffff" fg="#c0392b" s={[2.2, 0.8]} size={100} /></> }));
  add(L[18], (lt) => ({ cam: glide(lt, 1.6, [-3, 4, 7], [-2, 4, 6], [0, 2, -3], [0, 2, -3], 48), node: <><Town mood="night" t={t} /><P look={TEO} pos={T0} expr="worried" /><Label p={[0, 5, -3]} txt="DEPOIS DA ESCOLA" bg="#ff8a1f" s={[4.6, 0.9]} size={66} /></> }));
  add(L[19], (lt) => ({ flash: lastHuss(19) >= 0 && lastHuss(19) < 0.06 ? 0.15 : 0, tint: "rgba(255,120,40,0.12)", cam: cu(lt, 2, T0, -0.25, 3.3, 3.1, 44, shake(t, hussTimes(19).filter((h) => h <= t).pop() ?? -9, 0.05)), node: <><Town mood="night" t={t} /><P look={TEO} pos={T0} expr="determined" mouth={say(19)} armR={-2.6} armL={-2.6} /><Shock p={T0} lt={lastHuss(19)} c="#ffe0b0" /><Label p={[2.2, 4.8, -1]} txt="2.311" bg="#ffffff" fg="#c0392b" s={[2.2, 0.8]} size={100} /></> }));
  add(L[20], (lt) => ({ cam: glide(lt, 1.6, [0.4, 3.8, 8.4], [0.4, 3.6, 7.4], [0.4, 3, -2], [0.4, 3, -2], 46), node: <><Bathroom t={t} /><P look={TEO} pos={[0.4, 1.2, -2.6]} expr="determined" /><Label p={[0.4, 6.2, -1.2]} txt="ATÉ NO BANHO" bg="#3aa8ff" s={[3.6, 0.8]} size={76} /></> }));
  add(L[21], (lt) => ({ flash: lastHuss(21) >= 0 && lastHuss(21) < 0.06 ? 0.15 : 0, cam: glide(lt, 2, [0.4, 3.9, 7.6], [0.4, 3.8, 7.0], [0.4, 3.4, -2], [0.4, 3.4, -2], 46, shake(t, hussTimes(21).filter((h) => h <= t).pop() ?? -9, 0.05)), node: <><Bathroom t={t} shake={lastHuss(21) >= 0 && lastHuss(21) < 0.5 ? 1 : 0} n="2.999" /><P look={TEO} pos={[0.4, 1.2, -2.6]} expr="determined" mouth={say(21)} /><Shock p={[0.4, 1.0, -1.1]} lt={lastHuss(21)} c="#bfefff" /></> }));
  add(L[22], (lt) => ({ cam: cu(lt, 1.2, [0.4, 1.2, -2.6], 0, 2.9, 3.1, 40), node: <><Bathroom t={t} n="2.999" /><P look={TEO} pos={[0.4, 1.2, -2.6]} expr="worried" /></> }));
  // ---------- 23: re-gancho — os HUSS guardados
  add(L[23], (lt) => ({ tint: "rgba(10,10,40,0.25)", cam: glide(lt, 2.2, [0, 3.6, 7], [0, 3.4, 4.6], [-1, 3.4, -3.9], [-1, 3.6, -3.9], 46), node: <><Quarto t={t} dark n="2.999" /><P look={TEO} pos={[-3.5, 1.1, 0.4]} rotY={0.4} expr="neutral" /></> }));
  add(W(23, 6), (lt) => ({ glow: "rgba(255,210,31,0.25)", cam: glide(lt, 2.4, [0, 3.6, 4], [0, 3.6, 2.2], [0, 3.4, -3.9], [0, 3.6, -3.9], 50), node: <><Quarto t={t} dark orbs={smooth(lt, 0, 1.2)} /></> }));
  // ---------- 24-26: Dia do Bolo, mesa quebra, bolo rola
  add(L[24], (lt) => ({ cam: glide(lt, 2.2, [-20, 16, 22], [-24, 15, 20], [-30, 10, 2], [-31, 11, 2], 50), node: <><Ladeira t={t} /><BigCake p={[-31, 11.75, 2.5]} /></> }));
  add(W(24, 8), (lt) => ({ cam: glide(lt, 2.2, [-31, 13.8, 14], [-31, 13.6, 12.6], [-31, 12.6, 2.5], [-31, 12.8, 2.5], 44), node: <><Ladeira t={t} /><BigCake p={[-31, 11.75, 2.5]} /><Label p={[-27.4, 15.6, 2.5]} txt="3 ANDARES" bg="#ff5fb0" s={[3, 0.8]} size={80} /></> }));
  add(L[25], (lt) => { const tb = smooth(lt, 0.3, 0.6); return { flash: lt > 0.3 && lt < 0.4 ? 0.2 : 0, cam: glide(lt, 1.2, [-27, 12.4, 9], [-27.4, 12.2, 8.4], [-31, 11, 2.5], [-31, 11, 2.5], 46, shake(t, L[25] + 0.3, 0.08)), node: <><Ladeira t={t} table={tb} crowd="shocked" /><BigCake p={[-31 + tb * 0.6, 11.75 - tb * 1.2, 2.5]} up={1 - tb} /></> }; });
  const ROLL0 = L[26];
  const rollK = (tt: number) => Math.min(smooth(tt, ROLL0, L[35] + 0.4), tt < L[33] ? 0.9 : 1);
  const cakeNow = (tt: number) => { const x = cakeX(rollK(tt)); return { x, p: cakeAt(x) }; };
  add(L[26], (lt) => { const c = cakeNow(t); return { cam: glide(lt, 2, [c.p[0] + 10, c.p[1] + 6, 16], [c.p[0] + 8, c.p[1] + 5, 15], [c.p[0], c.p[1], 2.5], [c.p[0] + 2, c.p[1] - 1, 2.5], 50), node: <><Ladeira t={t} table={1} crowd="shocked" kids="happy" /><BigCake p={c.p} up={0} roll={(c.x + 31) / 2.2} /></> }; });
  add(W(26, 7), (lt) => ({ cam: glide(lt, 1.6, [SLIDE_X - 1, 3, 9], [SLIDE_X - 1.4, 3, 8.4], [SLIDE_X - 1, 2, 1.5], [SLIDE_X - 1, 2.2, 1.5], 44), node: <><Ladeira t={t} table={1} kids="shocked" /><Label p={[SLIDE_X - 4, 5.6, 1]} txt="PARQUINHO" bg="#3aa8ff" s={[3.2, 0.8]} size={80} /></> }));
  // ---------- 27-30: todo mundo fez HUSS (batidas)
  add(L[27], (lt) => ({ flash: lt < 0.1 ? 0.2 : 0, cam: glide(lt, 1.2, [-33, 13.4, 9], [-33, 13.2, 8], [-33.6, 12.2, -1], [-33.6, 12.4, -1], 48, shake(t, L[27] + 0.2, 0.06)), node: <><Ladeira t={t} table={1} crowd="determined" />{[0, 1, 2, 3, 4].map((i) => <Shock key={i} p={[-37 + i * 1.7, 10, -1.4 + (i % 2) * 0.9]} lt={lt - i * 0.08} c={[HC.osmar, HC.celia, HC.caio, "#3aa8ff", "#ff8a1f"][i]} big={0.7} />)}</> }));
  add(L[28], (lt) => { const c = cakeNow(t); return { cam: glide(lt, 1.6, [-14, 16, 16], [-16, 17, 15], [-20, 13, 2], [-26, 16, 2], 50), node: <><Ladeira t={t} table={1} crowd="shocked" /><P look={CELIA} pos={[-18 - lt * 4, 12 + lt * 2.4, 2]} rotY={Math.PI / 2} expr="shocked" armR={-2.8} armL={-2.8} /><Aura p={[-18 - lt * 4, 12 + lt * 2.4, 2]} c={HC.celia} t={t} /><BigCake p={c.p} up={0} roll={(c.x + 31) / 2.2} /><Label p={[-14 - lt * 4, 15 + lt * 2.4, 2]} txt="LADO ERRADO" bg={HC.celia} s={[3.2, 0.8]} size={74} /></> }; });
  add(L[29], (lt) => ({ cam: glide(lt, 1.6, [2.6, 3.4, 9], [2.2, 3.3, 8.2], [0, 2.4, 5], [0, 2.4, 5], 44), node: <><Ladeira t={t} table={1} /><P look={OSMAR} pos={[-1.2, 0, 5.2]} rotY={0.8} expr="worried" armR={-2.4} armL={-2.4} /><Aura p={[-1.2, 0, 5.2]} c={HC.osmar} t={t} /><Fridge p={[1.4, 0, 4.8]} rotY={-0.5} mad /><Bubble p={[2.0, 3.9, 5.8]} s={0.55} word={lt > 1.4 ? "NÃO" : "HUMPF"} c="#3aa8ff" pop={smooth(lt % 1.4, 0, 0.25)} /></> }));
  add(L[30], (lt) => { const c = cakeNow(t); return { cam: glide(lt, 1.2, [c.p[0] + 6, c.p[1] + 2, 12], [c.p[0] + 5, c.p[1] + 2, 11], [c.p[0] + 4, c.p[1], 5], [c.p[0] + 4, c.p[1], 5], 48), node: <><Ladeira t={t} table={1} /><P look={CAIO} pos={[c.p[0] + 6, slopeY(c.p[0] + 6), 6]} rotY={-0.6} expr="shocked" /><Confetti p={[c.p[0] + 6.2, slopeY(c.p[0] + 6) + 3.0, 6.5]} lt={lt * 1.4} n={60} /><BigCake p={c.p} up={0} roll={(c.x + 31) / 2.2} /></> }; });
  // ---------- 31: Bia — faz o teu!
  add(L[31], (lt) => ({ cam: cu(lt, 1.2, [4.6, 0, 5.4], -0.2, 2.9, 3.1, 40), node: <><Ladeira t={t} table={1} kids="shocked" /><HairOnly p={[4.6, 0, 5.4]} t={t} /><Aura p={[4.6, 0, 5.4]} c={HC.bia} t={t} /><Bubble p={[5.8, 4.2, 5.8]} s={0.6} word="FAZ!" c={HC.bia} pop={smooth(lt, 0, 0.25)} /></> }));
  // ---------- 32-35: HUSS número 3000, HUSS DOURADO
  const TH = V3(0.2, 0, 6.6);
  add(L[32], (lt) => { const c = cakeNow(t); return { cam: glide(lt, 2, [TH[0] + 3.2, 3.6, TH[2] + 3.4], [TH[0] + 2.6, 3.5, TH[2] + 2.8], [c.p[0], c.p[1], c.p[2]], [c.p[0], c.p[1], c.p[2]], 52), node: <><Ladeira t={t} table={1} kids="shocked" /><P look={TEO} pos={TH} rotY={-1.1} expr="determined" mouth={say(32)} /><BigCake p={c.p} up={0} roll={(c.x + 31) / 2.2} /><Label p={[TH[0] + 0.6, 5.0, TH[2] - 0.6]} txt="3.000" bg="#ffd21f" fg="#111" s={[2.4, 0.9]} size={110} /></> }; });
  add(L[33], (lt) => { const c = cakeNow(t); return { glow: "rgba(255,210,31,0.3)", flash: Math.max(0, 0.6 - lt * 2.2), cam: cu(lt, 0.8, TH, -0.5, 3.2, 3.1, 46, shake(t, L[33] + 0.03, 0.12)), node: <><Ladeira t={t} table={1} kids="shocked" /><P look={TEO} pos={TH} rotY={-0.8} expr="determined" mouth={say(33)} armR={-2.6} armL={-2.6} /><Shock p={TH} lt={lastHuss(33)} c="#ffd21f" big={2.2} /><Aura p={TH} c="#ffd21f" t={t} s={1.2} /><BigCake p={c.p} up={0} roll={(c.x + 31) / 2.2} /></> }; });
  add(L[34], (lt) => { const c = cakeNow(t); return { glow: "rgba(255,210,31,0.3)", cam: glide(lt, 1.6, [TH[0] + 4, 6, 19], [TH[0] + 1, 7, 18], [TH[0] - 5, 4, 3], [TH[0] - 4, 4, 3], 54), node: <><Ladeira t={t} table={1} kids="shocked" /><P look={TEO} pos={TH} rotY={-1.1} expr="determined" armR={-2.6} armL={-2.6} /><Aura p={TH} c="#ffd21f" t={t} s={1.3} />{Array.from({ length: 70 }).map((_, i) => { const k = ((lt * 0.9 + i / 70) % 1); return <mesh key={i} position={[lerp(-26, TH[0], k), lerp(14 + (i % 5), 2.4, k) + Math.sin(i * 3 + t * 4) * 0.5, lerp(-6 + (i % 7) * 2, TH[2], k)]}><sphereGeometry args={[0.22, 8, 6]} /><meshBasicMaterial color="#ffd21f" toneMapped={false} /></mesh>; })}<BigCake p={c.p} up={0} roll={(c.x + 31) / 2.2} /></> }; });
  add(L[35], (lt) => { const c = cakeNow(t); return { glow: "rgba(255,210,31,0.35)", flash: Math.max(0, 0.7 - lt * 2.5), cam: glide(lt, 1.4, [TH[0] + 1, 3.6, TH[2] + 9], [TH[0], 3.8, TH[2] + 10], [TH[0], 2.8, TH[2] - 2], [TH[0], 3.0, TH[2] - 2], 56, shake(t, L[35] + 0.05, 0.14)), node: <><Ladeira t={t} table={1} kids="shocked" /><P look={TEO} pos={TH} rotY={-1.1} expr="determined" mouth={say(35)} armR={-2.6} armL={-2.6} /><Aura p={TH} c="#ffd21f" t={t} s={1.4} /><Shock p={TH} lt={lt} c="#ffd21f" big={3.4} /><Wave p={[c.p[0], slopeY(c.p[0]), 2.5]} c="#ffd21f" r={1 + lt * 8} o={Math.max(0, 1 - lt)} /><BigCake p={c.p} up={0} roll={(c.x + 31) / 2.2} /></> }; });
  // ---------- 36: o bolo parou
  const STOP = cakeAt(5.3);
  add(L[36], (lt) => ({ cam: glide(lt, 1.6, [STOP[0] + 0.4, 3.6, 13], [STOP[0] + 0.8, 3.5, 12], [STOP[0] + 1.6, 2.0, 2.5], [STOP[0] + 1.8, 2.2, 2.5], 48), node: <><Ladeira t={t} table={1} kids="shocked" /><BigCake p={[STOP[0], (1 - smooth(lt, 0, 0.5)) * 2.2, 2.5]} up={smooth(lt, 0, 0.5)} wobble={lt} /><Label p={[STOP[0] + 2.4, 5.6, 2]} txt="UM DEDO!" bg="#ffd21f" fg="#111" s={[2.6, 0.8]} size={90} /></> }));
  add(W(36, 8), (lt) => ({ cam: glide(lt, 1.4, [STOP[0] + 1.2, 5.8, 9.4], [STOP[0] + 1.0, 5.6, 8.6], [STOP[0], 4.0, 2.5], [STOP[0], 4.0, 2.5], 42), node: <><Ladeira t={t} table={1} kids="happy" /><BigCake p={[STOP[0], 0, 2.5]} wobble={0.5 + lt} /><Label p={[STOP[0] + 1.6, 6.2, 2.5]} txt="CEREJA OK" bg="#e0242a" s={[2.6, 0.8]} size={80} /></> }));
  // ---------- 37-38: silêncio, mãe
  add(L[37], (lt) => ({ cam: glide(lt, 2, [TH[0] + 1, 4.2, TH[2] + 10], [TH[0] + 0.6, 4.0, TH[2] + 9], [TH[0] + 1.6, 2.4, TH[2] - 2], [TH[0] + 1.6, 2.4, TH[2] - 2], 50), node: <><Ladeira t={t} table={1} kids="happy" /><BigCake p={[STOP[0], 0, 2.5]} /><P look={TEO} pos={TH} rotY={0.4} expr="shocked" /><P look={MAE} pos={[TH[0] - 2.2, 0, TH[2] + 0.6]} rotY={0.9} expr="happy" /><P look={BIA} pos={[TH[0] + 2, 0, TH[2] + 0.4]} rotY={-0.5} expr="happy" /></> }));
  add(L[38], (lt) => ({ glow: "rgba(255,210,31,0.15)", cam: cu(lt, 1.8, [TH[0] - 2.2, 0, TH[2] + 0.6], 0.6, 3.0, 3.1, 38), node: <><Ladeira t={t} table={1} /><P look={MAE} pos={[TH[0] - 2.2, 0, TH[2] + 0.6]} rotY={0.9} expr="happy" mouth={say(38)} armR={-1.4} /><P look={TEO} pos={TH} rotY={-0.6} expr="happy" /></> }));
  // ---------- 39-41: dia seguinte — todo mundo treina
  add(L[39], (lt) => ({ cam: glide(lt, 2.2, [1.4, 3.8, 8], [1.0, 3.7, 7], [-3, 2.6, 0], [-3, 2.8, 0], 46), node: <><Quarto t={t} /><P look={TEO} pos={[-3.5, 1.1, 0.4]} rotY={0.6} expr="shocked" /></> }));
  add(W(39, 5), (lt) => ({ cam: glide(lt, 2, [-14, 5, 7], [-6, 5, 7], [-14, 3.6, -6], [-6, 3.6, -6], 46), node: <>{town()}<Janelas t={t} /></> }));
  add(L[40], (lt) => ({ flash: lastHuss(40) >= 0 && lastHuss(40) < 0.06 ? 0.15 : 0, cam: glide(lt, 2.4, [-16, 5.6, 8], [-2, 5.6, 8], [-16, 3.8, -6], [-2, 3.8, -6], 48, shake(t, hussTimes(40).filter((h) => h <= t).pop() ?? -9, 0.05)), node: <>{town()}<Janelas t={t} huss={hussTimes(40)} /></> }));
  add(L[41], (lt) => ({ cam: glide(lt, 2, [3, 3.4, 9], [2.2, 3.3, 8], [0, 2.4, 0], [0, 2.4, 0], 46), node: <>{town()}<P look={CAIO} pos={[-1.6, 0, 0]} expr="determined" armR={-2.6} armL={-2.6} /><Confetti p={[-1.4, 3.0, 0.5]} lt={lt % 1.2} n={20} spread={0.5} /><P look={CELIA} pos={[2.2, 1.4 + Math.sin(t * 2) * 0.3, -1]} rotY={Math.PI} expr="determined" armR={-2.6} /><Aura p={[2.2, 1.4, -1]} c={HC.celia} t={t} s={0.8} /><Label p={[0.4, 5.8, -2]} txt="TREINO" bg="#3fd16b" s={[2.6, 0.8]} size={100} /></> }));
  add(W(41, 9), (lt) => ({ cam: glide(lt, 1.6, [2, 3.6, 7], [1.4, 3.4, 6], [0, 2.4, 0], [0, 2.4, 0], 44), node: <><Kitchen /><P look={OSMAR} pos={[-1.2, 0, 0]} rotY={1.0} expr="determined" armR={-2.4} armL={-2.4} /><Fridge p={[1.4, 0, 0]} rotY={-1.0} /><Shock p={[-1.2, 0, 0]} lt={lt % 1.0} c={HC.osmar} big={0.6} /></> }));
  // ---------- 42-43: Bolinha — miau
  add(L[42], (lt) => ({ cam: glide(lt, 1.8, [GAT[0] - 2.6, 2.8, 1.4], [GAT[0] - 2.2, 2.8, 0.6], [GAT[0], 2.2, GAT[2]], [GAT[0], 2.2, GAT[2]], 40), node: <>{town()}<IBox size={[6, 1.6, 0.6]} color="#d8cfc0" position={[3.4, 0.8, -3.2]} ink={0.04} /><Cat p={GAT} rotY={-2.2} /></> }));
  add(L[43], (lt) => ({ cam: glide(lt, 1.0, [GAT[0] - 2.0, 2.7, 0.2], [GAT[0] - 1.8, 2.6, -0.2], [GAT[0], 2.4, GAT[2]], [GAT[0], 2.4, GAT[2]], 38), node: <>{town()}<IBox size={[6, 1.6, 0.6]} color="#d8cfc0" position={[3.4, 0.8, -3.2]} ink={0.04} /><Cat p={GAT} rotY={-2.2} mouth={say(43) > 0.1 ? 1 : 0} gold={lt > 0.1 && lt < 0.8 ? 1 : 0} /><Shock p={[GAT[0], GAT[1] - 1.2, GAT[2]]} lt={lt - 0.1} c="#ffd21f" big={0.25} /></> }));
  add(L[43] + 0.7, (lt) => ({ cam: cu(lt, 1.0, T0, 0.2, 3.0, 3.1, 40), node: <>{town()}<P look={TEO} pos={T0} rotY={0.6} expr="happy" bob={Math.abs(Math.sin(t * 10)) * 0.08} /></> }));
  // ---------- 44: final — todos fazem HUSS! juntos
  const FIN = [{ lk: TEO, x: 0 }, { lk: BIA, x: -2 }, { lk: MAE, x: 2 }, { lk: CAIO, x: -4 }, { lk: OSMAR, x: 4 }, { lk: CELIA, x: -6 }, { lk: NPCS[0], x: 6 }];
  add(L[44], (lt) => ({ cam: glide(lt, 2, [0, 3.4, 9], [0, 3.6, 8], [0, 2.6, 0], [0, 2.8, 0], 52), node: <><Ladeira t={t} table={1} /><BigCake p={[STOP[0], 0, 2.5]} /><group position={[2, 0, 4]}>{FIN.map((f, i) => <P key={i} look={f.lk} pos={[f.x * 0.9, 0, -Math.abs(f.x) * 0.15]} rotY={-f.x * 0.06} expr="happy" mouth={i === 0 ? say(44) : 0} />)}</group></> }));
  add(W(44, 9), (lt) => { const hs = [0.2, 1.0, 1.8].map((d) => W(44, 9) + d); const last = hs.filter((h) => h <= t).pop() ?? -9; return { flash: t - last < 0.06 ? 0.12 : 0, cam: glide(lt, 3.6, [0, 3.6, 8], [0, 12, 20], [2, 2.8, 4], [2, 4, 0], 52, shake(t, last, 0.04)), node: <><Ladeira t={t} table={1} /><BigCake p={[STOP[0], 0, 2.5]} /><group position={[2, 0, 4]}>{FIN.map((f, i) => <group key={i}><P look={f.lk} pos={[f.x * 0.9, 0, -Math.abs(f.x) * 0.15]} rotY={-f.x * 0.06} expr="happy" armR={-2.6} armL={-2.6} />{hs.map((h, j) => <Shock key={j} p={[f.x * 0.9, 0, -Math.abs(f.x) * 0.15]} lt={t - h - i * 0.02} c={["#ffd21f", HC.bia, "#ffd21f", HC.caio, HC.osmar, HC.celia, "#3aa8ff"][i]} big={0.6} />)}</group>)}</group></> }; });
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  return { ...r, kind: "3d" } as S3;
}

const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      @mundoemhistorias
      <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 48, marginTop: 30 }}>Nessa cidade... nada é normal.</div>
    </div>
  </AbsoluteFill>
);

// ================= legenda =================
type Wd = { w: string; s: number; line: number };
const groups = (() => {
  const ws = timing.words as Wd[];
  const out: { words: Wd[]; s: number; e: number }[] = [];
  let cur: Wd[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, s: cur[0].s, e: 0 });
    cur = [];
  };
  ws.forEach((w) => {
    if (cur.length && (cur[0].line !== w.line || cur.length >= 3 || /^HUSS/i.test(w.w))) flush();
    cur.push(w);
    if (/[.,!?:…]$/.test(w.w) || w.w.length > 8 || /^HUSS/i.test(w.w)) flush();
  });
  flush();
  out.forEach((g, i) => {
    const nx = out[i + 1];
    const lineEnd = (L[g.words[0].line + 1] ?? TOTAL) - 0.05;
    g.e = nx && nx.words[0].line === g.words[0].line ? nx.s : lineEnd;
  });
  return out;
})();
const HOT = /cidade|poder|aleatório|menos|manhã|célia|voando|ré|osmar|geladeira|caio|confete|prova|bia|invisível|cabelo|eu\?|nada|cringe|riu|mãe|perde|bolinha|arrepiada|treinei|escola|banho|ninguém|sumido|sábado|bolo|três|andares|ladeira|mesa|parquinho|errado|recusou|teu|fundo|mil|parou|dedo|cereja|silêncio|sorriu|disse|janelas|treina|miau|vez/i;
const BIG: Record<string, string> = { "HUSS": "#ffd400", "NADA": "#c8c8d4", "MIAU": "#ffd400", "DOURADO": "#ffd21f" };
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const clean = (w: string) => w.replace(/[,.:!?…]+$/, "").toUpperCase();
  const big = g.words.some((w) => BIG[clean(w.w)]) && g.words.length <= 2;
  const pop = 1 + (big ? 0.3 : 0.14) * (1 - smooth(t, g.s, g.s + 0.12));
  const hotIdx = g.words.findIndex((w) => HOT.test(w.w));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 640, padding: "0 60px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: big ? 150 : 96, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
        {g.words.map((w, i) => (
          <span key={i} style={{ color: BIG[clean(w.w)] ? BIG[clean(w.w)] : i === hotIdx ? "#ffd400" : "white" }}>
            {w.w.replace(/[,.:]+$/, "")}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Huss: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 30;
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(t, mouth);
  const s3 = shot.kind === "3d" ? shot : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {s3 ? (
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.tint && <AbsoluteFill style={{ background: s3.tint }} />}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.35) 100%)" }} />}
      {s3 && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};
