// Peças do "Nessa cidade, a nota decide o seu vagão" — MODELO 2 (CharR6, luz de cinema, sombras). 13/12/2026.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { CharR6, R6Look } from "../CharR6";
import type { Expr } from "../tex";

export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };
export const smooth = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lv = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];
export const glide = (t: number, d: number, p0: number[], p1: number[], l0: number[], l1: number[], fov: number, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov, roll };
};
// plano médio/close de um personagem de pé em p; a = ângulo (0 = câmera em +z)
export const cu = (t: number, d: number, p: number[], a = 0, dist = 3.2, h = 3.3, fov = 36, roll = 0): Cam => {
  const k = smooth(t, 0, d);
  const r = lerp(dist * 4.3, dist * 4.3 * 0.88, k);
  return { pos: [p[0] + Math.sin(a) * r, p[1] + h + 0.05, p[2] + Math.cos(a) * r], look: [p[0], p[1] + h * 0.95, p[2]], fov, roll };
};
export const shake = (t: number, at: number, amt = 0.1) => {
  const f = (t - at) * 30;
  return f >= 0 && f < 9 ? (f % 2 ? -1 : 1) * (1 - f / 9) * amt : 0;
};
export const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();

// ================= texturas =================
const texC = new Map<string, THREE.CanvasTexture>();
export function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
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
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
export const grain = (base: string, lines = 0) =>
  canvasTex("gr" + base + lines, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    const r = rnd(5);
    for (let i = 0; i < 1200; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.09)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4); }
    g.strokeStyle = "rgba(0,0,0,0.2)"; g.lineWidth = 2;
    for (let i = 1; i <= lines; i++) { g.beginPath(); g.moveTo(0, (i * 256) / (lines + 1)); g.lineTo(256, (i * 256) / (lines + 1)); g.stroke(); }
  });
const labelTex = (txt: string, bg: string, fg = "#fff", w = 512, h = 192, size = 110, border = "#111") =>
  canvasTex("lab" + txt + bg + fg + w + h + size, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = border; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    let sz = size;
    g.font = `900 ${sz}px Montserrat, Poppins, sans-serif`;
    while (g.measureText(txt).width > w - 44 && sz > 20) { sz -= 4; g.font = `900 ${sz}px Montserrat, Poppins, sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = fg; g.fillText(txt, w / 2, h / 2 + 6);
  });
export const Label: React.FC<{ p: [number, number, number]; txt: string; bg: string; fg?: string; s?: [number, number]; rotY?: number; rot?: [number, number, number]; size?: number; glow?: boolean }> = ({ p, txt, bg, fg, s = [2.4, 0.9], rotY = 0, rot, size, glow }) => (
  <mesh position={p} rotation={rot ?? [0, rotY, 0]}>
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
export const Glow: React.FC<{ p: [number, number, number]; s: number; c?: string; o?: number }> = ({ p, s, c = "#fff4d0", o = 1 }) => (
  <sprite position={p} scale={[s, s, 1]}>
    <spriteMaterial map={glowTex()} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </sprite>
);
export const B: React.FC<{ s: [number, number, number]; p: [number, number, number]; c: string; r?: [number, number, number]; rough?: number; metal?: number; e?: string; ei?: number; map?: THREE.Texture; cast?: boolean }> = ({ s, p, c, r, rough = 0.85, metal = 0, e, ei = 0, map, cast = true }) => (
  <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={e ?? "#000"} emissiveIntensity={ei} map={map} />
  </mesh>
);
export const Cyl: React.FC<{ p: [number, number, number]; r: number; h: number; c: string; rot?: [number, number, number]; metal?: number; e?: string; ei?: number }> = ({ p, r, h, c, rot, metal = 0, e, ei = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r, h, 14]} />
    <meshStandardMaterial color={c} metalness={metal} roughness={0.5} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

// ================= elenco =================
export const BIA: R6Look = { skin: "#8d5a3b", top: "#3fa34d", pants: "#2b3a67", zip: true, pockets: true, hair: "#1a1010", hairStyle: "braids", lash: true, boots: "#3a2a20" };
export const VICENTE: R6Look = { skin: "#e0b090", top: "#3a5a8a", pants: "#3a5a8a", suit: true, straps: "#22324f", pockets: true, cap: "#22324f", hair: "#e8e8ee", hairStyle: "short", boots: "#2a2a2a", tag: "MAQ" };
export const DONA: R6Look = { skin: "#d9a07a", top: "#2f8a7a", pants: "#4a4a5a", pockets: true, hair: "#a8a8b0", hairStyle: "bob", lash: true, boots: "#3a2a20" };
export const VIZ1: R6Look = { skin: "#f0c8a8", top: "#c8282a", pants: "#3a3a44", hair: "#3a2416", hairStyle: "short", belt: "#2a2a2a", boots: "#2a2a2a" };
export const VIZ2: R6Look = { skin: "#a8693f", top: "#d9a62a", pants: "#2b3a67", stripes: "#f4e6c0", hair: "#222", hairStyle: "spiky", boots: "#3a2a20" };
export const VIZ3: R6Look = { skin: "#e8c0a0", top: "#5a7a9a", pants: "#3a3a44", hair: "#c4502a", hairStyle: "bob", lash: true, boots: "#2a2a2a" };
export const VIZ4: R6Look = { skin: "#c98a5c", top: "#7a58a8", pants: "#56407a", hair: "#3a2416", hairStyle: "bun", lash: true, apron: "#f08a24", boots: "#3a2a20" };
export const ROUPAO: R6Look = { skin: "#f0c8a8", top: "#f4f0e6", pants: "#f4f0e6", belt: "#d8c8a8", hair: "#e8c050", hairStyle: "short", boots: "#f4f0e6" };
export const ROUPAO2: R6Look = { skin: "#8d5a3b", top: "#f8e0ea", pants: "#f8e0ea", belt: "#e8a8c0", hair: "#1a1010", hairStyle: "bun", lash: true, boots: "#f4f0e6" };
export type CP = { look: R6Look; pos: [number, number, number]; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; scale?: number; idle?: number; bob?: number; sit?: number; headTilt?: number };
export const C: React.FC<CP> = (p) => <CharR6 lamp={false} {...p} idle={p.idle ?? 0} />;
export const hand = (pos: [number, number, number], rotY = 0, sc = 1, side = 1): [number, number, number] => {
  const lx = side * 1.08 * sc, ly = 1.95 * sc, lz = 1.25 * sc;
  return [pos[0] + lx * Math.cos(rotY) + lz * Math.sin(rotY), pos[1] + ly, pos[2] - lx * Math.sin(rotY) + lz * Math.cos(rotY)];
};

// ================= papéis =================
export const provaTex = (nota: string, cor: string, letraFeia = false) =>
  canvasTex("prova" + nota + cor + letraFeia, 384, 512, (g) => {
    g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, 384, 512);
    g.fillStyle = "#1a1a1a"; g.font = "900 44px Montserrat, sans-serif"; g.textAlign = "left"; g.fillText("PROVA", 28, 62);
    g.strokeStyle = "rgba(60,90,200,0.35)"; g.lineWidth = 2;
    for (let y = 110; y < 500; y += 34) { g.beginPath(); g.moveTo(20, y); g.lineTo(364, y); g.stroke(); }
    g.strokeStyle = "#2a2a6a"; g.lineWidth = letraFeia ? 4 : 3;
    const r = rnd(letraFeia ? 11 : 3);
    for (let row = 0; row < 10; row++) {
      g.beginPath(); let x = 28; const y = 104 + row * 34;
      g.moveTo(x, y);
      while (x < 330) { x += 6 + r() * 8; g.lineTo(x, y - (letraFeia ? r() * 26 - 4 : r() * 10)); }
      g.stroke();
    }
    g.strokeStyle = cor; g.lineWidth = 9; g.beginPath(); g.arc(300, 70, 52, 0, 7); g.stroke();
    g.fillStyle = cor; g.font = "900 58px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText(nota, 300, 90);
    if (letraFeia) { g.save(); g.translate(190, 470); g.rotate(-0.08); g.fillStyle = "#d8282a"; g.font = "900 36px Montserrat, sans-serif"; g.fillText("-0,5 LETRA?", 0, 0); g.restore(); }
  });
export const versoTex = () =>
  canvasTex("verso", 384, 512, (g) => {
    g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, 384, 512);
    g.save(); g.translate(192, 256); g.rotate(-0.12);
    g.strokeStyle = "#d8282a"; g.lineWidth = 12; g.strokeRect(-170, -110, 340, 220);
    g.fillStyle = "#d8282a"; g.font = "900 46px Montserrat, sans-serif"; g.textAlign = "center";
    g.fillText("ALGUÉM", 0, -45); g.fillText("CONSEGUE", 0, 12); g.fillText("LER ISSO?", 0, 70);
    g.restore();
  });
export const manualTex = (page: boolean) =>
  canvasTex("manual" + page, 512, 384, (g) => {
    if (!page) {
      g.fillStyle = "#6a3a1a"; g.fillRect(0, 0, 512, 384);
      g.strokeStyle = "#e8c070"; g.lineWidth = 8; g.strokeRect(20, 20, 472, 344);
      g.fillStyle = "#ffe9a8"; g.font = "900 58px Montserrat, sans-serif"; g.textAlign = "center";
      g.fillText("MANUAL", 256, 160); g.fillText("DO FREIO", 256, 240);
      return;
    }
    g.fillStyle = "#f4efdc"; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "rgba(60,90,200,0.3)"; g.lineWidth = 2; for (let y = 40; y < 384; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    g.strokeStyle = "#1a1a3a"; g.lineWidth = 5; const r = rnd(29);
    for (let row = 0; row < 8; row++) {
      g.beginPath(); let x = 30; const y = 50 + row * 40; g.moveTo(x, y);
      while (x < 480) { x += 4 + r() * 12; g.lineTo(x, y - r() * 34 + 6); if (r() > 0.9) { g.moveTo(x + 10, y); x += 10; } }
      g.stroke();
    }
    g.fillStyle = "#d8282a"; g.font = "900 40px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("???", 440, 360);
  });
export const Paper: React.FC<{ p: [number, number, number]; r?: [number, number, number]; tex: THREE.Texture; s?: number }> = ({ p, r = [0, 0, 0], tex, s = 1 }) => (
  <mesh position={p} rotation={r}><planeGeometry args={[0.75 * s, 1.0 * s]} /><meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} /></mesh>
);

// ================= paisagem passando pela janela =================
export const paisagemTex = (kind: "campo" | "praia" | "noite") =>
  canvasTex("pais" + kind, 1024, 256, (g) => {
    const sky = kind === "noite" ? ["#0a1028", "#2a2a5a"] : kind === "praia" ? ["#7ec4f0", "#ffe0b0"] : ["#ffb070", "#ffd8a0"];
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
    const r = rnd(kind === "praia" ? 7 : 3);
    if (kind === "praia") { g.fillStyle = "#2a8ac8"; g.fillRect(0, 150, 1024, 60); g.fillStyle = "#f0d8a0"; g.fillRect(0, 200, 1024, 56); }
    else {
      g.fillStyle = kind === "noite" ? "#1a2a2a" : "#6a8a4a";
      g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 150 + Math.sin(x / 90) * 25 + Math.sin(x / 37) * 8); g.lineTo(1024, 256); g.fill();
      for (let i = 0; i < 26; i++) { const x = r() * 1024, h = 40 + r() * 60; g.fillStyle = kind === "noite" ? "#0e1a1a" : "#3a6a3a"; g.beginPath(); g.moveTo(x, 210 - h); g.lineTo(x - 18, 215); g.lineTo(x + 18, 215); g.fill(); }
    }
    g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 236, 1024, 20);
  });

// ================= vagão por dentro (comprido em z; frente = -z) =================
const WL0 = 9, WW0 = 3.1, WH0 = 4.6; // medidas internas (antes da escala)
export const SW = 1.35; // escala do vagão (personagem ~ 60% da altura do vagão)
export const WL = WL0 * SW, WW = WW0 * SW, WH = WH0 * SW; // meia-comprimento, meia-largura, altura (mundo)
export const READER: [number, number, number] = [1.25 * SW, 1.95 * SW, -WL];
export const CORD = { x: (WW0 - 0.55) * SW, y: (WH0 - 0.35) * SW, signY: (WH0 - 0.75) * SW, signZ: 2.5 * SW };
export const HATCH: [number, number, number] = [-1.2 * SW, WH, 3.5 * SW];
export const WIN_Y = 2.6 * SW;
export const notaDe = (n: number) => (n >= 12 ? "<5" : (10 - (n - 1) * 0.5).toString().replace(".", ","));
export type WKind = "luxo" | "meio" | "biblio" | "fundao";
const PAL: Record<WKind, { wall: string; floor: string; seat: string; light: string; trim: string }> = {
  luxo: { wall: "#f2e4c4", floor: "#8a5a32", seat: "#e8d8b0", light: "#fff0c8", trim: "#d8a830" },
  meio: { wall: "#c8ccd4", floor: "#5a5a62", seat: "#3a5a9a", light: "#f4f4ff", trim: "#7a7a84" },
  biblio: { wall: "#a8724a", floor: "#5a3a22", seat: "#7a3a2a", light: "#ffd9a0", trim: "#5a3a1a" },
  fundao: { wall: "#5a4a3a", floor: "#3a2e24", seat: "#5a3e2a", light: "#ffb870", trim: "#3a2e24" },
};
export type WagonP = { n: number; kind: WKind; t: number; led?: "red" | "green" | "off"; dark?: number; pais?: "campo" | "praia" | "noite"; speed?: number; cord?: boolean; pulled?: number; doorOpen?: number; hatch?: boolean };
export const Wagon: React.FC<WagonP> = ({ n, kind, t, led = "off", dark = 0, pais = "campo", speed = 1, cord = true, pulled = 0, doorOpen = 0, hatch = true }) => {
  const P = PAL[kind];
  const wl = grain(P.wall, 0), fl = grain(P.floor, 6);
  const pt = paisagemTex(pais);
  pt.wrapS = THREE.RepeatWrapping; pt.repeat.set(0.5, 1); pt.offset.x = (t * 0.35 * speed) % 1;
  const lightK = 1 - dark;
  const winZ = [-6, -2, 2, 6];
  return (
    <group scale={SW}>
      {/* chão, teto, paredes */}
      <B s={[2 * WW0, 0.3, 2 * WL0]} p={[0, -0.15, 0]} c={P.floor} map={fl} />
      <B s={[2 * WW0, 0.3, 2 * WL0]} p={[0, WH0 + 0.15, 0]} c={mix(P.wall, "#000", 0.25)} cast={false} />
      {[-1, 1].map((sd) => (
        <group key={sd}>
          {/* parede com janelas: faixas acima/abaixo + pilares */}
          <B s={[0.2, 1.6, 2 * WL0]} p={[sd * WW0, 0.8, 0]} c={P.wall} map={wl} />
          <B s={[0.2, 1.3, 2 * WL0]} p={[sd * WW0, WH0 - 0.65, 0]} c={P.wall} map={wl} />
          {[-WL0 + 1, -4, 0, 4, WL0 - 1].map((z) => <B key={z} s={[0.22, 1.7, 1.6]} p={[sd * WW0, 2.45, z]} c={P.wall} map={wl} />)}
          {/* paisagem lá fora */}
          <mesh position={[sd * (WW0 + 1.4), 2.45, 0]} rotation={[0, -sd * Math.PI / 2, 0]}><planeGeometry args={[2 * WL0, 3.4]} /><meshBasicMaterial map={pt} toneMapped={false} color={mix("#ffffff", "#303040", dark * 0.6)} /></mesh>
          {/* friso e porta-malas */}
          <B s={[0.5, 0.08, 2 * WL0]} p={[sd * (WW0 - 0.3), 3.5, 0]} c={P.trim} metal={0.5} rough={0.4} />
        </group>
      ))}
      {/* parede da frente com a porta e a janelinha */}
      <group position={[0, 0, -WL0]}>
        <B s={[WW0 - 0.75, WH0, 0.25]} p={[-(WW0 + 0.75) / 2, WH0 / 2, 0]} c={mix(P.wall, "#000", 0.1)} map={wl} />
        <B s={[WW0 - 0.75, WH0, 0.25]} p={[(WW0 + 0.75) / 2, WH0 / 2, 0]} c={mix(P.wall, "#000", 0.1)} map={wl} />
        <B s={[1.5, WH0 - 3.1, 0.25]} p={[0, 3.1 + (WH0 - 3.1) / 2, 0]} c={mix(P.wall, "#000", 0.1)} map={wl} />
        <mesh position={[0, 1.6, -1.2]}><boxGeometry args={[1.6, 3.2, 0.1]} /><meshBasicMaterial color="#6a5038" /></mesh>
        <group position={[-doorOpen * 1.4, 0, 0.18]}>
          <B s={[1.5, 2.29, 0.12]} p={[0, 1.145, 0]} c={mix(P.trim, "#888", 0.3)} metal={0.4} rough={0.5} />
          <B s={[1.5, 0.19, 0.12]} p={[0, 3.005, 0]} c={mix(P.trim, "#888", 0.3)} metal={0.4} rough={0.5} />
          <B s={[0.375, 0.62, 0.12]} p={[-0.5625, 2.6, 0]} c={mix(P.trim, "#888", 0.3)} metal={0.4} rough={0.5} />
          <B s={[0.375, 0.62, 0.12]} p={[0.5625, 2.6, 0]} c={mix(P.trim, "#888", 0.3)} metal={0.4} rough={0.5} />
        </group>
        <mesh position={[-doorOpen * 1.4, 2.6, 0.25]}><boxGeometry args={[0.75, 0.62, 0.3]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.18} roughness={0.05} depthWrite={false} /></mesh>
        {/* leitor de crachá */}
        <B s={[0.45, 0.7, 0.12]} p={[1.25, 1.75, 0.2]} c="#2a2a30" metal={0.5} />
        <B s={[0.3, 0.18, 0.05]} p={[1.25, 1.95, 0.27]} c={led === "red" ? "#ff2a1a" : led === "green" ? "#2aff6a" : "#333"} e={led === "red" ? "#ff2a1a" : led === "green" ? "#2aff6a" : "#000"} ei={led === "off" ? 0 : 3} />
        {led !== "off" && <Glow p={[1.25, 1.95, 0.4]} s={1.4} c={led === "red" ? "#ff3a2a" : "#3aff7a"} o={0.9} />}
        <Label p={[1.25, 1.5, 0.27]} txt={n > 1 ? `NOTA ${notaDe(n - 1)}` : "MAQ"} bg="#111" fg="#ffd21f" s={[0.42, 0.16]} size={110} glow />
        <Label p={[0, 3.75, 0.15]} txt={n > 1 ? `VAGÃO ${n - 1}` : "MAQUINISTA"} bg="#1a1a20" fg="#ffe9a8" s={[2.2, 0.55]} size={120} />
      </group>
      {/* fundo do vagão */}
      <B s={[2 * WW0, WH0, 0.25]} p={[0, WH0 / 2, WL0]} c={mix(P.wall, "#000", 0.1)} map={wl} />
      <Label p={[0, 3.8, WL0 - 0.15]} rotY={Math.PI} txt={`VAGÃO ${n}`} bg="#1a1a20" fg="#ffe9a8" s={[2.2, 0.55]} size={120} />
      <Label p={[2.2, 3.9, -WL0 + 0.15]} txt={`${n}`} bg={kind === "luxo" ? "#d8a830" : kind === "fundao" ? "#6a3a2a" : "#2f6db3"} fg="#fff" s={[0.7, 0.7]} size={150} />
      {/* luzes do teto */}
      {[-6, 0, 6].map((z) => (
        <group key={z}>
          <B s={[0.6, 0.08, 2.4]} p={[0, WH0 - 0.05, z]} c={P.light} e={P.light} ei={2.2 * lightK} cast={false} />
          {lightK > 0.05 && <pointLight position={[0, WH0 - 0.6, z]} intensity={14 * lightK} distance={9} decay={1.6} color={P.light} />}
        </group>
      ))}
      {/* corda vermelha do freio (pista) */}
      {cord && (
        <group>
          <mesh position={[WW0 - 0.55, WH0 - 0.35 - pulled * 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 2 * WL0, 6]} /><meshStandardMaterial color="#d8201a" roughness={0.6} emissive="#5a0000" emissiveIntensity={0.3} /></mesh>
          <Label p={[WW0 - 0.55, WH0 - 0.75 - pulled * 0.5, 2.5]} rotY={-Math.PI / 2} txt="NÃO PUXE" bg="#f4f0e6" fg="#d8201a" s={[0.9, 0.3]} size={78} />
        </group>
      )}
      {/* buraco das provas no teto */}
      {hatch && <group position={[-1.2, WH0 - 0.02, 3.5]}>
        <B s={[1.2, 0.05, 0.9]} p={[0, 0, 0]} c="#0a0a0a" cast={false} />
        <Label p={[0, -0.05, 0.6]} rot={[Math.PI / 2, 0, 0]} txt="PROVAS" bg="#f4f0e6" fg="#222" s={[0.9, 0.28]} size={110} />
      </group>}
      <WagonDress kind={kind} t={t} />
      <hemisphereLight args={[mix(P.light, "#202840", dark), "#140e0a", 0.6 * lightK + 0.15]} />
    </group>
  );
};
const Seat: React.FC<{ p: [number, number, number]; c: string; rotY?: number }> = ({ p, c, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[1.1, 0.3, 1.0]} p={[0, 0.75, 0]} c={c} rough={0.7} />
    <B s={[1.1, 1.3, 0.25]} p={[0, 1.4, 0.45]} c={c} rough={0.7} />
    <B s={[0.12, 0.75, 0.9]} p={[-0.5, 0.37, 0]} c="#2a2a2a" metal={0.6} />
    <B s={[0.12, 0.75, 0.9]} p={[0.5, 0.37, 0]} c="#2a2a2a" metal={0.6} />
  </group>
);
export const Duck: React.FC<{ p: [number, number, number]; t: number; s?: number }> = ({ p, t, s = 1 }) => (
  <group position={[p[0], p[1] + Math.sin(t * 3) * 0.05, p[2]]} rotation={[0, Math.sin(t) * 0.3, Math.sin(t * 2) * 0.05]} scale={s}>
    <mesh castShadow><torusGeometry args={[0.55, 0.25, 10, 20]} /><meshStandardMaterial color="#ffd21f" roughness={0.3} /></mesh>
    <mesh position={[0.55, 0.45, 0]} castShadow><sphereGeometry args={[0.32, 14, 12]} /><meshStandardMaterial color="#ffd21f" roughness={0.3} /></mesh>
    <B s={[0.32, 0.1, 0.2]} p={[0.88, 0.42, 0]} c="#f07a20" rough={0.3} />
    <mesh position={[0.68, 0.55, 0.2]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#111" /></mesh>
    <mesh position={[0.68, 0.55, -0.2]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#111" /></mesh>
  </group>
);
export const Sandwich: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <mesh castShadow><cylinderGeometry args={[0.45, 0.4, 0.05, 20]} /><meshStandardMaterial color="#e8e8e0" /></mesh>
    <B s={[0.6, 0.08, 0.45]} p={[0, 0.07, 0]} c="#c89a5a" r={[0, 0.3, 0.12]} />
    <B s={[0.62, 0.05, 0.47]} p={[0, 0.13, 0]} c="#6a8a3a" r={[0, 0.3, 0.06]} />
    <B s={[0.6, 0.08, 0.45]} p={[0.02, 0.19, 0]} c="#b8864a" r={[0, 0.25, -0.1]} />
    <Label p={[0, 0.5, 0.2]} txt="ONTEM" bg="#f4f0e6" fg="#8a5a2a" s={[0.5, 0.18]} size={110} />
  </group>
);
const Shelf: React.FC<{ p: [number, number, number]; rotY: number }> = ({ p, rotY }) => {
  const r = rnd(Math.round(p[2] * 10 + 99));
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <B s={[2.2, 2.4, 0.5]} p={[0, 1.2, 0]} c="#5a3a1a" />
      {[0, 1, 2].map((row) => Array.from({ length: 9 }, (_, i) => <B key={row + "-" + i} s={[0.18, 0.5 + r() * 0.15, 0.38]} p={[-0.9 + i * 0.22, 0.55 + row * 0.75, 0.08]} c={["#b8282a", "#2f6db3", "#3fa34d", "#d9a62a", "#7a58a8"][Math.floor(r() * 5)]} />))}
    </group>
  );
};
const WagonDress: React.FC<{ kind: WKind; t: number }> = ({ kind, t }) => {
  const P = PAL[kind];
  if (kind === "luxo")
    return (
      <group>
        {/* piscina */}
        <B s={[3.6, 0.5, 5]} p={[0, 0.25, -1]} c="#e8f4ff" />
        <mesh position={[0, 0.52, -1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.2, 4.6]} /><meshStandardMaterial color="#3ac0f0" emissive="#1a90d0" emissiveIntensity={0.5} roughness={0.05} metalness={0.2} /></mesh>
        <Duck p={[0.4, 0.62, -1.3]} t={t} s={0.8} />
        {/* espreguiçadeiras, plantas, pastel infinito */}
        <B s={[0.9, 0.2, 2.0]} p={[-2.3, 0.5, 4]} r={[0.2, 0, 0]} c="#ffffff" />
        <B s={[0.9, 0.2, 2.0]} p={[2.3, 0.5, 4]} r={[0.2, 0, 0]} c="#ffffff" />
        {[[-2.4, -6.5], [2.4, -6.5], [-2.5, 7.4], [2.5, 7.4]].map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <B s={[0.6, 0.55, 0.6]} p={[0, 0.27, 0]} c="#d8a830" metal={0.4} />
            {[0, 1, 2, 3].map((k) => <B key={k} s={[0.14, 1.0, 0.4]} p={[Math.sin(k * 1.6) * 0.15, 0.95, Math.cos(k * 1.6) * 0.15]} r={[0, k, (k - 1.5) * 0.3]} c={k % 2 ? "#3f9a4a" : "#2f7a3a"} />)}
          </group>
        ))}
      </group>
    );
  if (kind === "meio" || kind === "biblio") {
    const rows = [-5.5, -2.5, 0.5, 3.5, 6.5];
    return (
      <group>
        {rows.map((z) => [-2.1, 2.1].map((x) => <Seat key={x + "_" + z} p={[x, 0, z]} c={P.seat} />))}
        {kind === "biblio" && <><Shelf p={[-WW0 + 0.35, 0, -7.6]} rotY={Math.PI / 2} /><Shelf p={[WW0 - 0.35, 0, -7.6]} rotY={-Math.PI / 2} /></>}
      </group>
    );
  }
  // fundão: beliches, janela emperrada com fita, lâmpada pendurada
  return (
    <group>
      {[-5, 1, 6].map((z) => (
        <group key={z}>
          {[-1, 1].map((sd) => (
            <group key={sd} position={[sd * 2.2, 0, z]}>
              <B s={[1.5, 0.25, 3.0]} p={[0, 0.7, 0]} c="#6a4a2a" />
              <B s={[1.4, 0.18, 2.9]} p={[0, 0.9, 0]} c="#8a7a6a" />
              <B s={[1.5, 0.25, 3.0]} p={[0, 2.5, 0]} c="#6a4a2a" />
              <B s={[1.4, 0.18, 2.9]} p={[0, 2.7, 0]} c="#7a6a5a" />
              <B s={[0.12, 2.8, 0.12]} p={[-sd * 0.7, 1.4, 1.4]} c="#3a2a1a" />
              <B s={[0.12, 2.8, 0.12]} p={[-sd * 0.7, 1.4, -1.4]} c="#3a2a1a" />
            </group>
          ))}
        </group>
      ))}
      {/* fita na janela emperrada */}
      <B s={[0.06, 0.12, 1.8]} p={[-WW0 + 0.12, 2.45, -2]} r={[0.6, 0, 0]} c="#d8c890" />
      <B s={[0.06, 0.12, 1.8]} p={[-WW0 + 0.12, 2.45, -2]} r={[-0.6, 0, 0]} c="#d8c890" />
      <Label p={[-WW0 + 0.14, 3.3, -2]} rotY={Math.PI / 2} txt="EMPERRADA" bg="#f4f0e6" fg="#b8282a" s={[1.4, 0.32]} size={100} />
    </group>
  );
};

// ================= duto do teto =================
export const Duct: React.FC<{ t: number; marks?: number[]; below?: string }> = ({ t, marks = [10, 9, 8], below = "#ffd9a0" }) => (
  <group scale={[1.9, 1.5, 1]}>
    <B s={[2.6, 0.2, 40]} p={[0, -0.1, -14]} c="#6a6a72" metal={0.7} rough={0.45} />
    <B s={[2.6, 0.2, 40]} p={[0, 3.4, -14]} c="#5a5a62" metal={0.7} rough={0.45} />
    <B s={[0.2, 3.4, 40]} p={[-1.3, 1.7, -14]} c="#7a7a82" metal={0.7} rough={0.45} />
    <B s={[0.2, 3.4, 40]} p={[1.3, 1.7, -14]} c="#7a7a82" metal={0.7} rough={0.45} />
    {Array.from({ length: 13 }, (_, i) => <group key={i}><B s={[0.12, 3.6, 0.15]} p={[-1.22, 1.7, 4 - i * 3.2]} c="#4a4a52" metal={0.8} rough={0.4} cast={false} /><B s={[0.12, 3.6, 0.15]} p={[1.22, 1.7, 4 - i * 3.2]} c="#4a4a52" metal={0.8} rough={0.4} cast={false} /><B s={[2.6, 0.12, 0.15]} p={[0, 3.32, 4 - i * 3.2]} c="#4a4a52" metal={0.8} rough={0.4} cast={false} /></group>)}
    {/* grades no chão com luz do vagão de baixo */}
    {Array.from({ length: 6 }, (_, i) => (
      <group key={i} position={[0, 0.01, 2 - i * 6.4]}>
        {[0, 1, 2, 3, 4].map((k) => <B key={k} s={[1.4, 0.04, 0.08]} p={[0, 0.02, -0.4 + k * 0.2]} c="#222" cast={false} />)}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 1.0]} /><meshBasicMaterial color={below} toneMapped={false} /></mesh>
        <pointLight position={[0, 0.6, 0]} intensity={6} distance={4} color={below} />
      </group>
    ))}
    {marks.map((m, i) => <Label key={m} p={[-1.18, 2.0, -4 - i * 9]} rotY={Math.PI / 2} txt={`${m}`} bg="#d8a830" fg="#111" s={[1.0, 1.0]} size={170} />)}
    {/* ventoinha */}
    <group position={[0, 1.7, -33]} rotation={[0, 0, t * 6]}>
      {[0, 1, 2].map((k) => <B key={k} s={[0.3, 2.4, 0.06]} p={[0, 0, 0]} r={[0, 0, (k * Math.PI * 2) / 3]} c="#3a3a40" metal={0.6} cast={false} />)}
    </group>
  </group>
);

// ================= cabine do maquinista =================
export const Cabin: React.FC<{ t: number; pais?: "campo" | "praia"; speed?: number; open?: number }> = ({ t, pais = "campo", speed = 1, open = 0 }) => {
  const pt = paisagemTex(pais);
  return (
    <group scale={1.4}>
      <B s={[6.4, 0.3, 8]} p={[0, -0.15, -1]} c="#3a3a42" map={grain("#3a3a42", 4)} />
      <B s={[0.25, 4.6, 8]} p={[-3.2, 2.3, -1]} c="#2a3a5a" />
      <B s={[0.25, 4.6, 8]} p={[3.2, 2.3, -1]} c="#2a3a5a" />
      <B s={[6.4, 0.3, 8]} p={[0, 4.6, -1]} c="#1a2236" cast={false} />
      {/* para-brisa: trilho e paisagem lá na frente */}
      <B s={[6.4, 1.5, 0.3]} p={[0, 0.75, -5]} c="#2a3a5a" />
      <B s={[6.4, 0.9, 0.3]} p={[0, 4.2, -5]} c="#2a3a5a" />
      <mesh position={[0, 2.6, -9]}><planeGeometry args={[16, 6]} /><meshBasicMaterial map={pt} toneMapped={false} /></mesh>
      {/* trilho em perspectiva */}
      {Array.from({ length: 10 }, (_, i) => <B key={i} s={[2.4, 0.05, 0.25]} p={[0, -0.4, -6 - ((i * 1.2 + t * 6 * speed) % 12)]} c="#4a3a2a" cast={false} />)}
      {/* painel */}
      <B s={[5.6, 1.2, 1.2]} p={[0, 0.9, -4.2]} r={[-0.3, 0, 0]} c="#4a4a52" metal={0.5} />
      {[-2, -1.2, 1.2, 2].map((x, i) => (
        <group key={x} position={[x, 1.55, -4.1]} rotation={[-0.3, 0, 0]}>
          <mesh><circleGeometry args={[0.28, 20]} /><meshBasicMaterial color="#f4f0e6" /></mesh>
          <B s={[0.03, 0.24, 0.02]} p={[0, 0.06, 0.02]} r={[0, 0, Math.sin(t * 2 + i) * 0.6 - 0.8]} c="#d8201a" cast={false} />
        </group>
      ))}
      <Label p={[0, 1.6, -4.05]} rot={[-0.3, 0, 0]} txt="120 km/h" bg="#111" fg="#3fd16b" s={[1.4, 0.42]} size={110} glow />
      {/* alavanca do freio */}
      <group position={[1.6, 1.4, -3.4]}>
        <B s={[0.12, 1.2, 0.12]} p={[0, 0.5, 0]} r={[0.4, 0, 0]} c="#888" metal={0.8} />
        <mesh position={[0, 1.1, -0.25]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#d8201a" /></mesh>
        <Label p={[0, 0.0, 0.15]} txt="FREIO" bg="#d8201a" fg="#fff" s={[0.7, 0.26]} size={110} />
      </group>
      {/* quadro com o plano (escrita) */}
      <B s={[0.1, 1.8, 2.6]} p={[-3.05, 2.7, 0.5]} c="#2a4a3a" />
      {/* porta de trás */}
      <B s={[1.5, 3.1, 0.12]} p={[-open * 1.4, 1.55, 3]} c="#5a5a62" metal={0.4} />
      <B s={[6.4, 4.6, 0.2]} p={[0, 2.3, 3.1]} c="#2a3a5a" />
      <pointLight position={[0, 3.8, -1]} intensity={10} distance={9} color="#a8c0ff" />
      <pointLight position={[0, 1.8, -3.6]} intensity={6} distance={4} color="#3fd16b" />
    </group>
  );
};

// ================= trem por fora (comprido em x; locomotiva em +x) =================
export const TL = 16; // comprimento de cada vagão + espaço
export const wagonX = (n: number) => (12 - n) * TL - 6 * TL; // vagão n (1 na frente)
export const TrainExt: React.FC<{ t: number; lit?: number; dir?: number; steam?: number }> = ({ t, lit = 1, steam = 0 }) => (
  <group>
    {Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, x = wagonX(n);
      const k = (12 - n) / 11;
      const body = mix("#5a3a2a", "#e8c860", k);
      return (
        <group key={n} position={[x, 0, 0]}>
          <B s={[TL - 1, 3.6, 4.2]} p={[0, 2.6, 0]} c={body} metal={0.3} rough={0.5} />
          <B s={[TL - 0.8, 0.4, 4.4]} p={[0, 4.6, 0]} c={mix(body, "#000", 0.3)} />
          {[-5, -2, 1, 4].map((wx) => <B key={wx} s={[2.0, 1.2, 4.3]} p={[wx, 3.0, 0]} c="#fff0c0" e="#ffd890" ei={1.2 * lit} cast={false} />)}
          <Label p={[6, 3.0, 2.15]} txt={`${n}`} bg={n === 1 ? "#d8a830" : n >= 11 ? "#6a3a2a" : "#2f6db3"} fg="#fff" s={[1.6, 1.6]} size={170} />
          {[-5, 5].map((wx) => <Cyl key={wx} p={[wx, 0.6, 2.0]} r={0.6} h={0.3} c="#222" rot={[Math.PI / 2, 0, 0]} metal={0.7} />)}
          {n === 1 && <B s={[3.6, 0.3, 2.6]} p={[-2, 4.85, 0]} c="#3ac0f0" e="#1a90d0" ei={0.4} />}
        </group>
      );
    })}
    {/* locomotiva */}
    <group position={[wagonX(1) + TL, 0, 0]}>
      <B s={[TL - 1, 4.2, 4.4]} p={[0, 2.9, 0]} c="#2a3a5a" metal={0.4} rough={0.4} />
      <B s={[3.2, 1.6, 4.5]} p={[5.8, 4.1, 0]} c="#0a0a12" e="#203050" ei={0.4} />
      <B s={[1.2, 2.0, 1.2]} p={[3, 5.8, 0]} c="#1a1a22" metal={0.6} />
      <Glow p={[TL / 2, 2.2, 1.4]} s={3} c="#fff4c0" o={0.9} />
      <Glow p={[TL / 2, 2.2, -1.4]} s={3} c="#fff4c0" o={0.9} />
      <Label p={[0, 3.2, 2.25]} txt="???" bg="#1a1a20" fg="#ff5a4a" s={[2.0, 0.9]} size={150} />
      {steam > 0 && [0, 1, 2, 3, 4].map((k) => <Glow key={k} p={[3 - ((t * 2 + k * 0.5) % 2.5) * 1.5, 7 + ((t * 2 + k * 0.5) % 2.5) * 1.6, 0]} s={3 + ((t * 2 + k * 0.5) % 2.5) * 2.5} c="#ffffff" o={0.7 * steam} />)}
    </group>
    {/* trilho */}
    <B s={[14 * TL, 0.15, 0.15]} p={[2 * TL, 0.08, 1.2]} c="#8a8a90" metal={0.8} cast={false} />
    <B s={[14 * TL, 0.15, 0.15]} p={[2 * TL, 0.08, -1.2]} c="#8a8a90" metal={0.8} cast={false} />
  </group>
);
export const Land: React.FC<{ t: number; v?: number; praia?: boolean; noite?: boolean }> = ({ t, v = 30, praia = false, noite = false }) => {
  const off = (t * v) % 400;
  const r = rnd(17);
  const trees = Array.from({ length: 60 }, () => [r() * 400 - 200, (r() > 0.5 ? 1 : -1) * (8 + r() * 30), 0.8 + r() * 0.8]);
  return (
    <group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[800, 400]} /><meshStandardMaterial color={noite ? "#1a2a1a" : "#6a9a4a"} roughness={1} /></mesh>
      {praia && <>
        <mesh position={[0, 0.0, -28]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[800, 40]} /><meshStandardMaterial color="#f0d8a0" roughness={1} /></mesh>
        <mesh position={[0, 0.03, -130]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[800, 170]} /><meshStandardMaterial color="#2a8ac8" roughness={0.15} metalness={0.3} /></mesh>
      </>}
      {Array.from({ length: 40 }, (_, i) => <B key={i} s={[0.5, 0.1, 3.4]} p={[((i * 10 - off * (praia ? 0 : 1)) % 400 + 400) % 400 - 200, 0.03, 0]} c="#5a4030" cast={false} />)}
      {trees.filter(([, z]) => !praia || z > 0).map(([x, z, s], i) => (
        <group key={i} position={[(((x - off * (praia ? 0 : 1)) % 400) + 600) % 400 - 200, 0, z]} scale={s}>
          <B s={[0.6, 2.6, 0.6]} p={[0, 1.3, 0]} c="#6a4a2a" />
          <mesh position={[0, 3.6, 0]} castShadow><coneGeometry args={[1.8, 3.6, 8]} /><meshStandardMaterial color={noite ? "#1a3a2a" : "#3f8a3a"} roughness={0.9} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ================= céu, câmera e luz =================
export const Sky: React.FC<{ c: string; fog: [number, number]; fc?: string }> = ({ c, fog, fc }) => {
  const { scene, gl } = useThree();
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = new THREE.Color(c);
  scene.fog = new THREE.Fog(fc ?? c, fog[0], fog[1]);
  return null;
};
export const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam.pos);
  c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
  c.lookAt(new THREE.Vector3(...cam.look));
  c.fov = cam.fov; c.near = 0.1; c.far = 900;
  c.updateProjectionMatrix();
  return null;
};
export const Key: React.FC<{ at: [number, number, number]; b: number; warm?: string; from?: [number, number, number]; k?: number }> = ({ at, b, warm, from = [3, 4, 6], k = 1 }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) { ref.current.target = tgt; } });
  return (
    <>
      <primitive object={tgt} position={at} />
      <hemisphereLight args={[mix("#4a5678", "#fff4e0", b), "#140e0a", Math.max(0.5, (0.55 + 1.2 * b) * k)]} />
      <spotLight ref={ref} position={[at[0] + from[0], at[1] + from[1], at[2] + from[2]]} angle={0.6} penumbra={0.9} intensity={Math.max(45, (70 + 90 * b) * k)} distance={30} decay={1.4} color={warm ?? mix("#ffb070", "#fff4e0", b)} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0008} />
      <directionalLight position={[at[0] - 2, at[1] + 6, at[2] - 14]} intensity={0.9} color="#5a78ff" />
    </>
  );
};
