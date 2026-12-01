import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Img, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, BENTO, Look, Robot, toon, gradient, Cam } from "../Scene";
import { drawFace, Expr, stoneTex } from "../tex";
import timing from "./rosto_timing.json";
import amp from "./rosto_amp.json";

// ================= helpers =================
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const ROSTO_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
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
const photoTex = (key: string, heads: Head[], bg = "#9fd0ff", label?: string) =>
  canvasTex("photo" + key, 512, 400, (g) => {
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, 512, 400);
    g.fillStyle = bg;
    g.fillRect(22, 22, 468, 300);
    const n = heads.length;
    heads.forEach((h, i) => drawHead(g, 22 + (468 / (n + 1)) * (i + 1), 170, Math.min(120, 380 / n), h));
    if (label) {
      g.fillStyle = "#333";
      g.font = "700 40px Poppins";
      g.textAlign = "center";
      g.fillText(label, 256, 370);
    }
  });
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
const watchTex = (n: string) =>
  canvasTex("watch" + n, 256, 256, (g) => {
    g.fillStyle = "#0b1622";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#33e1ff";
    g.font = "900 200px Montserrat, Poppins";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(n, 128, 140);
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
const Shop: React.FC<{ kind: "bakery" | "clocks" | "school" }> = ({ kind }) => {
  if (kind === "school")
    return (
      <Interior wall="#d8e8d0" floor="#c09060" window={false}>
        <IBox size={[8, 3.2, 0.2]} color="#2f5a3f" position={[0, 4.4, -3.85]} ink={0.06} />
        <IBox size={[2.2, 0.16, 1.4]} color="#d8a060" position={[0, 1.6, 0.5]} ink={0.04} />
        <IBox size={[0.18, 1.6, 0.18]} color="#555" position={[-0.9, 0.8, 0.5]} ink={0.03} />
        <IBox size={[0.18, 1.6, 0.18]} color="#555" position={[0.9, 0.8, 0.5]} ink={0.03} />
      </Interior>
    );
  if (kind === "bakery")
    return (
      <Interior wall="#f8d8e0" floor="#e8c8a0">
        <IBox size={[7, 1.8, 1.6]} color="#f4f1ea" position={[0, 0.9, -0.6]} ink={0.05} />
        <IBox size={[7.1, 0.2, 1.7]} color="#d87ab0" position={[0, 1.85, -0.6]} ink={0.03} />
        {[-2.4, -0.8, 0.8, 2.4].map((x, i) => (
          <IBox key={x} size={[0.9, 0.6, 0.9]} color={["#f2c45a", "#e8735a", "#9b7ad8", "#6fbf8f"][i]} position={[x, 4.2, -3.6]} r={0.2} ink={0.04} />
        ))}
      </Interior>
    );
  return (
    <Interior wall="#7a5230" floor="#5a3a20" window={false}>
      {Array.from({ length: 24 }).map((_, i) => {
        const x = -6 + (i % 8) * 1.7;
        const y = 2.6 + Math.floor(i / 8) * 2;
        return (
          <group key={i} position={[x, y, -3.85]}>
            <mesh>
              <circleGeometry args={[0.62, 24]} />
              <meshToonMaterial color={["#f4efe6", "#f2c45a", "#e8c8a0"][i % 3]} gradientMap={gradient()} />
            </mesh>
            <mesh position={[0, 0, 0.02]} rotation={[0, 0, -(i * 0.7)]}>
              <planeGeometry args={[0.06, 0.5]} />
              <meshBasicMaterial color="#1a1016" />
            </mesh>
          </group>
        );
      })}
      <IBox size={[6, 1.6, 1.4]} color="#4a2e18" position={[0, 0.8, 0.4]} ink={0.05} />
    </Interior>
  );
};
const PhotoFrame: React.FC<{ tex: THREE.Texture; p: [number, number, number]; rot?: [number, number, number]; s?: number }> = ({ tex, p, rot = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <IBox size={[2.3, 1.85, 0.12]} color="#7a4f28" ink={0.04} />
    <mesh position={[0, 0, 0.07]}>
      <planeGeometry args={[2.1, 1.64]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  </group>
);
const Paper: React.FC<{ tex: THREE.Texture; p: [number, number, number]; rot?: [number, number, number]; s?: number }> = ({ tex, p, rot = [-Math.PI / 2, 0, 0], s = 1 }) => (
  <mesh position={p} rotation={rot} scale={s}>
    <planeGeometry args={[1.6, 2]} />
    <meshToonMaterial map={tex} gradientMap={gradient()} />
  </mesh>
);
const WatchCU: React.FC<{ n: string; t: number }> = ({ n, t }) => (
  <group>
    <Sky c="#20304f" fog={[20, 60]} />
    <Lights mood="warm" />
    <IBox size={[6, 1.6, 1.8]} color={TEO.skin} position={[0, 0, 0]} r={0.3} ink={0.06} />
    <IBox size={[3, 1.75, 1.95]} color={TEO.shirt} position={[-3.6, 0, 0]} r={0.2} ink={0.06} />
    <IBox size={[1.3, 1.9, 2.1]} color="#2f8cff" position={[0.6, 0, 0]} r={0.1} ink={0.05} emissive="#0a2a55" />
    <IBox size={[1.5, 0.2, 1.5]} color="#1a2230" position={[0.6, 1.02, 0]} r={0.08} ink={0.03} />
    <mesh position={[0.6, 1.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.3, 1.3]} />
      <meshBasicMaterial map={watchTex(n)} toneMapped={false} />
    </mesh>
    <pointLight position={[0.6, 2.4, 0.4]} color="#33e1ff" intensity={4 + Math.sin(t * 6) * 1} distance={4} />
  </group>
);

// ================= shots =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; rewind?: number; flash?: number };
type S2 = { kind: "gallery"; t: number } | { kind: "photo"; i: number; t: number } | { kind: "end"; t: number };
type Shot = S3 | S2;
const P = (p: Partial<React.ComponentProps<typeof Char>> & { look: Look; pos: [number, number, number] }) => <Char {...p} />;

const momPhoto = (expr: Expr) => photoTex("mom" + expr, [{ skin: MAE.skin, hair: MAE.hair, shirt: MAE.shirt, bun: true, expr }], expr === "happy" ? "#ffd27a" : expr === "shocked" ? "#ffb08a" : "#b8a8e8");

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  const T0 = [0, 0, 0] as [number, number, number];
  // --- 0 hook
  if (t < 1.45) {
    return { kind: "3d", cam: cu(t, 1.45, T0, 0.25, 3.4, 3.1, 36, 0.04), node: <><Town mood="day" t={t} walkers={6} /><P look={TEO} pos={T0} expr="determined" mouth={0} armR={-2.6} /></> };
  }
  if (t < W(0, 6)) {
    const lt = t - 1.45;
    return { kind: "3d", rewind: 1, cam: glide(lt, 2.5, [14, 7, 22], [10, 5.5, 18], [0, 2, 0], [0, 2.4, 0], 50, -0.05), node: <><Town mood="day" t={8 - lt * 3} walkers={8} busX={10 - lt * -4} /><P look={TEO} pos={T0} armR={-2.6} expr="determined" /></> };
  }
  if (t < W(0, 14)) {
    const lt = t - W(0, 6);
    return { kind: "3d", cam: cu(lt, 3, [3, 0, 2], 0, 3.4, 3.1, 34), node: <><Town mood="day" t={t} walkers={2} /><P look={NPCS[0]} pos={[3, 0, 2]} expr="smile" /></> };
  }
  if (t < L[1]) {
    const lt = t - W(0, 14);
    return { kind: "3d", cam: cu(lt, 2.2, [3, 0, 2], 0, 2.6, 3.05, 32), node: <><Town mood="day" t={t} walkers={2} /><P look={NPCS[0]} pos={[3, 0, 2]} expr="worried" erase={smooth(lt, 0.2, 1.6)} /></> };
  }
  // --- 1 voice ok / blank head
  if (t < W(1, 6)) {
    const lt = t - L[1];
    return { kind: "3d", cam: glide(lt, 2, [2, 3.2, 10], [1.5, 3.1, 8.5], [0, 2.6, 0], [0, 2.7, 0], 42), node: <><Town mood="day" t={t} walkers={3} /><P look={NPCS[3]} pos={[-1.5, 0, 0]} rotY={0.4} expr="talk" mouth={0.6 * Math.abs(Math.sin(t * 9))} /><P look={NPCS[1]} pos={[1.5, 0, 0]} rotY={-0.4} blank armR={-2.4 + Math.sin(t * 8) * 0.3} /></> };
  }
  if (t < L[2]) {
    const lt = t - W(1, 6);
    return { kind: "3d", cam: cu(lt, 2.2, [1.5, 0, 0], -0.2, 2.8, 3.05, 32), node: <><Town mood="day" t={t} walkers={2} /><P look={NPCS[1]} pos={[1.5, 0, 0]} rotY={-0.2} blank /></> };
  }
  // --- 2 watch
  if (t < L[3]) {
    const lt = t - L[2];
    return { kind: "3d", cam: glide(lt, 2.6, [0.6, 5.2, 2.6], [0.6, 4.2, 1.6], [0.6, 1, 0], [0.6, 1, 0], 38, 0.08), node: <WatchCU n="3" t={t} /> };
  }
  // --- 3 Osmar
  if (t < W(3, 10)) {
    const lt = t - L[3];
    return { kind: "3d", cam: glide(lt, 2.4, [9, 3.0, 13], [7, 3.0, 12], [-2 + lt * 2.6, 2.4, 6.4], [-2 + lt * 2.6, 2.4, 6.4], 44), node: <><Town mood="day" t={t} walkers={4} busX={-2 + lt * 2.2} /><P look={OSMAR} pos={[-4 + lt * 2.6, 0, 6.4]} rotY={Math.PI / 2} walk={t * 11} expr="worried" sweat badge="1" /></> };
  }
  if (t < L[4]) {
    const lt = t - W(3, 10);
    const tex = photoTex("osmar", [{ skin: OSMAR.skin, hair: "#7a7a7a", shirt: "#c0392b", expr: "happy" }, { skin: "#d8a27a", hair: "#555", shirt: "#2f6db3", blank: true }], "#bfe8a8", "NATAL 2025");
    return { kind: "3d", cam: glide(lt, 2.6, [0.6, 3.3, 3.8], [0.4, 3.25, 3.1], [0, 3.0, 0], [0, 3.0, 0], 38), node: <><Kitchen /><P look={OSMAR} pos={[-1.4, 0, -0.3]} rotY={0.5} expr="worried" /><PhotoFrame tex={tex} p={[0.6, 3.0, 0.9]} rot={[0, -0.25, 0]} s={0.75} /></> };
  }
  // --- 4 Célia
  if (t < W(4, 9)) {
    const lt = t - L[4];
    return { kind: "3d", cam: cu(lt, 2.6, [0, 0, -0.1], 0.3, 4.2, 2.8, 40), node: <><Shop kind="bakery" /><P look={CELIA} pos={[0, 0, -2]} expr="shocked" badge="9" armR={-1.2} /><IBox size={[1.2, 0.6, 1.2]} color="#3a2010" position={[1.7, 2.2, -0.6]} r={0.2} /><Smoke p={[1.7, 2.6, -0.6]} t={t} /></> };
  }
  if (t < L[5]) {
    const lt = t - W(4, 9);
    return { kind: "3d", cam: glide(lt, 2.8, [0, 3.4, 9.5], [0, 3.2, 8], [0, 2.8, 0], [0, 2.8, 0], 40), node: <><Shop kind="bakery" />{[-3, -1.5, 0, 1.5, 3].map((x, i) => <P key={x} look={i === 2 ? CELIA : NPCS[i]} pos={[x, 0, 1]} blank={i !== 2} expr="cry" tears={i === 2} scale={i === 4 || i === 0 ? 0.8 : 1} />)}</> };
  }
  // --- 5 Caio
  if (t < W(5, 8)) {
    const lt = t - L[5];
    const ptex = paperTex("prova", (g) => {
      g.fillStyle = "#e0242a";
      g.font = "900 230px Montserrat";
      g.textAlign = "center";
      g.fillText("10", 256, 380);
      g.font = "700 48px Poppins";
      g.fillStyle = "#333";
      g.fillText("PROVA", 256, 120);
    });
    return { kind: "3d", cam: glide(lt, 2.4, [0.4, 3.6, 4.2], [0.2, 3.4, 3.4], [0, 2.6, 0.6], [0, 2.6, 0.6], 40), node: <><Shop kind="school" /><P look={CAIO} pos={[0, 0, -0.6]} expr="happy" badge="1" armR={-1.3} armL={-1.3} /><Paper tex={ptex} p={[0, 2.75, 0.55]} rot={[-0.3, 0, 0]} s={0.7} /></> };
  }
  if (t < L[6]) {
    const lt = t - W(5, 8);
    return { kind: "3d", cam: glide(lt, 2.2, [0, 3.2, 9], [0.6, 3.1, 7.6], [0, 2.8, 0], [0, 2.8, 0], 40), node: <><Town mood="day" t={t} walkers={2} /><P look={PAI} pos={[1.4, 0, 0]} rotY={-0.3} blank armR={-2.5 + Math.sin(t * 7) * 0.3} /><P look={CAIO} pos={[-1.4, 0, 0]} rotY={0.4} expr="worried" /></> };
  }
  // --- 6 Bento
  if (t < L[7]) {
    const lt = t - L[6];
    return { kind: "3d", cam: lt < 2.2 ? glide(lt, 2.2, [-4, 5, 9], [-2, 4.4, 8], [0, 4, -3], [0, 3.5, -3], 46) : cu(lt - 2.2, 2, [0, 0, 1.6], 0.15, 3.3, 3.1, 34), node: <><Shop kind="clocks" /><Char look={BENTO} pos={[0, 0, 1.6]} expr="smile" mouth={0} badge="0" /></> };
  }
  // --- 7 Téo zero
  if (t < W(7, 4)) {
    const lt = t - L[7];
    return { kind: "3d", cam: cu(lt, 1.8, T0, -0.2, 3.2, 3.1, 34), node: <><Town mood="day" t={t} walkers={3} /><P look={TEO} pos={T0} expr="smile" mouth={say(7)} /></> };
  }
  if (t < L[8]) {
    const lt = t - W(7, 4);
    return { kind: "3d", cam: glide(lt, 2, [0.6, 4.6, 2.4], [0.6, 3.9, 1.7], [0.6, 1, 0], [0.6, 1, 0], 38, -0.06), node: <WatchCU n="0" t={t} /> };
  }
  // --- 8/9 mom at bedroom door
  if (t < L[9]) {
    const lt = t - L[8];
    return { kind: "3d", cam: glide(lt, 2.8, [-1, 3.0, 9], [-0.4, 3.2, 7.5], [1.5, 2.6, -1], [1.5, 2.8, -1], 46), node: <><Bedroom t={t} /><P look={TEO} pos={[-3.5, 0.9, 0.6]} rotY={0.4} scale={0.9} expr="smile" /><P look={MAE} pos={[2, 0, -1]} rotY={-0.5} expr="smile" /></> };
  }
  if (t < L[10]) {
    const lt = t - L[9];
    const off = lt > 2.7;
    return { kind: "3d", tint: off ? "rgba(0,10,40,0.55)" : undefined, cam: cu(lt, 2.8, [2, 0, -1], -0.4, 3.0, 3.1, 34), node: <><Bedroom t={t} dark={off} /><P look={MAE} pos={[2, 0, -1]} rotY={-0.4} expr="smile" mouth={say(9)} /></> };
  }
  // --- 10 bus stop, Bia
  if (t < W(10, 7)) {
    const lt = t - L[10];
    return { kind: "3d", cam: glide(lt, 1.8, [-2, 3, 14], [0, 3.4, 13], [6, 2, -3], [6, 2, -2], 44), node: <><Town mood="day" t={t} walkers={3} stop /><P look={TEO} pos={[5, 0, -4]} rotY={0.3} expr="neutral" /><P look={BIA} pos={[7.4, 0, -3.6]} rotY={0.4} expr="smile" armR={-1.4} /></> };
  }
  if (t < L[11]) {
    const lt = t - W(10, 7);
    return { kind: "3d", cam: glide(lt, 1.6, [3, 2.6, 9], [4, 2.8, 8.5], [7, 2.4, 1.5], [7.6, 2.4, 2.5], 40), node: <><Town mood="day" t={t} walkers={2} stop /><P look={BIA} pos={[7, 0, 0.5 + lt * 0.8]} rotY={0} walk={t * 7} expr="smile" armR={-1.5} /></> };
  }
  // --- 11 bus
  if (t < L[12]) {
    const lt = t - L[11];
    const k = shake(t, L[11] + 0.1, 0.25);
    return { kind: "3d", cam: { pos: [12 + k, 0.8, 4.6], look: [0, 2.2, 2.2], fov: 50, roll: 0.12 + k * 0.2 }, node: <><Town mood="day" t={t} stop busX={24 - lt * 14} /><P look={BIA} pos={[7, 0, 2.2]} rotY={-Math.PI / 2} expr="shocked" /></> };
  }
  // --- 12 snap + rewind
  if (t < W(12, 3)) {
    const lt = t - L[12];
    return { kind: "3d", flash: Math.max(0, 1 - Math.abs(lt - 0.9) * 8) * 0.8, cam: cu(lt, 1.2, [5, 0, -1], 0.6, 3.0, 3.2, 36, -0.05), node: <><Town mood="day" t={t} stop busX={14} /><P look={TEO} pos={[5, 0, -1]} rotY={0.9} expr="determined" armR={-2.7} /></> };
  }
  if (t < L[13]) {
    const lt = t - W(12, 3);
    return { kind: "3d", rewind: 1, cam: glide(lt, 1.2, [16, 4, 14], [14, 4, 12], [6, 2, 1], [6, 2, 1], 48, 0.05), node: <><Town mood="day" t={20 - lt * 4} walkers={4} stop busX={14 + lt * 10} /><P look={BIA} pos={[7, 0, 2.2 - lt * 2]} rotY={0} walk={-t * 7} expr="smile" /></> };
  }
  // --- 13 pull Bia
  if (t < L[14]) {
    const lt = t - L[13];
    return { kind: "3d", cam: glide(lt, 2.4, [0.6, 3.8, -5.6], [1.4, 3.6, -5.2], [6.4, 2.4, -0.2], [6.4, 2.4, -0.2], 48), node: <><Town mood="day" t={t} stop busX={30 - lt * 16} /><P look={TEO} pos={[7.6, 0, -1.2]} rotY={Math.PI + 0.5} expr="determined" armR={-1.4} /><P look={BIA} pos={[5.6, 0, 0.8 - smooth(lt, 0.2, 0.8) * 1.4]} rotY={Math.PI + 0.5} expr="shocked" /></> };
  }
  if (t < L[15]) {
    const lt = t - L[14];
    return { kind: "3d", cam: cu(lt, 1.3, [6.4, 0, -0.6], -0.5, 3.0, 3.1, 34), node: <><Town mood="day" t={t} stop /><P look={BIA} pos={[6.4, 0, -0.6]} rotY={-0.5} expr="shocked" mouth={say(14)} /></> };
  }
  // --- 15 watch 0 -> 1
  if (t < L[16]) {
    const lt = t - L[15];
    return { kind: "3d", cam: glide(lt, 1.2, [0.6, 4.4, 2.2], [0.6, 3.7, 1.5], [0.6, 1, 0], [0.6, 1, 0], 38, 0.06), node: <WatchCU n={lt > 0.55 ? "1" : "0"} t={t} /> };
  }
  // --- 16/17 kitchen, mom turns
  if (t < L[17]) {
    const lt = t - L[16];
    return { kind: "3d", cam: glide(lt, 2.4, [4, 3.2, 9], [3, 3.1, 8], [-1.5, 2.6, -2], [-1.5, 2.8, -2], 44), node: <><Kitchen /><P look={MAE} pos={[-1.5, 0, -2]} rotY={Math.PI} /><P look={TEO} pos={[3.4, 0, 2]} rotY={-2.4} expr="smile" /></> };
  }
  if (t < L[18]) {
    const lt = t - L[17];
    return { kind: "3d", cam: cu(lt, 1, [-1.5, 0, -2], 0.3, 3.6, 3.0, 38), node: <><Kitchen /><P look={MAE} pos={[-1.5, 0, -2]} rotY={Math.PI - smooth(lt, 0, 0.6) * Math.PI * 0.9} blank /></> };
  }
  if (t < L[19]) {
    const lt = t - L[18];
    return { kind: "3d", cam: cu(lt, 1.6, [-1.5, 0, -2], 0.1, 2.6, 3.05, 30, 0.04), node: <><Kitchen /><P look={MAE} pos={[-1.5, 0, -2]} rotY={0.1} blank /></> };
  }
  // --- 19 apron / Téo teary
  if (t < W(19, 6)) {
    const lt = t - L[19];
    return { kind: "3d", cam: glide(lt, 2, [-1.2, 2.2, 1.2], [-1.4, 2.0, 0.6], [-1.5, 1.8, -2], [-1.5, 1.7, -2], 36, 0.05), node: <><Kitchen /><P look={MAE} pos={[-1.5, 0, -2]} rotY={0.1} blank /></> };
  }
  if (t < L[20]) {
    const lt = t - W(19, 6);
    return { kind: "3d", cam: cu(lt, 3, [2.4, 0, 1.2], -0.4, 3.0, 3.1, 33), node: <><Kitchen /><P look={TEO} pos={[2.4, 0, 1.2]} rotY={-0.6} expr="cry" tears={lt > 1.5} mouth={say(19)} /></> };
  }
  // --- 20-22 dinner
  if (t < L[22]) {
    const lt = t - L[20];
    return { kind: "3d", cam: glide(lt, 2.4, [1.2, 4, 8], [1.2, 3.8, 6.8], [1.2, 2.4, 1.2], [1.2, 2.4, 1.2], 42), node: <><Kitchen /><P look={MAE} pos={[0, 0, 0.2]} rotY={0.5} blank armR={-1.2} /><P look={TEO} pos={[2.6, 0, 2.2]} rotY={-0.9} expr="worried" /></> };
  }
  if (t < L[23]) {
    const lt = t - L[22];
    return { kind: "3d", cam: cu(lt, 2.4, [2.6, 0, 2.2], -0.7, 3, 3.1, 33), node: <><Kitchen /><P look={TEO} pos={[2.6, 0, 2.2]} rotY={-0.9} expr="smile" sweat mouth={say(22)} /></> };
  }
  // --- 23 notebook
  if (t < L[24]) {
    const lt = t - L[23];
    const circle = lt > 1.6;
    const ntex = paperTex(circle ? "circ" : "blank", (g) => {
      if (circle) {
        g.strokeStyle = "#333";
        g.lineWidth = 9;
        g.beginPath();
        g.ellipse(256, 300, 150, 175, 0, 0, Math.PI * 2);
        g.stroke();
        g.font = "700 44px Poppins";
        g.fillStyle = "#333";
        g.textAlign = "center";
        g.fillText("MÃE", 256, 560);
      }
    });
    return { kind: "3d", cam: glide(lt, 3, [2.6, 5.2, -0.2], [2.6, 4.4, -0.9], [2.6, 1.9, -2.6], [2.6, 1.9, -2.6], 36, 0.04), node: <><Bedroom t={t} dark /><Paper tex={ntex} p={[2.6, 2.02, -2.4]} s={0.9} /><IBox size={[1.2, 0.1, 0.1]} color="#f2c45a" position={[3.4, 2.07, -2.0 + (lt > 2.6 ? 0.3 : 0)]} rotation={[0, 0.6, 0]} r={0.03} ink={0.02} /></> };
  }
  // --- 24/25 Tico
  if (t < L[25]) {
    const lt = t - L[24];
    return { kind: "3d", cam: glide(lt, 2.4, [-1, 3.6, 5], [0.4, 3.0, 2.4], [2.8, 3, -2.9], [2.8, 3, -2.9], 44), node: <><Bedroom t={t} dark tico={lt > 1.4 ? 1 : 0} /><P look={TEO} pos={[-0.6, 0, -0.6]} rotY={0.7} expr="worried" /></> };
  }
  if (t < L[26]) {
    const lt = t - L[25];
    return { kind: "3d", cam: glide(lt, 2.4, [2.6, 3.6, 2.4], [2.7, 3.4, 1.4], [2.8, 2.8, -2.9], [2.8, 2.8, -2.9], 40, -0.04), node: <Bedroom t={t} dark tico={1} /> };
  }
  // --- 26 gallery, 27 photos
  if (t < L[27]) return { kind: "gallery", t: t - L[26] };
  if (t < L[28]) {
    const i = t < W(27, 2) ? 0 : t < W(27, 5) ? 1 : 2;
    return { kind: "photo", i, t: t - L[27] };
  }
  // --- 28 all night
  if (t < L[29]) {
    const lt = t - L[28];
    return { kind: "3d", cam: glide(lt, 2.2, [-1, 3.8, 4.6], [-1.6, 3.7, 3.8], [-3.4, 3.4, 0.6], [-3.4, 3.4, 0.6], 38), node: <><Bedroom t={t} dark screenGlow={1} tico={1} /><P look={TEO} pos={[-3.4, 0.9, 0.6]} rotY={0.6} scale={0.9} expr="cry" tears /></> };
  }
  // --- 29/30 morning kitchen
  if (t < L[30]) {
    const lt = t - L[29];
    return { kind: "3d", cam: glide(lt, 3, [4.5, 3.6, 10], [3.5, 3.2, 8.5], [-1.5, 2.6, -2], [-1.5, 2.8, -2], 44), node: <><Kitchen morning /><P look={MAE} pos={[-1.5, 0, -2]} rotY={Math.PI} /><P look={TEO} pos={[4.6 - lt * 0.6, 0, 3]} rotY={-2.2} walk={t * 7} expr="worried" /></> };
  }
  if (t < L[31]) {
    const lt = t - L[30];
    return { kind: "3d", cam: cu(lt, 1, [-1.5, 0, -2], 0.3, 3.6, 3.0, 38), node: <><Kitchen morning /><P look={MAE} pos={[-1.5, 0, -2]} rotY={Math.PI - smooth(lt, 0, 0.6) * Math.PI * 0.9} expr="smile" mouth={say(30)} /></> };
  }
  if (t < W(31, 3)) {
    const lt = t - L[31];
    return { kind: "3d", cam: cu(lt, 1.4, [2.4, 0, 1.2], -0.4, 3.0, 3.1, 33), node: <><Kitchen morning /><P look={TEO} pos={[2.4, 0, 1.2]} rotY={-0.6} expr="shocked" /></> };
  }
  if (t < L[32]) {
    const lt = t - W(31, 3);
    return { kind: "3d", flash: Math.max(0, 0.5 - lt * 1.5), cam: cu(lt, 1.6, [-1.5, 0, -2], 0.1, 2.6, 3.05, 30, -0.03), node: <><Kitchen morning /><P look={MAE} pos={[-1.5, 0, -2]} rotY={0.1} expr="happy" /></> };
  }
  // --- 32 hug
  if (t < L[33]) {
    const lt = t - L[32];
    return { kind: "3d", cam: glide(lt, 2.8, [1.6, 3.2, 6.2], [0.8, 3.1, 5], [-0.6, 2.6, -1], [-0.6, 2.7, -1], 40, 0.03), node: <><Kitchen morning /><P look={MAE} pos={[-1.2, 0, -1.3]} rotY={0.5} expr="happy" armL={-1.2} armR={-1.2} /><P look={TEO} pos={[0, 0, -0.6]} rotY={-1.0} expr="cry" tears armL={-1.2} armR={-1.2} /><Robot pos={[3.2, 0, -2.4]} on={1} t={t} /></> };
  }
  // --- 33 Tico photo with Bia, freeze
  if (t < TOTAL - 0.3) {
    const lt = t - L[33];
    const fl = Math.max(0, 1 - Math.abs(lt - 2.6) * 6);
    return { kind: "3d", flash: fl, cam: glide(lt, 2.6, [0.4, 3.2, 8.5], [0.4, 3.1, 7.4], [0, 2.7, 0], [0, 2.7, 0], 42), node: <><Kitchen morning /><P look={MAE} pos={[-1.6, 0, 0]} expr="happy" /><P look={TEO} pos={[0, 0, 0.3]} expr="happy" armR={-2.4} /><P look={BIA} pos={[1.6, 0, 0]} expr="happy" armL={-2.4} /></> };
  }
  return { kind: "end", t: t - (TOTAL - 0.3) };
}

const Smoke: React.FC<{ p: [number, number, number]; t: number }> = ({ p, t }) => (
  <group position={p}>
    {[0, 1, 2, 3].map((i) => {
      const k = (t * 0.6 + i / 4) % 1;
      return <IBox key={i} size={[0.5 + k, 0.5 + k, 0.5 + k]} color="#4a4a50" position={[Math.sin(i * 2 + t) * 0.3, k * 2.4, 0]} r={0.25} ink={0} />;
    })}
  </group>
);

// ================= 2D screens =================
const photoURLs = new Map<string, string>();
const momURL = (expr: Expr, extra?: string) => {
  const k = expr + (extra ?? "");
  if (!photoURLs.has(k)) {
    const c = mkC(512, 512);
    const g = c.getContext("2d")!;
    g.fillStyle = extra === "arroz" ? "#ffb08a" : extra === "sofa" ? "#8a7ad8" : "#ffd27a";
    g.fillRect(0, 0, 512, 512);
    drawHead(g, 256, 250, 300, { skin: MAE.skin, hair: MAE.hair, shirt: MAE.shirt, bun: true, expr });
    if (extra === "arroz") {
      g.fillStyle = "#555";
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.arc(80 + i * 22, 120 - i * 18, 24 + i * 4, 0, Math.PI * 2);
        g.fill();
      }
    }
    if (extra === "sofa") {
      g.fillStyle = "#fff";
      g.font = "900 70px Montserrat";
      g.fillText("z z z", 330, 110);
    }
    photoURLs.set(k, c.toDataURL());
  }
  return photoURLs.get(k)!;
};
const Gallery: React.FC<{ t: number }> = ({ t }) => {
  const exprs: [Expr, string?][] = [["happy"], ["smile", "arroz"], ["talk", "sofa"], ["shocked"], ["smile"], ["happy", "sofa"], ["determined"], ["happy", "arroz"], ["smug"]];
  const scroll = -smooth(t, 0.3, 3) * 380;
  const n = Math.round(lerp(0, 1200, smooth(t, 0.2, 2.2)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #16222c 0%, #05080b 75%)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 960, height: 1500, background: "#071017", border: "18px solid #1a1d22", borderRadius: 44, overflow: "hidden", boxShadow: "0 0 120px rgba(51,225,255,0.3)" }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: 56, color: "#33e1ff", padding: "34px 40px" }}>🤖 GALERIA DO TICO · MÃE</div>
        <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 120, color: "#ffd400", padding: "0 40px", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>{n.toLocaleString("pt-BR")} FOTOS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 280px)", gap: 20, padding: 30, transform: `translateY(${scroll}px)` }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const [e, x] = exprs[i % exprs.length];
            return <img key={i} src={momURL(e, x)} style={{ width: 280, height: 280, borderRadius: 18 }} />;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const PhotoFull: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const [e, x] = ([["happy"], ["smile", "arroz"], ["talk", "sofa"]] as [Expr, string?][])[i];
  const z = 1 + t * 0.03;
  return (
    <AbsoluteFill style={{ background: "#05080b", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fffaf0", padding: 30, paddingBottom: 120, transform: `scale(${z}) rotate(${(i - 1) * 3}deg)`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
        <img src={momURL(e, x)} style={{ width: 860, height: 860 }} />
      </div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      @mundoemhistorias
      <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 48, marginTop: 30 }}>Nessa cidade... nada é normal.</div>
    </div>
  </AbsoluteFill>
);

// ================= captions =================
type Wd = { w: string; s: number; line: number };
const groups = (() => {
  const ws = timing.words as Wd[];
  const out: { words: Wd[]; s: number; e: number }[] = [];
  let cur: Wd[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, s: cur[0].s, e: 0 });
    cur = [];
  };
  ws.forEach((w, i) => {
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
const HOT = /cidade|tempo|rosto|lisa|relógio|osmar|ônibus|natal|célia|nove|ovo|caio|dez|pai|bento|zero|mãe|cara|bia|freou|dedos|um\.|liso|avental|sorrindo|vazio|tico|esquece|fotografo|mil|duzentas|arroz|sofá|noite|filho|rosto\.|aprendido|garantia|foto/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const pop = 1 + 0.14 * (1 - smooth(t, g.s, g.s + 0.12));
  const hotIdx = g.words.findIndex((w) => HOT.test(w.w));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 640, padding: "0 60px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 96, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
        {g.words.map((w, i) => (
          <span key={i} style={{ color: i === hotIdx ? "#ffd400" : "white" }}>
            {w.w.replace(/[,.:]+$/, "")}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Rosto: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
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
  else if (shot.kind === "gallery") body = <Gallery t={shot.t} />;
  else if (shot.kind === "photo") body = <PhotoFull i={shot.i} t={shot.t} />;
  else body = <EndCard t={shot.t} />;
  const s3 = shot.kind === "3d" ? shot : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {body}
      {s3?.rewind ? (
        <>
          <AbsoluteFill style={{ background: "rgba(40,120,255,0.28)", mixBlendMode: "screen" }} />
          <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0 4px, transparent 4px ${10 + (frame % 4) * 2}px)` }} />
          <AbsoluteFill style={{ alignItems: "flex-end", padding: 70 }}>
            <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 90, color: "white", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>◀◀ 10s</div>
          </AbsoluteFill>
        </>
      ) : null}
      {s3?.tint && <AbsoluteFill style={{ background: s3.tint }} />}
      {shot.kind !== "end" && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.35) 100%)" }} />}
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};
