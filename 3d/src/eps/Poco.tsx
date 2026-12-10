// "Nessa cidade, o sol é dividido por andar" — MODELO 2 (CharR6, luz de cinema, sombras). 10/12/2026.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharR6, TEO_R6, R6Look } from "../CharR6";
import type { Expr } from "../tex";
import timing from "./poco_timing.json";
import amp from "./poco_amp.json";

type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const POCO_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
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
const lv = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];
const glide = (t: number, d: number, p0: number[], p1: number[], l0: number[], l1: number[], fov: number, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov, roll };
};
// plano médio/close de um personagem de pé em p (pés); a = ângulo (0 = de frente, câmera em +z)
const cu = (t: number, d: number, p: number[], a = 0, dist = 3.2, h = 3.3, fov = 36, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  const r = lerp(dist * 2.9, dist * 2.9 * 0.88, k);
  return { pos: [p[0] + Math.sin(a) * r, p[1] + h + 0.05, p[2] + Math.cos(a) * r], look: [p[0], p[1] + h * 0.95, p[2]], fov, roll };
};
const shake = (t: number, at: number, amt = 0.1) => {
  const f = (t - at) * 30;
  return f >= 0 && f < 9 ? (f % 2 ? -1 : 1) * (1 - f / 9) * amt : 0;
};
const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();

// ================= sinal (som-assinatura): 3 longas + 2 curtas = "OI" =================
const PAT: Record<string, number[]> = { oi: [1, 1, 1, 0, 0], io: [0, 0, 1, 1, 1], todos: [1, 1, 1, 0, 0] };
const blinkOn = (lt: number, kind = "oi") => {
  if (lt < 0) return false;
  let x = 0;
  for (const p of PAT[kind]) {
    const d = p ? 0.16 : 0.06;
    if (lt >= x && lt < x + d) return true;
    x += d + 0.06;
  }
  return false;
};
const sinalLines = (timing.quem as string[]).map((q, i) => (q === "sinal" ? i : -1)).filter((i) => i >= 0);
const KIND: Record<number, string> = {};
sinalLines.forEach((i) => (KIND[i] = i === 34 ? "io" : i === 43 ? "todos" : "oi"));

// ================= texturas =================
const texC = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  if (texC.has(key)) return texC.get(key)!;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 4;
  texC.set(key, tx);
  return tx;
}
const concrete = (base: string) =>
  canvasTex("conc" + base, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.10)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 5); }
    g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 2;
    for (let y = 0; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (let x = 0; x < 256; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < 6; i++) g.fillRect(r() * 256, 0, 3, 256 * r()); // escorridos
  });
const labelTex = (txt: string, bg: string, fg = "#fff", w = 512, h = 192, size = 110, border = "#111") =>
  canvasTex("lab" + txt + bg + fg + w + h + size, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = border; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.font = `900 ${size}px Montserrat, Poppins, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = fg; g.fillText(txt, w / 2, h / 2 + 6);
  });
const Label: React.FC<{ p: [number, number, number]; txt: string; bg: string; fg?: string; s?: [number, number]; rotY?: number; size?: number; glow?: boolean }> = ({ p, txt, bg, fg, s = [2.4, 0.9], rotY = 0, size, glow }) => (
  <mesh position={p} rotation={[0, rotY, 0]}>
    <planeGeometry args={s} />
    {glow ? <meshBasicMaterial map={labelTex(txt, bg, fg, 512, Math.round((512 * s[1]) / s[0]), size)} toneMapped={false} /> : <meshStandardMaterial map={labelTex(txt, bg, fg, 512, Math.round((512 * s[1]) / s[0]), size)} roughness={0.8} />}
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
const Glow: React.FC<{ p: [number, number, number]; s: number; c?: string; o?: number }> = ({ p, s, c = "#fff4d0", o = 1 }) => (
  <sprite position={p} scale={[s, s, 1]}>
    <spriteMaterial map={glowTex()} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </sprite>
);
const B: React.FC<{ s: [number, number, number]; p: [number, number, number]; c: string; r?: [number, number, number]; rough?: number; metal?: number; e?: string; ei?: number; map?: THREE.Texture; cast?: boolean }> = ({ s, p, c, r, rough = 0.85, metal = 0, e, ei = 0, map, cast = true }) => (
  <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={e ?? "#000"} emissiveIntensity={ei} map={map} />
  </mesh>
);

// ================= elenco (Modelo 2) =================
const LILI: R6Look = { skin: "#b9774f", top: "#e86a9a", pants: "#e86a9a", stripes: "#f8d0e0", hair: "#2b1a12", hairStyle: "bun", lash: true, boots: "#f4f0e6" };
const BIA: R6Look = { skin: "#8d5a3b", top: "#3fa34d", pants: "#2b3a67", zip: true, pockets: true, hair: "#1a1010", hairStyle: "braids", lash: true, boots: "#3a2a20" };
const OSMAR: R6Look = { skin: "#d8a27a", top: "#2f6db3", pants: "#24324f", stripes: "#f2e8d0", cap: "#22305a", hair: "#7a7a7a", boots: "#2a2a2a" };
const ZEZE: R6Look = { skin: "#e3b48f", top: "#8a6ab8", pants: "#5a4a6a", pockets: true, apron: "#d8c8a8", hair: "#e4e4ea", hairStyle: "bun", lash: true, boots: "#4a3020" };
const VIZ1: R6Look = { skin: "#f0c8a8", top: "#c8282a", pants: "#3a3a44", hair: "#3a2416", hairStyle: "short", belt: "#2a2a2a", boots: "#2a2a2a" };
const VIZ2: R6Look = { skin: "#a8693f", top: "#d9a62a", pants: "#2b3a67", suit: true, straps: "#2a2a2a", zip: true, helmet: "#f07a20", hair: "#222", boots: "#3a2a20" };
const VIZ3: R6Look = { skin: "#e8c0a0", top: "#5a7a9a", pants: "#3a3a44", hair: "#c4502a", hairStyle: "bob", lash: true, boots: "#2a2a2a" };
const VIZ4: R6Look = { skin: "#c98a5c", top: "#7a58a8", pants: "#56407a", hair: "#3a2416", hairStyle: "bun", lash: true, apron: "#f08a24", boots: "#3a2a20" };
type CP = { look: R6Look; pos: [number, number, number]; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; scale?: number; lamp?: boolean; idle?: number; bob?: number };
const C: React.FC<CP> = (p) => <CharR6 lamp={false} {...p} idle={p.idle ?? 0} />;
// mão (direita do personagem = lado +x local) segurando algo com o braço à frente (armR ~ -1.1)
const hand = (pos: [number, number, number], rotY = 0, sc = 1, side = 1): [number, number, number] => {
  const lx = side * 1.08 * sc, ly = 1.95 * sc, lz = 1.25 * sc;
  return [pos[0] + lx * Math.cos(rotY) + lz * Math.sin(rotY), pos[1] + ly, pos[2] - lx * Math.sin(rotY) + lz * Math.cos(rotY)];
};
const Lantern: React.FC<{ p: [number, number, number]; on?: number; c?: string; light?: boolean }> = ({ p, on = 1, c = "#ffc070", light = true }) => (
  <group position={p}>
    <mesh castShadow><boxGeometry args={[0.28, 0.36, 0.28]} /><meshStandardMaterial color="#3a3a40" metalness={0.5} roughness={0.5} /></mesh>
    <mesh position={[0, 0, 0]}><boxGeometry args={[0.22, 0.26, 0.3]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={on * 2.2} /></mesh>
    <mesh position={[0, 0.26, 0]}><torusGeometry args={[0.1, 0.02, 6, 12]} /><meshStandardMaterial color="#222" /></mesh>
    {on > 0 && <Glow p={[0, 0, 0.1]} s={1.4 * on} c={c} o={0.8} />}
    {on > 0 && light && <pointLight intensity={9 * on} distance={7} decay={1.6} color={c} />}
  </group>
);
const Shard: React.FC<{ p: [number, number, number]; flash?: number }> = ({ p, flash = 0 }) => (
  <group position={p} rotation={[0.3, 0.6, 0.2]}>
    <mesh><circleGeometry args={[0.24, 3]} /><meshStandardMaterial color="#cfe6ff" metalness={1} roughness={0.05} emissive="#ffffff" emissiveIntensity={0.3 + flash * 3} side={THREE.DoubleSide} /></mesh>
    {flash > 0 && <Glow p={[0, 0, 0.1]} s={2.6 * flash} c="#fff8e0" />}
    {flash > 0 && <pointLight intensity={30 * flash} distance={9} color="#fff4dc" />}
  </group>
);
const Dog: React.FC<{ p: [number, number, number]; rotY?: number; t: number }> = ({ p, rotY = 0, t }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[0.9, 0.7, 1.6]} p={[0, 0.95, 0]} c="#c8964a" />
    {[[-0.3, 0.55], [0.3, 0.55], [-0.3, -0.55], [0.3, -0.55]].map(([x, z], i) => <B key={i} s={[0.24, 0.62, 0.24]} p={[x, 0.31, z]} c="#a87a3a" />)}
    <group position={[0, 1.55, 0.85]} rotation={[0, 0, Math.sin(t * 3) * 0.08]}>
      <B s={[0.8, 0.7, 0.7]} p={[0, 0, 0]} c="#c8964a" />
      <B s={[0.45, 0.32, 0.4]} p={[0, -0.12, 0.48]} c="#e8c890" />
      <B s={[0.16, 0.12, 0.1]} p={[0, -0.02, 0.7]} c="#1a1010" />
      <B s={[0.2, 0.45, 0.14]} p={[-0.42, 0.05, -0.05]} c="#8a5a2a" r={[0, 0, 0.3]} />
      <B s={[0.2, 0.45, 0.14]} p={[0.42, 0.05, -0.05]} c="#8a5a2a" r={[0, 0, -0.3]} />
      {/* óculos escuros */}
      <B s={[0.3, 0.2, 0.05]} p={[-0.2, 0.14, 0.37]} c="#0a0a0a" rough={0.1} metal={0.5} />
      <B s={[0.3, 0.2, 0.05]} p={[0.2, 0.14, 0.37]} c="#0a0a0a" rough={0.1} metal={0.5} />
      <B s={[0.82, 0.05, 0.05]} p={[0, 0.2, 0.37]} c="#222" />
    </group>
    <B s={[0.14, 0.14, 0.6]} p={[0, 1.3, -0.95]} c="#a87a3a" r={[0.8 + Math.sin(t * 12) * 0.3, 0, 0]} />
  </group>
);
// nariz branco de protetor (Osmar) — preso à cabeça do personagem em pos/rotY
const Nose: React.FC<{ pos: [number, number, number]; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}><B s={[0.16, 0.11, 0.1]} p={[0, 3.34, 0.5]} c="#fafafa" rough={0.4} /></group>
);

// ================= o poço =================
const LH = 6.5, VV = 5, OO = 14;
const Y = (n: number) => -(n - 1) * LH;
const bOf = (n: number, fin = false) => (fin ? Math.max(0.6, Math.exp(-(n - 1) / 8)) : Math.exp(-(n - 1) / 8));
const Mirror: React.FC<{ p: [number, number, number]; r: [number, number, number]; b: number }> = ({ p, r, b }) => (
  <group position={p} rotation={r}>
    <B s={[2.2, 1.5, 0.12]} p={[0, 0, -0.08]} c="#5a5a60" metal={0.7} rough={0.4} />
    <mesh><planeGeometry args={[2.0, 1.3]} /><meshStandardMaterial color="#d8ecff" metalness={1} roughness={0.08} emissive="#dfe9ff" emissiveIntensity={0.35 + b * 1.6} /></mesh>
    {b > 0.05 && <Glow p={[0, 0, 0.2]} s={3.2 * Math.min(1, b * 1.5)} o={0.7} />}
  </group>
);
const Rail: React.FC<{ a: [number, number]; b: [number, number]; c: string }> = ({ a, b, c }) => {
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.25));
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return (
    <group>
      {Array.from({ length: n + 1 }, (_, i) => <B key={i} s={[0.1, 1.4, 0.1]} p={[lerp(a[0], b[0], i / n), 0.7, lerp(a[1], b[1], i / n)]} c={c} metal={0.6} rough={0.4} />)}
      <B s={[len, 0.1, 0.12]} p={[(a[0] + b[0]) / 2, 1.4, (a[1] + b[1]) / 2]} r={[0, -ang, 0]} c={c} metal={0.6} rough={0.4} />
      <B s={[len, 0.06, 0.08]} p={[(a[0] + b[0]) / 2, 0.75, (a[1] + b[1]) / 2]} r={[0, -ang, 0]} c={c} metal={0.6} rough={0.4} />
    </group>
  );
};
type LevelP = { n: number; fin?: boolean; t: number; bulb?: number; crooked?: boolean; simple?: boolean; night?: boolean };
const Level: React.FC<LevelP> = ({ n, fin = false, t, bulb = 0, crooked = false, simple = false, night = false }) => {
  const b = night ? Math.min(0.05, bOf(n, fin)) : bOf(n, fin);
  const k = Math.pow(bOf(n, fin), 0.45);
  const wall = mix("#3b3027", "#efe4cc", k);
  const floor = mix("#2e2720", "#cfc3ad", k);
  const rail = mix("#4a3a2a", "#2f8f6a", k);
  const cw = concrete(wall), cf = concrete(floor);
  const zz = n === 27 && crooked;
  return (
    <group position={[0, Y(n), 0]}>
      {/* lajes em volta do vão */}
      <B s={[2 * OO, 0.5, OO - VV]} p={[0, -0.25, -(VV + OO) / 2]} c={floor} map={cf} />
      <B s={[2 * OO, 0.5, OO - VV]} p={[0, -0.25, (VV + OO) / 2]} c={floor} map={cf} />
      <B s={[OO - VV, 0.5, 2 * VV]} p={[-(VV + OO) / 2, -0.25, 0]} c={floor} map={cf} />
      <B s={[OO - VV, 0.5, 2 * VV]} p={[(VV + OO) / 2, -0.25, 0]} c={floor} map={cf} />
      {/* borda do vão (faixa amarela/preta) */}
      <B s={[2 * VV, 0.52, 0.3]} p={[0, -0.25, -VV - 0.15]} c={n >= 40 ? "#8a7a2a" : "#d9b23a"} cast={false} />
      {/* paredes */}
      <B s={[2 * OO, LH, 0.5]} p={[0, LH / 2, -OO]} c={wall} map={cw} />
      <B s={[0.5, LH, 2 * OO]} p={[-OO, LH / 2, 0]} c={wall} map={cw} />
      <B s={[0.5, LH, 2 * OO]} p={[OO, LH / 2, 0]} c={wall} map={cw} />
      <B s={[2 * OO, LH, 0.5]} p={[0, LH / 2, OO]} c={wall} map={cw} />
      {/* parapeito */}
      <Rail a={[-VV, -VV]} b={[VV, -VV]} c={rail} />
      <Rail a={[-VV, -VV]} b={[-VV, VV]} c={rail} />
      <Rail a={[VV, -VV]} b={[VV, 1.4]} c={rail} />
      {!simple && <Rail a={[-VV, VV]} b={[VV, VV]} c={rail} />}
      {/* escada de serviço no vão (lado +x) */}
      <B s={[0.12, LH, 0.12]} p={[VV - 0.35, LH / 2, 2.2]} c="#6a6a70" metal={0.7} rough={0.4} cast={false} />
      <B s={[0.12, LH, 0.12]} p={[VV - 0.35, LH / 2, 3.4]} c="#6a6a70" metal={0.7} rough={0.4} cast={false} />
      {!simple && Array.from({ length: 12 }, (_, i) => <B key={i} s={[0.08, 0.08, 1.2]} p={[VV - 0.35, 0.3 + i * 0.52, 2.8]} c="#7a7a80" metal={0.7} rough={0.4} cast={false} />)}
      {/* placa do andar */}
      <Label p={[0, 4.9, -OO + 0.3]} txt={`ANDAR ${n}`} bg={n === 27 && !fin ? "#3a2a2a" : k > 0.5 ? "#1f6f4a" : "#2a2a30"} fg={n === 27 && !fin ? "#ff5a4a" : "#ffe9a8"} s={[5.4, 1.4]} size={120} />
      {/* portas */}
      {!simple && [-9, -4.2, 4.2, 9].map((x, i) => (
        <group key={x}>
          <B s={[2.1, 3.5, 0.2]} p={[x, 1.75, -OO + 0.35]} c={zz ? "#4a3a2a" : mix("#4a2e1a", "#a86a3a", k)} />
          <B s={[0.14, 0.14, 0.12]} p={[x + 0.7, 1.7, -OO + 0.5]} c="#d8b04a" metal={0.8} rough={0.3} />
          <Label p={[x, 3.85, -OO + 0.48]} txt={`${n}${"ABCD"[i]}`} bg="#f4f0e6" fg="#222" s={[0.9, 0.42]} size={130} />
          {n >= 40 && !fin && <Label p={[x, 2.9, -OO + 0.48]} txt={night ? "00:00" : "01:00"} bg="#111" fg="#ff4a3a" s={[0.9, 0.36]} size={120} glow />}
        </group>
      ))}
      {/* cano e fios */}
      <mesh position={[0, LH - 0.5, -OO + 0.6]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.14, 0.14, 2 * OO, 10]} /><meshStandardMaterial color="#6a5a4a" metalness={0.5} roughness={0.5} /></mesh>
      {/* lâmpada pendurada */}
      <group position={[0, LH - 1.6, -10]}>
        <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.02, 0.02, 1.6, 6]} /><meshStandardMaterial color="#222" /></mesh>
        <mesh><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color="#fff1c8" emissive="#ffd890" emissiveIntensity={bulb * 3} /></mesh>
        {bulb > 0 && <Glow p={[0, 0, 0]} s={1.8} c="#ffd890" />}
        {bulb > 0 && <pointLight intensity={30 * bulb} distance={14} decay={1.5} color="#ffd9a0" />}
      </group>
      {/* espelhos nos cantos do vão */}
      {zz ? (
        <>
          <Mirror p={[-VV + 0.6, LH - 1.6, -VV + 0.6]} r={[-1.1, Math.PI / 4, 0.5]} b={0.02} />
          <Mirror p={[VV - 0.6, LH - 1.6, -VV + 0.6]} r={[-1.25, -Math.PI / 4, -0.6]} b={0.02} />
        </>
      ) : (
        <>
          <Mirror p={[-VV + 0.6, LH - 1.6, -VV + 0.6]} r={[-0.5, Math.PI / 4, 0]} b={b} />
          <Mirror p={[VV - 0.6, LH - 1.6, -VV + 0.6]} r={[-0.5, -Math.PI / 4, 0]} b={b} />
        </>
      )}
      {/* coluna de luz do sol no vão */}
      <mesh position={[0, LH / 2, 0]}><boxGeometry args={[3.4, LH, 3.4]} /><meshBasicMaterial color="#fff1c4" transparent opacity={0.02 + 0.2 * b} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      {b > 0.02 && <pointLight position={[0, LH * 0.6, -2.5]} intensity={150 * b} distance={22} decay={1.5} color="#fff0d0" />}
      {/* cenografia por andar */}
      {!simple && <Dress n={n} t={t} b={b} fin={fin} />}
    </group>
  );
};
const Plant: React.FC<{ p: [number, number, number]; s?: number; dead?: boolean }> = ({ p, s = 1, dead }) => (
  <group position={p} scale={s}>
    <B s={[0.7, 0.6, 0.7]} p={[0, 0.3, 0]} c="#b4562a" />
    {[0, 1, 2, 3, 4].map((i) => <B key={i} s={[0.16, 0.9 + (i % 2) * 0.4, 0.5]} p={[Math.sin(i * 1.3) * 0.2, 1.0 + (i % 2) * 0.2, Math.cos(i * 1.3) * 0.2]} r={[0, i * 1.2, (i - 2) * 0.25]} c={dead ? "#6a5a3a" : i % 2 ? "#3f9a4a" : "#2f7a3a"} />)}
  </group>
);
const Clothes: React.FC<{ x0: number; x1: number; z: number; y: number; t: number; cueca?: boolean }> = ({ x0, x1, z, y, t, cueca }) => (
  <group>
    <mesh position={[(x0 + x1) / 2, y, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, x1 - x0, 4]} /><meshStandardMaterial color="#ddd" /></mesh>
    {["#e85d3a", "#3aa8ff", "#f2e8d0", "#7a58a8"].map((c, i) => <B key={i} s={[0.8, 1.0, 0.04]} p={[x0 + 0.8 + i * 1.3, y - 0.55, z]} r={[Math.sin(t * 2 + i) * 0.1, 0, 0]} c={c} />)}
    {cueca && (
      <group position={[x1 - 1.0, y - 0.4, z]} rotation={[Math.sin(t * 3) * 0.15, 0, 0]}>
        <B s={[0.9, 0.5, 0.06]} p={[0, 0, 0]} c="#ff4f8a" />
        <B s={[0.38, 0.35, 0.06]} p={[-0.24, -0.38, 0]} c="#ff4f8a" />
        <B s={[0.38, 0.35, 0.06]} p={[0.24, -0.38, 0]} c="#ff4f8a" />
        <B s={[0.92, 0.1, 0.07]} p={[0, 0.22, 0]} c="#fafafa" />
        {[[-0.2, 0.02], [0.18, -0.05], [0, -0.2]].map(([x, y2], i) => <B key={i} s={[0.12, 0.12, 0.07]} p={[x, y2, 0.01]} c="#fff2a0" />)}
      </group>
    )}
  </group>
);
const Dress: React.FC<{ n: number; t: number; b: number; fin: boolean }> = ({ n, t, b, fin }) => {
  if (n === 1)
    return (
      <group>
        <group position={[-3.2, 0, -8.5]}>
          <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 3.2, 6]} /><meshStandardMaterial color="#eee" /></mesh>
          <mesh position={[0, 3.2, 0]} castShadow><coneGeometry args={[2.0, 0.8, 8, 1, true]} /><meshStandardMaterial color="#e8423a" side={THREE.DoubleSide} /></mesh>
        </group>
        <B s={[1.2, 0.2, 2.4]} p={[-1.4, 0.55, -8.6]} r={[0.25, 0, 0]} c="#3aa8ff" />
        <B s={[0.9, 0.9, 0.9]} p={[3.4, 0.45, -9.5]} c="#f4f0e6" />
        <Label p={[3.4, 1.0, -9.04]} txt="FPS 90" bg="#ffd21f" fg="#222" s={[0.8, 0.4]} size={110} />
        <Plant p={[6.5, 0, -11]} s={1.3} /><Plant p={[-7, 0, -11]} s={1.2} /><Plant p={[8.5, 0, -11.5]} s={1.0} />
      </group>
    );
  if (n === 5 || n === 10) return <group><Plant p={[-6, 0, -11]} s={1.2} /><Plant p={[6, 0, -11]} s={1.1} /><Plant p={[2.8, 0, -11.6]} s={0.9} /></group>;
  if (n === 30) return <Clothes x0={-4} x1={4} z={-10} y={3.4} t={t} />;
  if (n === 32) return <Clothes x0={-4} x1={4} z={-8.5} y={3.4} t={t} cueca />;
  if (n === 27)
    return (
      <group>
        {/* casa da vovó Zezé: cadeira no parapeito, mesinha com bule, parede de risquinhos */}
        <B s={[1.0, 0.12, 1.0]} p={[-2.6, 0.9, -6.4]} c="#7a4a2a" />
        <B s={[1.0, 1.1, 0.12]} p={[-2.6, 1.5, -6.9]} c="#7a4a2a" />
        {[[-3.0, -6.0], [-2.2, -6.0], [-3.0, -6.8], [-2.2, -6.8]].map(([x, z], i) => <B key={i} s={[0.1, 0.9, 0.1]} p={[x, 0.45, z]} c="#5a3a1a" />)}
        <B s={[1.4, 0.1, 1.0]} p={[3.2, 1.1, -8.5]} c="#8a5a3a" />
        <B s={[0.12, 1.1, 0.12]} p={[3.2, 0.55, -8.5]} c="#5a3a1a" />
        <mesh position={[3.0, 1.38, -8.5]} castShadow><sphereGeometry args={[0.25, 12, 10]} /><meshStandardMaterial color="#e8e0f0" roughness={0.3} /></mesh>
        <B s={[0.24, 0.24, 0.24]} p={[3.6, 1.28, -8.4]} c="#d85a8a" />
        <mesh position={[-6.5, 2.6, -OO + 0.27]}><planeGeometry args={[5.5, 2.6]} /><meshStandardMaterial map={tallyTex()} roughness={0.9} /></mesh>
        {!fin && <Plant p={[6, 0, -11]} s={1.0} dead />}
        {fin && <><Plant p={[6, 0, -11]} s={1.2} /><Plant p={[8, 0, -11]} s={1.0} /></>}
        {/* fotos */}
        {[[-2.2, 3.3], [-1.2, 3.0], [-1.7, 2.2]].map(([x, y], i) => <B key={i} s={[0.7, 0.55, 0.06]} p={[x + 9, y, -OO + 0.3]} c={["#d8c8a8", "#a8c8d8", "#d8a8b8"][i]} />)}
      </group>
    );
  if (n >= 44)
    return (
      <group>
        <Lantern p={[-7, 0.2, -11]} on={fin ? 0 : 0.6} light={false} />
        <Lantern p={[7.5, 0.2, -11]} on={fin ? 0 : 0.6} light={false} />
        <B s={[1.2, 0.8, 0.8]} p={[-11, 0.4, -12.5]} c="#5a4a3a" />
        <B s={[1.0, 0.6, 0.8]} p={[11, 0.3, -12.5]} c="#4a3a2a" />
      </group>
    );
  return null;
};
const tallyTex = () =>
  canvasTex("tally", 640, 300, (g) => {
    g.fillStyle = "#cbbfa8"; g.fillRect(0, 0, 640, 300);
    g.strokeStyle = "#2a2a2a"; g.lineWidth = 5;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 15; c++) {
        const x = 20 + c * 40, y = 20 + r * 55;
        for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 7, y); g.lineTo(x + i * 7, y + 40); g.stroke(); }
        g.beginPath(); g.moveTo(x - 4, y + 34); g.lineTo(x + 27, y + 6); g.stroke();
      }
    g.fillStyle = "#b8282a"; g.font = "900 64px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("3.650 DIAS", 320, 285);
  });
// superfície lá em cima (buraco do poço) + céu
const Surface: React.FC<{ t: number }> = ({ t }) => (
  <group position={[0, Y(1) + LH, 0]}>
    <B s={[80, 0.8, 80 / 2 - VV]} p={[0, -0.4, -(VV + 40) / 2]} c="#5a9a4a" />
    <B s={[80, 0.8, 80 / 2 - VV]} p={[0, -0.4, (VV + 40) / 2]} c="#5a9a4a" />
    <B s={[40 - VV, 0.8, 2 * VV]} p={[-(VV + 40) / 2, -0.4, 0]} c="#5a9a4a" />
    <B s={[40 - VV, 0.8, 2 * VV]} p={[(VV + 40) / 2, -0.4, 0]} c="#5a9a4a" />
    <B s={[2 * VV + 0.6, 0.9, 0.3]} p={[0, 0.0, -VV - 0.15]} c="#8a8a8a" />
    <B s={[2 * VV + 0.6, 0.9, 0.3]} p={[0, 0.0, VV + 0.15]} c="#8a8a8a" />
    <B s={[0.3, 0.9, 2 * VV]} p={[-VV - 0.15, 0.0, 0]} c="#8a8a8a" />
    <B s={[0.3, 0.9, 2 * VV]} p={[VV + 0.15, 0.0, 0]} c="#8a8a8a" />
    {[[-12, -10], [11, -14], [-16, 8], [14, 9], [0, -22]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <B s={[0.5, 2.4, 0.5]} p={[0, 1.2, 0]} c="#6a4a2a" />
        <mesh position={[0, 3.2, 0]} castShadow><sphereGeometry args={[1.6, 10, 8]} /><meshStandardMaterial color="#3f8a3a" roughness={0.9} /></mesh>
      </group>
    ))}
    <Label p={[0, 1.6, -VV - 2]} txt="POÇO" bg="#2a2a30" fg="#ffe9a8" s={[3.2, 1.0]} size={120} />
    <directionalLight position={[10, 40, 10]} intensity={2.2} color="#fff2d8" />
  </group>
);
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
// luz de cinema: hemisfério + key (spot com sombra) + recorte azul
const Key: React.FC<{ at: [number, number, number]; b: number; warm?: string; from?: [number, number, number]; k?: number }> = ({ at, b, warm, from = [4, 6, 8], k = 1 }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) { ref.current.target = tgt; } });
  return (
    <>
      <primitive object={tgt} position={at} />
      <hemisphereLight args={[mix("#4a5678", "#fff4e0", b), "#140e0a", Math.max(0.5, (0.55 + 1.2 * b) * k)]} />
      <spotLight ref={ref} position={[at[0] + from[0], at[1] + from[1], at[2] + from[2]]} angle={0.6} penumbra={0.9} intensity={Math.max(45, (70 + 90 * b) * k)} distance={34} decay={1.4} color={warm ?? mix("#ffb070", "#fff4e0", b)} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0008} />
      <directionalLight position={[at[0] - 2, at[1] + 6, at[2] - 14]} intensity={0.9} color="#5a78ff" />
    </>
  );
};
// ponto de luz que pisca o código (sinal)
const Blink: React.FC<{ p: [number, number, number]; lt: number; kind?: string; s?: number; c?: string }> = ({ p, lt, kind = "oi", s = 1, c = "#fff6c8" }) => {
  const on = blinkOn(lt, kind) ? 1 : 0.08;
  return (
    <group position={p}>
      <mesh><sphereGeometry args={[0.12 * s, 12, 10]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
      <Glow p={[0, 0, 0]} s={3.2 * s * on} c={c} o={on} />
      {on > 0.5 && <pointLight intensity={25 * s} distance={10} color={c} />}
    </group>
  );
};
// apartamento do Téo no 47 (quarto da Lili)
const sunDrawing = () =>
  canvasTex("sund", 256, 320, (g) => {
    g.fillStyle = "#f8f4e8"; g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#ffcc22"; g.beginPath(); g.arc(128, 130, 55, 0, 7); g.fill();
    g.strokeStyle = "#ffaa00"; g.lineWidth = 9;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 70, 130 + Math.sin(a) * 70); g.lineTo(128 + Math.cos(a) * 100, 130 + Math.sin(a) * 100); g.stroke(); }
    g.fillStyle = "#3a6ad8"; g.font = "900 40px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("LILI", 128, 290);
  });
const Casa: React.FC<{ bulb: number; lantern: number; timer: string; fin?: boolean; sunbeam?: number }> = ({ bulb, lantern, timer, fin, sunbeam = 0 }) => {
  const cw = concrete("#5a5470"), cf = concrete("#6a4a32");
  return (
    <group>
      <B s={[12, 0.4, 10]} p={[0, -0.2, -2]} c="#6a4a32" map={cf} />
      <B s={[12, 7, 0.4]} p={[0, 3.5, -6]} c="#5a5470" map={cw} />
      <B s={[0.4, 7, 10]} p={[-6, 3.5, -2]} c="#5a5470" map={cw} />
      <B s={[0.4, 7, 10]} p={[6, 3.5, -2]} c="#5a5470" map={cw} />
      <B s={[12, 0.4, 10]} p={[0, 7, -2]} c="#3a3440" />
      {/* janela para o vão */}
      <B s={[3.0, 2.2, 0.1]} p={[2.6, 3.6, -5.78]} c={fin ? "#ffe9a8" : "#0a1020"} e={fin ? "#ffe9a8" : "#0a1020"} ei={fin ? 1.2 : 0.2} />
      <B s={[3.3, 0.2, 0.3]} p={[2.6, 4.75, -5.7]} c="#3a2a1a" /><B s={[3.3, 0.2, 0.3]} p={[2.6, 2.45, -5.7]} c="#3a2a1a" />
      <B s={[0.15, 2.3, 0.3]} p={[2.6, 3.6, -5.7]} c="#3a2a1a" />
      {/* cama */}
      <B s={[2.6, 0.7, 4.0]} p={[-3.6, 0.35, -3.6]} c="#6a4a2a" />
      <B s={[2.4, 0.35, 3.8]} p={[-3.6, 0.85, -3.6]} c="#f4f0e6" />
      <B s={[2.45, 0.3, 2.4]} p={[-3.6, 1.12, -2.9]} c="#e86a9a" />
      <B s={[1.2, 0.35, 0.8]} p={[-3.6, 1.15, -5.1]} c="#fafafa" />
      {/* criado-mudo + lanterna */}
      <B s={[1.0, 1.0, 1.0]} p={[-1.6, 0.5, -5.2]} c="#7a5a3a" />
      <Lantern p={[-1.6, 1.2, -5.2]} on={lantern} />
      {/* desenhos de sol da Lili (pista) */}
      <mesh position={[-3.4, 3.6, -5.78]}><planeGeometry args={[1.1, 1.4]} /><meshStandardMaterial map={sunDrawing()} /></mesh>
      <mesh position={[-1.9, 3.3, -5.78]} rotation={[0, 0, 0.1]}><planeGeometry args={[0.9, 1.15]} /><meshStandardMaterial map={sunDrawing()} /></mesh>
      {/* lâmpada com o timer de 1 minuto */}
      <group position={[0, 5.6, -2.6]}>
        <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.02, 0.02, 1.4, 6]} /><meshStandardMaterial color="#222" /></mesh>
        <mesh><sphereGeometry args={[0.24, 16, 12]} /><meshStandardMaterial color="#fff1c8" emissive="#ffd890" emissiveIntensity={bulb * 3} /></mesh>
        {bulb > 0 && <Glow p={[0, 0, 0]} s={2.2} c="#ffd890" />}
        {bulb > 0 && <pointLight intensity={38 * bulb} distance={14} decay={1.4} color="#ffd9a0" castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} />}
      </group>
      <B s={[1.5, 0.8, 0.15]} p={[3.6, 5.2, -5.75]} c="#111" />
      <Label p={[3.6, 5.2, -5.66]} txt={timer} bg="#111" fg={timer === "00:00" ? "#ff3a2a" : "#ff6a4a"} s={[1.4, 0.7]} size={130} glow />
      {sunbeam > 0 && <mesh position={[2.6, 2.0, -3.6]} rotation={[0.7, 0, 0]}><boxGeometry args={[2.6, 0.02, 5]} /><meshBasicMaterial color="#fff1c4" transparent opacity={0.25 * sunbeam} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>}
      {sunbeam > 0 && <pointLight position={[2.6, 3.6, -4.5]} intensity={60 * sunbeam} distance={12} color="#fff2d0" />}
    </group>
  );
};

// ================= planos =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number] };
type SM = { kind: "map"; t: number };
type S2 = { kind: "end"; t: number };
type Shot = S3 | SM | S2;
const V3 = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
const at = (n: number, x: number, z = -7.2) => V3(x, Y(n), z);

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R | SM][] = [];
  const add = (a: number, f: (lt: number) => R | SM) => list.push([a, f]);
  const sinalLt = (line: number) => t - L[line];
  const well = (n: number, o: Partial<LevelP> = {}, span = 1) => (
    <>{Array.from({ length: 2 * span + 1 }, (_, i) => n - span + i).filter((k) => k >= 1 && k <= 50).map((k) => <Level key={k} n={k} t={t} {...o} crooked={o.crooked ?? true} bulb={k === n ? o.bulb ?? 0 : 0} />)}</>
  );
  const DARK = "#06070b";
  // ---------- 0: gancho — o poço visto de cima (escala de mundo)
  add(0, (lt) => ({ sky: "#9cc8f0", fog: [40, 160], flash: blinkOn(lt) ? 0.06 : 0, cam: glide(lt, 2.6, [3, Y(1) + LH + 30, 16], [1, Y(1) + LH + 18, 7], [0, Y(6), 0], [0, Y(9), 0], 52), node: <><Surface t={t} />{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => <Level key={k} n={k} t={t} simple />)}<hemisphereLight args={["#cfe6ff", "#2a2018", 1.1]} /><Blink p={[0, Y(9), 0]} lt={lt} s={2.2} /></> }));
  add(W(0, 3), (lt) => ({ fog: [10, 70], cam: glide(lt, 1.4, [2, Y(4) + 2.5, 3], [1.5, Y(4) + 2.2, 2.5], [0, Y(1) + LH + 4, -1], [0, Y(1) + LH + 6, -1.2], 60), node: <>{[1, 2, 3, 4, 5].map((k) => <Level key={k} n={k} t={t} simple />)}<Surface t={t} /><mesh position={[0, Y(1) + LH + 30, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshBasicMaterial color="#e8f4ff" toneMapped={false} side={THREE.DoubleSide} /></mesh><Glow p={[0, Y(1) + LH + 20, -2]} s={18} c="#fff6d0" /><Key at={[0, Y(4), -6]} b={0.6} /></> }));
  // ---------- 1: a minha irmã só ganha um minuto
  const LP = V3(-1.2, 0, -2.4);
  add(L[1], (lt) => ({ sky: DARK, fog: [20, 40], cam: cu(lt, 1.4, LP, 0.15, 1.9, 3.3 * 0.72, 38), node: <><Casa bulb={1} lantern={0} timer="01:00" /><C look={LILI} pos={LP} scale={0.72} expr="worried" idle={t} /><Key at={[LP[0], 2, LP[2]]} b={0.15} /></> }));
  add(W(1, 5), (lt) => ({ sky: DARK, fog: [20, 40], cam: glide(lt, 1.2, [2.6, 4.9, 0.2], [3.0, 5.1, -1.2], [3.6, 5.2, -5.7], [3.6, 5.2, -5.7], 40), node: <><Casa bulb={1} lantern={0} timer={lt < 0.6 ? "01:00" : "00:59"} /><Key at={[3, 5, -5]} b={0.1} k={0.6} /></> }));
  // ---------- 2: a cidade é um poço
  add(L[2], (lt) => ({ sky: DARK, fog: [12, 70], cam: glide(lt, 1.5, [0, Y(6) + 3, 3], [0, Y(6) + 3.2, 2.2], [0, Y(9), -9], [0, Y(10), -9], 64), node: <>{[4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => <Level key={k} n={k} t={t} simple />)}<Key at={[0, Y(8), -8]} b={0.4} /></> }));
  add(W(2, 5), (lt) => ({ kind: "map", t: lt } as SM));
  // ---------- 3: o sol entra pelo buraco e desce de espelho em espelho
  add(L[3], (lt) => ({ sky: "#9cc8f0", fog: [40, 160], cam: glide(lt, 1.6, [6, Y(1) + LH + 6, 9], [5, Y(1) + LH + 4, 7], [0, Y(1) + LH - 2, 0], [0, Y(2), 0], 50), node: <><Surface t={t} />{[1, 2, 3].map((k) => <Level key={k} n={k} t={t} simple />)}<hemisphereLight args={["#cfe6ff", "#2a2018", 1.1]} /><Glow p={[0, Y(1) + LH + 12, 0]} s={20} c="#fff6d0" /></> }));
  add(W(3, 9), (lt) => ({ sky: DARK, fog: [10, 50], flash: lt < 0.1 ? 0.15 : 0, cam: glide(lt, 1.2, [1.6, Y(3) + 3.6, 0.5], [0.6, Y(3) + 3.8, 0.2], [-VV + 0.6, Y(3) + LH - 1.6, -VV + 0.6], [-VV + 0.6, Y(3) + LH - 2, -VV + 0.6], 42), node: <>{well(3, {}, 1)}<Key at={[-4, Y(3) + 4, -4]} b={0.6} /></> }));
  // ---------- 4: andar 1 — sempre de dia; Osmar de protetor no nariz
  const OS = at(1, -1.2, -8.0);
  add(L[4], (lt) => ({ sky: "#1a1a20", fog: [16, 60], cam: glide(lt, 1.6, [-3, Y(1) + 3.6, 2.5], [1, Y(1) + 3.6, 2], [-1, Y(1) + 2.2, -9], [1, Y(1) + 2.2, -9], 50), node: <>{well(1, { bulb: 0 })}<C look={OSMAR} pos={OS} expr="happy" idle={t} /><Nose pos={OS} /><C look={VIZ3} pos={at(1, 4.5, -9)} rotY={-0.4} expr="smile" idle={t + 1} /><C look={VIZ1} pos={at(1, -5.5, -9.5)} rotY={0.4} expr="happy" walk={t * 4} /><Key at={OS} b={1} /></> }));
  add(W(4, 7), (lt) => ({ sky: "#1a1a20", fog: [16, 60], cam: cu(lt, 1.2, OS, 0.25, 2.8, 3.3, 38), node: <>{well(1)}<C look={OSMAR} pos={OS} expr="smile" idle={t} armR={-1.2} /><Nose pos={OS} /><Key at={OS} b={1} /></> }));
  add(W(4, 12), (lt) => ({ sky: "#1a1a20", fog: [16, 60], cam: cu(lt, 1.0, OS, 0.1, 1.5, 3.3, 34), node: <>{well(1)}<C look={OSMAR} pos={OS} expr="smug" idle={t} /><Nose pos={OS} /><Key at={OS} b={1} /></> }));
  // ---------- 5: andar 5 — cachorro de óculos escuros
  const DG = at(5, 0.8, -7.6);
  add(L[5], (lt) => ({ sky: "#1a1a20", fog: [16, 60], cam: glide(lt, 0.8, [3, Y(5) + 3.4, 2], [2, Y(5) + 3.2, 1.5], [0, Y(5) + 2, -9], [0, Y(5) + 2, -9], 50), node: <>{well(5)}<C look={VIZ4} pos={at(5, -2.5, -8.2)} rotY={0.3} expr="smile" idle={t} /><Dog p={DG} rotY={-0.4} t={t} /><Key at={DG} b={bOf(5)} /></> }));
  add(W(5, 3), (lt) => ({ sky: "#1a1a20", fog: [16, 60], cam: glide(lt, 1.4, [DG[0] + 0.4, DG[1] + 1.7, DG[2] + 3.6], [DG[0] + 0.2, DG[1] + 1.6, DG[2] + 3.0], [DG[0] - 0.3, DG[1] + 1.45, DG[2]], [DG[0] - 0.3, DG[1] + 1.45, DG[2]], 40), node: <>{well(5)}<Dog p={DG} rotY={-0.3} t={t} /><Key at={DG} b={bOf(5)} /></> }));
  // ---------- 6: andar 30 — a luz chega cansada
  const V30 = at(30, 1.5, -8.6);
  add(L[6], (lt) => ({ sky: DARK, fog: [12, 40], cam: glide(lt, 1.8, [-2, Y(30) + 3.4, 2], [0, Y(30) + 3.2, 1.2], [0, Y(30) + 2.2, -9], [1, Y(30) + 2.2, -9], 48), node: <>{well(30)}<C look={VIZ3} pos={V30} rotY={-0.3} expr="worried" idle={t} /><Key at={V30} b={0.1} /></> }));
  add(W(6, 3), (lt) => ({ sky: DARK, fog: [12, 40], cam: cu(lt, 1.0, V30, -0.2, 1.6, 3.3, 34), node: <>{well(30)}<C look={VIZ3} pos={V30} rotY={-0.3} expr="worried" idle={t} /><Key at={V30} b={0.08} /></> }));
  // ---------- 7-8: andar 47 — um minuto de lâmpada; o resto é lanterna
  const T47 = at(47, -0.8, -7.0);
  add(L[7], (lt) => ({ sky: DARK, fog: [10, 36], cam: glide(lt, 1.4, [2.5, Y(47) + 3.2, 2], [1.5, Y(47) + 3.0, 1.2], [-1, Y(47) + 2.2, -8], [-1, Y(47) + 2.2, -8], 48), node: <>{well(47)}<C look={TEO_R6} pos={T47} expr="smile" idle={t} armR={-1.1} /><Lantern p={hand(T47)} /><Key at={T47} b={0.05} /></> }));
  add(W(7, 8), (lt) => ({ sky: DARK, fog: [10, 36], cam: glide(lt, 1.5, [-6, Y(47) + 2.6, -6], [-2, Y(47) + 2.6, -6], [-9, Y(47) + 2.4, -OO], [-4.2, Y(47) + 2.4, -OO], 44), node: <>{well(47)}<Key at={[-6, Y(47) + 2, -12]} b={0.05} /></> }));
  add(W(7, 12), (lt) => ({ sky: DARK, fog: [10, 36], cam: glide(lt, 1.0, [0.4, Y(47) + 4.6, -7.4], [0.2, Y(47) + 4.7, -7.9], [0, Y(47) + LH - 1.6, -10], [0, Y(47) + LH - 1.6, -10], 38), node: <>{well(47, { bulb: lt < 0.6 ? 1 : 0.15 })}<Label p={[1.2, Y(47) + LH - 1.8, -10]} txt="1 MIN" bg="#111" fg="#ffd21f" s={[1.4, 0.55]} size={120} glow /><Key at={[0, Y(47) + 4, -10]} b={0.05} k={0.5} /></> }));
  add(L[8], (lt) => ({ sky: DARK, fog: [10, 36], cam: glide(lt, 1.0, [1, Y(47) + 2.8, 1.5], [0, Y(47) + 2.8, 0.8], [0, Y(47) + 2, -9], [0, Y(47) + 2, -9], 52), node: <>{well(47)}<C look={VIZ2} pos={at(47, -3, -8.4)} rotY={0.3} expr="neutral" idle={t} lamp /><C look={VIZ1} pos={at(47, 0.5, -9)} expr="smile" idle={t + 2} armR={-1.1} /><Lantern p={hand(at(47, 0.5, -9))} /><C look={VIZ4} pos={at(47, 3.6, -8)} rotY={-0.4} expr="smile" idle={t + 1} armR={-1.1} /><Lantern p={hand(at(47, 3.6, -8), -0.4)} c="#ffd890" /><Key at={at(47, 0, -8)} b={0.04} k={0.8} /></> }));
  // ---------- 9-11: Lili conta os segundos... apagou
  const TC = V3(1.4, 0, -2.0);
  add(L[9], (lt) => ({ sky: DARK, fog: [20, 40], cam: glide(lt, 1.4, [0.5, 3.0, 6.5], [0, 3.0, 5.6], [-0.5, 2.0, -2.6], [-0.5, 2.0, -2.6], 46), node: <><Casa bulb={1} lantern={0} timer="00:12" /><C look={LILI} pos={LP} scale={0.72} rotY={0.3} expr="smile" idle={t} /><C look={TEO_R6} pos={TC} rotY={-0.5} expr="smile" idle={t + 1} /><Key at={[0, 2, -2.4]} b={0.15} /></> }));
  add(W(9, 4), (lt) => ({ sky: DARK, fog: [20, 40], cam: cu(lt, 1.2, LP, 0.2, 1.4, 3.3 * 0.72, 36), node: <><Casa bulb={1} lantern={0} timer="00:20" /><C look={LILI} pos={LP} scale={0.72} expr="worried" idle={t} /><Key at={[LP[0], 2, LP[2]]} b={0.15} /></> }));
  add(W(9, 8), (lt) => ({ sky: DARK, fog: [20, 40], cam: glide(lt, 1.0, [3.4, 4.9, -2.6], [3.5, 5.1, -3.4], [3.6, 5.2, -5.7], [3.6, 5.2, -5.7], 40), node: <><Casa bulb={1} lantern={0} timer="00:57" /><Key at={[3, 5, -5]} b={0.1} k={0.6} /></> }));
  add(L[10], (lt) => ({ sky: DARK, fog: [20, 40], cam: cu(lt, 1.6, LP, -0.1, 1.3, 3.3 * 0.72, 34), node: <><Casa bulb={1} lantern={0} timer={t < W(10, 3) ? "00:58" : "00:59"} /><C look={LILI} pos={LP} scale={0.72} expr="worried" mouth={say(10)} idle={t} /><Key at={[LP[0], 2, LP[2]]} b={0.15} /></> }));
  add(L[11], (lt) => ({ sky: "#000", fog: [20, 40], flash: lt < 0.05 ? 0.1 : 0, cam: cu(lt, 0.7, LP, 0.0, 1.25, 3.3 * 0.72, 34, shake(t, L[11], 0.03)), node: <><Casa bulb={0} lantern={0} timer="00:00" /><C look={LILI} pos={LP} scale={0.72} expr="shocked" idle={t} /><Key at={[LP[0], 2, LP[2]]} b={0} k={0.35} warm="#3a50a0" /></> }));
  // ---------- 12-14: toda noite... a luzinha que pisca subindo pelo poço
  add(L[12], (lt) => ({ sky: DARK, fog: [10, 36], cam: glide(lt, 1.4, [-3, Y(47) + 3, 1], [-2, Y(47) + 3, 0], [-1, Y(47) + 2.6, -8], [-1, Y(47) + 2.8, -8], 46), node: <>{well(47, { night: true })}<C look={TEO_R6} pos={T47} rotY={0.4} expr="worried" idle={t} /><Key at={T47} b={0} k={0.6} warm="#6a7ad0" /></> }));
  add(W(12, 3), (lt) => ({ sky: DARK, fog: [10, 60], cam: glide(lt, 1.4, [0.5, Y(47) + 2.5, 2.5], [0.3, Y(47) + 2.5, 2], [0, Y(38), -1], [0, Y(36), -1], 62), node: <>{[44, 45, 46, 47].map((k) => <Level key={k} n={k} t={t} night simple />)}<Blink p={[0, Y(41), 0]} lt={(lt * 1.6) % 1.1} s={2} /><Key at={[0, Y(45), -8]} b={0.15} k={1.2} warm="#8a9ae0" /></> }));
  add(L[13], (lt) => ({ sky: DARK, fog: [10, 60], cam: glide(lt, 0.9, [1.5, Y(46) + 2.5, 3], [1.2, Y(46) + 2.8, 2.6], [0, Y(46) + 3 + lt * 1.5, 0], [0, Y(46) + 4 + lt * 1.5, 0], 50), node: <>{[45, 46, 47].map((k) => <Level key={k} n={k} t={t} night simple />)}<Blink p={[0, Y(46) + 3 + lt * 1.5, 0]} lt={sinalLt(13)} s={1.4} /><Key at={[0, Y(46), -8]} b={0} k={0.4} warm="#6a7ad0" /></> }));
  add(L[14], (lt) => ({ sky: DARK, fog: [10, 70], cam: glide(lt, 2.2, [0.4, Y(47) + 2.5, 1.5], [0.3, Y(47) + 2.7, 1.2], [0, Y(43), -0.6], [0, Y(40), -0.6], 64), node: <>{[42, 43, 44, 45, 46, 47].map((k) => <Level key={k} n={k} t={t} night simple />)}<Blink p={[0, Y(46) + lt * 6, 0]} lt={(lt * 2.2) % 1.1} s={1.6} /><Key at={[0, Y(45), -8]} b={0} k={0.5} warm="#6a7ad0" /></> }));
  add(W(14, 6), (lt) => ({ sky: DARK, fog: [10, 36], cam: cu(lt, 1.2, T47, 0.3, 1.5, 3.3, 34), node: <>{well(47, { night: true })}<C look={TEO_R6} pos={T47} rotY={0.3} expr="shocked" idle={t} /><Blink p={[T47[0] + 2.5, T47[1] + 4.6, T47[2] + 4.5]} lt={(lt * 1.5) % 1.1} s={0.9} /><Key at={T47} b={0} k={0.55} warm="#8a9ae0" /></> }));
  add(W(14, 8), (lt) => ({ sky: DARK, fog: [20, 40], cam: glide(lt, 1.2, [0.2, 3.2, 0.5], [0.0, 3.0, -0.2], [0, 1.0, -3.4], [0, 1.0, -3.4], 40), node: <><Casa bulb={0} lantern={1} timer="00:00" /><B s={[3, 0.1, 2]} p={[0, 0.95, -3.4]} c="#7a5a3a" /><B s={[0.3, 0.95, 0.3]} p={[0, 0.47, -3.4]} c="#5a3a1a" /><mesh position={[0, 1.01, -3.4]} rotation={[-Math.PI / 2, 0, 0.05]}><planeGeometry args={[1.8, 1.2]} /><meshStandardMaterial map={codeTex()} /></mesh><Lantern p={[1.1, 1.2, -3.6]} /><Key at={[0, 1, -3.4]} b={0.05} k={0.6} /></> }));
  // ---------- 15-16: dizem que é fantasma do 27 / Bia
  add(L[15], (lt) => ({ sky: DARK, fog: [10, 36], cam: glide(lt, 1.2, [2, Y(47) + 2.9, 1.5], [1, Y(47) + 2.9, 1], [0, Y(47) + 2.4, -8], [0, Y(47) + 2.4, -8], 48), node: <>{well(47, { night: true })}<C look={VIZ1} pos={at(47, -2.6, -8)} rotY={0.6} expr="worried" idle={t} armR={-1.1} /><Lantern p={hand(at(47, -2.6, -8), 0.6)} /><C look={VIZ4} pos={at(47, -0.4, -8.6)} rotY={-0.5} expr="shocked" idle={t + 1} /><C look={VIZ2} pos={at(47, 2.4, -8)} rotY={-0.3} expr="worried" idle={t + 2} lamp /><Key at={at(47, 0, -8)} b={0} k={0.7} /></> }));
  add(W(15, 6), (lt) => ({ sky: DARK, fog: [10, 40], cam: glide(lt, 1.4, [0, Y(27) + 2.4, 1.5], [0, Y(27) + 2.6, 0.5], [0, Y(27) + 3.6, -OO], [0, Y(27) + 4.2, -OO], 46), node: <>{well(27, { crooked: true }, 0)}<Level n={28} t={t} simple /><Key at={[0, Y(27) + 3, -12]} b={0} k={0.45} warm="#7a8ad0" /></> }));
  add(W(15, 10), (lt) => ({ sky: DARK, fog: [10, 40], cam: glide(lt, 1.2, [-4.6, Y(27) + 2.6, -10.5], [-4.2, Y(27) + 2.5, -11.0], [-4.2, Y(27) + 2.4, -OO], [-4.2, Y(27) + 2.4, -OO], 42), node: <>{well(27, { crooked: true }, 0)}<B s={[2.6, 0.25, 0.15]} p={[-4.2, Y(27) + 2.2, -OO + 0.55]} r={[0, 0, 0.4]} c="#5a4030" /><B s={[2.6, 0.25, 0.15]} p={[-4.2, Y(27) + 1.4, -OO + 0.55]} r={[0, 0, -0.35]} c="#5a4030" /><Label p={[-4.2, Y(27) + 3.0, -OO + 0.6]} txt="VAZIO" bg="#f4f0e6" fg="#b8282a" s={[1.6, 0.5]} size={120} /><Key at={[-4.2, Y(27) + 2, -13]} b={0} k={0.45} warm="#7a8ad0" /></> }));
  const BP = at(47, 1.2, -7.2);
  add(L[16], (lt) => ({ sky: DARK, fog: [10, 36], cam: glide(lt, 1.2, [-0.8, Y(47) + 3.0, -1], [-0.5, Y(47) + 3.0, -1.6], [0.4, Y(47) + 2.5, -7.2], [0.4, Y(47) + 2.5, -7.2], 46), node: <>{well(47, { night: true })}<C look={BIA} pos={BP} rotY={-0.3} expr="smug" mouth={say(16)} idle={t} armR={-1.0} /><Lantern p={[BP[0] + 0.25, BP[1] + 2.45, BP[2] + 0.9]} /><C look={TEO_R6} pos={at(47, -1.2, -7.0)} rotY={0.4} expr="worried" idle={t} /><Key at={BP} b={0} k={0.6} /></> }));
  add(W(16, 4), (lt) => ({ sky: DARK, fog: [10, 36], cam: cu(lt, 0.8, BP, -0.2, 1.4, 3.3, 34), node: <>{well(47, { night: true })}<C look={BIA} pos={BP} rotY={-0.3} expr="smug" mouth={say(16)} idle={t} armR={-1.0} /><Lantern p={[BP[0] + 0.25, BP[1] + 2.45, BP[2] + 0.9]} /><Key at={BP} b={0} k={0.4} /></> }));
  // ---------- 17: os espelhos do 27 virados
  add(L[17], (lt) => ({ sky: DARK, fog: [10, 70], cam: cu(lt, 1.4, T47, 0.5, 2.6, 3.3, 40), node: <>{well(47, { night: true })}<C look={TEO_R6} pos={T47} rotY={0.5} expr="determined" idle={t} armR={-1.1} /><Lantern p={hand(T47, 0.5)} /><Key at={T47} b={0} k={0.6} /></> }));
  add(W(17, 3), (lt) => ({ sky: DARK, fog: [10, 40], cam: glide(lt, 1.6, [0, Y(27) + 3.0, 10.5], [0, Y(27) + 3.3, 9.5], [0, Y(27) + LH - 2.4, -VV], [0, Y(27) + LH - 2.2, -VV], 62), node: <>{well(27, { crooked: true }, 0)}<Level n={26} t={t} simple /><Label p={[0, Y(27) + LH - 1.0, -VV - 0.2]} txt="VIRADOS?" bg="#b8282a" s={[2.4, 0.7]} size={100} glow /><Key at={[0, Y(27) + 4, -5]} b={0.2} k={1.2} warm="#c8d0ff" from={[0, 1, 8]} /></> }));
  // ---------- 18: pergunta para o público
  add(L[18], (lt) => ({ sky: DARK, fog: [10, 36], cam: cu(lt, 1.6, T47, 0.0, 1.5, 3.3, 34), node: <>{well(47, { night: true })}<C look={TEO_R6} pos={T47} expr="smug" mouth={say(18)} idle={t} /><Blink p={[T47[0] + 3.4, T47[1] + 5.2, T47[2] + 1.5]} lt={(lt * 1.6) % 1.1} s={0.8} /><Key at={T47} b={0} k={0.65} /></> }));
  add(W(18, 7), (lt) => ({ sky: DARK, fog: [10, 80], cam: glide(lt, 1.4, [0, Y(47) + 1.5, 0.2], [0, Y(47) + 1.8, 0.1], [0.1, Y(30), -0.6], [0.1, Y(28), -0.6], 66), node: <>{[40, 41, 42, 43, 44, 45, 46, 47].map((k) => <Level key={k} n={k} t={t} night simple />)}<Blink p={[0, Y(40) + lt * 3, 0]} lt={(lt * 1.6) % 1.1} s={2} /><Key at={[0, Y(44), -8]} b={0} k={0.4} warm="#6a7ad0" /></> }));
  // ---------- 19-20: a lanterna da Lili quebrou
  add(L[19], (lt) => ({ sky: DARK, fog: [20, 40], cam: glide(lt, 1.2, [-0.4, 3.0, 4.5], [-0.8, 2.8, 3.6], [-2.4, 1.5, -4.4], [-2.4, 1.5, -4.4], 44), node: <><Casa bulb={0} lantern={blinkOn((lt * 1.7) % 0.9) ? 1 : 0.2} timer="00:00" /><C look={LILI} pos={V3(-2.6, 0, -2.2)} scale={0.72} rotY={0.8} expr="worried" idle={t} /><Key at={[-2, 1.5, -3]} b={0} k={0.45} warm="#5a6ac0" /></> }));
  add(W(19, 5), (lt) => ({ sky: DARK, fog: [20, 40], flash: lt < 0.07 ? 0.2 : 0, cam: glide(lt, 0.8, [-1.2, 1.8, -3.6], [-1.3, 1.6, -4.0], [-1.6, 1.2, -5.2], [-1.6, 1.2, -5.2], 38, shake(t, W(19, 5), 0.04)), node: <><Casa bulb={0} lantern={lt < 0.12 ? 1.5 : 0} timer="00:00" /><Label p={[-0.6, 1.9, -5.0]} txt="POF!" bg="#b8282a" s={[1.0, 0.45]} size={130} glow /><Key at={[-1.6, 1.2, -5.2]} b={0} k={0.35} warm="#5a6ac0" /></> }));
  add(L[20], (lt) => ({ sky: "#000", fog: [20, 40], cam: cu(lt, 1.0, V3(-2.6, 0, -2.2), 0.1, 1.25, 3.3 * 0.72, 34), node: <><Casa bulb={0} lantern={0} timer="00:00" /><C look={LILI} pos={V3(-2.6, 0, -2.2)} scale={0.72} expr="cry" mouth={say(20)} idle={t} /><Key at={[-2.6, 2, -2.2]} b={0} k={0.4} warm="#4a5ab0" /></> }));
  // ---------- 21-22: subi pelo poço (contador de andares)
  add(L[21], (lt) => ({ sky: DARK, fog: [10, 36], cam: cu(lt, 1.2, T47, -0.2, 1.5, 3.3, 34), node: <>{well(47, { night: true })}<C look={TEO_R6} pos={T47} rotY={-0.2} expr="determined" mouth={say(21)} idle={t} armR={-1.1} /><Lantern p={hand(T47, -0.2)} /><Key at={T47} b={0} k={0.7} /></> }));
  const climb = (n: number, lt: number, up = 1.2) => {
    const p = V3(VV - 0.35 - 0.75, Y(n) + 0.4 + lt * up, 2.8);
    return (
      <>
        <C look={TEO_R6} pos={p} rotY={Math.PI / 2} expr="determined" armR={-2.6 + Math.sin(t * 6) * 0.4} armL={-2.6 - Math.sin(t * 6) * 0.4} walk={t * 6} />
        <Lantern p={[p[0] - 0.2, p[1] + 2.0, p[2] - 0.9]} light />
      </>
    );
  };
  add(W(21, 7), (lt) => ({ sky: DARK, fog: [10, 50], cam: glide(lt, 1.0, [-1.5, Y(47) + 2.5, -1], [-1.5, Y(47) + 3.5, -1], [VV - 1, Y(47) + 2.5 + lt, 2.8], [VV - 1, Y(47) + 3.2 + lt, 2.8], 48), node: <>{well(47, { night: true })}{climb(47, lt)}<Key at={[VV - 1, Y(47) + 2, 2.8]} b={0} k={0.6} from={[-6, 4, 2]} /></> }));
  const climbShot = (n: number) => (lt: number) => ({ sky: DARK, fog: [10, 50] as [number, number], cam: glide(lt, 0.8, [-3.2, Y(n) + 2.0, -1.4], [-3.4, Y(n) + 2.8, -1.6], [VV - 1, Y(n) + 2.6, 2.6], [VV - 1, Y(n) + 3.2, 2.6], 58), node: <>{well(n, { crooked: true })}{climb(n, lt)}<Key at={[VV - 1, Y(n) + 2, 2.8]} b={bOf(n)} k={0.7} from={[-6, 4, 2]} /></> });
  add(L[22], climbShot(46));
  add(W(22, 3), climbShot(40));
  add(W(22, 4), climbShot(35));
  add(W(22, 7), (lt) => ({ sky: DARK, fog: [14, 90], cam: glide(lt, 1.6, [-3, Y(33) + 2, -1], [-3, Y(33) + 6, -1], [VV - 1, Y(35), 2.8], [VV - 1, Y(31), 2.8], 60), node: <>{[30, 31, 32, 33, 34, 35, 36].map((k) => <Level key={k} n={k} t={t} simple />)}{climb(35, 0.5 + lt * 2)}<Key at={[0, Y(33), -6]} b={0.3} k={1} /></> }));
  // ---------- 23: no 32 um vizinho secava a cueca no raio de sol
  const V32 = at(32, -1.0, -7.6);
  add(L[23], (lt) => ({ sky: DARK, fog: [12, 40], cam: glide(lt, 1.4, [2, Y(32) + 3.2, 1.6], [1.2, Y(32) + 3.0, 1.0], [0, Y(32) + 2.4, -8.5], [0, Y(32) + 2.4, -8.5], 46), node: <>{well(32)}<C look={VIZ1} pos={V32} rotY={0.2} expr="happy" idle={t} armR={-2.4} armL={-2.4} /><Key at={V32} b={0.25} /></> }));
  add(W(23, 7), (lt) => ({ sky: DARK, fog: [12, 40], glow: "rgba(255,230,160,0.12)", cam: glide(lt, 1.2, [3.0, Y(32) + 3.0, -5.2], [3.0, Y(32) + 3.0, -5.8], [3.0, Y(32) + 2.9, -8.5], [3.0, Y(32) + 2.9, -8.5], 36), node: <>{well(32)}<mesh position={[3.0, Y(32) + 4.5, -8.0]} rotation={[0, 0, 0.25]}><boxGeometry args={[1.0, 5, 0.3]} /><meshBasicMaterial color="#fff1c4" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh><Key at={[3, Y(32) + 3, -8.5]} b={0.4} /></> }));
  // ---------- 24-26: cheguei no 27 — escuro — a luzinha piscou na minha cara
  const T27 = at(27, 1.6, -6.6);
  add(L[24], (lt) => ({ sky: DARK, fog: [10, 40], cam: glide(lt, 1.4, [-1, Y(27) + 2.6, 1.2], [-0.5, Y(27) + 2.6, 0.4], [VV - 1.2, Y(27) + 1.8, -1], [VV - 1.5, Y(27) + 1.8, -3], 46), node: <>{well(27, { crooked: true }, 0)}<C look={TEO_R6} pos={[VV - 1.4, Y(27), -1.8 - lt * 1.6]} rotY={Math.PI} expr="worried" walk={t * 5} /><Lantern p={[VV - 0.6, Y(27) + 2.1, -2.6 - lt * 1.6]} /><Key at={[VV - 1.4, Y(27) + 2, -2]} b={0} k={0.4} warm="#6a7ad0" /></> }));
  add(W(24, 8), (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.2, [3, Y(27) + 3.6, 2.5], [2, Y(27) + 3.4, 2], [-2, Y(27) + 1.6, -8], [-3, Y(27) + 1.6, -8], 52), node: <>{well(27, { crooked: true }, 0)}<C look={TEO_R6} pos={T27} rotY={Math.PI * 0.85} expr="worried" idle={t} armR={-1.1} /><Lantern p={hand(T27, Math.PI * 0.85)} /><Key at={[-1, Y(27) + 1, -8]} b={0} k={0.35} warm="#6a7ad0" /></> }));
  add(W(24, 9), (lt) => ({ sky: DARK, fog: [8, 30], cam: cu(lt, 1.0, T27, 0.1, 1.4, 3.3, 34), node: <>{well(27, { crooked: true }, 0)}<C look={TEO_R6} pos={T27} rotY={0.1} expr="worried" idle={t} /><Key at={T27} b={0} k={0.45} warm="#8a9ae0" /></> }));
  add(L[25], (lt) => ({ sky: DARK, fog: [8, 30], flash: blinkOn(lt) ? 0.22 : 0, cam: cu(lt, 0.9, T27, 0.05, 1.3, 3.3, 34, shake(t, L[25], 0.03)), node: <>{well(27, { crooked: true }, 0)}<C look={TEO_R6} pos={T27} rotY={0.05} expr="shocked" idle={t} /><Blink p={[T27[0] + 0.4, T27[1] + 3.3, T27[2] + 1.6]} lt={sinalLt(25)} s={0.9} /><Key at={T27} b={0} k={0.45} warm="#8a9ae0" /></> }));
  const ZP = at(27, -2.4, -8.2);
  add(L[26], (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.2, [T27[0] + 1.6, T27[1] + 3.4, T27[2] + 2.6], [T27[0] + 1.3, T27[1] + 3.3, T27[2] + 2.1], [ZP[0], ZP[1] + 2.4, ZP[2]], [ZP[0], ZP[1] + 2.4, ZP[2]], 42), node: <>{well(27, { crooked: true }, 0)}<C look={TEO_R6} pos={T27} rotY={-2.2} expr="shocked" idle={t} /><C look={ZEZE} pos={ZP} rotY={0.6} expr="neutral" idle={t} armR={-1.2} /><Shard p={hand(ZP, 0.6)} flash={blinkOn((lt * 1.4) % 1.1) ? 1 : 0} /><Key at={ZP} b={0} k={0.15} warm="#3a4a90" /></> }));
  add(W(26, 4), (lt) => ({ sky: DARK, fog: [8, 30], flash: blinkOn((lt * 1.4) % 1.1) ? 0.12 : 0, cam: cu(lt, 0.8, T27, -0.5, 1.3, 3.3, 34), node: <>{well(27, { crooked: true }, 0)}<C look={TEO_R6} pos={T27} rotY={-0.5} expr="shocked" idle={t} /><Key at={T27} b={0} k={0.55} warm="#fff4dc" from={[-5, 4, -3]} /></> }));
  // ---------- 27-28: era a vovó Zezé
  add(L[27], (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.6, [0.5, Y(27) + 3.0, -1], [0, Y(27) + 3.0, -2], [ZP[0], ZP[1] + 2.3, ZP[2]], [ZP[0], ZP[1] + 2.5, ZP[2]], 44), node: <>{well(27, { crooked: true, bulb: t > W(27, 3) ? 1 : 0 }, 0)}<C look={ZEZE} pos={ZP} rotY={0.5} expr={t > W(27, 3) ? "happy" : "neutral"} idle={t} armR={-1.2} /><Shard p={hand(ZP, 0.5)} flash={t < W(27, 3) ? 0.6 : 0.2} /><Key at={ZP} b={t > W(27, 3) ? 0.3 : 0} k={t > W(27, 3) ? 1 : 0.2} warm={t > W(27, 3) ? "#ffc890" : "#3a4a90"} /></> }));
  add(L[28], (lt) => ({ sky: DARK, fog: [8, 30], cam: cu(lt, 1.2, ZP, 0.4, 1.4, 3.3, 34), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={ZEZE} pos={ZP} rotY={0.4} expr="happy" mouth={say(28)} idle={t} armR={-2.2 + Math.sin(t * 8) * 0.3} /><Key at={ZP} b={0.3} warm="#ffc890" /></> }));
  add(W(28, 2), (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.2, [0.4, Y(27) + 3.0, 1.2], [0.2, Y(27) + 2.9, 0.4], [-0.6, Y(27) + 2.2, -7.6], [-0.6, Y(27) + 2.2, -7.6], 46), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={ZEZE} pos={ZP} rotY={0.6} expr="happy" mouth={say(28)} idle={t} armR={-2.4} armL={-2.4} /><C look={TEO_R6} pos={T27} rotY={-0.9} expr="shocked" idle={t} /><Key at={[-0.5, Y(27), -7.5]} b={0.3} warm="#ffc890" /></> }));
  // ---------- 29: sozinha há dez anos, mandava oi com um caco de espelho
  add(L[29], (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.5, [-3.6, Y(27) + 2.8, -2], [-4.4, Y(27) + 2.8, -3.2], [-6.5, Y(27) + 2.6, -OO], [-6.5, Y(27) + 2.6, -OO], 46), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={ZEZE} pos={at(27, -3.6, -11.2)} rotY={-0.4} expr="smile" idle={t} /><Key at={[-6.5, Y(27) + 2, -12]} b={0.3} warm="#ffc890" /></> }));
  const ZR = at(27, -2.6, -6.0);
  add(W(29, 4), (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.4, [ZR[0] + 2.2, ZR[1] + 2.6, ZR[2] + 3.2], [ZR[0] + 1.8, ZR[1] + 2.5, ZR[2] + 2.6], [ZR[0] + 0.8, ZR[1] + 2.0, ZR[2] + 1.0], [ZR[0] + 0.8, ZR[1] + 2.0, ZR[2] + 1.0], 38), node: <>{well(27, { crooked: true }, 0)}<C look={ZEZE} pos={ZR} rotY={0.2} expr="smile" idle={t} armR={-1.3} /><Shard p={hand(ZR, 0.2)} flash={blinkOn((lt * 1.3) % 1.1) ? 1 : 0.1} /><Key at={ZR} b={0} k={0.4} warm="#8a9ae0" /></> }));
  add(W(29, 13), (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.2, [-6.5, Y(27) + 2.6, -9.2], [-6.5, Y(27) + 2.6, -10.2], [-6.5, Y(27) + 2.6, -OO], [-6.5, Y(27) + 2.6, -OO], 44), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<Key at={[-6.5, Y(27) + 2.6, -13]} b={0.2} k={0.7} warm="#ffc890" from={[3, 3, 6]} /></> }));
  add(W(29, 15), (lt) => ({ sky: DARK, fog: [8, 30], cam: cu(lt, 1.2, ZR, 2.6, 1.4, 3.3, 34), node: <>{well(27, { crooked: true }, 0)}<C look={ZEZE} pos={ZR} rotY={Math.PI} expr="worried" idle={t} /><Key at={ZR} b={0} k={0.45} warm="#8a9ae0" from={[0, 6, -8]} /></> }));
  // ---------- 30-31: ela virou os espelhos de propósito
  const ZM = at(27, -VV + 1.6, -6.6);
  add(L[30], (lt) => ({ sky: DARK, fog: [8, 40], cam: glide(lt, 1.2, [-1, Y(27) + 3.6, 0.5], [-1.5, Y(27) + 3.8, -0.2], [-VV + 0.6, Y(27) + LH - 1.8, -VV + 0.6], [-VV + 0.6, Y(27) + LH - 1.8, -VV + 0.6], 44), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<Key at={[-4, Y(27) + 4, -4]} b={0.2} warm="#ffc890" /></> }));
  add(W(30, 4), (lt) => ({ sky: DARK, fog: [8, 40], cam: glide(lt, 1.4, [1.2, Y(27) + 3.2, 0.8], [0.8, Y(27) + 3.4, 0.2], [ZM[0], ZM[1] + 3, ZM[2]], [ZM[0], ZM[1] + 3.2, ZM[2]], 46), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={ZEZE} pos={ZM} rotY={2.6} expr="determined" idle={t} armR={-2.6} armL={-2.6} /><mesh position={[ZM[0] - 0.3, ZM[1] + 3.6, ZM[2] + 0.4]} rotation={[0.5, 0, 0.6]}><cylinderGeometry args={[0.05, 0.05, 3, 6]} /><meshStandardMaterial color="#8a5a2a" /></mesh><Key at={ZM} b={0.3} warm="#ffc890" /></> }));
  add(L[31], (lt) => ({ sky: DARK, fog: [8, 30], cam: cu(lt, 1.2, ZP, 0.2, 1.4, 3.3, 34), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={ZEZE} pos={ZP} rotY={0.2} expr={lt > 1.2 ? "smug" : "smile"} mouth={say(31)} idle={t} /><Key at={ZP} b={0.3} warm="#ffc890" /></> }));
  add(W(31, 5), (lt) => ({ sky: DARK, fog: [10, 90], cam: glide(lt, 1.8, [0.6, Y(27) + 2.0, 1.0], [0.4, Y(27) + 1.6, 0.8], [0, Y(33), -1], [0, Y(36), -1], 62), node: <>{[27, 28, 29, 30, 31, 32, 33].map((k) => <Level key={k} n={k} t={t} night simple />)}{Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, Y(27) + 4 - i * 6.5 - Math.max(0, 1 - lt / 1.5) * 0, 0]}><boxGeometry args={[0.6, 6.5, 0.6]} /><meshBasicMaterial color="#fff1c4" transparent opacity={0.6 * smooth(lt, i * 0.18, i * 0.18 + 0.3)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>)}<Key at={[0, Y(30), -8]} b={0} k={0.4} warm="#6a7ad0" /></> }));
  // ---------- 32: VIRADA — o nosso minuto de luz vinha dela (flash)
  add(L[32], (lt) => ({ sky: DARK, fog: [20, 40], flash: Math.max(0, 1 - lt * 9), glow: "rgba(255,210,120,0.15)", cam: glide(lt, 2.0, [0.5, 3.4, 5.5], [0.2, 3.4, 4.6], [0.8, 3.2, -4.5], [1.2, 3.4, -5], 46), node: <><Casa bulb={1} lantern={0} timer="00:59" sunbeam={1} /><C look={LILI} pos={V3(-0.5, 0, -2.6)} scale={0.72} rotY={0.4} expr="happy" idle={t} /><mesh position={[2.6, 3.6, -5.5]}><boxGeometry args={[0.35, 0.35, 0.05]} /><meshBasicMaterial color="#fff8e0" toneMapped={false} /></mesh><Glow p={[2.6, 3.6, -5.2]} s={3} /><Key at={[0, 2, -3]} b={0.4} warm="#ffd8a0" /></> }));
  add(W(32, 9), (lt) => ({ sky: DARK, fog: [8, 30], glow: "rgba(255,210,120,0.12)", cam: cu(lt, 1.2, T27, 0.0, 1.3, 3.3, 34), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={TEO_R6} pos={T27} rotY={0} expr="cry" idle={t} /><Key at={T27} b={0.3} warm="#ffc890" /></> }));
  // ---------- 33-37: respondi — errei (IO) — quase — OI
  add(L[33], (lt) => ({ sky: DARK, fog: [8, 30], cam: glide(lt, 1.2, [3.4, Y(27) + 3.2, 0], [3, Y(27) + 3.4, -0.8], [0, Y(27) + 2.4, -7.6], [0, Y(27) + 2.4, -7.6], 44), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={TEO_R6} pos={T27} rotY={-1.6} expr="determined" idle={t} armR={-1.1 - smooth(lt, 0.2, 0.8) * 0.9} /><Lantern p={hand(T27, -1.6)} /><C look={ZEZE} pos={ZP} rotY={0.9} expr="smile" idle={t} /><Key at={[0, Y(27), -7.5]} b={0.3} warm="#ffc890" /></> }));
  add(L[34], (lt) => ({ sky: DARK, fog: [8, 30], flash: blinkOn(lt, "io") ? 0.1 : 0, cam: cu(lt, 0.8, ZP, 0.6, 1.4, 3.3, 34), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={ZEZE} pos={ZP} rotY={0.9} expr="neutral" idle={t} /><Key at={ZP} b={0.3} warm={blinkOn(lt, "io") ? "#fff8e0" : "#ffc890"} k={blinkOn(lt, "io") ? 1.5 : 1} /></> }));
  add(L[35], (lt) => ({ sky: DARK, fog: [8, 30], cam: cu(lt, 1.2, T27, -0.3, 1.4, 3.3, 34), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={TEO_R6} pos={T27} rotY={-0.6} expr="worried" mouth={say(35)} idle={t} /><Label p={[T27[0] - 1.6, T27[1] + 4.6, T27[2] + 0.4]} txt="IO" bg="#b8282a" s={[1.2, 0.6]} size={130} glow /><Key at={T27} b={0.3} warm="#ffc890" /></> }));
  add(L[36], (lt) => ({ sky: DARK, fog: [8, 30], cam: cu(lt, 0.8, ZP, 0.5, 1.4, 3.3, 34), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={ZEZE} pos={ZP} rotY={0.7} expr="happy" mouth={say(36)} idle={t} bob={Math.abs(Math.sin(t * 9)) * 0.06} /><Key at={ZP} b={0.3} warm="#ffc890" /></> }));
  add(L[37], (lt) => ({ sky: DARK, fog: [8, 30], flash: blinkOn(lt) ? 0.1 : 0, cam: glide(lt, 1.0, [3.4, Y(27) + 3.0, -0.6], [3.0, Y(27) + 3.1, -1.2], [-0.4, Y(27) + 2.4, -7.6], [-0.4, Y(27) + 2.4, -7.6], 42), node: <>{well(27, { crooked: true, bulb: 1 }, 0)}<C look={TEO_R6} pos={T27} rotY={-1.6} expr="happy" idle={t} armR={-2.0} /><Blink p={hand(T27, -1.6)} lt={sinalLt(37)} s={0.7} /><C look={ZEZE} pos={ZP} rotY={0.9} expr="happy" idle={t} armR={-2.4} armL={-2.4} /><Key at={[0, Y(27), -7.5]} b={0.3} warm="#ffc890" /></> }));
  // ---------- 38-39: os 50 andares arrumam os espelhos — o sol chega no fundo
  add(L[38], (lt) => ({ sky: DARK, fog: [14, 90], cam: glide(lt, 1.8, [0, Y(20) + 2, 1], [0, Y(20) + 4, 0.6], [0, Y(14), -4], [0, Y(12), -4], 64), node: <>{[14, 15, 16, 17, 18, 19, 20].map((k) => <group key={k}><Level n={k} t={t} fin simple /><C look={[VIZ1, VIZ2, VIZ3, VIZ4][k % 4]} pos={[-VV + 1.5, Y(k), -VV - 1.0]} rotY={2.4} expr="happy" idle={t + k} armR={-2.6} armL={-2.6} /><C look={[VIZ3, VIZ4, VIZ1, VIZ2][k % 4]} pos={[VV - 1.5, Y(k), -VV - 1.0]} rotY={-2.4} expr="smile" idle={t + k} armR={-2.6} armL={-2.6} /></group>)}<Key at={[0, Y(16), -6]} b={0.6} /></> }));
  const OS2 = at(30, -VV + 1.6, -6.4);
  add(W(38, 4), (lt) => ({ sky: DARK, fog: [12, 40], cam: glide(lt, 1.4, [1.5, Y(30) + 3.2, 1], [1, Y(30) + 3.4, 0.4], [-2.6, Y(30) + 2.6, -6.6], [-2.6, Y(30) + 2.8, -6.6], 46), node: <>{well(30, { fin: true })}<C look={OSMAR} pos={OS2} rotY={2.4} expr="happy" idle={t} armR={-2.6} armL={-2.6} /><Nose pos={OS2} rotY={2.4} /><C look={VIZ2} pos={at(30, -0.4, -7.4)} rotY={-0.5} expr="happy" idle={t + 1} armR={-2.3} lamp /><C look={VIZ3} pos={at(30, 2.4, -7.8)} rotY={-0.6} expr="smile" idle={t + 2} /><Key at={OS2} b={0.7} /></> }));
  add(L[39], (lt) => ({ sky: DARK, fog: [14, 140], flash: Math.max(0, 0.8 - lt * 6), cam: glide(lt, 2.4, [0.3, Y(40) + 2, 0.5], [0.3, Y(40) - 6, 0.5], [0, Y(50), -0.4], [0, Y(50), -0.4], 66), node: <>{[40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50].map((k) => <Level key={k} n={k} t={t} fin simple />)}<B s={[2 * VV, 0.5, 2 * VV]} p={[0, Y(50) - 0.25, 0]} c="#cfc3ad" /><mesh position={[0, Y(50) + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.6, 32]} /><meshBasicMaterial color="#fff2b0" toneMapped={false} /></mesh><Key at={[0, Y(48), -6]} b={0.6} /></> }));
  add(W(39, 6), (lt) => ({ sky: DARK, fog: [12, 40], glow: "rgba(255,230,150,0.12)", cam: glide(lt, 1.4, [2.5, Y(50) + 3.4, 4.5], [1.8, Y(50) + 3.0, 3.6], [0, Y(50) + 0.5, 0], [0, Y(50) + 0.6, 0], 50), node: <>{well(50, { fin: true }, 1)}<B s={[2 * VV, 0.5, 2 * VV]} p={[0, Y(50) - 0.25, 0]} c="#cfc3ad" /><mesh position={[0, Y(50) + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.4, 32]} /><meshBasicMaterial color="#fff2b0" toneMapped={false} /></mesh><C look={VIZ4} pos={[-1, Y(50), -1]} rotY={0.4} expr="happy" idle={t} armR={-2.6} armL={-2.6} /><Key at={[0, Y(50), 0]} b={0.8} /></> }));
  // ---------- 40: Lili — luz de verdade!
  add(L[40], (lt) => ({ sky: DARK, fog: [20, 40], glow: "rgba(255,230,150,0.14)", cam: cu(lt, 1.2, V3(1.6, 0, -3.2), -0.2, 1.4, 3.3 * 0.72, 36), node: <><Casa bulb={0} lantern={0} timer="--:--" fin sunbeam={1} /><C look={LILI} pos={V3(1.6, 0, -3.2)} scale={0.72} rotY={-0.2} expr="happy" mouth={say(40)} idle={t} armR={-2.6} armL={-2.6} bob={Math.abs(Math.sin(t * 8)) * 0.08} /><Key at={[1.6, 2, -3.2]} b={0.9} /></> }));
  // ---------- 41: vovó Zezé ganha visita; Osmar de nariz branco
  add(L[41], (lt) => ({ sky: DARK, fog: [12, 40], cam: glide(lt, 1.6, [2, Y(27) + 3.2, 1.5], [1, Y(27) + 3.1, 0.8], [-0.8, Y(27) + 2.2, -8], [-0.8, Y(27) + 2.2, -8], 50), node: <>{well(27, { fin: true, crooked: false, bulb: 1 }, 0)}<C look={ZEZE} pos={ZP} rotY={0.4} expr="happy" idle={t} /><C look={TEO_R6} pos={at(27, 0.2, -7.6)} rotY={-0.4} expr="happy" idle={t + 1} /><C look={LILI} pos={at(27, -0.9, -6.4)} scale={0.72} rotY={-0.2} expr="happy" idle={t + 2} /><C look={BIA} pos={at(27, 2.2, -8.2)} rotY={-0.6} expr="smile" idle={t + 3} /><Key at={at(27, -0.5, -8)} b={0.8} /></> }));
  add(W(41, 7), (lt) => ({ sky: DARK, fog: [12, 40], cam: cu(lt, 1.2, at(27, 3.4, -7.4), -0.3, 1.5, 3.3, 34), node: <>{well(27, { fin: true, crooked: false, bulb: 1 }, 0)}<C look={OSMAR} pos={at(27, 3.4, -7.4)} rotY={-0.3} expr="happy" idle={t} armR={-2.2 + Math.sin(t * 8) * 0.3} /><Nose pos={at(27, 3.4, -7.4)} rotY={-0.3} /><Key at={at(27, 3.4, -7.4)} b={0.8} /></> }));
  // ---------- 42-43: toda noite o poço inteiro pisca OI
  add(L[42], (lt) => ({ sky: DARK, fog: [14, 120], cam: glide(lt, 2.0, [0.2, Y(30) + 1, 0.4], [0.2, Y(30) + 1.5, 0.4], [0, Y(20), -0.6], [0, Y(18), -0.6], 66), node: <>{[20, 22, 24, 26, 28, 30].map((k) => <group key={k}><Level n={k} t={t} night simple /><Glow p={[-VV + 0.6, Y(k) + 1.6, -VV - 0.4]} s={3} c="#ffc070" /><Glow p={[VV - 0.6, Y(k) + 1.6, -VV - 0.4]} s={3} c="#ffc070" /><pointLight position={[0, Y(k) + 2, -VV - 1]} intensity={12} distance={10} color="#ffc070" /></group>)}<Key at={[0, Y(24), -8]} b={0.15} k={1.2} warm="#8a9ae0" /></> }));
  add(L[43], (lt) => ({ sky: DARK, fog: [14, 120], flash: blinkOn(lt) ? 0.08 : 0, cam: glide(lt, 1.0, [0.2, Y(30) + 1.5, 0.4], [0.2, Y(30) + 2.5, 0.4], [0, Y(18), -0.6], [0, Y(16), -0.6], 66), node: <>{[16, 18, 20, 22, 24, 26, 28, 30].map((k) => <group key={k}><Level n={k} t={t} night simple />{[[-VV + 0.6, -VV - 0.4], [VV - 0.6, -VV - 0.4], [-VV - 0.4, 0], [VV + 0.4, 0]].map(([x, z], i) => <Blink key={i} p={[x, Y(k) + 1.6, z]} lt={sinalLt(43)} s={1.4} />)}</group>)}<Key at={[0, Y(24), -8]} b={0.15} k={1.2} warm="#8a9ae0" /></> }));
  // ---------- 44: final — dividido com todo mundo
  const FIN: [R6Look, number, number][] = [[OSMAR, -3.6, 0.5], [BIA, -1.8, 0.3], [TEO_R6, 0, 0], [LILI, 1.5, -0.3], [ZEZE, 3.2, -0.5]];
  add(L[44], (lt) => ({ sky: DARK, fog: [12, 40], glow: "rgba(255,230,150,0.1)", cam: glide(lt, 2.4, [0, Y(27) + 3.0, 0.8], [0, Y(27) + 3.2, -0.6], [0, Y(27) + 2.2, -7.6], [0, Y(27) + 2.3, -7.6], 50), node: <>{well(27, { fin: true, crooked: false, bulb: 1 }, 0)}{FIN.map(([lk, x, r], i) => <group key={i}><C look={lk} pos={at(27, x, -6.6 - Math.abs(x) * 0.15)} rotY={r} scale={lk === LILI ? 0.72 : 1} expr="happy" mouth={lk === TEO_R6 ? say(44) : 0} idle={t + i} />{lk === OSMAR && <Nose pos={at(27, x, -6.6 - Math.abs(x) * 0.15)} rotY={r} />}</group>)}<Key at={at(27, 0, -7)} b={0.8} /></> }));
  add(W(44, 8), (lt) => ({ sky: "#9cc8f0", fog: [30, 220], cam: glide(lt, 2.4, [0.3, Y(9) + 2, 0.3], [0.3, Y(1) + LH - 1, 0.3], [0, Y(1) + LH + 40, -1.2], [0, Y(1) + LH + 40, -0.6], 70), node: <>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => <group key={k}><Level n={k} t={t} fin simple /><C look={[VIZ1, VIZ2, VIZ3, VIZ4][k % 4]} pos={[-VV + 1.5, Y(k), -VV - 1.0]} rotY={2.4} expr="happy" idle={t + k} armR={-2.6} armL={-2.6} /></group>)}<Surface t={t} /><Glow p={[0, Y(1) + LH + 40, -1]} s={30} c="#fff6d0" /><Key at={[0, Y(14), -6]} b={0.7} /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  if ((r as SM).kind === "map") return r as SM;
  return { ...(r as R), kind: "3d" } as S3;
}
const codeTex = () =>
  canvasTex("code", 360, 240, (g) => {
    g.fillStyle = "#f4f0e2"; g.fillRect(0, 0, 360, 240);
    g.strokeStyle = "rgba(60,90,200,0.35)"; g.lineWidth = 2; for (let y = 30; y < 240; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(360, y); g.stroke(); }
    g.fillStyle = "#1a1a1a"; g.font = "900 44px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("— — — • •", 180, 100);
    g.fillStyle = "#b8282a"; g.font = "900 34px Montserrat, sans-serif"; g.fillText("TODA NOITE ?", 180, 170);
  });

// ================= mapa do poço (D2) =================
const MapShot: React.FC<{ t: number }> = ({ t }) => {
  const top = 380, bot = 1720, lv = (bot - top) / 50;
  const ray = smooth(t, 0.2, 3.0);
  const pts: string[] = [];
  for (let i = 0; i <= 50; i += 2) pts.push(`${540 + (i % 4 === 0 ? -110 : 110)},${top + i * lv}`);
  const show = Math.floor(ray * pts.length);
  return (
    <AbsoluteFill style={{ background: "#0b0a10", transform: `scale(${1.04 - 0.04 * smooth(t, 0, 3)})` }}>
      <svg width={1080} height={1920}>
        <rect x={0} y={0} width={1080} height={top} fill="#8cc4f0" />
        <circle cx={540} cy={150} r={70} fill="#ffd84a" />
        <rect x={0} y={top - 30} width={1080} height={30} fill="#4a8a3a" />
        {Array.from({ length: 50 }, (_, i) => {
          const b = Math.exp(-i / 8);
          const c = mix("#2a2218", "#ffe9a0", Math.pow(b, 0.5));
          return (
            <g key={i}>
              <rect x={150} y={top + i * lv + 2} width={270} height={lv - 4} fill={c} />
              <rect x={660} y={top + i * lv + 2} width={270} height={lv - 4} fill={c} />
            </g>
          );
        })}
        <rect x={430} y={top} width={220} height={bot - top} fill="#050508" />
        <polyline points={pts.slice(0, Math.max(1, show)).join(" ")} fill="none" stroke="#fff3b0" strokeWidth={10} strokeLinejoin="round" />
        <line x1={540} y1={220} x2={540} y2={top} stroke="#fff3b0" strokeWidth={14} />
        {[[0, "1 · 24h DE SOL", "#1f6f4a"], [26, "27 · ???", "#b8282a"], [46, "47 · 1 MINUTO", "#d98a1a"], [49, "50", "#444"]].map(([i, txt, bg]) => (
          <g key={String(i)} opacity={smooth(t, 0.3 + (i as number) * 0.03, 0.6 + (i as number) * 0.03)}>
            <rect x={680} y={top + (i as number) * lv - 34} width={380} height={66} rx={10} fill={bg as string} stroke="#000" strokeWidth={5} />
            <text x={870} y={top + (i as number) * lv + 13} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={38} fill="#fff">{txt as string}</text>
          </g>
        ))}
        <g opacity={smooth(t, 1.2, 1.5)}>
          <text x={110} y={top + 46 * lv + 14} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#ffd400" stroke="#000" strokeWidth={6} paintOrder="stroke">TÉO ▶</text>
        </g>
      </svg>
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

// ================= HUD (D3): andar + luz, com seta e POF! =================
type HK = { t: number; andar: string; luz: string; dir: 1 | -1 | 0 };
const HUDK: HK[] = [
  { t: W(4, 0), andar: "1", luz: "24 h", dir: 1 },
  { t: W(5, 0), andar: "5", luz: "12 h", dir: -1 },
  { t: W(6, 0), andar: "30", luz: "10 min", dir: -1 },
  { t: W(7, 2), andar: "47", luz: "1 min", dir: -1 },
  { t: L[9], andar: "", luz: "", dir: 0 },
  { t: L[21], andar: "47", luz: "0", dir: -1 },
  { t: W(22, 0), andar: "46", luz: "0", dir: 1 },
  { t: W(22, 3), andar: "40", luz: "2 min", dir: 1 },
  { t: W(22, 4), andar: "35", luz: "6 min", dir: 1 },
  { t: L[23], andar: "32", luz: "8 min", dir: 1 },
  { t: W(24, 5), andar: "27", luz: "???", dir: 1 },
  { t: L[26], andar: "", luz: "", dir: 0 },
  { t: L[39], andar: "50", luz: "SOL", dir: 1 },
  { t: L[40], andar: "", luz: "", dir: 0 },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK | null = null;
  for (const h of HUDK) if (t >= h.t) k = h;
  if (!k || !k.andar) return null;
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const col = k.dir > 0 ? "#3fd16b" : "#ff4a3a";
  const box = (lab: string, val: string, x: number) => (
    <div style={{ position: "absolute", top: 150, left: x, width: 400, padding: "14px 18px", background: "rgba(10,10,16,0.78)", border: `5px solid ${col}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${pop})`, transformOrigin: "center" }}>
      <div style={{ fontSize: 34, color: "#c8c8d4" }}>{lab}</div>
      <div style={{ fontSize: 74, lineHeight: 1 }}>
        {val} <span style={{ color: col }}>{k!.dir > 0 ? "▲" : "▼"}</span>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      {box("ANDAR", k.andar, 70)}
      {box("LUZ POR DIA", k.luz, 610)}
      {since < 0.5 && <div style={{ position: "absolute", top: 100, left: 420, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${0.8 + since})`, opacity: 1 - since * 2 }}>POF!</div>}
    </AbsoluteFill>
  );
};
// código do sinal na tela
const SinalHud: React.FC<{ t: number }> = ({ t }) => {
  const i = sinalLines.find((l) => t >= L[l] - 0.05 && t < L[l] + 1.3);
  if (i === undefined) return null;
  const kind = KIND[i];
  const lt = t - L[i];
  let x = 0;
  const marks = PAT[kind].map((p, j) => {
    const d = p ? 0.16 : 0.06;
    const on = lt >= x;
    x += d + 0.06;
    return <span key={j} style={{ opacity: on ? 1 : 0.15, margin: "0 10px" }}>{p ? "—" : "•"}</span>;
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 330 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 110, color: kind === "io" ? "#ff5a4a" : "#fff3b0", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 0 30px rgba(255,240,170,0.8)" }}>{marks}</div>
    </AbsoluteFill>
  );
};
const Pergunta: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[18] || t >= L[19] - 0.1) return null;
  const k = smooth(t, L[18], L[18] + 0.25);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 170 }}>
      <div style={{ background: "#ffd400", color: "#111", border: "6px solid #000", borderRadius: 24, padding: "18px 34px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, transform: `scale(${0.6 + 0.4 * k})`, opacity: k, textAlign: "center" }}>
        QUEM MANDA A LUZ?<div style={{ fontSize: 40 }}>COMENTA ANTES DO FINAL</div>
      </div>
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /sol|andar|irmã|minuto|poço|cinquenta|buraco|espelho|primeiro|osmar|nariz|quinto|cachorro|óculos|trinta|cansada|quarenta|lâmpada|lanterna|lili|segundo|luzinha|pisca|longas|curtas|vinte|sete|mano|virados|luz|subi|claro|cueca|zezé|menino|caco|resposta|propósito|baixo|dela|respondi|trás|quase|juntos|fundo|verdade|visita|branco|mundo|dividido|oi\.?$/i;
const DANGER = /escuro|apagou|fantasma|vazio|quebrou|sinistro|silêncio|ninguém|sozinha|errei|nunca/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;…]+$/, "").replace(/\.\.\.$/, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Poco: React.FC = () => {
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
          <Sky c={s3.sky ?? "#06070b"} fog={s3.fog ?? [10, 40]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : shot.kind === "map" ? (
        <MapShot t={(shot as SM).t} />
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />}
      {shot.kind !== "end" && <Hud t={t} />}
      {shot.kind !== "end" && <SinalHud t={t} />}
      {shot.kind !== "end" && <Pergunta t={t} />}
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (sem legenda/HUD): Téo com a lanterna no 47, luz de cima e a luzinha do sinal
export const PocoCapa: React.FC = () => {
  const P = at(47, 0, -6.4);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <Sky c="#06070b" fog={[10, 50]} />
        <CamRig cam={{ pos: [-0.3, Y(47) + 3.6, -0.2], look: [0.2, Y(47) + 2.7, -6.4], fov: 50 }} />
        {[46, 47].map((k) => <Level key={k} n={k} t={0} night />)}
        <C look={TEO_R6} pos={P} rotY={0.1} expr="determined" armR={-2.0} />
        <Lantern p={[P[0] + 1.1, P[1] + 3.1, P[2] + 1.3]} />
        <Blink p={[1.6, Y(47) + 5.6, -3.5]} lt={0.05} s={1.6} />
        <mesh position={[0, Y(47) + 9, -4]}><boxGeometry args={[2.4, 8, 2.4]} /><meshBasicMaterial color="#fff1c4" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
        <Key at={P} b={0.2} k={1.1} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};
