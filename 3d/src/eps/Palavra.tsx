import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, Look, Robot, toon, gradient, Cam } from "../Scene";
import { drawFace, Expr, stoneTex } from "../tex";
import timing from "./palavra_timing.json";
import amp from "./palavra_amp.json";
// ================= helpers =================
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const PALAVRA_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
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
      <Label p={[0, 4.4, -1.0]} txt="FESTA DOS PODERES" bg="#ff5fb0" s={[5.6, 1.1]} size={42} />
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

// ================= shots =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; flash?: number; glow?: string };
type S2 = { kind: "page"; open: number; t: number } | { kind: "end"; t: number };
type Shot = S3 | S2;
const P = (p: Partial<React.ComponentProps<typeof Char>> & { look: Look; pos: [number, number, number] }) => <Char {...p} />;
const V3 = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
const BIA_HANG = V3(SCHOOL_X, 7.0, -5.1);

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  const T0 = V3(0, 0, 0);
  const sh = (k: number, d: number, at: number[]) => t >= at[0] && t < at[1];
  // ---------- 0: gancho (a regra já acontecendo)
  if (t < 1.5) {
    const lt = t;
    return { kind: "3d", cam: glide(lt, 1.5, [0.6, 3.8, 11], [0.4, 3.6, 10], [0, 3.4, -1], [0, 3.3, -1], 44, 0.02), node: <><Town mood="day" t={t} walkers={2} /><P look={TEO} pos={T0} expr="smile" /><P look={BIA} pos={[-2.3, 2.6 + Math.sin(t * 3) * 0.6, -2.2]} expr="happy" armR={-2.8} armL={-2.8} /><Aura p={[-2.3, 2.6 + Math.sin(t * 3) * 0.6, -2.2]} c={C.pula} t={t} /><P look={CELIA} pos={[2.4, 0, -2.2]} rotY={-0.3} expr="smile" /><Cloud p={[2.4, 5.4, -2.2]} t={t} /><Aura p={[2.4, 0, -2.2]} c={C.agua} t={t} /></> };
  }
  if (t < W(0, 8)) {
    const lt = t - 1.5;
    return { kind: "3d", cam: glide(lt, 1.6, [0.2, 3.4, 4.6], [0.2, 2.9, 3.8], [0, 1.2, -1], [0, 1.4, -1], 38), node: <><Bedroom t={t} /><IBox size={[3, 1.2, 2]} color="#f4f1ea" position={[0, 0.6, -1]} ink={0.05} /><P look={BEBE} pos={[0, 1.2, -1]} scale={0.5} expr="happy" mouth={Math.abs(Math.sin(t * 8)) * 0.6} /><Bubble p={[0.8, 2.75, -0.5]} word="???" c={C.sim} s={0.5} pop={smooth(lt, 0, 0.3)} /></> };
  }
  if (t < W(0, 11)) {
    const lt = t - W(0, 8);
    return { kind: "3d", cam: glide(lt, 1.4, [0.2, 3.0, 3.2], [0.2, 2.9, 2.9], [0, 1.7, -1], [0, 1.8, -1], 38, 0.04), node: <><Bedroom t={t} /><IBox size={[3, 1.2, 2]} color="#f4f1ea" position={[0, 0.6, -1]} ink={0.05} /><P look={BEBE} pos={[0, 1.2, -1]} scale={0.5} expr="happy" /><Aura p={[0, 1.2, -1]} c={C.sim} t={t} s={0.6} /><Bubble p={[0.8, 2.75, -0.5]} word="?!" c={C.sim} s={0.5} /></> };
  }
  if (t < L[1]) {
    const lt = t - W(0, 11);
    return { kind: "3d", cam: glide(lt, 1.8, [16, 16, 24], [12, 13, 20], [0, 1, 0], [0, 1.5, 0], 46), node: <><Town mood="day" t={t} walkers={6} />{[[-6, C.agua], [-2, C.vrum], [2, C.mais], [6, C.pula], [10, C.agua]].map(([x, c], i) => <group key={i}><P look={NPCS[i]} pos={[x as number, 0, i % 2 ? 0.4 : 5]} expr="happy" /><Aura p={[x as number, 0, i % 2 ? 0.4 : 5]} c={c as string} t={t + i} /></group>)}</> };
  }
  // ---------- 1: Célia, água
  const CEL = V3(1.2, 0, 6.6);
  if (t < W(1, 5)) {
    const lt = t - L[1];
    return { kind: "3d", cam: cu(lt, 1.6, CEL, 0.15, 3.2, 3.1, 36), node: <><Town mood="day" t={t} walkers={2} /><P look={CELIA} pos={CEL} expr="talk" mouth={Math.abs(Math.sin(t * 10)) * 0.5} /><Bubble p={[CEL[0] + 0.95, 4.0, CEL[2] + 0.4]} s={0.62} word="ÁGUA" c={C.agua} pop={smooth(lt, 0, 0.25)} /><Aura p={CEL} c={C.agua} t={t} on={smooth(lt, 0.5, 1)} /></> };
  }
  if (t < W(1, 11)) {
    const lt = t - W(1, 5);
    return { kind: "3d", cam: glide(lt, 1.8, [0, 3.4, 15], [0.8, 3.0, 13.5], [0, 1.6, 8.6], [0, 1.6, 8.6], 44), node: <><Town mood="day" t={t} /><Plants p={[0, 0, 8.4]} /><Cloud p={[0, 4.6, 8.6]} t={t} /><Label p={[0, 6.2, 8.6]} txt="40 PLANTAS" bg={C.agua} s={[3, 0.8]} size={88} /></> };
  }
  if (t < L[2]) {
    const lt = t - W(1, 11);
    return { kind: "3d", cam: glide(lt, 1.8, [-2.4, 3.4, 17.2], [-1.8, 3.3, 16.6], [-2.2, 2.6, 10], [-2.2, 2.6, 10], 54), node: <><Town mood="day" t={t} /><Hammock p={[-3, 0, 10]} /><P look={CELIA} pos={[-3.6, 1.3, 10]} rotY={0.3} expr="smug" armR={-2.6} /><Aura p={[-3.6, 1.3, 10]} c={C.agua} t={t} /><Plants p={[2.5, 0, 9.4]} /><Cloud p={[2.5, 4.6, 9.6]} t={t} /></> };
  }
  // ---------- 2: Osmar, vrum
  const OSM = V3(-2, 0, 6);
  if (t < W(2, 5)) {
    const lt = t - L[2];
    return { kind: "3d", cam: cu(lt, 1.6, OSM, -0.15, 3.2, 3.1, 36), node: <><Town mood="day" t={t} walkers={2} /><P look={OSMAR} pos={OSM} expr="talk" mouth={Math.abs(Math.sin(t * 10)) * 0.5} /><Bubble p={[OSM[0] + 0.95, 4.0, OSM[2] + 0.4]} s={0.62} word="VRUM" c={C.vrum} pop={smooth(lt, 0, 0.25)} /><Aura p={OSM} c={C.vrum} t={t} on={smooth(lt, 0.5, 1)} /></> };
  }
  if (t < W(2, 12)) {
    const lt = t - W(2, 5);
    return { kind: "3d", cam: glide(lt, 2, [-4, 3.6, 14], [-1, 3.4, 13], [0, 2.4, 1.8], [0, 2.4, 1.8], 46), node: <><Town mood="day" t={t} walkers={2} busX={0} /><Label p={[-5.7, 3.4, 1.8]} txt="22" bg="#222" fg="#ffd21f" s={[0.1, 0.1]} /><Label p={[0, 5.2, 3.45]} txt="ÔNIBUS 22" bg="#222" fg="#ffd21f" s={[4, 0.8]} size={90} /><Smoke p={[5.8, 1.2, 1.8]} t={t} /><P look={NPCS[2]} pos={[3, 0, 6]} expr="worried" rotY={-0.4} /></> };
  }
  if (t < L[3]) {
    const lt = t - W(2, 12);
    const x = smooth(lt, 0.3, 2) * -4;
    return { kind: "3d", cam: glide(lt, 1.8, [12, 3.2, 9], [10, 3.0, 9], [4 + x, 2.2, 1.8], [3 + x, 2.2, 1.8], 46), node: <><Town mood="day" t={t} busX={x} /><P look={OSMAR} pos={[6.4 + x, 0, 1.8]} rotY={-Math.PI / 2} expr="smug" armR={-1.5} /><Aura p={[6.4 + x, 0, 1.8]} c={C.vrum} t={t} /><Label p={[0 + x, 5.2, 3.45]} txt="ÔNIBUS 22" bg="#222" fg="#ffd21f" s={[4, 0.8]} size={90} /></> };
  }
  // ---------- 3: Caio, mais
  const CAI = V3(1.2, 0, 0.6);
  if (t < W(3, 4)) {
    const lt = t - L[3];
    return { kind: "3d", cam: cu(lt, 1.6, CAI, 0.1, 3.2, 3.1, 36), node: <><Kitchen /><P look={CAIO} pos={CAI} expr="talk" mouth={Math.abs(Math.sin(t * 10)) * 0.5} /><Bubble p={[CAI[0] + 0.95, 4.0, CAI[2] + 0.4]} s={0.62} word="MAIS" c={C.mais} pop={smooth(lt, 0, 0.25)} /><Aura p={CAI} c={C.mais} t={t} on={smooth(lt, 0.5, 1)} /></> };
  }
  if (t < W(3, 10)) {
    const lt = t - W(3, 4);
    const two = lt > 0.8;
    const n = Math.max(0, 10 - Math.floor(lt * 3));
    return { kind: "3d", flash: Math.max(0, 0.5 - Math.abs(lt - 0.8) * 3), cam: glide(lt, 2, [1.2, 4.2, 4.8], [1.2, 3.7, 4.1], [1.2, 1.8, 1.2], [1.2, 1.8, 1.2], 40), node: <><Kitchen /><Fries p={[two ? 0.4 : 1.2, 1.8, 1.2]} />{two && <><Fries p={[2.0, 1.8, 1.2]} /><Aura p={[2.0, 1.2, 1.2]} c={C.mais} t={t} s={0.5} /></>}<Label p={[1.2, 3.6, 1.0]} txt={`${n}s`} bg={C.mais} s={[1.6, 0.8]} /></> };
  }
  if (t < L[4]) {
    const lt = t - W(3, 10);
    return { kind: "3d", cam: cu(lt, 1.8, CAI, -0.2, 3.0, 3.1, 36), node: <><Kitchen /><P look={CAIO} pos={CAI} expr="happy" armR={-1.3} armL={-1.3} /><Fries p={[0.2, 1.8, 1.6]} /><Fries p={[2.2, 1.8, 1.6]} /></> };
  }
  // ---------- 4: Bia, pula
  const BIP = V3(-1, 0, 6.4);
  if (t < W(4, 7)) {
    const lt = t - L[4];
    return { kind: "3d", cam: cu(lt, 1.8, BIP, 0.15, 3.2, 3.1, 36), node: <><Town mood="day" t={t} walkers={2} /><P look={BIA} pos={BIP} expr="talk" mouth={Math.abs(Math.sin(t * 10)) * 0.5} /><P look={TEO} pos={[1.6, 0, 6.2]} rotY={-0.5} expr="smile" /><Bubble p={[BIP[0] - 0.95, 4.0, BIP[2] + 0.4]} s={0.62} word="PULA" c={C.pula} pop={smooth(lt, 0.9, 1.15)} /><Aura p={BIP} c={C.pula} t={t} on={smooth(lt, 1.2, 1.7)} /></> };
  }
  if (t < W(4, 11)) {
    const lt = t - W(4, 7);
    const y = Math.sin(smooth(lt, 0, 1.3) * Math.PI * 0.5) * 8.6;
    return { kind: "3d", cam: glide(lt, 1.6, [-1, 2.4, 16], [-1, 6, 15], [-3.3, 3 + y * 0.6, -4], [-3.3, 3 + y * 0.8, -4], 50), node: <><Town mood="day" t={t} /><P look={BIA} pos={[-3.3, y, -4]} expr="happy" armR={-2.8} armL={-2.8} /><Aura p={[-3.3, y, -4]} c={C.pula} t={t} /><Label p={[0.8, 2.4 + y * 0.8, -4]} txt="3 ANDARES" bg={C.pula} s={[2.8, 0.8]} size={68} /></> };
  }
  if (t < L[5]) {
    const lt = t - W(4, 11);
    return { kind: "3d", cam: glide(lt, 1.6, [-1, 9, 4], [-2, 9.4, 3], [-3.3, 9.4, -6], [-3.3, 9.6, -6], 42), node: <><Town mood="day" t={t} /><P look={BIA} pos={[-3.3, 8.2, -5.4]} expr="happy" armR={-2.9} /><Aura p={[-3.3, 8.2, -5.4]} c={C.pula} t={t} /><Kite p={[-2.3, 12.4, -5.6]} t={t} /></> };
  }
  // ---------- 5: e eu?
  if (t < W(5, 2)) {
    const lt = t - L[5];
    return { kind: "3d", cam: cu(lt, 1.2, T0, 0, 3.2, 3.1, 36), node: <><Town mood="day" t={t} walkers={3} /><P look={TEO} pos={T0} expr="worried" mouth={say(5)} armR={-0.6} armL={-0.6} /></> };
  }
  if (t < W(5, 8)) {
    const lt = t - W(5, 2);
    return { kind: "3d", cam: cu(lt, 1.8, T0, 0.35, 3.0, 3.1, 36, 0.03), node: <><Town mood="day" t={t} walkers={3} /><P look={TEO} pos={T0} rotY={0.3} expr="neutral" mouth={say(5)} /><Bubble p={[1.15, 3.7, 0.4]} s={0.62} word="???" c={C.nao} /></> };
  }
  if (t < L[6]) {
    const lt = t - W(5, 8);
    return { kind: "3d", cam: glide(lt, 1.6, [8, 3, 9], [6, 3.2, 8], [0, 2.6, 0], [0, 2.6, 0], 40), node: <><Town mood="day" t={t} walkers={2} /><P look={TEO} pos={T0} expr="worried" /><P look={CAIO} pos={[-2.8, 0, 0.2]} expr="happy" /><Aura p={[-2.8, 0, 0.2]} c={C.mais} t={t} /><P look={BIA} pos={[3, 0, -0.4]} rotY={-0.3} expr="happy" /><Aura p={[3, 0, -0.4]} c={C.pula} t={t} /></> };
  }
  // ---------- 6-8: caderninho
  if (t < W(6, 5)) {
    const lt = t - L[6];
    return { kind: "3d", cam: cu(lt, 1.6, [-1, 0, -1], 0.25, 3.2, 3.1, 36), node: <><Bedroom t={t} /><P look={MAE} pos={[-1, 0, -1]} rotY={0.2} expr="smile" armR={-1.3} /><IBox size={[0.7, 0.9, 0.15]} color="#5aa0e0" position={[-0.4, 2.2, -0.1]} r={0.04} ink={0.03} /></> };
  }
  if (t < L[7]) return { kind: "page", open: 0, t: t - W(6, 5) };
  if (t < L[8]) return { kind: "page", open: 0.5, t: t - W(6, 5) };
  if (t < L[9]) {
    const lt = t - L[8];
    return { kind: "3d", cam: glide(lt, 1.6, [0.2, 3.2, 8], [0.2, 3.0, 7], [0, 2.6, -0.6], [0, 2.6, -0.6], 42), node: <><Bedroom t={t} /><P look={MAE} pos={[-1.3, 0, -0.8]} rotY={0.6} expr="determined" armR={-2.4} /><P look={TEO} pos={[1.3, 0, -0.6]} rotY={-0.6} expr="worried" scale={0.92} /></> };
  }
  // ---------- 9-10: toda noite
  if (t < L[10]) {
    const lt = t - L[9];
    return { kind: "3d", cam: glide(lt, 2, [-1, 3.0, 9], [-0.4, 3.2, 7.6], [1.5, 2.6, -1], [1.5, 2.8, -1], 46), node: <><Bedroom t={t} /><P look={TEO} pos={[-3.5, 0.9, 0.6]} rotY={0.4} scale={0.9} expr="smile" /><P look={MAE} pos={[2, 0, -1]} rotY={-0.5} expr="smile" /></> };
  }
  if (t < W(10, 5)) {
    const lt = t - L[10];
    return { kind: "3d", cam: cu(lt, 1.8, [2, 0, -1], -0.4, 3.0, 3.1, 34), node: <><Bedroom t={t} /><P look={MAE} pos={[2, 0, -1]} rotY={-0.4} expr="smile" mouth={say(10)} /></> };
  }
  if (t < L[11]) {
    const lt = t - W(10, 5);
    const off = lt > 1.7;
    return { kind: "3d", tint: off ? "rgba(0,10,40,0.55)" : undefined, cam: cu(lt, 2, [2, 0, -1], -0.1, 2.8, 3.1, 34, 0.03), node: <><Bedroom t={t} dark={off} /><P look={MAE} pos={[2, 0, -1]} rotY={-0.1} expr="smile" mouth={say(10)} /></> };
  }
  // ---------- 11-14: lâmpada
  const LAMP = V3(0.6, 6.0, 0.2);
  if (t < L[12]) {
    const lt = t - L[11];
    return { kind: "3d", cam: glide(lt, 1.6, [4, 3.2, 9], [3, 3.1, 8], [0, 3, -1], [0, 3.2, -1], 44), node: <><Kitchen morning /><Lamp p={LAMP} on={0} /><P look={MAE} pos={[-1.5, 0, -2]} rotY={0.4} expr="smile" /><P look={TEO} pos={[2.4, 0, 1.2]} rotY={-0.6} expr="neutral" /></> };
  }
  if (t < L[13]) {
    const lt = t - L[12];
    return { kind: "3d", cam: cu(lt, 1.2, [-0.4, 0, -0.6], 0.3, 3.0, 3.1, 36), node: <><Kitchen morning /><Lamp p={LAMP} on={0} /><P look={MAE} pos={[-0.4, 0, -0.6]} rotY={0.4} expr="smile" mouth={say(12)} armR={-1.3} /><IBox size={[0.9, 0.5, 0.9]} color="#8a4a2a" position={[0.3, 2.3, 0.2]} r={0.15} ink={0.03} /><IBox size={[0.92, 0.12, 0.92]} color="#ff9ac0" position={[0.3, 2.6, 0.2]} r={0.05} ink={0.02} /></> };
  }
  if (t < L[14]) {
    const lt = t - L[13];
    return { kind: "3d", cam: cu(lt, 0.6, [2.4, 0, 1.2], -0.4, 2.9, 3.1, 36), node: <><Kitchen morning /><P look={TEO} pos={[2.4, 0, 1.2]} rotY={-0.6} expr="happy" mouth={say(13)} armR={-2.2} /></> };
  }
  if (t < W(14, 6)) {
    const lt = t - L[14];
    return { kind: "3d", flash: Math.max(0, 0.6 - lt * 2), glow: "rgba(255,210,31,0.18)", cam: glide(lt, 2, [1.6, 4.4, 4.2], [1.2, 4.8, 3.4], [0.6, 5.8, 0.2], [0.6, 5.9, 0.2], 44), node: <><Kitchen morning /><Lamp p={LAMP} on={1} /></> };
  }
  if (t < W(14, 8)) {
    const lt = t - W(14, 6);
    return { kind: "3d", cam: glide(lt, 1.2, [1, 4, 10], [0.6, 3.8, 9], [0, 3.4, -1], [0, 3.4, -1], 46), node: <><Kitchen morning /><Lamp p={LAMP} on={1} /><P look={MAE} pos={[-1.5, 0, -1.2]} rotY={0.4} expr="shocked" /><P look={TEO} pos={[2.4, 0, 1.2]} rotY={-0.6} expr="shocked" /></> };
  }
  if (t < L[15]) {
    const lt = t - W(14, 8);
    const on = lt < 0.9 ? 1 : 0;
    return { kind: "3d", cam: cu(lt, 1.8, [-0.4, 0, -0.4], 0.3, 3.0, 3.4, 38), node: <><Kitchen morning /><Lamp p={LAMP} on={on} /><P look={MAE} pos={[-0.4, 0, -0.4]} rotY={0.3} expr={on ? "worried" : "smile"} sweat armR={-2.9} /></> };
  }
  // ---------- 15-16: seu Nestor
  const NES = V3(2, 0, 6.6);
  if (t < W(15, 9)) {
    const lt = t - L[15];
    return { kind: "3d", cam: glide(lt, 2, [10, 4, 16], [8, 3.6, 14.5], [2, 3, -4], [2, 3, -5], 46), node: <><Town mood="day" t={t} walkers={2} /><P look={NESTOR} pos={[2, 0, -3.6]} expr="angry" /><Label p={[2, 4.3, -5.9]} txt="SILÊNCIO!" bg="#6a6a72" s={[3.4, 0.9]} size={78} /></> };
  }
  if (t < L[16]) {
    const lt = t - W(15, 9);
    return { kind: "3d", cam: cu(lt, 1.8, NES, -0.2, 3.1, 3.1, 36), node: <><Town mood="day" t={t} walkers={2} /><P look={NESTOR} pos={NES} expr="angry" mouth={Math.abs(Math.sin(t * 9)) * 0.4} /><Bubble p={[NES[0] + 0.95, 4.0, NES[2] + 0.4]} s={0.62} word="NÃO" c={C.nao} pop={smooth(lt, 0.8, 1.05)} /><Aura p={NES} c={C.nao} t={t} on={smooth(lt, 1, 1.4) * 0.8} /></> };
  }
  if (t < L[17]) {
    const lt = t - L[16];
    const off = smooth(lt, 0.9, 1.3);
    return { kind: "3d", cam: glide(lt, 2.4, [0.5, 3.4, 15], [0.5, 3.2, 13.5], [0.5, 2.4, 6.6], [0.5, 2.4, 6.6], 46), node: <><Town mood="day" t={t} /><P look={NESTOR} pos={[-1.8, 0, 6.6]} rotY={0.5} expr="angry" mouth={say(16)} /><P look={CAIO} pos={[2.4, 0, 6.6]} rotY={-0.4} expr={off > 0.5 ? "shocked" : "happy"} /><Aura p={[2.4, 0, 6.6]} c={C.mais} t={t} on={1 - off} /><Fries p={[2.4, 0, 8.2]} s={1} />{off < 0.5 && <Fries p={[3.8, 0, 8.2]} s={1} />}{off > 0.1 && <Wave p={[-1.8, 0, 6.6]} c={C.nao} r={1 + off * 6} o={1 - off} />}</> };
  }
  // ---------- 17-18: festa
  if (t < W(17, 7)) {
    const lt = t - L[17];
    return { kind: "3d", cam: glide(lt, 2, [-14, 14, 26], [-9, 11, 22], [0, 2, -2], [2, 3, -2], 48), node: fest(t, 1) };
  }
  if (t < L[18]) {
    const lt = t - W(17, 7);
    return { kind: "3d", cam: glide(lt, 1.8, [8.5, 3.4, 8], [7.4, 3.6, 6.6], [8.5, 3.2, -3.6], [8.5, 3.6, -3.6], 46), node: <>{fest(t, 1)}<P look={OSMAR} pos={[7, 1.2, -3.2]} expr="happy" bob={Math.abs(Math.sin(t * 6)) * 0.3} armR={-2.4} /><P look={CELIA} pos={[10, 1.2, -3.2]} expr="happy" bob={Math.abs(Math.sin(t * 6 + 1)) * 0.3} armL={-2.4} /></> };
  }
  if (t < L[19]) {
    const lt = t - L[18];
    const y = smooth(lt, 0, 1.6) * 9.5;
    return { kind: "3d", cam: glide(lt, 1.8, [SCHOOL_X + 1, 3, 9], [SCHOOL_X + 1, 7, 8], [SCHOOL_X + 0.5, 3 + y * 0.6, -5], [SCHOOL_X + 1, 4 + y * 0.8, -5], 50), node: <>{fest(t, 1)}<P look={BIA} pos={[SCHOOL_X + 0.4, y, -4.6]} expr="happy" armR={-2.9} armL={-2.2} /><Aura p={[SCHOOL_X + 0.4, y, -4.6]} c={C.pula} t={t} /></> };
  }
  // ---------- 19: Nestor NÃO
  const NF = V3(-2.5, 0, 3.6);
  if (t < L[20]) {
    const lt = t - L[19];
    const k = shake(t, W(19, 3), 0.18);
    return { kind: "3d", cam: { ...cu(lt, 1.5, NF, 0.2, 3.0 - smooth(lt, 0.9, 1.3) * 0.4, 3.1, 36, k * 0.3) }, node: <>{fest(t, 1, { crowd: false })}<P look={NESTOR} pos={NF} rotY={0.2} expr="angry" mouth={say(19)} armR={lt > 1 ? -2.6 : 0} /><Aura p={NF} c={C.nao} t={t} on={smooth(lt, 0.9, 1.2)} /></> };
  }
  // ---------- 20: onda cinza
  if (t < W(20, 4)) {
    const lt = t - L[20];
    const r = 2 + smooth(lt, 0, 1.5) * 26;
    return { kind: "3d", tint: "rgba(60,60,70,0.25)", cam: glide(lt, 1.6, [-10, 15, 24], [-8, 13, 21], [0, 1, -1], [0, 1, -1], 50), node: <>{fest(t, lt < 0.8 ? 1 : 0, { lights: lt < 1 ? 1 : 0 })}<P look={NESTOR} pos={NF} expr="angry" armR={-2.6} /><Wave p={NF} c={C.nao} r={r} o={1 - smooth(lt, 1, 1.6) * 0.7} /></> };
  }
  if (t < L[21]) {
    const lt = t - W(20, 4);
    return { kind: "3d", tint: "rgba(30,30,50,0.3)", cam: glide(lt, 1.4, [-6, 3.4, 8], [-5.2, 3.2, 6.8], [-10, 2.6, 0], [-9.5, 2.6, 0], 42), node: <>{fest(t, 0, { lights: 0 })}</> };
  }
  // ---------- 21-23: Bia lá em cima
  if (t < W(21, 7)) {
    const lt = t - L[21];
    const y = 11.8 - smooth(lt, 0, 1.4) * 1.0;
    return { kind: "3d", tint: "rgba(30,30,50,0.25)", cam: glide(lt, 1.6, [SCHOOL_X + 2, y + 2.6, 4], [SCHOOL_X + 1.6, y + 2.4, 3.2], [SCHOOL_X, y + 2.4, -4.6], [SCHOOL_X, y + 2.2, -4.6], 44), node: <>{fest(t, 0, { lights: 0, crowd: false })}<P look={BIA} pos={[SCHOOL_X + 0.4, y, -4.6]} expr="shocked" armR={-2.9} armL={-2.9} /></> };
  }
  if (t < L[22]) {
    const lt = t - W(21, 7);
    return { kind: "3d", tint: "rgba(30,30,50,0.25)", cam: cu(lt, 1.2, [SCHOOL_X + 0.4, 10.8, -4.6], 0.3, 3.0, 3.1, 38), node: <>{fest(t, 0, { lights: 0, crowd: false })}<P look={BIA} pos={[SCHOOL_X + 0.4, 10.8, -4.6]} expr="shocked" sweat armR={-2.9} armL={-2.9} /></> };
  }
  if (t < W(22, 6)) {
    const lt = t - L[22];
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: glide(lt, 1.8, [SCHOOL_X + 5, 9.6, 6], [SCHOOL_X + 4, 9.2, 5], BIA_HANG.map((v, i) => v + (i === 1 ? 2.6 : 0)), BIA_HANG.map((v, i) => v + (i === 1 ? 2.4 : 0)), 44), node: <>{fest(t, 0, { lights: 0, crowd: false, balloon: false })}<P look={BIA} pos={BIA_HANG} expr="shocked" sweat armR={-3.0} armL={-3.0} bob={Math.sin(t * 5) * 0.05} /></> };
  }
  if (t < L[23]) {
    const lt = t - W(22, 6);
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: glide(lt, 1.6, [SCHOOL_X + 3, 0.8, 7], [SCHOOL_X + 3, 1.2, 6], [SCHOOL_X, 8, -5], [SCHOOL_X, 8.4, -5], 50, 0.06), node: <>{fest(t, 0, { lights: 0, crowd: false, balloon: false })}<P look={BIA} pos={BIA_HANG} expr="shocked" armR={-3.0} armL={-3.0} /><Label p={[SCHOOL_X + 3.2, 6, -5.2]} txt="3 ANDARES" bg={C.pula} s={[2.8, 0.8]} size={68} /></> };
  }
  if (t < L[24]) {
    const lt = t - L[23];
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: cu(lt, 1.6, BIA_HANG.map((v, i) => (i === 1 ? v + 0.2 : v)), 0.2, 2.8, 3.1, 36, Math.sin(t * 7) * 0.02), node: <>{fest(t, 0, { lights: 0, crowd: false, balloon: false })}<P look={BIA} pos={BIA_HANG} expr="cry" tears mouth={say(23)} armR={-3.0} armL={-3.0} bob={Math.sin(t * 6) * 0.06} /></> };
  }
  // ---------- 24: Osmar / Célia, nada
  if (t < W(24, 7)) {
    const lt = t - L[24];
    const O = V3(-1, 0, 1);
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: cu(lt, 2, O, 0.2, 3.2, 3.1, 36), node: <>{fest(t, 0, { lights: 0, crowd: false })}<P look={OSMAR} pos={O} expr={lt > 1.2 ? "worried" : "determined"} armR={-1.6} armL={-1.6} sweat={lt > 1.2} /><Label p={[0.6, 4.05, 1.4]} txt="NADA" bg={C.nao} s={[2, 0.8]} /></> };
  }
  if (t < L[25]) {
    const lt = t - W(24, 7);
    const O = V3(2, 0, 1);
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: cu(lt, 2, O, -0.2, 3.2, 3.1, 36), node: <>{fest(t, 0, { lights: 0, crowd: false })}<P look={CELIA} pos={O} expr={lt > 1 ? "worried" : "determined"} armR={-2.8} armL={-2.8} /><Label p={[3.4, 4.05, 1.4]} txt="NADA" bg={C.nao} s={[2, 0.8]} /></> };
  }
  // ---------- 25-28: o caderninho, a promessa
  if (t < L[26]) {
    const lt = t - L[25];
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: glide(lt, 1.6, [-10, 2.6, 11], [-7, 2.8, 11], [-6 + lt * 4, 2.4, 6.4], [-6 + lt * 4, 2.4, 6.4], 46), node: <>{fest(t, 0, { lights: 0 })}<P look={TEO} pos={[-7 + lt * 4.4, 0, 6.4]} rotY={Math.PI / 2} walk={t * 13} expr="determined" /></> };
  }
  if (t < W(26, 3)) {
    const lt = t - L[26];
    return { kind: "3d", cam: cu(lt, 1.4, [0.4, 0, -0.4], 0.2, 3.0, 3.1, 36), node: <><Bedroom t={t} dark /><P look={TEO} pos={[0.4, 0, -0.4]} expr="worried" armR={-1.3} armL={-1.3} /><IBox size={[0.7, 0.9, 0.15]} color="#5aa0e0" position={[0.4, 2.2, 0.5]} r={0.04} ink={0.03} /><Label p={[0.4, 2.2, 0.6]} txt="SÓ EM EMERGÊNCIA" bg="#ffd24a" fg="#c0392b" s={[0.8, 0.22]} size={40} /></> };
  }
  if (t < L[27]) {
    const lt = t - W(26, 3);
    return { kind: "3d", cam: cu(lt, 1.4, [0.4, 0, -0.4], -0.3, 2.8, 3.1, 34, -0.03), node: <><Bedroom t={t} dark /><P look={TEO} pos={[0.4, 0, -0.4]} rotY={-0.3} expr="determined" armR={-1.3} armL={-1.3} /><IBox size={[0.7, 0.9, 0.15]} color="#5aa0e0" position={[0.25, 2.2, 0.5]} r={0.04} ink={0.03} /></> };
  }
  if (t < L[29]) return { kind: "page", open: t < L[28] ? 1 + smooth(t, L[27] + 0.2, L[27] + 0.9) : 2, t: t - L[27] };
  // ---------- 29: entendi a lâmpada
  if (t < W(29, 5)) {
    const lt = t - L[29];
    return { kind: "3d", glow: "rgba(255,210,31,0.15)", cam: glide(lt, 1.4, [1.6, 4.4, 4.2], [1.2, 4.8, 3.4], [0.6, 5.8, 0.2], [0.6, 5.9, 0.2], 44), node: <><Kitchen morning /><Lamp p={LAMP} on={1} /></> };
  }
  if (t < W(29, 7)) {
    const lt = t - W(29, 5);
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: cu(lt, 1, NF, 0.2, 3.0, 3.1, 36), node: <>{fest(t, 0, { lights: 0, crowd: false })}<P look={NESTOR} pos={NF} rotY={0.2} expr="angry" /><Bubble p={[NF[0] + 0.95, 4.0, NF[2] + 0.4]} s={0.62} word="NÃO" c={C.nao} /></> };
  }
  if (t < L[30]) {
    const lt = t - W(29, 7);
    return { kind: "3d", cam: cu(lt, 1.4, [0, 0.9, -2.6], 0.1, 3.0, 3.1, 36), node: <>{fest(t, 0, { lights: 0, crowd: false })}<P look={TEO} pos={[0, 0.9, -2.6]} expr="determined" /><Bubble p={[0.95, 4.9, -2.2]} s={0.62} word="SIM" c={C.sim} pop={smooth(lt, 0, 0.3)} /><Aura p={[0, 0.9, -2.6]} c={C.sim} t={t} on={0.4} /></> };
  }
  // ---------- 30-32: SIM DOURADO
  if (t < L[31]) {
    const lt = t - L[30];
    const y = smooth(lt, 0, 0.8) * 0.9;
    return { kind: "3d", tint: "rgba(30,30,50,0.2)", cam: glide(lt, 1.8, [0, 2.4, 9], [0, 2.8, 7.4], [0, 2.6, -2.6], [0, 3.2, -2.6], 46), node: <>{fest(t, 0, { lights: 0 })}<P look={TEO} pos={[0, y, -2.6]} expr="determined" /></> };
  }
  if (t < L[32]) {
    const lt = t - L[31];
    const k = shake(t, L[31] + 0.1, 0.12);
    return { kind: "3d", glow: "rgba(255,210,31,0.25)", flash: Math.max(0, 0.7 - lt * 2.5), cam: cu(lt, 1, [0, 0.9, -2.6], 0, 2.9 - lt * 0.3, 3.1, 38, k), node: <>{fest(t, 0, { lights: 0, crowd: false })}<P look={TEO} pos={[0, 0.9, -2.6]} expr="determined" mouth={say(31)} armR={-2.8} armL={-2.8} /><Aura p={[0, 0.9, -2.6]} c={C.sim} t={t} s={1.3} /></> };
  }
  if (t < L[33]) {
    const lt = t - L[32];
    const r = 2 + smooth(lt, 0, 1.8) * 28;
    const on = smooth(lt, 0.6, 1.2);
    return { kind: "3d", glow: "rgba(255,210,31,0.15)", cam: glide(lt, 2.6, [10, 16, 26], [7, 13, 22], [0, 1, -1], [0, 2, -1], 50), node: <>{fest(t, on, { lights: on > 0.5 ? 1 : 0, balloon: false })}<P look={TEO} pos={[0, 0.9, -2.6]} expr="happy" armR={-2.8} armL={-2.8} /><Aura p={[0, 0.9, -2.6]} c={C.sim} t={t} s={1.3} /><Wave p={[0, 0, -2.6]} c={C.sim} r={r} o={1 - smooth(lt, 1.6, 2.6) * 0.7} /></> };
  }
  // ---------- 33-35: batidas
  if (t < L[34]) {
    const lt = t - L[33];
    return { kind: "3d", cam: cu(lt, 0.4, NF, 0.3, 2.7, 3.1, 36, shake(t, L[33], 0.15)), node: <>{fest(t, 1, { crowd: false })}<P look={NESTOR} pos={NF} rotY={0.2} expr="angry" mouth={say(33)} armR={-2.6} /><Aura p={NF} c={C.nao} t={t} s={1.2} /></> };
  }
  if (t < L[35]) {
    const lt = t - L[34];
    return { kind: "3d", glow: "rgba(255,210,31,0.22)", cam: cu(lt, 0.4, [0, 0.9, -2.6], -0.3, 2.7, 3.1, 36, shake(t, L[34], 0.15)), node: <>{fest(t, 1, { crowd: false })}<P look={TEO} pos={[0, 0.9, -2.6]} rotY={-0.3} expr="determined" mouth={say(34)} armR={-1.6} /><Aura p={[0, 0.9, -2.6]} c={C.sim} t={t} s={1.3} /></> };
  }
  if (t < L[36]) {
    const lt = t - L[35];
    return { kind: "3d", glow: "rgba(255,95,176,0.2)", cam: cu(lt, 0.7, BIA_HANG, 0.25, 2.8, 3.1, 36), node: <>{fest(t, 1, { crowd: false, balloon: false })}<P look={BIA} pos={BIA_HANG} expr="determined" mouth={say(35)} armR={-3.0} armL={-3.0} /><Aura p={BIA_HANG} c={C.pula} t={t} s={1.2} /></> };
  }
  // ---------- 36: Bia pousa
  if (t < L[37]) {
    const lt = t - L[36];
    const k = smooth(lt, 0, 1.6);
    const pos = V3(lerp(SCHOOL_X, 2, k), BIA_HANG[1] * (1 - k) + Math.sin(k * Math.PI) * 4, lerp(-5.1, 3, k));
    return { kind: "3d", cam: glide(lt, 2.2, [-2, 6, 18], [0, 4, 15], [SCHOOL_X + 2, 6, -2], [2, 2.6, 3], 50), node: <>{fest(t, 1, { balloon: false, hide: [2, 3] })}<P look={BIA} pos={pos} expr="happy" armR={-2.6} armL={-2.6} /><Aura p={pos} c={C.pula} t={t} />{k > 0.98 && <Wave p={[2, 0, 3]} c={C.pula} r={1 + (lt - 1.6) * 5} o={Math.max(0, 1 - (lt - 1.6))} />}</> };
  }
  // ---------- 37: turbo laranja
  if (t < W(37, 2)) {
    const lt = t - L[37];
    const O = V3(5.2, 0, -1.4);
    return { kind: "3d", glow: "rgba(255,138,31,0.22)", cam: cu(lt, 0.8, O, -0.3, 2.8, 3.1, 36, shake(t, L[37], 0.1)), node: <>{fest(t, 1, { crowd: false, stageTilt: 0.12 })}<P look={OSMAR} pos={O} rotY={-0.8} expr="determined" armR={-1.6} armL={-1.6} /><Aura p={O} c={C.vrum} t={t} s={1.2} /></> };
  }
  if (t < L[38]) {
    const lt = t - W(37, 2);
    const tilt = 0.12 * (1 - smooth(lt, 0.2, 1.2));
    return { kind: "3d", cam: glide(lt, 1.8, [3, 3.4, 9], [2.2, 3.2, 8], [7, 2.4, -3.4], [7.6, 2.4, -3.4], 46), node: <>{fest(t, 1, { stageTilt: tilt, hide: [3, 4] })}<P look={OSMAR} pos={[5.2, 0, -1.4]} rotY={-1.2} expr="smug" armR={-1.6} armL={-1.6} /><Aura p={[5.2, 0, -1.4]} c={C.vrum} t={t} s={1.2} /></> };
  }
  // ---------- 38: chuva azul
  if (t < W(38, 2)) {
    const lt = t - L[38];
    const O = V3(2.2, 0, 1.2);
    return { kind: "3d", glow: "rgba(58,168,255,0.2)", cam: cu(lt, 0.8, O, 0.3, 2.8, 3.1, 36, shake(t, L[38], 0.1)), node: <>{fest(t, 1, { crowd: false, sparks: true })}<P look={CELIA} pos={O} rotY={0.3} expr="determined" armR={-2.8} armL={-2.8} /><Aura p={O} c={C.agua} t={t} s={1.2} /></> };
  }
  if (t < L[39]) {
    const lt = t - W(38, 2);
    return { kind: "3d", cam: glide(lt, 2.2, [2, 6.6, 6], [2.6, 6.8, 5], [5.2, 6.4, -3.2], [5.4, 6.2, -3.2], 44), node: <>{fest(t, 1, { crowd: false, sparks: lt < 1.2 })}<Cloud p={[5.4, 9.4, -3.2]} t={t} /></> };
  }
  // ---------- 39-41: Nestor sozinho, convite
  if (t < L[40]) {
    const lt = t - L[39];
    return { kind: "3d", cam: glide(lt, 2.2, [-2.5, 12, 14], [-2.5, 10, 12], NF, NF, 42), node: <>{fest(t, 1)}<P look={NESTOR} pos={NF} expr="worried" /></> };
  }
  if (t < L[41]) {
    const lt = t - L[40];
    return { kind: "3d", cam: glide(lt, 2, [3, 3, 11], [2, 3, 9.6], [-1.2, 2.4, 3.6], [-1.6, 2.4, 3.6], 44), node: <>{fest(t, 1)}<P look={NESTOR} pos={NF} rotY={0.6} expr="worried" /><P look={TEO} pos={[1.6 - smooth(lt, 0, 1.6) * 1.2, 0, 4.2]} rotY={-1.2} walk={lt < 1.6 ? t * 9 : null} expr="smile" /><Aura p={[1.6 - smooth(lt, 0, 1.6) * 1.2, 0, 4.2]} c={C.sim} t={t} on={0.5} /></> };
  }
  if (t < L[42]) {
    const lt = t - L[41];
    return { kind: "3d", cam: cu(lt, 1.8, [0.4, 0, 4.2], -0.5, 3.0, 3.1, 36), node: <>{fest(t, 1, { crowd: false })}<P look={TEO} pos={[0.4, 0, 4.2]} rotY={-0.9} expr="happy" mouth={say(41)} armR={-1.4} /><P look={NESTOR} pos={NF} rotY={0.6} expr="worried" /></> };
  }
  if (t < W(42, 4)) {
    const lt = t - L[42];
    return { kind: "3d", cam: glide(lt, 1.6, [-2.5, 3.6, -4], [-2.5, 3.4, -3], [-2.5, 2.8, 3.6], [-2.5, 2.8, 3.6], 50), node: <>{fest(t, 1, { hide: [2] })}<P look={NESTOR} pos={NF} rotY={Math.PI + Math.sin(lt * 2) * 0.5} expr="worried" /></> };
  }
  if (t < L[43]) {
    const lt = t - W(42, 4);
    return { kind: "3d", cam: cu(lt, 2, NF, 0.2, 2.9, 3.1, 34), node: <>{fest(t, 1, { crowd: false })}<P look={NESTOR} pos={NF} rotY={0.2} expr="worried" /></> };
  }
  // ---------- 43-44: Sim, eu quero
  if (t < L[44]) {
    const lt = t - L[43];
    return { kind: "3d", glow: "rgba(255,210,31,0.15)", cam: cu(lt, 1.2, NF, 0.1, 2.8, 3.1, 34), node: <>{fest(t, 1, { crowd: false })}<P look={NESTOR} pos={NF} rotY={0.1} expr="happy" mouth={say(43)} /><Aura p={NF} c={C.sim} t={t} on={smooth(lt, 0.3, 0.9)} /></> };
  }
  if (t < L[45]) {
    const lt = t - L[44];
    return { kind: "3d", flash: Math.max(0, 0.5 - lt * 2), cam: glide(lt, 1.8, [14, 14, 22], [10, 11, 19], [0, 3, -2], [0, 3, -2], 50), node: <>{fest(t, 1)}<P look={NESTOR} pos={NF} expr="happy" armR={-2.4} bob={Math.abs(Math.sin(t * 6)) * 0.25} /><P look={TEO} pos={[-0.6, 0, 4.2]} expr="happy" armL={-2.4} bob={Math.abs(Math.sin(t * 6 + 1)) * 0.25} />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-12 + i * 6, 12 + ((t * 3 + i) % 2), -8]}><sphereGeometry args={[0.6 + ((t * 2 + i) % 1) * 1.6, 12, 10]} /><meshBasicMaterial color={[C.agua, C.vrum, C.mais, C.pula, C.sim][i]} transparent opacity={0.6} toneMapped={false} /></mesh>)}</> };
  }
  // ---------- 45: Bia
  if (t < L[46]) {
    const lt = t - L[45];
    const B = V3(2, 0, 3);
    return { kind: "3d", cam: cu(lt, 1.2, B, 0.2, 3.0, 3.1, 36), node: <>{fest(t, 1, { crowd: false })}<P look={BIA} pos={B} expr="happy" mouth={say(45)} armR={-2.6} /><Aura p={B} c={C.pula} t={t} /></> };
  }
  // ---------- 46-47: abraço da mãe
  if (t < L[47]) {
    const lt = t - L[46];
    return { kind: "3d", cam: glide(lt, 1.6, [1.6, 3.2, 9], [1.0, 3.1, 7.6], [0, 2.6, 2.6], [0, 2.7, 2.6], 42), node: <>{fest(t, 1, { crowd: false })}<P look={MAE} pos={[-0.7, 0, 2.4]} rotY={0.7} expr="happy" armL={-1.2} armR={-1.2} /><P look={TEO} pos={[0.6, 0, 2.8]} rotY={-0.9} expr="cry" tears armL={-1.2} armR={-1.2} /></> };
  }
  if (t < L[48]) {
    const lt = t - L[47];
    return { kind: "3d", cam: cu(lt, 2, [-0.7, 0, 2.4], 0.5, 2.9, 3.1, 34), node: <>{fest(t, 1, { crowd: false })}<P look={MAE} pos={[-0.7, 0, 2.4]} rotY={0.6} expr="happy" mouth={say(47)} /><P look={TEO} pos={[0.6, 0, 2.8]} rotY={-0.9} expr="happy" /></> };
  }
  // ---------- 48: última frase
  if (t < W(48, 9)) {
    const lt = t - L[48];
    return { kind: "3d", cam: glide(lt, 2.4, [-4, 4, 12], [-1, 3.6, 10.5], [0, 2.4, 2], [0, 2.4, 2], 48), node: <>{fest(t, 1)}{[[-2.5, NESTOR, C.sim], [-0.6, TEO, C.sim], [1.4, BIA, C.pula], [3.4, OSMAR, C.vrum], [5.2, CELIA, C.agua]].map(([x, lk, c], i) => <group key={i}><P look={lk as Look} pos={[x as number, 0, 3.4]} expr="happy" bob={Math.abs(Math.sin(t * 6 + i)) * 0.3} armR={-2.4 + Math.sin(t * 6 + i) * 0.4} /><Aura p={[x as number, 0, 3.4]} c={c as string} t={t + i} /></group>)}</> };
  }
  if (t < W(48, 14)) {
    const lt = t - W(48, 9);
    return { kind: "3d", cam: cu(lt, 2, [0, 0, 3.4], 0.1, 3.0, 3.1, 36), node: <>{fest(t, 1, { crowd: false })}<P look={TEO} pos={[0, 0, 3.4]} expr="happy" /><Aura p={[0, 0, 3.4]} c={C.sim} t={t} /></> };
  }
  if (t < TOTAL - 0.2) {
    const lt = t - W(48, 14);
    return { kind: "3d", cam: glide(lt, 3, [0, 6, 14], [0, 16, 26], [0, 3, -1], [0, 4, -2], 50), node: <>{fest(t, 1)}<P look={TEO} pos={[0, 0, 3.4]} expr="happy" armR={-2.6} /><Aura p={[0, 0, 3.4]} c={C.sim} t={t} s={1.3} /><Wave p={[0, 0, 3.4]} c={C.sim} r={2 + ((lt * 6) % 20)} o={0.5} /></> };
  }
  return { kind: "end", t: t - (TOTAL - 0.2) };
}

// ================= 2D: página do caderninho =================
const Page: React.FC<{ open: number; t: number; wide?: boolean }> = ({ open, t, wide }) => {
  const z = (wide ? 0.8 : 1) * (1 + t * 0.025);
  const taped = open < 1.5;
  const rip = Math.max(0, Math.min(1, open - 1));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a5aa8 0%, #121a36 80%)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 860, height: 1120, background: "#fdfdf6", borderRadius: 18, transform: `scale(${z}) rotate(-2deg)`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", backgroundImage: "repeating-linear-gradient(0deg, transparent 0 70px, #b9d3ee 70px 74px)", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 60, width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 800, fontSize: 56, color: "#5a7ad0" }}>👶 CADERNINHO DO TÉO</div>
        <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 700, fontSize: 64, color: "#333" }}>1ª PALAVRA DO TÉO:</div>
        <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 260, color: "#ffd21f", WebkitTextStroke: "14px #000", paintOrder: "stroke fill", textShadow: open >= 2 ? "0 0 60px #ffd21f" : "none" }}>SIM</div>
        {taped && (
          <div style={{ position: "absolute", left: -60, top: 300 - rip * 900, width: 980, height: 560, background: "#f2d27a", opacity: 0.97, transform: `rotate(${-6 - rip * 30}deg)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
            <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, color: "#c0392b", textAlign: "center", lineHeight: 1.1 }}>SÓ EM<br />EMERGÊNCIA</div>
          </div>
        )}
        {open === 0.5 && <div style={{ position: "absolute", ...(wide ? { top: 180 } : { bottom: 70 }), width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 800, fontSize: 64, color: "#c0392b" }}>🤞 PROMETO NÃO ABRIR</div>}
      </div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number; wide?: boolean }> = ({ t, wide }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      {wide ? "MUNDO EM HISTÓRIAS" : "@mundoemhistorias"}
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
    if (cur.length && (cur[0].line !== w.line || cur.length >= 3)) flush();
    cur.push(w);
    if (/[.,!?:…]$/.test(w.w) || w.w.length > 8) flush();
  });
  flush();
  out.forEach((g, i) => {
    const nx = out[i + 1];
    const lineEnd = (L[g.words[0].line + 1] ?? TOTAL) - 0.05;
    g.e = nx && nx.words[0].line === g.words[0].line ? nx.s : lineEnd;
  });
  return out;
})();
const HOT = /cidade|primeira|palavra|bebê|poder|célia|água|quarenta|rede|osmar|vrum|vinte|dedo|caio|mais|dez|batata|bia|pula|três|pipa|eu\?|ninguém|nunca|caderninho|fita|emergência|prometer|luz|filho|precisar|estranha|bolo|sim|lâmpada|sozinha|dia|nestor|não|festa|brilhando|balão|cinza|apagaram|cima|nenhum|telhado|andares|aguentando|nada|caderninho|prometido|caindo|arranquei|acende|apaga|gritei|ouro|volta|praça|sozinho|dançar|pergunta|quero|juntas|brabo|abraçou|certa|ouvir/i;
const POWER: Record<string, string> = { SIM: C.sim, DOURADO: C.sim, SALTO: C.pula, ROSA: C.pula, TURBO: C.vrum, LARANJA: C.vrum, CHUVA: C.agua, AZUL: C.agua, "NÃO": "#c8c8d4" };
const POWER_LINES = [19, 31, 33, 34, 35, 37, 38, 43];
const Caption: React.FC<{ t: number; wide?: boolean }> = ({ t, wide }) => {
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const clean = (w: string) => w.replace(/[,.:!?]+$/, "").toUpperCase();
  const power = POWER_LINES.includes(g.words[0].line) && g.words.some((w) => POWER[clean(w.w)]);
  const pop = 1 + (power ? 0.3 : 0.14) * (1 - smooth(t, g.s, g.s + 0.12));
  const hotIdx = g.words.findIndex((w) => HOT.test(w.w));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: wide ? 385 : 640, padding: "0 60px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: wide ? (power ? 124 : 84) : power ? 150 : 96, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
        {g.words.map((w, i) => (
          <span key={i} style={{ color: power && POWER[clean(w.w)] ? POWER[clean(w.w)] : i === hotIdx ? "#ffd400" : "white" }}>
            {w.w.replace(/[,.:]+$/, "")}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Palavra: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const wide = width > height;
  const t = frame / 30;
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(t, mouth);
  let body: React.ReactNode;
  if (shot.kind === "3d")
    body = (
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <CamRig cam={shot.cam} />
        {shot.node}
      </ThreeCanvas>
    );
  else if (shot.kind === "page") body = <Page open={shot.open} t={shot.t} wide={wide} />;
  else body = <EndCard t={shot.t} wide={wide} />;
  const s3 = shot.kind === "3d" ? shot : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {body}
      {s3?.tint && <AbsoluteFill style={{ background: s3.tint }} />}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {shot.kind !== "end" && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.35) 100%)" }} />}
      {shot.kind !== "end" && <Caption t={t} wide={wide} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa horizontal (YouTube/Bilibili)
export const PalavraHCapa: React.FC = () => {
  const t = 86;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1920} height={1080} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <CamRig cam={{ pos: [1.7, 3.0, 7.4], look: [2.2, 2.75, 0], fov: 40, roll: 0.03 }} />
        {fest(t, 1, { crowd: false, balloon: false })}
        <Wave p={[0, 0, 1.4]} c={C.sim} r={5.5} o={0.55} />
        <Char look={TEO} pos={[0, 0, 1.4]} rotY={0.15} expr="happy" mouth={0.8} armR={-2.8} armL={-2.8} />
        <Aura p={[0, 0, 1.4]} c={C.sim} t={t} s={1.2} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, transparent 40%, rgba(12,16,48,0.88) 62%)" }} />
      <div style={{ position: "absolute", right: 50, top: 0, height: "100%", width: 960, display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, color: "white", lineHeight: 1.02, WebkitTextStroke: "22px #000", paintOrder: "stroke fill" }}>
        <div style={{ fontSize: 118 }}>SUA 1ª PALAVRA</div>
        <div style={{ fontSize: 118 }}>DECIDE O SEU</div>
        <div style={{ fontSize: 232, color: "#ffd21f" }}>PODER</div>
      </div>
    </AbsoluteFill>
  );
};
