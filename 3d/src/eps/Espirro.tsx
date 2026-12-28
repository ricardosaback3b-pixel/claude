import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { IBox, Char, TEO, Look, Robot, toon, gradient, Cam } from "../Scene";
import { drawFace, Expr, stoneTex } from "../tex";
import timing from "./espirro_timing.json";
import amp from "./espirro_amp.json";
// ================= helpers =================
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const ESPIRRO_FRAMES = 2014;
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

// ================= ESPIRRO: elenco (Modelo 1) =================
type V = [number, number, number];
const TEO_F: Look = { ...TEO, flatSkin: true }; // pele fixa #b9774f em toda luz (volta 1 do revisor)
const LILI: Look = { skin: "#b9774f", shirt: "#e86a9a", pants: "#e86a9a", hair: "#2b1a12", kind: "npc", style: "bun", lash: true, skirt: "#f8d0e0", shoes: "#f8d0e0" };
const ZEZE: Look = { skin: "#e3b48f", shirt: "#8a6ab8", pants: "#5a4a6a", hair: "#e4e4ea", kind: "npc", style: "bun", lash: true, apron: "#d8c8a8", redNose: "#e0444a", shoes: "#f4a6c0" };
const ZEZE_M: Look = { ...ZEZE, scarf: "#e85d3a" };
const OSMAR_BUS: Look = OSMAR;
const SL = 0.72; // escala da Lili
const SNEEZE = [0, 14, 16, 18, 23, 29];
const SW = (i: number) => L[i] + 0.48; // momento do "chim" (troca)

// texto que cabe na placa (auto-tamanho, várias linhas)
const tagTex = (lines: string[], bg: string, fg: string, w: number, h: number, border = "#111") =>
  canvasTex("tag" + lines.join("|") + bg + fg + w + h, w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = border;
    g.lineWidth = Math.max(8, w / 60);
    g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
    const lh = (h * 0.8) / lines.length;
    lines.forEach((ln, i) => {
      let fs = lh * 0.82;
      g.font = `900 ${fs}px Montserrat, Poppins, sans-serif`;
      while (g.measureText(ln).width > w * 0.88 && fs > 10) {
        fs -= 2;
        g.font = `900 ${fs}px Montserrat, Poppins, sans-serif`;
      }
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = fg;
      g.fillText(ln, w / 2, h * 0.1 + lh * (i + 0.5) + fs * 0.04);
    });
  });
const Tag: React.FC<{ p: V; lines: string[]; bg: string; fg?: string; s: [number, number]; rot?: V; both?: boolean; px?: number }> = ({ p, lines, bg, fg = "#fff", s, rot = [0, 0, 0], both, px = 512 }) => {
  const tex = tagTex(lines, bg, fg, px, Math.round((px * s[1]) / s[0]));
  return (
    <group position={p} rotation={rot}>
      <mesh>
        <planeGeometry args={s} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {both && (
        <mesh rotation={[0, Math.PI, 0]} position={[0, 0, -0.01]}>
          <planeGeometry args={s} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};
// personagem com inclinação (espirro: "A-" para trás, "CHIM" para frente)
const Lean: React.FC<{ p: V; lean?: number; roll?: number; children: React.ReactNode }> = ({ p, lean = 0, roll = 0, children }) => (
  <group position={p} rotation={[lean, 0, roll]}>
    {children}
  </group>
);
const sneezeLean = (lt: number) => (lt < 0.42 ? smooth(lt, 0, 0.42) * 0.22 : 0.22 - 0.5 * Math.exp(-(lt - 0.42) * 7) * Math.min(1, (lt - 0.42) * 12) - 0.22 * smooth(lt, 0.42, 0.5));
const wob = (t: number, a = 0.022) => Math.sin(t * 57) * a;

// puf de fumaça colorida onde a pessoa estava
const PUF_C = ["#ff5fb0", "#ffd21f", "#3aa8ff", "#3fd16b", "#a86bff", "#ff8a1f"];
const GOLD_C = ["#ffd21f", "#ffe680", "#ffb020", "#fff2b0"];
const Puf: React.FC<{ p: V; lt: number; gold?: boolean; s?: number }> = ({ p, lt, gold, s = 1 }) => {
  if (lt < 0 || lt > 1.0) return null;
  const k = lt / 1.0;
  const e = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3);
  return (
    <group position={[p[0], p[1] + 1.9 * s, p[2]]} scale={s}>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = i * 2.399;
        const r = 0.2 + e * (1.1 + (i % 3) * 0.35);
        const sz = (0.42 + (i % 4) * 0.14) * (0.5 + e * 0.7) * (1 - k * 0.75);
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.7) * r * 0.9 + k * 0.7, Math.sin(a) * r * 0.6]}>
            <sphereGeometry args={[sz, 12, 10]} />
            <meshToonMaterial color={gold ? GOLD_C[i % 4] : PUF_C[i % 6]} gradientMap={gradient()} emissive={gold ? "#6a4a00" : "#222222"} />
          </mesh>
        );
      })}
    </group>
  );
};
// pólen / coceira no nariz
const Pollen: React.FC<{ p: V; t: number; n?: number }> = ({ p, t, n = 14 }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => {
      const k = (t * 0.35 + i / n) % 1;
      return (
        <mesh key={i} position={[-1.6 + k * 3.2, Math.sin(k * 9 + i) * 0.25 + (i % 3) * 0.08, Math.cos(i * 1.7) * 0.2]}>
          <sphereGeometry args={[0.035 + (i % 3) * 0.012, 8, 6]} />
          <meshBasicMaterial color="#fff07a" toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

// ================= objetos =================
const Ticket: React.FC<{ p: V }> = ({ p }) => <IBox size={[0.42, 0.26, 0.04]} color="#fff6c0" position={p} r={0.02} ink={0.015} />;
const Pimenta: React.FC<{ p: V; s?: number; rot?: V }> = ({ p, s = 1, rot = [0, 0, 0] }) => (
  <group position={p} scale={s} rotation={rot}>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.6, 20]} />
      <meshToonMaterial color="#3a2418" gradientMap={gradient()} />
    </mesh>
    <mesh position={[0, 0.66, 0]}>
      <cylinderGeometry args={[0.24, 0.24, 0.14, 20]} />
      <meshToonMaterial color="#d8282a" gradientMap={gradient()} />
    </mesh>
    <mesh position={[0, 0.32, 0.225]}>
      <planeGeometry args={[0.36, 0.26]} />
      <meshBasicMaterial map={tagTex(["PIMENTA"], "#fff6e0", "#c0242a", 256, 186, "#3a2418")} toneMapped={false} />
    </mesh>
  </group>
);
const Bolo: React.FC<{ p: V; s?: number; slice?: boolean }> = ({ p, s = 1, slice }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.62, 0.62, 0.06, 24]} />
      <meshToonMaterial color="#ffffff" gradientMap={gradient()} />
    </mesh>
    {slice ? (
      <IBox size={[0.5, 0.36, 0.3]} color="#f2c45a" position={[0, 0.24, 0]} r={0.05} ink={0.02} />
    ) : (
      <>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.42, 24]} />
          <meshToonMaterial color="#f2c45a" gradientMap={gradient()} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.44, 16]} />
          <meshToonMaterial color="#c89a3a" gradientMap={gradient()} />
        </mesh>
      </>
    )}
  </group>
);
const Xicara: React.FC<{ p: V }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.17, 0.13, 0.3, 16]} />
      <meshToonMaterial color="#ffffff" gradientMap={gradient()} />
    </mesh>
    <mesh position={[0.2, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.08, 0.025, 6, 12]} />
      <meshToonMaterial color="#ffffff" gradientMap={gradient()} />
    </mesh>
  </group>
);
const Umbrella: React.FC<{ p: V; open: number; c?: string }> = ({ p, open, c = "#3aa8ff" }) => (
  <group position={p}>
    <IBox size={[0.06, 1.6, 0.06]} color="#333" position={[0, 0.8, 0]} ink={0} />
    <mesh position={[0, 1.6, 0]} scale={[0.15 + open * 0.85, 0.5 + (1 - open) * 1.2, 0.15 + open * 0.85]}>
      <coneGeometry args={[1.1, 0.6, 8]} />
      <meshToonMaterial color={c} gradientMap={gradient()} />
    </mesh>
  </group>
);
// gato de porcelana (branco com pintas azuis)
const PCat: React.FC<{ p: V; rotY?: number; fall?: number }> = ({ p, rotY = 0, fall = 0 }) => (
  <group position={p} rotation={[0, rotY, fall * (Math.PI / 2)]}>
    <group position={[0, 0, 0]}>
      <IBox size={[0.42, 0.55, 0.36]} color="#f6f6fa" position={[0, 0.28, 0]} r={0.14} ink={0.02} />
      <IBox size={[0.4, 0.36, 0.36]} color="#f6f6fa" position={[0, 0.72, 0.02]} r={0.12} ink={0.02} />
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} position={[x, 0.95, 0.02]}>
          <coneGeometry args={[0.07, 0.16, 4]} />
          <meshToonMaterial color="#f6f6fa" gradientMap={gradient()} />
        </mesh>
      ))}
      {[-0.08, 0.08].map((x) => <IBox key={"e" + x} size={[0.05, 0.07, 0.02]} color="#2a4aa8" position={[x, 0.75, 0.21]} ink={0} />)}
      <IBox size={[0.12, 0.1, 0.02]} color="#2a4aa8" position={[0.12, 0.35, 0.19]} r={0.03} ink={0} />
      <IBox size={[0.1, 0.12, 0.02]} color="#2a4aa8" position={[-0.1, 0.18, 0.19]} r={0.03} ink={0} />
      <IBox size={[0.14, 0.04, 0.02]} color="#e0242a" position={[0, 0.58, 0.2]} ink={0} />
    </group>
  </group>
);
// manta de crochê (quadradinhos coloridos)
const crochetTex = () =>
  canvasTex("croche", 256, 256, (g) => {
    const cs = ["#e85d3a", "#ffd21f", "#3fa34d", "#3aa8ff", "#e86a9a", "#a86bff"];
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = "#f4efe6";
        g.fillRect(i * 64, j * 64, 64, 64);
        g.fillStyle = cs[(i * 3 + j) % 6];
        g.fillRect(i * 64 + 8, j * 64 + 8, 48, 48);
        g.fillStyle = cs[(i + j * 2 + 2) % 6];
        g.fillRect(i * 64 + 20, j * 64 + 20, 24, 24);
      }
  });
const Manta: React.FC<{ p: V; s: V; rot?: V }> = ({ p, s, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot}>
    <boxGeometry args={s} />
    <meshToonMaterial map={crochetTex()} gradientMap={gradient()} />
  </mesh>
);
// manta na cabeça de quem está em pos (rotY = rotação do personagem)
const MantaHead: React.FC<{ pos: V; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Manta p={[0, 3.66, 0]} s={[1.3, 0.16, 1.25]} rot={[0, 0, 0.12]} />
    <Manta p={[-0.68, 3.2, -0.05]} s={[0.1, 0.9, 1.2]} rot={[0, 0, 0.1]} />
    <Manta p={[0.7, 3.25, -0.05]} s={[0.1, 0.8, 1.2]} rot={[0, 0, 0.1]} />
  </group>
);
// foto/tela desenhada
const liliDraw = (g: CanvasRenderingContext2D, x: number, y: number, s: number, rot = 0, expr: Expr = "happy") => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = "#f8d0e0";
  g.beginPath();
  g.ellipse(0, s * 1.35, s * 1.1, s * 0.28, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#1a1016";
  g.lineWidth = s * 0.04;
  g.stroke();
  g.fillStyle = "#e86a9a";
  g.fillRect(-s * 0.3, s * 1.45, s * 0.2, s * 0.8);
  g.fillRect(s * 0.1, s * 1.45, s * 0.2, s * 0.8);
  drawHead(g, 0, 0, s, { skin: "#b9774f", hair: "#2b1a12", bun: true, shirt: "#e86a9a", expr });
  g.restore();
};
const zezeDraw = (g: CanvasRenderingContext2D, x: number, y: number, s: number, expr: Expr = "happy") => {
  drawHead(g, x, y, s, { skin: "#e3b48f", hair: "#e4e4ea", bun: true, shirt: "#8a6ab8", expr });
  g.fillStyle = "#e0444a";
  g.fillRect(x - s * 0.08, y + s * 0.08, s * 0.16, s * 0.12);
};
const heart = (g: CanvasRenderingContext2D, x: number, y: number, s: number, c = "#ff3b6b") => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.35, y - s, x, y - s * 0.4);
  g.bezierCurveTo(x + s * 0.35, y - s, x + s, y - s * 0.3, x, y + s * 0.35);
  g.fill();
};
type Screen = "call" | "lag" | "vo" | "lili";
const screenTex = (kind: Screen, f = 0) =>
  canvasTex("scr" + kind + (kind === "lag" ? f % 8 : ""), 360, 680, (g) => {
    if (kind === "call") {
      g.fillStyle = "#1f2f6b";
      g.fillRect(0, 0, 360, 680);
      g.fillStyle = "#3a4f9a";
      g.beginPath();
      g.arc(180, 250, 120, 0, Math.PI * 2);
      g.fill();
      zezeDraw(g, 180, 240, 150);
      g.font = "900 96px Montserrat, sans-serif";
      g.textAlign = "center";
      g.fillStyle = "#fff";
      g.fillText("VÓ", 150, 480);
      heart(g, 262, 450, 40);
      g.font = "700 30px Poppins, sans-serif";
      g.fillText("chamada de vídeo", 180, 530);
      g.fillStyle = "#3fd16b";
      g.beginPath();
      g.arc(110, 610, 42, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#e0242a";
      g.beginPath();
      g.arc(250, 610, 42, 0, Math.PI * 2);
      g.fill();
    } else if (kind === "lag" || kind === "lili") {
      g.fillStyle = "#3a1a3a";
      g.fillRect(0, 0, 360, 680);
      g.fillStyle = "#ffe9a0";
      g.beginPath();
      g.moveTo(180, 0);
      g.lineTo(40, 560);
      g.lineTo(320, 560);
      g.fill();
      g.fillStyle = "#6b3f22";
      g.fillRect(0, 560, 360, 120);
      liliDraw(g, 180, 300, 110, kind === "lag" ? 0.45 : 0, kind === "lag" ? "shocked" : "happy");
      if (kind === "lag") {
        // pixelado + carregando
        for (let i = 0; i < 9; i++) {
          g.fillStyle = ["#b9774f", "#e86a9a", "#f8d0e0", "#3a1a3a"][i % 4];
          g.fillRect(90 + ((i * 53) % 180), 220 + ((i * 37) % 200), 44, 44);
        }
        g.fillStyle = "rgba(0,0,0,0.45)";
        g.fillRect(0, 0, 360, 680);
        g.strokeStyle = "#ffffff";
        g.lineWidth = 16;
        g.lineCap = "round";
        const a0 = (f % 8) * (Math.PI / 4);
        g.beginPath();
        g.arc(180, 340, 60, a0, a0 + Math.PI * 1.4);
        g.stroke();
        g.font = "800 34px Poppins, sans-serif";
        g.textAlign = "center";
        g.fillStyle = "#fff";
        g.fillText("carregando...", 180, 460);
      }
    } else {
      // vó na primeira fila
      g.fillStyle = "#7a2340";
      g.fillRect(0, 0, 360, 680);
      g.fillStyle = "#c0242a";
      for (let x = 0; x < 4; x++) g.fillRect(10 + x * 90, 460, 80, 220);
      zezeDraw(g, 180, 330, 170, "happy");
      g.fillStyle = "#c0242a";
      g.fillRect(70, 470, 220, 210);
      g.font = "900 44px Montserrat, sans-serif";
      g.textAlign = "center";
      g.fillStyle = "#ffd21f";
      g.fillText("1ª FILA", 180, 90);
    }
  });
const Phone: React.FC<{ p: V; rot?: V; kind: Screen; f?: number; s?: number }> = ({ p, rot = [0, 0, 0], kind, f = 0, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <IBox size={[0.98, 1.84, 0.1]} color="#1a1a22" r={0.1} ink={0.02} />
    <mesh position={[0, 0, 0.056]}>
      <planeGeometry args={[0.86, 1.62]} />
      <meshBasicMaterial map={screenTex(kind, f)} toneMapped={false} />
    </mesh>
  </group>
);

// ================= cenários =================
// ônibus por dentro (frente em z = -8)
const BusIn: React.FC<{ t: number; shake?: number }> = ({ t, shake: sk = 0 }) => {
  const dx = Math.sin(t * 9) * sk * 0.08;
  return (
    <group position={[dx, 0, 0]} rotation={[0, 0, Math.sin(t * 7) * sk * 0.03]}>
      <Sky c="#9fd8ff" fog={[30, 70]} />
      <Lights mood="day" />
      <pointLight position={[0, 4.4, -3]} color="#fff4dc" intensity={30} distance={16} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
        <planeGeometry args={[5, 16]} />
        <meshToonMaterial color="#5a6070" gradientMap={gradient()} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, -2]}>
        <planeGeometry args={[5, 16]} />
        <meshToonMaterial color="#e8e4d8" gradientMap={gradient()} />
      </mesh>
      {[-2.3, 2.3].map((x) => (
        <group key={x}>
          <IBox size={[0.2, 1.6, 16]} color="#f2b632" position={[x, 0.8, -2]} r={0.04} ink={0.03} />
          <IBox size={[0.2, 0.9, 16]} color="#f2b632" position={[x, 4.55, -2]} r={0.04} ink={0.03} />
          {[-7, -4, -1, 2, 5].map((z) => (
            <IBox key={z} size={[0.12, 2.6, 2.6]} color="#bfe8ff" emissive="#5a9ac8" position={[x, 2.9, z]} r={0.04} ink={0.03} />
          ))}
        </group>
      ))}
      {[-1, 2, 5].map((z) => [-1.6, 1.6].map((x) => (
        <group key={x + "_" + z}>
          <IBox size={[1.2, 0.3, 1.1]} color="#2f6db3" position={[x, 0.95, z]} r={0.08} ink={0.03} />
          <IBox size={[1.2, 1.3, 0.2]} color="#2f6db3" position={[x, 1.7, z + 0.55]} r={0.08} ink={0.03} />
          <IBox size={[0.2, 0.8, 0.2]} color="#444" position={[x, 0.4, z]} ink={0.02} />
        </group>
      )))}
      {[-5, -2, 1, 4].map((z) => [-0.9, 0.9].map((x) => <IBox key={x + "p" + z} size={[0.12, 5, 0.12]} color="#ffd21f" position={[x, 2.5, z]} ink={0.02} />))}
      {/* catraca */}
      <group position={[1.5, 0, -4.2]}>
        <IBox size={[0.7, 1.3, 0.8]} color="#9aa6b2" position={[0, 0.65, 0]} r={0.08} ink={0.03} />
        {[0, 2.1, 4.2].map((a) => <IBox key={a} size={[0.08, 0.08, 0.9]} color="#d0d6dc" position={[-0.4, 1.25, 0]} rotation={[a, 0, 0]} ink={0.015} />)}
        <Tag p={[0, 1.0, 0.41]} lines={["CATRACA"]} bg="#22305a" s={[0.6, 0.2]} px={256} />
      </group>
      {/* painel, volante, para-brisa */}
      <IBox size={[4.6, 1.6, 0.8]} color="#3a3a44" position={[0, 0.8, -7.6]} r={0.08} ink={0.04} />
      <IBox size={[1.0, 0.3, 1.0]} color="#22305a" position={[-1.3, 0.95, -6.0]} r={0.08} ink={0.03} />
      <mesh position={[-1.3, 2.2, -6.9]} rotation={[-0.9, 0, 0]}>
        <torusGeometry args={[0.45, 0.07, 8, 24]} />
        <meshToonMaterial color="#1a1a22" gradientMap={gradient()} />
      </mesh>
      <IBox size={[4.6, 2.6, 0.1]} color="#bfe8ff" emissive="#5a9ac8" position={[0, 3.0, -8.0]} r={0.04} ink={0.03} />
      <Tag p={[0.3, 4.55, -7.9]} lines={["LINHA 47"]} bg="#111" fg="#ffb020" s={[2.4, 0.6]} />
    </group>
  );
};
// ônibus de fora em zigue-zague
const ZigBus: React.FC<{ x: number; t: number; amt?: number }> = ({ x, t, amt = 1 }) => (
  <group position={[x, 0, 1.8 + Math.sin(t * 5) * 1.2 * amt]} rotation={[0, Math.cos(t * 5) * 0.35 * amt, Math.sin(t * 10) * 0.03 * amt]}>
    <Bus x={0} z={0} />
    <Tag p={[0, 2.0, 1.62]} lines={["LINHA 47"]} bg="#111" fg="#ffb020" s={[2.6, 0.6]} both />
  </group>
);
// teatro da escola: palco em z < -2, fileiras em z = 2, 4.2, 6.4, 8.6 (todos olham para -z)
const ROWZ = (r: number) => 2 + r * 2.2;
const SEATX = [-4.5, -3, -1.5, 0, 1.5, 3, 4.5];
const sitPos = (x: number, r = 0): V => [x, -0.25, ROWZ(r)];
const curtainTex = () =>
  canvasTex("cortina", 256, 512, (g) => {
    for (let i = 0; i < 8; i++) {
      const gr = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0);
      gr.addColorStop(0, "#8a1420");
      gr.addColorStop(0.5, "#d8303a");
      gr.addColorStop(1, "#8a1420");
      g.fillStyle = gr;
      g.fillRect(i * 32, 0, 32, 512);
    }
  });
const posterTex = () =>
  canvasTex("posterbale", 384, 512, (g) => {
    g.fillStyle = "#ffd6e6";
    g.fillRect(0, 0, 384, 512);
    g.strokeStyle = "#7a2340";
    g.lineWidth = 14;
    g.strokeRect(7, 7, 370, 498);
    g.textAlign = "center";
    g.fillStyle = "#7a2340";
    g.font = "900 40px Montserrat, sans-serif";
    g.fillText("APRESENTAÇÃO", 192, 70);
    g.font = "900 96px Montserrat, sans-serif";
    g.fillStyle = "#e0457b";
    g.fillText("DE BALÉ", 192, 170);
    liliDraw(g, 192, 300, 80, 0, "happy");
    g.fillStyle = "#7a2340";
    g.font = "800 34px Poppins, sans-serif";
    g.fillText("HOJE · ESCOLA", 192, 480);
  });
const Seat: React.FC<{ x: number; r: number; sign?: boolean }> = ({ x, r, sign }) => {
  const z = ROWZ(r);
  return (
    <group>
      <IBox size={[1.25, 0.3, 1.0]} color="#c0242a" position={[x, 0.72, z]} r={0.1} ink={0.03} />
      <IBox size={[1.25, 1.5, 0.22]} color="#c0242a" position={[x, 1.45, z + 0.55]} r={0.1} ink={0.03} />
      <IBox size={[0.18, 0.62, 0.8]} color="#3a2a2a" position={[x - 0.66, 0.6, z]} ink={0.02} />
      {sign && (
        <>
          <IBox size={[0.08, 2.6, 0.08]} color="#3a3a44" position={[x + 0.5, 2.3, z + 0.68]} ink={0.02} />
          <Tag p={[x, 3.85, z + 0.7]} lines={["1ª FILA · TÉO"]} bg="#ffd21f" fg="#111" s={[2.0, 0.62]} rot={[0, Math.PI, 0]} both />
        </>
      )}
    </group>
  );
};
const AUD: { x: number; r: number; i: number }[] = [
  { x: -4.5, r: 1, i: 0 }, { x: -1.5, r: 1, i: 2 }, { x: 1.5, r: 1, i: 4 }, { x: 4.5, r: 1, i: 1 },
  { x: -3, r: 2, i: 3 }, { x: 0, r: 2, i: 5 }, { x: 3, r: 2, i: 0 }, { x: -4.5, r: 3, i: 4 }, { x: 1.5, r: 3, i: 2 }, { x: -1.5, r: 3, i: 1 },
];
const NB = { prog: { x: -1.5, look: NPCS[3] }, umb: { x: 1.5, look: NPCS[0] }, jump: { x: -3, look: NPCS[1] }, far: { x: 3, look: NPCS[5] } };
const Teatro: React.FC<{ t: number; open?: number; peek?: boolean; stageLight?: number; turn?: number; audExpr?: Expr; clap?: boolean; front?: boolean; aud?: boolean }> = ({ t, open = 0, stageLight = 0, turn = 0, audExpr = "smile", clap, front = true, aud = true }) => {
  const fl = useMemo(() => stoneTex("#a8703c", "#00000022", 2, 10, [8, 8]), []);
  return (
    <group>
      <Sky c="#3a1a2a" fog={[30, 70]} />
      <hemisphereLight args={["#ffe2c0", "#5a3040", 1.5]} />
      <directionalLight position={[-6, 14, 16]} intensity={1.3} color="#fff0d8" />
      <pointLight position={[0, 9, 6]} color="#ffdcae" intensity={60} distance={30} decay={1.3} />
      <pointLight position={[0, 8, -5]} color={stageLight > 0.5 ? "#fff4d0" : "#ffb0a0"} intensity={stageLight > 0.5 ? 90 : 25} distance={20} decay={1.3} />
      {/* piso, paredes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[22, 30]} />
        <meshToonMaterial map={fl} gradientMap={gradient()} />
      </mesh>
      <mesh position={[0, 7, -10]}>
        <planeGeometry args={[22, 14]} />
        <meshToonMaterial color="#4a2050" gradientMap={gradient()} />
      </mesh>
      <mesh position={[0, 7, 14]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[22, 14]} />
        <meshToonMaterial color="#7a2340" gradientMap={gradient()} />
      </mesh>
      {[-9, 9].map((x) => (
        <mesh key={x} position={[x, 7, 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[30, 14]} />
          <meshToonMaterial color="#8a2a48" gradientMap={gradient()} />
        </mesh>
      ))}
      {[-9, 9].map((x) => [-0.5, 4.5, 9.5].map((z) => (
        <group key={x + "l" + z} position={[x * 0.97, 5.5, z]}>
          <mesh>
            <sphereGeometry args={[0.35, 14, 10]} />
            <meshBasicMaterial color="#fff2c0" toneMapped={false} />
          </mesh>
        </group>
      )))}
      {/* palco */}
      <IBox size={[17, 1.4, 8]} color="#6b3f22" position={[0, 0.7, -6]} r={0.05} ink={0.05} />
      <IBox size={[17, 0.2, 0.3]} color="#ffd21f" position={[0, 1.42, -2.0]} r={0.03} ink={0.02} />
      {/* luz do palco */}
      {stageLight > 0 && (
        <mesh position={[0, 1.45, -5]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.4 * stageLight, 32]} />
          <meshBasicMaterial color="#fff6d0" transparent opacity={0.55 * stageLight} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* cortina (planos virados para a plateia) */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * (4.25 + open * 6.2), 5.9, -2.4]}>
          <planeGeometry args={[8.5, 9]} />
          <meshToonMaterial map={curtainTex()} gradientMap={gradient()} />
        </mesh>
      ))}
      <mesh position={[0, 10.8, -2.3]}>
        <planeGeometry args={[18, 1.6]} />
        <meshToonMaterial color="#e0b030" gradientMap={gradient()} />
      </mesh>
      {/* cartaz */}
      <group position={[-5.6, 1.4, -1.6]}>
        <IBox size={[0.1, 2.2, 0.1]} color="#5a3a2a" position={[0, 1.1, 0]} ink={0.02} />
        <mesh position={[0, 3.3, 0.06]}>
          <planeGeometry args={[2.7, 3.6]} />
          <meshBasicMaterial map={posterTex()} toneMapped={false} />
        </mesh>
      </group>
      {/* cadeiras */}
      {[0, 1, 2, 3].map((r) => SEATX.map((x) => <Seat key={r + "_" + x} x={x} r={r} sign={r === 0 && x === 0} />))}
      {/* plateia */}
      {aud &&
        AUD.map((a, k) => (
          <Char key={k} look={NPCS[a.i]} pos={sitPos(a.x, a.r)} sit={1} rotY={Math.PI + turn * (a.x > 0 ? -0.9 : 0.9)} expr={audExpr} armR={clap ? -1.5 + Math.abs(Math.sin(t * 14 + k)) * 0.4 : 0} armL={clap ? -1.5 + Math.abs(Math.sin(t * 14 + k + 1)) * 0.4 : 0} />
        ))}
      {front && <Char look={NB.far.look} pos={sitPos(NB.far.x)} sit={1} rotY={Math.PI + turn * -0.9} expr={audExpr} armR={clap ? -1.5 + Math.abs(Math.sin(t * 14)) * 0.4 : 0} />}
    </group>
  );
};
// sala da vó
const floralTex = () =>
  canvasTex("floral", 256, 256, (g) => {
    g.fillStyle = "#f08aa8";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 18; i++) {
      const x = (i * 71) % 256, y = (i * 113) % 256;
      g.fillStyle = ["#fff2f6", "#ffd21f", "#ffffff"][i % 3];
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        g.arc(x + Math.cos(k * 1.256) * 10, y + Math.sin(k * 1.256) * 10, 8, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#e85d3a";
      g.beginPath();
      g.arc(x, y, 6, 0, Math.PI * 2);
      g.fill();
    }
  });
const staticTex = (f: number) =>
  canvasTex("chiado" + (f % 6), 128, 96, (g) => {
    let s = (f % 6) * 7919 + 1;
    for (let y = 0; y < 96; y += 4)
      for (let x = 0; x < 128; x += 4) {
        s = (s * 16807) % 2147483647;
        const v = 120 + (s % 120);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 4, 4);
      }
  });
const SOFA: V = [0, 0, -2.0];
const sofaSit = (x: number): V => [x, -0.2, -1.7];
const Sala: React.FC<{ t: number; f: number; catFall?: number; phone?: boolean; mesa?: boolean; manta?: boolean }> = ({ f, catFall = 0, phone, mesa = true, manta = true }) => {
  const ft = floralTex();
  return (
    <Interior wall="#f2d39a" floor="#a8703c" mood="day">
      {/* papel de parede com listras */}
      {Array.from({ length: 10 }).map((_, i) => <IBox key={i} size={[0.25, 14, 0.04]} color="#e8b878" position={[-12 + i * 2.6, 6, -3.95]} ink={0} />)}
      <IBox size={[2.2, 1.6, 0.1]} color="#7a4f28" position={[-2.6, 5.0, -3.9]} ink={0.03} />
      <mesh position={[-2.6, 5.0, -3.83]}>
        <planeGeometry args={[1.9, 1.3]} />
        <meshBasicMaterial map={screenTex("lili")} toneMapped={false} />
      </mesh>
      {/* sofá florido */}
      <group position={SOFA}>
        <mesh position={[0, 0.45, 0.2]}>
          <boxGeometry args={[4.4, 0.9, 1.6]} />
          <meshToonMaterial map={ft} gradientMap={gradient()} />
        </mesh>
        <mesh position={[0, 1.4, -0.75]}>
          <boxGeometry args={[4.4, 1.9, 0.5]} />
          <meshToonMaterial map={ft} gradientMap={gradient()} />
        </mesh>
        {[-2.35, 2.35].map((x) => (
          <mesh key={x} position={[x, 0.75, 0.15]}>
            <boxGeometry args={[0.5, 1.5, 1.8]} />
            <meshToonMaterial map={ft} gradientMap={gradient()} />
          </mesh>
        ))}
        {manta && <Manta p={[-1.1, 2.3, -0.7]} s={[1.8, 0.12, 0.9]} rot={[0.5, 0, 0]} />}
      </group>
      {/* mesinha lateral com o gato */}
      <IBox size={[1.1, 1.3, 1.0]} color="#7a4f28" position={[3.2, 0.65, -1.9]} ink={0.04} />
      <PCat p={[3.15 + catFall * 0.2, 1.3 + (catFall > 0 ? 0 : 0), -1.9]} rotY={-0.4} fall={catFall} />
      {phone && <Phone p={[2.85, 1.75, -1.85]} rot={[0, -0.3, -0.12]} kind="vo" s={0.42} />}
      {/* TV chiando */}
      <group position={[-3.6, 0, -0.4]} rotation={[0, 0.75, 0]}>
        <IBox size={[1.4, 1.0, 1.0]} color="#7a4f28" position={[0, 0.5, 0]} ink={0.03} />
        <IBox size={[1.7, 1.3, 1.1]} color="#5a5a66" position={[0, 1.65, 0]} r={0.12} ink={0.04} />
        <mesh position={[0, 1.65, 0.56]}>
          <planeGeometry args={[1.3, 0.95]} />
          <meshBasicMaterial map={staticTex(f)} toneMapped={false} />
        </mesh>
        <IBox size={[0.04, 0.7, 0.04]} color="#333" position={[-0.3, 2.6, 0]} rotation={[0, 0, 0.4]} ink={0} />
        <IBox size={[0.04, 0.7, 0.04]} color="#333" position={[0.3, 2.6, 0]} rotation={[0, 0, -0.4]} ink={0} />
      </group>
      {/* mesinha de centro */}
      {mesa && (
        <group position={[0.4, 0, 0.6]}>
          <IBox size={[2.2, 0.15, 1.1]} color="#a8703c" position={[0, 0.9, 0]} ink={0.03} />
          {[-0.9, 0.9].map((x) => <IBox key={x} size={[0.15, 0.85, 0.15]} color="#7a4f28" position={[x, 0.43, 0]} ink={0.02} />)}
          <Bolo p={[-0.55, 0.98, 0]} s={0.8} />
          <Xicara p={[0.25, 0.98, 0.2]} />
        </group>
      )}
    </Interior>
  );
};
// cozinha da vó com a foto da Lili na geladeira
const CozinhaVo: React.FC = () => (
  <Interior wall="#bfe3c8" floor="#d9a87a" mood="day">
    <IBox size={[1.7, 3.4, 1.3]} color="#eef2f6" position={[1.6, 1.7, -3.1]} r={0.15} ink={0.05} />
    <IBox size={[1.72, 0.06, 1.32]} color="#9aa6b2" position={[1.6, 2.3, -3.1]} ink={0} />
    <mesh position={[1.5, 2.9, -2.43]} rotation={[0, 0, 0.06]}>
      <planeGeometry args={[0.85, 1.1]} />
      <meshBasicMaterial map={screenTex("lili")} toneMapped={false} />
    </mesh>
    <IBox size={[0.18, 0.18, 0.06]} color="#e0242a" position={[1.5, 3.42, -2.4]} r={0.06} ink={0.01} />
    <IBox size={[2.6, 1.9, 1.4]} color="#e8735a" position={[-1.6, 0.95, -3.2]} ink={0.05} />
    <IBox size={[2.6, 0.08, 1.4]} color="#f4efe6" position={[-1.6, 1.94, -3.2]} ink={0.02} />
    <Bolo p={[-1.6, 1.98, -3.0]} s={0.9} />
  </Interior>
);
// mapa da cidade (vista de cima)
const Mapa: React.FC<{ t: number; draw: number }> = ({ draw }) => {
  const A: V = [-4.2, 0, 9], B: V = [0, 0, 0], C2: V = [4.2, 0, -14];
  const pts: V[] = [];
  for (let i = 0; i <= 40; i++) {
    const k = i / 40;
    const p = k < 0.4 ? lv(A, B, k / 0.4) : lv(B, C2, (k - 0.4) / 0.6);
    pts.push(p);
  }
  return (
    <group>
      <Sky c="#8fd0ff" fog={[60, 160]} />
      <Lights mood="day" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshToonMaterial color="#6cc46a" gradientMap={gradient()} />
      </mesh>
      {[-8, 8].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x * 0.5, 0.02, 0]}>
          <planeGeometry args={[1.4, 80]} />
          <meshToonMaterial color="#4a4e5c" gradientMap={gradient()} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -5]}>
        <planeGeometry args={[80, 1.4]} />
        <meshToonMaterial color="#4a4e5c" gradientMap={gradient()} />
      </mesh>
      {[[-8, 3], [-6, -9], [7, 6], [8, -4], [-7, -18], [1, -20], [8, 14], [-1, 14], [-8, 14]].map(([x, z], i) => (
        <group key={i} scale={0.4}>
          <House p={[x / 0.4, 0, z / 0.4]} w={5} h={5} c={HOUSE_COLS[i % 7]} />
        </group>
      ))}
      <group scale={0.4}>
        <House p={[A[0] / 0.4, 0, A[2] / 0.4]} w={5} h={5} c="#f2b632" />
        <House p={[C2[0] / 0.4, 0, C2[2] / 0.4]} w={5} h={5} c="#a86bff" />
      </group>
      <IBox size={[4, 2.6, 3]} color="#c0242a" position={[B[0], 1.3, B[2]]} r={0.1} ink={0.05} />
      <IBox size={[4.2, 0.4, 3.2]} color="#e0b030" position={[B[0], 2.7, B[2]]} r={0.05} ink={0.04} />
      {pts.map((p, i) => (i / 40 <= draw && i % 2 === 0 ? <IBox key={i} size={[0.5, 0.12, 0.5]} color="#ffffff" position={[p[0], 0.4, p[2]]} r={0.05} ink={0.02} /> : null))}
      <Tag p={[A[0], 4.2, A[2]]} lines={["TÉO"]} bg="#f2b632" fg="#111" s={[2.4, 1.0]} rot={[-0.7, 0, 0]} />
      <Tag p={[B[0], 4.6, B[2]]} lines={["TEATRO"]} bg="#c0242a" s={[3.4, 1.0]} rot={[-0.7, 0, 0]} />
      <Tag p={[C2[0], 4.2, C2[2]]} lines={["VÓ ZEZÉ"]} bg="#a86bff" s={[3.4, 1.0]} rot={[-0.7, 0, 0]} />
    </group>
  );
};

// ================= planos =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; tint?: string; flash?: number; glow?: string; split?: { node: React.ReactNode; cam: Cam }; top?: string; hud?: boolean; cloud?: boolean; rew?: boolean };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const P = (p: Partial<React.ComponentProps<typeof Char>> & { look: Look; pos: V }) => <Char {...p} />;
const camAt = (lt: number, d: number, p0: number[], p1: number[], look: number[], fov = 44, roll = 0) => glide(lt, d, p0, p1, look, look, fov, roll);
// close num rosto (cabeça em hy) olhando de (dx,dz) relativo
const face = (lt: number, d: number, head: V, off: V, push = 0.15, fov = 38, roll = 0): Cam => {
  const k = smooth(lt, 0, d);
  const s = (1 - push * k) * 1.9;
  return { pos: [head[0] + off[0] * s, head[1] + off[1] * s, head[2] + off[2] * s], look: [head[0], head[1] - 0.15, head[2]], fov, roll };
};
const headOf = (pos: V, sc = 1): V => [pos[0], pos[1] + 3.03 * sc, pos[2]];

function shotAt(t: number, m: number, f: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  const list: [number, (lt: number) => Omit<S3, "kind">][] = [];
  const add = (at: number, fn: (lt: number) => Omit<S3, "kind">) => list.push([at, fn]);
  const town = (extra?: Partial<React.ComponentProps<typeof Town>>) => <Town mood="day" t={t} {...extra} />;
  const TS = sitPos(0);
  const TH = headOf(TS);
  // plateia fixa da 1ª fila (vizinhos)
  const front = (o: { lean?: number; umb?: number; jump?: number; expr?: Expr } = {}) => (
    <>
      <Lean p={sitPos(NB.prog.x)} roll={o.lean ? o.lean : 0}>
        <P look={NB.prog.look} pos={[0, 0, 0]} sit={1} rotY={Math.PI} expr={o.expr ?? "smile"} sweat={!!o.lean} />
        <IBox size={[0.6, 0.08, 0.8]} color="#ff8ad8" position={[0, 1.35, -0.55]} rotation={[0.3, 0, 0]} ink={0.015} />
      </Lean>
      <Lean p={sitPos(NB.umb.x)} roll={o.lean ? -o.lean : 0}>
        <P look={NB.umb.look} pos={[0, 0, 0]} sit={1} rotY={Math.PI} expr={o.expr ?? "smile"} armL={o.umb ? -1.2 : 0} />
        {o.umb !== undefined && <Umbrella p={[0.85, 1.4, -0.6]} open={o.umb} c="#ff5fb0" />}
      </Lean>
      <P look={NB.jump.look} pos={o.jump ? [NB.jump.x, -0.25 + Math.sin(Math.min(1, o.jump) * Math.PI) * 1.6, ROWZ(0) + Math.min(1, o.jump) * 2.2] : sitPos(NB.jump.x)} sit={o.jump && o.jump < 1 ? 0.3 : 1} rotY={Math.PI} expr={o.jump ? "shocked" : o.expr ?? "smile"} armR={o.jump && o.jump < 1 ? -2.8 : 0} armL={o.jump && o.jump < 1 ? -2.8 : 0} />
    </>
  );
  const teatro = (extra?: Partial<React.ComponentProps<typeof Teatro>>) => <Teatro t={t} {...extra} />;
  const teoSeat = (o: Partial<React.ComponentProps<typeof Char>> = {}, lean = 0) => (
    <Lean p={TS} lean={-lean}>
      <P look={TEO_F} pos={[0, 0, 0]} sit={1} rotY={Math.PI} expr="smile" {...o} />
    </Lean>
  );
  const voSeat = (o: Partial<React.ComponentProps<typeof Char>> = {}) => <P look={ZEZE} pos={TS} sit={1} rotY={Math.PI} expr="shocked" {...o} />;
  const SOF_T = sofaSit(-0.9), SOF_V = sofaSit(0.9);
  const sala = (extra?: Partial<React.ComponentProps<typeof Sala>>) => <Sala t={t} f={f} {...extra} />;
  const teoSofa = (o: Partial<React.ComponentProps<typeof Char>> = {}, lean = 0, manta = true) => (
    <>
      <Lean p={SOF_T} lean={lean}>
        <P look={TEO_F} pos={[0, 0, 0]} sit={1} rotY={0.15} expr="shocked" {...o} />
      </Lean>
      {manta && <MantaHead pos={[SOF_T[0], SOF_T[1], SOF_T[2]]} rotY={0.15} />}
    </>
  );
  const stageCam = (lt: number, d: number, a: number[], b: number[], look: number[], fov = 46) => camAt(lt, d, a, b, look, fov);

  // ---------- 0: ATCHIM do Caio no ônibus (0,0 s)
  const CA: V = [0.1, 0, -3.4];
  add(0, (lt) => {
    const sw = t >= SW(0);
    const ls = sw ? 0 : sneezeLean(lt);
    return {
      top: "ATCHIM = TROCA",
      flash: t >= SW(0) && t < SW(0) + 0.07 ? 0.15 : 0,
      cam: face(lt, 1.2, headOf(CA), [0.35, 0.05, 2.3], sw ? -0.5 : 0.2, 40, shake(t, SW(0), 0.05)),
      node: (
        <>
          <BusIn t={t} />
          {!sw ? (
            <Lean p={CA} lean={ls}>
              <P look={CAIO} pos={[0, 0, 0]} rotY={0.15} expr={lt < 0.3 ? "worried" : "determined"} nose={1.25} noseWob={wob(t)} armR={-1.3} />
              <Ticket p={[0.9, 2.25, 1.15]} />
            </Lean>
          ) : (
            <>
              <P look={OSMAR_BUS} pos={CA} rotY={0.15} expr="shocked" armR={-1.3} />
              <Ticket p={[CA[0] + 0.9, 2.25, CA[2] + 1.15]} />
            </>
          )}
          <Shock p={[CA[0], CA[1] + 1.1, CA[2]]} lt={t - SW(0)} />
          <Puf p={CA} lt={t - SW(0)} />
          <Pollen p={[CA[0], 2.95, CA[2] + 0.8]} t={t} n={8} />
        </>
      ),
    };
  });
  const DRV: V = [-1.3, -0.15, -6.0];
  add(1.2, (lt) => ({
    top: "ATCHIM = TROCA",
    cam: camAt(lt, 1.0, [1.6, 3.4, -3.2], [1.3, 3.3, -3.7], [-1.3, 2.6, -6.0], 46, shake(t, 1.2, 0.03)),
    node: (
      <>
        <BusIn t={t} shake={0.6} />
        <P look={CAIO} pos={DRV} sit={1} rotY={1.1} expr="shocked" armR={-1.6} armL={-1.6} />
        <Puf p={DRV} lt={lt + 0.3} s={0.8} />
      </>
    ),
  }));
  add(2.1, (lt) => ({
    top: "ATCHIM = TROCA",
    cam: glide(lt, 1.2, [3, 10, 17], [2, 9.4, 15.5], [0, 1.6, 1], [0, 1.6, 1], 50),
    node: (
      <>
        {town({ walkers: 4 })}
        <ZigBus x={4 - lt * 4} t={t} />
        <P look={NPCS[2]} pos={[-2.4, 0, 6.5]} expr="shocked" />
        <P look={NPCS[4]} pos={[-4.4, 0, -2.6]} expr="shocked" />
        <Puf p={[-2.4, 0, 6.5]} lt={(lt + 0.6) % 1} s={0.8} />
        <Puf p={[-4.4, 0, -2.6]} lt={(lt + 0.1) % 1} s={0.8} />
      </>
    ),
  }));
  // ---------- 2: rebobina — último toque
  add(L[2], (lt) => ({
    top: "◀◀ ÚLTIMO TOQUE",
    rew: true,
    tint: "rgba(40,90,200,0.16)",
    cam: camAt(lt, 1.3, [2.0, 4.6, 0.2], [1.8, 4.4, -0.4], [-0.4, 2.2, -5.6], 48),
    node: (
      <>
        <BusIn t={t} />
        <P look={CAIO} pos={[0.6, 0, -5.4]} rotY={-Math.PI / 2 + 0.4} expr="smile" armR={-1.4} />
        <P look={OSMAR} pos={DRV} sit={1} rotY={Math.PI / 2 - 0.2} expr="smile" armL={-1.3} />
        <IBox size={[0.42, 0.26, 0.04]} color="#fff6c0" position={[-0.45, 2.2, -5.0]} r={0.02} ink={0.015} />
      </>
    ),
  }));
  add(W(2, 6), (lt) => ({
    top: "◀◀ ÚLTIMO TOQUE",
    cam: face(lt, 1.2, headOf(CA), [-0.5, 0.2, 2.6], 0.15, 40),
    node: (
      <>
        <BusIn t={t} />
        <Lean p={CA} roll={0.12}>
          <P look={OSMAR} pos={[0, 0, 0]} rotY={0.15} expr="shocked" armR={-1.3} sweat />
        </Lean>
        <Ticket p={[CA[0] + 0.95, 2.3, CA[2] + 1.1]} />
      </>
    ),
  }));
  // ---------- 3: a Lili dança em dez minutos
  add(L[3], (lt) => ({
    cam: camAt(lt, 1.4, [1.2, 4.4, 13], [1.0, 4.2, 11.6], [-1.6, 4.0, -2], 50),
    node: <>{teatro()}{front()}</>,
  }));
  add(W(3, 5), (lt) => ({
    cam: face(lt, 1.3, [0, 1.4 + 3.03 * SL, -2.9], [1.2, 0.6, 3.4], 0.2, 40),
    node: (
      <>
        {teatro({ open: 0.07, aud: false })}
        <P look={LILI} pos={[0.05, 1.4, -2.9]} scale={SL} expr="happy" armR={-1.0} />
      </>
    ),
  }));
  // ---------- 4: prometi a primeira fila... nariz coçando
  add(L[4], (lt) => ({
    cam: stageCam(lt, 1.4, [1.2, 3.8, -4.4], [0.9, 3.6, -3.6], [0, 2.8, 2.2], 46),
    node: <>{teatro()}{front()}{teoSeat({ expr: "happy", mouth: say(4) })}</>,
  }));
  add(W(4, 5), (lt) => ({
    cam: face(lt, 1.4, TH, [0.25, 0.1, -2.3], 0.18, 38),
    node: (
      <>
        {teatro()}
        {front()}
        {teoSeat({ expr: "worried", nose: 1.2, noseWob: wob(t), mouth: say(4) })}
        <Pollen p={[TH[0], TH[1] - 0.1, TH[2] - 0.7]} t={t} />
      </>
    ),
  }));
  // ---------- 5: Caio dirigindo sem carta
  add(L[5], (lt) => ({
    cam: glide(lt, 0.8, [-2, 7, 15.5], [-1.5, 6.6, 14.8], [0, 2, 1.8], [-2, 2, 1.8], 46),
    node: <>{town({ walkers: 3 })}<ZigBus x={6 - lt * 9} t={t} amt={1.3} /></>,
  }));
  add(W(5, 3), (lt) => ({
    cam: face(lt, 0.8, headOf(DRV), [1.2, 0.25, 0.75], 0.1, 42, shake(t, W(5, 3), 0.02) + Math.sin(t * 9) * 0.03),
    node: (
      <>
        <BusIn t={t} shake={1} />
        <P look={CAIO} pos={DRV} sit={1} rotY={1.1} expr="shocked" mouth={say(5)} armR={-1.5 + Math.sin(t * 9) * 0.3} armL={-1.5 - Math.sin(t * 9) * 0.3} sweat />
        <P look={NPCS[3]} pos={[1.5, 0, -1.6]} rotY={0.3 + Math.sin(t * 7) * 0.2} expr="shocked" armR={-2.9} />
      </>
    ),
  }));
  // ---------- 6: de manhã, a vó gripada me abraçou (flashback)
  const VD: V = [-3.6, 0, -4.3], TD: V = [-2.45, 0, -4.1];
  add(L[6], (lt) => ({
    top: "DE MANHÃ",
    hud: false,
    tint: "rgba(255,190,110,0.14)",
    cam: camAt(lt, 1.5, [-2.2, 3.6, 4.4], [-2.4, 3.4, 3.4], [-3.0, 2.4, -4.4], 46),
    node: (
      <>
        {town()}
        <P look={ZEZE_M} pos={VD} rotY={1.2} expr="happy" armR={-1.5} armL={-1.5} />
        <P look={TEO_F} pos={[TD[0], 0.15 + Math.abs(Math.sin(t * 5)) * 0.25, TD[2]]} rotY={-1.4} expr="happy" armR={-1.4} armL={-1.4} />
        <Bolo p={[-4.9, 0, -4.0]} s={0.9} />
        <IBox size={[0.9, 0.9, 0.9]} color="#a8703c" position={[-4.9, -0.45, -4.0]} ink={0.03} />
      </>
    ),
  }));
  add(W(6, 8), (lt) => ({
    top: "ÚLTIMO TOQUE: VÓ",
    hud: false,
    tint: "rgba(255,190,110,0.14)",
    cam: face(lt, 1.4, headOf(VD), [0.15, 0.35, 2.3], 0.12, 42),
    node: (
      <>
        {town()}
        <P look={ZEZE_M} pos={VD} rotY={0.9} expr="happy" armR={-1.5} armL={-1.5} />
        <P look={TEO_F} pos={[TD[0], 0.3, TD[2]]} rotY={-1.4} expr="happy" armR={-1.4} armL={-1.4} />
        <Tag p={[VD[0] + 0.4, 4.35 + Math.sin(t * 8) * 0.05, VD[2] + 0.6]} lines={["ÚLTIMO TOQUE ▼"]} bg="#ff5fb0" s={[1.8, 0.42]} rot={[0, 0.7, 0]} />
      </>
    ),
  }));
  // ---------- 7: Zezé — eu nunca vi a minha Lili dançar
  const VK: V = [-0.4, 0, -1.2];
  add(L[7], (lt) => ({
    hud: false,
    tint: "rgba(255,190,110,0.1)",
    cam: face(lt, 1.6, headOf(VK), [1.4, 0.2, 3.0], 0.15, 40),
    node: (
      <>
        <CozinhaVo />
        <P look={ZEZE} pos={VK} rotY={0.3} expr="worried" mouth={say(7)} armR={-1.5} />
        <IBox size={[0.3, 0.3, 0.06]} color="#ffffff" position={[VK[0] + 0.95, 2.05, VK[2] + 1.15]} r={0.05} ink={0.015} />
      </>
    ),
  }));
  // ---------- 8: mora do outro lado da cidade (mapa)
  add(L[8], (lt) => ({
    cam: glide(lt, 1.0, [0, 30, 18], [0, 28, 16], [0, 0, -3], [0, 0, -3], 52),
    node: <Mapa t={t} draw={smooth(t, L[8], W(8, 6))} />,
  }));
  add(W(8, 6), (lt) => ({
    cam: glide(lt, 1.0, [2, 18, 0], [3.6, 14, -6], [4.2, 0, -14], [4.2, 0, -14], 48),
    node: (
      <>
        <Mapa t={t} draw={smooth(t, L[8], W(8, 6))} />
        <Tag p={[2.6, 5.0, -12]} lines={["LONGE!"]} bg="#ffd21f" fg="#111" s={[2.8, 0.9]} rot={[-0.7, 0, 0]} />
      </>
    ),
  }));
  // ---------- 9: tentei dar a mão pro vizinho
  add(L[9], (lt) => ({
    cam: stageCam(lt, 1.2, [-1.6, 3.6, -3.4], [-1.3, 3.4, -2.8], [-0.8, 2.2, 2.2], 46),
    node: <>{teatro()}{front({ expr: "neutral" })}{teoSeat({ rotY: Math.PI + 0.55, expr: "smile", armR: -1.45, nose: 1.15, noseWob: wob(t) })}</>,
  }));
  add(W(9, 5), (lt) => ({
    cam: face(lt, 1.0, headOf(sitPos(NB.prog.x)), [-0.4, 0.1, -2.4], 0.12, 38),
    node: <>{teatro()}{front({ expr: "worried" })}{teoSeat({ rotY: Math.PI + 0.55, expr: "smile", armR: -1.45 })}</>,
  }));
  // ---------- 10: ninguém encosta em quem tá fungando
  add(L[10], (lt) => {
    const k = smooth(lt, 0.15, 0.5);
    return {
      cam: stageCam(lt, 1.5, [-3.6, 5.6, -4.2], [-3.2, 5.4, -3.6], [0.4, 1.6, 2.6], 54),
      node: <>{teatro({ turn: 0 })}{front({ lean: k * 0.35, umb: k, jump: smooth(lt, 0.2, 0.9), expr: "shocked" })}{teoSeat({ expr: "worried", armR: -1.45, nose: 1.15, noseWob: wob(t) })}</>,
    };
  });
  // ---------- 11: se eu espirrar, sofá da vó
  add(L[11], (lt) => ({
    cam: face(lt, 1.0, TH, [-0.2, 0.1, -2.3], 0.12, 38),
    node: <>{teatro()}{front({ lean: 0.35, umb: 1, jump: 1, expr: "worried" })}{teoSeat({ expr: "worried", nose: 1.2, noseWob: wob(t), mouth: say(11) })}</>,
  }));
  add(W(11, 5), (lt) => ({
    cloud: true,
    cam: camAt(lt, 1.6, [0.2, 3.6, 6.8], [0.1, 3.4, 5.8], [0, 1.8, -2.0], 48),
    node: <>{sala()}<P look={ZEZE} pos={SOF_V} sit={1} rotY={-0.1} expr="smile" /></>,
  }));
  // ---------- 12: segurei
  add(L[12], (lt) => ({
    cam: stageCam(lt, 1.4, [0.5, 3.5, -2.6], [0.4, 3.3, -2.0], [0, 2.5, 2], 44),
    node: <>{teatro()}{front({ lean: 0.35, umb: 1, jump: 1, expr: "worried" })}{teoSeat({ expr: "determined", armR: -2.2, armL: -2.2, sweat: true, nose: 1.3, noseWob: wob(t, 0.03) })}</>,
  }));
  // ---------- 13: espirro segurado volta em três
  add(L[13], (lt) => ({
    cam: face(lt, 0.8, TH, [0.1, 0.05, -2.0], 0.2, 36),
    node: <>{teatro()}{teoSeat({ expr: "shocked", sweat: true, nose: 1.3 + smooth(lt, 0, 0.6) * 0.7, noseWob: wob(t, 0.04) })}</>,
  }));
  add(W(13, 1), (lt) => {
    const y = Math.max(4.4, 11 - lt * lt * 40);
    return {
      flash: 0,
      cam: stageCam(lt, 1.2, [0.6, 4.4, -4.0], [0.5, 4.2, -3.6], [0, 3.6, 2], 48, ),
      node: (
        <>
          {teatro()}
          {front({ lean: 0.35, umb: 1, jump: 1, expr: "shocked" })}
          {teoSeat({ expr: "shocked", sweat: true, nose: 1.9, noseWob: wob(t, 0.04) })}
          <group position={[0, y, 0.9]} rotation={[0, Math.PI, Math.sin(lt * 18) * 0.12 * Math.exp(-lt * 3)]}>
            <IBox size={[0.06, 1.4, 0.06]} color="#333" position={[-1.2, 1.2, 0]} ink={0} />
            <IBox size={[0.06, 1.4, 0.06]} color="#333" position={[1.2, 1.2, 0]} ink={0} />
            <Tag p={[0, 0, 0]} lines={["⚠ ESPIRRO SEGURADO", "= 3 ESPIRROS"]} bg="#ffd21f" fg="#111" s={[3.0, 1.1]} both />
          </group>
        </>
      ),
    };
  });
  add(W(13, 4), (lt) => ({
    cam: face(lt, 1.0, TH, [-0.15, 0.1, -2.1], 0.15, 36, shake(t, W(13, 4) + 0.4, 0.02)),
    node: (
      <>
        {teatro()}
        {teoSeat({ expr: "shocked", sweat: true, nose: 2.0, noseWob: wob(t, 0.05) }, -smooth(lt, 0, 0.8) * 0.15)}
        <Tag p={[TH[0] - 0.9, TH[1] + 1.1, TH[2] - 0.9]} lines={["×3"]} bg="#e0242a" s={[0.8, 0.5]} rot={[0, Math.PI, 0]} />
      </>
    ),
  }));
  // ---------- 14-19: trio do vai e volta
  const sneezeSeat = (i: number, gold = false, withPot = false, manta = false) => (lt: number) => {
    const sw = t >= SW(i);
    return {
      flash: sw && t < SW(i) + (gold ? 0.14 : 0.07) ? (gold ? 0.95 : 0.18) : 0,
      glow: gold ? "rgba(255,210,31,0.35)" : undefined,
      cam: face(lt, 0.6, TH, [0.2, 0.25, -2.9], sw ? -0.35 : 0.15, 40, gold ? shake(t, SW(i), 0.1) * (t < SW(i) + 0.14 ? 1 : 0) : shake(t, SW(i), 0.04)),
      node: (
        <>
          {teatro()}
          {front({ lean: 0.35, umb: 1, jump: 1, expr: "shocked" })}
          {!sw ? (
            <>
              {teoSeat({ expr: "determined", nose: 1.6, noseWob: wob(t, 0.04), armR: withPot ? -2.15 : 0 }, sneezeLean(lt))}
              {manta && <MantaHead pos={TS} rotY={Math.PI} />}
              {withPot && <Pimenta p={[-0.84, 2.85, 1.0]} s={0.7} />}
            </>
          ) : (
            voSeat({ expr: gold ? "happy" : "shocked", armR: gold ? -2.6 : 0, armL: gold ? -2.6 : 0 })
          )}
          <Shock p={[TS[0], 1.0, TS[2]]} lt={t - SW(i)} c={gold ? "#ffd21f" : "#ffffff"} big={gold ? 2.0 : 1} />
          <Puf p={TS} lt={t - SW(i)} gold={gold} s={gold ? 1.4 : 1} />
        </>
      ),
    };
  };
  const sneezeSofa = (i: number) => (lt: number) => {
    const sw = t >= SW(i);
    return {
      flash: sw && t < SW(i) + 0.07 ? 0.18 : 0,
      cam: face(lt, 0.6, headOf(SOF_T), [0.4, 0.3, 3.0], sw ? -0.3 : 0.15, 40, shake(t, SW(i), 0.04)),
      node: (
        <>
          {sala()}
          {!sw ? teoSofa({ expr: "determined", nose: 1.6, noseWob: wob(t, 0.04) }, -sneezeLean(lt)) : <P look={ZEZE} pos={SOF_T} sit={1} rotY={0.15} expr="shocked" />}
          <Shock p={[SOF_T[0], 1.0, SOF_T[2]]} lt={t - SW(i)} />
          <Puf p={SOF_T} lt={t - SW(i)} />
        </>
      ),
    };
  };
  add(L[14], sneezeSeat(14));
  add(L[15], (lt) => ({
    cam: camAt(lt, 0.7, [-0.4, 3.4, 5.4], [-0.5, 3.2, 4.8], [-0.6, 2.2, -1.8], 46),
    node: <>{sala()}{teoSofa({ expr: "shocked", mouth: say(15) })}<Puf p={SOF_T} lt={lt + 0.15} /></>,
  }));
  add(L[16], sneezeSofa(16));
  add(L[17], (lt) => ({
    cam: face(lt, 0.6, TH, [0.3, 0.3, -2.8], 0.1, 40),
    node: <>{teatro()}{front({ lean: 0.35, umb: 1, jump: 1, expr: "shocked" })}{teoSeat({ expr: "shocked", mouth: say(17) })}<MantaHead pos={TS} rotY={Math.PI} /><Puf p={TS} lt={lt + 0.15} /></>,
  }));
  add(L[18], sneezeSeat(18, false, false, true));
  add(L[19], (lt) => ({
    cam: camAt(lt, 1.0, [1.2, 3.2, 5.0], [1.0, 3.0, 4.4], [1.4, 2.0, -1.8], 46),
    node: <>{sala({ catFall: smooth(t, L[19] + 0.25, L[19] + 0.45) })}{teoSofa({ expr: "worried", mouth: say(19) })}<Puf p={SOF_T} lt={lt + 0.15} /></>,
  }));
  // ---------- 20: a cada espirro, a vó caía na minha cadeira
  add(L[20], (lt) => {
    const ph = Math.floor(lt / 0.55) % 2 === 0;
    const pl = lt % 0.55;
    return {
      cam: camAt(lt, 1.4, [-4.2, 6.2, -5.2], [-3.6, 5.8, -4.6], [0.4, 1.8, 3.2], 54),
      node: <>{teatro({ turn: smooth(lt, 0, 0.5) * 0.5, audExpr: "shocked" })}{front({ lean: 0.35, umb: 1, jump: 1, expr: "shocked" })}{ph ? voSeat() : teoSeat({ expr: "shocked" })}{!ph && <MantaHead pos={TS} rotY={Math.PI} />}<Puf p={TS} lt={pl} s={0.9} /></>,
    };
  });
  add(W(20, 6), (lt) => ({
    cam: camAt(lt, 1.2, [4.0, 4.6, 10.5], [3.4, 4.4, 9.6], [0, 2.0, 2.0], 48),
    node: <>{teatro({ turn: 1, audExpr: "shocked" })}{front({ lean: 0.35, umb: 1, jump: 1, expr: "shocked" })}{voSeat()}<Puf p={TS} lt={lt} s={0.9} /></>,
  }));
  // ---------- 21: Volta, Téo! O lugar é teu!
  add(L[21], (lt) => ({
    cam: stageCam(lt, 1.2, [0.8, 3.2, -3.2], [0.6, 3.0, -2.6], [0, 1.8, 2], 48),
    node: <>{teatro()}{front({ lean: 0.35, umb: 1, jump: 1, expr: "smile" })}{voSeat({ expr: "happy", mouth: say(21), armR: -2.6 + Math.sin(t * 10) * 0.3 })}</>,
  }));
  add(W(21, 3), (lt) => ({
    cam: face(lt, 1.2, TH, [0.35, 0.1, -2.3], 0.12, 38),
    node: <>{teatro()}{front({ lean: 0.35, umb: 1, jump: 1 })}{voSeat({ expr: "happy", mouth: say(21), armR: -2.6 + Math.sin(t * 10) * 0.3 })}</>,
  }));
  // ---------- 22: um minuto; cheirei a pimenta da vó
  add(L[22], (lt) => ({
    cam: camAt(lt, 1.2, [1.2, 2.6, 3.4], [1.0, 2.5, 2.9], [0.6, 1.2, 0.5], 44),
    node: (
      <>
        {sala({ mesa: true })}
        {teoSofa({ expr: "worried" })}
        <Pimenta p={[0.75, 0.98, 0.75]} s={0.8} />
      </>
    ),
  }));
  add(W(22, 3), (lt) => ({
    cam: face(lt, 1.0, headOf(SOF_T), [0.9, 0.1, 2.4], 0.15, 38),
    node: (
      <>
        {sala()}
        {teoSofa({ expr: "determined", armR: -2.15, nose: 1.3, noseWob: wob(t, 0.03) })}
        <Pimenta p={[SOF_T[0] + 0.84, 2.88, SOF_T[2] + 0.95]} s={0.6} />
        <Pollen p={[SOF_T[0], 2.85, SOF_T[2] + 0.8]} t={t} n={10} />
      </>
    ),
  }));
  add(L[23], sneezeSofa(23));
  // ---------- 24: primeira fila, com a pimenta na mão
  add(L[24], (lt) => ({
    cam: stageCam(lt, 1.2, [-0.9, 3.4, -3.2], [-0.7, 3.2, -2.6], [0, 2.2, 2], 46),
    node: <>{teatro()}{front({ lean: 0.35, umb: 1, jump: 1 })}{teoSeat({ expr: "happy", armR: -1.4, mouth: say(24) })}<Pimenta p={[-0.84, 1.75, 0.85]} s={0.7} /><Puf p={TS} lt={lt + 0.2} /></>,
  }));
  add(W(24, 4), (lt) => ({
    cam: camAt(lt, 1.0, [-0.9, 2.5, -1.5], [-0.88, 2.45, -1.2], [-0.84, 2.1, 0.85], 40),
    node: <>{teatro()}{teoSeat({ expr: "happy", armR: -1.4 })}<Pimenta p={[-0.84, 1.8, 0.45]} s={0.7} rot={[0, Math.PI, 0]} /></>,
  }));
  // ---------- 25: a cortina abriu; a vó me ligou
  add(L[25], (lt) => {
    const o = smooth(lt, 0, 1.2);
    return {
      cam: camAt(lt, 1.4, [3.4, 4.8, 9.5], [3.1, 4.6, 8.6], [0, 3.2, -4.6], 40),
      node: (
        <>
          {teatro({ open: o, stageLight: o })}
          <P look={LILI} pos={[0, 1.4 + 0.12 * o, -4.6]} scale={SL} expr="happy" armR={-2.8} armL={-2.8} />
        </>
      ),
    };
  });
  add(W(25, 4), (lt) => ({
    cam: camAt(lt, 1.2, [-0.6, 2.9, -1.6], [-0.65, 2.8, -1.2], [-0.84, 2.35, 0.5], 42, Math.sin(t * 40) * 0.01),
    node: (
      <>
        {teatro({ open: 1, stageLight: 1 })}
        {teoSeat({ expr: "shocked", armR: -1.7 })}
        <Phone p={[-0.84 + Math.sin(t * 50) * 0.02, 2.35, 0.5]} rot={[-0.35, Math.PI, 0]} kind="call" s={0.55} />
      </>
    ),
  }));
  // ---------- 26: a imagem tava travando
  add(L[26], (lt) => ({
    cam: camAt(lt, 1.0, [0, 0, 1.6], [0, 0, 1.4], [0, 0, 0], 40),
    node: (
      <>
        <Sky c="#2a1a2a" fog={[20, 40]} />
        <ambientLight intensity={1} />
        <Phone p={[0, 0, 0]} kind="lag" f={Math.floor(lt * 10)} />
      </>
    ),
  }));
  add(L[26] + 0.75, (lt) => ({
    cam: face(lt, 0.8, headOf(SOF_T), [0.4, 0.1, 2.3], 0.15, 38),
    node: (
      <>
        {sala()}
        <P look={ZEZE} pos={SOF_T} sit={1} rotY={0.15} expr="worried" armR={-1.7} />
        <Phone p={[SOF_T[0] + 0.84, 2.3, SOF_T[2] + 1.0]} rot={[-0.3, 0.15, 0]} kind="lag" f={Math.floor(lt * 10)} s={0.5} />
      </>
    ),
  }));
  // ---------- 27: essa cadeira valia mais pra ela
  add(L[27], (lt) => ({
    cam: face(lt, 1.4, TH, [-0.3, 0.1, -2.3], 0.15, 38),
    node: (
      <>
        {teatro({ open: 1, stageLight: 1 })}
        {teoSeat({ expr: lt < 0.8 ? "worried" : "smile", armR: -1.7, mouth: say(27) })}
        <Phone p={[-0.84, 2.35, 0.5]} rot={[-0.35, Math.PI, 0]} kind="lag" f={Math.floor(lt * 10)} s={0.55} />
      </>
    ),
  }));
  add(W(27, 4), (lt) => ({
    cam: camAt(lt, 1.2, [0.9, 4.0, -2.4], [0.7, 3.95, -2.0], [0, 3.6, 2.7], 42),
    node: <>{teatro({ open: 1, stageLight: 1 })}{teoSeat({ expr: "smile" })}</>,
  }));
  // ---------- 28: cheirei a pimenta. De propósito.
  add(L[28], (lt) => ({
    cam: stageCam(lt, 1.3, [0.7, 3.4, -3.0], [0.5, 3.2, -2.4], [0, 2.4, 2], 44),
    node: <>{teatro({ open: 1, stageLight: 1 })}{front({ lean: 0.35, umb: 1, jump: 1 })}{teoSeat({ expr: "smile", armR: -1.4 - smooth(lt, 0, 1.2) * 0.75 })}<Pimenta p={[-0.84, lerp(1.75, 2.85, smooth(lt, 0, 1.2)), lerp(0.85, 1.0, smooth(lt, 0, 1.2))]} s={0.7} /></>,
  }));
  add(W(28, 4), (lt) => ({
    glow: "rgba(255,210,31,0.18)",
    cam: face(lt, 1.0, TH, [-0.6, 0.05, -2.2], 0.15, 36),
    node: <>{teatro({ open: 1, stageLight: 1 })}{teoSeat({ expr: "smug", armR: -2.15, nose: 1.4, noseWob: wob(t, 0.03) })}<Pimenta p={[-0.84, 2.85, 1.0]} s={0.7} /><Pollen p={[TH[0], TH[1] - 0.1, TH[2] - 0.7]} t={t} n={10} /></>,
  }));
  // ---------- 29: ATCHIM dourado
  add(L[29], (lt) => ({ ...sneezeSeat(29, true, true)(lt), }));
  // ---------- 30: a vó caiu na primeira fila, bem na hora do giro
  add(L[30], (lt) => ({
    glow: "rgba(255,210,31,0.2)",
    cam: stageCam(lt, 1.3, [-0.8, 3.4, -3.4], [-0.6, 3.2, -2.8], [0, 2.2, 2], 46),
    node: <>{teatro({ open: 1, stageLight: 1, audExpr: "happy" })}{front({ lean: 0.35, umb: 1, jump: 1, expr: "happy" })}{voSeat({ expr: "happy", armR: -2.7, armL: -2.7 })}<Confetti p={[0, 3.0, 2]} lt={lt * 0.8} n={30} /></>,
  }));
  add(W(30, 6), (lt) => ({
    cam: camAt(lt, 1.3, [1.6, 2.6, 2.0], [1.2, 2.6, 1.2], [0, 2.8, -4.6], 44),
    node: (
      <>
        {teatro({ open: 1, stageLight: 1, aud: false })}
        <P look={LILI} pos={[0, 1.55, -4.6]} scale={SL} rotY={t * 11} expr="happy" armR={-2.9} armL={-2.9} />
        {voSeat({ expr: "happy", armR: -2.7, armL: -2.7 })}
      </>
    ),
  }));
  // ---------- 31: Vó, você veio!
  add(L[31], (lt) => ({
    cam: face(lt, 1.0, headOf([0, 1.45, -4.6], SL), [0.3, 0.2, 2.9], 0.15, 40),
    node: (
      <>
        {teatro({ open: 1, stageLight: 1, clap: true, audExpr: "happy" })}
        <P look={LILI} pos={[0, 1.45, -4.6]} scale={SL} rotY={lt < 0.2 ? (lt * 6) : 0} expr="happy" mouth={say(31)} armR={-2.6 + Math.sin(t * 10) * 0.3} />
      </>
    ),
  }));
  // ---------- 32: e eu, no sofá dela, comendo bolo
  add(L[32], (lt) => ({
    cam: camAt(lt, 1.4, [0.8, 3.4, 5.6], [0.6, 3.2, 4.7], [0.6, 2.0, -1.8], 46),
    node: (
      <>
        {sala({ phone: true })}
        {teoSofa({ expr: "happy", armR: -1.5 }, 0, false)}
        <Manta p={[SOF_T[0], 1.05, SOF_T[2] + 0.65]} s={[1.4, 0.14, 1.2]} />
        <Bolo p={[SOF_T[0] + 0.84, 1.95, SOF_T[2] + 1.15]} s={0.45} slice />
      </>
    ),
  }));
  add(W(32, 6), (lt) => ({
    cam: face(lt, 1.4, headOf(SOF_T), [0.6, 0.1, 2.5], 0.12, 38),
    node: (
      <>
        {sala({ phone: true })}
        {teoSofa({ expr: "happy", armR: -2.0 + Math.abs(Math.sin(t * 4)) * 0.25, mouth: say(32) }, 0, false)}
        <Manta p={[SOF_T[0], 1.05, SOF_T[2] + 0.65]} s={[1.4, 0.14, 1.2]} />
        <Bolo p={[SOF_T[0] + 0.84, 2.6, SOF_T[2] + 1.05]} s={0.45} slice />
      </>
    ),
  }));
  // ---------- 33: final — tela dividida
  add(L[33], (lt) => ({
    cam: camAt(lt, 1.3, [0, 0, 1.9], [0, 0, 1.3], [0, 0, 0], 40),
    node: (
      <>
        <Sky c="#f2d39a" fog={[20, 40]} />
        <ambientLight intensity={1} />
        <Phone p={[0, 0, 0]} kind="vo" />
      </>
    ),
  }));
  const splitTop = (lt: number, a: number[], b: number[], look: number[]) => ({
    cam: camAt(lt, 1.8, a, b, look, 44),
    node: <>{teatro({ open: 1, stageLight: 1, clap: true, audExpr: "happy" })}{front({ expr: "happy" })}{voSeat({ expr: "happy", armR: -2.4 + Math.sin(t * 8) * 0.3, mouth: 0 })}<P look={LILI} pos={[0, 1.45, -4.6]} scale={SL} expr="happy" armR={-2.6} /></>,
  });
  const splitBot = (lt: number, a: number[], b: number[]) => ({
    cam: camAt(lt, 1.8, a, b, [SOF_T[0], 2.6, SOF_T[2]], 42),
    node: <>{sala({ phone: true })}{teoSofa({ expr: "happy", armR: -2.0 + Math.abs(Math.sin(t * 4)) * 0.2, bob: Math.abs(Math.sin(t * 7)) * 0.08 }, 0, false)}<Manta p={[SOF_T[0], 1.05, SOF_T[2] + 0.65]} s={[1.4, 0.14, 1.2]} /><Bolo p={[SOF_T[0] + 0.84, 2.6, SOF_T[2] + 1.05]} s={0.45} slice /></>,
  });
  add(W(33, 5), (lt) => {
    const tp = splitTop(lt, [0.9, 3.6, -2.4], [0.7, 3.4, -1.6], [0, 2.4, 2]);
    return { ...tp, split: splitBot(lt, [0.6, 3.4, 4.4], [0.4, 3.2, 3.6]) };
  });
  add(W(33, 11), (lt) => {
    const tp = splitTop(lt, [0.4, 4.0, 10.5], [0.2, 4.2, 11.5], [0, 2.4, -2]);
    return { ...tp, split: splitBot(lt, [-1.6, 3.2, 3.2], [-1.4, 3.0, 2.6]) };
  });
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  return { ...r, kind: "3d" } as S3;
}
export const ESPIRRO_SHOTS = () => [] as number[];

const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      @mundoemhistorias
      <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 48, marginTop: 30 }}>Nessa cidade... nada é normal.</div>
    </div>
  </AbsoluteFill>
);

// ================= HUD: relógio de palco =================
const CLOCK: [number, string][] = [
  [W(3, 4), "10:00"], [W(10, 0), "6:12"], [W(20, 0), "3:47"], [W(22, 0), "1:00"], [W(25, 0), "0:00"],
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  const cur = CLOCK.filter((c) => t >= c[0]).pop();
  if (!cur) return null;
  const lt = t - cur[0];
  const pop = 1 + 0.35 * (1 - smooth(lt, 0, 0.25));
  const first = cur === CLOCK[0];
  const end = cur[1] === "0:00";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 46, top: 70, background: end ? "#c0242a" : "rgba(20,16,40,0.86)", border: "8px solid #ffd21f", borderRadius: 28, padding: "10px 26px 14px", textAlign: "center", transform: `scale(${pop})`, transformOrigin: "top left", boxShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: 30, color: "#ffd21f", letterSpacing: 2 }}>{end ? "CORTINA!" : "⏱ PALCO"}</div>
        <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 96, color: "#fff", lineHeight: 1 }}>
          {cur[1]}
          {!first && <span style={{ color: "#ff3b3b", fontSize: 62, marginLeft: 8 }}>▼</span>}
        </div>
      </div>
      {lt < 0.6 && !first && (
        <div style={{ position: "absolute", left: 300, top: 120, fontFamily: "Montserrat", fontWeight: 900, fontSize: 74, color: "#ffd21f", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-12deg) scale(${0.6 + smooth(lt, 0, 0.15) * 0.6})`, opacity: 1 - smooth(lt, 0.4, 0.6) }}>POF!</div>
      )}
    </AbsoluteFill>
  );
};
const TopText: React.FC<{ txt: string }> = ({ txt }) => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 12 ? 84 : 104, color: "#ffd21f", WebkitTextStroke: "14px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.4)" }}>{txt}</div>
  </AbsoluteFill>
);

// ================= legenda: UMA palavra por vez =================
type Wd = { w: string; s: number; line: number };
const groups = (() => {
  const ws = timing.words as Wd[];
  const out: { words: Wd[]; s: number; e: number }[] = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    const nx = ws[i + 1];
    const bare = w.w.replace(/[^\p{L}\p{N}]/gu, "");
    if (bare.length <= 2 && nx && nx.line === w.line && !/[.,!?:…]$/.test(w.w) && !/ATCHIM/.test(nx.w)) {
      out.push({ words: [w, nx], s: w.s, e: 0 });
      i++;
    } else out.push({ words: [w], s: w.s, e: 0 });
  }
  out.forEach((g, i) => {
    const nx = out[i + 1];
    const lineEnd = (L[g.words[0].line + 1] ?? TOTAL) - 0.05;
    g.e = nx && nx.words[0].line === g.words[0].line ? nx.s : Math.min(lineEnd, g.s + 1.2);
  });
  return out;
})();
const HOT = /cidade|espirro|troca|lugar|última|encostou|lili|dez|minutos|primeira|fila|nariz|coçar|carta|vó|zezé|gripe|abraço|dançar|outro|lado|mão|fungando|sofá|óbvio|segurei|três|teatro|cadeira|volta|minuto|pimenta|cortina|travando|valia|propósito|giro|veio|bolo|celular|certo|teu/i;
const RED = /errado|ninguém/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return null;
  const atchim = g.words.some((w) => /ATCHIM/.test(w.w));
  const pop = 1 + (atchim ? 0.35 : 0.14) * (1 - smooth(t, g.s, g.s + 0.12));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 700, padding: "0 50px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: atchim ? 170 : 108, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${pop}) rotate(${atchim ? -4 : 0}deg)`, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
        {g.words.map((w, i) => (
          <span key={i} style={{ color: atchim ? "#ffd400" : RED.test(w.w) ? "#ff4a4a" : HOT.test(w.w) ? "#ffd400" : "white" }}>
            {w.w.replace(/[,.:…]+$/, "")}{i < g.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ================= main =================
const Canvas3D: React.FC<{ w: number; h: number; cam: Cam; node: React.ReactNode }> = ({ w, h, cam, node }) => (
  <ThreeCanvas width={w} height={h} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
    <CamRig cam={cam} />
    {node}
  </ThreeCanvas>
);
export const Espirro: React.FC<{ clean?: boolean }> = ({ clean }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 30;
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(t, mouth, frame);
  const s3 = shot.kind === "3d" ? shot : null;
  const inFlash = t >= L[6] && t < L[8];
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {s3 ? (
        s3.split ? (
          <>
            <div style={{ position: "absolute", left: 0, top: 0, width, height: height / 2 }}>
              <Canvas3D w={width} h={height / 2} cam={s3.cam} node={s3.node} />
            </div>
            <div style={{ position: "absolute", left: 0, top: height / 2, width, height: height / 2 }}>
              <Canvas3D w={width} h={height / 2} cam={s3.split.cam} node={s3.split.node} />
            </div>
            <div style={{ position: "absolute", left: 0, top: height / 2 - 8, width, height: 16, background: "#ffd21f", borderTop: "4px solid #000", borderBottom: "4px solid #000" }} />
          </>
        ) : (
          <Canvas3D w={width} h={height} cam={s3.cam} node={s3.node} />
        )
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.tint && <AbsoluteFill style={{ background: s3.tint }} />}
      {s3?.cloud && <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at center, transparent 70%, rgba(255,255,255,0.92) 100%)" }} />}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.3) 100%)" }} />}
      {s3?.rew && !clean && <div style={{ position: "absolute", left: 40, top: 80, fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>◀◀ 1s</div>}
      {s3 && !clean && s3.top && <TopText txt={s3.top} />}
      {s3 && !clean && s3.hud !== false && !inFlash && <Hud t={t} />}
      {s3 && !clean && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};
export const EspirroLimpo: React.FC = () => <Espirro clean />;
