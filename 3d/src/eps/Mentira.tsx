import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, Look, Robot, toon, gradient, Cam } from "../Scene";
import { drawFace, Expr, stoneTex } from "../tex";
import timing from "./mentira_timing.json";
import amp from "./mentira_amp.json";
// ================= helpers =================
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const MENTIRA_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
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
const Hammock: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[0.25, 3, 0.25]} color="#7a5230" position={[-2.2, 1.5, 0]} ink={0.03} />
    <IBox size={[0.25, 3, 0.25]} color="#7a5230" position={[2.2, 1.5, 0]} ink={0.03} />
    <IBox size={[4, 0.3, 1.4]} color="#ff7a5a" position={[0, 1.1, 0]} r={0.15} ink={0.04} />
    <IBox size={[4, 0.12, 1.42]} color="#ffd21f" position={[0, 1.22, 0]} r={0.05} ink={0.02} />
  </group>
);

// ================= "cada mentira apaga uma luz": lâmpadas, rua, árvore =================
const NESTOR: Look = { skin: "#e8c0a0", shirt: "#6a6a72", pants: "#3a3a44", hair: "#d8d8d8", kind: "npc", style: "bald", mustache: true };
const GOLD = "#ffd21f";
const BULB_ON = "#fff2a0";
const BULB_OFF = "#5c5c66";
// fila de trás (z = -9, frente em z = -6); índice k -> x
const HX = (k: number) => -40 + k * 7.4;
const H_TEO = 5; // x = -3
const H_OSMAR = 4; // x = -10.4
const H_CELIA = 6; // x = 4.4
const H_CAIO = 7; // x = 11.8
const H_NESTOR = 3; // x = -17.8
const XT = HX(H_TEO);
const FRONT = -6; // fachada da fila de trás
const BULB_Y = 3.45;
const BASE_N = [10, 8, 10, 7, 10, 10, 10, 10, 9, 10, 6, 10];
const bulbPos = (k: number, i: number): [number, number, number] => [HX(k) - 2.7 + i * 0.6, BULB_Y - Math.sin((i / 9) * Math.PI) * 0.25, FRONT + 0.25];

const Puff: React.FC<{ p: [number, number, number]; lt: number; s?: number }> = ({ p, lt, s = 1 }) => {
  if (lt < 0 || lt > 0.9) return null;
  const k = lt / 0.9;
  return (
    <group position={p} scale={s}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.05) * k * 0.7, Math.sin(i * 1.05) * k * 0.5 + k * 0.4, 0.2]}>
          <sphereGeometry args={[0.16 + k * 0.22, 10, 8]} />
          <meshBasicMaterial color="#8a8a94" transparent opacity={0.85 * (1 - k)} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
const Spark: React.FC<{ p: [number, number, number]; lt: number; s?: number }> = ({ p, lt, s = 1 }) => {
  if (lt < 0 || lt > 1) return null;
  const k = lt;
  return (
    <group position={p} scale={s}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[Math.cos(i * 0.785) * (0.3 + k * 0.6), Math.sin(i * 0.785) * (0.3 + k * 0.6), 0.25]} rotation={[0, 0, i * 0.785]}>
          <boxGeometry args={[0.32, 0.07, 0.05]} />
          <meshBasicMaterial color={GOLD} transparent opacity={1 - k} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.2]}>
        <sphereGeometry args={[0.55 * (1 - k * 0.5), 12, 10]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.45 * (1 - k)} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};
// casa da fila de trás com 10 lâmpadas na frente e plaquinha com o número
const LuzHouse: React.FC<{ k: number; n: number; night: boolean; sign?: boolean; ev?: { i: number; lt: number; on: boolean } }> = ({ k, n, night, sign, ev }) => {
  const x = HX(k);
  return (
    <group>
      {/* fio */}
      <IBox size={[5.8, 0.05, 0.05]} color="#2a2a30" position={[x, BULB_Y + 0.25, FRONT + 0.2]} ink={0} />
      {Array.from({ length: 10 }).map((_, i) => {
        const on = i < n;
        const p = bulbPos(k, i);
        return (
          <group key={i} position={p}>
            <mesh>
              <sphereGeometry args={[0.2, 10, 8]} />
              <meshBasicMaterial color={on ? BULB_ON : BULB_OFF} toneMapped={false} />
            </mesh>
            {on && (
              <mesh>
                <sphereGeometry args={[0.42, 10, 8]} />
                <meshBasicMaterial color={GOLD} transparent opacity={night ? 0.4 : 0.28} toneMapped={false} depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}
      {night && n > 0 && <pointLight position={[x, BULB_Y, FRONT + 1.6]} color={GOLD} intensity={4 + n * 1.4} distance={7} />}
      {sign && <Label p={[x + 2.0, 1.6, FRONT + 0.12]} txt={`${n}`} bg={n >= 10 ? GOLD : n <= 3 ? "#e0543a" : "#ffffff"} fg="#111" s={[1.1, 0.9]} size={130} />}
      {ev && (ev.on ? <Spark p={bulbPos(k, ev.i)} lt={ev.lt} s={1.2} /> : <Puff p={bulbPos(k, ev.i)} lt={ev.lt} s={1.2} />)}
    </group>
  );
};
const XmasTree: React.FC<{ p: [number, number, number]; lit: number; t: number }> = ({ p, lit, t }) => (
  <group position={p}>
    <IBox size={[1.0, 2.0, 1.0]} color="#7a5230" position={[0, 1, 0]} r={0.1} ink={0.04} />
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[0, 3.2 + i * 2.4, 0]}>
        <coneGeometry args={[4.6 - i * 1.0, 3.6, 8]} />
        <meshToonMaterial color={["#2e8b45", "#34a050", "#3cb35a", "#45c265"][i]} gradientMap={gradient()} />
      </mesh>
    ))}
    {Array.from({ length: 26 }).map((_, i) => {
      const lvl = i % 4;
      const a = i * 2.39;
      const r = (4.2 - lvl * 1.0) * 0.82;
      const on = lit > i / 26;
      const cols = [GOLD, "#ff4f6a", "#4fb4ff", "#ffffff", "#ff9a2e"];
      return (
        <mesh key={i} position={[Math.sin(a) * r, 2.2 + lvl * 2.4 + (i % 3) * 0.3, Math.cos(a) * r]}>
          <sphereGeometry args={[0.28, 10, 8]} />
          <meshBasicMaterial color={on ? cols[i % 5] : "#3a3a44"} toneMapped={false} />
        </mesh>
      );
    })}
    <mesh position={[0, 12.6, 0]} rotation={[0, t, 0]}>
      <octahedronGeometry args={[0.9, 0]} />
      <meshBasicMaterial color={lit > 0.95 ? GOLD : "#55555f"} toneMapped={false} />
    </mesh>
    {lit > 0.95 && (
      <>
        <pointLight position={[0, 8, 4]} color={GOLD} intensity={40} distance={28} />
        <mesh position={[0, 12.6, 0]}>
          <sphereGeometry args={[1.8, 14, 10]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.3} toneMapped={false} depthWrite={false} />
        </mesh>
      </>
    )}
  </group>
);
const TREE_P: [number, number, number] = [17, 0, 2.4];
const Fireworks: React.FC<{ t: number }> = ({ t }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => {
      const k = (t * 0.8 + i * 0.37) % 1;
      return (
        <group key={i} position={[-8 + i * 7, 14 + i % 2 * 3, -14]}>
          {Array.from({ length: 10 }).map((_, j) => (
            <mesh key={j} position={[Math.cos(j * 0.63) * k * 3, Math.sin(j * 0.63) * k * 3, 0]}>
              <sphereGeometry args={[0.22, 8, 6]} />
              <meshBasicMaterial color={[GOLD, "#ff4f6a", "#4fb4ff", "#ff9a2e", "#ffffff"][i]} transparent opacity={1 - k} toneMapped={false} />
            </mesh>
          ))}
        </group>
      );
    })}
  </>
);
// rua com as casas de lâmpadas
type RuaP = { mood: "day" | "night"; t: number; n?: Record<number, number>; signs?: number[]; ev?: { k: number; i: number; lt: number; on: boolean }; walkers?: number; tree?: number; festa?: boolean; fireworks?: boolean; stoop?: boolean };
const Rua: React.FC<RuaP> = ({ mood, t, n = {}, signs = [], ev, walkers = 0, tree, festa, fireworks, stoop = true }) => {
  const road = useMemo(() => stoneTex("#4a4e5c", "#3c404c", 1, 1, [1, 1]), []);
  const side = useMemo(() => stoneTex("#c9c2b4", "#9e9788", 6, 6, [20, 2]), []);
  const night = mood === "night";
  return (
    <group>
      <Sky c={night ? "#22306a" : "#8fd0ff"} fog={[45, 140]} />
      <Lights mood={night ? "night" : "day"} />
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
      {Array.from({ length: 12 }).map((_, k) => (
        <group key={k}>
          <House p={[HX(k), 0, -9]} w={6.6} h={6 + ((k * 7) % 4)} c={HOUSE_COLS[k % HOUSE_COLS.length]} lit={night} />
          <LuzHouse k={k} n={n[k] ?? BASE_N[k]} night={night} sign={signs.includes(k)} ev={ev && ev.k === k ? ev : undefined} />
          <House p={[HX(k) + 3.5, 0, 21]} w={6.6} h={6 + ((k * 5) % 4)} c={HOUSE_COLS[(k + 3) % HOUSE_COLS.length]} rotY={Math.PI} lit={night} />
        </group>
      ))}
      {stoop && [0, 1, 2].map((s) => <IBox key={s} size={[2.4, 0.3, 0.6]} color="#b8b0a0" position={[XT, 0.15 + s * 0.3, FRONT + 1.5 - s * 0.5]} r={0.03} ink={0.03} />)}
      {[-30, -21, -14, 0, 8, 26, 33].map((x) => (
        <Tree key={x} p={[x, 0, -4.4]} />
      ))}
      {tree !== undefined && <XmasTree p={TREE_P} lit={tree} t={t} />}
      {festa && (
        <>
          {Array.from({ length: 30 }).map((_, i) => (
            <mesh key={i} position={[-24 + i * 1.6, 6.6 - Math.abs(Math.sin((i % 6) * 0.52)) * 0.6, 8]}>
              <sphereGeometry args={[0.26, 10, 8]} />
              <meshBasicMaterial color={[GOLD, "#ff4f6a", "#4fb4ff", "#6be08a"][i % 4]} toneMapped={false} />
            </mesh>
          ))}
          <Label p={[9, 5.2, -4.2]} txt="FESTA DAS LUZES" bg="#7a3fa8" s={[5.6, 1.1]} size={70} />
        </>
      )}
      {night && (
        <mesh position={[-30, 40, -80]}>
          <sphereGeometry args={[5, 24, 24]} />
          <meshBasicMaterial color="#fff6d8" toneMapped={false} />
        </mesh>
      )}
      {festa && <pointLight position={[-3, 5, -1]} color="#ffe6c0" intensity={60} distance={30} />}
      {fireworks && <Fireworks t={t} />}
      {Array.from({ length: walkers }).map((_, i) => {
        const dir = i % 2 ? 1 : -1;
        const x = ((i * 9.7 + t * 1.6 * dir) % 50) - 25;
        return <Char key={i} look={NPCS[i % NPCS.length]} pos={[x, 0, i % 2 ? -2.2 : 8.4]} rotY={dir > 0 ? Math.PI / 2 : -Math.PI / 2} walk={t * 8 + i} />;
      })}
    </group>
  );
};
// ---- objetos
const Pastel: React.FC<{ p: [number, number, number] }> = ({ p }) => <IBox size={[0.7, 0.18, 0.45]} color="#f0b84a" position={p} r={0.08} ink={0.03} />;
const Cake: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[1.2, 0.6, 1.2]} color="#ff9ac0" position={[0, 0.3, 0]} r={0.12} ink={0.03} />
    <IBox size={[1.24, 0.12, 1.24]} color="#ffffff" position={[0, 0.62, 0]} r={0.05} ink={0.02} />
    <Label p={[0, 1.25, 0]} txt="29" bg="#ffd21f" fg="#c0392b" s={[0.9, 0.7]} size={140} />
  </group>
);
const DogHouse: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[1.8, 1.4, 1.8]} color="#c0623a" position={[0, 0.7, 0]} r={0.06} ink={0.04} />
    <mesh position={[0, 1.8, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[1.5, 0.9, 4]} />
      <meshToonMaterial color="#8a3a2a" gradientMap={gradient()} />
    </mesh>
    <IBox size={[0.8, 0.9, 0.05]} color="#1a1010" position={[0, 0.55, 0.91]} r={0.02} ink={0} />
  </group>
);
const Skate: React.FC<{ p: [number, number, number]; rot?: number }> = ({ p, rot = 0 }) => (
  <group position={p} rotation={[0, 0, rot]}>
    <IBox size={[1.6, 0.1, 0.45]} color="#e0543a" r={0.04} ink={0.02} />
    {[-0.55, 0.55].map((x) => [-0.18, 0.18].map((z) => <IBox key={x + "" + z} size={[0.16, 0.16, 0.1]} color="#f4f4f4" position={[x, -0.12, z]} r={0.05} ink={0.01} />))}
  </group>
);
const Ball: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <mesh position={p}>
    <sphereGeometry args={[0.35, 16, 12]} />
    <meshToonMaterial color="#ffffff" gradientMap={gradient()} />
  </mesh>
);
const Goal: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[0.2, 2.4, 0.2]} color="#ffffff" position={[-2.4, 1.2, 0]} ink={0.02} />
    <IBox size={[0.2, 2.4, 0.2]} color="#ffffff" position={[2.4, 1.2, 0]} ink={0.02} />
    <IBox size={[5, 0.2, 0.2]} color="#ffffff" position={[0, 2.4, 0]} ink={0.02} />
    <mesh position={[0, 1.2, -0.8]}>
      <planeGeometry args={[4.8, 2.4]} />
      <meshBasicMaterial color="#dfe8f0" transparent opacity={0.5} side={THREE.DoubleSide} />
    </mesh>
  </group>
);
const Suitcase: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[0.9, 1.1, 0.4]} color="#e0543a" position={[0, 0.55, 0]} r={0.08} ink={0.03} />
    <IBox size={[0.4, 0.12, 0.12]} color="#2a2a30" position={[0, 1.2, 0]} r={0.03} ink={0.01} />
  </group>
);
const Phone: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[0.34, 0.6, 0.06]} color="#1a1a22" r={0.04} ink={0.02} />
    <mesh position={[0, 0, 0.04]}>
      <planeGeometry args={[0.28, 0.5]} />
      <meshBasicMaterial color="#6be08a" toneMapped={false} />
    </mesh>
  </group>
);
const School: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <IBox size={[12, 8, 6]} color="#e8d27a" position={[0, 4, 0]} r={0.1} ink={0.07} />
    <IBox size={[12.4, 0.5, 6.4]} color="#b8463a" position={[0, 8.1, 0]} r={0.05} ink={0.05} />
    {[2.4, 5.6].map((y) => [-4, -1.4, 1.4, 4].map((x) => <IBox key={x + "" + y} size={[1.4, 1.5, 0.12]} color="#bfe3ff" emissive="#1d3a55" position={[x, y, 3.02]} r={0.03} ink={0.04} />))}
    <Label p={[0, 7.0, 3.06]} txt="ESCOLA" bg="#2f6db3" s={[3.6, 0.9]} />
  </group>
);
const Yard: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Sky c="#8fd0ff" fog={[45, 140]} />
    <Lights mood="day" />
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[80, 80]} />
      <meshToonMaterial color="#5cb85c" gradientMap={gradient()} />
    </mesh>
    <School p={[0, 0, -12]} />
    <Tree p={[-10, 0, -6]} />
    <Tree p={[10, 0, -6]} />
    <Char look={NPCS[1]} pos={[-7, 0, -4]} rotY={0.4} expr="happy" bob={Math.abs(Math.sin(t * 5)) * 0.15} />
    <Char look={NPCS[3]} pos={[7.5, 0, -4.5]} rotY={-0.4} expr="smile" />
  </group>
);
const Porch: React.FC<{ n: number; ev?: { i: number; lt: number; on: boolean } }> = ({ n, ev }) => <LuzHouse k={H_TEO} n={n} night sign ev={ev} />;

// ================= shots =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; flash?: number; glow?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const P = (p: Partial<React.ComponentProps<typeof Char>> & { look: Look; pos: [number, number, number] }) => <Char {...p} />;
const V3 = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
const FACADE = (k: number, lt: number, d = 1.8, dx = 0): Cam => glide(lt, d, [HX(k) + 1.0 + dx, 3.8, 6.4], [HX(k) + 0.5 + dx, 3.6, 5.2], [HX(k), 3.1, FRONT], [HX(k), 3.1, FRONT], 52);
// número de luzes da casa do Téo ao longo da história
const teoN = (t: number) => {
  if (t < W(18, 6)) return 10;
  if (t < W(19, 9)) return 9;
  if (t < W(20, 12)) return 8;
  if (t < L[22]) return 7;
  const marks = [L[29], L[31], L[34], W(35, 4), W(36, 5), W(37, 4), W(38, 6), L[41], W(44, 4)];
  let n = 1;
  marks.forEach((m) => {
    if (t >= m) n++;
  });
  return n;
};
const STEP = V3(XT, 0.9, FRONT + 0.6);
const CROWD = [
  { lk: OSMAR, x: -9, z: 3.2 }, { lk: CELIA, x: 2.2, z: 3.6 }, { lk: CAIO, x: -1, z: 5.4 }, { lk: BIA, x: -5.6, z: 4.4 },
  { lk: NPCS[0], x: 5.2, z: 5.6 }, { lk: NPCS[1], x: -12.5, z: 5.4 }, { lk: NESTOR, x: 7.6, z: 3.8 }, { lk: NPCS[4], x: -7.2, z: 7.4 },
];
const Crowd: React.FC<{ t: number; expr?: Expr; hide?: number[]; face?: boolean; dance?: boolean }> = ({ t, expr = "worried", hide = [], dance }) => (
  <>
    {CROWD.map((c, i) =>
      hide.includes(i) ? null : (
        <P key={i} look={c.lk} pos={[c.x, 0, c.z]} rotY={Math.atan2(XT - c.x, FRONT - c.z)} expr={expr} bob={dance ? Math.abs(Math.sin(t * 6 + i)) * 0.25 : 0} armR={dance ? -2.4 + Math.sin(t * 6 + i) * 0.3 : 0} />
      ),
    )}
  </>
);

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  const T0 = V3(XT, 0, FRONT + 3);
  const night = (extra?: Partial<RuaP>) => <Rua mood="night" t={t} n={{ [H_TEO]: teoN(t) }} signs={[H_TEO]} tree={0} festa {...extra} />;
  const list: [number, (lt: number) => S3][] = [
    // ---------- 0: gancho — a regra acontecendo na rua
    [0, (lt) => ({ cam: glide(lt, 1.5, [XT - 3.4, 3.7, 4.6], [XT - 3.7, 3.6, 3.6], [XT - 3.4, 3.0, FRONT], [XT - 3.7, 3.0, FRONT], 58), node: <><Rua mood="day" t={t} n={{ [H_OSMAR]: lt < 0.3 ? 10 : 9, [H_TEO]: 10 }} ev={{ k: H_OSMAR, i: 9, lt: lt - 0.3, on: false }} walkers={2} /><P look={TEO} pos={[XT - 1.2, 0, FRONT + 2.4]} rotY={-0.3} expr="smug" /><P look={OSMAR} pos={[XT - 5.6, 0, FRONT + 2.4]} rotY={0.3} expr="shocked" sweat /><Label p={[XT - 5.4, 5.0, FRONT + 0.3]} txt="PUF!" bg="#8a8a94" s={[2.4, 1.0]} size={110} /><Puff p={bulbPos(H_NESTOR, 6)} lt={lt - 0.8} s={1.4} /></> } as S3)],
    [1.45, (lt) => ({ cam: glide(lt, 1.6, [HX(H_CELIA) + 0.4, 3.7, 0.8], [HX(H_CELIA) - 0.2, 3.6, 0.1], [HX(H_CELIA) - 0.6, 3.3, FRONT], [HX(H_CELIA) - 0.8, 3.3, FRONT], 40), node: <><Rua mood="day" t={t} n={{ [H_CELIA]: lt < 0.25 ? 4 : 3 }} ev={{ k: H_CELIA, i: 3, lt: lt - 0.25, on: false }} signs={[H_CELIA]} /></> } as S3)],
    // ---------- 1: a minha nunca apagou
    [L[1], (lt) => ({ cam: cu(lt, 1.6, T0, 0.15, 3.3, 3.1, 40), node: <><Rua mood="day" t={t} signs={[H_TEO]} walkers={2} /><P look={TEO} pos={T0} expr="happy" mouth={say(1)} armR={-1.4} /></> } as S3)],
    [W(1, 5), (lt) => ({ cam: cu(lt, 1.4, T0, -0.35, 3.0, 3.1, 38, 0.04), node: <><Rua mood="day" t={t} signs={[H_TEO]} walkers={2} /><P look={TEO} pos={T0} rotY={-0.3} expr="smug" mouth={say(1)} /><Bubble p={[XT + 0.7, 4.15, T0[2] + 0.3]} s={0.5} word="HEHE" c={GOLD} pop={smooth(lt, 0, 0.25)} /></> } as S3)],
    // ---------- 2: dez lâmpadas
    [L[2], (lt) => ({ cam: FACADE(H_CAIO, lt, 2.2), node: <><Rua mood="day" t={t} n={{ [H_CAIO]: 10 }} signs={[H_CAIO]} /><Label p={[HX(H_CAIO), 5.0, FRONT + 0.4]} txt="10 LÂMPADAS" bg={GOLD} fg="#111" s={[3.6, 0.8]} size={84} /></> } as S3)],
    [W(2, 7), (lt) => ({ flash: Math.max(0, 0.25 - Math.abs(t - W(2, 8)) * 2), cam: FACADE(H_CAIO, lt, 2, -0.8), node: <><Rua mood="day" t={t} n={{ [H_CAIO]: t < W(2, 8) ? 10 : 9 }} signs={[H_CAIO]} ev={{ k: H_CAIO, i: 9, lt: t - W(2, 8), on: false }} /><P look={CAIO} pos={[HX(H_CAIO) - 1.2, 0, FRONT + 2.2]} expr={t < W(2, 8) ? "talk" : "shocked"} /></> } as S3)],
    // ---------- 3: Osmar, dieta, pastel
    [L[3], (lt) => { const O = V3(HX(H_OSMAR) + 0.6, 0, FRONT + 2.8); return { cam: cu(lt, 1.8, O, 0.2, 3.2, 3.1, 40), node: <><Rua mood="day" t={t} signs={[H_OSMAR]} walkers={1} /><P look={OSMAR} pos={O} expr="smug" mouth={Math.abs(Math.sin(t * 10)) * 0.4} armR={-1.3} /><Bubble p={[O[0] + 0.7, 4.15, O[2] + 0.4]} s={0.5} word="DIETA" c="#3fa34d" pop={smooth(lt, 0, 0.25)} /></> } as S3; }],
    [W(3, 8), (lt) => { const O = V3(HX(H_OSMAR) + 0.6, 0, FRONT + 2.8); return { cam: cu(lt, 1.2, O, -0.25, 2.8, 3.1, 38), node: <><Rua mood="day" t={t} signs={[H_OSMAR]} /><P look={OSMAR} pos={O} rotY={-0.2} expr="happy" mouth={Math.abs(Math.sin(t * 7)) * 0.6} armR={-1.9} /><Pastel p={[O[0] - 0.55, 2.65, O[2] + 0.75]} /><Pastel p={[O[0] + 0.9, 1.7, O[2] + 0.5]} /></> } as S3; }],
    [W(3, 13), (lt) => ({ cam: FACADE(H_OSMAR, lt, 1.2), node: <><Rua mood="day" t={t} n={{ [H_OSMAR]: lt < 0.15 ? 8 : 7 }} signs={[H_OSMAR]} ev={{ k: H_OSMAR, i: 7, lt: lt - 0.15, on: false }} /></> } as S3)],
    // ---------- 4: Célia, 29 anos
    [L[4], (lt) => { const O = V3(HX(H_CELIA) - 0.6, 0, FRONT + 2.8); return { cam: cu(lt, 2, O, 0.15, 3.2, 3.1, 40), node: <><Rua mood="day" t={t} n={{ [H_CELIA]: 4 }} /><P look={CELIA} pos={O} expr="smug" mouth={Math.abs(Math.sin(t * 9)) * 0.4} armR={-1.3} armL={-1.3} /><Cake p={[O[0] + 0.1, 1.65, O[2] + 0.9]} /></> } as S3; }],
    [W(4, 10), (lt) => { const O = V3(HX(H_CELIA) - 0.6, 0, FRONT + 2.8); return { cam: cu(lt, 1.2, O, -0.3, 2.9, 3.5, 42, -0.03), node: <><Rua mood="day" t={t} n={{ [H_CELIA]: 4 }} /><P look={CELIA} pos={O} rotY={-0.2} expr="smug" sweat /><Label p={[O[0] + 0.3, 4.75, O[2] + 0.2]} txt="HÁ 20 ANOS" bg="#e06b8b" s={[2.4, 0.7]} size={84} /></> } as S3; }],
    [W(4, 13), (lt) => ({ cam: FACADE(H_CELIA, lt, 1.6), node: <><Rua mood="day" t={t} n={{ [H_CELIA]: lt < 0.2 ? 4 : 3 }} signs={[H_CELIA]} ev={{ k: H_CELIA, i: 3, lt: lt - 0.2, on: false }} /><P look={CELIA} pos={[HX(H_CELIA) + 1.4, 0, FRONT + 2.4]} rotY={-0.3} expr="shocked" /></> } as S3)],
    // ---------- 5: Caio, cachorro
    [L[5], (lt) => { const O = V3(HX(H_CAIO) - 0.8, 0, FRONT + 2.8); return { cam: cu(lt, 2, O, 0.15, 3.2, 3.1, 40), node: <><Rua mood="day" t={t} n={{ [H_CAIO]: 9 }} /><P look={CAIO} pos={O} expr="talk" mouth={Math.abs(Math.sin(t * 10)) * 0.4} armR={-1.4} /><Bubble p={[O[0] + 0.7, 4.15, O[2] + 0.4]} s={0.5} word="AU AU?" c="#c0623a" pop={smooth(lt, 0, 0.25)} /></> } as S3; }],
    [W(5, 9), (lt) => ({ cam: glide(lt, 1.6, [HX(H_CAIO) + 2.6, 2.4, 2.4], [HX(H_CAIO) + 2.2, 2.3, 1.6], [HX(H_CAIO) + 1.4, 1.0, FRONT + 2.0], [HX(H_CAIO) + 1.4, 1.0, FRONT + 2.0], 40), node: <><Rua mood="day" t={t} n={{ [H_CAIO]: 9 }} /><DogHouse p={[HX(H_CAIO) + 1.4, 0, FRONT + 1.8]} /><Label p={[HX(H_CAIO) + 1.4, 3.0, FRONT + 1.8]} txt="VAZIA" bg="#ffffff" fg="#c0392b" s={[1.8, 0.7]} size={100} /></> } as S3)],
    [W(5, 13), (lt) => ({ cam: FACADE(H_CAIO, lt, 0.8), node: <><Rua mood="day" t={t} n={{ [H_CAIO]: lt < 0.12 ? 9 : 8 }} signs={[H_CAIO]} ev={{ k: H_CAIO, i: 8, lt: lt - 0.12, on: false }} /></> } as S3)],
    // ---------- 6: Nestor ronca
    [L[6], (lt) => ({ cam: glide(lt, 1.6, [HX(H_NESTOR) + 1.6, 4.6, 4.6], [HX(H_NESTOR) + 1.2, 4.5, 3.8], [HX(H_NESTOR), 3.6, FRONT + 2.2], [HX(H_NESTOR), 3.6, FRONT + 2.2], 46), node: <><Rua mood="day" t={t} n={{ [H_NESTOR]: 7 }} /><Hammock p={[HX(H_NESTOR), 0, FRONT + 2.2]} /><P look={NESTOR} pos={[HX(H_NESTOR) - 0.5, 1.3, FRONT + 2.2]} rotY={0.3} expr="neutral" mouth={0.5 + Math.sin(t * 4) * 0.25} /><Label p={[HX(H_NESTOR) + 1.2, 4.4 + Math.sin(t * 3) * 0.15, FRONT + 2.2]} txt="ZZZ" bg="#5a9ad8" s={[1.6, 0.7]} size={100} /></> } as S3)],
    [W(6, 8), (lt) => ({ cam: FACADE(H_NESTOR, lt, 1.2), node: <><Rua mood="day" t={t} n={{ [H_NESTOR]: t < W(6, 8) + 0.1 ? 7 : t < W(6, 9) + 0.05 ? 6 : 5 }} signs={[H_NESTOR]} ev={{ k: H_NESTOR, i: t < W(6, 9) + 0.05 ? 6 : 5, lt: t < W(6, 9) + 0.05 ? t - W(6, 8) - 0.1 : t - W(6, 9) - 0.05, on: false }} /></> } as S3)],
    // ---------- 7: a minha casa, dez
    [L[7], (lt) => ({ cam: glide(lt, 1.6, [XT + 9, 5, 10], [XT + 6, 4.4, 8], [XT + 2, 3, FRONT], [XT, 3, FRONT], 46), node: <><Rua mood="day" t={t} signs={[H_TEO]} walkers={3} /><P look={TEO} pos={T0} rotY={0.4} expr="happy" armR={-2.6} /></> } as S3)],
    [W(7, 4), (lt) => ({ glow: "rgba(255,210,31,0.18)", cam: FACADE(H_TEO, lt, 1.8), node: <><Rua mood="day" t={t} signs={[H_TEO]} ev={{ k: H_TEO, i: 9, lt: lt * 0.8, on: true }} /><Label p={[XT, 5.0, FRONT + 0.4]} txt="SEMPRE 10" bg={GOLD} fg="#111" s={[3.2, 0.8]} size={90} /></> } as S3)],
    // ---------- 8: escovei os dentes
    [L[8], (lt) => ({ cam: cu(lt, 1.8, T0, 0.2, 3.1, 3.1, 40), node: <><Rua mood="day" t={t} signs={[H_TEO]} /><P look={TEO} pos={T0} expr="smug" mouth={say(8)} armR={-1.9} /><IBox size={[0.12, 0.8, 0.12]} color="#3fa3ff" position={[XT + 0.55, 2.8, T0[2] + 0.55]} r={0.03} ink={0.02} /><Bubble p={[XT + 0.7, 4.15, T0[2] + 0.4]} s={0.5} word="ESCOVEI" c="#3aa8ff" pop={smooth(lt, 0, 0.25)} /></> } as S3)],
    [W(8, 5), (lt) => ({ cam: glide(lt, 1.6, [XT - 2.2, 3.4, 4.4], [XT - 1.6, 3.4, 3.6], [XT, 3.0, FRONT + 1], [XT, 3.1, FRONT + 1], 44), node: <><Rua mood="day" t={t} signs={[H_TEO]} /><P look={TEO} pos={T0} rotY={-0.3} expr="happy" armR={-2.4} armL={-2.4} /><Label p={[XT - 2.2, 5.0, FRONT + 0.4]} txt="NADA!" bg={GOLD} fg="#111" s={[2.2, 0.8]} size={100} /></> } as S3)],
    // ---------- 9-10: Bia
    [L[9], (lt) => ({ cam: glide(lt, 1.8, [XT + 3, 3.4, 8.4], [XT + 2, 3.3, 7.2], [XT + 0.8, 2.6, FRONT + 3], [XT + 0.8, 2.6, FRONT + 3], 42), node: <><Rua mood="day" t={t} signs={[H_TEO]} walkers={2} /><P look={TEO} pos={T0} rotY={0.5} expr="smug" /><P look={BIA} pos={[XT + 2.2, 0, T0[2] + 0.2]} rotY={-0.5} expr="smile" /></> } as S3)],
    [L[10], (lt) => { const B = V3(XT + 2.2, 0, T0[2] + 0.2); return { cam: cu(lt, 1.2, B, -0.2, 2.9, 3.1, 38), node: <><Rua mood="day" t={t} signs={[H_TEO]} /><P look={BIA} pos={B} rotY={-0.3} expr="angry" mouth={say(10)} armR={-1.0} armL={-1.0} /></> } as S3; }],
    // ---------- 11-12: coisa estranha, mãe na varanda
    [L[11], (lt) => ({ cam: glide(lt, 1.8, [XT + 1, 3.6, 9], [XT + 0.6, 3.6, 6.6], [XT, 3.6, FRONT], [XT, 3.6, FRONT], 44), node: <><Rua mood="night" t={t} signs={[H_TEO]} /></> } as S3)],
    [L[12], (lt) => ({ cam: glide(lt, 1.8, [XT - 6, 2.6, 3], [XT - 5, 2.8, 2.2], [XT, 2.6, FRONT + 1.4], [XT, 2.8, FRONT + 1.4], 42), node: <><Rua mood="night" t={t} signs={[H_TEO]} /><P look={MAE} pos={[XT + 0.6, 0.9, FRONT + 1.0]} rotY={Math.PI * 0.95} expr="smile" /><P look={TEO} pos={[XT - 4.2, 0, FRONT + 2.4]} rotY={1.2} expr="shocked" scale={0.92} /></> } as S3)],
    [W(12, 6), (lt) => { const M = V3(XT + 0.6, 0.9, FRONT + 1.0); return { cam: glide(lt, 1.8, [XT + 0.6, 3.4, 3.6], [XT + 0.4, 3.3, 2.6], [XT, 2.9, FRONT + 1], [XT, 2.9, FRONT + 1], 46), node: <><Rua mood="night" t={t} signs={[H_TEO]} /><P look={MAE} pos={M} rotY={Math.PI * 0.92} expr="talk" mouth={Math.abs(Math.sin(t * 8)) * 0.25} armR={-1.2} /><Label p={[XT - 1.6, 5.2, FRONT + 0.4]} txt="psiu..." bg="#7a58a8" s={[1.8, 0.7]} size={90} /></> } as S3; }],
    // ---------- 13-14: toda manhã
    [L[13], (lt) => ({ cam: glide(lt, 1.2, [3, 3.4, 9], [2.4, 3.3, 8], [0, 2.6, -1], [0, 2.6, -1], 44), node: <><Kitchen morning /><P look={MAE} pos={[-1.2, 0, -1]} rotY={0.5} expr="smile" /><P look={TEO} pos={[1.6, 0, 0.4]} rotY={-0.6} expr="smile" scale={0.92} /></> } as S3)],
    [L[14], (lt) => ({ cam: cu(lt, 1.6, [-1.2, 0, -1], 0.35, 3.0, 3.1, 36), node: <><Kitchen morning /><P look={MAE} pos={[-1.2, 0, -1]} rotY={0.5} expr="smile" mouth={say(14)} /><P look={TEO} pos={[1.6, 0, 0.4]} rotY={-0.6} expr="smile" scale={0.92} /></> } as S3)],
    [W(14, 3), (lt) => ({ cam: cu(lt, 1.6, [0.2, 0, -0.3], -0.2, 2.9, 3.1, 38), node: <><Kitchen morning /><P look={MAE} pos={[-0.6, 0, -0.6]} rotY={0.7} expr="happy" mouth={say(14)} armR={-1.5} /><P look={TEO} pos={[0.9, 0, -0.1]} rotY={-0.7} expr="happy" scale={0.92} /></> } as S3)],
    // ---------- 15-16: dezembro, Festa das Luzes, árvore
    [L[15], (lt) => ({ cam: glide(lt, 1.6, [0.6, 4.2, 5.2], [0.6, 4.2, 4.2], [0.6, 4.1, -4], [0.6, 4.1, -4], 46), node: <><Kitchen morning /><Label p={[0.6, 4.6, -3.9]} txt="DEZEMBRO" bg="#c0392b" fg="#fff" s={[3.4, 1.0]} size={96} /><Label p={[0.6, 3.4, -3.9]} txt="SÁB: FESTA" bg="#ffffff" fg="#c0392b" s={[3.4, 0.8]} size={84} /></> } as S3)],
    [W(15, 3), (lt) => ({ cam: glide(lt, 1.6, [2, 9, 15], [4, 8, 14], [12, 5, 0], [14, 6, 0], 50), node: <>{night({ walkers: 4 })}</> } as S3)],
    [L[16], (lt) => ({ cam: glide(lt, 1.6, [TREE_P[0] - 2, 4, 14], [TREE_P[0] - 1, 6, 12.5], [TREE_P[0], 6, TREE_P[2]], [TREE_P[0], 8, TREE_P[2]], 52), node: <>{night()}<Label p={[TREE_P[0] - 4.8, 10, TREE_P[2] + 2]} txt="APAGADA" bg="#3a3a44" s={[3, 0.8]} size={84} /></> } as S3)],
    [W(16, 6), (lt) => ({ cam: glide(lt, 2.2, [-14, 5, 8], [-6, 5, 7], [-14, 3.4, FRONT], [-4, 3.4, FRONT], 46), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10 }} tree={0} festa /><Label p={[-10 + lt * 3, 6.2, FRONT + 0.6]} txt="TODAS ACESAS" bg={GOLD} fg="#111" s={[3.6, 0.8]} size={80} /></> } as S3)],
    // ---------- 17: mãe viajou
    [L[17], (lt) => ({ cam: glide(lt, 2, [XT + 6, 3.4, 9], [XT + 5, 3.3, 8], [XT + 2, 2.4, 0], [XT + 3, 2.4, 0], 44), node: <><Rua mood="day" t={t} signs={[H_TEO]} /><P look={MAE} pos={[XT + 2 + lt * 1.4, 0, 1.4]} rotY={Math.PI / 2} walk={t * 9} expr="happy" armL={-2.6} /><Suitcase p={[XT + 2.8 + lt * 1.4, 0, 1.8]} /><P look={TEO} pos={[XT - 0.4, 0, FRONT + 3]} rotY={0.6} expr="smile" armR={-2.6 + Math.sin(t * 8) * 0.3} /><Label p={[XT + 7, 4.4, 1]} txt="CASA DA VÓ →" bg="#ffffff" fg="#7a58a8" s={[3.4, 0.8]} size={76} /></> } as S3)],
    [W(17, 3), (lt) => ({ cam: cu(lt, 1.4, V3(XT - 0.4, 0, FRONT + 3), -0.5, 3.0, 3.1, 40), node: <><Rua mood="day" t={t} signs={[H_TEO]} /><P look={TEO} pos={[XT - 0.4, 0, FRONT + 3]} rotY={0.6} expr="smile" armR={-2.6 + Math.sin(t * 8) * 0.3} /><Label p={[XT - 1.6, 4.6, FRONT + 1.2]} txt="3 DIAS" bg="#7a58a8" s={[2.2, 0.8]} size={100} /></> } as S3)],
    // ---------- 18: segunda, lição
    [L[18], (lt) => ({ cam: cu(lt, 1.8, [0, 0, 0], 0.2, 3.2, 3.1, 40), node: <><Yard t={t} /><P look={TEO} pos={[0, 0, 0]} expr="smug" mouth={say(18)} armR={-1.3} /><IBox size={[0.7, 0.9, 0.12]} color="#5aa0e0" position={[0.5, 2.2, 0.6]} r={0.04} ink={0.03} /><Bubble p={[0.7, 4.15, 0.4]} s={0.5} word="FIZ!" c="#3aa8ff" pop={smooth(lt, 0, 0.25)} /><Label p={[-0.5, 4.3, -1]} txt="SEGUNDA" bg="#2f6db3" s={[2.8, 0.8]} size={90} /></> } as S3)],
    [W(18, 6), (lt) => ({ cam: FACADE(H_TEO, lt, 1.2), node: <><Rua mood="day" t={t} n={{ [H_TEO]: lt < 0.12 ? 10 : 9 }} signs={[H_TEO]} ev={{ k: H_TEO, i: 9, lt: lt - 0.12, on: false }} /><Label p={[XT, 5.0, FRONT + 0.4]} txt="PUF!" bg="#8a8a94" s={[1.8, 0.8]} size={110} /></> } as S3)],
    // ---------- 19: terça, skate
    [L[19], (lt) => ({ cam: glide(lt, 2, [XT + 3.4, 3.2, 7], [XT + 2.4, 3.1, 6], [XT + 1, 2.2, FRONT + 3], [XT + 1, 2.2, FRONT + 3], 44), node: <><Rua mood="day" t={t} n={{ [H_TEO]: 9 }} /><P look={TEO} pos={T0} rotY={0.5} expr="smug" mouth={say(19)} /><P look={CAIO} pos={[XT + 2.2, 0, T0[2] + 0.3]} rotY={-0.5} expr="happy" /><Skate p={[XT + 0.8, 0.25, T0[2] + 0.9]} /><Bubble p={[XT + 0.2, 4.3, T0[2] + 0.4]} s={0.6} word="SEI!" c="#e0543a" pop={smooth(lt, 0.6, 0.85)} /><Label p={[XT - 2.4, 5.2, FRONT + 0.5]} txt="TERÇA" bg="#e0543a" s={[2.4, 0.8]} size={90} /></> } as S3)],
    [W(19, 9), (lt) => ({ cam: FACADE(H_TEO, lt, 1.0, 0.6), node: <><Rua mood="day" t={t} n={{ [H_TEO]: lt < 0.08 ? 9 : 8 }} signs={[H_TEO]} ev={{ k: H_TEO, i: 8, lt: lt - 0.08, on: false }} /></> } as S3)],
    // ---------- 20: quarta, gol
    [L[20], (lt) => { const bx = lerp(-1, 0.5, smooth(lt, 0, 0.8)); const bz = lerp(4, -6.4, smooth(lt, 0, 0.8)); return { cam: glide(lt, 2, [5, 3.4, 9], [3.6, 3.2, 8], [0, 1.6, -4], [0, 1.6, -4], 46), node: <><Yard t={t} /><Goal p={[0.5, 0, -6.6]} /><Ball p={[bx, 0.35 + Math.sin(smooth(lt, 0, 0.8) * Math.PI) * 1.2, bz]} /><P look={BIA} pos={[-1.6, 0, 4.4]} rotY={Math.PI * 0.9} expr="happy" armR={lt > 0.8 ? -2.6 : 0} /><P look={TEO} pos={[2.6, 0, 3]} rotY={-0.5} expr="happy" armR={lt > 0.9 ? -2.8 : 0} armL={lt > 0.9 ? -2.8 : 0} /><Label p={[-3.2, 5.4, -4]} txt="QUARTA" bg="#3fa34d" s={[2.6, 0.8]} size={90} /><Bubble p={[3.6, 4.3, 3]} s={0.6} word="MEU!" c={GOLD} pop={smooth(lt, 1.0, 1.25)} /></> } as S3; }],
    [W(20, 9), (lt) => ({ cam: cu(lt, 1.2, [-0.4, 0, 2.6], 0.25, 3.0, 3.1, 40), node: <><Yard t={t} /><P look={BIA} pos={[-1.2, 0, 2.6]} rotY={0.6} expr="angry" armR={-1.0} armL={-1.0} /><P look={TEO} pos={[1.0, 0, 2.4]} rotY={-0.6} expr="smug" /></> } as S3)],
    [W(20, 12), (lt) => ({ cam: FACADE(H_TEO, lt, 0.8, -0.6), node: <><Rua mood="day" t={t} n={{ [H_TEO]: lt < 0.08 ? 8 : 7 }} signs={[H_TEO]} ev={{ k: H_TEO, i: 7, lt: lt - 0.08, on: false }} /></> } as S3)],
    [L[21], (lt) => { const B = V3(0, 0, 0); return { cam: cu(lt, 1.2, B, 0.2, 2.8, 3.1, 38, 0.03), node: <><Yard t={t} /><P look={BIA} pos={B} rotY={0.2} expr="angry" mouth={say(21)} armR={-1.0} armL={-1.0} /></> } as S3; }],
    // ---------- 22-23: sábado, uma luz, árvore apagada
    [L[22], (lt) => ({ cam: glide(lt, 2, [-2, 8, 15], [1, 7, 13.5], [6, 3, -2], [8, 3.4, -2], 50), node: <>{night({ walkers: 4 })}<Crowd t={t} expr="happy" /></> } as S3)],
    [W(22, 5), (lt) => ({ tint: "rgba(10,10,40,0.18)", cam: FACADE(H_TEO, lt, 2.4), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 1 }} signs={[H_TEO]} tree={0} festa /><Label p={[XT, 5.1, FRONT + 0.4]} txt="SÓ 1" bg="#e0543a" s={[2, 0.8]} size={110} /></> } as S3)],
    [L[23], (lt) => ({ tint: "rgba(10,10,40,0.18)", cam: glide(lt, 1.4, [TREE_P[0] - 4, 3, 13], [TREE_P[0] - 3.4, 3.6, 12], [TREE_P[0], 7, TREE_P[2]], [TREE_P[0], 7.4, TREE_P[2]], 52), node: <>{night()}<Crowd t={t} expr="worried" /></> } as S3)],
    [W(23, 3), (lt) => ({ tint: "rgba(10,10,40,0.15)", cam: glide(lt, 1.6, [XT - 1.8, 4.6, FRONT + 0.8], [XT - 1.8, 4.4, FRONT + 0.4], [XT - 1, 2.0, 6], [XT - 0.6, 2.0, 6], 52), node: <>{night()}<Crowd t={t} expr="shocked" /><P look={TEO} pos={[XT + 0.6, 0, FRONT + 2.6]} rotY={0.3} expr="worried" /></> } as S3)],
    // ---------- 24-26: liguei pra mãe, segredo
    [L[24], (lt) => ({ tint: "rgba(10,10,40,0.12)", cam: cu(lt, 1.4, T0, 0.2, 3.0, 3.1, 40), node: <>{night()}<P look={TEO} pos={T0} expr="worried" mouth={say(24)} armR={-2.2} /><Phone p={[XT - 0.5, 3.15, T0[2] + 0.5]} /></> } as S3)],
    [W(24, 5), (lt) => ({ cam: cu(lt, 1.4, [-1.2, 0, -1], 0.3, 3.0, 3.1, 38), node: <><Kitchen /><P look={MAE} pos={[-1.2, 0, -1]} rotY={0.4} expr="worried" armR={-2.2} /><Phone p={[-1.75, 3.15, -0.5]} /><Label p={[1.6, 4.6, -3.9]} txt="CASA DA VÓ" bg="#ffffff" fg="#7a58a8" s={[3.2, 0.8]} size={76} /></> } as S3)],
    [L[25], (lt) => ({ cam: cu(lt, 2, [-1.2, 0, -1], 0.1, 2.8, 3.1, 36), node: <><Kitchen /><P look={MAE} pos={[-1.2, 0, -1]} rotY={0.2} expr="smile" mouth={say(25)} armR={-2.2} /><Phone p={[-1.75, 3.15, -0.5]} /></> } as S3)],
    [W(25, 7), (lt) => { const k = Math.floor(smooth(lt, 0, 2) * 4); return { tint: "rgba(120,80,20,0.18)", cam: glide(lt, 2, [XT - 0.6, 3.6, 3.8], [XT - 0.4, 3.5, 2.8], [XT, 3.0, FRONT + 1], [XT, 3.0, FRONT + 1], 46), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 6 + k }} signs={[H_TEO]} ev={{ k: H_TEO, i: 5 + k, lt: (smooth(lt, 0, 2) * 4) % 1, on: true }} /><P look={MAE} pos={[XT + 0.6, 0.9, FRONT + 1.0]} rotY={Math.PI * 0.92} expr="talk" mouth={Math.abs(Math.sin(t * 8)) * 0.3} armR={-1.2} /></> } as S3; }],
    [L[26], (lt) => ({ cam: FACADE(H_TEO, lt, 0.9), node: <><Rua mood="day" t={t} n={{ [H_TEO]: lt < 0.1 ? 10 : 9 }} signs={[H_TEO]} ev={{ k: H_TEO, i: 9, lt: lt - 0.1, on: false }} /><P look={TEO} pos={[XT + 1.4, 0, FRONT + 2.4]} rotY={-0.2} expr="smug" /></> } as S3)],
    [W(26, 4), (lt) => ({ tint: "rgba(120,80,20,0.15)", cam: FACADE(H_TEO, lt, 0.9, 0.6), node: <><Rua mood="night" t={t} n={{ [H_TEO]: lt < 0.1 ? 9 : 10 }} signs={[H_TEO]} ev={{ k: H_TEO, i: 9, lt: lt - 0.1, on: true }} /><P look={MAE} pos={[XT - 1.4, 0, FRONT + 2.2]} rotY={0.2} expr="smile" /></> } as S3)],
    // ---------- 27: mentira apaga, verdade acende, sobe a escada
    [L[27], (lt) => ({ tint: "rgba(10,10,40,0.12)", cam: FACADE(H_TEO, lt, 1.2), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 1 }} signs={[H_TEO]} tree={0} festa /><Label p={[XT, 5.1, FRONT + 0.4]} txt="MENTIRA = PUF" bg="#8a8a94" s={[3.6, 0.8]} size={80} /></> } as S3)],
    [W(27, 2), (lt) => ({ glow: "rgba(255,210,31,0.2)", cam: FACADE(H_TEO, lt, 1.2, 0.5), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 1 }} signs={[H_TEO]} tree={0} festa /><Label p={[XT, 5.1, FRONT + 0.4]} txt="VERDADE = PLIM" bg={GOLD} fg="#111" s={[3.6, 0.8]} size={80} /></> } as S3)],
    [W(27, 4), (lt) => { const y = smooth(lt, 0, 1.4) * 0.9; return { cam: glide(lt, 2.2, [XT + 1, 7.0, 11], [XT + 0.6, 6.2, 9.6], [XT, 1.8, FRONT + 1], [XT, 2.4, FRONT + 1], 48), node: <>{night()}<Crowd t={t} expr="worried" /><P look={TEO} pos={[XT, y, lerp(FRONT + 2.6, STEP[2], smooth(lt, 0, 1.4))]} rotY={lt < 1.4 ? Math.PI : 0} walk={lt < 1.4 ? t * 9 : null} expr="determined" /></> } as S3; }],
  ];
  // ---------- 28-41: as verdades (batidas)
  const truth = (line: number, k0: number, k1: number | null, a: number, expr: Expr, extra?: React.ReactNode) => {
    list.push([k0 === 0 ? L[line] : W(line, k0), (lt) => ({ glow: "rgba(255,210,31,0.12)", cam: cu(lt, 0.9, STEP, a, 2.9, 3.1, 40, shake(t, k0 === 0 ? L[line] : W(line, k0), 0.06)), node: <>{night()}<P look={TEO} pos={STEP} rotY={a * 0.6} expr={expr} mouth={say(line)} armR={-2.2} armL={-0.6} />{extra}</> }) as S3]);
    if (k1 !== null) list.push([W(line, k1), (lt) => {
      const n = teoN(t);
      return { glow: "rgba(255,210,31,0.22)", flash: Math.max(0, 0.35 - lt * 1.5), cam: FACADE(H_TEO, lt, 1.2, (n % 2) * 0.8 - 0.4), node: <><Rua mood="night" t={t} n={{ [H_TEO]: n }} signs={[H_TEO]} tree={0} festa ev={{ k: H_TEO, i: n - 1, lt: lt * 1.2, on: true }} /><Label p={[XT, 5.1, FRONT + 0.4]} txt="PLIM!" bg={GOLD} fg="#111" s={[2.2, 0.8]} size={110} /></> } as S3;
    }]);
  };
  const plim = (line: number, react?: (lt: number) => S3, kr?: number) => {
    list.push([L[line], (lt) => {
      const n = teoN(t);
      return { glow: "rgba(255,210,31,0.22)", flash: Math.max(0, 0.35 - lt * 1.5), cam: FACADE(H_TEO, lt, 1.2, (n % 2) * 0.8 - 0.4), node: <><Rua mood="night" t={t} n={{ [H_TEO]: n }} signs={[H_TEO]} tree={0} festa ev={{ k: H_TEO, i: n - 1, lt: lt * 1.2, on: true }} /><Label p={[XT, 5.1, FRONT + 0.4]} txt="PLIM!" bg={GOLD} fg="#111" s={[2.2, 0.8]} size={110} /></> } as S3;
    }]);
    if (react && kr !== undefined) list.push([W(line, kr), react]);
  };
  const reactC = (lk: Look, p: [number, number, number], expr: Expr, a = 0, extra?: React.ReactNode) => (lt: number) => ({ cam: cu(lt, 1.2, p, a, 3.0, 3.1, 40), node: <>{night()}<P look={lk} pos={p} rotY={a * 0.8} expr={expr} bob={expr === "happy" ? Math.abs(Math.sin(t * 9)) * 0.15 : 0} />{extra}</> }) as S3;
  truth(28, 0, null, 0.25, "determined");
  plim(29, reactC(TEO, STEP, "happy", -0.2), 1);
  truth(30, 0, null, -0.3, "determined", <Skate p={[XT + 1.2, 1.5, STEP[2] + 0.6]} rot={0.3} />);
  plim(31, reactC(CAIO, [-1, 0, 5.4], "happy", 0.3, <Skate p={[-0.3, 0.25, 6.2]} />), 1);
  truth(32, 0, null, 0.3, "determined");
  list.push([L[33], (lt) => ({ cam: cu(lt, 1.2, [-5.6, 0, 4.4], 0.3, 2.9, 3.1, 38), node: <>{night()}<P look={BIA} pos={[-5.6, 0, 4.4]} rotY={0.3} expr="happy" mouth={say(33)} armR={-2.6} /></> }) as S3]);
  plim(34);
  truth(35, 0, 4, -0.25, "determined");
  truth(36, 0, 5, 0.3, "cry", undefined);
  list.push([W(36, 6), reactC(OSMAR, [-9, 0, 3.2], "happy", 0.4)]);
  truth(37, 0, 4, -0.3, "worried");
  truth(38, 0, 6, 0.25, "smug");
  list.push([W(38, 7), reactC(CELIA, [2.2, 0, 3.6], "shocked", -0.3, <Label p={[2.5, 4.3, 3.6]} txt="MEU PUDIM!" bg="#e06b8b" s={[2.4, 0.7]} size={80} />)]);
  // ---------- 39-41: a verdade mais difícil
  list.push([L[39], (lt) => ({ cam: cu(lt, 1.4, STEP, 0, 3.0 - smooth(lt, 0, 1.4) * 0.3, 3.1, 36), node: <>{night()}<P look={TEO} pos={STEP} expr="worried" mouth={say(39)} /></> }) as S3]);
  list.push([L[40], (lt) => ({ cam: cu(lt, 1.6, STEP, 0.15, 2.7, 3.1, 34), node: <>{night()}<P look={TEO} pos={STEP} expr="cry" tears mouth={say(40)} /></> }) as S3]);
  list.push([W(40, 7), (lt) => ({ cam: glide(lt, 1.4, [XT + 0.4, 3.0, FRONT + 1.4], [XT + 0.4, 3.0, FRONT + 1.0], [-4, 2.4, 5], [-3.4, 2.4, 5], 50), node: <>{night()}<Crowd t={t} expr="smile" /></> }) as S3]);
  plim(41);
  // ---------- 42-44: a mãe volta
  list.push([L[42], (lt) => ({ cam: glide(lt, 1.6, [XT + 0.4, 3.4, FRONT + 1.6], [XT + 0.4, 3.2, FRONT + 1.2], [-3, 2.4, 9], [-3, 2.4, 9], 46), node: <>{night()}<Crowd t={t} expr="shocked" hide={[2]} /><P look={MAE} pos={[-3.4, 0, 10.4 - smooth(lt, 0, 1.6) * 1.4]} rotY={Math.PI} walk={t * 8} expr="smile" /><Suitcase p={[-2.6, 0, 10.6 - smooth(lt, 0, 1.6) * 1.4]} /></> }) as S3]);
  list.push([L[43], (lt) => ({ cam: cu(lt, 1.6, [-3.4, 0, 9], Math.PI - 0.2, 3.0, 3.1, 38), node: <>{night()}<P look={MAE} pos={[-3.4, 0, 9]} rotY={Math.PI - 0.2} expr="happy" mouth={say(43)} /><Suitcase p={[-2.6, 0, 9.2]} /></> }) as S3]);
  list.push([W(43, 5), (lt) => ({ cam: glide(lt, 1.6, [XT + 2.5, 5.0, 0.4], [XT + 2.0, 4.8, 1.2], [-3.4, 2.4, 8], [-3.4, 2.4, 8], 50), node: <>{night()}<Crowd t={t} expr="happy" /><P look={MAE} pos={[-3.4, 0, 9]} rotY={Math.PI - 0.2} expr="happy" mouth={say(43)} armR={-2.2} /><Suitcase p={[-2.6, 0, 9.2]} /></> }) as S3]);
  list.push([L[44], (lt) => ({ cam: cu(lt, 0.9, STEP, -0.2, 2.8, 3.1, 38), node: <>{night()}<P look={TEO} pos={STEP} rotY={-0.2} expr="shocked" mouth={say(44)} /></> }) as S3]);
  list.push([W(44, 4), (lt) => ({ glow: "rgba(255,210,31,0.28)", flash: Math.max(0, 0.5 - lt * 2), cam: glide(lt, 1.6, [XT + 1, 4.4, 6], [XT + 0.8, 4.2, 4], [XT, 3.4, FRONT], [XT, 3.4, FRONT], 44), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10 }} signs={[H_TEO]} tree={0} festa ev={{ k: H_TEO, i: 9, lt: lt * 1.2, on: true }} /><Label p={[XT, 5.1, FRONT + 0.4]} txt="10!" bg={GOLD} fg="#111" s={[1.8, 0.8]} size={120} /></> }) as S3]);
  // ---------- 45: a árvore acende
  list.push([L[45], (lt) => ({ glow: "rgba(255,210,31,0.18)", cam: glide(lt, 1.6, [TREE_P[0] - 10, 6, 15], [TREE_P[0] - 8, 9, 14], [TREE_P[0], 6, TREE_P[2]], [TREE_P[0], 8, TREE_P[2]], 52), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10 }} signs={[H_TEO]} tree={smooth(lt, 0, 0.9)} festa fireworks={lt > 0.8} /><Crowd t={t} expr="happy" dance={lt > 0.8} /></> }) as S3]);
  // ---------- 46: abraço
  list.push([L[46], (lt) => ({ cam: glide(lt, 1.4, [XT + 6, 4.4, 14], [XT + 5, 4.2, 13.4], [XT - 0.5, 2.0, 4], [-2.6, 2.0, 8], 50), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10 }} tree={1} festa /><P look={TEO} pos={[lerp(XT, -2.2, smooth(lt, 0, 1.0)), 0, lerp(STEP[2] + 1, 8.4, smooth(lt, 0, 1.0))]} rotY={2.6} walk={t * 13} expr="happy" /><P look={MAE} pos={[-3.4, 0, 9]} rotY={0.4} expr="happy" armL={-1.4} armR={-1.4} /><Suitcase p={[-4.4, 0, 9.2]} /></> }) as S3]);
  list.push([W(46, 3), (lt) => ({ cam: glide(lt, 2, [-1.4, 4.0, 15.2], [-1.8, 3.9, 14.4], [-2.8, 3.1, 8.8], [-2.8, 3.2, 8.8], 50), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10 }} tree={1} festa fireworks /><P look={MAE} pos={[-3.4, 0, 8.6]} rotY={0.9} expr="happy" armL={-1.2} armR={-1.2} /><P look={TEO} pos={[-2.3, 0, 8.9]} rotY={-2.2} expr="cry" tears armL={-1.2} armR={-1.2} /><Suitcase p={[-4.4, 0, 9.2]} /></> }) as S3]);
  // ---------- 47: final em loop (mesmo enquadramento do começo, agora à noite e acesa)
  list.push([L[47], (lt) => ({ cam: glide(lt, 2.2, [XT + 12, 9, 15], [XT + 8, 7, 13], [XT + 4, 3, -2], [XT + 2, 3, -2], 50), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10, 1: 10, 3: 10, 8: 10, 10: 10 }} tree={1} festa fireworks /><Crowd t={t} expr="happy" dance /></> }) as S3]);
  list.push([W(47, 7), (lt) => ({ cam: glide(lt, 1.5, [XT + 2.5, 4.4, 9], [XT + 1.5, 4.1, 7.6], [XT - 2, 3.2, -4], [XT - 1, 3.2, -4], 50), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10 }} signs={[H_TEO]} tree={1} festa /><P look={TEO} pos={T0} expr="happy" mouth={say(47)} /><P look={MAE} pos={[XT - 1.8, 0, T0[2] - 0.3]} rotY={0.4} expr="happy" /><Suitcase p={[XT - 2.7, 0, T0[2] - 0.1]} /><P look={BIA} pos={[XT + 1.9, 0, T0[2] - 0.2]} rotY={-0.4} expr="happy" /></> }) as S3]);
  list.push([W(47, 12), (lt) => ({ cam: glide(lt, 3.2, [XT + 1.5, 4.1, 7.6], [XT + 4, 12, 20], [XT - 1, 3.2, -4], [XT + 2, 4, -4], 50), node: <><Rua mood="night" t={t} n={{ [H_TEO]: 10 }} signs={[H_TEO]} tree={1} festa fireworks /><P look={TEO} pos={T0} expr="happy" armR={-2.6} /><P look={MAE} pos={[XT - 1.8, 0, T0[2] - 0.3]} rotY={0.4} expr="happy" armL={-2.4} /><P look={BIA} pos={[XT + 1.9, 0, T0[2] - 0.2]} rotY={-0.4} expr="happy" armR={-2.4} /></> }) as S3]);
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  return { ...r, kind: "3d" };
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
const HOT = /cidade|mentira|luz|luzes|minha\b|nenhuma|muito|dez|lâmpadas|osmar|dieta|pastel|célia|vinte|três|caio|cachorro|nestor|ronca|sempre|escovei|nada|bia|lorota|estranha|noite|varanda|filho|comigo|dezembro|festa|árvore|acesas|semana|vó|lição|skate|gol|uma|olhando|segredo|difícil|apagava|verdade|acende|gritei|reto|dentes|escuro|pudim|nunca|mãe|fundo|saudade|gigante|inteira|abracei|mala|apaga/i;
const BIG: Record<string, string> = { PUF: "#c8c8d4", PLIM: GOLD, DUAS: "#ffffff", TRÊS: "#ffffff", QUATRO: "#ffffff", CINCO: "#ffffff", SEIS: "#ffffff", SETE: "#ffffff", OITO: "#ffffff", NOVE: "#ffffff", DEZ: GOLD };
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const clean = (w: string) => w.replace(/[,.:!?]+$/, "").toUpperCase();
  const big = g.words.some((w) => BIG[clean(w.w)]) && g.words[0].line >= 2;
  const pop = 1 + (big ? 0.3 : 0.14) * (1 - smooth(t, g.s, g.s + 0.12));
  const hotIdx = g.words.findIndex((w) => HOT.test(w.w));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 640, padding: "0 60px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: big ? 140 : 96, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
        {g.words.map((w, i) => (
          <span key={i} style={{ color: BIG[clean(w.w)] && big ? (clean(w.w) === "PLIM" || clean(w.w) === "DEZ" ? GOLD : clean(w.w) === "PUF" ? "#c8c8d4" : "#ffd400") : i === hotIdx ? "#ffd400" : "white" }}>
            {w.w.replace(/[,.:]+$/, "")}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Mentira: React.FC = () => {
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
