// E SE…? "E Se Eu Perseguisse a Meia-Noite?" (30/12/2026, 17:52). MODELO 2: TEO_R6 narrador e protagonista; vizinho JORGE (divida_parts), sem fala.
// Base: EseBuraco.tsx. Pele fixa (flatSkin) em todo o elenco.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6, CharR6 } from "../CharR6";
import timing from "./ese_meia_timing.json";
import amp from "./ese_meia_amp.json";
import { Cam, smooth, glide, cu, shake, B, Cyl, Label, Glow, Sky, CamRig, canvasTex, CP } from "./trem_parts";
import { Sun, JORGE } from "./divida_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
const END = 2.6;
export const ESEMEIA_FRAMES = Math.ceil((TOTAL + END) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
const PI = Math.PI;
const NIGHT = "#0d1838";
const DAY = "#8ec4f0";
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; sky?: string; fog?: [number, number]; glow?: string };
type SE = { kind: "end"; t: number };
type Shot = S3 | SE;
const V = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
const C: React.FC<CP> = (p) => <CharR6 lamp={false} flatSkin {...p} idle={p.idle ?? 0} />;

// ================= texturas =================
const clockTex = (hh: string, mm: string, ss: string) =>
  canvasTex("clk" + hh + mm + ss, 512, 512, (g) => {
    g.fillStyle = "#111318"; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#1c2230"; g.fillRect(16, 16, 480, 480);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#c8d0e0"; g.font = "900 58px Montserrat, sans-serif"; g.fillText("31/12", 256, 110);
    g.fillStyle = hh === "00" ? "#3fd16b" : "#ff4a3a"; g.font = "900 170px Montserrat, sans-serif"; g.fillText(`${hh}:${mm}`, 256, 270);
    g.fillStyle = "#ffd400"; g.font = "900 96px Montserrat, sans-serif"; g.fillText(`:${ss}`, 256, 410);
  });
const cityTex = () =>
  canvasTex("citynight", 512, 512, (g) => {
    g.fillStyle = "#2a3048"; g.fillRect(0, 0, 512, 512);
    let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 20; y < 500; y += 46) for (let x = 20; x < 500; x += 52) { g.fillStyle = r() > 0.45 ? (r() > 0.5 ? "#ffd27a" : "#ffe9b0") : "#1a1f30"; g.fillRect(x, y, 30, 28); }
  });
const sandTex = () =>
  canvasTex("sand", 512, 512, (g) => {
    g.fillStyle = "#c8b48a"; g.fillRect(0, 0, 512, 512);
    let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2200; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(80,60,30,0.15)"; g.fillRect(r() * 512, r() * 512, 3, 3); }
  });
const P = {
  sa: [[-80, 10], [-60, 11], [-35, -6], [-39, -22], [-57, -38], [-68, -55], [-75, -42], [-71, -18], [-81, -5]],
  na: [[-165, 65], [-140, 70], [-95, 72], [-62, 55], [-75, 40], [-81, 25], [-97, 18], [-105, 22], [-118, 33], [-125, 48], [-150, 60]],
  af: [[-17, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [32, -28], [20, -35], [12, -18], [9, 4], [-8, 5]],
  eu: [[-10, 36], [-9, 44], [0, 50], [10, 55], [25, 70], [60, 72], [100, 77], [140, 72], [170, 66], [160, 58], [142, 52], [130, 42], [122, 30], [108, 20], [105, 9], [98, 8], [92, 22], [80, 12], [73, 20], [57, 25], [48, 30], [36, 36], [28, 40], [15, 40]],
  au: [[113, -22], [130, -12], [142, -11], [153, -27], [146, -38], [135, -34], [115, -34]],
  gl: [[-55, 60], [-20, 70], [-25, 82], [-60, 82], [-70, 76]],
};
const globeTex = () =>
  canvasTex("globeMeia", 2048, 1024, (g) => {
    const X = (lon: number) => ((lon + 180) / 360) * 2048, Y = (lat: number) => ((90 - lat) / 180) * 1024;
    g.fillStyle = "#2a7cd0"; g.fillRect(0, 0, 2048, 1024);
    const poly = (pts: number[][], c: string) => { g.beginPath(); pts.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = "#1d3a1a"; g.lineWidth = 4; g.stroke(); };
    poly(P.sa, "#4fae4a"); poly(P.na, "#5aa848"); poly(P.af, "#c8a85a"); poly(P.eu, "#5aa848"); poly(P.au, "#d0a050"); poly(P.gl, "#eef4f8");
    g.fillStyle = "#eef4f8"; g.fillRect(0, Y(-72), 2048, 1024 - Y(-72));
  });
// mapa do Pacífico (ilhas + linha da data + régua)
const mapTex = (k: number) =>
  canvasTex("mapaPac" + Math.round(k * 10), 1024, 1024, (g) => {
    const gr = g.createLinearGradient(0, 0, 1024, 1024); gr.addColorStop(0, "#2ec4c4"); gr.addColorStop(1, "#1a9ab8");
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; for (let i = 0; i < 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
    // linha da data (tracejada)
    g.setLineDash([30, 22]); g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.beginPath(); g.moveTo(520, 0); g.lineTo(520, 1024); g.stroke(); g.setLineDash([]);
    const isl = (x: number, y: number, w: number, h: number) => { g.fillStyle = "#e8d28a"; g.beginPath(); g.ellipse(x, y, w + 10, h + 10, 0.2, 0, 2 * PI); g.fill(); g.fillStyle = "#3f9a3a"; g.beginPath(); g.ellipse(x, y, w, h, 0.2, 0, 2 * PI); g.fill(); };
    isl(330, 470, 90, 46); isl(720, 560, 60, 30);
    g.textAlign = "center"; g.textBaseline = "middle";
    const txt = (s: string, x: number, y: number, c: string, sz: number) => { g.font = `900 ${sz}px Montserrat, sans-serif`; g.lineWidth = sz * 0.22; g.strokeStyle = "#0a0a14"; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
    txt("SAMOA", 330, 370, "#ffd400", 64);
    txt("SAMOA", 730, 650, "#ffffff", 56); txt("AMERICANA", 730, 710, "#ffffff", 56);
    txt("LINHA DA DATA", 520, 120, "#ffffff", 44);
    if (k > 0) {
      const x0 = 330, x1 = 330 + (720 - 330) * k, y0 = 820;
      g.strokeStyle = "#ffd400"; g.lineWidth = 14; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke();
      [x0, x1].forEach((x) => { g.beginPath(); g.moveTo(x, y0 - 30); g.lineTo(x, y0 + 30); g.stroke(); });
      if (k > 0.95) txt("150 km", 525, 900, "#ffd400", 88);
    }
  });
const calTex = (top: string, dia: string, mes: string, cor: string) =>
  canvasTex("cal" + top + dia + mes, 384, 448, (g) => {
    g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, 384, 448);
    g.fillStyle = cor; g.fillRect(0, 0, 384, 110);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#fff"; g.font = "900 44px Montserrat, sans-serif"; g.fillText(top, 192, 58);
    g.fillStyle = "#1a1a1a"; g.font = "900 190px Montserrat, sans-serif"; g.fillText(dia, 192, 255);
    g.fillStyle = cor; g.font = "900 56px Montserrat, sans-serif"; g.fillText(mes, 192, 395);
  });

// ================= peças =================
// chapéu de festa cônico listrado (centro ≥ topo da cabeça + metade da altura)
const Hat: React.FC<{ pos: [number, number, number]; rotY?: number; bob?: number; tilt?: number; c?: string; droop?: number; hy?: number }> = ({ pos, rotY = 0, bob = 0, tilt = -0.12, c = "#e8306a", droop = 0, hy = 0 }) => (
  <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]}>
    <group position={[0.05, 4.5 + hy - droop * 0.2, -0.05]} rotation={[tilt - droop * 0.4, 0, -0.18 - droop * 0.9]}>
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[0, -0.3 + k * 0.3, 0]}><cylinderGeometry args={[0.36 - (k + 1) * 0.12 + 0.002, 0.36 - k * 0.12, 0.3, 18]} /><meshStandardMaterial color={k % 2 ? "#ffd400" : c} roughness={0.6} /></mesh>
      ))}
      <mesh position={[0, 0.48, 0]}><sphereGeometry args={[0.12, 12, 10]} /><meshStandardMaterial color="#ffffff" roughness={0.8} /></mesh>
    </group>
  </group>
);
// língua-de-sogra (na mão)
const Horn: React.FC<{ p: [number, number, number]; k: number; rotY?: number }> = ({ p, k, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, 0, 0.15]} r={0.06} h={0.3} c="#ffd400" rot={[PI / 2, 0, 0]} />
    <mesh position={[0, 0, 0.3 + 0.45 * k]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.9 * k + 0.01, 10]} /><meshStandardMaterial color="#2a9ad8" /></mesh>
  </group>
);
const Confetti: React.FC<{ t: number; t0: number; at: [number, number, number]; n?: number }> = ({ t, t0, at, n = 60 }) => {
  const k = t - t0;
  if (k < 0) return null;
  const cols = ["#ff3b6a", "#ffd400", "#3fd16b", "#3aa8ff", "#ff8a2a", "#c86aff"];
  return <group position={at}>{Array.from({ length: n }, (_, i) => { const x = ((i * 37) % 80) / 10 - 4, z = ((i * 53) % 40) / 10 - 2; const y = 7 - ((k * (1.3 + (i % 5) * 0.2) + (i % 7) * 0.5) % 7.5); return <B key={i} s={[0.14, 0.02, 0.09]} p={[x + Math.sin(k * 3 + i) * 0.3, y, z]} r={[k * 4 + i, k * 3 + i * 0.7, 0]} c={cols[i % 6]} cast={false} />; })}</group>;
};
// fogos SÓ como pontinhos de luz bem longe no horizonte (crescem e somem devagar, sem piscar)
const FarFireworks: React.FC<{ t: number; z?: number; y?: number }> = ({ t, z = -120, y = 18 }) => (
  <group>{[0, 1, 2, 3].map((b) => {
    const per = 2.4, ph = ((t + b * 0.6) % per) / per; const cx = -30 + b * 20, cy = y + (b % 2) * 8;
    const col = ["#ffd400", "#ff5a8a", "#6ad8ff", "#9aff6a"][b];
    const o = Math.sin(ph * PI) * 0.8;
    return <group key={b}>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * PI; const r = 1 + ph * 5; return <Glow key={i} p={[cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]} s={1.6} c={col} o={o} />; })}</group>;
  })}</group>
);
const Stars: React.FC<{ z?: number; y?: number }> = ({ z = -150, y = 40 }) => <>{Array.from({ length: 50 }, (_, i) => <Glow key={i} p={[((i * 53) % 160) - 80, y + ((i * 31) % 70) - 30, z]} s={0.9} c="#fff" o={0.7} />)}</>;
// relógio de parede num poste
const ClockPost: React.FC<{ p: [number, number, number]; tex: THREE.Texture; s?: number }> = ({ p, tex, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 2.2, 0]} r={0.1} h={4.4} c="#2a2a30" metal={0.6} />
    <B s={[2.3, 2.3, 0.25]} p={[0, 5.4, 0]} c="#2a2a30" metal={0.5} />
    <mesh position={[0, 5.4, 0.14]}><planeGeometry args={[2.1, 2.1]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
  </group>
);
// laje da cidade à noite
const Laje: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#8a8a90" roughness={1} /></mesh>
    {[[0, -6, 24, 0.5], [-12, 0, 0.5, 12], [12, 0, 0.5, 12]].map(([x, z, w, d], i) => <B key={i} s={[w, 1.1, d]} p={[x, 0.55, z]} c="#b0aca4" />)}
    <B s={[1.6, 1.2, 1.6]} p={[-5, 0.6, -3.5]} c="#5a6a8a" />
    <Cyl p={[5.5, 1.0, -4]} r={0.9} h={2} c="#3a7ad8" />
    {/* varal de lampadinhas */}
    {Array.from({ length: 14 }, (_, i) => <Glow key={i} p={[-7 + i * 1.1, 4.6 - Math.sin((i / 13) * PI) * 0.6, -5.5]} s={0.55} c={["#ffd27a", "#ff7aa8", "#7ad8ff"][i % 3]} o={0.9} />)}
    {/* prédios em volta */}
    {[[-22, -30, 10, 26], [-8, -40, 9, 34], [6, -34, 10, 22], [20, -42, 12, 38], [32, -26, 8, 18], [-34, -22, 8, 16]].map(([x, z, w, h], i) => (
      <mesh key={i} position={[x, h / 2 - 8, z]}><boxGeometry args={[w, h, w]} /><meshStandardMaterial map={cityTex()} emissive="#ffffff" emissiveMap={cityTex()} emissiveIntensity={0.55} /></mesh>
    ))}
    <Stars />
    <FarFireworks t={t} z={-110} y={22} />
  </group>
);
// globo com a faixa escura da meia-noite (band: ângulo da faixa em rad)
const Globe: React.FC<{ p: [number, number, number]; r: number; rotY: number; band: number; eq?: number; plane?: number; pins?: number }> = ({ p, r, rotY, band, eq = 0, plane = -1, pins = 0 }) => (
  <group position={p} rotation={[0.18, 0, 0]}>
    <mesh rotation={[0, rotY, 0]}><sphereGeometry args={[r, 64, 48]} /><meshStandardMaterial map={globeTex()} roughness={0.7} /></mesh>
    <mesh rotation={[0, band, 0]}><sphereGeometry args={[r * 1.012, 48, 32, -0.22, 0.44]} /><meshBasicMaterial color="#050818" transparent opacity={0.82} depthWrite={false} /></mesh>
    {eq > 0 && <mesh rotation={[PI / 2, 0, 0]}><torusGeometry args={[r * 1.02, r * 0.012 + r * 0.01 * eq, 8, 96]} /><meshBasicMaterial color="#ffd400" toneMapped={false} /></mesh>}
    {plane >= 0 && (
      <group position={[-Math.cos(band + plane) * r * 1.15, r * 0.12, Math.sin(band + plane) * r * 1.15]} rotation={[0, band + plane - PI / 2, 0]} scale={2.2}>
        <B s={[0.9, 0.18, 0.18]} p={[0, 0, 0]} c="#f4f4f4" cast={false} />
        <B s={[0.16, 0.04, 0.8]} p={[0, 0, 0]} c="#3a7ad8" cast={false} />
        <B s={[0.12, 0.25, 0.04]} p={[-0.4, 0.12, 0]} c="#3a7ad8" cast={false} />
      </group>
    )}
    {pins > 0 && [[2, -157], [-14, -170]].map(([lat, lon], i) => {
      const a = (lat * PI) / 180, ph = ((lon + 180) * PI) / 180; const d = new THREE.Vector3(-Math.cos(ph) * Math.cos(a), Math.sin(a), Math.sin(ph) * Math.cos(a));
      const k = smooth(pins, i * 0.5, i * 0.5 + 0.3);
      return <group key={i} rotation={[0, rotY, 0]}><mesh position={[d.x * r * 1.06, d.y * r * 1.06, d.z * r * 1.06]} scale={k + 0.001}><sphereGeometry args={[r * 0.07, 12, 10]} /><meshBasicMaterial color={i ? "#ff3b30" : "#3fd16b"} toneMapped={false} /></mesh></group>;
    })}
  </group>
);
// avião comum (fuselagem ao longo de x)
const Jet: React.FC<{ p: [number, number, number]; ry?: number; s?: number }> = ({ p, ry = 0, s = 1 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <Cyl p={[0, 0, 0]} r={0.55} h={7} c="#f4f6fa" rot={[0, 0, PI / 2]} />
    <mesh position={[3.6, 0, 0]} scale={[1.3, 1, 1]}><sphereGeometry args={[0.55, 18, 14]} /><meshStandardMaterial color="#f4f6fa" /></mesh>
    <mesh position={[-3.8, 0.1, 0]} rotation={[0, 0, PI / 2]}><coneGeometry args={[0.55, 1.2, 18]} /><meshStandardMaterial color="#f4f6fa" /></mesh>
    <B s={[1.6, 0.12, 7.4]} p={[0.2, -0.2, 0]} c="#dde2ea" r={[0, 0.35, 0]} />
    <B s={[1.0, 1.5, 0.12]} p={[-3.6, 0.9, 0]} c="#3a7ad8" />
    <B s={[0.8, 0.1, 2.6]} p={[-3.6, 0.2, 0]} c="#dde2ea" />
    <B s={[6.6, 0.12, 0.02]} p={[0, 0.05, 0.56]} c="#3a7ad8" cast={false} />
    {Array.from({ length: 10 }, (_, i) => <B key={i} s={[0.18, 0.16, 0.02]} p={[-2.6 + i * 0.55, 0.25, 0.56]} c="#ffe9a0" e="#ffd27a" ei={0.8} cast={false} />)}
    {[-1.8, 1.8].map((z) => <Cyl key={z} p={[0.6, -0.55, z]} r={0.28} h={1.0} c="#9aa0a8" rot={[0, 0, PI / 2]} metal={0.5} />)}
  </group>
);
// Concorde: fuselagem fina, nariz pontudo, asa em delta
const Concorde: React.FC<{ p: [number, number, number]; ry?: number; s?: number }> = ({ p, ry = 0, s = 1 }) => {
  const wing = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(2.4, 0); sh.lineTo(-2.6, 3.0); sh.lineTo(-3.2, 3.0); sh.lineTo(-3.2, -3.0); sh.lineTo(-2.6, -3.0); sh.lineTo(2.4, 0); return new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }); }, []);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <Cyl p={[0, 0, 0]} r={0.36} h={8} c="#f8f8fa" rot={[0, 0, PI / 2]} />
      <mesh position={[5.0, -0.05, 0]} rotation={[0, 0, -PI / 2 - 0.05]}><coneGeometry args={[0.36, 2.2, 18]} /><meshStandardMaterial color="#f8f8fa" /></mesh>
      <mesh position={[-4.3, 0, 0]} rotation={[0, 0, PI / 2]}><coneGeometry args={[0.36, 0.7, 18]} /><meshStandardMaterial color="#e8e8ec" /></mesh>
      <mesh geometry={wing} rotation={[PI / 2, 0, 0]} position={[0, -0.25, 0]}><meshStandardMaterial color="#eceef2" /></mesh>
      <mesh position={[-3.4, 1.0, 0]}><boxGeometry args={[1.6, 1.6, 0.08]} /><meshStandardMaterial color="#1f2f6b" /></mesh>
      {[-1.2, 1.2].map((z) => <B key={z} s={[2.0, 0.35, 0.7]} p={[-2.2, -0.45, z]} c="#b8bcc4" metal={0.4} />)}
      {Array.from({ length: 9 }, (_, i) => <B key={i} s={[0.12, 0.1, 0.02]} p={[-1.8 + i * 0.5, 0.15, 0.37]} c="#22324f" cast={false} />)}
    </group>
  );
};
// aviãozinho de hélice
const Prop: React.FC<{ p: [number, number, number]; t: number; ry?: number }> = ({ p, t, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0, 0]} r={0.45} h={4} c="#f4f0e6" rot={[0, 0, PI / 2]} />
    <mesh position={[2.1, 0, 0]} rotation={[0, 0, -PI / 2]}><coneGeometry args={[0.45, 0.6, 16]} /><meshStandardMaterial color="#d8302a" /></mesh>
    <group position={[2.45, 0, 0]} rotation={[t * 40, 0, 0]}><B s={[0.06, 2.0, 0.16]} p={[0, 0, 0]} c="#2a2a30" /></group>
    <B s={[1.0, 0.1, 5.6]} p={[0.4, 0.35, 0]} c="#d8302a" />
    <B s={[0.7, 1.0, 0.1]} p={[-1.9, 0.5, 0]} c="#d8302a" />
    <B s={[0.5, 0.08, 1.8]} p={[-1.9, 0.1, 0]} c="#f4f0e6" />
    {Array.from({ length: 4 }, (_, i) => <B key={i} s={[0.3, 0.22, 0.02]} p={[-1.0 + i * 0.6, 0.15, 0.46]} c="#8ac8f0" cast={false} />)}
  </group>
);
const Palm: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {Array.from({ length: 6 }, (_, i) => <B key={i} s={[0.45, 1.05, 0.45]} p={[i * 0.12, 0.5 + i * 1.0, 0]} r={[0, 0, -0.08]} c={i % 2 ? "#7a5634" : "#8a6640"} />)}
    {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 2 * PI; return <B key={i} s={[2.6, 0.12, 0.6]} p={[0.7 + Math.cos(a) * 1.2, 6.1 - 0.3, Math.sin(a) * 1.2]} r={[0, -a, -0.35]} c="#2f8a3a" />; })}
  </group>
);
// praia à noite
const Beach: React.FC<{ t: number; fw?: boolean }> = ({ t, fw = true }) => (
  <group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 4]} receiveShadow><planeGeometry args={[80, 30]} /><meshStandardMaterial map={sandTex()} roughness={1} /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.05, -60]}><planeGeometry args={[300, 100]} /><meshStandardMaterial color="#173a6a" roughness={0.3} metalness={0.3} /></mesh>
    {Array.from({ length: 16 }, (_, i) => <B key={i} s={[1.6, 0.03, 0.1]} p={[((i * 37) % 40) - 20 + Math.sin(t + i) * 0.3, 0.0, -11 - ((i * 13) % 20)]} c="#cfe6ff" cast={false} />)}
    <Palm p={[-6.5, 0, -4]} s={1.1} /><Palm p={[7, 0, -6]} s={0.9} />
    {/* moon */}
    <Glow p={[18, 30, -120]} s={16} c="#fff6d8" o={0.9} />
    <Stars />
    {fw && <FarFireworks t={t} z={-130} y={16} />}
  </group>
);

// ================= planos =================
function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const moon = (at: [number, number, number], span = 20) => <Sun at={at} span={span} c="#cdd8ff" i={1.6} hemi={["#6a7ab8", "#2a2418", 0.9]} />;
  const TP = V(0, 0, 0);
  const G = V(0, 40, -40);
  const globeBg = <><ambientLight intensity={0.55} /><directionalLight position={[10, 50, -10]} intensity={2.3} /><Stars z={-100} y={40} /></>;

  // 0: GANCHO — Téo de chapéu na laje à noite, relógio 23:59:59
  add(0, (lt) => ({ sky: NIGHT, fog: [60, 220], cam: glide(lt, 2.0, [0.6, 4.0, 11.0], [0.3, 3.9, 9.4], [-0.3, 3.4, 0], [-0.3, 3.5, 0], 46), node: <><Laje t={t} />{moon([0, 0, 0], 14)}<pointLight position={[2, 5, 5]} intensity={30} distance={14} color="#ffd8a0" /><C look={TEO_R6} pos={[0.5, 0, 0]} rotY={0.1} expr="happy" mouth={say(0)} idle={t} armR={-0.6 + Math.sin(t * 6) * 0.1} /><Hat pos={[0.5, 0, 0]} rotY={0.1} /><ClockPost p={[-1.6, 0, -2.5]} tex={clockTex("23", "59", "59")} s={0.85} /></> }));
  // 1: muita gente acha — globo, faixa da meia-noite e aviãozinho atrás; MITO
  add(L[1], (lt) => ({ sky: "#0b1530", fog: [200, 600], cam: glide(lt, 2.4, [0, 40.5, -2], [0, 40.3, -5], [0, 40, -40], [0, 40, -40], 50), node: <><Globe p={G} r={7.5} rotY={0.6} band={2.3 - lt * 0.5} plane={0.4} />{globeBg}<Label p={[3.6, 45.6, -31]} rotY={-0.2} txt="MITO" bg="#d8201a" fg="#fff" s={[3.0 * smooth(lt, 0.9, 1.1) + 0.001, 1.1]} size={130} glow /><Label p={[-0.5, 43.0, -31]} txt="MEIA-NOITE" bg="#050818" fg="#ffd400" s={[4.2, 0.9]} size={110} glow /></> }));
  // 2: Mas no equador… 1.670 km/h — faixa acelera, linha do equador, = A TERRA GIRANDO
  add(L[2], (lt) => ({ sky: "#0b1530", fog: [200, 600], flash: lt < 0.07 ? 0.45 : 0, cam: glide(lt, 4.0, [0, 40.4, -6], [0, 40.1, -12], [0, 39.6, -40], [0, 39.6, -40], 50), node: <><Globe p={G} r={7.5} rotY={0.6 + lt * 0.15} band={2.4 - lt * 0.38} eq={smooth(lt, 0.3, 0.8)} />{globeBg}<Label p={[0, 45.0, -31]} txt="= A TERRA GIRANDO" bg="#ffd400" fg="#111" s={[5.6 * smooth(lt, W(2, 6) - L[2], W(2, 6) - L[2] + 0.25) + 0.001, 1.0]} size={110} glow /><Label p={[4.2, 41.2, -31]} txt="EQUADOR" bg="#111" fg="#ffd400" s={[2.6 * smooth(lt, 0.4, 0.7) + 0.001, 0.8]} size={110} glow /></> }));
  // 3: avião comum faz uns 900 — Téo de chapéu na janela da cabine
  const CAB = V(0, 0, 0);
  const cabin = (look: number) => <>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 30]} /><meshStandardMaterial color="#3a4a6a" roughness={1} /></mesh>
    <B s={[0.2, 5, 30]} p={[-2.6, 2.5, 0]} c="#e8e6e0" />
    <B s={[0.2, 5, 30]} p={[2.9, 2.5, 0]} c="#e8e6e0" />
    <B s={[6, 0.2, 30]} p={[0, 5, 0]} c="#f4f2ec" />
    {[-6, -2, 2, 6].map((z) => <group key={z}><mesh position={[-2.48, 3.1, z]} rotation={[0, PI / 2, 0]}><circleGeometry args={[0.55, 24]} /><meshBasicMaterial color={look > 0 ? "#05081a" : "#1a2a5a"} /></mesh><mesh position={[-2.47, 3.1, z]} rotation={[0, PI / 2, 0]}><ringGeometry args={[0.55, 0.7, 24]} /><meshStandardMaterial color="#c8c4bc" /></mesh></group>)}
    {[-6, -2, 2, 7].map((z) => <group key={z}>{[-1.6, -0.6, 1.4].map((x) => <group key={x}><B s={[0.9, 0.8, 0.9]} p={[x, 0.9, z + 0.3]} c="#2a4a8a" /><B s={[0.9, 1.7, 0.25]} p={[x, 1.75, z + 0.8]} c="#2f56a0" /><B s={[0.7, 0.3, 0.12]} p={[x, 2.45, z + 0.86]} c="#f4f4f4" cast={false} /></group>)}</group>)}
    <pointLight position={[0, 4.6, 0]} intensity={20} distance={14} color="#fff4e0" /><ambientLight intensity={0.7} />
  </>;
  add(L[3], (lt) => ({ sky: "#202838", fog: [10, 40], cam: cu(lt, 2.0, [-1.2, 0, 4.4], 0.3, 1.95, 3.4, 40), node: <>{cabin(1)}<C look={TEO_R6} pos={[-1.2, 0, 4.4]} rotY={0.3} expr="determined" idle={t} armL={-1.5} /><Hat pos={[-1.2, 0, 4.4]} rotY={0.3} /></> }));
  // 4: ficou pra trás — de fora: a faixa escura passa o avião
  add(L[4], (lt) => {
    const bx = 14 - lt * 26;
    return { sky: "#1a2a5a", fog: [40, 200], cam: glide(lt, 1.0, [4, 3, 16], [3.4, 2.6, 14.5], [0, 0, 0], [-1, 0, 0], 46), node: <><Jet p={[-0.5 * lt, 0, 0]} ry={PI} s={1} /><mesh position={[bx, 0, -2]}><boxGeometry args={[6, 30, 0.2]} /><meshBasicMaterial color="#050818" transparent opacity={0.85} /></mesh><Label p={[bx, 3.2, -1.7]} txt="MEIA-NOITE" bg="#050818" fg="#ffd400" s={[4.4, 0.9]} size={110} glow /><Stars z={-60} y={6} /><ambientLight intensity={0.7} /><directionalLight position={[5, 10, 10]} intensity={1.8} /></> };
  });
  // 5: o Concorde fazia 2.180 — passa em câmera lenta
  add(L[5], (lt) => ({ sky: "#22346a", fog: [60, 300], flash: Math.abs(lt - 0.05) < 0.05 ? 0.3 : 0, cam: { pos: [6 - lt * 3.6 + 4 - lt * 0.8, 3.2 + lt * 0.3, 30 - lt * 1.5], look: [6 - lt * 3.6 - 0.5, 0, 0], fov: 44 }, node: <><Concorde p={[6 - lt * 3.6, 0, 0]} ry={PI} s={1.0} /><Stars z={-80} y={8} /><ambientLight intensity={0.8} /><directionalLight position={[5, 10, 10]} intensity={2.0} />{Array.from({ length: 10 }, (_, i) => <B key={i} s={[2.5, 0.04, 0.04]} p={[((i * 7 + lt * 40) % 30) - 10, ((i * 13) % 9) - 4, -3 - (i % 3)]} c="#9ab8ff" cast={false} />)}</> }));
  // 6: aposentado em 2003 — hangar, placa, Téo de chapéu murcho
  const HG = V(0, 0, 0);
  add(L[6], (lt) => ({ sky: "#1a1c22", fog: [20, 70], cam: glide(lt, 1.7, [0.5, 4.6, 18], [0.2, 4.3, 16.2], [-0.4, 3.0, 0], [-0.4, 3.0, 0], 46), node: <>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#5a5c62" roughness={0.9} /></mesh>
    <B s={[40, 14, 0.4]} p={[0, 7, -8]} c="#3a3e48" metal={0.3} />
    {[-12, -4, 4, 12].map((x) => <B key={x} s={[0.3, 14, 0.5]} p={[x, 7, -7.6]} c="#2a2c34" metal={0.5} />)}
    <Concorde p={[1.5, 2.2, -3]} ry={PI - 0.25} s={0.9} />
    {[[-1.5, -2], [3.5, -4]].map(([x, z], i) => <B key={i} s={[0.2, 2.0, 0.2]} p={[x, 1.0, z]} c="#2a2a30" />)}
    <group position={[0.9, 0, 3.4]} rotation={[0, -0.15, 0]}><B s={[0.12, 1.5, 0.12]} p={[-1.1, 0.75, 0]} c="#555" /><B s={[0.12, 1.5, 0.12]} p={[1.1, 0.75, 0]} c="#555" /><Label p={[0, 1.3, 0.08]} txt="APOSENTADO · 2003" bg="#d8201a" fg="#fff" s={[3.4, 0.9]} size={100} glow /></group>
    <C look={TEO_R6} pos={[-1.7, 0, 3.6]} rotY={0.3} expr="worried" idle={t} /><Hat pos={[-1.7, 0, 3.6]} rotY={0.3} droop={smooth(lt, 0.3, 1.0)} />
    <pointLight position={[0, 9, 3]} intensity={60} distance={22} color="#fff0d0" /><ambientLight intensity={0.5} /><Sun at={HG} span={14} i={1.2} />
  </> }));
  // 7: Mas existe um atalho — troca forte de cor: mapa turquesa, Téo aponta
  add(L[7], (lt) => ({ sky: "#6ad8e8", fog: [40, 200], flash: lt < 0.07 ? 0.5 : 0, cam: glide(lt, 1.2, [3.2, 4.2, 11.5], [2.6, 4.0, 10.2], [-0.8, 3.4, 0], [-0.8, 3.4, 0], 46), node: <>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#e8d8b0" roughness={1} /></mesh>
    <group position={[-3.4, 0, -2]}><B s={[5.6, 5.6, 0.2]} p={[0, 3.6, 0]} c="#3a2a1a" /><mesh position={[0, 3.6, 0.11]}><planeGeometry args={[5.3, 5.3]} /><meshStandardMaterial map={mapTex(0)} roughness={0.8} /></mesh><B s={[0.2, 1, 0.2]} p={[-2, 0.5, 0]} c="#3a2a1a" /><B s={[0.2, 1, 0.2]} p={[2, 0.5, 0]} c="#3a2a1a" /></group>
    <C look={TEO_R6} pos={[1.4, 0, 1]} rotY={-0.5} expr="happy" idle={t} armL={-2.4} /><Hat pos={[1.4, 0, 1]} rotY={-0.5} />
    <Sun at={[0, 0, 0]} span={14} />
    <Label p={[0.2, 6.4, 0.6]} txt="ATALHO" bg="#ffd400" fg="#111" s={[3.0 * smooth(lt, 0.2, 0.4) + 0.001, 0.9]} size={120} glow />
  </> }));
  // 8: Samoa e Samoa Americana: 150 km — mapa de perto, régua cresce
  add(L[8], (lt) => ({ sky: "#1a9ab8", fog: [40, 200], cam: glide(lt, 3.0, [0, 0.3, 13.2], [0, 0.1, 11.8], [0, 0.2, 0], [0, 0, 0], 44), node: <><mesh><planeGeometry args={[7, 7]} /><meshBasicMaterial map={mapTex(Math.round(smooth(lt, W(8, 4) - L[8], W(8, 6) - L[8] + 0.4) * 10) / 10)} toneMapped={false} /></mesh></> }));
  // 9: e 24 horas de diferença — dois calendários
  add(L[9], (lt) => ({ sky: "#f4ead8", fog: [20, 80], cam: glide(lt, 1.9, [0, 3.4, 17.5], [0, 3.4, 15.8], [0, 3.4, 0], [0, 3.4, 0], 44), node: <>
    <B s={[20, 10, 0.3]} p={[0, 4, -0.4]} c="#e8dcc4" />
    <mesh position={[-1.9, 3.1, 0]}><planeGeometry args={[3.0, 3.5]} /><meshStandardMaterial map={calTex("SAMOA", "1", "JANEIRO", "#2a8a4a")} /></mesh>
    <mesh position={[1.9, 3.1, 0]}><planeGeometry args={[3.0, 3.5]} /><meshStandardMaterial map={calTex("S. AMERICANA", "31", "DEZEMBRO", "#d8302a")} /></mesh>
    <Label p={[0, 6.0, 0.2]} txt="24 h" bg="#111" fg="#ffd400" s={[4.2 * smooth(lt, 0.5, 0.75) + 0.001, 1.8]} size={130} glow />
    <pointLight position={[0, 4, 5]} intensity={30} distance={14} color="#fff4e0" /><ambientLight intensity={0.9} />
  </> }));
  // 10: passei a virada em Samoa — praia noturna, Téo e Jorge de chapéu, confete
  const TB = V(-1.6, 0, 1.2), JB = V(1.8, 0, 0.6);
  add(L[10], (lt) => ({ sky: NIGHT, fog: [60, 260], cam: glide(lt, 1.4, [0.4, 4.2, 12], [0.2, 3.9, 10.8], [0, 3.0, 0], [0, 3.1, 0], 46), node: <><Beach t={t} />{moon([0, 0, 0], 14)}<pointLight position={[0, 5, 6]} intensity={30} distance={16} color="#ffd8a0" /><C look={TEO_R6} pos={TB} rotY={0.3} expr="happy" idle={t} armR={-2.7 + Math.sin(t * 8) * 0.2} armL={-2.7 + Math.cos(t * 8) * 0.2} bob={Math.abs(Math.sin(t * 7)) * 0.2} /><Hat pos={TB} rotY={0.3} bob={Math.abs(Math.sin(t * 7)) * 0.2} /><C look={JORGE} pos={JB} rotY={-0.3} expr="happy" idle={t + 1} armR={-2.5} /><Hat pos={JB} rotY={-0.3} c="#3aa8ff" hy={-0.22} /><Confetti t={t} t0={L[10]} at={[0, 0, 1]} /></> }));
  // 11: voo de 45 min — aviãozinho de hélice sobre o mar (de dia)
  add(L[11], (lt) => ({ sky: "#8ecff4", fog: [60, 260], cam: glide(lt, 2.1, [5, 3.4, 11], [3.6, 3.0, 10], [0.5, 0.4, 0], [-0.5, 0.3, 0], 46), node: <><mesh rotation={[-PI / 2, 0, 0]} position={[0, -8, 0]}><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#1e8ad0" roughness={0.3} metalness={0.2} /></mesh>{Array.from({ length: 30 }, (_, i) => <B key={i} s={[1.4, 0.04, 0.12]} p={[((i * 37) % 60) - 30 + lt * 3, -7.96, -((i * 23) % 50) + 6]} c="#e8f6ff" cast={false} />)}<Prop p={[-lt * 0.6, Math.sin(t * 2) * 0.1, 0]} t={t} ry={PI} />{[[-8, 2, -14], [7, 3, -18], [-2, 4, -24]].map(([x, y, z], i) => <group key={i} position={[x - lt, y, z]}><mesh><sphereGeometry args={[1.6, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh><mesh position={[1.6, -0.3, 0]}><sphereGeometry args={[1.2, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh></group>)}<Sun at={[0, 0, 0]} span={20} /></> }));
  add(W(11, 4), (lt) => ({ sky: "#202838", fog: [10, 40], cam: cu(lt, 1.2, [-1.2, 0.25, 4.4], 0.35, 2.3, 3.0, 40), node: <>{cabin(0)}<B s={[1.2, 1.3, 1.1]} p={[-1.2, 0.65, 4.2]} c="#2a4a8a" /><B s={[1.2, 2.2, 0.3]} p={[-1.2, 1.6, 3.6]} c="#2f56a0" /><C look={JORGE} pos={[-1.2, 0.25, 4.4]} rotY={0.35} expr="neutral" sit={1} idle={0} headTilt={0.45} /><Label p={[0.4, 4.3, 4.8]} txt="Zzz" bg="#ffffff" fg="#1f2f6b" s={[1.4, 0.7]} size={110} glow /></> }));
  // 12: e cheguei no dia 31 — calendário 1/1 riscado → 31/12 (V10 em overlay) + Téo boquiaberto
  add(L[12], (lt) => ({ sky: "#f4ead8", fog: [20, 80], cam: glide(lt, 1.7, [0.2, 3.4, 12.5], [0, 3.4, 11.2], [0, 3.0, 0], [0, 3.1, 0], 44), node: <>
    <B s={[20, 10, 0.3]} p={[0, 4, -1.4]} c="#e8dcc4" />
    <mesh position={[-1.7, 3.4, -1.2]}><planeGeometry args={[2.4, 2.8]} /><meshStandardMaterial map={calTex("S. AMERICANA", "31", "DEZEMBRO", "#d8302a")} /></mesh>
    <C look={TEO_R6} pos={[1.2, 0, 0.6]} rotY={-0.3} expr="shocked" idle={t} armR={-2.0} armL={-2.0} /><Hat pos={[1.2, 0, 0.6]} rotY={-0.3} />
    <pointLight position={[0, 4, 5]} intensity={30} distance={14} color="#fff4e0" /><ambientLight intensity={0.9} />
  </> }));
  // 13: a virada leva ~25 h. A última é aqui — globo com 2 alfinetes
  add(L[13], (lt) => ({ sky: "#0b1530", fog: [200, 600], cam: glide(lt, 3.6, [0, 40.6, -3], [0, 40.4, -7], [0, 40, -40], [0, 40, -40], 50), node: <><Globe p={G} r={7.5} rotY={1.3 + lt * 0.04} band={1.47 + lt * 0.04} pins={lt} />{globeBg}<Label p={[3.2, 43.6, -31]} txt="KIRITIMATI · 1º" bg="#2a8a4a" fg="#fff" s={[5.4 * smooth(lt, 0.0, 0.3) + 0.001, 1.0]} size={100} glow /><Label p={[0, 38.0, -31]} txt="SAMOA AMERICANA · ÚLTIMA" bg="#d8201a" fg="#fff" s={[7.2 * smooth(lt, W(13, 9) - L[13], W(13, 9) - L[13] + 0.3) + 0.001, 0.9]} size={100} glow /></> }));
  // 14: pra sempre não dá. mas duas vezes, dá! — praia da Samoa Americana, relógio vira 00:00
  const TA = V(-1.4, 0, 1.4), JA = V(2.0, 0, 0.4), CK = W(14, 4);
  add(L[14], (lt) => {
    const jump = t > CK ? Math.max(0, Math.sin((t - CK) * 7)) * 0.9 : 0;
    return { sky: NIGHT, fog: [60, 260], cam: glide(lt, 2.4, [0.6, 4.4, 12.5], [0.2, 4.0, 11.0], [0, 3.2, 0], [0, 3.3, 0], 46), node: <><Beach t={t} />{moon([0, 0, 0], 14)}<pointLight position={[0, 5, 6]} intensity={30} distance={16} color="#ffd8a0" /><ClockPost p={[0.3, 0, -4]} tex={t > CK ? clockTex("00", "00", "00") : clockTex("23", "59", "59")} s={0.8} /><C look={TEO_R6} pos={[TA[0], jump, TA[2]]} rotY={0.3} expr={t > CK ? "happy" : "smile"} idle={t} armR={t > CK ? -2.8 : -0.5} armL={t > CK ? -2.8 : -0.4} /><Hat pos={TA} rotY={0.3} bob={jump} /><C look={JORGE} pos={JA} rotY={-0.4} expr={t > CK ? "happy" : "neutral"} idle={t + 1} armR={-1.6} /><Hat pos={JA} rotY={-0.4} c="#3aa8ff" hy={-0.22} /><Horn p={[JA[0] - 0.35, 3.25, JA[2] + 0.5]} rotY={-0.4} k={t > CK ? Math.abs(Math.sin((t - CK) * 5)) : 0} /><Confetti t={t} t0={CK} at={[0, 0, 1]} /></> };
  });
  // 15: manda pra quem… — Téo de frente acenando, Jorge atrás
  add(L[15], (lt) => ({ sky: NIGHT, fog: [60, 260], cam: glide(lt, 2.4, [0.3, 3.9, 9.6], [0.1, 3.8, 8.4], [0, 3.3, 0], [0, 3.4, 0], 44), node: <><Beach t={t} />{moon([0, 0, 0], 14)}<pointLight position={[0, 5, 6]} intensity={30} distance={16} color="#ffd8a0" /><C look={TEO_R6} pos={[0, 0, 0]} rotY={0} expr="happy" mouth={say(15)} idle={t} armR={-2.9 + Math.sin(t * 9) * 0.35} /><Hat pos={[0, 0, 0]} tilt={-0.25} /><C look={JORGE} pos={[2.4, 0, -2.6]} rotY={-0.3} expr="happy" idle={t + 1} armR={-2.6 + Math.sin(t * 8) * 0.3} /><Hat pos={[2.4, 0, -2.6]} rotY={-0.3} c="#3aa8ff" hy={-0.22} /><Confetti t={t} t0={L[15] - 2} at={[0, 0, 1]} n={40} /></> }));
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}

// ================= HUD com números grandes =================
type HK = { t: number; a?: string; v?: (s: number) => string; dir?: 1 | -1 | 0; col?: string; vs?: boolean };
const fmt = (n: number) => n.toLocaleString("pt-BR");
const HUDK: HK[] = [
  { t: 0, a: "31/12", v: () => "23:59:59", dir: 0 },
  { t: L[1], a: "PLANO", v: () => "VOAR ATRÁS", dir: 0 },
  { t: L[2], a: "MEIA-NOITE", v: (s) => `${fmt(Math.round(1670 * smooth(s, 0.1, 0.9)))} km/h`, dir: 1 },
  { t: L[3], vs: true },
  { t: L[5], vs: true },
  { t: L[6], a: "CONCORDE", v: () => "2003", dir: -1 },
  { t: L[7] },
  { t: L[8], a: "DISTÂNCIA", v: (s) => `${Math.round(150 * smooth(s, 0.4, 1.6))} km`, dir: 0 },
  { t: L[9], a: "DIFERENÇA", v: () => "24 h", dir: 1 },
  { t: L[10], a: "SAMOA · 1/1", v: () => "00:00", dir: 0, col: "#3fd16b" },
  { t: L[11], a: "VOO", v: (s) => `${Math.round(45 * smooth(s, 0.2, 1.8))} min`, dir: 0 },
  { t: L[12], a: "CHEGADA", v: () => "31/12", dir: -1 },
  { t: L[13], a: "A VIRADA DURA", v: (s) => `~${Math.round(25 * smooth(s, 0.2, 1.4))} h`, dir: 1 },
  { t: L[14], a: "VIRADAS", v: () => "1", dir: 0 },
  { t: W(14, 4), a: "VIRADAS", v: () => "2", dir: 1 },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK | null = null;
  for (const h of HUDK) if (t >= h.t) k = h;
  if (!k) return null;
  const since = t - k.t;
  const pop = 1 + 0.22 * (1 - smooth(since, 0, 0.2));
  if (k.vs) {
    const teo = t >= L[5] ? Math.round(900 + 1280 * smooth(t - L[5], 0.3, 1.4)) : 900;
    const up = teo > 1670;
    const tc = t < L[4] ? "#ffd400" : up ? "#3fd16b" : "#ff4a3a";
    const box = (a: string, v: string, c: string, arrow: string) => (
      <div style={{ padding: "10px 22px", background: "rgba(10,10,16,0.82)", border: `6px solid ${c}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", minWidth: 330 }}>
        <div style={{ fontSize: 30, color: "#c8c8d4", letterSpacing: 2 }}>{a}</div>
        <div style={{ fontSize: 60, lineHeight: 1 }}>{v} <span style={{ color: c }}>{arrow}</span></div>
        <div style={{ fontSize: 26, color: "#c8c8d4" }}>km/h</div>
      </div>
    );
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", top: 130, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, alignItems: "center", transform: `scale(${pop})` }}>
          {box(t >= L[5] ? "TÉO (CONCORDE)" : "TÉO (AVIÃO)", fmt(teo), tc, t < L[4] ? "" : up ? "▲" : "▼")}
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 56, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>x</div>
          {box("MEIA-NOITE", "1.670", "#ffd400", "")}
        </div>
        {since < 0.45 && <div style={{ position: "absolute", top: 100, left: 780, fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-10deg) scale(${0.8 + since})`, opacity: 1 - since * 2.2 }}>POF!</div>}
      </AbsoluteFill>
    );
  }
  if (!k.a) return null;
  const col = k.col ?? (k.dir === -1 ? "#ff4a3a" : k.dir === 1 ? "#3fd16b" : "#ffd400");
  const val = k.v!(since);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "12px 34px", background: "rgba(10,10,16,0.8)", border: `6px solid ${col}`, borderRadius: 20, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${pop})` }}>
          <div style={{ fontSize: 32, color: "#c8c8d4", letterSpacing: 2 }}>{k.a}</div>
          <div style={{ fontSize: 78, lineHeight: 1 }}>{val} {k.dir ? <span style={{ color: col }}>{k.dir > 0 ? "▲" : "▼"}</span> : null}</div>
        </div>
      </div>
      {since < 0.45 && <div style={{ position: "absolute", top: 110, left: 760, fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-10deg) scale(${0.8 + since})`, opacity: 1 - since * 2.2 }}>POF!</div>}
    </AbsoluteFill>
  );
};
// texto grande do gancho (0,0 s)
const HookText: React.FC<{ t: number }> = ({ t }) => {
  if (t >= L[1]) return null;
  const k = smooth(t, 0, 0.12);
  return (
    <AbsoluteFill style={{ top: 360, alignItems: "center" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: "#ffd400", textAlign: "center", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${0.85 + 0.15 * k}) rotate(-3deg)`, textShadow: "0 10px 0 rgba(0,0,0,0.4)" }}>VIRADA<br />PRA SEMPRE?</div>
    </AbsoluteFill>
  );
};
// V10: 1/1 riscado em vermelho, 31/12 escrito ao vivo em verde
const Rewrite: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[12] || t >= L[13]) return null;
  const s = t - L[12];
  const strike = smooth(s, 0.4, 0.8);
  const NEW = "31/12";
  const n = Math.max(0, Math.min(NEW.length, Math.floor((s - 0.9) / 0.1) + 1));
  return (
    <AbsoluteFill style={{ top: 400, alignItems: "center" }}>
      <div style={{ background: "#fffbe8", border: "8px solid #111", borderRadius: 22, padding: "14px 40px", fontFamily: "Montserrat", fontWeight: 900, display: "flex", gap: 40, alignItems: "center", transform: "rotate(-2deg)" }}>
        <span style={{ position: "relative", fontSize: 88, color: "#2a6a3a" }}>1/1<span style={{ position: "absolute", left: -6, top: "50%", height: 14, width: `${strike * 112}%`, background: "#e8201a", borderRadius: 7, transform: "rotate(-8deg)" }} /></span>
        <span style={{ fontSize: 96, color: "#1f9a4a", minWidth: 290 }}>{NEW.slice(0, n)}</span>
      </div>
    </AbsoluteFill>
  );
};
// barra de tempo da virada (~25 h)
const TimeBar: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[13] || t >= L[14]) return null;
  const k = smooth(t - L[13], 0.2, 2.6);
  return (
    <AbsoluteFill style={{ top: 1250, left: 110 }}>
      <div style={{ width: 860, height: 70, borderRadius: 35, background: "#111", border: "6px solid #fff", overflow: "hidden" }}>
        <div style={{ width: `${k * 100}%`, height: "100%", background: "linear-gradient(90deg,#3fd16b,#ffd400,#ff3b30)" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", width: 860, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", marginTop: 8 }}><span>1ª VIRADA</span><span>ÚLTIMA</span></div>
    </AbsoluteFill>
  );
};
// relógio de pulso do voo (45 min)
const Stopwatch: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[11] || t >= L[12]) return null;
  const m = Math.round(45 * smooth(t - L[11], 0.2, 1.8));
  return (
    <AbsoluteFill style={{ top: 1200, left: 640 }}>
      <div style={{ width: 360, height: 140, borderRadius: 30, background: "#111", border: "8px solid #3aa8ff", color: "#fff", fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, display: "flex", alignItems: "center", justifyContent: "center" }}>⏱ {String(m).padStart(2, "0")}m</div>
    </AbsoluteFill>
  );
};
// cartão final por cima da última cena (o Téo continua acenando, visível até o fim)
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ top: 1330, alignItems: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#1f2f6b", textAlign: "center", background: "#f2b632", border: "8px solid #1f2f6b", borderRadius: 34, padding: "26px 60px", transform: `scale(${0.9 + 0.1 * smooth(t, 0, 0.3) + 0.02 * t})` }}>
      <div style={{ fontSize: 96, lineHeight: 1 }}>E SE…?</div>
      <div style={{ fontSize: 52, marginTop: 18, background: "#1f2f6b", color: "#ffd21f", padding: "8px 28px", borderRadius: 16, display: "inline-block" }}>toda semana</div>
      <div style={{ fontSize: 60, marginTop: 22 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);

// ================= legenda: UMA palavra por vez =================
const HOT = /virada|sempre|meia-noite|equador|mil|seiscentos|setenta|quilômetros|novecentos|concórde|cento|oitenta|três|atalho|samoa|americana|cinquenta|vinte|quatro|horas|quarenta|cinco|minutos|trinta|um\.|última|duas|vezes|manda/i;
const DANGER = /trás|aposentado|não/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  let txt = w.w.replace(/[,.:;!?…]+$/, "").replace(/^\.+/, "");
  if (/^conc[oó]rde$/i.test(txt)) txt = "Concorde";
  if (!txt) return null;
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(w.w) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 640, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Poppins, Montserrat", fontWeight: 800, fontSize: txt.length > 9 ? 108 : 132, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const EseMeia: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 30;
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(t, mouth);
  const s3 = shot.kind === "3d" ? (shot as S3) : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {s3 && (
        <ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
          <Sky c={s3.sky ?? DAY} fog={s3.fog ?? [60, 260]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.35) 100%)" }} />}
      {s3 && <Hud t={t} />}
      <HookText t={t} />
      <Rewrite t={t} />
      <TimeBar t={t} />
      <Stopwatch t={t} />
      {s3 && <Caption t={t} />}
      {t >= TOTAL - 0.1 && <EndCard t={t - (TOTAL - 0.1)} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa limpa (sem legenda/HUD): Téo de chapéu na laje, relógio 23:59 e globo com a faixa da meia-noite atrás
export const EseMeiaCapa: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c={NIGHT} fog={[60, 220]} />
      <CamRig cam={{ pos: [1.0, 3.6, 8.2], look: [0.0, 3.6, 0], fov: 46 }} />
      <Laje t={0.8} />
      <Sun at={[0, 0, 0]} span={14} c="#cdd8ff" i={1.6} hemi={["#6a7ab8", "#2a2418", 0.9]} />
      <pointLight position={[2, 5, 5]} intensity={30} distance={14} color="#ffd8a0" />
      <C look={TEO_R6} pos={[0.6, 0, 0]} rotY={0.05} expr="happy" armR={-2.6} />
      <Hat pos={[0.6, 0, 0]} rotY={0.05} />
      <ClockPost p={[-2.8, 0, -1.2]} tex={clockTex("23", "59", "59")} s={0.85} />
      <Globe p={[2.4, 8.6, -10]} r={2.6} rotY={0} band={0.5} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />
  </AbsoluteFill>
);
