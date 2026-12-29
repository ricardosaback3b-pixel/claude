// "Nessa cidade, quem atravessa perde a voz" (vila-da-cerca) — MODELO 2 (CharR6, luz de cinema, sombras). 29/12/2026.
// Base: Poco.tsx. Pele fixa (flatSkin) em todo o elenco (lição do Espirro, 28/12).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharR6, TEO_R6, R6Look } from "../CharR6";
import type { Expr } from "../tex";
import timing from "./vila_timing.json";
import amp from "./vila_amp.json";

type V = [number, number, number];
type Cam = { pos: V; look: V; fov: number; roll?: number };
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const VILA_FRAMES = Math.ceil(69.6333 * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
const smooth = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lv = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as V;
const glide = (t: number, d: number, p0: number[], p1: number[], l0: number[], l1: number[], fov: number, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov, roll };
};
// close/plano médio de um personagem de pé em p; a = ângulo (= rotY do personagem para ver o rosto)
const cu = (t: number, d: number, p: number[], a = 0, dist = 1.9, h = 3.3, fov = 36, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  const r = lerp(dist * 2.9, dist * 2.9 * 0.88, k);
  return { pos: [p[0] + Math.sin(a) * r, p[1] + h + 0.05, p[2] + Math.cos(a) * r], look: [p[0], p[1] + h * 0.95, p[2]], fov, roll };
};
const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();

// ================= texturas =================
const texC = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) {
  if (texC.has(key)) return texC.get(key)!;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 4;
  if (rep) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); }
  texC.set(key, tx);
  return tx;
}
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const planks = (base: string, rep: [number, number] = [1, 1]) =>
  canvasTex("pl" + base + rep, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    const r = rnd(5);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; g.fillRect(0, y, 256, 32);
      g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, y, 256, 3);
      for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(r() * 256, y + 6 + r() * 20, 30 + r() * 60, 2); }
      g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(r() * 256, y, 3, 32);
    }
  }, rep);
const dirt = () =>
  canvasTex("dirt", 256, 256, (g) => {
    g.fillStyle = "#6e5236"; g.fillRect(0, 0, 256, 256);
    const r = rnd(11);
    for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,230,190,0.07)" : "rgba(0,0,0,0.10)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4); }
  }, [14, 14]);
const grass = () =>
  canvasTex("grass", 256, 256, (g) => {
    g.fillStyle = "#3f6a32"; g.fillRect(0, 0, 256, 256);
    const r = rnd(13);
    for (let i = 0; i < 1800; i++) { g.fillStyle = r() > 0.5 ? "rgba(150,210,90,0.12)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * 256, r() * 256, 2, 4 + r() * 6); }
  }, [30, 30]);
const poleTex = () =>
  canvasTex("pole", 64, 256, (g) => {
    g.fillStyle = "#f0c020"; g.fillRect(0, 0, 64, 256);
    const r = rnd(17);
    for (let i = 0; i < 30; i++) { g.fillStyle = r() > 0.4 ? "#8a6a3a" : "#c89a2a"; g.beginPath(); g.ellipse(r() * 64, r() * 256, 2 + r() * 6, 2 + r() * 9, r(), 0, 7); g.fill(); }
  });
const labelTex = (txt: string, bg: string, fg = "#fff", w = 512, h = 192, size = 110, border = "#111") =>
  canvasTex("lab" + txt + bg + fg + w + h + size + border, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border !== "none") { g.strokeStyle = border; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); }
    let fs = size; g.font = `900 ${fs}px Montserrat, Poppins, sans-serif`;
    while (fs > 20 && g.measureText(txt).width > w * 0.88) { fs -= 4; g.font = `900 ${fs}px Montserrat, Poppins, sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = fg; g.fillText(txt, w / 2, h / 2 + 6);
  });
const Label: React.FC<{ p: V; txt: string; bg: string; fg?: string; s?: [number, number]; rotY?: number; size?: number; glow?: boolean; border?: string; rot?: V }> = ({ p, txt, bg, fg, s = [2.4, 0.9], rotY = 0, size, glow, border, rot }) => (
  <mesh position={p} rotation={rot ?? [0, rotY, 0]}>
    <planeGeometry args={s} />
    {glow ? <meshBasicMaterial map={labelTex(txt, bg, fg, 512, Math.round((512 * s[1]) / s[0]), size, border)} toneMapped={false} /> : <meshStandardMaterial map={labelTex(txt, bg, fg, 512, Math.round((512 * s[1]) / s[0]), size, border)} roughness={0.8} />}
  </mesh>
);
let _glow: THREE.Texture | null = null;
const glowTex = () => {
  if (_glow) return _glow;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.2, "rgba(255,250,220,0.6)"); gr.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c); return _glow;
};
const Glow: React.FC<{ p: V; s: number; c?: string; o?: number }> = ({ p, s, c = "#fff4d0", o = 1 }) => (
  <sprite position={p} scale={[s, s, 1]}>
    <spriteMaterial map={glowTex()} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </sprite>
);
const B: React.FC<{ s: V; p: V; c: string; r?: V; rough?: number; metal?: number; e?: string; ei?: number; map?: THREE.Texture; cast?: boolean; basic?: boolean }> = ({ s, p, c, r, rough = 0.85, metal = 0, e, ei = 0, map, cast = true, basic }) => (
  <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    {basic ? <meshBasicMaterial color={c} toneMapped={false} /> : <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={e ?? "#000"} emissiveIntensity={ei} map={map} />}
  </mesh>
);
const Cyl: React.FC<{ p: V; r0: number; r1: number; h: number; c: string; rot?: V; metal?: number; rough?: number; e?: string; ei?: number; seg?: number; transp?: number }> = ({ p, r0, r1, h, c, rot, metal = 0, rough = 0.7, e, ei = 0, seg = 16, transp }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r0, r1, h, seg]} />
    <meshStandardMaterial color={c} metalness={metal} roughness={rough} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={transp !== undefined} opacity={transp ?? 1} />
  </mesh>
);

// notas musicais desenhadas (amarelas, contorno preto)
const noteTex = (kind: number, col: string) =>
  canvasTex("note" + kind + col, 128, 128, (g) => {
    g.lineJoin = "round"; g.lineCap = "round";
    const drawN = (stroke: boolean) => {
      g.beginPath();
      if (kind === 0) {
        g.ellipse(46, 96, 24, 17, -0.4, 0, 7); g.moveTo(66, 92); g.lineTo(66, 18); g.quadraticCurveTo(96, 30, 104, 58);
      } else {
        g.ellipse(30, 100, 20, 14, -0.4, 0, 7); g.moveTo(96, 88); g.ellipse(84, 88, 20, 14, -0.4, 0, 7);
        g.moveTo(47, 96); g.lineTo(47, 24); g.lineTo(101, 12); g.lineTo(101, 84);
      }
      if (stroke) g.stroke(); else g.fill();
    };
    g.strokeStyle = "#000"; g.lineWidth = 22; drawN(true);
    g.strokeStyle = col; g.lineWidth = 9; drawN(true);
    g.fillStyle = col; drawN(false);
    g.strokeStyle = "#000"; g.lineWidth = 4;
  });
const NOTE_COLS = ["#ffd400", "#ff6ab0", "#5ad0ff", "#7aff6a"];
const Notes: React.FC<{ p: V; lt: number; n?: number; colors?: boolean; s?: number; dir?: number }> = ({ p, lt, n = 4, colors, s = 0.36, dir = 1 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, k) => {
      const a0 = lt - k * 0.3;
      if (a0 < 0) return null;
      const a = a0 % 1.5;
      const o = Math.min(1, a / 0.15) * Math.min(1, (1.5 - a) / 0.35);
      return (
        <sprite key={k} position={[dir * (0.25 + a * 0.55 + (k % 2) * 0.15) + Math.sin(a * 4 + k) * 0.08, 0.1 + a * 1.0, 0.2]} scale={[s, s, 1]}>
          <spriteMaterial map={noteTex(k % 2, colors ? NOTE_COLS[k % 4] : "#ffd400")} transparent opacity={o} depthWrite={false} toneMapped={false} />
        </sprite>
      );
    })}
  </group>
);

// ================= elenco (Modelo 2) =================
const DITA: R6Look = { skin: "#8d5a3b", top: "#c8962a", pants: "#5a3a2a", apron: "#6a7a3a", hair: "#e4e4ea", hairStyle: "bun", lash: true, boots: "#4a3020", zip: false };
const ABILIO: R6Look = { skin: "#e0b090", top: "#7a2a3a", pants: "#7a2a3a", plaid: "#e8c8c8", hair: "#e8e8ee", hairStyle: "short", beard: "#eeeef2", boots: "#5a4a3a" };
const JUCA: R6Look = { skin: "#f0c8a8", top: "#c8282a", pants: "#3a3a44", plaid: "#1a1a1a", cap: "#3a3a44", hair: "#3a2416", hairStyle: "short", belt: "#2a2a2a", boots: "#2a2a2a" };
const ELD2: R6Look = { skin: "#c98a5c", top: "#4a6a5a", pants: "#3a3a44", hair: "#e4e4ea", hairStyle: "short", beard: "#e4e4ea", pockets: true, boots: "#3a2a20" };
const ELD3: R6Look = { skin: "#e8c0a0", top: "#6a5a8a", pants: "#3a3a44", hair: "#e4e4ea", hairStyle: "bob", lash: true, boots: "#2a2a2a" };
const BAKER: R6Look = { skin: "#c98a5c", top: "#f4f0e6", pants: "#56407a", hair: "#3a2416", hairStyle: "short", apron: "#f08a24", cap: "#f4f0e6", boots: "#3a2a20" };
const PIPO: R6Look = { skin: "#a8693f", top: "#d83a3a", pants: "#2b3a67", stripes: "#f4f0e6", hair: "#222", hairStyle: "short", cap: "#d83a3a", boots: "#2a2a2a" };
const VIZ3: R6Look = { skin: "#e8c0a0", top: "#5a7a9a", pants: "#3a3a44", hair: "#c4502a", hairStyle: "bob", lash: true, boots: "#2a2a2a" };
const VIZ4: R6Look = { skin: "#c98a5c", top: "#7a58a8", pants: "#56407a", hair: "#3a2416", hairStyle: "bun", lash: true, apron: "#f08a24", boots: "#3a2a20" };
type CP = { look: R6Look; pos: V; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; scale?: number; idle?: number; bob?: number; sit?: number; headTilt?: number };
const C: React.FC<CP> = (p) => (
  <>
    <CharR6 lamp={false} flatSkin {...p} idle={p.idle ?? 0} />
    {p.look === DITA && <DitaExtras pos={p.pos} rotY={p.rotY ?? 0} />}
    {p.look === ABILIO && <Scarf pos={p.pos} rotY={p.rotY ?? 0} c="#8a8a92" />}
  </>
);
// óculos redondos (aros finos que não cobrem os olhos) + xale de crochê da vó Dita
const DitaExtras: React.FC<{ pos: V; rotY: number }> = ({ pos, rotY }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.137, 3.395, 0.47]}><torusGeometry args={[0.105, 0.014, 6, 24]} /><meshStandardMaterial color="#3a2414" roughness={0.4} /></mesh>
    ))}
    <B s={[0.08, 0.02, 0.02]} p={[0, 3.41, 0.47]} c="#3a2414" cast={false} />
    <B s={[1.6, 0.34, 0.86]} p={[0, 2.78, 0]} c="#e8d8c0" rough={1} />
    <B s={[0.7, 0.5, 0.05]} p={[0, 2.5, 0.42]} r={[0, 0, Math.PI / 4]} c="#e8d8c0" rough={1} />
  </group>
);
const Scarf: React.FC<{ pos: V; rotY: number; c: string }> = ({ pos, rotY, c }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <B s={[1.1, 0.26, 0.86]} p={[0, 2.86, 0]} c={c} rough={1} />
    <B s={[0.26, 0.7, 0.08]} p={[0.32, 2.5, 0.42]} c={c} rough={1} />
  </group>
);
// mochila do Téo (presa às costas)
const Backpack: React.FC<{ pos: V; rotY: number }> = ({ pos, rotY }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <B s={[1.1, 1.2, 0.5]} p={[0, 2.25, -0.55]} c="#2f8a5a" />
    <B s={[0.9, 0.4, 0.12]} p={[0, 1.95, -0.83]} c="#24704a" />
  </group>
);
// mão direita com o braço à frente (armR ~ -1.1)
const hand = (pos: V, rotY = 0, sc = 1, side = 1): V => {
  const lx = side * 1.08 * sc, ly = 1.95 * sc, lz = 1.25 * sc;
  return [pos[0] + lx * Math.cos(rotY) + lz * Math.sin(rotY), pos[1] + ly, pos[2] - lx * Math.sin(rotY) + lz * Math.cos(rotY)];
};
const add3 = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mouthAt = (pos: V, rotY = 0, sc = 1): V => [pos[0] + 0.5 * sc * Math.sin(rotY), pos[1] + 3.2 * sc, pos[2] + 0.5 * sc * Math.cos(rotY)];

// ================= objetos =================
const Lantern: React.FC<{ p: V; on?: number; c?: string; light?: boolean; dist?: number }> = ({ p, on = 1, c = "#ffc070", light = true, dist = 8 }) => (
  <group position={p}>
    <mesh castShadow><boxGeometry args={[0.28, 0.36, 0.28]} /><meshStandardMaterial color="#3a3a40" metalness={0.5} roughness={0.5} /></mesh>
    <mesh><boxGeometry args={[0.22, 0.26, 0.3]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={on * 2.2} /></mesh>
    <mesh position={[0, 0.26, 0]}><torusGeometry args={[0.1, 0.02, 6, 12]} /><meshStandardMaterial color="#222" /></mesh>
    {on > 0 && <Glow p={[0, 0, 0.1]} s={1.4 * on} c={c} o={0.8} />}
    {on > 0 && light && <pointLight intensity={10 * on} distance={dist} decay={1.6} color={c} />}
  </group>
);
// sino de bronze pendurado (pivô no topo)
const Bell: React.FC<{ p: V; swing: number; s?: number; ribbon?: boolean; hand?: boolean }> = ({ p, swing, s = 1.25, ribbon }) => (
  <group position={p} rotation={[0, 0, swing]} scale={s}>
    <Cyl p={[0, -0.2, 0]} r0={0.03} r1={0.03} h={0.4} c="#4a3a2a" />
    <Cyl p={[0, -0.45, 0]} r0={0.1} r1={0.1} h={0.12} c="#8a5a20" metal={0.7} rough={0.35} />
    <mesh position={[0, -0.82, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.46, 0.66, 24, 1, true]} />
      <meshStandardMaterial color="#c08a38" metalness={0.75} roughness={0.3} side={THREE.DoubleSide} emissive="#3a2408" emissiveIntensity={0.6} />
    </mesh>
    <mesh position={[0, -0.47, 0]}><sphereGeometry args={[0.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c08a38" metalness={0.75} roughness={0.3} emissive="#3a2408" emissiveIntensity={0.6} /></mesh>
    <Cyl p={[0, -1.14, 0]} r0={0.48} r1={0.48} h={0.05} c="#a87028" metal={0.7} rough={0.35} seg={24} />
    <mesh position={[Math.sin(swing * 2) * 0.12, -1.12, 0]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#5a3a1a" metalness={0.6} /></mesh>
    {ribbon && <><B s={[0.5, 0.18, 0.06]} p={[0, -0.5, 0.22]} c="#e83a4a" cast={false} /><B s={[0.12, 0.4, 0.05]} p={[-0.1, -0.72, 0.24]} r={[0, 0, 0.3]} c="#e83a4a" cast={false} /><B s={[0.12, 0.4, 0.05]} p={[0.1, -0.72, 0.24]} r={[0, 0, -0.3]} c="#e83a4a" cast={false} /></>}
  </group>
);
// balanço do sino: batidas em 0 s, fala 4 (gato) e fala 8 (Téo)
const SINO_T: [number, number][] = [[-0.3, 0.5], [W(3, 6) - 0.05, 0.55], [L[7] - 0.05, 0.6]];
const bellSwing = (t: number) => {
  let a = Math.sin(t * 1.3) * 0.03;
  for (const [t0, A] of SINO_T) if (t >= t0) a += A * Math.exp(-(t - t0) * 1.1) * Math.sin((t - t0) * 8.5 + (t0 < 0 ? 1.2 : 0));
  return a;
};
const Post: React.FC<{ x: number; z?: number }> = ({ x, z = 0 }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 2.4, 0]} castShadow receiveShadow><boxGeometry args={[0.34, 4.8, 0.34]} /><meshStandardMaterial map={poleTex()} roughness={0.7} /></mesh>
    <B s={[0.46, 0.14, 0.46]} p={[0, 4.86, 0]} c="#c89a18" />
    <B s={[0.5, 0.3, 0.5]} p={[0, 0.15, 0]} c="#5a4a3a" />
  </group>
);
const POSTS = [-26, -20, -14, -8, -2.4, 2.4, 8, 14, 20, 26];
const Trees: React.FC<{ zMax?: number; zMin?: number; seed?: number; xr?: number }> = ({ zMax = -4, zMin = -46, seed = 3, xr = 44 }) => {
  const list = useMemo(() => {
    const r = rnd(seed * 101 + 7); const a: [number, number, number][] = [];
    for (let i = 0; i < 90; i++) { const x = (r() * 2 - 1) * xr, z = zMin + r() * (zMax - zMin); if (Math.abs(x) < 1.6 && z > -14) continue; a.push([x, z, 0.8 + r() * 0.7]); }
    return a;
  }, [zMax, zMin, seed, xr]);
  return (
    <group>
      {list.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <B s={[0.5, 3.2, 0.5]} p={[0, 1.6, 0]} c="#4a3220" cast />
          <mesh position={[0, 3.6, 0]} castShadow><coneGeometry args={[1.9, 2.6, 7]} /><meshStandardMaterial color={i % 3 ? "#24502e" : "#2e5e34"} roughness={0.95} /></mesh>
          <mesh position={[0, 5.0, 0]} castShadow><coneGeometry args={[1.45, 2.2, 7]} /><meshStandardMaterial color={i % 2 ? "#2a5a34" : "#1f4a2a"} roughness={0.95} /></mesh>
          <mesh position={[0, 6.2, 0]} castShadow><coneGeometry args={[0.95, 1.7, 7]} /><meshStandardMaterial color="#2e6a3a" roughness={0.95} /></mesh>
        </group>
      ))}
    </group>
  );
};
const Fireflies: React.FC<{ t: number; c?: V; n?: number }> = ({ t, c = [0, 1.5, -5], n = 14 }) => (
  <group position={c}>
    {Array.from({ length: n }, (_, i) => (
      <Glow key={i} p={[Math.sin(i * 7.1 + t * 0.4) * 5, 0.6 + ((i * 0.37) % 2.4) + Math.sin(t * 0.8 + i) * 0.2, Math.cos(i * 3.3 + t * 0.3) * 3]} s={0.35} c="#d8ff7a" o={0.85} />
    ))}
  </group>
);
// casa de madeira (frente em +z local)
const Cabin: React.FC<{ p: V; rotY?: number; lit?: number; c?: string; roof?: string; sign?: string }> = ({ p, rotY = 0, lit = 1, c = "#8a5a34", roof = "#5a2e22", sign }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[6, 4, 5]} p={[0, 2, 0]} c={c} map={planks(c)} />
    <B s={[3.6, 0.3, 5.6]} p={[-1.55, 4.75, 0]} r={[0, 0, 0.55]} c={roof} />
    <B s={[3.6, 0.3, 5.6]} p={[1.55, 4.75, 0]} r={[0, 0, -0.55]} c={roof} />
    <mesh position={[0, 4, 2.51]}><shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-3, 0); s.lineTo(0, 1.9); s.lineTo(3, 0); s.lineTo(-3, 0); return s; })()]} /><meshStandardMaterial color={c} map={planks(c)} /></mesh>
    <B s={[1.4, 2.6, 0.12]} p={[0, 1.3, 2.52]} c="#4a2a18" />
    <B s={[0.12, 0.12, 0.1]} p={[0.45, 1.3, 2.6]} c="#d8b04a" metal={0.8} />
    {[-1.9, 1.9].map((x) => (
      <group key={x}>
        <B s={[1.3, 1.1, 0.1]} p={[x, 2.3, 2.52]} c={lit > 0 ? "#ffd27a" : "#1a2234"} e={lit > 0 ? "#ffb850" : "#000"} ei={lit * 1.4} cast={false} />
        <B s={[1.5, 0.12, 0.16]} p={[x, 1.7, 2.56]} c="#3a2414" cast={false} />
        <B s={[0.08, 1.1, 0.14]} p={[x, 2.3, 2.56]} c="#3a2414" cast={false} />
      </group>
    ))}
    <B s={[6.6, 0.25, 1.6]} p={[0, 0.12, 3.3]} c="#6a4426" />
    {sign && <Label p={[0, 3.3, 2.6]} txt={sign} bg="#f4e6c4" fg="#3a2414" s={[2.8, 0.55]} size={84} />}
  </group>
);
const HOUSES: [V, number][] = [[[-9, 0, 9], Math.PI + 0.35], [[9.5, 0, 8.5], Math.PI - 0.35], [[-17, 0, 15], Math.PI + 0.25], [[16, 0, 16], Math.PI - 0.25], [[-4, 0, 21], Math.PI + 0.1], [[6, 0, 25], Math.PI - 0.1]];
const Cat: React.FC<{ p: V; rotY?: number; t: number; walk?: boolean }> = ({ p, rotY = 0, t, walk }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[0.45, 0.4, 0.9]} p={[0, 0.5, 0]} c="#e08a3a" />
    {[[-0.15, 0.3], [0.15, 0.3], [-0.15, -0.3], [0.15, -0.3]].map(([x, z], i) => <B key={i} s={[0.12, 0.32, 0.12]} p={[x, 0.16, z + (walk ? Math.sin(t * 10 + i * 1.6) * 0.06 : 0)]} c="#c8702a" />)}
    <group position={[0, 0.82, 0.48]}>
      <B s={[0.46, 0.4, 0.4]} p={[0, 0, 0]} c="#e08a3a" />
      <B s={[0.12, 0.16, 0.08]} p={[-0.14, 0.26, 0]} c="#c8702a" />
      <B s={[0.12, 0.16, 0.08]} p={[0.14, 0.26, 0]} c="#c8702a" />
      <B s={[0.08, 0.1, 0.02]} p={[-0.1, 0.04, 0.21]} c="#111" basic />
      <B s={[0.08, 0.1, 0.02]} p={[0.1, 0.04, 0.21]} c="#111" basic />
    </group>
    <B s={[0.08, 0.08, 0.7]} p={[0, 0.85, -0.7]} r={[0.9 + Math.sin(t * 3) * 0.2, 0, 0]} c="#e08a3a" />
  </group>
);
// cenário da vila (linha amarela em z = 0, vila em z > 0, mato em z < 0)
const VilaSet: React.FC<{ t: number; night?: boolean; swing?: number; gate?: boolean; lit?: number; noBell?: boolean; plaque?: boolean; bunting?: boolean; ribbon?: boolean }> = ({ t, night = true, swing, gate, lit = 1, noBell, plaque = true, bunting, ribbon }) => (
  <group>
    <mesh position={[0, -0.1, 0]} receiveShadow><boxGeometry args={[220, 0.2, 220]} /><meshStandardMaterial map={grass()} color="#ffffff" roughness={1} /></mesh>
    <mesh position={[0, 0.005, 16]} receiveShadow><boxGeometry args={[70, 0.02, 32]} /><meshStandardMaterial map={dirt()} roughness={1} /></mesh>
    <mesh position={[0, 0.006, -6]} receiveShadow><boxGeometry args={[2.4, 0.02, 12]} /><meshStandardMaterial map={dirt()} roughness={1} /></mesh>
    {/* a LINHA amarela pintada */}
    <B s={[80, 0.04, 0.42]} p={[0, 0.03, 0]} c="#ffd21a" e="#ffb800" ei={night ? 0.35 : 0.05} cast={false} />
    {POSTS.map((x) => <Post key={x} x={x} />)}
    <mesh position={[0, 4.55, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 54, 5]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
    {!noBell && <Bell p={[0, 4.55, 0]} swing={swing ?? bellSwing(t)} ribbon={ribbon} />}
    <Label p={[2.4, 3.2, 0.18]} txt="LINHA" bg="#1a1a1a" fg="#ffd21a" s={[1.0, 0.42]} size={120} />
    <Label p={[-2.4, 3.2, 0.18]} txt="NÃO PASSE" bg="#b8282a" fg="#fff" s={[1.1, 0.42]} size={84} />
    {/* placa entalhada com as regras */}
    {plaque && (
      <group position={[5.2, 0, 1.4]} rotation={[0, -0.35, 0]}>
        <B s={[0.2, 2.2, 0.2]} p={[-1.3, 1.1, 0]} c="#4a3220" />
        <B s={[0.2, 2.2, 0.2]} p={[1.3, 1.1, 0]} c="#4a3220" />
        <mesh position={[0, 2.2, 0.12]} castShadow><boxGeometry args={[3.2, 1.7, 0.14]} /><meshStandardMaterial map={plaqueTex()} roughness={0.85} /></mesh>
        <Lantern p={[1.75, 2.95, 0.3]} light={night} on={night ? 1 : 0} />
      </group>
    )}
    {/* pegadas e folhas secas */}
    {[[-0.6, 0.9], [0.5, 1.6], [-0.5, 2.4], [0.6, 3.2]].map(([x, z], i) => <B key={i} s={[0.28, 0.02, 0.5]} p={[x, 0.025, z]} c="#4a3624" cast={false} />)}
    {Array.from({ length: 16 }, (_, i) => <B key={"f" + i} s={[0.22, 0.02, 0.14]} p={[Math.sin(i * 9.1) * 4, 0.03, 0.4 + Math.cos(i * 5.3) * 1.6]} r={[0, i, 0]} c={i % 2 ? "#b8762a" : "#8a5a22"} cast={false} />)}
    {HOUSES.map(([p, r], i) => <Cabin key={i} p={p} rotY={r} lit={night ? lit : 0} c={["#8a5a34", "#7a4e2e", "#9a6a3e", "#86583a", "#7a5232", "#946238"][i]} sign={i === 1 ? "PADARIA" : undefined} />)}
    {/* varal e cerca baixa da vila */}
    {[-14, -11, 11, 14].map((x, i) => <group key={i}>{[0, 1, 2].map((k) => <B key={k} s={[0.14, 1.0, 0.14]} p={[x + k * 1.2 * (x > 0 ? 1 : -1), 0.5, 4.5]} c="#6a4a2a" />)}<B s={[2.6, 0.1, 0.08]} p={[x + 1.2 * (x > 0 ? 1 : -1), 0.85, 4.5]} c="#6a4a2a" /></group>)}
    <mesh position={[-12, 2.6, 12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, 5, 4]} /><meshStandardMaterial color="#ddd" /></mesh>
    {["#e85d3a", "#3aa8ff", "#f2e8d0"].map((c, i) => <B key={i} s={[0.8, 1.0, 0.04]} p={[-13.6 + i * 1.3, 2.05, 12]} r={[Math.sin(t * 2 + i) * 0.1, 0, 0]} c={c} />)}
    <Trees />
    {gate && <Gate />}
    {bunting && <Bunting />}
    {night && <Fireflies t={t} c={[0, 0.5, -7]} />}
    {night && <Glow p={[-30, 38, -90]} s={16} c="#e8f0ff" o={0.9} />}
    {night && <mesh position={[-30, 38, -92]}><circleGeometry args={[3.2, 32]} /><meshBasicMaterial color="#f4f6ff" toneMapped={false} /></mesh>}
  </group>
);
const plaqueTex = () =>
  canvasTex("plaque", 640, 340, (g) => {
    g.fillStyle = "#a87a4a"; g.fillRect(0, 0, 640, 340);
    const r = rnd(23);
    for (let y = 0; y < 340; y += 56) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, y, 640, 4); for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(r() * 640, y + 10 + r() * 40, 60 + r() * 80, 3); } }
    g.strokeStyle = "#3a2414"; g.lineWidth = 14; g.strokeRect(7, 7, 626, 326);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 70px Montserrat, sans-serif";
    g.lineWidth = 10; g.strokeStyle = "#2a1a0c"; g.strokeText("1ª VEZ: 1 DIA", 320, 100); g.fillStyle = "#fff6e0"; g.fillText("1ª VEZ: 1 DIA", 320, 100);
    g.font = "900 54px Montserrat, sans-serif";
    g.strokeText("2ª VEZ:", 320, 200); g.fillStyle = "#fff6e0"; g.fillText("2ª VEZ:", 320, 200);
    g.font = "900 72px Montserrat, sans-serif";
    g.strokeText("PRA SEMPRE", 320, 272); g.fillStyle = "#ff3a2a"; g.fillText("PRA SEMPRE", 320, 272);
  });
const Gate: React.FC = () => (
  <group>
    <B s={[4.4, 0.22, 0.2]} p={[0, 2.6, 0]} c="#ffd21a" />
    <B s={[4.4, 0.22, 0.2]} p={[0, 0.5, 0]} c="#ffd21a" />
    {/* portão aberto: duas folhas giradas para dentro da vila */}
    {[-1, 1].map((sd) => (
      <group key={sd} position={[sd * 2.2, 0, 0]} rotation={[0, sd * 1.25, 0]}>
        <B s={[2.0, 0.16, 0.14]} p={[-sd * 1.0, 2.4, 0]} c="#ffd21a" />
        <B s={[2.0, 0.16, 0.14]} p={[-sd * 1.0, 0.6, 0]} c="#ffd21a" />
        {[0.3, 0.8, 1.3, 1.8].map((x) => <B key={x} s={[0.12, 1.9, 0.12]} p={[-sd * x, 1.5, 0]} c="#ffd21a" />)}
      </group>
    ))}
    <Label p={[0, 2.05, 0.14]} txt="PODE PASSAR" bg="#2f9a4a" fg="#fff" s={[3.0, 0.66]} size={88} />
  </group>
);
const Bunting: React.FC = () => (
  <group>
    {Array.from({ length: 22 }, (_, i) => (
      <mesh key={i} position={[-11 + i * 1.05, 4.25, 0.05]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.32, 0.6, 3]} />
        <meshStandardMaterial color={["#e83a4a", "#ffd21a", "#3aa8ff", "#3fd16b"][i % 4]} side={THREE.DoubleSide} />
      </mesh>
    ))}
  </group>
);
// cômodo de madeira (aberto na frente, +z)
const Room: React.FC<{ c?: string; floor?: string; w?: number; d?: number; h?: number; win?: boolean }> = ({ c = "#8a5a34", floor = "#6a4426", w = 14, d = 10, h = 6.5, win = true }) => (
  <group>
    <B s={[w, 0.3, d + 6]} p={[0, -0.15, -d / 2 + 3]} c={floor} map={planks(floor, [3, 3])} />
    <B s={[w, h, 0.3]} p={[0, h / 2, -d]} c={c} map={planks(c, [3, 2])} />
    <B s={[0.3, h, d + 6]} p={[-w / 2, h / 2, -d / 2 + 3]} c={c} map={planks(c, [3, 2])} />
    <B s={[0.3, h, d + 6]} p={[w / 2, h / 2, -d / 2 + 3]} c={c} map={planks(c, [3, 2])} />
    <B s={[w, 0.3, d + 6]} p={[0, h, -d / 2 + 3]} c="#3a2414" />
    {[-w / 2 + 2, 0, w / 2 - 2].map((x) => <B key={x} s={[0.3, 0.3, d + 6]} p={[x, h - 0.3, -d / 2 + 3]} c="#3a2414" />)}
    {win && <><B s={[2.4, 1.8, 0.1]} p={[3.6, 3.6, -d + 0.2]} c="#1e3060" e="#2a3a70" ei={0.4} cast={false} /><B s={[2.6, 0.14, 0.2]} p={[3.6, 2.7, -d + 0.25]} c="#3a2414" /><B s={[0.12, 1.8, 0.2]} p={[3.6, 3.6, -d + 0.25]} c="#3a2414" /></>}
  </group>
);
const HangLamp: React.FC<{ p: V; on?: number }> = ({ p, on = 1 }) => (
  <group position={p}>
    <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.02, 0.02, 1.4, 6]} /><meshStandardMaterial color="#222" /></mesh>
    <Lantern p={[0, 0, 0]} on={on} dist={14} />
  </group>
);
const syrupTex = (full: boolean) =>
  canvasTex("syr" + full, 128, 128, (g) => {
    g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#c8282a"; g.fillRect(0, 0, 128, 30);
    g.fillStyle = "#1a1a1a"; g.font = "900 26px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("XAROPE", 64, 76);
    g.fillStyle = "#c8282a"; g.font = "900 18px Montserrat, sans-serif"; g.fillText("TOSSE", 64, 104);
  });
const Syrup: React.FC<{ p: V; full?: boolean; tilt?: number; s?: number }> = ({ p, full = false, tilt = 0, s = 1 }) => (
  <group position={p} rotation={[0, 0, tilt]} scale={s}>
    <mesh castShadow><cylinderGeometry args={[0.2, 0.2, 0.62, 16]} /><meshStandardMaterial color="#8a4a1a" transparent opacity={0.85} roughness={0.15} metalness={0.1} /></mesh>
    {full && <mesh position={[0, -0.06, 0]}><cylinderGeometry args={[0.18, 0.18, 0.46, 16]} /><meshStandardMaterial color="#b8302a" roughness={0.3} /></mesh>}
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.205, 0.205, 0.3, 16, 1, true]} /><meshStandardMaterial map={syrupTex(full)} side={THREE.DoubleSide} /></mesh>
    <Cyl p={[0, 0.38, 0]} r0={0.09} r1={0.11} h={0.14} c="#1a1a1a" />
  </group>
);
const Mug: React.FC<{ p: V; c?: string; steam?: number; leaf?: boolean; t?: number }> = ({ p, c = "#f4f0e6", steam = 0, leaf, t = 0 }) => (
  <group position={p}>
    <Cyl p={[0, 0, 0]} r0={0.2} r1={0.18} h={0.36} c={c} rough={0.4} />
    <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.09, 0.03, 6, 12]} /><meshStandardMaterial color={c} /></mesh>
    <Cyl p={[0, 0.16, 0]} r0={0.17} r1={0.17} h={0.02} c="#9a7a3a" />
    {leaf && <B s={[0.16, 0.02, 0.09]} p={[0.03, 0.18, 0.02]} r={[0, 0.6, 0]} c="#3fd16b" e="#1a8a3a" ei={0.5} cast={false} />}
    {steam > 0 && [0, 1, 2].map((k) => { const a = (t * 0.7 + k * 0.33) % 1; return <Glow key={k} p={[Math.sin(a * 6 + k) * 0.08, 0.3 + a * 0.8, 0]} s={0.35 + a * 0.3} c="#ffffff" o={steam * 0.5 * (1 - a)} />; })}
  </group>
);
const Popcorn: React.FC<{ p: V; n?: number; r?: number; seed?: number }> = ({ p, n = 8, r = 0.3, seed = 1 }) => {
  const rr = rnd(seed * 31 + 3);
  return <group position={p}>{Array.from({ length: n }, (_, i) => <B key={i} s={[0.09, 0.08, 0.09]} p={[(rr() * 2 - 1) * r, rr() * 0.1, (rr() * 2 - 1) * r]} r={[rr() * 3, rr() * 3, 0]} c={i % 3 ? "#fff6d8" : "#ffe08a"} cast={false} />)}</group>;
};
const PopBag: React.FC<{ p: V; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B s={[0.36, 0.5, 0.26]} p={[0, 0, 0]} c="#f4f0e6" />
    {[-0.12, 0, 0.12].map((x) => <B key={x} s={[0.05, 0.5, 0.27]} p={[x, 0, 0]} c="#e83a3a" cast={false} />)}
    <Popcorn p={[0, 0.28, 0]} n={7} r={0.12} />
  </group>
);
const Book: React.FC<{ p: V; r?: V }> = ({ p, r = [-0.6, 0, 0] }) => (
  <group position={p} rotation={r}>
    <B s={[0.9, 0.06, 0.6]} p={[0, 0, 0]} c="#7a2a3a" />
    <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.84, 0.54]} /><meshStandardMaterial map={songTex()} /></mesh>
  </group>
);
const songTex = () =>
  canvasTex("song", 256, 160, (g) => {
    g.fillStyle = "#f8f2e0"; g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "#555"; g.lineWidth = 2;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(12, 30 + k * 70 + i * 8); g.lineTo(244, 30 + k * 70 + i * 8); g.stroke(); }
    g.fillStyle = "#222"; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(30 + i * 24, 40 + (i % 4) * 6, 6, 4, -0.4, 0, 7); g.fill(); g.fillRect(35 + i * 24, 18 + (i % 4) * 6, 2, 22); }
    g.font = "900 20px Montserrat"; g.fillText("Lá-lá-lá", 70, 150);
  });
const Guitar: React.FC<{ p: V; r?: V }> = ({ p, r = [0, 0, 0.3] }) => (
  <group position={p} rotation={r}>
    <mesh castShadow><cylinderGeometry args={[0.42, 0.42, 0.18, 20]} /><meshStandardMaterial color="#c88a3a" /></mesh>
    <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.12, 16]} /><meshBasicMaterial color="#2a1a10" /></mesh>
    <B s={[0.12, 1.1, 0.08]} p={[0, 0.85, 0]} c="#5a3a1a" />
  </group>
);
const Fern: React.FC<{ p: V; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B s={[0.6, 0.55, 0.6]} p={[0, 0.27, 0]} c="#b4562a" />
    {[0, 1, 2, 3, 4, 5].map((i) => <B key={i} s={[0.14, 0.9, 0.3]} p={[Math.sin(i * 1.05) * 0.3, 0.85, Math.cos(i * 1.05) * 0.3]} r={[Math.cos(i * 1.05) * 0.6, 0, -Math.sin(i * 1.05) * 0.6]} c={i % 2 ? "#3f9a4a" : "#2f7a3a"} />)}
  </group>
);
const Basket: React.FC<{ p: V }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.3, 0]} r0={0.5} r1={0.4} h={0.6} c="#a8783a" rough={1} />
    {[["#e83a4a", -0.15], ["#3aa8ff", 0.15], ["#ffd21a", 0]].map(([c, x], i) => <mesh key={i} position={[x as number, 0.65, (i - 1) * 0.12]}><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color={c as string} roughness={1} /></mesh>)}
  </group>
);

// ================= luz =================
const Sky: React.FC<{ c: string; fog: [number, number]; fc?: string }> = ({ c, fog, fc }) => {
  const { scene, gl } = useThree();
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = new THREE.Color(c);
  scene.fog = new THREE.Fog(fc ?? c, fog[0], fog[1]);
  return null;
};
const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam.pos);
  c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
  c.lookAt(new THREE.Vector3(...cam.look));
  c.fov = cam.fov; c.near = 0.1; c.far = 500;
  c.updateProjectionMatrix();
  return null;
};
// hemisfério + key (spot quente com sombra) + recorte azul
const Key: React.FC<{ at: V; b: number; warm?: string; from?: V; k?: number; hemi?: string }> = ({ at, b, warm, from = [4, 6, 8], k = 1, hemi }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) { ref.current.target = tgt; } });
  return (
    <>
      <primitive object={tgt} position={at} />
      <hemisphereLight args={[hemi ?? mix("#7a90d0", "#fff4e0", b), "#3a3028", (1.1 + 1.2 * b) * k]} />
      <spotLight ref={ref} position={[at[0] + from[0], at[1] + from[1], at[2] + from[2]]} angle={0.62} penumbra={0.9} intensity={(80 + 90 * b) * k} distance={38} decay={1.4} color={warm ?? mix("#ffb070", "#fff4e0", b)} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0008} />
      <directionalLight position={[at[0] - 2, at[1] + 6, at[2] - 14]} intensity={1.1} color="#6a88ff" />
    </>
  );
};
const NIGHT = "#1f2f55", NFOG = "#26386a";
const Moon: React.FC = () => <directionalLight position={[-20, 30, -20]} intensity={0.9} color="#9ab0ff" />;
const Day: React.FC<{ at: V }> = ({ at }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  return (
    <>
      <primitive object={tgt} position={at} />
      <hemisphereLight args={["#cfe6ff", "#5a4a30", 1.6]} />
      <directionalLight ref={ref} position={[at[0] + 12, at[1] + 20, at[2] + 14]} intensity={2.4} color="#fff2d8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-0.0006} />
    </>
  );
};

// ================= sets internos =================
const Cozinha: React.FC<{ t: number; bottle?: "full" | "tilt" | "empty" | "none" }> = ({ t, bottle = "empty" }) => (
  <group>
    <Room c="#8a5a34" floor="#5a3a22" />
    <HangLamp p={[0.6, 4.6, -3]} /><pointLight position={[0, 4, 1]} intensity={40} distance={16} color="#ffc890" />
    {/* mesa */}
    <B s={[3.0, 0.14, 1.8]} p={[1.8, 1.55, -2.6]} c="#9a6a3a" map={planks("#9a6a3a")} />
    {[[0.5, -1.9], [3.1, -1.9], [0.5, -3.3], [3.1, -3.3]].map(([x, z], i) => <B key={i} s={[0.14, 1.5, 0.14]} p={[x, 0.75, z]} c="#5a3a1a" />)}
    {bottle === "empty" && <Syrup p={[1.4, 1.95, -2.2]} />}
    {bottle === "full" && <Syrup p={[1.4, 1.95, -2.2]} full />}
    <B s={[0.5, 0.03, 0.08]} p={[2.0, 1.64, -2.0]} r={[0, 0.5, 0]} c="#cfcfd8" metal={0.8} rough={0.3} />
    <Mug p={[2.6, 1.8, -2.6]} c="#3aa8ff" />
    <B s={[0.9, 0.4, 0.5]} p={[2.6, 1.82, -3.2]} c="#d8a860" />
    <Lantern p={[3.0, 1.82, -2.1]} dist={6} />
    {/* cadeira da vó */}
    <B s={[1.4, 0.14, 1.3]} p={[-1.6, 1.06, -2.0]} c="#6a4426" />
    <B s={[1.4, 1.8, 0.14]} p={[-1.6, 2.0, -2.7]} c="#6a4426" />
    {[[-2.2, -1.5], [-1.0, -1.5], [-2.2, -2.5], [-1.0, -2.5]].map(([x, z], i) => <B key={i} s={[0.12, 1.06, 0.12]} p={[x, 0.53, z]} c="#4a2e18" />)}
    <Basket p={[-3.6, 0, -1.4]} />
    {/* fogão a lenha + prateleira */}
    <B s={[2.2, 1.6, 1.2]} p={[-4.6, 0.8, -8.8]} c="#2a2a30" metal={0.4} />
    <B s={[3.6, 0.12, 0.6]} p={[-2.6, 4.2, -9.6]} c="#5a3a1a" />
    {["#c8282a", "#3a8a4a", "#ffd21a"].map((c, i) => <Cyl key={i} p={[-3.8 + i * 0.9, 4.55, -9.6]} r0={0.2} r1={0.2} h={0.55} c={c} />)}
  </group>
);
const Varanda: React.FC<{ t: number; fin?: boolean }> = ({ t, fin }) => (
  <group>
    <mesh position={[0, -0.1, 0]} receiveShadow><boxGeometry args={[80, 0.2, 80]} /><meshStandardMaterial map={grass()} roughness={1} /></mesh>
    <B s={[12, 0.4, 6]} p={[0, 0.2, -2]} c="#7a5232" map={planks("#7a5232", [3, 2])} />
    <B s={[12, 7, 0.3]} p={[0, 3.5, -5]} c="#8a5a34" map={planks("#8a5a34", [3, 2])} />
    <B s={[1.3, 1.1, 0.1]} p={[3.4, 3.2, -4.84]} c="#ffd27a" e="#ffb850" ei={1.3} cast={false} />
    <B s={[1.4, 2.8, 0.12]} p={[-3.8, 1.8, -4.84]} c="#4a2a18" />
    {[-5.6, 5.6].map((x) => <B key={x} s={[0.3, 5.6, 0.3]} p={[x, 3.2, 0.8]} c="#5a3a1a" />)}
    <B s={[12.4, 0.3, 7]} p={[0, 6.2, -1.6]} c="#5a2e22" />
    {/* banco */}
    <B s={[5.2, 0.16, 1.1]} p={[0, 1.3, -3.4]} c="#6a4426" />
    {[-2.4, 2.4].map((x) => <B key={x} s={[0.16, 0.9, 1.0]} p={[x, 0.85, -3.4]} c="#4a2e18" />)}
    <Lantern p={[2.0, 4.6, -4.7]} dist={12} />
    <Fern p={[-4.8, 0.4, -3.6]} s={1.2} />
    <Guitar p={[3.4, 1.4, -3.9]} />
    {fin && <Mug p={[2.7, 1.55, -3.2]} c="#f4f0e6" />}
    {fin && <PopBag p={[-2.6, 1.65, -3.2]} s={0.8} />}
    <Trees zMax={-14} zMin={-60} seed={9} />
    <Fireflies t={t} c={[0, 1, 4]} n={10} />
    <Glow p={[6, 9, -40]} s={9} c="#e8f0ff" o={0.9} />
    <mesh position={[6, 9, -41]}><circleGeometry args={[1.6, 32]} /><meshBasicMaterial color="#f4f6ff" toneMapped={false} /></mesh>
  </group>
);
const Padaria: React.FC<{ t: number; cake?: boolean }> = ({ t, cake }) => (
  <group>
    <Room c="#b07a48" floor="#6a4426" />
    <HangLamp p={[0, 4.8, -2.5]} />
    {/* balcão */}
    <B s={[1.2, 1.7, 5]} p={[0.9, 0.85, -2.6]} c="#7a4a2a" map={planks("#7a4a2a")} />
    <B s={[1.4, 0.12, 5.2]} p={[0.9, 1.76, -2.6]} c="#e8d8b8" />
    {[[0.8, -1.2], [1.0, -3.8]].map(([x, z], i) => (
      <group key={i} position={[x, 1.82, z]}>
        <Cyl p={[0, 0.15, 0]} r0={0.5} r1={0.38} h={0.3} c="#a8783a" rough={1} />
        {[0, 1, 2, 3].map((k) => <B key={k} s={[0.5, 0.22, 0.24]} p={[Math.sin(k * 1.7) * 0.18, 0.36, Math.cos(k * 1.7) * 0.18]} r={[0, k, 0]} c="#d8963a" />)}
      </group>
    ))}
    {cake && (
      <group position={[0.4, 1.82, -2.4]}>
        <Cyl p={[0, 0.2, 0]} r0={0.55} r1={0.55} h={0.4} c="#f2c84a" rough={0.8} />
        <Cyl p={[0, 0.41, 0]} r0={0.18} r1={0.18} h={0.06} c="#fff6e0" />
        <Label p={[0, 0.85, 0.3]} txt="ERA PÃO" bg="#b8282a" fg="#fff" s={[1.1, 0.42]} size={100} glow />
      </group>
    )}
    <Label p={[-2.5, 4.4, -9.8]} txt="PÃO 0,50" bg="#1a1a1a" fg="#fff6e0" s={[3.0, 1.0]} size={110} />
    <Label p={[3.5, 4.4, -9.8]} txt="BOLO 3,00" bg="#1a1a1a" fg="#ffd21a" s={[3.0, 1.0]} size={100} />
    <B s={[6, 0.14, 0.8]} p={[-2.6, 2.6, -9.5]} c="#5a3a1a" />
    {[0, 1, 2, 3, 4].map((i) => <B key={i} s={[0.8, 0.4, 0.5]} p={[-5 + i * 1.2, 2.88, -9.5]} c="#d8963a" />)}
    <Bell p={[-6.6, 5.6, 2]} swing={Math.sin(t * 5) * 0.05} s={0.4} />
  </group>
);
const Quarto: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Room c="#6a7aa8" floor="#6a4426" />
    <B s={[3.0, 0.8, 4.4]} p={[-4.6, 0.4, -6.6]} c="#6a4a2a" />
    <B s={[2.8, 0.4, 4.2]} p={[-4.6, 1.0, -6.6]} c="#f4f0e6" />
    <B s={[2.9, 0.4, 2.4]} p={[-4.6, 1.25, -5.6]} r={[0.1, 0.2, 0.05]} c="#3aa8ff" />
    <B s={[1.0, 1.1, 1.0]} p={[-2.4, 0.55, -8.6]} c="#7a5a3a" />
    <B s={[0.5, 0.4, 0.3]} p={[-2.4, 1.3, -8.6]} c="#e83a4a" />
    <mesh position={[-2.4, 1.32, -8.44]}><circleGeometry args={[0.13, 16]} /><meshBasicMaterial color="#fff" /></mesh>
    <Label p={[2.2, 3.8, -9.8]} txt="TÉO ★" bg="#ffd21a" fg="#1f2f6b" s={[1.8, 2.4]} size={110} />
    <HangLamp p={[0, 5.4, -4]} />
    {/* sol da manhã entrando pela janela */}
    <pointLight position={[3.6, 3.6, -8]} intensity={40} distance={14} color="#fff2d0" />
    <mesh position={[3.6, 3.6, -9.75]}><planeGeometry args={[2.3, 1.7]} /><meshBasicMaterial color="#cfe8ff" toneMapped={false} /></mesh>
    {/* pia com escova */}
    <B s={[1.6, 1.6, 0.9]} p={[4.6, 0.8, -3.0]} c="#f4f0e6" />
    <B s={[0.08, 0.5, 0.08]} p={[4.4, 1.85, -3.0]} r={[0, 0, 0.3]} c="#3fd16b" />
  </group>
);
// moldura do espelho (fica entre a câmera e o Téo)
const MirrorFrame: React.FC<{ p: V; w?: number; h?: number }> = ({ p, w = 3.2, h = 3.4 }) => (
  <group position={p}>
    <B s={[w + 0.5, 0.25, 0.2]} p={[0, h / 2, 0]} c="#c8963a" metal={0.4} rough={0.4} />
    <B s={[w + 0.5, 0.25, 0.2]} p={[0, -h / 2, 0]} c="#c8963a" metal={0.4} rough={0.4} />
    <B s={[0.25, h, 0.2]} p={[-w / 2, 0, 0]} c="#c8963a" metal={0.4} rough={0.4} />
    <B s={[0.25, h, 0.2]} p={[w / 2, 0, 0]} c="#c8963a" metal={0.4} rough={0.4} />
  </group>
);
// salinha dos anciãos (luz quente) e a porta da reunião
const Reuniao: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Room c="#a8683a" floor="#7a4a2a" win={false} />
    <HangLamp p={[-2.5, 4.8, -4]} />
    <HangLamp p={[2.5, 4.8, -4]} />
    <Label p={[0, 4.6, -9.8]} txt="REUNIÃO · QUINTA" bg="#f4e6c4" fg="#3a2414" s={[4.6, 1.0]} size={84} />
    <B s={[5, 0.14, 1.8]} p={[0, 1.5, -6]} c="#7a4a2a" />
    {[-2.2, 2.2].map((x) => <B key={x} s={[0.14, 1.5, 1.6]} p={[x, 0.75, -6]} c="#5a3a1a" />)}
    <Cyl p={[0, 2.0, -6]} r0={0.6} r1={0.5} h={0.9} c="#5a5a62" metal={0.6} rough={0.4} />
    <Label p={[0, 2.0, -5.42]} txt="CHÁ ROUCO" bg="#3a8a4a" fg="#fff" s={[1.1, 0.4]} size={90} />
    {[-1.6, 1.6].map((x) => <Mug key={x} p={[x, 1.75, -5.6]} leaf />)}
    {[-5, 5].map((x) => <B key={x} s={[1.2, 1.0, 4]} p={[x, 0.5, -5]} c="#6a4426" />)}
    <Popcorn p={[1.8, 0.05, -2.5]} n={10} r={0.6} seed={4} />
    <pointLight position={[0, 3.5, -2]} intensity={50} distance={16} color="#ffb060" />
  </group>
);
// cidade normal do outro lado (neon)
const neonTex = (txt: string, col: string) =>
  canvasTex("neon" + txt + col, 1024, 160, (g) => {
    g.fillStyle = "#0a0a12"; g.fillRect(0, 0, 1024, 160);
    let fs = 110; g.font = `900 ${fs}px Montserrat, sans-serif`;
    while (g.measureText(txt).width > 940) { fs -= 4; g.font = `900 ${fs}px Montserrat, sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = col; g.shadowBlur = 30; g.fillStyle = col; g.fillText(txt, 512, 84); g.shadowBlur = 10; g.fillStyle = "#fff"; g.fillText(txt, 512, 84);
  });
const Neon: React.FC<{ p: V; txt: string; col: string; s: [number, number]; rotY?: number }> = ({ p, txt, col, s, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh><planeGeometry args={s} /><meshBasicMaterial map={neonTex(txt, col)} toneMapped={false} /></mesh>
    <pointLight position={[0, 0, 1]} intensity={14} distance={9} color={col} />
  </group>
);
const Cidade: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <B s={[60, 0.2, 60]} p={[0, -0.1, -10]} c="#3a3a44" />
    <B s={[60, 0.3, 4]} p={[0, 0.15, -9]} c="#8a8a92" />
    {[-12, -6, 0, 6, 12].map((x) => <B key={x} s={[2.4, 0.02, 0.3]} p={[x, 0.01, -2]} c="#e8e8e8" cast={false} basic />)}
    {/* fachadas */}
    {[[-14, "#c86a4a"], [-6.5, "#e8e0d0"], [1.5, "#5a7ab0"], [9, "#d8a84a"], [16, "#8a5aa8"]].map(([x, c], i) => (
      <group key={i} position={[x as number, 0, -12]}>
        <B s={[7.4, 12, 2]} p={[0, 6, -1]} c={c as string} />
        {[0, 1, 2].map((r) => [-2, 0, 2].map((cx) => <B key={r + "" + cx} s={[1.2, 1.4, 0.1]} p={[cx, 5.5 + r * 2.2, 0.02]} c="#ffe8a0" e="#ffcc60" ei={(r + cx + i) % 3 ? 1.2 : 0.1} cast={false} />))}
      </group>
    ))}
    {/* farmácia */}
    <group position={[-6.5, 0, -11.9]}>
      <B s={[6.2, 3.4, 0.1]} p={[0, 1.8, 0.05]} c="#dff8ec" e="#a8f0cc" ei={0.8} cast={false} />
      <Neon p={[0, 4.2, 0.2]} txt="FARMÁCIA 24H" col="#3fff8a" s={[6, 1.0]} />
      <group position={[3.6, 4.9, 0.5]}>
        <B s={[1.2, 0.4, 0.2]} p={[0, 0, 0]} c="#3fff8a" basic />
        <B s={[0.4, 1.2, 0.2]} p={[0, 0, 0]} c="#3fff8a" basic />
        <Glow p={[0, 0, 0.2]} s={3} c="#3fff8a" o={0.7} />
      </group>
      {[0, 1, 2, 3].map((i) => <Syrup key={i} p={[-2 + i * 0.9, 1.5, 0.3]} full s={1.2} />)}
    </group>
    {/* carrinho de pipoca */}
    <group position={[4.5, 0, -6]}>
      <B s={[2.6, 1.4, 1.4]} p={[0, 1.2, 0]} c="#d83a3a" />
      {[-0.9, -0.3, 0.3, 0.9].map((x) => <B key={x} s={[0.25, 1.4, 1.42]} p={[x, 1.2, 0]} c="#f4f0e6" cast={false} />)}
      <mesh position={[0, 2.5, 0]}><boxGeometry args={[2.4, 1.2, 1.3]} /><meshStandardMaterial color="#fff8e0" transparent opacity={0.35} roughness={0.05} /></mesh>
      <Popcorn p={[0, 2.0, 0]} n={40} r={0.9} seed={7} />
      <Neon p={[0, 3.7, 0.1]} txt="PIPOCA" col="#ff5ab0" s={[2.6, 0.8]} />
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 1.0, 0.35, 0.72]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35, 0.35, 0.12, 16]} /><meshStandardMaterial color="#222" /></mesh>)}
      <Glow p={[0, 2.5, 0.8]} s={3} c="#fff0b0" o={0.6} />
    </group>
    {/* postes de rua */}
    {[-11, 0, 11].map((x) => (
      <group key={x} position={[x, 0, -7.5]}>
        <B s={[0.2, 6, 0.2]} p={[0, 3, 0]} c="#2a2a30" metal={0.6} />
        <B s={[1.2, 0.15, 0.4]} p={[0.5, 6, 0]} c="#2a2a30" />
        <Glow p={[0.9, 5.8, 0]} s={2.4} c="#fff2c0" />
        <pointLight position={[0.9, 5.6, 0]} intensity={30} distance={12} color="#fff2c0" />
      </group>
    ))}
    <B s={[3, 0.2, 0.9]} p={[-11, 1.0, -8.4]} c="#6a4426" />
    <Label p={[12, 2.4, -10.9]} txt="BEM-VINDO" bg="#1f2f6b" fg="#ffd21a" s={[3.6, 0.9]} size={100} />
  </group>
);

// ================= planos =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; sky?: string; fog?: [number, number]; fc?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const DAY = "#8ec8f0";

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const N = { sky: NIGHT, fog: [22, 95] as [number, number], fc: NFOG };
  const IN = { sky: "#120c08", fog: [30, 60] as [number, number] };
  // ---------- 1: 0,0 s — tênis do Téo encostando na linha; o poste sobe e o sino já balança
  const TF = [1.1, 0, 0.9] as V;
  add(0, (lt) => ({ ...N, cam: glide(lt, 1.8, [3.6, 0.5, -5.6], [3.3, 0.6, -5.1], [0.6, 2.5, 0.4], [0.5, 2.8, 0.3], 66), node: <><VilaSet t={t} /><C look={TEO_R6} pos={[TF[0], 0, TF[2] + 0.35 - smooth(lt, 0, 0.5) * 0.35]} rotY={Math.PI} epr="worried" idle={t} /><Backpack pos={[TF[0], 0, TF[2] + 0.35 - smooth(lt, 0, 0.5) * 0.35]} rotY={Math.PI} /><Moon /><Key at={[0.5, 1.8, 0]} b={0.55} from={[4, 5, -7]} /></> }));
  // aéreo da vila com a linha de postes (depois de 1,5 s)
  add(W(0, 6), (lt) => ({ ...N, fog: [40, 140], cam: glide(lt, 1.6, [2, 13, -17], [1, 10, -14], [0, 1, 7], [0, 1, 6], 54), node: <><VilaSet t={t} /><Moon /><Key at={[0, 0, 4]} b={0.5} from={[0, 14, -12]} k={1.5} /></> }));
  // ---------- 2: o xarope da vó Dita acabou (cozinha)
  const DP = [-1.6, -0.34, -1.7] as V;
  add(L[1], (lt) => ({ ...IN, cam: glide(lt, 1.3, [1.6, 3.0, 5.0], [1.0, 2.9, 4.2], [-0.6, 2.3, -2.0], [-0.8, 2.4, -2.0], 46), node: <><Cozinha t={t} bottle="none" /><C look={DITA} pos={DP} rotY={0.45} expr={lt > 0.6 ? "worried" : "neutral"} sit={1} armR={-1.5} idle={t} /><Syrup p={add3(hand(DP, 0.45), [0, 0.35, 0])} tilt={2.4} /><mesh position={add3(hand(DP, 0.45), [0.05, 0.05 - ((lt * 1.2) % 0.6) * 1.5, 0])}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#b8302a" roughness={0.2} /></mesh><Key at={[-1, 2, -2]} b={0.35} from={[5, 5, 5]} /></> }));
  // "só tem do outro lado": por cima da linha, o mato escuro do outro lado
  add(W(1, 8), (lt) => ({ ...N, cam: glide(lt, 1.4, [-1.5, 3.2, 7.5], [-1.0, 3.4, 6.2], [0, 2.4, -6], [0, 2.6, -10], 52), node: <><VilaSet t={t} /><Moon /><Key at={[0, 1, -2]} b={0.25} from={[0, 6, 8]} /></> }));
  // ---------- 3: a placa com as duas regras
  add(L[2], (lt) => ({ ...N, cam: glide(lt, 1.4, [7.6, 2.7, 9.6], [7.4, 2.6, 8.8], [5.0, 2.3, 1.4], [5.1, 2.3, 1.4], 40), node: <><VilaSet t={t} /><Moon /><Key at={[5.2, 2.2, 1.4]} b={0.5} from={[3, 5, 7]} /></> }));
  const JP = [-3.6, 0, 4.0] as V;
  add(W(2, 5), (lt) => ({ ...N, cam: cu(lt, 1.2, JP, 0.35, 2.0), node: <><VilaSet t={t} /><C look={JUCA} pos={JP} rotY={0.35} expr="whistle" idle={t} /><Notes p={mouthAt(JP, 0.35)} lt={lt} /><Moon /><Key at={JP} b={0.5} from={[3, 5, 6]} /></> }));
  add(W(2, 9), (lt) => ({ ...N, cam: glide(lt, 1.0, [7.2, 2.2, 7.4], [7.0, 2.1, 6.9], [5.0, 1.95, 1.5], [5.0, 1.9, 1.5], 34), node: <><VilaSet t={t} /><Moon /><Key at={[5.2, 2.0, 1.4]} b={0.5} from={[3, 5, 7]} warm="#ffb0a0" /></> }));
  // ---------- 4: pisou na linha, o sino toca e os anciãos chegam
  add(L[3], (lt) => ({ ...N, cam: glide(lt, 1.4, [-5, 7, -12], [-4, 6, -10], [0, 1.5, 8], [0, 1.5, 6], 50), node: <><VilaSet t={t} lit={0.4} /><Cat p={[-0.6, 0, -2.5 + lt * 1.2]} t={t} walk /><Moon /><Key at={[0, 1, 2]} b={0.35} from={[0, 8, -10]} k={1.3} /></> }));
  add(W(3, 3), (lt) => ({ ...N, cam: glide(lt, 0.8, [1.6, 0.7, -2.4], [1.4, 0.65, -2.1], [-0.4, 0.3, -0.2], [-0.4, 0.3, -0.1], 40), node: <><VilaSet t={t} lit={0.4} /><Cat p={[-0.5, 0, -0.9 + Math.min(lt, 0.6) * 1.2]} t={t} walk={lt < 0.6} /><Moon /><Key at={[-0.5, 0.4, 0]} b={0.4} from={[3, 4, -5]} /></> }));
  add(W(3, 6), (lt) => ({ ...N, cam: glide(lt, 0.8, [0.9, 3.0, 3.4], [0.7, 3.05, 3.0], [0, 3.5, 0], [0, 3.55, 0], 44), node: <><VilaSet t={t} lit={0.4 + smooth(lt, 0.2, 0.6) * 0.6} /><Moon /><Key at={[0, 3.6, 0]} b={0.5} from={[3, 3, 5]} /></> }));
  const ELD: [R6Look, V, number][] = [[ABILIO, [-4.5, 0, 6.0], 2.7], [ELD2, [0.4, 0, 8.2], Math.PI], [ELD3, [5.0, 0, 6.2], -2.7]];
  add(W(3, 11), (lt) => ({ ...N, cam: glide(lt, 1.2, [3.6, 3.2, -4.5], [3.4, 3.1, -3.6], [0, 2.2, 6], [0, 2.2, 6], 54), node: <><VilaSet t={t} lit={1} />{ELD.map(([lk, p, r], i) => { const pp = add3(p, [-Math.sin(r) * -lt * 0.9, 0, Math.cos(r) * lt * 0.9]) as V; return <group key={i}><C look={lk} pos={pp} rotY={r} expr="determined" walk={t * 5 + i} armR={-1.1} /><Lantern p={hand(pp, r)} /></group>; })}<Moon /><Key at={[0, 2, 6]} b={0.4} from={[0, 6, -8]} /></> }));
  // ---------- 5: a vó canta comigo toda noite... agora só tosse
  const VT = [1.6, 0.06, -3.0] as V, VD = [-1.6, 0.06, -3.0] as V;
  add(L[4], (lt) => ({ ...N, cam: glide(lt, 1.6, [0.4, 3.3, 7.6], [0.2, 3.2, 6.6], [0, 2.4, -3.2], [0, 2.4, -3.2], 46), node: <><Varanda t={t} /><C look={TEO_R6} pos={VT} rotY={-0.2} expr="happy" sit={1} idle={t} armR={-0.6} /><C look={DITA} pos={VD} rotY={0.25} expr="smile" sit={1} idle={t + 1} armR={-1.1} /><Book p={add3(hand(VD, 0.25), [0, 0.1, 0.05])} /><Notes p={mouthAt(VD, 0.25)} lt={lt} n={3} colors /><Moon /><Key at={[0, 2, -3]} b={0.45} from={[4, 5, 7]} /></> }));
  add(W(4, 6), (lt) => ({ ...N, cam: cu(lt, 1.2, VD, 0.25, 1.9), node: <><Varanda t={t} /><C look={DITA} pos={VD} rotY={0.25} expr={lt > 0.9 ? "shocked" : "worried"} sit={1} idle={t} armR={-1.1} bob={lt > 0.9 ? Math.abs(Math.sin((lt - 0.9) * 14)) * 0.04 : 0} /><Book p={add3(hand(VD, 0.25), [0, 0.1, 0.05])} /><Moon /><Key at={VD} b={0.4} from={[3, 5, 6]} /></> }));
  // ---------- 6: seu Juca atravessou e voltou assobiando; pediu pão, ganhou bolo
  add(L[5], (lt) => ({ ...N, cam: glide(lt, 1.6, [3.5, 2.6, 7], [3.0, 2.8, 6.0], [0, 1.8, -1.5], [0, 2.0, 0.5], 50), node: <><VilaSet t={t} /><C look={JUCA} pos={[0.8, 0, -3.5 + lt * 2.2]} expr="whistle" walk={t * 5} /><Notes p={mouthAt([0.8, 0, -3.5 + lt * 2.2])} lt={lt} n={3} /><Moon /><Key at={[0.8, 1.5, -1]} b={0.4} from={[4, 6, 6]} /></> }));
  const PJ = [-1.6, 0, -1.6] as V, PB = [2.6, 0, -2.4] as V;
  add(W(5, 6), (lt) => ({ ...IN, cam: glide(lt, 1.4, [0.6, 3.6, 9.0], [0.4, 3.5, 8.2], [0.4, 2.4, -2.0], [0.4, 2.4, -2.0], 50), node: <><Padaria t={t} /><C look={JUCA} pos={PJ} rotY={1.0} expr="whistle" idle={t} /><Notes p={mouthAt(PJ, 1.0)} lt={lt} /><C look={BAKER} pos={PB} rotY={-1.0} expr="worried" idle={t + 1} /><Key at={[0.4, 2, -2]} b={0.45} from={[2, 5, 6]} /></> }));
  add(W(5, 10), (lt) => ({ ...IN, cam: glide(lt, 1.4, [-0.6, 3.0, 2.6], [-0.4, 2.9, 2.0], [0.6, 2.3, -2.3], [0.6, 2.3, -2.3], 44), node: <><Padaria t={t} cake /><C look={JUCA} pos={PJ} rotY={1.0} expr={lt > 1.0 ? "whistle" : "shocked"} idle={t} />{lt > 1.0 && <Notes p={mouthAt(PJ, 1.0)} lt={lt - 1.0} />}<C look={BAKER} pos={PB} rotY={-1.0} expr="smile" idle={t + 1} armR={-1.0} /><Key at={[0.4, 2, -2.4]} b={0.5} from={[-2, 5, 6]} /></> }));
  // ---------- 7: mesmo assim, de madrugada, eu tentei
  const TM = [-0.6, 0, 3.2] as V;
  add(L[6], (lt) => ({ ...N, sky: "#18264a", cam: glide(lt, 1.4, [5.6, 3.4, 11.4], [5.0, 3.2, 10.6], [0, 2.0, 1.5], [-0.2, 2.0, 1.0], 48), node: <><VilaSet t={t} lit={0} /><C look={TEO_R6} pos={add3(TM, [0, 0, -lt * 0.5])} rotY={Math.PI - 0.15} expr="determined" walk={t * 3} bob={0.15} armR={-1.1} /><Backpack pos={add3(TM, [0, 0, -lt * 0.5])} rotY={Math.PI - 0.15} /><Moon /><Key at={[0, 1.5, 1.5]} b={0.25} from={[-4, 5, -6]} warm="#8aa0ff" /></> }));
  const TM2 = [0.9, 0, 2.4] as V;
  add(W(6, 5), (lt) => ({ ...N, cam: cu(lt, 1.0, TM2, 0.2, 1.9), node: <><VilaSet t={t} lit={0} /><C look={TEO_R6} pos={TM2} rotY={0.2} expr="determined" idle={t} armR={-1.1} /><Syrup p={add3(hand(TM2, 0.2), [0, 0.25, 0])} /><Moon /><Key at={TM2} b={0.35} from={[3, 5, 6]} /></> }));
  // ---------- 8: PLÉM. O sino tocou.
  add(L[7], (lt) => ({ ...N, flash: lt < 0.07 ? 0.35 : 0, cam: glide(lt, 0.6, [2.6, 0.45, -2.6], [2.4, 0.5, -2.4], [0.9, 0.35, 0.4], [0.9, 0.35, 0.4], 50), node: <><VilaSet t={t} lit={0} /><C look={TEO_R6} pos={[0.9, 0, 0.55]} rotY={Math.PI} expr="shocked" idle={t} /><Moon /><Key at={[0.8, 0.5, 0.3]} b={0.5} from={[3, 4, -5]} /></> }));
  add(W(7, 2), (lt) => ({ ...N, cam: glide(lt, 1.0, [-1.0, 4.4, 6.5], [-1.0, 4.2, 6.0], [0, 3.6, 0], [0, 3.4, 2], 50), node: <><VilaSet t={t} lit={smooth(lt, 0.2, 0.7)} /><Moon /><Key at={[0, 3.5, 0]} b={0.4} from={[3, 3, 5]} /></> }));
  // ---------- 9: seu Abílio: "Toma um chazinho, menino. É pra acalmar."
  const AB = [-1.2, 0, 2.8] as V, AT = [2.0, 0, 2.6] as V;
  add(L[8], (lt) => ({ ...N, cam: cu(lt, 1.2, AB, 0.55, 2.0), node: <><VilaSet t={t} /><C look={ABILIO} pos={AB} rotY={0.55} expr="smile" mouth={say(8)} idle={t} armR={-1.1} /><Mug p={add3(hand(AB, 0.55), [0, 0.2, 0])} steam={1} leaf t={t} /><Lantern p={hand(AB, 0.55, 1, -1)} /><Moon /><Key at={AB} b={0.5} from={[3, 5, 6]} /></> }));
  add(W(8, 4), (lt) => ({ ...N, cam: glide(lt, 1.2, add3(hand(AB, 0.55), [0.9, 1.3, 1.8]), add3(hand(AB, 0.55), [0.7, 1.1, 1.4]), add3(hand(AB, 0.55), [0, 0.2, 0]), add3(hand(AB, 0.55), [0, 0.2, 0]), 40), node: <><VilaSet t={t} /><C look={ABILIO} pos={AB} rotY={0.55} expr="smile" mouth={say(8)} idle={t} armR={-1.1} /><Mug p={add3(hand(AB, 0.55), [0, 0.2, 0])} steam={1} leaf t={t} /><C look={TEO_R6} pos={AT} rotY={-1.3} expr="worried" idle={t} /><Moon /><Key at={hand(AB, 0.55)} b={0.5} from={[3, 4, 5]} /></> }));
  // ---------- 10: de manhã, eu só assobiava (espelho)
  const QT = [0, 0, -3.0] as V;
  add(L[9], (lt) => ({ sky: "#120c08", fog: [30, 60], cam: glide(lt, 1.4, [2.6, 3.6, 5.5], [2.0, 3.5, 4.6], [0, 2.6, -3], [0, 2.8, -3], 46), node: <><Quarto t={t} /><C look={TEO_R6} pos={QT} expr="shocked" mouth={0.6} idle={t} /><MirrorFrame p={[0, 3.2, -0.6]} /><Key at={QT} b={0.6} from={[3, 5, 5]} /></> }));
  add(W(9, 4) + 0.15, (lt) => ({ sky: "#120c08", fog: [30, 60], cam: cu(lt, 1.4, QT, 0, 1.9), node: <><Quarto t={t} /><C look={TEO_R6} pos={QT} expr="whistle" idle={t} /><Notes p={mouthAt(QT)} lt={lt} /><MirrorFrame p={[0, 3.25, -0.2]} w={2.6} h={2.4} /><Key at={QT} b={0.6} from={[3, 5, 5]} /></> }));
  // ---------- 11: a vó caiu na risada e tossiu mais
  const KT = [2.2, 0, -0.4] as V;
  add(L[10], (lt) => ({ ...IN, cam: glide(lt, 1.4, [0.4, 3.6, 9.4], [0.3, 3.5, 8.6], [0.2, 2.2, -1.4], [0.2, 2.2, -1.4], 50), node: <><Cozinha t={t} /><C look={DITA} pos={DP} rotY={0.6} expr="happy" sit={1} idle={t} bob={Math.abs(Math.sin(t * 10)) * 0.05} /><C look={TEO_R6} pos={KT} rotY={-0.6} expr="whistle" idle={t} /><Notes p={mouthAt(KT, -0.6)} lt={lt} n={3} dir={-1} /><Key at={[0, 2, -1.5]} b={0.4} from={[4, 5, 6]} /></> }));
  add(W(10, 5), (lt) => ({ ...IN, cam: cu(lt, 1.0, DP, 0.6, 1.5, 3.3), node: <><Cozinha t={t} /><C look={DITA} pos={DP} rotY={0.6} expr={lt < 0.4 ? "happy" : "shocked"} sit={1} idle={t} bob={Math.abs(Math.sin(t * 12)) * 0.05} /><Key at={DP} b={0.4} from={[4, 5, 6]} /></> }));
  // ---------- 12: mais uma vez, e era pra sempre (janela)
  const WP = [1.2, 0, 7.4] as V;
  const WinWall = <group position={[1.2, 0, 6.3]}><B s={[3, 6, 0.3]} p={[-3.0, 3, 0]} c="#7a4e2e" map={planks("#7a4e2e")} /><B s={[3, 6, 0.3]} p={[3.0, 3, 0]} c="#7a4e2e" map={planks("#7a4e2e")} /><B s={[3, 2.2, 0.3]} p={[0, 1.1, 0]} c="#7a4e2e" map={planks("#7a4e2e")} /><B s={[3, 1.6, 0.3]} p={[0, 5.2, 0]} c="#7a4e2e" map={planks("#7a4e2e")} /><B s={[3.2, 0.16, 0.5]} p={[0, 2.25, 0]} c="#3a2414" /><B s={[0.8, 2.4, 0.06]} p={[-1.15, 3.3, 0.2]} c="#c84a4a" /><B s={[0.8, 2.4, 0.06]} p={[1.15, 3.3, 0.2]} c="#c84a4a" /></group>;
  add(L[11], (lt) => ({ ...N, cam: glide(lt, 1.2, [1.0, 3.5, 2.6], [1.05, 3.45, 3.2], [1.2, 3.3, 7.4], [1.2, 3.3, 7.4], 38), node: <><VilaSet t={t} />{WinWall}<C look={TEO_R6} pos={WP} rotY={Math.PI} expr="worried" idle={t} /><Lantern p={[3.2, 3.2, 8.2]} dist={6} /><Moon /><Key at={[1.2, 3, 7]} b={0.4} from={[0, 4, -5]} /></> }));
  add(W(11, 4), (lt) => ({ ...N, cam: glide(lt, 1.2, [4.4, 4.6, 11.6], [4.2, 4.5, 11.0], [0.2, 2.6, 0], [0.0, 2.7, 0], 46), node: <><VilaSet t={t} /><C look={TEO_R6} pos={WP} rotY={Math.PI} expr="worried" idle={t} /><Moon /><Key at={[0, 2.5, 0.5]} b={0.35} from={[0, 6, 6]} /></> }));
  // ---------- 13: re-gancho — "Só que tinha uma coisa estranha." (luz quente)
  add(L[12], (lt) => ({ sky: "#1a0c04", fog: [30, 60], cam: glide(lt, 1.5, [0, 3.4, 9.5], [0, 3.2, 7.4], [0, 2.8, -6], [0, 2.6, -6], 52), node: <><Reuniao t={t} /><Key at={[0, 2, -5]} b={0.7} warm="#ffa860" from={[3, 5, 6]} /></> }));
  // ---------- 14: toda quinta, os anciãos voltavam da reunião cheirando a pipoca
  const DOOR = [0, 0, 0] as V;
  const reuFront = (lt: number) => <><mesh position={[0, -0.1, 0]} receiveShadow><boxGeometry args={[80, 0.2, 80]} /><meshStandardMaterial map={grass()} roughness={1} /></mesh><Cabin p={[0, 0, -3]} c="#9a6a3e" sign="SALA DA REUNIÃO" lit={1} /><B s={[1.3, 2.5, 0.05]} p={[0, 1.3, -0.45]} c="#ffb060" basic /><pointLight position={[0, 2, 0.4]} intensity={30} distance={10} color="#ffb060" /><Label p={[3.9, 1.6, 0.0]} txt="REUNIÃO · QUINTA" bg="#f4e6c4" fg="#3a2414" s={[2.2, 0.7]} size={64} /><B s={[0.12, 1.4, 0.12]} p={[3.9, 0.7, -0.05]} c="#4a3220" /><Trees zMax={-10} zMin={-50} seed={5} /><Moon /></>;
  add(L[13], (lt) => ({ ...N, cam: glide(lt, 1.6, [3.6, 3.2, 10], [3.0, 3.0, 9.0], [0, 2.2, 1], [0, 2.2, 2], 48), node: <>{reuFront(lt)}{[[ABILIO, -0.2], [ELD2, -2.6], [ELD3, 2.4]].map(([lk, x], i) => { const pp: V = [x as number, 0, 0.6 + lt * 1.2 - i * 0.3]; return <group key={i}><C look={lk as R6Look} pos={pp} expr="smile" walk={t * 4.5 + i} /><Popcorn p={[pp[0], 3.85, pp[2]]} n={4} r={0.3} seed={i + 1} /></group>; })}<Key at={[0, 2, 2]} b={0.45} from={[3, 6, 8]} /></> }));
  const AP = [-0.3, 0, 2.2] as V;
  add(W(13, 7), (lt) => ({ ...N, cam: cu(lt, 1.2, AP, 0.15, 1.9), node: <>{reuFront(lt)}<C look={ABILIO} pos={AP} rotY={0.15} expr="smug" idle={t} /><Popcorn p={[AP[0] + 0.1, 3.86, AP[2]]} n={4} r={0.28} seed={2} /><Popcorn p={[AP[0] + 0.07, 3.05, AP[2] + 0.5]} n={3} r={0.18} seed={3} /><Label p={[AP[0] + 1.3, 4.1, AP[2] + 0.3]} txt="PIPOCA?" bg="#ffd21a" fg="#1a1a1a" s={[1.2, 0.42]} size={100} glow />{[0, 1, 2].map((k) => { const a = (t * 0.8 + k * 0.33) % 1; return <B key={k} s={[0.05, 0.4, 0.02]} p={[AP[0] - 0.7 + k * 0.25 + Math.sin(a * 8 + k) * 0.06, 3.6 + a * 0.8, AP[2] + 0.5]} r={[0, 0, Math.sin(a * 8 + k) * 0.4]} c="#ffe8a0" basic cast={false} />; })}<Key at={AP} b={0.45} from={[3, 5, 6]} /></> }));
  // ---------- 15: pipoca não dá no mato (pipoca cai na cabeça do Téo)
  const TP = [0.4, 0, 1.6] as V;
  add(L[14], (lt) => ({ ...N, cam: cu(lt, 1.2, TP, -0.2, 1.5, 3.4), node: <><VilaSet t={t} /><C look={TEO_R6} pos={TP} rotY={-0.2} expr={lt < 0.35 ? "smug" : "shocked"} idle={t} headTilt={-0.12} /><B s={[0.12, 0.1, 0.12]} p={[TP[0] + 0.05, Math.max(3.85, 6.0 - lt * 7), TP[2] + 0.1]} r={[lt * 4, lt * 3, 0]} c="#fff6d8" cast={false} /><Moon /><Key at={TP} b={0.4} from={[3, 5, 6]} /></> }));
  // ---------- 16: na quinta, fui atrás; seu Abílio segurou o sino, e todos passaram
  const TR = [3.8, 0, 3.6] as V;
  add(L[15], (lt) => ({ ...N, cam: glide(lt, 1.6, [-3.4, 3.2, -6.5], [-3.0, 3.1, -5.8], [1.6, 2.2, 2.6], [1.4, 2.2, 2.2], 50), node: <><VilaSet t={t} lit={0.3} /><B s={[0.9, 5, 0.9]} p={[3.3, 2.5, 3.1]} c="#4a3220" /><mesh position={[3.3, 5.6, 3.1]}><coneGeometry args={[1.8, 2.6, 7]} /><meshStandardMaterial color="#24502e" /></mesh><C look={TEO_R6} pos={TR} rotY={-2.9} expr="determined" idle={t} headTilt={0.05} />{[[ABILIO, -0.6], [ELD2, -2.4], [ELD3, 1.6]].map(([lk, x], i) => { const pp: V = [x as number, 0, 3.6 - lt * 0.8]; return <group key={i}><C look={lk as R6Look} pos={pp} rotY={Math.PI} expr="neutral" walk={t * 3 + i} armR={-1.1} /><Lantern p={hand(pp, Math.PI)} /></group>; })}<Moon /><Key at={[0, 2, 2]} b={0.35} from={[4, 6, 7]} /></> }));
  const AS = [-0.9, 0, 0.6] as V;
  add(W(15, 5), (lt) => ({ ...N, cam: glide(lt, 1.2, [2.2, 3.6, 8.2], [2.0, 3.6, 7.4], [-0.3, 3.4, 0.2], [-0.3, 3.4, 0.2], 46), node: <><VilaSet t={t} lit={0.3} swing={0} /><C look={ABILIO} pos={AS} rotY={0.9} expr="smug" idle={t} armR={-2.6} /><Moon /><Key at={[0, 3.5, 0.5]} b={0.45} from={[3, 4, 6]} /></> }));
  add(W(15, 11), (lt) => ({ ...N, cam: glide(lt, 1.8, [13, 4.0, 6.0], [12.4, 4.0, 5.2], [0.5, 1.8, -0.5], [0.5, 1.8, -1.5], 46), node: <><VilaSet t={t} lit={0.3} swing={0} /><C look={ABILIO} pos={AS} rotY={0.5} expr="smug" idle={t} armR={-2.5} />{[[ELD2, -2.8, 0], [ELD3, 1.8, 0.5], [TEO_R6, 3.2, 1.4]].map(([lk, x, d], i) => { const z = 1.6 - (lt + 0.3) * 1.6 + (d as number); return <C key={i} look={lk as R6Look} pos={[x as number, 0.0, z]} rotY={Math.PI} expr={lk === TEO_R6 ? "determined" : "neutral"} walk={t * 4 + i} bob={0.18} />; })}<Moon /><Key at={[1, 1.5, 0]} b={0.4} from={[5, 6, 5]} /></> }));
  // ---------- 17: FLASH → do outro lado, uma cidade normal
  add(L[16], (lt) => ({ sky: "#16183a", fog: [30, 80], flash: lt < 0.1 ? 1 : lt < 0.17 ? 0.5 : 0, cam: glide(lt, 2.0, [0, 3.6, 12], [0, 3.4, 9.5], [0, 3.0, -8], [0, 3.2, -8], 54), node: <><Cidade t={t} />{[[ABILIO, 3.4, -4.2], [ELD2, 2.0, -3.4], [ELD3, 0.6, -2.6]].map(([lk, x, z], i) => <C key={i} look={lk as R6Look} pos={[x as number, 0, z as number]} rotY={-0.9} expr="happy" idle={t + i} />)}<C look={TEO_R6} pos={[-2.2, 0, 0.6]} rotY={0.2} expr="shocked" idle={t} /><Key at={[0, 2, -4]} b={0.6} from={[-4, 6, 8]} /></> }));
  add(W(16, 7), (lt) => ({ sky: "#16183a", fog: [30, 80], cam: glide(lt, 1.0, [-5.4, 3.6, 0.6], [-5.8, 3.7, -0.4], [-6.5, 3.2, -11.8], [-6.5, 3.4, -11.8], 50), node: <><Cidade t={t} /><Key at={[-6.5, 2, -11]} b={0.6} from={[2, 5, 6]} /></> }));
  add(W(16, 11), (lt) => ({ sky: "#16183a", fog: [30, 80], cam: glide(lt, 1.4, [2.0, 3.8, 7.4], [2.4, 3.7, 6.6], [2.6, 2.3, -5.2], [2.8, 2.3, -5.2], 52), node: <><Cidade t={t} /><C look={PIPO} pos={[6.4, 0, -6.8]} rotY={-0.9} expr="happy" idle={t} armR={-1.1} />{[[ABILIO, 2.2, -5.4], [ELD2, 0.6, -4.6], [ELD3, -1.0, -3.8]].map(([lk, x, z], i) => <C key={i} look={lk as R6Look} pos={[x as number, 0, z as number]} rotY={1.2} expr="happy" idle={t + i} />)}<Key at={[4, 2, -5]} b={0.6} from={[-3, 5, 7]} /></> }));
  // ---------- 18: e eu falava normal. Quem tirava a voz era o chá.
  const CT = [-1.0, 0, -1.0] as V;
  add(L[17], (lt) => ({ sky: "#16183a", fog: [30, 80], cam: cu(lt, 1.2, CT, 0.3, 1.9), node: <><Cidade t={t} /><C look={TEO_R6} pos={CT} rotY={0.3} expr="happy" mouth={say(17)} idle={t} /><Key at={CT} b={0.6} from={[3, 5, 6]} /></> }));
  const CA = [2.6, 0, -2.8] as V;
  add(W(17, 4), (lt) => ({ sky: "#16183a", fog: [30, 80], cam: cu(lt, 1.0, CA, -0.4, 1.9), node: <><Cidade t={t} /><C look={ABILIO} pos={CA} rotY={-0.4} expr="shocked" idle={t} armR={-1.1} armL={-1.1} /><PopBag p={add3(hand(CA, -0.4), [0, 0.3, 0])} /><Mug p={add3(hand(CA, -0.4, 1, -1), [0, 0.15, 0])} leaf steam={1} t={t} /><Key at={CA} b={0.6} from={[-3, 5, 6]} /></> }));
  // ---------- 19: seu Abílio: "A gente só queria que ninguém fosse embora."
  add(L[18], (lt) => ({ sky: "#16183a", fog: [30, 80], cam: glide(lt, 1.6, [1.6, 3.4, 4.4], [1.4, 3.3, 3.6], [1.6, 2.6, -3.2], [1.6, 2.7, -3.2], 46), node: <><Cidade t={t} /><C look={ABILIO} pos={[1.6, 0, -2.8]} rotY={0} expr="worried" mouth={say(18)} idle={t} armL={-2.9} /><C look={ELD2} pos={[-1.6, 0, -3.6]} rotY={0.3} expr="worried" idle={t + 1} headTilt={0.35} /><C look={ELD3} pos={[4.8, 0, -3.8]} rotY={-0.3} expr="worried" idle={t + 2} headTilt={0.35} /><Key at={[1.6, 2, -3]} b={0.6} from={[3, 5, 6]} /></> }));
  // ---------- 20: "Fica sussa, seu Abílio. Quem tem a vó Dita sempre volta."
  const ST = [-0.8, 0, -1.6] as V;
  add(L[19], (lt) => ({ sky: "#16183a", fog: [30, 80], cam: glide(lt, 1.4, [1.6, 3.4, 6.6], [1.4, 3.3, 5.8], [0.4, 2.5, -2.0], [0.4, 2.5, -2.0], 46), node: <><Cidade t={t} /><C look={TEO_R6} pos={ST} rotY={0.4} expr="happy" mouth={say(19)} idle={t} armR={-1.1} /><Syrup p={add3(hand(ST, 0.4), [0, 0.3, 0])} full s={1.3} /><C look={ABILIO} pos={[2.4, 0, -2.4]} rotY={-0.6} expr="smile" idle={t + 1} /><Key at={[0.6, 2, -2]} b={0.6} from={[3, 5, 6]} /></> }));
  add(W(19, 4), (lt) => ({ sky: "#16183a", fog: [30, 80], cam: cu(lt, 1.2, ST, 0.4, 1.9), node: <><Cidade t={t} /><C look={TEO_R6} pos={ST} rotY={0.4} expr="happy" mouth={say(19)} idle={t} armR={-1.1} /><Syrup p={add3(hand(ST, 0.4), [0, 0.3, 0])} full s={1.3} /><Key at={ST} b={0.6} from={[3, 5, 6]} /></> }));
  // ---------- 21: e a vila abriu um portão nos postes (dia)
  const PAINT: [R6Look, V, number][] = [[JUCA, [-3.4, 0, 1.6], 0.7], [VIZ3, [3.6, 0, 1.8], -0.7], [ELD2, [-6.4, 0, 2.6], 0.4], [VIZ4, [6.8, 0, 2.4], -0.5]];
  add(L[20], (lt) => ({ sky: DAY, fog: [40, 160], cam: glide(lt, 1.6, [1.2, 4.0, 12.5], [0.8, 3.8, 11.0], [0, 2.2, 0], [0, 2.4, 0], 50), node: <><VilaSet t={t} night={false} gate ribbon bunting plaque={false} />{PAINT.map(([lk, p, r], i) => <group key={i}><C look={lk} pos={p} rotY={r} expr="happy" idle={t + i} armR={-2.0 + Math.sin(t * 6 + i) * 0.3} /><Cyl p={add3(p, [0.8 * Math.cos(r) - 0.6 * Math.sin(r), 0.3, -0.8 * Math.sin(r) + 0.6 * Math.cos(r)])} r0={0.25} r1={0.25} h={0.55} c="#ffd21a" /></group>)}<Day at={[0, 0, 0]} /></> }));
  add(W(20, 6), (lt) => ({ sky: DAY, fog: [40, 160], cam: glide(lt, 1.2, [0.8, 2.6, 7.4], [0.6, 2.6, 6.6], [0, 2.7, 0], [0, 2.8, 0], 44), node: <><VilaSet t={t} night={false} gate ribbon bunting plaque={false} /><Day at={[0, 2, 0]} /></> }));
  // ---------- 22: e a vó voltou a cantar. Comigo.
  add(L[21], (lt) => ({ ...N, cam: glide(lt, 1.6, [0.2, 3.3, 7.8], [0.1, 3.2, 6.8], [0, 2.4, -3.2], [0, 2.4, -3.2], 50), node: <><Varanda t={t} fin /><C look={TEO_R6} pos={VT} rotY={-0.2} expr="happy" sit={1} mouth={0.4 + 0.3 * Math.sin(t * 9)} idle={t} armR={-0.6} /><C look={DITA} pos={VD} rotY={0.25} expr="happy" sit={1} mouth={0.4 + 0.3 * Math.sin(t * 9 + 1)} idle={t + 1} armR={-1.1} /><Book p={add3(hand(VD, 0.25), [0, 0.1, 0.05])} /><Notes p={mouthAt(VD, 0.25)} lt={lt} n={3} colors /><Notes p={mouthAt(VT, -0.2)} lt={lt + 0.4} n={3} colors /><C look={JUCA} pos={[5.0, 0.4, -1.2]} rotY={-0.7} expr="whistle" idle={t + 2} /><Notes p={mouthAt([5.0, 0.4, -1.2], -0.7)} lt={lt} n={3} /><Moon /><Key at={[0, 2, -3]} b={0.5} from={[4, 5, 7]} /></> }));
  add(W(21, 6), (lt) => ({ ...N, cam: cu(lt, 0.8, VT, -0.2, 1.9), node: <><Varanda t={t} fin /><C look={TEO_R6} pos={VT} rotY={-0.2} expr="happy" sit={1} mouth={0.4 + 0.3 * Math.sin(t * 9)} idle={t} armR={-0.6} /><Notes p={mouthAt(VT, -0.2)} lt={lt} n={3} colors /><Moon /><Key at={VT} b={0.5} from={[3, 5, 6]} /></> }));
  // ---------- 23: vó Dita: "Lá-lá-lá!"
  add(L[22], (lt) => ({ ...N, cam: cu(lt, 1.2, VD, 0.25, 1.9), node: <><Varanda t={t} fin /><C look={DITA} pos={VD} rotY={0.25} expr="happy" sit={1} mouth={say(22)} idle={t} armR={-1.1} /><Book p={add3(hand(VD, 0.25), [0, 0.1, 0.05])} /><Notes p={mouthAt(VD, 0.25)} lt={lt} n={5} colors s={0.4} /><Notes p={mouthAt(VD, 0.25)} lt={lt + 0.7} n={3} colors s={0.34} dir={-1} /><Moon /><Key at={VD} b={0.55} from={[3, 5, 6]} /></> }));
  // ---------- 24: quem passa dos postes, agora, volta cantando
  const CROSS: [R6Look, number, number][] = [[ELD3, -1.0, 0], [JUCA, 0.9, 0.9], [ABILIO, -0.4, 1.9], [VIZ3, 1.0, 2.9]];
  const crossNode = (lt: number) => <>{CROSS.map(([lk, x, d], i) => { const z = -3.5 + lt * 1.5 + d * -1.6 + 2; return <group key={i}><C look={lk} pos={[x, 0, z]} rotY={0} expr={i % 2 ? "whistle" : "happy"} walk={t * 4.5 + i} armR={-1.1} /><PopBag p={hand([x, 0, z], 0)} s={0.8} /><Notes p={mouthAt([x, 0, z])} lt={lt + i * 0.3} n={2} colors s={0.45} /></group>; })}</>;
  add(L[23], (lt) => ({ ...N, cam: glide(lt, 1.6, [0.6, 3.0, 9.0], [0.5, 3.2, 8.2], [0, 2.4, 0], [0, 2.6, 0], 50), node: <><VilaSet t={t} gate ribbon plaque={false} />{crossNode(lt)}<Moon /><Key at={[0, 2, 1]} b={0.5} from={[3, 6, 8]} /></> }));
  add(W(23, 5), (lt) => ({ ...N, fog: [40, 160], cam: glide(lt, 2.4, [1.0, 4.0, -9.0], [2.0, 16, -22], [0, 2.0, 2], [0, 0, 10], 52), node: <><VilaSet t={t} gate ribbon plaque={false} />{crossNode(lt + W(23, 5) - L[23])}<Moon /><Key at={[0, 1, 8]} b={0.6} from={[0, 14, -10]} k={1.4} /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}
// ================= 2D: HUD, textos, legenda =================
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      @mundoemhistorias
      <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 48, marginTop: 30 }}>Nessa cidade... nada é normal.</div>
    </div>
  </AbsoluteFill>
);
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px #000`, paintOrder: "stroke fill" as const });
type HK = { a: number; b: number; lab: string; from: number; to: number; suf?: string; col: string; up: boolean };
const HUDK: HK[] = [
  { a: W(1, 2), b: L[2] - 0.05, lab: "COLHERES", from: 3, to: 0, col: "#ff4a3a", up: false },
  { a: L[6], b: L[7] - 0.05, lab: "TENTATIVA", from: 1, to: 1, suf: "/2", col: "#ffd400", up: true },
  { a: L[11], b: L[12] - 0.05, lab: "TENTATIVA", from: 2, to: 2, suf: "/2", col: "#ff4a3a", up: true },
  { a: L[19] + 0.1, b: L[20] - 0.05, lab: "COLHERES", from: 0, to: 12, col: "#3fd16b", up: true },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  const k = HUDK.find((h) => t >= h.a && t < h.b);
  if (!k) return null;
  const since = t - k.a;
  const v = Math.round(lerp(k.from, k.to, smooth(since, 0.05, 0.6)));
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: 290, width: 500, padding: "14px 18px", background: "rgba(10,10,16,0.8)", border: `6px solid ${k.col}`, borderRadius: 20, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${pop})` }}>
        <div style={{ fontSize: 38, color: "#d8d8e4" }}>{k.lab}</div>
        <div style={{ fontSize: 96, lineHeight: 1 }}>
          {k.from !== k.to && <span style={{ fontSize: 56, color: "#a8a8b8" }}>{k.from} → </span>}
          <span style={{ color: k.col }}>{v}{k.suf ?? ""}</span> <span style={{ color: k.col }}>{k.up ? "▲" : "▼"}</span>
        </div>
      </div>
      {since < 0.5 && <div style={{ position: "absolute", top: 110, left: 700, fontFamily: "Montserrat", fontWeight: 900, fontSize: 76, color: "#ffd400", ...stroke(12), transform: `rotate(-8deg) scale(${0.8 + since})`, opacity: 1 - since * 2 }}>POF!</div>}
    </AbsoluteFill>
  );
};
const NoteSvg: React.FC<{ c?: string; s?: number }> = ({ c = "#ffd400", s = 90 }) => (
  <svg width={s} height={s} viewBox="0 0 128 128" style={{ verticalAlign: "middle" }}>
    <path d="M66 92 L66 18 Q96 30 104 58" fill="none" stroke="#000" strokeWidth={22} strokeLinecap="round" />
    <ellipse cx={46} cy={96} rx={24} ry={17} transform="rotate(-23 46 96)" fill={c} stroke="#000" strokeWidth={8} />
    <path d="M66 92 L66 18 Q96 30 104 58" fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" />
  </svg>
);
// textos grandes do roteiro (topo da tela)
type TX = { a: number; b: number; node: React.ReactNode; top?: number };
const TEXTS: TX[] = [
  { a: 0, b: L[1] - 0.05, top: 230, node: <div style={{ fontSize: 112, lineHeight: 1.02, color: "#fff", ...stroke(16) }}>QUEM PASSA<br /><span style={{ color: "#ff3b30" }}>PERDE A VOZ</span></div> },
  { a: W(3, 6), b: W(3, 11), top: 250, node: <div style={{ fontSize: 170, color: "#ffd400", ...stroke(18), transform: "rotate(-7deg)" }}>PLÉM!</div> },
  { a: L[7], b: L[8] - 0.05, top: 250, node: <div style={{ fontSize: 190, color: "#ffd400", ...stroke(20), transform: "rotate(6deg)" }}>PLÉM!</div> },
  { a: W(2, 5), b: W(2, 9), top: 220, node: <div style={{ fontSize: 96, color: "#ffd400", ...stroke(14) }}><NoteSvg /> FIU-FIU <NoteSvg /></div> },
  { a: L[6] - 0.55, b: L[6] - 0.02, top: 220, node: <div style={{ fontSize: 96, color: "#ffd400", ...stroke(14) }}><NoteSvg /> FIU-FIU <NoteSvg /></div> },
  { a: W(5, 6), b: W(5, 10), top: 220, node: <div style={{ fontSize: 96, color: "#ffd400", ...stroke(14) }}><NoteSvg /> FIU-FIU <NoteSvg /></div> },
  { a: W(9, 4) + 0.15, b: L[10] - 0.05, top: 220, node: <div style={{ fontSize: 96, color: "#ffd400", ...stroke(14) }}><NoteSvg /> FIU-FIU <NoteSvg /></div> },
  { a: W(4, 6), b: L[5] - 0.05, top: 230, node: <div style={{ fontSize: 110, color: "#fff", ...stroke(14) }}><NoteSvg c="#fff" /> ... <span style={{ color: "#ff3b30" }}>{"COF!"}</span></div> },
  { a: W(15, 5), b: W(15, 11), top: 240, node: <div style={{ fontSize: 100, color: "#ff3b30", ...stroke(14) }}>SEM PLÉM ↓</div> },
  { a: L[22], b: L[23] - 0.05, top: 220, node: <div style={{ fontSize: 100, color: "#ffd400", ...stroke(14) }}><NoteSvg c="#ff6ab0" /> LÁ-LÁ-LÁ <NoteSvg c="#5ad0ff" /></div> },
  { a: W(23, 5), b: TOTAL - 0.2, top: 230, node: <div style={{ fontSize: 108, lineHeight: 1.02, color: "#fff", ...stroke(16) }}>AGORA, VOLTA<br /><span style={{ color: "#ffd400" }}>CANTANDO</span></div> },
];
const BigText: React.FC<{ t: number }> = ({ t }) => {
  const x = TEXTS.find((k) => t >= k.a && t < k.b);
  if (!x) return null;
  const k = smooth(t, x.a, x.a + 0.18);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: x.top ?? 230 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, textAlign: "center", transform: `scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 2) }}>{x.node}</div>
    </AbsoluteFill>
  );
};
// riscar ao vivo: FLORESTA riscado em vermelho → CHÁ escrito em verde
const Riscar: React.FC<{ t: number }> = ({ t }) => {
  const a = W(17, 9) - 0.15;
  if (t < W(17, 4) || t >= L[18] - 0.05) return null;
  const lt = t - a;
  const strike = smooth(lt, 0, 0.4);
  const cha = "CHÁ";
  const n = Math.max(0, Math.min(3, Math.floor((lt - 0.4) / 0.12) + 1));
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 200 }}>
      <div style={{ position: "relative", background: "#f8f2e0", border: "8px solid #000", borderRadius: 18, padding: "16px 40px", fontFamily: "Montserrat", fontWeight: 900, textAlign: "center", transform: "rotate(-2deg)" }}>
        <div style={{ fontSize: 40, color: "#333" }}>QUEM TIRA A VOZ?</div>
        <div style={{ position: "relative", fontSize: 104, color: "#333", lineHeight: 1.1 }}>
          FLORESTA
          <div style={{ position: "absolute", left: 0, top: "52%", height: 16, width: `${strike * 100}%`, background: "#e8202a", borderRadius: 8, transform: "rotate(-4deg)" }} />
        </div>
        <div style={{ fontSize: 130, color: "#1a9a3a", minHeight: 140, lineHeight: 1.05, fontFamily: "Poppins" }}>{lt > 0.4 ? cha.slice(0, n) : ""}</div>
      </div>
    </AbsoluteFill>
  );
};
const HOT = /postes|amarelos|voz|xarope|^vó|dita|assobi|sino|anciãos|canta|juca|pão|bolo|fubá|chazinho|^chá|pipoca|quinta|abílio|farmácia|pipoqueiro|normal|portão|lá-lá|sussa|primeira|segunda|madrugada|linha|comigo|volta$/i;
const DANGER = /perde|sempre|ninguém|tosse|tossiu|monstro|plém|estranha|escondido|tentei/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;!…]+$/, "").replace(/\.\.\.$/, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const good = w.line === 19 || w.line === 23;
  const col = !good && DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", ...stroke(18), transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Vila: React.FC<{ limpo?: boolean }> = ({ limpo }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 30;
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(t, mouth);
  const s3 = shot.kind === "3d" ? (shot as S3) : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {s3 ? (
        <ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
          <Sky c={s3.sky ?? NIGHT} fog={s3.fog ?? [20, 90]} fc={s3.fc} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.35) 100%)" }} />}
      {!limpo && shot.kind !== "end" && <Hud t={t} />}
      {!limpo && shot.kind !== "end" && <BigText t={t} />}
      {!limpo && shot.kind !== "end" && <Riscar t={t} />}
      {!limpo && shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};
export const VilaLimpo: React.FC = () => <Vila limpo />;
