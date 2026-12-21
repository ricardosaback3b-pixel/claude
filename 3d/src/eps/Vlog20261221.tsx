// Especial "Téo apresenta o Prédio Claude" — vlog com o celular na mão (pedido do dono, 13/12/2026).
// Téo em blocos (TEO_R6), como os agentes do prédio. Câmera de celular: selfie com tremidinho e câmera virada (POV).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharR6, TEO_R6, R6Look } from "../CharR6";
import type { Expr } from "../tex";
import timing from "./vlog1221_timing.json";
import amp from "./vlog1221_amp.json";

type V3 = [number, number, number];
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const END_S = 2.6;
export const VLOG1221_FRAMES = Math.ceil((TOTAL + END_S) * 30);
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
const lv = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as V3;
const rot = (p: V3, r: number, lx: number, ly: number, lz: number): V3 => [p[0] + lx * Math.cos(r) + lz * Math.sin(r), p[1] + ly, p[2] - lx * Math.sin(r) + lz * Math.cos(r)];

// ---------- câmera de celular ----------
const hand = (t: number, k = 1, walk = false) => {
  const w = walk ? 1 : 0;
  return {
    x: (Math.sin(t * 7.1) * 0.025 + Math.sin(t * 12.9) * 0.012) * k + Math.sin(t * 5) * 0.03 * w,
    y: (Math.sin(t * 9.7) * 0.02 + Math.sin(t * 3.1) * 0.02) * k + Math.abs(Math.sin(t * 5)) * 0.07 * w,
    r: (Math.sin(t * 5.3) * 0.012 + Math.sin(t * 2.2) * 0.01) * k + Math.sin(t * 5) * 0.012 * w,
  };
};
// selfie: o Téo em p olhando para rotY; a câmera fica na mão dele, na frente do rosto
const selfie = (t: number, p: V3, r: number, o: { d?: number; side?: number; h?: number; fov?: number; walk?: boolean; lookY?: number } = {}): Cam => {
  const hh = hand(t, 1, o.walk);
  const pos = rot(p, r, (o.side ?? 0.5) + hh.x, (o.h ?? 3.6) + hh.y, (o.d ?? 2.3) * 2.0);
  const look = rot(p, r, 0.1, o.lookY ?? 3.05, 0);
  return { pos, look, fov: o.fov ?? 64, roll: hh.r };
};
// câmera virada (POV): sai da altura dos olhos do Téo
const pov = (t: number, lt: number, d: number, p0: V3, p1: V3, l0: V3, l1: V3, fov = 60, walk = false): Cam => {
  const k = smooth(lt, 0, d);
  const hh = hand(t, 1, walk);
  const pos = lv(p0, p1, k);
  return { pos: [pos[0] + hh.x, pos[1] + hh.y, pos[2]], look: lv(l0, l1, k), fov: Math.min(84, fov + 18), roll: hh.r };
};
// câmera "de cinema" (só na abertura, antes do Téo pegar o celular)
const glide = (t: number, d: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number): Cam => {
  const k = smooth(t, 0, d);
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov };
};

// ---------- texturas ----------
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
const glassTex = () => canvasTex("glass", 512, 512, (g) => {
  const r = rnd(5);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const lit = r() > 0.55;
    const gr = g.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64);
    gr.addColorStop(0, lit ? "#ffe8b0" : "#6fa8d8"); gr.addColorStop(1, lit ? "#e8b860" : "#2f5d86");
    g.fillStyle = gr; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(x * 64 + 3, y * 64 + 3); g.lineTo(x * 64 + 30, y * 64 + 3); g.lineTo(x * 64 + 3, y * 64 + 40); g.fill();
  }
  g.fillStyle = "#d9dde2"; for (let i = 0; i <= 8; i++) { g.fillRect(i * 64 - 3, 0, 6, 512); g.fillRect(0, i * 64 - 3, 512, 6); }
}, [3, 1]);
const planks = () => canvasTex("planks", 512, 512, (g) => {
  const r = rnd(9);
  for (let i = 0; i < 16; i++) {
    const c = ["#8a5a34", "#7a4e2c", "#946640", "#6e4626"][i % 4];
    g.fillStyle = c; g.fillRect(0, i * 32, 512, 32);
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, i * 32, 512, 2);
    const off = r() * 512; g.fillRect(off, i * 32, 2, 32);
    for (let k = 0; k < 6; k++) { g.strokeStyle = "rgba(40,20,8,0.18)"; g.beginPath(); g.moveTo(0, i * 32 + 6 + k * 4); g.bezierCurveTo(170, i * 32 + r() * 30, 340, i * 32 + r() * 30, 512, i * 32 + 6 + k * 4); g.stroke(); }
  }
}, [6, 6]);
const marble = () => canvasTex("marble", 512, 512, (g) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#ece6da" : "#d8d0c0"; g.fillRect(x * 128, y * 128, 128, 128); }
  const r = rnd(3); g.strokeStyle = "rgba(120,110,95,0.25)"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.bezierCurveTo(x + 40, y + r() * 60, x + 80, y - 30, x + 140, y + r() * 50); g.stroke(); }
  g.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 0; i <= 4; i++) { g.fillRect(i * 128 - 1, 0, 2, 512); g.fillRect(0, i * 128 - 1, 512, 2); }
}, [5, 5]);
const pavers = () => canvasTex("pavers", 256, 256, (g) => {
  g.fillStyle = "#e2d6bc"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#cdbf9f"; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28);
}, [30, 30]);
const textTex = (key: string, w: number, h: number, bg: string, lines: { t: string; s: number; c: string; y: number }[], border?: string) =>
  canvasTex("tx" + key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(6, h * 0.04); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const l of lines) { g.font = `900 ${l.s}px Montserrat, Poppins, sans-serif`; g.fillStyle = l.c; g.fillText(l.t, w / 2, l.y); }
  });
// placa simples
const Sign: React.FC<{ p: V3; s: [number, number]; txt: string; bg?: string; fg?: string; rotY?: number; size?: number; glow?: boolean; border?: string }> = ({ p, s, txt, bg = "#15171c", fg = "#d8b25a", rotY = 0, size, glow = true, border }) => {
  const w = 1024, h = Math.round((1024 * s[1]) / s[0]);
  const map = textTex(txt + bg + fg + s.join() + (size ?? ""), w, h, bg, [{ t: txt, s: size ?? Math.round(h * 0.55), c: fg, y: h / 2 + 4 }], border);
  return (
    <mesh position={p} rotation={[0, rotY, 0]}>
      <planeGeometry args={s} />
      {glow ? <meshBasicMaterial map={map} toneMapped={false} /> : <meshStandardMaterial map={map} roughness={0.7} />}
    </mesh>
  );
};
const Pic: React.FC<{ p: V3; s: [number, number]; map: THREE.Texture; rotY?: number; rotX?: number }> = ({ p, s, map, rotY = 0, rotX = 0 }) => (
  <mesh position={p} rotation={[rotX, rotY, 0]}><planeGeometry args={s} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
);
const B: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; metal?: number; e?: string; ei?: number; map?: THREE.Texture; cast?: boolean; op?: number }> = ({ s, p, c, r, rough = 0.7, metal = 0, e, ei = 0, map, cast = true, op }) => (
  <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={e ?? "#000"} emissiveIntensity={ei} map={map} transparent={op !== undefined} opacity={op ?? 1} depthWrite={op === undefined} />
  </mesh>
);
const GOLD = "#c9a24a";
const hallTex = () => canvasTex("hall", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a3328"); gr.addColorStop(0.55, "#fff0cc"); gr.addColorStop(1, "#e8dcc4");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#15171c"; g.fillRect(120, 300, 272, 90); g.fillStyle = "#c9a24a"; g.fillRect(110, 292, 292, 12);
  g.fillStyle = "#1f2f6b"; g.fillRect(232, 210, 48, 90); g.fillStyle = "#d9a47a"; g.fillRect(238, 168, 36, 40);
  g.fillStyle = "#d8b25a"; g.font = "900 40px Montserrat"; g.textAlign = "center"; g.fillText("RECEPÇÃO", 256, 120);
  g.fillStyle = "#3f8f3f"; g.beginPath(); g.arc(50, 330, 40, 0, 7); g.arc(462, 330, 40, 0, 7); g.fill();
});
const outsideTex = () => canvasTex("outside", 1024, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, "#8cc4f0"); gr.addColorStop(1, "#d8ecfa");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 300);
  g.fillStyle = "#e2d6bc"; g.fillRect(0, 300, 1024, 212);
  g.fillStyle = "#cdbf9f"; for (let y = 0; y < 7; y++) for (let x = 0; x < 16; x++) g.fillRect(x * 64 + (y % 2) * 32 + 2, 304 + y * 30, 60, 26);
  g.fillStyle = "#cfd3d8"; g.fillRect(340, 330, 344, 50); g.fillStyle = "#2fb5c9"; g.fillRect(355, 336, 314, 34);
  for (const [x, sc] of [[90, 1.2], [230, 0.9], [800, 1.0], [940, 1.25]] as [number, number][]) {
    g.fillStyle = "#6b4a2b"; g.fillRect(x - 8 * sc, 230, 16 * sc, 80 * sc);
    g.fillStyle = "#4f9a46"; g.beginPath(); g.arc(x, 210, 60 * sc, 0, 7); g.fill(); g.fillStyle = "#5fae52"; g.beginPath(); g.arc(x + 20, 180, 38 * sc, 0, 7); g.fill();
  }
  g.fillStyle = "#15171c"; g.fillRect(480, 120, 10, 190); g.fillStyle = "#c9a24a"; g.fillRect(465, 116, 40, 10);
});

// ---------- telas ----------
let _teoImg: HTMLImageElement | null = null;
const teoRenderTex = (pct: number) => canvasTex("render" + pct, 640, 400, (g) => {
  g.fillStyle = "#0f1720"; g.fillRect(0, 0, 640, 400);
  g.fillStyle = "#1d2a3a"; g.fillRect(20, 20, 600, 300);
  // Téo de blocos desenhado na tela (silhueta simples com as cores dele)
  const cx = 320;
  g.fillStyle = "#2f4f8f"; g.fillRect(cx - 50, 210, 40, 100); g.fillRect(cx + 10, 210, 40, 100);
  g.fillStyle = "#f2b632"; g.fillRect(cx - 70, 110, 140, 105); g.fillRect(cx - 105, 112, 32, 95); g.fillRect(cx + 73, 112, 32, 95);
  g.fillStyle = "#b9774f"; g.fillRect(cx - 45, 40, 90, 72); g.fillStyle = "#2b1a12"; g.fillRect(cx - 50, 30, 100, 22);
  g.fillStyle = "#fff"; g.fillRect(cx - 28, 62, 18, 20); g.fillRect(cx + 10, 62, 18, 20); g.fillStyle = "#111"; g.fillRect(cx - 22, 68, 9, 12); g.fillRect(cx + 16, 68, 9, 12);
  g.fillStyle = "#5a2222"; g.fillRect(cx - 18, 94, 36, 8);
  // grade de render
  g.strokeStyle = "rgba(120,200,255,0.25)"; for (let x = 20; x < 620; x += 40) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 320); g.stroke(); }
  g.fillStyle = "#26313f"; g.fillRect(20, 340, 600, 34);
  g.fillStyle = "#3ddc84"; g.fillRect(20, 340, 6 * pct, 34);
  g.fillStyle = "#fff"; g.font = "900 26px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText(`RENDER ${pct}%`, 320, 366);
});
const storyTex = () => canvasTex("story", 768, 384, (g) => {
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 768, 384);
  const cols = ["#ff8a65", "#4fc3f7", "#aed581", "#ffd54f", "#ba68c8", "#4db6ac"];
  for (let i = 0; i < 6; i++) {
    const x = 24 + (i % 3) * 248, y = 24 + Math.floor(i / 3) * 180;
    g.fillStyle = cols[i]; g.fillRect(x, y, 224, 150); g.strokeStyle = "#222"; g.lineWidth = 6; g.strokeRect(x, y, 224, 150);
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 80, y + 70, 26, 0, 7); g.fill(); g.fillStyle = "#222"; g.fillRect(x + 68, y + 64, 8, 10); g.fillRect(x + 86, y + 64, 8, 10);
    g.fillStyle = "#222"; g.font = "900 22px Montserrat"; g.fillText(i === 0 ? "E SE...?" : `CENA ${i + 1}`, x + 120, y + 135);
  }
});
const explicaTex = () => canvasTex("explica", 768, 480, (g) => {
  g.fillStyle = "#fbfbf6"; g.fillRect(0, 0, 768, 480);
  g.fillStyle = "#1f2f6b"; g.font = "900 64px Montserrat"; g.textAlign = "center"; g.fillText("COMO FUNCIONA?", 384, 80);
  const gear = (x: number, y: number, r: number, c: string) => {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const rr = i % 2 ? r : r * 1.22; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.fill(); g.fillStyle = "#fbfbf6"; g.beginPath(); g.arc(x, y, r * 0.35, 0, 7); g.fill();
  };
  gear(220, 280, 90, "#e86a2a"); gear(395, 230, 60, "#2f86de"); gear(520, 320, 75, "#3fa34d");
  g.strokeStyle = "#b8282a"; g.lineWidth = 8; g.beginPath(); g.moveTo(600, 140); g.lineTo(700, 200); g.stroke();
  g.fillStyle = "#b8282a"; g.font = "900 40px Montserrat"; g.fillText("MAS...", 660, 250);
});
const commentsTex = (n: number) => canvasTex("comm" + n, 640, 640, (g) => {
  g.fillStyle = "#101826"; g.fillRect(0, 0, 640, 640);
  g.fillStyle = "#e1306c"; g.fillRect(0, 0, 640, 70); g.fillStyle = "#fff"; g.font = "900 34px Montserrat"; g.textAlign = "center"; g.fillText("COMENTÁRIOS", 320, 48);
  const cs = ["kkkk o téo de novo", "PARA DE GRITAR HUSS", "parte 2 quando??", "HUSS HUSS HUSS", "parem o téo 😂", "melhor canal"];
  g.textAlign = "left";
  for (let i = 0; i < 6; i++) {
    const y = 100 + i * 88 - (n % 3) * 4;
    g.fillStyle = "#1e2a3c"; g.beginPath(); g.roundRect(30, y, 580, 70, 18); g.fill();
    g.fillStyle = ["#f2b632", "#3ddc84", "#4fc3f7", "#ff6b6b", "#ba68c8", "#ffd54f"][i]; g.beginPath(); g.arc(70, y + 35, 22, 0, 7); g.fill();
    g.fillStyle = i === 1 || i === 3 ? "#ff6b6b" : "#fff"; g.font = "800 28px Montserrat"; g.fillText(cs[i], 108, y + 45);
  }
});
const chartTex = () => canvasTex("chart", 768, 480, (g) => {
  g.fillStyle = "#0f1115"; g.fillRect(0, 0, 768, 480);
  g.fillStyle = "#d8b25a"; g.font = "900 46px Montserrat"; g.textAlign = "center"; g.fillText("O QUE VIRALIZA", 384, 64);
  const bars = [80, 140, 110, 210, 170, 300];
  bars.forEach((b, i) => { g.fillStyle = i === 5 ? "#3ddc84" : "#2f86de"; g.fillRect(90 + i * 105, 430 - b, 70, b); });
  g.strokeStyle = "#ff4a3a"; g.lineWidth = 8; g.beginPath(); g.moveTo(100, 380); g.lineTo(300, 330); g.lineTo(450, 300); g.lineTo(560, 230); g.lineTo(690, 110); g.stroke();
  g.fillStyle = "#3ddc84"; g.font = "900 50px Montserrat"; g.fillText("▲", 700, 110);
});
const emBreveTex = () => canvasTex("embreve", 384, 600, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "#1f2f6b"); gr.addColorStop(1, "#0b1030");
  g.fillStyle = gr; g.fillRect(0, 0, 384, 600);
  g.fillStyle = "#f2b632"; g.fillRect(132, 140, 120, 110); g.fillStyle = "#b9774f"; g.fillRect(152, 70, 80, 70); g.fillStyle = "#2b1a12"; g.fillRect(148, 62, 88, 20);
  g.fillStyle = "#ffd400"; g.fillRect(0, 430, 384, 110); g.fillStyle = "#111"; g.font = "900 58px Montserrat"; g.textAlign = "center"; g.fillText("EM BREVE", 192, 490);
  g.font = "800 28px Montserrat"; g.fillText("TER · 21H52", 192, 528);
  g.strokeStyle = "#d8b25a"; g.lineWidth = 10; g.strokeRect(5, 5, 374, 590);
});
const tvTex = (frame: number) => canvasTex("tv" + Math.floor(frame / 15) % 2, 960, 540, (g) => {
  g.fillStyle = "#0d1117"; g.fillRect(0, 0, 960, 540);
  g.fillStyle = "#d8b25a"; g.font = "900 48px Montserrat"; g.textAlign = "left"; g.fillText("PRÉDIO CLAUDE", 40, 70);
  g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(820, 54, 14, 0, 7); g.fill(); g.font = "900 36px Montserrat"; g.fillText("AO VIVO", 845, 68);
  const rows: [string, string, boolean][] = [["Produtor Téo 3D", "Trabalhando agora", true], ["Respostas", "Trabalhando agora", true], ["Revisor (QC)", "1h30 antes do post", false], ["Cartazista", "Trabalhando agora", true], ["Fechamento da Noite", "Intervalo · 23:23", false], ["Pesquisador de Sábado", "Intervalo · dom", false]];
  rows.forEach(([n, s, on], i) => {
    const y = 130 + i * 66;
    g.fillStyle = "#161b24"; g.fillRect(40, y, 880, 54);
    g.fillStyle = on ? (Math.floor(frame / 15) % 2 ? "#3ddc84" : "#2fae68") : "#6b7280"; g.beginPath(); g.arc(72, y + 27, 12, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.font = "800 30px Montserrat"; g.fillText(n, 100, y + 38);
    g.fillStyle = on ? "#3ddc84" : "#9aa3b2"; g.font = "700 26px Montserrat"; g.textAlign = "right"; g.fillText(s, 900, y + 37); g.textAlign = "left";
  });
});
const gameTex = (frame: number) => canvasTex("game" + (Math.floor(frame / 6) % 4), 400, 300, (g) => {
  const k = Math.floor(frame / 6) % 4;
  g.fillStyle = "#1a1040"; g.fillRect(0, 0, 400, 300);
  g.fillStyle = "#3ddc84"; g.fillRect(0, 250, 400, 50);
  for (let i = 0; i < 5; i++) { g.fillStyle = "#ffd54f"; g.beginPath(); g.arc(((i * 90 + k * 20) % 420), 120 + (i % 2) * 40, 10, 0, 7); g.fill(); }
  g.fillStyle = "#ff6b6b"; g.fillRect(80, 190 - (k % 2) * 30, 34, 60);
  g.fillStyle = "#fff"; g.font = "900 28px Montserrat"; g.fillText("NÍVEL 999", 200, 40);
});
const cityTex = () => canvasTex("city", 1024, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#7ec8f5"); gr.addColorStop(1, "#d8f0ff");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const r = rnd(21);
  for (let i = 0; i < 18; i++) {
    const w = 50 + r() * 50, h = 120 + r() * 260, x = i * 58;
    g.fillStyle = ["#e86a2a", "#2f86de", "#f2b632", "#3fa34d", "#e84393", "#8e44ad"][i % 6]; g.fillRect(x, 512 - h, w, h);
    g.fillStyle = "rgba(255,255,255,0.7)"; for (let y = 512 - h + 14; y < 500; y += 28) for (let xx = x + 8; xx < x + w - 10; xx += 18) g.fillRect(xx, y, 9, 13);
  }
  g.fillStyle = "#ffd84a"; g.beginPath(); g.arc(880, 90, 50, 0, 7); g.fill();
});
const clapTex = () => canvasTex("clap", 400, 300, (g) => {
  g.fillStyle = "#151515"; g.fillRect(0, 0, 400, 300);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#fff" : "#151515"; g.beginPath(); g.moveTo(i * 50, 0); g.lineTo(i * 50 + 50, 0); g.lineTo(i * 50 + 30, 60); g.lineTo(i * 50 - 20, 60); g.fill(); }
  g.fillStyle = "#fff"; g.font = "900 40px Montserrat"; g.textAlign = "center"; g.fillText("CENA 1", 200, 150); g.fillText("TAKE 1", 200, 210);
  g.font = "800 28px Montserrat"; g.fillText("DIRETOR: TÉO", 200, 270);
});

// ---------- elenco ----------
const SK = ["#f1c9a5", "#d9a47a", "#a8714a", "#7a4e2d"];
const ag = (top: string, i: number, extra: Partial<R6Look> = {}): R6Look => ({ skin: SK[i % 4], top, pants: ["#22252c", "#2c3e50", "#3b3b45", "#4a3b2c"][i % 4], hair: ["#111", "#2b1a0e", "#4a2b12", "#6b3e1f"][i % 4], hairStyle: (["short", "spiky", "bob", "bun"] as const)[i % 4], lash: i % 4 >= 2, boots: "#2a2a2a", ...extra });
const CAMERA_MAN: R6Look = { skin: "#d9a47a", top: "#2a2a30", pants: "#3a3a44", cap: "#b8282a", hair: "#2b1a0e", pockets: true, boots: "#2a2a2a" };
const RECEP: R6Look = ag("#1f2f6b", 2, { tag: "CLAUDE", hairStyle: "bun" });
const GUEST: R6Look = { skin: "#e3b48f", top: "#e86a9a", pants: "#3a3a44", hair: "#c4502a", hairStyle: "bob", lash: true, boots: "#f4f0e6", stripes: "#f8d0e0" };
const LEAVER: R6Look = { skin: "#8d5a3b", top: "#3fa34d", pants: "#2b3a67", zip: true, hair: "#1a1010", hairStyle: "braids", lash: true, boots: "#3a2a20" };
const A3D = ag("#e07a2e", 1), A3D2 = ag("#2e86de", 0);
const A2D = ag("#8e44ad", 2), A2D2 = ag("#c0392b", 0), AQC = ag("#16a085", 3);
const AEXP = ag("#f1c40f", 0, { hairStyle: "short" });
const ACON = ag("#d35400", 1);
const ARESP = ag("#00b894", 2, { hairStyle: "short", lash: false });
const ACART = ag("#e84393", 3, { hair: "#f5d061" });
const AANA = ag("#6c5ce7", 0, { hairStyle: "spiky" });
const AGAME = ag("#fdcb6e", 1, { hairStyle: "spiky" });
const ASLEEP = ag("#34495e", 2, { hairStyle: "short", lash: false });
const ADIR = ag("#2a2a30", 3, { cap: "#111" });
type CP = { look: R6Look; pos: V3; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; scale?: number; idle?: number; bob?: number };
const C: React.FC<CP> = (p) => <CharR6 lamp={false} beam={false} {...p} idle={p.idle ?? 0} />;
const Phone: React.FC<{ p: V3; r?: V3 }> = ({ p, r = [0, 0, 0] }) => (
  <group position={p} rotation={r}>
    <B s={[0.36, 0.7, 0.06]} p={[0, 0, 0]} c="#151515" rough={0.3} metal={0.4} />
    <mesh position={[0, 0, 0.032]}><planeGeometry args={[0.32, 0.64]} /><meshBasicMaterial color="#5fb8ff" toneMapped={false} /></mesh>
  </group>
);

// ---------- luz ----------
const Sky: React.FC<{ c: string; fog: [number, number] }> = ({ c, fog }) => {
  const { scene, gl } = useThree();
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = new THREE.Color(c);
  scene.fog = new THREE.Fog(c, fog[0], fog[1]);
  return null;
};
const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam.pos);
  const dir = new THREE.Vector3(...cam.look).sub(new THREE.Vector3(...cam.pos)).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(dir, cam.roll ?? 0);
  if (right.lengthSq() > 0) c.up.copy(up);
  c.lookAt(new THREE.Vector3(...cam.look));
  c.fov = cam.fov; c.near = 0.1; c.far = 600;
  c.updateProjectionMatrix();
  return null;
};
const Lights: React.FC<{ at: V3; k?: number; warm?: string; sun?: V3; hemi?: [string, string] }> = ({ at, k = 1, warm = "#fff1dc", sun = [8, 14, 10], hemi = ["#f4f6ff", "#6a5a48"] }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(...at);
  return (
    <>
      <primitive object={tgt} />
      <hemisphereLight args={[hemi[0], hemi[1], 1.05 * k]} />
      <ambientLight intensity={0.25 * k} color="#ffe2b8" />
      <directionalLight position={[at[0] + sun[0], at[1] + sun[1], at[2] + sun[2]]} target={tgt} intensity={2.0 * k} color={warm} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0008} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-camera-near={1} shadow-camera-far={80} />
    </>
  );
};

// ================= CENÁRIOS =================
const FH = 7; // altura do andar (os personagens têm ~3,8)
// ---------- 1. prédio por fora (dia) ----------
const BX = 46, BD = 26, BZ = -24; // largura, profundidade, centro z (frente em z = BZ + BD/2 = -11)
const Tree: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B s={[0.5, 2.2, 0.5]} p={[0, 1.1, 0]} c="#6b4a2b" />
    <mesh position={[0, 3.2, 0]} castShadow><icosahedronGeometry args={[1.7, 0]} /><meshStandardMaterial color="#4f9a46" flatShading roughness={0.9} /></mesh>
    <mesh position={[0.6, 4.1, 0.3]} castShadow><icosahedronGeometry args={[1.1, 0]} /><meshStandardMaterial color="#5fae52" flatShading roughness={0.9} /></mesh>
  </group>
);
const Exterior: React.FC<{ door?: number }> = ({ door = 0 }) => {
  const front = BZ + BD / 2;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial map={pavers()} roughness={1} /></mesh>
      {/* prédio: 6 andares de vidro */}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i}>
          <B s={[BX, FH - 0.4, BD]} p={[0, i * FH + FH / 2, BZ]} c="#ffffff" map={glassTex()} rough={0.2} metal={0.3} cast={false} />
          <B s={[BX + 0.8, 0.4, BD + 0.8]} p={[0, (i + 1) * FH - 0.2, BZ]} c={i === 5 ? GOLD : "#e3e6ea"} metal={i === 5 ? 0.6 : 0} rough={0.35} cast={false} />
        </group>
      ))}
      <B s={[BX + 1, 0.8, BD + 1]} p={[0, 6 * FH + 0.4, BZ]} c="#e3e6ea" cast={false} />
      <B s={[BX * 0.6, 3, BD * 0.6]} p={[0, 6 * FH + 2.3, BZ]} c="#2f5d86" metal={0.5} rough={0.2} cast={false} />
      <B s={[0.4, 10, 0.4]} p={[10, 6 * FH + 8, BZ]} c="#dddddd" cast={false} />
      {/* letreiro e entrada */}
      <B s={[22, 2.6, 0.6]} p={[0, FH + 1.6, front + 0.4]} c="#15171c" cast={false} />
      <Sign p={[0, FH + 1.6, front + 0.72]} s={[21, 2.2]} txt="PRÉDIO CLAUDE" fg="#d8b25a" />
      <B s={[12, 0.4, 4]} p={[0, FH - 1.2, front + 2]} c="#15171c" cast={false} />
      {/* vão da porta: pilares escuros, moldura dourada, hall iluminado lá dentro */}
      {[-1, 1].map((sd) => <B key={"pl" + sd} s={[2.2, FH - 1.6, 1.2]} p={[sd * 4.1, (FH - 1.6) / 2, front + 0.6]} c="#1a1d23" cast={false} />)}
      <B s={[10.4, 0.5, 1.2]} p={[0, FH - 1.85, front + 0.6]} c="#1a1d23" cast={false} />
      <B s={[6.2, 0.15, 0.2]} p={[0, FH - 2.15, front + 1.25]} c={GOLD} metal={0.7} rough={0.3} cast={false} />
      {[-1, 1].map((sd) => <B key={"mf" + sd} s={[0.15, FH - 2.1, 0.2]} p={[sd * 3.0, (FH - 2.1) / 2, front + 1.25]} c={GOLD} metal={0.7} rough={0.3} cast={false} />)}
      <mesh position={[0, (FH - 2.1) / 2, front + 0.05]}><planeGeometry args={[6, FH - 2.1]} /><meshBasicMaterial map={hallTex()} toneMapped={false} /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={"gd" + sd} position={[sd * (1.5 + door * 2.9), (FH - 2.1) / 2, front + 1.05]}>
          <boxGeometry args={[2.9, FH - 2.2, 0.08]} />
          <meshStandardMaterial color="#bfe3ff" roughness={0.05} metalness={0.2} transparent opacity={0.28} depthWrite={false} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => <B key={"dh" + sd} s={[0.08, 1.4, 0.12]} p={[sd * (0.3 + door * 2.9), 2.4, front + 1.12]} c={GOLD} metal={0.7} cast={false} />)}
      <mesh position={[0, 0.03, front + 2.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5, 2]} /><meshStandardMaterial color="#15171c" /></mesh>
      {/* praça: fonte, árvores, postes */}
      <B s={[16, 0.5, 6]} p={[0, 0.25, 14]} c="#cfd3d8" />
      <mesh position={[0, 0.52, 14]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[15, 5]} /><meshStandardMaterial color="#2fb5c9" roughness={0.1} metalness={0.3} /></mesh>
      {[-22, -14, 14, 22].map((x, i) => <Tree key={i} p={[x, 0, 2 + (i % 2) * 6]} s={1.1} />)}
      {[-28, 28].map((x, i) => <Tree key={"b" + i} p={[x, 0, -6]} s={1.3} />)}
      {[-9, 9].map((x) => (
        <group key={x}><B s={[0.3, 6, 0.3]} p={[x, 3, -4]} c="#15171c" /><B s={[1.2, 0.3, 0.6]} p={[x, 6, -4]} c={GOLD} metal={0.6} /></group>
      ))}
    </>
  );
};
// ---------- 2. recepção ----------
const Lobby: React.FC<{ t: number; recepMouth?: number; recepWave?: boolean; guest?: number; leaver?: number; doorOpen?: number }> = ({ t, recepMouth = 0, recepWave = false, guest = -1, leaver = -1, doorOpen = 0 }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial map={marble()} roughness={0.35} metalness={0.05} /></mesh>
    <B s={[40, 0.3, 40]} p={[0, FH + 0.15, 0]} c="#2b2f37" cast={false} />
    {[-2, -1, 0, 1, 2].map((i) => <mesh key={i} position={[i * 6, FH - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.4, 4]} /><meshBasicMaterial color="#fff6e0" toneMapped={false} /></mesh>)}
    {/* parede do fundo com o logo */}
    <B s={[40, FH, 0.4]} p={[0, FH / 2, -14]} c="#1a1d23" cast={false} />
    <B s={[18, 3.2, 0.2]} p={[0, 4.4, -13.7]} c="#15171c" cast={false} />
    <Sign p={[0, 4.6, -13.55]} s={[17, 1.8]} txt="PRÉDIO CLAUDE" />
    <Sign p={[0, 3.3, -13.55]} s={[17, 0.6]} txt="CADA ANDAR, UM NICHO" fg="#c8c8d4" />
    {/* paredes laterais */}
    <B s={[0.4, FH, 40]} p={[-16, FH / 2, 0]} c="#22262e" cast={false} />
    <B s={[0.4, FH, 40]} p={[16, FH / 2, 0]} c="#22262e" cast={false} />
    {/* elevador (parede da esquerda) */}
    <B s={[0.3, 5.4, 5]} p={[-15.7, 2.7, -6]} c={GOLD} metal={0.7} rough={0.3} cast={false} />
    <B s={[0.3, 5.0, 4.4]} p={[-15.55, 2.5, -6]} c="#b8bcc4" metal={0.8} rough={0.25} cast={false} />
    <Sign p={[-15.5, 5.9, -6]} s={[2.4, 0.6]} txt="ELEVADOR" rotY={Math.PI / 2} />
    {/* entrada de vidro (frente) */}
    <mesh position={[0, 4, 26]}><planeGeometry args={[64, 32]} /><meshBasicMaterial map={outsideTex()} toneMapped={false} side={THREE.DoubleSide} /></mesh>
    {[-12, -6, 6, 12].map((x) => (
      <mesh key={x} position={[x, FH / 2, 16]}><boxGeometry args={[5.8, FH, 0.1]} /><meshStandardMaterial color="#cfe8ff" roughness={0.05} metalness={0.1} transparent opacity={0.14} depthWrite={false} /></mesh>
    ))}
    {[-15, -9, -3, 3, 9, 15].map((x) => <B key={"m" + x} s={[0.2, FH, 0.25]} p={[x, FH / 2, 16]} c={GOLD} metal={0.7} rough={0.3} cast={false} />)}
    <B s={[32, 0.3, 0.3]} p={[0, FH - 0.15, 16]} c={GOLD} metal={0.7} rough={0.3} cast={false} />
    <B s={[6.2, 0.3, 0.3]} p={[0, 5.2, 16]} c={GOLD} metal={0.7} rough={0.3} cast={false} />
    {[-1, 1].map((sd) => (
      <mesh key={"d" + sd} position={[sd * (1.5 + doorOpen * 2.8), 2.6, 16.1]}><boxGeometry args={[2.9, 5.2, 0.08]} /><meshStandardMaterial color="#cfe8ff" roughness={0.05} transparent opacity={0.2} depthWrite={false} /></mesh>
    ))}
    {[-1, 1].map((sd) => <B key={"h" + sd} s={[0.08, 1.4, 0.12]} p={[sd * (0.3 + doorOpen * 2.8), 2.4, 16.0]} c={GOLD} metal={0.7} cast={false} />)}
    <Sign p={[0, 6.15, 15.8]} s={[4.4, 0.6]} txt="ENTRADA · SAÍDA" rotY={Math.PI} size={80} />
    <mesh position={[0, 0.02, 14]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5, 3]} /><meshStandardMaterial color="#15171c" roughness={1} /></mesh>
    {/* balcão */}
    <B s={[10, 1.7, 2.2]} p={[0, 0.85, -6]} c="#15171c" rough={0.4} />
    <B s={[10.4, 0.15, 2.6]} p={[0, 1.78, -6]} c={GOLD} metal={0.6} rough={0.3} />
    <Sign p={[0, 1.0, -4.88]} s={[6, 0.7]} txt="RECEPÇÃO" />
    <C look={RECEP} pos={[0, 0, -8]} rotY={0} expr={recepWave ? "happy" : "smile"} mouth={recepMouth} idle={t} armR={recepWave ? -2.6 + Math.sin(t * 9) * 0.35 : 0} />
    <B s={[0.6, 0.4, 0.5]} p={[1.8, 2.05, -6]} c="#22262e" />
    {/* sofás e plantas */}
    {[-11, 11].map((x) => (
      <group key={x}>
        <B s={[2.4, 1.0, 6]} p={[x, 0.5, 4]} c="#7a1f2b" rough={0.9} />
        <B s={[0.6, 1.4, 6]} p={[x + (x > 0 ? 1.2 : -1.2), 1.1, 4]} c="#6a1a24" rough={0.9} />
        <mesh position={[x, 1.2, -1.5]} castShadow><cylinderGeometry args={[0.6, 0.45, 1.2, 12]} /><meshStandardMaterial color="#15171c" /></mesh>
        <mesh position={[x, 2.4, -1.5]} castShadow><icosahedronGeometry args={[1.0, 0]} /><meshStandardMaterial color="#3f8f3f" flatShading /></mesh>
      </group>
    ))}
    {guest >= 0 && (
      <group>
        <C look={GUEST} pos={[0.6, 0, 20.5 - guest * 2.4]} rotY={Math.PI} expr="happy" walk={guest < 3.2 ? t * 5 : null} idle={t} armL={guest >= 3.2 ? -2.6 + Math.sin(t * 9) * 0.3 : 0} />
        <B s={[1.0, 1.3, 0.5]} p={[2.1, 0.75, 20.5 - guest * 2.4]} c="#3a8fd0" />
      </group>
    )}
    {leaver >= 0 && <C look={LEAVER} pos={[-0.4, 0, 10 + leaver * 2.2]} rotY={leaver < 1.4 ? 0 : 0} expr="happy" walk={t * 5} idle={t} armR={-2.6 + Math.sin(t * 9) * 0.3} />}
  </>
);
// ---------- 3. elevador ----------
const Elevator: React.FC<{ floor: number; open?: number }> = ({ floor, open = 0 }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><meshStandardMaterial color="#2b2f37" roughness={0.4} /></mesh>
    <B s={[6, 0.2, 6]} p={[0, 6.6, 0]} c="#e8e4da" e="#fff4dc" ei={0.5} cast={false} />
    <B s={[0.2, 6.6, 6]} p={[-3, 3.3, 0]} c="#b8bcc4" metal={0.8} rough={0.3} cast={false} />
    <B s={[0.2, 6.6, 6]} p={[3, 3.3, 0]} c="#b8bcc4" metal={0.8} rough={0.3} cast={false} />
    <B s={[6, 6.6, 0.2]} p={[0, 3.3, -3]} c="#a8acb4" metal={0.8} rough={0.25} cast={false} />
    <B s={[6, 0.15, 0.25]} p={[0, 1.6, -2.85]} c={GOLD} metal={0.7} />
    {/* portas (atrás da câmera da selfie = +z) */}
    {[-1, 1].map((sd) => <B key={sd} s={[3, 6.4, 0.15]} p={[sd * (1.5 + open * 2.9), 3.2, 3]} c="#c0c4cc" metal={0.8} rough={0.3} cast={false} />)}
    {/* painel */}
    <B s={[0.12, 3.4, 1.4]} p={[2.88, 3.2, -1.4]} c="#15171c" cast={false} />
    <Sign p={[2.8, 4.5, -1.4]} s={[1.1, 0.7]} txt={String(floor)} rotY={-Math.PI / 2} fg="#ff6b3a" bg="#050505" size={300} />
    {[1, 2, 3, 4, 5, 6].map((n) => (
      <group key={n}>
        <mesh position={[2.8, 1.75 + n * 0.36, -1.75]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.13, 20]} /><meshBasicMaterial color={n === floor ? "#ffd400" : n === 2 || n === 3 ? "#555" : "#e8e8e8"} toneMapped={false} /></mesh>
        <Sign p={[2.8, 1.75 + n * 0.36, -1.2]} s={[0.75, 0.3]} txt={n === 2 || n === 3 ? `${n} · LIVRE` : `${n}`} rotY={-Math.PI / 2} fg={n === 2 || n === 3 ? "#9aa3b2" : "#fff"} size={110} />
      </group>
    ))}
  </>
);
// ---------- 4. 6º andar (canal) ----------
const ROOMS = [
  { id: "3d", name: "ESTÚDIO TÉO 3D", x: -16, side: -1, carpet: "#183a3a" },
  { id: "2d", name: "FÁBRICA 2D", x: 0, side: -1, carpet: "#2a2140" },
  { id: "exp", name: "TÉO EXPLICA", x: 16, side: -1, carpet: "#15324a" },
  { id: "conto", name: "SALA DOS CONTOS", x: -16, side: 1, carpet: "#3a2a18" },
  { id: "pub", name: "PUBLICAÇÃO", x: 0, side: 1, carpet: "#1d2a1d" },
  { id: "ana", name: "ANÁLISE & PESQUISA", x: 16, side: 1, carpet: "#2c1d24" },
];
const RW = 14, RD = 11, CW = 3.2; // sala: largura, profundidade; meio-corredor
// centro da sala; frente das salas (vidro) em z = side*CW; fundo em z = side*(CW+RD)
const rc = (id: string) => { const r = ROOMS.find((x) => x.id === id)!; return { x: r.x, z: r.side * (CW + RD / 2), side: r.side, back: r.side * (CW + RD - 0.3) }; };
const Desk: React.FC<{ p: V3; rotY?: number; screen?: THREE.Texture }> = ({ p, rotY = 0, screen }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[3.2, 0.15, 1.6]} p={[0, 1.65, 0]} c="#6b4428" rough={0.6} />
    {[-1.4, 1.4].map((x) => <B key={x} s={[0.12, 1.6, 1.4]} p={[x, 0.8, 0]} c="#15171c" />)}
    <B s={[1.5, 0.95, 0.08]} p={[0, 2.35, -0.4]} c="#15171c" />
    {screen && <mesh position={[0, 2.35, -0.35]}><planeGeometry args={[1.38, 0.82]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>}
    <B s={[0.12, 0.6, 0.12]} p={[0, 1.95, -0.45]} c="#15171c" />
    <B s={[1.2, 0.05, 0.4]} p={[0, 1.75, 0.2]} c="#22262e" />
    <mesh position={[-1.2, 1.82, 0.1]}><cylinderGeometry args={[0.12, 0.1, 0.25, 10]} /><meshStandardMaterial color={GOLD} /></mesh>
  </group>
);
const screenTex = (seed: number) => canvasTex("scr" + seed, 256, 160, (g) => {
  g.fillStyle = "#0f1720"; g.fillRect(0, 0, 256, 160);
  const r = rnd(seed + 3);
  for (let i = 0; i < 9; i++) { g.fillStyle = ["#3ddc84", "#4fc3f7", "#d8b25a", "#ff8a65"][i % 4]; g.fillRect(14, 12 + i * 16, 40 + r() * 170, 7); }
});
const Room: React.FC<{ id: string; t: number; frame: number; o: { mouth?: number; look?: number; pct?: number } }> = ({ id, t, frame, o }) => {
  const r = ROOMS.find((x) => x.id === id)!;
  const c = rc(id);
  const s = r.side; // -1 = norte (agentes olham +z), 1 = sul
  const face = s < 0 ? 0 : Math.PI;
  const back = c.back;
  const wallY = 3.6;
  const wall = (map: THREE.Texture, w = 7, h = 4.2, x = 0) => <Pic p={[c.x + x, wallY, back - s * 0.05]} s={[w, h]} map={map} rotY={s < 0 ? 0 : Math.PI} />;
  return (
    <group>
      <mesh position={[c.x, 0.02, c.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[RW - 1.2, RD - 1.4]} /><meshStandardMaterial color={r.carpet} roughness={1} /></mesh>
      {/* vidro da frente com porta e placa */}
      {[-1, 1].map((sd) => <B key={sd} s={[RW / 2 - 1.6, FH - 0.6, 0.1]} p={[c.x + sd * (RW / 4 + 0.8), (FH - 0.6) / 2, s * CW]} c="#9fd3ff" rough={0.05} op={0.18} cast={false} />)}
      <B s={[RW, 0.5, 0.25]} p={[c.x, 5.6, s * CW]} c="#15171c" cast={false} />
      <Sign p={[c.x, 5.6, s * CW - s * 0.14]} s={[7, 0.45]} txt={r.name} rotY={s < 0 ? 0 : Math.PI} size={60} />
      <Sign p={[c.x, 5.6, s * CW + s * 0.14]} s={[7, 0.45]} txt={r.name} rotY={s < 0 ? Math.PI : 0} size={60} />
      {/* paredes */}
      <B s={[RW, FH, 0.3]} p={[c.x, FH / 2, s * (CW + RD)]} c="#1e2129" cast={false} />
      <B s={[0.3, FH, RD]} p={[c.x - RW / 2, FH / 2, c.z]} c="#1e2129" cast={false} />
      <B s={[0.3, FH, RD]} p={[c.x + RW / 2, FH / 2, c.z]} c="#1e2129" cast={false} />
      {/* luminária pendente */}
      <mesh position={[c.x, FH - 1.2, c.z]}><cylinderGeometry args={[0.3, 0.8, 0.5, 16, 1, true]} /><meshStandardMaterial color="#15171c" side={THREE.DoubleSide} /></mesh>
      <pointLight position={[c.x, FH - 1.6, c.z]} intensity={18} distance={12} decay={1.5} color="#ffd8a0" />
      {id === "3d" && (<>
        {wall(teoRenderTex(o.pct ?? 63), 7.2, 4.5)}
        <Desk p={[c.x - 3, 0, c.z - 0.5]} rotY={face} screen={screenTex(1)} />
        <C look={A3D} pos={[c.x - 3, 0, c.z - 0.5 - s * 1.5]} rotY={face} expr="determined" idle={t} armR={-0.9 + Math.sin(t * 14) * 0.08} armL={-0.9 + Math.cos(t * 13) * 0.08} />
        <Desk p={[c.x + 3.4, 0, c.z + 0.5]} rotY={face} screen={screenTex(2)} />
        <C look={A3D2} pos={[c.x + 3.4, 0, c.z + 0.5 - s * 1.5]} rotY={face} expr="smile" idle={t + 1} armR={-0.9 + Math.sin(t * 12) * 0.08} armL={-0.9} />
      </>)}
      {id === "2d" && (<>
        {wall(storyTex(), 8, 4)}
        <Desk p={[c.x - 3.6, 0, c.z]} rotY={face} screen={screenTex(3)} />
        <C look={A2D} pos={[c.x - 3.6, 0, c.z - s * 1.5]} rotY={face} expr="happy" idle={t} armR={-0.9 + Math.sin(t * 13) * 0.08} armL={-0.9} />
        <Desk p={[c.x, 0, c.z + 1]} rotY={face} screen={screenTex(4)} />
        <C look={A2D2} pos={[c.x, 0, c.z + 1 - s * 1.5]} rotY={face} expr="determined" idle={t + 2} armR={-0.9} armL={-0.9 + Math.sin(t * 15) * 0.08} />
        <Desk p={[c.x + 3.6, 0, c.z]} rotY={face} screen={screenTex(5)} />
        <C look={AQC} pos={[c.x + 3.6, 0, c.z - s * 1.5]} rotY={face} expr="smug" idle={t + 3} armR={-0.9 + Math.sin(t * 11) * 0.08} armL={-0.9} />
      </>)}
      {id === "exp" && (<>
        {wall(explicaTex(), 7.5, 4.6)}
        <C look={AEXP} pos={[c.x + 3.4, 0, back - s * 2.2]} rotY={face - 0.5 + (o.look ?? 0)} expr={o.mouth ? "talk" : "happy"} mouth={o.mouth ?? 0} idle={t} armL={-2.0 + Math.sin(t * 3) * 0.2} armR={o.pct ? -2.3 : 0} />
      </>)}
      {id === "conto" && (<>
        <B s={[6, 5, 0.8]} p={[c.x - 2, 2.5, back - s * 0.3]} c="#4a2b12" />
        {Array.from({ length: 24 }, (_, i) => <B key={i} s={[0.35, 0.9 + (i % 3) * 0.15, 0.6]} p={[c.x - 4.6 + (i % 12) * 0.45, 1.0 + Math.floor(i / 12) * 2.0 + 0.45, back - s * 0.6]} c={["#c0392b", "#2980b9", "#d8b25a", "#27ae60", "#8e44ad", "#ecf0f1"][i % 6]} />)}
        <Sign p={[c.x + 3.5, 4.2, back - s * 0.1]} s={[4, 1.3]} txt="FINAL FELIZ ♥" bg="#f4f0e6" fg="#d35400" rotY={s < 0 ? 0 : Math.PI} glow={false} border="#d35400" />
        <B s={[2.4, 1.2, 2.2]} p={[c.x + 2.8, 0.6, c.z]} c="#7a1f2b" rough={0.9} />
        <C look={ACON} pos={[c.x + 2.8, 0.2, c.z - s * 0.2]} rotY={face} expr="smile" idle={t} armR={-1.4} armL={-1.4} />
        <B s={[1.4, 0.15, 1.0]} p={[c.x + 2.8, 2.25, c.z - s * 1.25]} c="#f4f0e6" r={[-0.5 * s, 0, 0]} />
        <pointLight position={[c.x + 1.2, 3.5, c.z]} intensity={10} distance={8} color="#ffb060" />
      </>)}
      {id === "pub" && (<>
        {wall(commentsTex(Math.floor(frame / 10)), 5, 5, -2.5)}
        <Desk p={[c.x - 2.5, 0, c.z + s * 0.5]} rotY={face} screen={screenTex(6)} />
        <C look={ARESP} pos={[c.x - 2.5, 0, c.z + s * 0.5 - s * 1.5]} rotY={face + (o.look ?? 0)} expr={o.mouth ? "talk" : "determined"} mouth={o.mouth ?? 0} idle={t} armR={-0.9 + Math.sin(t * 16) * 0.1} armL={-0.9 + Math.cos(t * 15) * 0.1} />
        <group position={[c.x + 3.6, 0, c.z]}>
          <B s={[0.12, 3.6, 0.12]} p={[-0.6, 1.8, 0]} c="#6b4428" r={[0, 0, 0.12]} />
          <B s={[0.12, 3.6, 0.12]} p={[0.6, 1.8, 0]} c="#6b4428" r={[0, 0, -0.12]} />
          <Pic p={[0, 2.8, -s * 0.1]} s={[1.6, 2.5]} map={o.pct ? esquiloTex() : emBreveTex()} rotY={s < 0 ? 0 : Math.PI} />
        </group>
        <C look={ACART} pos={[c.x + 1.6, 0, c.z - s * 1.0]} rotY={face + 0.6 * s + (o.look ?? 0)} expr={o.mouth ? "talk" : "happy"} mouth={o.mouth ?? 0} idle={t + 2} armR={-1.6 + Math.sin(t * 6) * 0.25} armL={o.look ? -2.4 : 0} />
      </>)}
      {id === "ana" && (<>
        {wall(chartTex(), 7.5, 4.6)}
        <Desk p={[c.x + 1, 0, c.z]} rotY={face} screen={screenTex(7)} />
        <C look={AANA} pos={[c.x + 1, 0, c.z - s * 1.5]} rotY={face + (o.look ?? 0)} expr={o.look ? "smug" : "determined"} idle={t} armR={-0.9 + Math.sin(t * 13) * 0.08} armL={-0.9} />
      </>)}
    </group>
  );
};
const Canal: React.FC<{ t: number; frame: number; rooms?: string[]; o?: Record<string, { mouth?: number; look?: number; pct?: number }> }> = ({ t, frame, rooms, o = {} }) => {
  const list = rooms ?? ROOMS.map((r) => r.id);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 34]} /><meshStandardMaterial map={planks()} roughness={0.35} metalness={0.1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow><planeGeometry args={[52, 2.6]} /><meshStandardMaterial color="#101215" roughness={0.8} /></mesh>
      <B s={[60, 0.3, 34]} p={[0, FH + 0.15, 0]} c="#2b2f37" cast={false} />
      {[-21, -14, -7, 0, 7, 14, 21].map((x) => <mesh key={x} position={[x, FH - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.5, 0.35]} /><meshBasicMaterial color="#fff6e0" toneMapped={false} /></mesh>)}
      {/* faixa dourada e placa do andar na entrada (oeste) */}
      <B s={[0.3, FH, 2 * CW]} p={[-25, FH / 2, 0]} c="#15171c" cast={false} />
      <Sign p={[-24.8, 4.6, 0]} s={[5.6, 1.0]} txt="6 · MUNDO EM HISTÓRIAS" rotY={Math.PI / 2} size={90} />
      {/* TV no fim do corredor (leste) */}
      <B s={[0.3, FH, 2 * CW]} p={[25, FH / 2, 0]} c="#15171c" cast={false} />
      <B s={[0.2, 3.1, 5.4]} p={[24.8, 3.6, 0]} c="#0f1115" cast={false} />
      <Pic p={[24.68, 3.6, 0]} s={[5.1, 2.87]} map={tvTex(frame)} rotY={-Math.PI / 2} />
      {list.map((id) => <Room key={id} id={id} t={t} frame={frame} o={o[id] ?? {}} />)}
      {/* plantas do corredor */}
      {[-8, 8].map((x) => (
        <group key={x}><mesh position={[x, 0.6, -CW + 0.7]} castShadow><cylinderGeometry args={[0.45, 0.35, 1.2, 12]} /><meshStandardMaterial color="#15171c" /></mesh><mesh position={[x, 1.8, -CW + 0.7]} castShadow><icosahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color="#3f8f3f" flatShading /></mesh></group>
      ))}
    </>
  );
};
const zTex = () => canvasTex("zzz", 256, 256, (g) => { g.font = "900 220px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 24; g.strokeStyle = "#1f2f6b"; g.strokeText("Z", 128, 136); g.fillStyle = "#fff"; g.fillText("Z", 128, 136); });
// ---------- 5. sala de descanso ----------
const Lounge: React.FC<{ t: number; frame: number; awake?: number; sm?: number; scr?: "fina" | "normal" }> = ({ t, frame, awake = 0, sm = 0, scr }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 30]} /><meshStandardMaterial map={planks()} roughness={0.4} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -4]} receiveShadow><planeGeometry args={[12, 8]} /><meshStandardMaterial color="#3b2414" roughness={1} /></mesh>
    <B s={[40, 0.3, 30]} p={[0, FH + 0.15, 0]} c="#2b2f37" cast={false} />
    <B s={[40, FH, 0.3]} p={[0, FH / 2, -10]} c="#2a1e1a" cast={false} />
    <B s={[0.3, FH, 30]} p={[-14, FH / 2, 0]} c="#2a1e1a" cast={false} />
    <B s={[0.3, FH, 30]} p={[14, FH / 2, 0]} c="#2a1e1a" cast={false} />
    <Sign p={[0, 5.6, -9.8]} s={[8, 0.9]} txt="5 · SALA DE DESCANSO" size={90} />
    {/* sofá chique com agente dormindo */}
    <B s={[8, 1.1, 2.6]} p={[-2, 0.55, -7.6]} c="#7a1f2b" rough={0.95} />
    <B s={[8, 1.8, 0.8]} p={[-2, 1.5, -8.7]} c="#6a1a24" rough={0.95} />
    {[-6.2, 2.2].map((x) => <B key={x} s={[0.8, 1.6, 2.6]} p={[x, 0.9, -7.6]} c="#6a1a24" rough={0.95} />)}
    {[-4, -2, 0].map((x) => <B key={x} s={[0.15, 0.15, 2.5]} p={[x, 1.12, -7.6]} c={GOLD} metal={0.6} />)}
    <group position={[-2, 0.5, -7.3]} rotation={[-0.25, 0, 0.12]}>
      <C look={ASLEEP} pos={[0, 0, 0]} rotY={0} expr={awake ? (sm ? "talk" : awake > 1 ? "happy" : "shocked") : "smile"} mouth={sm} idle={t * 0.3} bob={awake ? 0 : Math.sin(t * 1.6) * 0.04} armR={awake > 1 ? -2.6 + Math.sin(t * 9) * 0.3 : scr ? -0.75 : 0} />
      {!awake && <B s={[0.92, 0.26, 0.08]} p={[0, 3.36, 0.47]} c="#2a2a60" cast={false} />}
      {scr && (<group position={[0, 1.95, 0.85]}>
        <B s={[1.1, 0.06, 0.75]} p={[0, 0, 0]} c="#9aa0a8" metal={0.5} rough={0.3} cast={false} />
        <group position={[0, 0.03, -0.36]} rotation={[-0.35, 0, 0]}>
          <B s={[1.1, 0.72, 0.04]} p={[0, 0.36, 0]} c="#9aa0a8" metal={0.5} rough={0.3} cast={false} />
          <Pic p={[0, 0.36, 0.025]} s={[1.0, 0.62]} map={vozTex(scr, Math.floor(frame / 8) % 2)} />
        </group>
      </group>)}
    </group>
    {!awake && [0, 1, 2].map((i) => { const ph = ((t * 0.6 + i / 3) % 1); return <mesh key={i} position={[-1.2 + ph * 1.2, 4.6 + ph * 2.2, -7]}><planeGeometry args={[0.6 + ph * 0.6, 0.6 + ph * 0.6]} /><meshBasicMaterial map={zTex()} transparent opacity={1 - ph * 0.6} depthWrite={false} toneMapped={false} /></mesh>; })}
    {/* luminária de pé dourada */}
    <B s={[0.1, 4.2, 0.1]} p={[3.6, 2.1, -8.2]} c={GOLD} metal={0.6} />
    <mesh position={[3.6, 4.4, -8.2]}><coneGeometry args={[0.7, 0.8, 16, 1, true]} /><meshStandardMaterial color="#f4e8c8" side={THREE.DoubleSide} emissive="#ffd890" emissiveIntensity={0.6} /></mesh>
    <pointLight position={[3.6, 4.0, -8.0]} intensity={14} distance={10} color="#ffc070" />
    {/* máquina de café */}
    <B s={[3.4, 1.7, 1.4]} p={[9.5, 0.85, -8.9]} c="#15171c" />
    <B s={[1.2, 1.6, 0.9]} p={[9.0, 2.5, -9.0]} c="#c0c4cc" metal={0.8} rough={0.25} />
    <mesh position={[10.4, 1.85, -8.7]}><cylinderGeometry args={[0.15, 0.12, 0.3, 12]} /><meshStandardMaterial color="#fff" /></mesh>
    <Sign p={[9.5, 4.2, -9.8]} s={[2.8, 0.7]} txt="CAFÉ" size={110} />
    {/* fliperama + agente jogando */}
    <group position={[-10.5, 0, -2]} rotation={[0, Math.PI / 2, 0]}>
      <B s={[2.0, 4.6, 1.6]} p={[0, 2.3, 0]} c="#6c2bd9" />
      <B s={[2.0, 0.6, 1.0]} p={[0, 2.0, 0.9]} c="#2a1e4a" />
      <Pic p={[0, 3.3, 0.81]} s={[1.6, 1.2]} map={gameTex(frame)} />
      <Sign p={[0, 4.4, 0.81]} s={[1.8, 0.4]} txt="ARCADE" fg="#ffd400" size={70} />
    </group>
    <C look={AGAME} pos={[-7.8, 0, -2]} rotY={-Math.PI / 2} expr="determined" idle={t} armR={-1.2 + Math.sin(t * 20) * 0.12} armL={-1.2 + Math.cos(t * 18) * 0.12} />
    {/* pebolim */}
    <B s={[4, 1.6, 2.4]} p={[6, 0.8, 1]} c="#2f6b3a" />
    {[-1.2, -0.4, 0.4, 1.2].map((x) => <B key={x} s={[0.08, 0.08, 3.4]} p={[6 + x, 1.7, 1]} c="#c0c4cc" metal={0.8} />)}
  </>
);
// ---------- 6. set de filmagem ----------
const Glowish: React.FC = () => <mesh position={[0, 0, -0.5]}><planeGeometry args={[3.2, 2.6]} /><meshBasicMaterial color="#fff6dc" transparent opacity={0.25} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>;
const Studio: React.FC<{ t: number; lights: number; dm?: number }> = ({ t, lights, dm = 0 }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 30]} /><meshStandardMaterial color="#1a1a1e" roughness={0.9} /></mesh>
    <B s={[40, FH, 0.3]} p={[0, FH / 2, -11]} c="#101014" cast={false} />
    {/* fundo pintado da cidade */}
    <Pic p={[0, 3.6, -10.8]} s={[24, 6.4]} map={cityTex()} />
    <B s={[24.4, 0.3, 0.3]} p={[0, 6.9, -10.7]} c="#222" />
    <Sign p={[-12.5, 5.8, -10.6]} s={[5.4, 0.8]} txt="4 · SET DE FILMAGEM" size={80} />
    {/* refletores (acendem um por palavra) */}
    {([[-9, 3], [9, 3], [-10, -5]] as [number, number][]).map(([x, z], i) => {
      const on = lights > i;
      const ry = Math.atan2(x, z + 4);
      return (
        <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
          <B s={[0.12, 4.8, 0.12]} p={[0, 2.4, 0]} c="#222" />
          <group position={[0, 5.0, 0]} rotation={[0.35, 0, 0]}>
            <B s={[2.0, 1.6, 0.6]} p={[0, 0, 0]} c="#151515" />
            <mesh position={[0, 0, -0.31]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.8, 1.4]} /><meshBasicMaterial color={on ? "#fffaf0" : "#333"} toneMapped={false} /></mesh>
            {on && <Glowish />}
          </group>
          {on && <pointLight position={[0, 4.6, -1.2]} intensity={40} distance={22} decay={1.3} color="#fff4e0" />}
        </group>
      );
    })}
    {/* câmera de cinema no tripé */}
    <group position={[4.5, 0, 5]} rotation={[0, 0.5, 0]}>
      {[-1, 0, 1].map((k) => <B key={k} s={[0.1, 3.4, 0.1]} p={[Math.sin(k * 2.1) * 0.6, 1.6, Math.cos(k * 2.1) * 0.6]} c="#222" r={[Math.cos(k * 2.1) * -0.18, 0, Math.sin(k * 2.1) * 0.18]} />)}
      <B s={[1.0, 1.0, 1.8]} p={[0, 3.6, 0]} c="#151515" />
      <mesh position={[0, 3.6, -1.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.35, 0.4, 0.6, 16]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0.4, 4.2, 0.6]}><sphereGeometry args={[0.08, 8, 8]} /><meshBasicMaterial color={lights >= 2 ? "#ff2a2a" : "#400"} toneMapped={false} /></mesh>
    </group>
    {/* cadeira do diretor */}
    <group position={[-5, 0, 4]} rotation={[0, 0.4, 0]}>
      {[-0.7, 0.7].map((x) => <B key={x} s={[0.1, 2.2, 0.1]} p={[x, 1.1, 0]} c="#6b4428" r={[0, 0, x * 0.2]} />)}
      <B s={[1.6, 0.1, 1.0]} p={[0, 1.4, 0]} c="#15171c" />
      <B s={[1.6, 0.7, 0.05]} p={[0, 2.3, -0.45]} c="#15171c" />
      <Sign p={[0, 2.3, -0.42]} s={[1.5, 0.55]} txt="TÉO" fg="#f2b632" bg="#15171c" size={300} />
    </group>
    <C look={ADIR} pos={[-2.5, 0, -3]} rotY={0.4} expr={dm ? "talk" : "happy"} mouth={dm} idle={t} armR={-1.5} />
    <group position={[-1.6, 2.2, -1.9]} rotation={[0, 0.4, 0]}>
      <Pic p={[0, 0, 0]} s={[1.0, 0.75]} map={clapTex()} />
    </group>
    <ambientLight intensity={lights > 0 ? 0.4 : 0.1} />
  </>
);


// ---------- texturas novas da história ----------
const esquiloTex = () => canvasTex("esquilo", 384, 600, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "#1f2f6b"); gr.addColorStop(1, "#0b1030");
  g.fillStyle = gr; g.fillRect(0, 0, 384, 600);
  g.fillStyle = "#f2b632"; g.fillRect(132, 190, 120, 110); g.fillStyle = "#b9774f"; g.fillRect(152, 120, 80, 70); g.fillStyle = "#2b1a12"; g.fillRect(148, 112, 88, 20);
  g.fillStyle = "#a0623a"; g.beginPath(); g.ellipse(150, 110, 16, 26, -0.3, 0, 7); g.ellipse(234, 110, 16, 26, 0.3, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.fillRect(180, 172, 10, 14); g.fillRect(194, 172, 10, 14);
  g.fillStyle = "#a0623a"; g.beginPath(); g.ellipse(290, 230, 34, 80, 0.4, 0, 7); g.fill();
  g.fillStyle = "#ffd400"; g.font = "900 64px Montserrat"; g.textAlign = "center"; g.fillText("TÉO", 192, 380); g.fillText("ESQUILO", 192, 444);
  g.fillStyle = "#ffd400"; g.fillRect(0, 490, 384, 80); g.fillStyle = "#111"; g.font = "900 48px Montserrat"; g.fillText("EM BREVE", 192, 546);
  g.strokeStyle = "#d8b25a"; g.lineWidth = 10; g.strokeRect(5, 5, 374, 590);
});
const vozTex = (m: "fina" | "normal", blink: number) => canvasTex("voz" + m + blink, 500, 310, (g) => {
  g.fillStyle = "#0f1720"; g.fillRect(0, 0, 500, 310);
  g.fillStyle = "#fff"; g.font = "900 44px Montserrat"; g.textAlign = "center"; g.fillText("VOZ DO TÉO", 250, 62);
  const fina = m === "fina";
  g.fillStyle = "#26313f"; g.fillRect(40, 130, 420, 40);
  g.fillStyle = fina ? (blink ? "#ff3b30" : "#ff8a65") : "#3ddc84"; g.fillRect(40, 130, fina ? 420 : 170, 40);
  g.fillStyle = "#fff"; g.fillRect(fina ? 440 : 200, 115, 22, 70);
  g.fillStyle = fina ? "#ff3b30" : "#3ddc84"; g.font = "900 56px Montserrat"; g.fillText(fina ? "FINA ▲▲▲" : "NORMAL ✓", 250, 260);
});
const VozDesk: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Desk p={[0, 0, 0]} rotY={0} screen={screenTex(9)} />
    <Sign p={[0, 1.0, 0.82]} s={[2.6, 0.7]} txt="VOZ DO TÉO" fg="#ffd400" size={120} />
    <B s={[1.1, 0.15, 1.1]} p={[0, 1.1, -1.5]} c="#15171c" />
    <B s={[1.1, 1.4, 0.15]} p={[0, 1.8, -2.05]} c="#15171c" />
    <B s={[0.12, 1.1, 0.12]} p={[0, 0.55, -1.5]} c="#888" metal={0.6} />
  </group>
);

// ================= linha do tempo (história: a voz de esquilo) =================
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; sky?: string; fog?: [number, number]; whip?: boolean; light?: number; shake?: number };
const cine = (t: number, lt: number, d: number, p0: V3, p1: V3, l0: V3, l1: V3, fov = 50, sh = 0.3): Cam => {
  const k = smooth(lt, 0, d); const hh = hand(t, sh);
  const p = lv(p0, p1, k);
  return { pos: [p[0] + hh.x, p[1] + hh.y, p[2]], look: lv(l0, l1, k), fov, roll: hh.r * 0.5 };
};
// câmera de frente para o rosto de quem está em p olhando para r
const faceCam = (t: number, lt: number, p: V3, r: number, d0: number, d1: number, o: { h?: number; side?: number; fov?: number; dur?: number; ly?: number } = {}): Cam => {
  const d = lerp(d0, d1, smooth(lt, 0, o.dur ?? 2));
  const hh = hand(t, 0.4);
  const pos = rot(p, r, (o.side ?? 0.25) + hh.x, (o.h ?? 3.6) + hh.y, d * 1.25);
  return { pos, look: rot(p, r, 0, o.ly ?? 3.4, 0), fov: o.fov ?? 40, roll: hh.r * 0.5 };
};
function shotAt(t: number, frame: number, m: number): S3 {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const DAY = "#bfd9ec";
  const extLight = <Lights at={[0, 2, 0]} sun={[30, 50, 30]} k={1.1} />;
  const inLight = (at: V3, k = 1) => <Lights at={at} k={k * 1.25} sun={[4, 12, 6]} hemi={["#fff4e6", "#7a6a58"]} />;
  const teo = (p: V3, r: number, o: Partial<CP> = {}) => <C look={TEO_R6} pos={p} rotY={r} expr={o.expr ?? "happy"} mouth={o.mouth ?? 0} idle={t} armR={o.armR ?? 0} armL={o.armL ?? 0} walk={o.walk ?? null} bob={o.bob} />;
  const LOB = "#2b2f37", CAN = "#1a1c21", LOU = "#1a1410", STU = "#050507";
  // ---- 0-1: gancho na recepção (0,0 s): Téo em close, apavorado
  const T0: V3 = [0, 0, 4];
  add(0, (lt) => ({ sky: LOB, fog: [30, 80], cam: faceCam(t, lt, T0, 0, 3.0, 2.3, { dur: 2.6, fov: 44 }), node: <><Lobby t={t} />{inLight([0, 2, 4])}{teo(T0, 0, { mouth: say(0), expr: t < W(0, 5) ? "worried" : "shocked", armL: t > W(0, 6) ? -2.5 : 0 })}</> }));
  add(L[1] - 0.05, (lt) => ({ whip: true, sky: LOB, fog: [30, 80], cam: faceCam(t, lt, T0, 0, 2.8, 2.5, { dur: 0.9, fov: 40, h: 3.2 }), node: <><Lobby t={t} />{inLight([0, 2, 4])}{teo(T0, 0, { mouth: say(1), expr: t > L[1] + 0.55 ? "shocked" : "happy", armR: -2.6 + Math.sin(t * 9) * 0.3 })}</> }));
  // ---- 2: o set e o prédio
  add(L[2], (lt) => ({ whip: true, sky: STU, fog: [30, 80], cam: cine(t, lt, 2.4, [0, 4.0, 12], [0, 3.8, 9], [0, 3, -8], [0, 3.2, -8], 58), node: <><Studio t={t} lights={3} />{inLight([0, 2, -4], 0.8)}</> }));
  add(W(2, 7), (lt) => ({ sky: DAY, fog: [80, 260], cam: glide(lt, 2.0, [0, 3.4, 18], [0, 3.6, 13], [0, 9, -6], [0, 16, -6], 56), node: <><Exterior />{extLight}</> }));
  // ---- 3: cada sala, um agente
  add(L[3], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: cine(t, lt, 3.0, [-22, 4.6, 0], [-14, 4.4, 0.4], [-10, 2.4, -9], [6, 2.4, 9], 66), node: <><Canal t={t} frame={frame} />{inLight([-10, 2, 0])}</> }));
  const c2 = rc("2d");
  add(W(3, 7), (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: cine(t, lt, 2.0, [c2.x - 4, 3.9, -0.5], [c2.x + 2, 3.8, -1.2], [c2.x - 3, 2.6, c2.z], [c2.x + 3, 2.8, c2.back], 60), node: <><Canal t={t} frame={frame} rooms={["2d", "3d", "exp", "pub"]} />{inLight([c2.x, 2, c2.z])}</> }));
  // ---- 4: a mesa da VOZ (vazia: pista)
  const c3 = rc("3d");
  add(L[4], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: cine(t, lt, 1.6, [c3.x - 0.2, 3.6, -1.2], [c3.x - 0.2, 3.2, -4.6], [c3.x - 0.2, 1.9, -11], [c3.x - 0.2, 1.7, -11], 50), node: <><Canal t={t} frame={frame} rooms={["3d", "2d"]} />{inLight([c3.x, 2, c3.z])}<VozDesk p={[c3.x - 0.2, 0, -11]} /></> }));
  // ---- 5-6: elevador
  const TE: V3 = [0, 0, -1.2];
  const ELF = Math.min(6, 1 + Math.floor(Math.max(0, t - L[5]) / 0.75));
  add(L[5], (lt) => ({ whip: true, sky: "#111", fog: [20, 60], cam: faceCam(t, lt, TE, 0, 3.4, 3.0, { fov: 52, h: 3.5 }), node: <><Elevator floor={ELF} />{inLight([0, 3, 0], 0.9)}{teo(TE, 0, { mouth: say(5), expr: "worried", bob: Math.abs(Math.sin(t * 8)) * 0.06 })}</> }));
  add(L[6], (lt) => ({ whip: true, sky: "#111", fog: [20, 60], cam: cine(t, lt, 1.6, [0.6, 3.7, 0.6], [1.4, 3.4, 0.2], [2.8, 3.2, -1.4], [2.8, 2.6, -1.4], 52), node: <><Elevator floor={ELF} />{inLight([0, 3, 0], 0.9)}</> }));
  add(W(6, 4), (lt) => ({ sky: "#111", fog: [20, 60], cam: faceCam(t, lt, TE, 0, 2.6, 2.2, { fov: 46 }), node: <><Elevator floor={ELF} />{inLight([0, 3, 0], 0.9)}{teo(TE, 0, { mouth: say(6), expr: "angry", armL: -1.2, armR: -1.2 })}</> }));
  // ---- 7-10: Téo Explica
  const ce = rc("exp");
  const AE: V3 = [ce.x + 3.4, 0, ce.back + 2.2];
  const TX: V3 = [ce.x - 0.5, 0, ce.z + 1.8];
  const rTX = Math.atan2(AE[0] - TX[0], AE[2] - TX[2]);
  const rAE = Math.atan2(TX[0] - AE[0], TX[2] - AE[2]);
  add(L[7], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: cine(t, lt, 2.0, [ce.x - 2, 3.8, -0.4], [ce.x - 0.5, 3.8, -2.6], [ce.x + 2, 3.0, ce.back], [ce.x + 3, 3.2, ce.back], 54), node: <><Canal t={t} frame={frame} rooms={["exp", "2d", "ana"]} o={{ exp: { look: 0.5 * smooth(t, W(7, 4), W(7, 4) + 0.4) + 0.3 } }} />{inLight([ce.x, 2, ce.z])}{teo(TX, rTX, { expr: "worried" })}</> }));
  add(L[8], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: faceCam(t, lt, AE, rAE, 3.4, 2.8, { fov: 44 }), node: <><Canal t={t} frame={frame} rooms={["exp"]} o={{ exp: { look: rAE - (0 - 0.5), mouth: say(8), pct: 1 } }} />{inLight([ce.x, 2, ce.z])}</> }));
  add(L[9] - 0.05, (lt) => ({ whip: true, sky: CAN, fog: [30, 90], shake: 1, cam: faceCam(t, lt, TX, rTX, 3.0, 2.5, { fov: 42, dur: 0.6 }), node: <><Canal t={t} frame={frame} rooms={["exp"]} />{inLight([ce.x, 2, ce.z])}{teo(TX, rTX, { mouth: say(9), expr: "angry", armR: -2.2, armL: -2.2 })}</> }));
  add(L[10], (lt) => ({ sky: CAN, fog: [30, 90], cam: cine(t, lt, 2.2, [ce.x - 4.5, 4.0, -1.5], [ce.x - 3.5, 3.9, -2.5], [ce.x + 1.5, 2.6, ce.back + 1], [ce.x + 2, 2.8, ce.back + 1], 56), node: <><Canal t={t} frame={frame} rooms={["exp"]} o={{ exp: { look: rAE + 0.5, mouth: m * 0.4, pct: 1 } }} />{inLight([ce.x, 2, ce.z])}{teo(TX, rTX, { expr: "worried", armL: -2.9 })}</> }));
  // ---- 11-13: cartazista
  const cp = rc("pub");
  const ACP: V3 = [cp.x + 1.6, 0, cp.z - 1.0];
  const TPb: V3 = [cp.x - 0.8, 0, 1.8];
  add(L[11], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: cine(t, lt, 2.0, [cp.x - 1.5, 3.9, -0.5], [cp.x, 3.8, 1.0], [cp.x + 2, 2.6, cp.z], [cp.x + 3, 2.8, cp.z], 56), node: <><Canal t={t} frame={frame} rooms={["pub", "conto", "ana"]} />{inLight([cp.x, 2, cp.z])}</> }));
  add(L[12], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: faceCam(t, lt, ACP, Math.PI + 0.6 - 0.6, 3.4, 3.0, { fov: 48, side: -0.8 }), node: <><Canal t={t} frame={frame} rooms={["pub"]} o={{ pub: { mouth: say(12), look: -0.6, pct: 1 } }} />{inLight([cp.x, 2, cp.z])}</> }));
  add(W(12, 5), (lt) => ({ sky: CAN, fog: [30, 90], cam: cine(t, lt, 1.4, [cp.x + 3.6, 2.9, cp.z - 4.0], [cp.x + 3.6, 2.85, cp.z - 2.9], [cp.x + 3.6, 2.8, cp.z], [cp.x + 3.6, 2.8, cp.z], 40, 0.2), node: <><Canal t={t} frame={frame} rooms={["pub"]} o={{ pub: { mouth: say(12), look: -0.6, pct: 1 } }} />{inLight([cp.x + 3, 2, cp.z - 2])}</> }));
  add(L[13] - 0.05, (lt) => ({ whip: true, sky: CAN, fog: [30, 90], shake: 1, cam: faceCam(t, lt, TPb, 0.3, 2.7, 2.2, { fov: 40, dur: 0.5 }), node: <><Canal t={t} frame={frame} rooms={["pub"]} o={{ pub: { pct: 1 } }} />{inLight([cp.x, 2, cp.z])}{teo(TPb, 0.3, { mouth: say(13), expr: "shocked", armL: -2.8, armR: -2.8 })}</> }));
  // ---- 14-15: o diretor
  const dirOn = t < L[14] + 0.4 ? 0 : t < L[14] + 0.8 ? 1 : t < L[14] + 1.2 ? 2 : 3;
  add(L[14], (lt) => ({ whip: true, sky: STU, fog: [30, 80], cam: cine(t, lt, 1.5, [0, 3.8, 10], [0, 3.8, 9], [-1, 3.6, -3], [-1.6, 3.4, -3], 60), node: <><Studio t={t} lights={dirOn} /><hemisphereLight args={["#8088a0", "#101010", 0.4 + dirOn * 0.3]} />{dirOn > 0 && <Lights at={[0, 2, -4]} k={dirOn * 0.3} />}</> }));
  add(L[15], (lt) => ({ whip: true, sky: STU, fog: [30, 80], cam: faceCam(t, lt, [-2.5, 0, -3], 0.4, 3.6, 2.8, { fov: 44 }), node: <><Studio t={t} lights={3} dm={say(15)} />{inLight([-2, 2, -3], 0.8)}</> }));
  // ---- 16-19: sala de descanso
  const TL: V3 = [2.2, 0, -5.2];
  add(L[16], (lt) => ({ whip: true, sky: LOU, fog: [30, 80], cam: cine(t, lt, 2.4, [10, 4.2, 10], [5, 4.0, 8], [0, 2, -6], [-3, 2, -7], 58), node: <><Lounge t={t} frame={frame} />{inLight([0, 2, -4], 0.85)}{teo([lerp(6, 2.2, smooth(t - L[16], 0, 1.6)), 0, lerp(2, -5.2, smooth(t - L[16], 0, 1.6))], -2.6, { expr: "worried", walk: t - L[16] < 1.6 ? t * 6 : null })}</> }));
  add(L[17], (lt) => ({ whip: true, sky: LOU, fog: [30, 80], cam: cine(t, lt, 1.4, [-3.2, 4.0, 3.2], [-3.6, 3.9, 2.6], [-8.8, 3.0, -2], [-9.2, 3.2, -2], 46), node: <><Lounge t={t} frame={frame} />{inLight([-8, 2, -2], 0.85)}</> }));
  add(L[18], (lt) => ({ whip: true, sky: LOU, fog: [30, 80], cam: cine(t, lt, 2.2, [1.5, 4.2, 0.5], [0.6, 3.9, -1.2], [-1.5, 2.0, -7.6], [-1.8, 2.0, -7.6], 52), node: <><Lounge t={t} frame={frame} />{inLight([-2, 2, -7], 0.85)}{teo(TL, -2.4, { expr: "worried" })}</> }));
  add(L[19], (lt) => ({ sky: LOU, fog: [30, 80], cam: faceCam(t, lt, TL, -0.9, 2.8, 2.0, { fov: 42, dur: 2.6 }), node: <><Lounge t={t} frame={frame} />{inLight([0, 2, -5], 0.7)}{teo(TL, -0.9, { mouth: say(19), expr: "cry" })}</> }));
  // ---- 20-24: a virada (notebook na barriga)
  const LP: V3 = [-2, 2.45 + 0.5, -6.45];
  add(L[20], (lt) => ({ whip: true, sky: LOU, fog: [30, 80], cam: cine(t, lt, 1.8, [-0.6, 4.6, -2.6], [-1.4, 3.9, -4.3], [-2, 2.5, -7.0], [-2, 2.55, -6.6], 44, 0.25), node: <><Lounge t={t} frame={frame} scr="fina" />{inLight([-2, 2, -6], 0.85)}</> }));
  add(L[21], (lt) => ({ sky: LOU, fog: [30, 80], cam: cine(t, lt, 2.0, [LP[0] + 0.2, LP[1] + 0.5, LP[2] + 2.2], [LP[0] + 0.1, LP[1] + 0.3, LP[2] + 1.4], [LP[0], LP[1] - 0.05, LP[2] - 0.6], [LP[0], LP[1] - 0.05, LP[2] - 0.6], 40, 0.2), node: <><Lounge t={t} frame={frame} scr="fina" />{inLight([-2, 2, -6], 0.85)}</> }));
  add(L[22] - 0.05, (lt) => ({ whip: true, sky: LOU, fog: [30, 80], shake: 1, cam: faceCam(t, lt, TL, -0.9, 2.9, 2.4, { fov: 42, dur: 0.6 }), node: <><Lounge t={t} frame={frame} scr="fina" />{inLight([0, 2, -5], 0.8)}{teo(TL, -0.9, { mouth: say(22), expr: "angry", armR: -1.6 + Math.sin(t * 22) * 0.4, armL: -1.6 + Math.cos(t * 22) * 0.4 })}</> }));
  const clickAt = L[23] + 1.3;
  add(L[23], (lt) => ({ whip: true, sky: LOU, fog: [30, 80], cam: cine(t, lt, 1.6, [-1.0, 4.2, -2.2], [-1.4, 3.9, -3.2], [-2, 3.2, -7.4], [-2, 3.0, -7.2], 44, 0.2), node: <><Lounge t={t} frame={frame} awake={1} sm={say(23)} scr={t < clickAt ? "fina" : "normal"} />{inLight([-2, 2, -6], 0.85)}</> }));
  add(L[24], (lt) => ({ whip: true, sky: LOU, fog: [30, 80], cam: faceCam(t, lt, TL, -0.9, 2.6, 2.1, { fov: 44, dur: 1.2 }), node: <><Lounge t={t} frame={frame} awake={1} scr="normal" />{inLight([0, 2, -5], 0.9)}{teo(TL, -0.9, { mouth: say(24), expr: t > W(24, 1) ? "happy" : "worried", armR: t > W(24, 1) ? -2.8 : -1.0, armL: t > W(24, 1) ? -2.8 : 0, bob: t > W(24, 1) ? Math.abs(Math.sin(t * 9)) * 0.25 : 0 })}</> }));
  // ---- 25-27: gravação
  add(L[25], (lt) => ({ whip: true, sky: STU, fog: [30, 80], cam: cine(t, lt, 1.4, [-1, 4.6, 9], [-0.5, 4.3, 6.5], [1, 2.6, -4], [1, 2.8, -4], 58), node: <><Studio t={t} lights={3} />{inLight([0, 2, -4], 0.8)}{teo([lerp(4, 0.5, smooth(lt, 0, 1.3)), 0, lerp(3, -4, smooth(lt, 0, 1.3))], -2.68, { expr: "happy", walk: lt < 1.3 ? t * 8 : null })}</> }));
  add(L[26], (lt) => ({ whip: true, sky: STU, fog: [30, 80], cam: faceCam(t, lt, [-2.5, 0, -3], 0.4, 3.0, 2.5, { fov: 44, dur: 0.8 }), node: <><Studio t={t} lights={3} dm={say(26)} />{inLight([-2, 2, -3], 0.8)}</> }));
  const TF: V3 = [0.5, 0, -4];
  add(L[27], (lt) => ({ sky: STU, fog: [30, 80], cam: cine(t, lt, 2.0, [4.2, 3.8, 4.5], [3.0, 3.6, 2.6], [0.5, 3.0, -4], [0.5, 3.1, -4], 46, 0.2), node: <><Studio t={t} lights={3} />{inLight([0, 2, -4], 0.8)}{teo(TF, 0.5, { mouth: say(27), expr: "happy", armR: -2.6 + Math.sin(t * 9) * 0.3 })}</> }));
  // ---- 28: fecho (alguém acorda ele)
  add(L[28], (lt) => ({ whip: true, sky: LOU, fog: [30, 80], cam: cine(t, lt, 2.6, [-5, 4.6, 0], [-4.5, 4.4, -1], [-1.5, 2.8, -7.3], [-1.5, 2.9, -7.3], 52), node: <><Lounge t={t} frame={frame} awake={2} />{inLight([-2, 2, -6], 0.9)}<C look={A3D} pos={[0.6, 0, -5.6]} rotY={-2.2} expr="happy" idle={t} armR={-1.6} /><mesh position={[0.05, 2.1, -6.0]}><cylinderGeometry args={[0.15, 0.12, 0.3, 12]} /><meshStandardMaterial color="#fff" /></mesh></> }));
  // ---- 29: o cartaz guardado
  add(L[29], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: cine(t, lt, 2.8, [cp.x + 1.2, 3.6, 1.2], [cp.x + 2.4, 3.3, 3.6], [cp.x + 3, 2.7, cp.z], [cp.x + 3.4, 2.8, cp.z], 50), node: <><Canal t={t} frame={frame} rooms={["pub"]} o={{ pub: { pct: 1, look: -0.6 } }} />{inLight([cp.x + 2, 2, cp.z - 1])}</> }));
  // ---- 30: TV ao vivo + link na bio
  const TV: V3 = [21.2, 0, -1.6];
  add(L[30], (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: cine(t, lt, 2.6, [14, 3.8, 0.3], [20.5, 3.7, 0], [24.6, 3.6, 0], [24.6, 3.6, 0], 52), node: <><Canal t={t} frame={frame} rooms={["exp", "ana"]} />{inLight([20, 2, 0])}</> }));
  add(W(30, 8) - 0.1, (lt) => ({ whip: true, sky: CAN, fog: [30, 90], cam: faceCam(t, lt, TV, -Math.PI / 2 + 0.15, 5.2, 4.6, { fov: 50, ly: 3.3, side: 0.9, h: 3.4, dur: 2.5 }), node: <><Canal t={t} frame={frame} rooms={["exp", "ana"]} />{inLight([20, 2, 0])}{teo(TV, -Math.PI / 2 + 0.15, { mouth: say(30), expr: "happy", armR: -1.3, armL: -2.0 + Math.sin(t * 9) * 0.3 })}</> }));
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  return { ...r, kind: "3d", whip: r.whip && t - cur[0] < 0.2, light: t - cur[0] } as S3;
}

// ================= camadas 2D =================
// relógio da gravação: FALTAM mm:ss (tempo da história, encurtado)
const CLOCK: [number, number][] = [];
const clockKeys = () => {
  if (CLOCK.length) return CLOCK;
  CLOCK.push([0, 600], [L[9], 480], [L[15], 300], [L[19], 60], [L[24], 30], [L[27], 1]);
  return CLOCK;
};
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  const K = clockKeys();
  if (t >= L[28]) return null;
  let s = K[K.length - 1][1];
  for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t < K[i + 1][0]) {
    const span = K[i + 1][0] - K[i][0];
    const k = (t - K[i][0]) / span;
    s = K[i][1] - Math.min(K[i][1] - K[i + 1][1], k * 14 + (k > 0.85 ? (k - 0.85) / 0.15 * (K[i][1] - K[i + 1][1] - 14) : 0));
  }
  if (t >= K[K.length - 1][0]) s = 1;
  s = Math.max(1, Math.floor(s));
  const mm = String(Math.floor(s / 60)).padStart(2, "0"), ss = String(s % 60).padStart(2, "0");
  const big = 1 - smooth(t, 2.4, 3.0);
  const done = t >= L[27];
  const red = s <= 60 && !done;
  const pulse = red ? 1 + 0.06 * Math.abs(Math.sin(t * 6)) : 1;
  const col = done ? "#3ddc84" : red ? "#ff3b30" : "#ffd400";
  return (
    <AbsoluteFill style={{ alignItems: "center", top: lerp(110, 250, big) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(10,10,16,0.82)", border: `${lerp(6, 9, big)}px solid ${col}`, borderRadius: 26, padding: "10px 30px", fontFamily: "Montserrat", fontWeight: 900, color: "#fff", fontSize: lerp(54, 96, big), transform: `scale(${pulse}) rotate(-1.5deg)` }}>
        <span style={{ fontSize: lerp(34, 56, big), color: col }}>{done ? "GRAVADO!" : "FALTAM"}</span><span style={{ color: col }}>{mm}:{ss}</span>
      </div>
    </AbsoluteFill>
  );
};
const PLACES: [number, string][] = [];
const placeList = () => {
  if (PLACES.length) return PLACES;
  PLACES.push([L[2], "4º ANDAR · SET"], [W(2, 7), "PRÉDIO CLAUDE"], [L[3], "6º ANDAR · CANAL"], [L[5], "ELEVADOR"], [L[7], "6º · TÉO EXPLICA"], [L[11], "6º · PUBLICAÇÃO"], [L[14], "4º ANDAR · SET"], [L[16], "5º ANDAR · DESCANSO"], [L[25], "4º ANDAR · SET"], [L[28], "5º ANDAR · DESCANSO"], [L[29], "6º · PUBLICAÇÃO"], [L[30], "TV AO VIVO"], [W(30, 8) - 0.1, ""]);
  return PLACES;
};
const Place: React.FC<{ t: number }> = ({ t }) => {
  let cur: [number, string] | null = null;
  for (const p of placeList()) if (t >= p[0]) cur = p;
  if (!cur || !cur[1]) return null;
  const k = smooth(t - cur[0], 0, 0.25);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 1560, left: 60, transform: `translateX(${(1 - k) * -80}px) rotate(-2deg)`, opacity: k, display: "flex", alignItems: "center", gap: 14, background: "#fff", color: "#111", padding: "10px 24px 10px 16px", borderRadius: 20, fontFamily: "Montserrat", fontWeight: 900, fontSize: 36, boxShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
        <div style={{ width: 26, height: 26, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: "#e1306c", border: "5px solid #b8104c" }} />{cur[1]}
      </div>
    </AbsoluteFill>
  );
};
const LINK_AT = () => W(30, 8) - 0.1;
const LinkBio: React.FC<{ t: number }> = ({ t }) => {
  if (t < LINK_AT()) return null;
  const k = smooth(t, LINK_AT(), LINK_AT() + 0.25);
  const bounce = Math.abs(Math.sin((t - LINK_AT()) * 6)) * 24;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 170 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 132, color: "#ffd400", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `translateY(${-bounce}px) scale(${0.6 + 0.4 * k})`, opacity: k, textAlign: "center", lineHeight: 1 }}>
        ▲<br />LINK NA BIO
      </div>
    </AbsoluteFill>
  );
};
// legenda: UMA palavra por vez; falas da voz de esquilo em rosa
const HOT = /minutos|voz|esquilo|oi|gente|set|prédio|claude|sala|agente|vídeos|sexto|elevador|devagar|explica|vinte|oito|pior|cartaz|não|todos|cinco|descanso|videogame|ontem|fim|notebook|barriga|dedo|botão|acorda|mal|voltou|gravar|gravando|segundo|segunda|lembrança|vivo|link|bio/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : Math.min(lineEnd, w.s + 0.9);
  if (t >= end) return null;
  if (t >= LINK_AT()) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, "").replace(/\.\.\.$/, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const quem = (timing.quem as string[])[w.line];
  const col = quem === "teoz" ? "#ff7ac8" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 560, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 110 : 132, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Vlog20261221: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 30;
  const mouth = (amp as number[])[frame] ?? 0;
  const s3 = shotAt(t, frame, mouth);
  const whipK = s3.whip ? 1 - smooth(Number(s3.light ?? 0), 0, 0.2) : 0;
  const sh = s3.shake ? (1 - smooth(Number(s3.light ?? 0), 0, 0.5)) * 18 : 0;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ filter: whipK > 0 ? `blur(${whipK * 22}px)` : undefined, transform: `translate(${whipK * 120 + Math.sin(t * 60) * sh}px, ${Math.cos(t * 53) * sh}px) scale(${1 + whipK * 0.08 + (sh ? 0.03 : 0)})` }}>
        <ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
          <Sky c={s3.sky ?? "#1a1c21"} fog={s3.fog ?? [30, 90]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.35) 100%)" }} />
      <Place t={t} />
      <Countdown t={t} />
      <LinkBio t={t} />
      <Caption t={t} />
    </AbsoluteFill>
  );
};

// capa (sem legenda nem interface): Téo apavorado em close na recepção
export const Vlog20261221Capa: React.FC = () => {
  const T0: V3 = [0, 0, 4];
  const cam = faceCam(0.3, 0, T0, 0, 3.6, 3.6, { fov: 46, h: 3.3, ly: 3.75 });
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <Sky c="#2b2f37" fog={[30, 80]} />
        <CamRig cam={cam} />
        <Lobby t={0.3} />
        <Lights at={[0, 2, 4]} k={1.25} sun={[4, 12, 6]} hemi={["#fff4e6", "#7a6a58"]} />
        <C look={TEO_R6} pos={T0} rotY={0} expr="shocked" mouth={0.7} armL={-2.5} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
