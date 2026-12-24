// E SE…? "E Se Eu Cavasse até o Outro Lado da Terra?" (24/12/2026, 17:52). MODELO 2: TEO_R6 narrador e protagonista; vizinho JORGE (divida_parts).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./ese_buraco_timing.json";
import amp from "./ese_buraco_amp.json";
import { Cam, smooth, glide, cu, shake, B, Cyl, Label, Glow, C, Sky, CamRig, canvasTex, hand } from "./trem_parts";
import { Sun, JORGE } from "./divida_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
const END = 2.6;
export const ESEBURACO_FRAMES = Math.ceil((TOTAL + END) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
const PI = Math.PI;
const DAY = "#8ec4f0";
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; sky?: string; fog?: [number, number]; glow?: string };
type SE = { kind: "end"; t: number };
type Shot = S3 | SE;
const V = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];

// ================= texturas =================
const grassTex = () =>
  canvasTex("grass", 512, 512, (g) => {
    g.fillStyle = "#4f9a3c"; g.fillRect(0, 0, 512, 512);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,200,80,0.25)" : "rgba(20,60,20,0.25)"; g.fillRect(r() * 512, r() * 512, 4, 4); }
  });
const brickTex = () =>
  canvasTex("brick", 512, 256, (g) => {
    g.fillStyle = "#d8cfc0"; g.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) { g.fillStyle = "#c86a4a"; g.fillRect(x + 3, y + 3, 58, 26); }
  });
// equiretangular simples: oceano + continentes em polígonos (lon, lat)
const P = {
  sa: [[-80, 10], [-60, 11], [-35, -6], [-39, -22], [-57, -38], [-68, -55], [-75, -42], [-71, -18], [-81, -5]],
  na: [[-165, 65], [-140, 70], [-95, 72], [-62, 55], [-75, 40], [-81, 25], [-97, 18], [-105, 22], [-118, 33], [-125, 48], [-150, 60]],
  af: [[-17, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [32, -28], [20, -35], [12, -18], [9, 4], [-8, 5]],
  eu: [[-10, 36], [-9, 44], [0, 50], [10, 55], [25, 70], [60, 72], [100, 77], [140, 72], [170, 66], [160, 58], [142, 52], [130, 42], [122, 30], [108, 20], [105, 9], [98, 8], [92, 22], [80, 12], [73, 20], [57, 25], [48, 30], [36, 36], [28, 40], [15, 40]],
  au: [[113, -22], [130, -12], [142, -11], [153, -27], [146, -38], [135, -34], [115, -34]],
  jp: [[130, 31], [135, 33.5], [140, 35.5], [142, 40], [141.5, 43], [145, 44], [141, 45.5], [139, 40], [135, 35.5], [131, 33.5]],
  gl: [[-55, 60], [-20, 70], [-25, 82], [-60, 82], [-70, 76]],
};
const globeTex = () =>
  canvasTex("globe3", 2048, 1024, (g) => {
    const X = (lon: number) => ((lon + 180) / 360) * 2048, Y = (lat: number) => ((90 - lat) / 180) * 1024;
    const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#2f86d8"); gr.addColorStop(0.5, "#1f6fc8"); gr.addColorStop(1, "#2f86d8");
    g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
    const poly = (pts: number[][], c: string) => { g.beginPath(); pts.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = "#1d3a1a"; g.lineWidth = 4; g.stroke(); };
    poly(P.sa, "#4fae4a"); poly(P.na, "#5aa848"); poly(P.af, "#c8a85a"); poly(P.eu, "#5aa848"); poly(P.au, "#d0a050"); poly(P.gl, "#eef4f8"); poly(P.jp, "#e85a4a");
    g.fillStyle = "#eef4f8"; g.fillRect(0, Y(-72), 2048, 1024 - Y(-72));
    g.textAlign = "center"; g.textBaseline = "middle";
    const txt = (s: string, lon: number, lat: number, c: string, sz: number) => { g.font = `900 ${sz}px Montserrat, sans-serif`; g.lineWidth = sz * 0.22; g.strokeStyle = "#0a0a14"; g.strokeText(s, X(lon), Y(lat)); g.fillStyle = c; g.fillText(s, X(lon), Y(lat)); };
    txt("BRASIL", -52, -8, "#ffd400", 54);
    txt("JAPÃO", 140, 50, "#ff5a4a", 46);
    txt("OCEANO", 128, 6, "#ffffff", 44); txt("PACÍFICO", 128, -2, "#ffffff", 44);
    // pontos: Brasil e saída
    g.fillStyle = "#ffd400"; g.beginPath(); g.arc(X(-47), Y(-23), 14, 0, 2 * PI); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(X(133), Y(23), 14, 0, 2 * PI); g.fill(); g.stroke();
  });
const layerTex = () =>
  canvasTex("layers", 512, 1024, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 1024);
    gr.addColorStop(0, "#6a4a2a"); gr.addColorStop(0.18, "#7a6a5a"); gr.addColorStop(0.55, "#8a6a5a"); gr.addColorStop(0.85, "#d8682a"); gr.addColorStop(1, "#ff9a3a");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
    let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1800; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * 512, r() * 1024, 6, 6); }
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; for (let y = 60; y < 1024; y += 90 + r() * 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + 20 * (r() - 0.5)); g.stroke(); }
  });

// ================= peças =================
const dirOf = (lat: number, lon: number) => { const a = (lat * PI) / 180, o = (lon * PI) / 180; return new THREE.Vector3(Math.cos(a) * Math.cos(o), Math.sin(a), -Math.cos(a) * Math.sin(o)); };
const AX = dirOf(-23, -47);
const AXQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), AX);
const Globe: React.FC<{ p: [number, number, number]; r: number; rotY: number; line?: number; tilt?: number; tunnel?: boolean }> = ({ p, r, rotY, line = 0, tilt = 0.25, tunnel = false }) => (
  <group position={p} rotation={[tilt, rotY, 0]}>
    <mesh><sphereGeometry args={[r, 64, 48]} /><meshStandardMaterial map={globeTex()} roughness={0.7} transparent={tunnel} opacity={tunnel ? 0.55 : 1} /></mesh>
    {line > 0 && (
      <mesh quaternion={AXQ} position={[AX.x * r * (1 - line), AX.y * r * (1 - line), AX.z * r * (1 - line)]}>
        <cylinderGeometry args={[r * 0.035, r * 0.035, r * 2.3 * line, 12]} />
        <meshBasicMaterial color="#ffd400" toneMapped={false} />
      </mesh>
    )}
    {tunnel && <mesh quaternion={AXQ}><cylinderGeometry args={[r * 0.12, r * 0.12, r * 2.05, 24, 1, true]} /><meshStandardMaterial color="#bfe8ff" transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>}
    {tunnel && <mesh><sphereGeometry args={[r * 0.3, 24, 18]} /><meshBasicMaterial color="#ffc040" toneMapped={false} /></mesh>}
  </group>
);
// pá: cabo + lâmina (melt 0..1 derrete a lâmina)
const Shovel: React.FC<{ p: [number, number, number]; rot?: [number, number, number]; melt?: number; t?: number }> = ({ p, rot = [0, 0, 0], melt = 0, t = 0 }) => (
  <group position={p} rotation={rot}>
    <Cyl p={[0, 0, 0]} r={0.06} h={2.2} c="#a8743a" />
    <B s={[0.5, 0.12, 0.12]} p={[0, 1.12, 0]} c="#222" />
    <group position={[0, -1.1, 0]} scale={[1 + melt * 0.3, Math.max(0.05, 1 - melt * 0.9), 1]}>
      <B s={[0.62, 0.7, 0.06]} p={[0, -0.35, 0]} c={melt > 0 ? new THREE.Color("#9aa0a8").lerp(new THREE.Color("#ff8a20"), Math.min(1, melt * 1.4)).getStyle() : "#9aa0a8"} metal={0.7} rough={0.35} e="#ff6a00" ei={melt * 1.2} />
    </group>
    {melt > 0 && [0, 1, 2, 3].map((k) => { const ph = (t * 1.6 + k * 0.27) % 1; return <mesh key={k} position={[-0.2 + k * 0.13, -1.5 - ph * 1.6, 0]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#ffa030" toneMapped={false} /></mesh>; })}
  </group>
);
const Dirt: React.FC<{ at: [number, number, number]; t: number; t0: number; n?: number }> = ({ at, t, t0, n = 10 }) => {
  const k = t - t0;
  if (k < 0 || k > 1.2) return null;
  return <group position={at}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; const v = 1.6 + (i % 3) * 0.5; return <B key={i} s={[0.16, 0.16, 0.16]} p={[Math.cos(a) * v * k * 0.8, 0.3 + 4.2 * k - 4.9 * k * k, Math.sin(a) * v * k * 0.6]} r={[k * 5, k * 3, 0]} c={i % 2 ? "#6a4424" : "#4a2e18"} />; })}</group>;
};
const HOLE = V(0, 0, 0);
const TP = V(-1.4, 0, 0.6);
const Yard: React.FC<{ t: number; sign?: number; mar?: boolean; hole?: number }> = ({ t, sign = 0, mar = false, hole = 1 }) => (
  <group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[220, 220]} /><meshStandardMaterial map={grassTex()} roughness={1} /></mesh>
    {/* buraco + monte de terra */}
    <mesh rotation={[-PI / 2, 0, 0]} position={[HOLE[0], 0.01, HOLE[2]]}><circleGeometry args={[1.1 * hole, 28]} /><meshStandardMaterial color="#1a0f08" /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[HOLE[0], 0.012, HOLE[2]]}><ringGeometry args={[1.05 * hole, 1.35 * hole, 28]} /><meshStandardMaterial color="#5a3a1e" /></mesh>
    <mesh position={[1.9, 0.2, -1.0]} castShadow receiveShadow><sphereGeometry args={[0.9, 14, 10, 0, 2 * PI, 0, PI / 2]} /><meshStandardMaterial color="#6a4424" roughness={1} /></mesh>
    {/* muro baixo de tijolo (fundo) e casa */}
    <mesh position={[0, 0.9, -6]} castShadow receiveShadow><boxGeometry args={[30, 1.8, 0.5]} /><meshStandardMaterial map={brickTex()} /></mesh>
    <B s={[30.4, 0.15, 0.7]} p={[0, 1.85, -6]} c="#e8e0d0" />
    <B s={[9, 6, 6]} p={[-9, 3, -13]} c="#f2d08a" />
    <B s={[9.6, 0.6, 6.6]} p={[-9, 6.3, -13]} c="#b8442a" />
    <B s={[1.6, 2.6, 0.1]} p={[-9, 1.3, -9.95]} c="#7a4a2a" />
    {[-11.5, -6.5].map((x) => <B key={x} s={[1.6, 1.4, 0.1]} p={[x, 3.6, -9.95]} c="#8ac8f0" e="#406080" ei={0.2} />)}
    <B s={[8, 5, 6]} p={[8, 2.5, -14]} c="#9ad0c0" />
    <B s={[8.6, 0.6, 6.6]} p={[8, 5.3, -14]} c="#5a5a6a" />
    {[[-14, -3], [13, -2], [-5, -18], [17, -9]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}><B s={[0.5, 2.6, 0.5]} p={[0, 1.3, 0]} c="#5a3a22" /><B s={[2.6, 2.2, 2.6]} p={[0, 3.4, 0]} c="#3f8a3a" /><B s={[1.8, 1.4, 1.8]} p={[0.2, 4.8, 0.1]} c="#4fa045" /></group>
    ))}
    {/* placa JAPÃO ↓ cravada no buraco (vira MAR) */}
    {sign > 0 && (
      <group position={[0.7, -2.2 * (1 - sign), 0.9]} rotation={[0, -0.3, 0.08]}>
        <B s={[0.12, 2.2, 0.12]} p={[0, 1.1, 0]} c="#7a5030" />
        <Label p={[0, 2.25, 0.08]} txt={mar ? "MAR ↓" : "JAPÃO ↓"} bg={mar ? "#2a8a4a" : "#f4e6c8"} fg={mar ? "#fff" : "#7a2a1a"} s={[1.9, 0.7]} size={110} />
      </group>
    )}
  </group>
);
// torre de perfuração de blocos
const Rig: React.FC<{ t: number; spin?: number }> = ({ t, spin = 1 }) => (
  <group>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <B key={i} s={[0.18, 12, 0.18]} p={[x * (1.6 - 0), 6, z * 1.6]} r={[-z * 0.11, 0, x * 0.11]} c="#d8302a" metal={0.4} />)}
    {[1.5, 3.5, 5.5, 7.5, 9.5].map((y, i) => <group key={i}><B s={[3.4 - y * 0.2, 0.14, 0.14]} p={[0, y, 1.6 - y * 0.1]} c={i % 2 ? "#f4f4f4" : "#d8302a"} /><B s={[3.4 - y * 0.2, 0.14, 0.14]} p={[0, y, -1.6 + y * 0.1]} c={i % 2 ? "#f4f4f4" : "#d8302a"} /><B s={[0.14, 0.14, 3.4 - y * 0.2]} p={[1.6 - y * 0.1, y, 0]} c={i % 2 ? "#f4f4f4" : "#d8302a"} /><B s={[0.14, 0.14, 3.4 - y * 0.2]} p={[-1.6 + y * 0.1, y, 0]} c={i % 2 ? "#f4f4f4" : "#d8302a"} /></group>)}
    <B s={[5, 0.6, 5]} p={[0, 0.3, 0]} c="#555a60" metal={0.5} />
    <B s={[1.4, 1.0, 1.4]} p={[0, 11.9, 0]} c="#333" metal={0.5} />
    <group rotation={[0, t * 6 * spin, 0]}><Cyl p={[0, 3, 0]} r={0.22} h={6} c="#9aa0a8" metal={0.8} /><B s={[0.7, 0.3, 0.7]} p={[0, 0.8, 0]} c="#e0b030" metal={0.6} /></group>
    <B s={[3.2, 2.4, 2.4]} p={[4.2, 1.2, 0.5]} c="#3a5a8a" />
  </group>
);
const Thermo: React.FC<{ p: [number, number, number]; k: number; s?: number; hot?: boolean }> = ({ p, k, s = 1, hot = false }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 2.4, 0]} r={0.32} h={4.4} c="#f4f4f4" />
    <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.6, 20, 14]} /><meshStandardMaterial color="#e8201a" emissive="#ff2a1a" emissiveIntensity={hot ? 1.2 : 0.3} /></mesh>
    <mesh position={[0, 0.4 + 2.0 * k, 0.05]}><cylinderGeometry args={[0.2, 0.2, Math.max(0.01, 4.0 * k), 12]} /><meshStandardMaterial color="#e8201a" emissive="#ff2a1a" emissiveIntensity={hot ? 1.0 : 0.3} /></mesh>
    {[0.2, 0.4, 0.6, 0.8].map((y) => <B key={y} s={[0.3, 0.05, 0.05]} p={[0.3, 0.4 + 4 * y, 0.3]} c="#222" />)}
  </group>
);
// corte da Terra em camadas (disco)
const EarthCut: React.FC<{ p: [number, number, number]; hot: number }> = ({ p, hot }) => (
  <group position={p}>
    {[[6, "#6a4a2a", 0, 0], [5.7, "#b8481a", 0.08, 0.3], [3.4, "#f08a20", 0.16, 0.9], [1.9, "#fff2b0", 0.24, 1.6]].map(([r, c, z, ei], i) => (
      <mesh key={i} position={[0, 0, z as number]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[r as number, r as number, 0.2, 64]} /><meshStandardMaterial color={c as string} emissive={c as string} emissiveIntensity={(ei as number) * (0.25 + hot * 0.5)} roughness={0.8} /></mesh>
    ))}
    <Glow p={[0, 0, 0.6]} s={3 + hot * 4} c="#ffd080" o={0.25 + hot * 0.35} />
  </group>
);
const Sea: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#1e7ac8" roughness={0.25} metalness={0.2} /></mesh>
    {Array.from({ length: 40 }, (_, i) => { const x = ((i * 37) % 60) - 30, z = -((i * 23) % 50) + 6; return <B key={i} s={[1.2, 0.04, 0.12]} p={[x + Math.sin(t * 1.5 + i) * 0.4, 0.03, z]} c="#e8f6ff" cast={false} />; })}
  </group>
);
const Buoy: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <mesh position={p} rotation={[PI / 2, 0, 0]} castShadow><torusGeometry args={[0.95, 0.32, 14, 28]} /><meshStandardMaterial color="#ffcc1a" roughness={0.5} /></mesh>
);
const Fish: React.FC<{ p: [number, number, number]; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B s={[0.9, 0.5, 0.3]} p={[0, 0, 0]} c="#ff8a2a" />
    <B s={[0.3, 0.5, 0.1]} p={[-0.55, 0, 0]} r={[0, 0, 0.6]} c="#ff6a1a" />
    <B s={[0.1, 0.1, 0.32]} p={[0.3, 0.1, 0]} c="#111" />
  </group>
);
const Splash: React.FC<{ at: [number, number, number]; t: number; t0: number }> = ({ at, t, t0 }) => {
  const k = (t - t0) / 1.1;
  if (k < 0 || k > 1) return null;
  return <group position={at}>{Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * PI; return <mesh key={i} position={[Math.cos(a) * (0.6 + 2.2 * k), 0.2 + 3.6 * k - 4.2 * k * k, Math.sin(a) * (0.6 + 2.2 * k)]}><sphereGeometry args={[0.16 * (1 - k * 0.5), 8, 6]} /><meshStandardMaterial color="#e8f8ff" transparent opacity={1 - k * 0.6} /></mesh>; })}</group>;
};

// ================= planos =================
function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const sun = (at: [number, number, number], span = 20) => <Sun at={at} span={span} />;
  const yard = (o: { sign?: number; mar?: boolean } = {}, span = 16) => <><Yard t={t} {...o} />{sun([0, 0, 0], span)}</>;
  const dig = (t0: number) => { const ph = ((t - t0) * 2.2) % 1; return ph; };
  const teoDig = (lt: number) => {
    const ph = dig(0); const sw = Math.sin(ph * 2 * PI);
    const hp = hand(TP, 0.7, 1, 1);
    return <><C look={TEO_R6} pos={TP} rotY={0.45} expr="happy" mouth={say(0)} idle={t} armR={-1.0 + sw * 0.35} armL={-0.9 + sw * 0.35} bob={-Math.max(0, sw) * 0.08} /><Shovel p={[hp[0] + 0.15, hp[1] - 0.55 + sw * 0.25, hp[2] - 0.1]} rot={[0.35 + sw * 0.25, 0.7, -0.15]} />{[0, 0.45, 0.9, 1.35, 1.8, 2.25].map((k) => <Dirt key={k} at={[0.2, 0, 0.2]} t={lt} t0={k} n={8} />)}</>;
  };

  // 0: GANCHO — Téo no quintal cavando, olhando para a câmera
  add(0, (lt) => ({ sky: DAY, fog: [40, 180], cam: glide(lt, 2.5, [2.0, 3.8, 12.0], [1.2, 3.5, 9.6], [-0.4, 3.3, 0], [-0.7, 3.4, 0.3], 44), node: <>{yard()}{teoDig(lt)}</> }));
  // 1: todo mundo acha que sai no Japão — Jorge no muro rindo, placa JAPÃO ↓ subindo
  const JP = V(2.6, 0, -6.7);
  add(L[1], (lt) => ({ sky: DAY, fog: [40, 180], cam: glide(lt, 1.6, [-0.5, 3.6, 7.5], [-0.2, 3.4, 6.5], [1.9, 2.4, -3], [1.9, 2.5, -3.2], 48), node: <>{yard({ sign: smooth(t, L[1] + 0.2, L[1] + 0.7) })}<C look={JORGE} pos={JP} rotY={-0.25} expr="happy" idle={t} armR={-1.6 + Math.sin(t * 9) * 0.15} bob={Math.abs(Math.sin(t * 10)) * 0.06} /><C look={TEO_R6} pos={TP} rotY={0.3} expr="smile" idle={t} /><Label p={[1.7, 3.9, 1.6]} rotY={-0.3} txt="MITO?" bg="#d8201a" fg="#fff" s={[1.5 * smooth(t, W(1, 6), W(1, 6) + 0.2) + 0.001, 0.6]} size={110} glow /></> }));
  // 2: MAS… globo: linha atravessa o Brasil e sai no mar
  const G = V(0, 40, -40);
  add(L[2], (lt) => ({ sky: "#0b1530", fog: [200, 600], flash: lt < 0.07 ? 0.5 : 0, cam: glide(lt, 2.2, [0, 40.5, -20], [0, 40.2, -23.5], [0, 40, -40], [0, 40, -40], 50), node: <><Globe p={G} r={7.5} rotY={-0.698 + 3.14 * smooth(lt, 0.5, 1.8)} line={smooth(lt, 0.15, 0.8)} /><ambientLight intensity={0.6} /><directionalLight position={[10, 50, -10]} intensity={2.4} />{Array.from({ length: 50 }, (_, i) => <Glow key={i} p={[((i * 53) % 90) - 45, 40 + ((i * 31) % 60) - 30, -90]} s={0.6} c="#fff" o={0.8} />)}</> }));
  // 3: o buraco mais fundo do mundo: torre de perfuração; depois Téo boquiaberto
  const RG = V(0, 0, -60);
  add(L[3], (lt) => ({ sky: "#b8d0e8", fog: [60, 220], cam: glide(lt, 2.0, [9, 3, -46], [7, 7, -48], [0, 5, -60], [0, 8, -60], 48), node: <><mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, -60]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#d8dce0" roughness={1} /></mesh><group position={RG}><Rig t={t} /></group>{sun(RG, 25)}<Label p={[0, 13.4, -60]} txt="POÇO MAIS FUNDO DO MUNDO" bg="#ffd400" fg="#111" s={[7, 1.0]} size={100} glow /><Label p={[0, 12.3, -60]} txt="RÚSSIA" bg="#111" fg="#fff" s={[2.6, 0.7]} size={100} glow />{[[-14, -70], [15, -75], [-20, -50]].map(([x, z], i) => <B key={i} s={[3, 2, 3]} p={[x, 1, z]} c="#eef2f6" />)}</> }));
  add(W(3, 9), (lt) => ({ sky: DAY, fog: [40, 180], cam: cu(lt, 1.0, TP, 0.6, 1.05, 3.2, 34), node: <>{yard()}<C look={TEO_R6} pos={TP} rotY={0.6} expr="shocked" idle={t} /></> }));
  // 4: levaram uns vinte anos — calendário voando; E pararam — broca parando + PAROU
  add(L[4], (lt) => {
    const yr = Math.min(1989, 1970 + Math.floor(lt * 14));
    return { sky: "#2a2a34", fog: [30, 120], cam: glide(lt, 1.4, [0.6, 3.2, 10.5], [0.2, 3.1, 9.0], [0, 2.6, 0], [0, 2.6, 0], 44), node: <><B s={[30, 20, 0.4]} p={[0, 5, -1]} c="#4a4a58" /><B s={[3.4, 3.8, 0.2]} p={[0, 3.1, 0]} c="#f4f0e6" /><B s={[3.4, 0.8, 0.22]} p={[0, 4.6, 0.02]} c="#d8201a" /><Label p={[0, 2.8, 0.13]} txt={String(yr)} bg="#f4f0e6" fg="#111" s={[3.0, 1.4]} size={150} />{[0, 1, 2].map((k) => { const ph = (lt * 8 + k / 3) % 1; return <B key={k} s={[3.2, 3.0, 0.03]} p={[2.2 + ph * 4, 3.0 + ph * 3, 0.3 + ph]} r={[ph * 2, ph * 3, ph]} c="#f4f0e6" />; })}<Label p={[0, 0.7, 0.4]} txt="~20 ANOS" bg="#ffd400" fg="#111" s={[2.6 * smooth(lt, 0.6, 0.8) + 0.001, 0.7]} size={110} glow /><pointLight position={[0, 5, 4]} intensity={40} distance={12} color="#fff0d0" /><ambientLight intensity={0.5} /></> };
  });
  add(W(4, 4), (lt) => ({ sky: "#b8d0e8", fog: [30, 160], cam: { ...glide(lt, 1.2, [7, 5, -48], [6, 4.4, -49.5], [0, 4, -60], [0, 4, -60], 46), roll: shake(t, W(4, 4) + 0.5, 0.04) }, node: <><mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, -60]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#d8dce0" /></mesh><group position={RG}><Rig t={Math.min(lt, 0.5) - 0.5 + W(4, 4)} spin={1 - smooth(lt, 0, 0.5)} /></group>{sun(RG, 15)}<Label p={[1.6, 6.5, -57]} rot={[0, 0.5, -0.2]} txt="PAROU" bg="#d8201a" fg="#fff" s={[3.4 * (lt > 0.5 ? 1 + 0.3 * (1 - smooth(lt, 0.5, 0.65)) : 0.001), 1.0]} size={130} glow /></> }));
  // 5: rocha a 180 graus — corte do chão, poço fino, termômetro
  add(L[5], (lt) => ({ sky: "#9ec8ee", fog: [60, 220], glow: lt > 1.2 ? "rgba(255,120,40,0.18)" : undefined, cam: glide(lt, 2.4, [0, -1, 30], [0, -7, 25], [0, -3, 0], [0, -8, 0], 48), node: <><mesh position={[0, -10, 0]} receiveShadow><boxGeometry args={[18, 20, 4]} /><meshStandardMaterial map={layerTex()} roughness={1} /></mesh><B s={[18, 0.4, 4]} p={[0, 0.2, 0]} c="#4f9a3c" /><B s={[0.25, 19.6 * smooth(lt, 0, 1.6) + 0.01, 0.2]} p={[-2.5, -9.8 * smooth(lt, 0, 1.6), 2.02]} c="#111" e="#000" /><Rig t={t} /><Thermo p={[3.5, -12, 2.8]} k={smooth(lt, 0.6, 2.0) * 0.55} s={1.4} hot={lt > 1.4} /><Label p={[3.5, -4.4, 3.0]} txt={`${Math.round(20 + 160 * smooth(lt, 0.6, 2.0))} °C`} bg="#d8201a" fg="#fff" s={[3.0, 1.0]} size={130} glow />{sun([0, -8, 0], 25)}<pointLight position={[2, -16, 6]} intensity={60} distance={14} color="#ff8a3a" /></> }));
  add(W(5, 8), (lt) => ({ sky: DAY, fog: [40, 180], cam: cu(lt, 1.0, TP, 0.5, 1.1, 3.0, 36), node: <>{yard()}<C look={TEO_R6} pos={TP} rotY={0.5} expr="worried" idle={t} armR={-2.2 + Math.sin(t * 22) * 0.35} /></> }));
  // 6: nem um por cento do caminho — barras (V9)
  add(L[6], (lt) => {
    const a = smooth(lt, 0.15, 0.4), b = smooth(lt, 0.7, 1.4);
    return { sky: "#20283a", fog: [60, 400], cam: glide(lt, 1.7, [-0.5, 2.4, 12], [-1, 4.2, 15.5], [0, 1.6, 0], [0, 5, 0], 50), node: <><mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#3a4458" /></mesh><B s={[1.8, 0.12 * a + 0.001, 1.8]} p={[-2.4, 0.06 * a, 0]} c="#ffd400" e="#ffb000" ei={0.4} /><B s={[3.4, 60 * b + 0.001, 3.4]} p={[2.4, 30 * b, 0]} c="#d8682a" e="#ff6a1a" ei={0.25} /><Label p={[-2.6, 1.0, 1.4]} txt="12 km" bg="#ffd400" fg="#111" s={[3.0 * a + 0.001, 1.0]} size={120} glow /><Label p={[2.0, Math.min(6.5, 30 * b) - 0.4, 1.8]} txt="6.371 km ATÉ O CENTRO" bg="#111" fg="#fff" s={[5.6 * b + 0.001, 0.8]} size={100} glow /><ambientLight intensity={0.6} /><directionalLight position={[5, 20, 10]} intensity={2} /></> };
  });
  // 7: centro da Terra 5.200 graus — mergulho no corte, flash
  const EC = V(0, 30, -80);
  add(L[7], (lt) => ({ sky: "#05060c", fog: [100, 400], flash: Math.abs(t - W(7, 6)) < 0.1 ? 0.7 : 0, cam: { ...glide(lt, 2.2, [0, 30, -56], [0, 30, -65], [0, 30, -80], [0, 30, -80], 50), roll: shake(t, W(7, 6), 0.05) }, node: <><EarthCut p={EC} hot={smooth(t, W(7, 5), W(7, 6))} /><Label p={[0, 35.4, -79.4]} txt="CROSTA" bg="#6a4a2a" fg="#fff" s={[2.6, 0.6]} size={100} glow /><Label p={[0, 33.0, -79.3]} txt="MANTO" bg="#b8481a" fg="#fff" s={[2.4, 0.6]} size={100} glow /><Label p={[0, 30.0, -79.2]} txt="NÚCLEO" bg="#fff2b0" fg="#7a2a00" s={[2.4 * smooth(lt, 0.6, 0.9) + 0.001, 0.6]} size={100} glow /><Thermo p={[4.2, 25.5, -76]} k={smooth(lt, 0.4, 2.0)} s={1.2} hot /><ambientLight intensity={0.5} /><pointLight position={[0, 30, -70]} intensity={40} distance={30} color="#ffb060" /></> }));
  // 8: minha pá derreteria — close da pá derretendo; depois Téo "sério?" e Jorge rindo
  add(L[8], (lt) => ({ sky: "#2a1408", fog: [20, 80], glow: "rgba(255,110,20,0.22)", cam: glide(lt, 1.6, [0, 1.2, 4.2], [0, 1.0, 3.4], [0, 0.3, 0], [0, 0.1, 0], 40), node: <><B s={[20, 20, 0.4]} p={[0, 0, -3]} c="#5a1e08" e="#ff4a00" ei={0.35} /><Shovel p={[0, 1.4, 0]} rot={[0, 0.3, 0.1]} melt={smooth(lt, 0.1, 1.4)} t={t} /><pointLight position={[0, -1, 2]} intensity={50} distance={10} color="#ff8a2a" /><ambientLight intensity={0.6} /><Label p={[0, -1.9, 0.6]} txt="5.200 °C" bg="#ff6a1a" fg="#fff" s={[2.0, 0.6]} size={110} glow /></> }));
  add(L[8] + 1.2, (lt) => ({ sky: DAY, fog: [40, 180], cam: glide(lt, 1.0, [1.4, 3.6, 9.4], [1.1, 3.5, 8.6], [0.2, 2.4, -2.5], [0.2, 2.4, -2.7], 54), node: <>{yard()}<C look={TEO_R6} pos={TP} rotY={0.25} expr="smug" idle={t} /><Shovel p={[-0.3, 1.0, 1.0]} rot={[0, 0.4, 0.5]} melt={0.9} t={t} /><C look={JORGE} pos={JP} rotY={-0.15} expr="happy" idle={t} armR={-1.8 + Math.sin(t * 10) * 0.2} armL={-1.8 + Math.cos(t * 10) * 0.2} bob={Math.abs(Math.sin(t * 12)) * 0.08} /></> }));
  // 9: Mas e se desse pra pular? — globo com túnel de vidro; Téo na borda
  add(L[9], (lt) => ({ sky: "#0b1530", fog: [200, 600], flash: lt < 0.07 ? 0.5 : 0, cam: glide(lt, 1.6, [0, 40.5, -16], [0, 40.3, -19], [0, 40, -40], [0, 40, -40], 50), node: <><Globe p={G} r={7.5} rotY={-0.15} tilt={0.1} tunnel /><ambientLight intensity={0.7} /><directionalLight position={[10, 50, -10]} intensity={2.2} />{Array.from({ length: 50 }, (_, i) => <Glow key={i} p={[((i * 53) % 90) - 45, 40 + ((i * 31) % 60) - 30, -90]} s={0.6} c="#fff" o={0.8} />)}</> }));
  add(W(9, 4), (lt) => ({ sky: DAY, fog: [40, 180], cam: glide(lt, 1.2, [1.8, 4.4, 10.5], [1.4, 4.0, 9.5], [0.6, 1.9, 0], [0.6, 2.0, 0], 48), node: <>{yard()}<mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[1.1, 1.45, 32]} /><meshStandardMaterial color="#bfe8ff" metalness={0.5} roughness={0.2} /></mesh><C look={TEO_R6} pos={[-0.2, 0, 1.6]} rotY={0.2} expr="determined" idle={t} armR={-0.4} armL={-0.4} /><group position={[2.2, 0, -0.8]}><B s={[0.12, 2.6, 0.12]} p={[0, 1.3, 0]} c="#555" /><Label p={[0, 2.8, 0.08]} txt={lt < 0.4 ? "3" : lt < 0.8 ? "2" : "1"} bg="#d8201a" fg="#fff" s={[1.0, 1.0]} size={170} glow /></group></> }));
  // 10: eu cairia uns 38 minutos — queda no túnel
  add(L[10], (lt) => {
    const sp = lt * 14;
    return { sky: "#081018", fog: [8, 60], glow: "rgba(120,200,255,0.12)", cam: glide(lt, 2.4, [1.5, 0.6, 9.5], [0.8, 0.2, 8.5], [0, 0, 0], [0, 0, 0], 50), node: <><group>{Array.from({ length: 18 }, (_, i) => { const y = -48 + ((i * 3 + sp) % 54); return <mesh key={i} position={[0, y, 0]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[3.2, 0.08, 8, 40]} /><meshBasicMaterial color={i % 3 ? "#9ad8ff" : "#ffd400"} toneMapped={false} /></mesh>; })}<mesh><cylinderGeometry args={[3.3, 3.3, 80, 32, 1, true]} /><meshStandardMaterial color="#2a4a6a" side={THREE.BackSide} transparent opacity={0.6} /></mesh></group><group position={[0, 0, 0]} rotation={[0, lt * 0.9, PI - 0.25]}><C look={TEO_R6} pos={[0, -1.7, 0]} expr="happy" idle={t} armR={-2.9} armL={-2.9} /></group><Glow p={[0, -12 + smooth(lt, 0.8, 1.8) * 14, 0]} s={8} c="#ffb040" o={smooth(lt, 0.6, 1.2) * (1 - smooth(lt, 1.8, 2.2))} /><ambientLight intensity={0.9} /><pointLight position={[0, 4, 2]} intensity={40} distance={12} color="#cfefff" /></> };
  });
  // 11: Direto no mar — POF, Téo brota do mar; 12: De boia — close com a boia
  const SP = V(0, 0, 0);
  add(L[11], (lt) => ({ sky: "#7ec4f4", fog: [60, 260], flash: lt < 0.06 ? 0.4 : 0, cam: glide(lt, 1.0, [5.5, 3.4, 9.5], [4.8, 3.0, 8.4], [0, 1.4, 0], [0, 1.6, 0], 46), node: <><Sea t={t} />{sun(SP, 20)}<C look={TEO_R6} pos={[0, -3.1 + 2.2 * smooth(lt, 0, 0.35) - 0.08 * Math.sin(t * 3), 0]} rotY={0.5} expr="shocked" idle={t} armR={-2.6} armL={-2.6} /><Buoy p={[0, -1.95 + 2.2 * smooth(lt, 0, 0.35), 0]} /><Splash at={[0, 0, 0]} t={t} t0={L[11]} /><Fish p={[2.4, 0.15, 1.6]} ry={2.6} /><Label p={[0, 3.9, -1.5]} txt="OUTRO LADO DO MUNDO" bg="#1f6fc8" fg="#fff" s={[5.4, 0.8]} size={100} glow /></> }));
  add(L[12], (lt) => ({ sky: "#7ec4f4", fog: [60, 260], cam: cu(lt, 0.9, [0, -0.9, 0], 0.3, 1.5, 2.6, 38), node: <><Sea t={t} />{sun(SP, 12)}<C look={TEO_R6} pos={[0, -0.9 - 0.08 * Math.sin(t * 3), 0]} rotY={0.3} expr="happy" idle={t} armR={-0.3} armL={-0.3} /><Buoy p={[0, 0.25 - 0.08 * Math.sin(t * 3), 0]} /><Fish p={[1.4, 0.12, 1.2]} ry={2.4} /></> }));
  // 13: manda pra quem ainda acha que chega no Japão — Téo boiando acena
  add(L[13], (lt) => ({ sky: "#7ec4f4", fog: [60, 260], cam: glide(lt, 2.4, [3.0, 2.6, 7.6], [2.0, 3.6, 10.4], [0, 1.2, 0], [0, 1.0, 0], 46), node: <><Sea t={t} />{sun(SP, 20)}<C look={TEO_R6} pos={[0, -0.9 - 0.08 * Math.sin(t * 3), 0]} rotY={0.35} expr="happy" mouth={say(13)} idle={t} armR={-2.9 + Math.sin(t * 9) * 0.35} armL={-0.3} /><Buoy p={[0, 0.25 - 0.08 * Math.sin(t * 3), 0]} /><Fish p={[2.0, 0.12, 1.0]} ry={2.4} /><Fish p={[-2.6, 0.12, 0.4]} ry={0.3} /></> }));
  if (t >= TOTAL - 0.1) return { kind: "end", t: t - (TOTAL - 0.1) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}

// ================= HUD com números grandes =================
type HK = { t: number; a?: string; v?: (s: number) => string; dir?: 1 | -1 | 0; col?: string };
const fmt = (n: number) => n.toLocaleString("pt-BR");
const HUDK: HK[] = [
  { t: 0, a: "PROFUNDIDADE", v: () => "0 m", dir: 0 },
  { t: L[1], a: "PROFUNDIDADE", v: () => "1 m", dir: 1 },
  { t: L[2], a: "SAÍDA", v: () => "MAR", dir: 0, col: "#3aa8ff" },
  { t: W(3, 3), a: "POÇO MAIS FUNDO", v: (s) => `${fmt(Math.round(12262 * smooth(s, 0, 0.8)))} m`, dir: 1 },
  { t: L[4], a: "TEMPO", v: () => "~20 ANOS", dir: 1 },
  { t: W(4, 4), a: "PERFURAÇÃO", v: () => "PAROU", dir: -1 },
  { t: L[5], a: "ROCHA", v: (s) => `${Math.round(20 + 160 * smooth(s, 0.6, 2.0))} °C`, dir: 1 },
  { t: L[6], a: "DO CAMINHO", v: () => "0,2%", dir: -1 },
  { t: L[7], a: "CENTRO DA TERRA", v: (s) => `${fmt(Math.round(5200 * smooth(s, 0.3, 1.6)))} °C`, dir: 1 },
  { t: L[9], a: "TÚNEL", v: () => "PRONTO", dir: 1 },
  { t: L[10], a: "QUEDA", v: (s) => `${Math.round(38 * smooth(s, 0.2, 2.0))} min`, dir: 1 },
  { t: L[11], a: "SAÍDA", v: () => "MAR", dir: 0, col: "#3aa8ff" },
  { t: L[13] },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK | null = null;
  for (const h of HUDK) if (t >= h.t) k = h;
  if (!k || !k.a) return null;
  const since = t - k.t;
  const pop = 1 + 0.22 * (1 - smooth(since, 0, 0.2));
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
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: "#ffd400", textAlign: "center", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${0.85 + 0.15 * k}) rotate(-3deg)`, textShadow: "0 10px 0 rgba(0,0,0,0.4)" }}>CAVAR ATÉ<br />O JAPÃO?</div>
    </AbsoluteFill>
  );
};
// V10: JAPÃO riscado em vermelho, MAR escrito ao vivo em verde
const Rewrite: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[2] || t >= L[3]) return null;
  const s = t - L[2];
  const strike = smooth(s, 0.9, 1.3);
  const n = Math.max(0, Math.min(3, Math.floor((s - 1.4) / 0.14) + 1));
  return (
    <AbsoluteFill style={{ top: 360, alignItems: "center" }}>
      <div style={{ background: "#fffbe8", border: "8px solid #111", borderRadius: 22, padding: "14px 40px", fontFamily: "Montserrat", fontWeight: 900, display: "flex", gap: 40, alignItems: "center", transform: "rotate(-2deg)" }}>
        <span style={{ position: "relative", fontSize: 84, color: "#7a2a1a" }}>JAPÃO<span style={{ position: "absolute", left: -6, top: "50%", height: 14, width: `${strike * 104}%`, background: "#e8201a", borderRadius: 7, transform: "rotate(-6deg)" }} /></span>
        <span style={{ fontSize: 96, color: "#1f9a4a", minWidth: 210 }}>{"MAR".slice(0, n)}</span>
      </div>
    </AbsoluteFill>
  );
};
// V9: anotação à mão nas barras
const BarNote: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[6] + 0.9 || t >= L[7]) return null;
  const k = smooth(t, L[6] + 0.9, L[6] + 1.2);
  return (
    <AbsoluteFill style={{ top: 380, left: 120 }}>
      <div style={{ fontFamily: "Montserrat", fontStyle: "italic", fontWeight: 900, fontSize: 76, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${k})`, transformOrigin: "left" }}>nem começou! ↘</div>
    </AbsoluteFill>
  );
};
// cronômetro da queda
const Stopwatch: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[10] || t >= L[11]) return null;
  const m = Math.round(38 * smooth(t - L[10], 0.2, 2.0));
  return (
    <AbsoluteFill style={{ top: 1180, left: 660 }}>
      <div style={{ width: 340, height: 140, borderRadius: 30, background: "#111", border: "8px solid #ffd400", color: "#ffd400", fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, display: "flex", alignItems: "center", justifyContent: "center" }}>⏱ {String(m).padStart(2, "0")}:00</div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 120, lineHeight: 1 }}>E SE…?</div>
      <div style={{ fontSize: 64, marginTop: 30, background: "#1f2f6b", color: "#ffd21f", padding: "12px 34px", borderRadius: 18, display: "inline-block" }}>toda semana</div>
      <div style={{ fontSize: 72, marginTop: 60 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);

// ================= legenda: UMA palavra por vez =================
const HOT = /buraco|terra|japão|brasil|mar|fundo|doze|quilômetros|vinte|anos|rocha|cento|oitenta|graus|caminho|centro|cinco|mil|duzentos|pá|metade|pular|trinta|oito|minutos|boia|bóia|manda|cavasse/i;
const DANGER = /pararam|derreteria|nem/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, "").replace(/^\.+/, "");
  if (!txt) return null;
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 640, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Poppins, Montserrat", fontWeight: 800, fontSize: txt.length > 9 ? 108 : 132, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const EseBuraco: React.FC = () => {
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
          <Sky c={s3.sky ?? DAY} fog={s3.fog ?? [60, 260]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : (
        <EndCard t={(shot as SE).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.35) 100%)" }} />}
      {s3 && <Hud t={t} />}
      <HookText t={t} />
      <Rewrite t={t} />
      <BarNote t={t} />
      <Stopwatch t={t} />
      {s3 && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa limpa (sem legenda/HUD): Téo com a pá no buraco olhando para cima, globo atrás
export const EseBuracoCapa: React.FC = () => {
  const hp = hand(TP, 0.7, 1, 1);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <Sky c={DAY} fog={[40, 180]} />
        <CamRig cam={{ pos: [1.4, 3.0, 7.4], look: [-0.5, 2.6, 0], fov: 44 }} />
        <Yard t={0} />
        <Sun at={[0, 0, 0]} span={16} />
        <C look={TEO_R6} pos={TP} rotY={0.7} expr="happy" armR={-1.0} armL={-0.9} />
        <Shovel p={[hp[0] + 0.15, hp[1] - 0.55, hp[2] - 0.1]} rot={[0.35, 0.7, -0.15]} />
        <Dirt at={[0.2, 0, 0.2]} t={0.45} t0={0} n={10} />
        <Globe p={[-2.5, 9.5, -12]} r={3.2} rotY={-0.698} line={1} tilt={0.25} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />
    </AbsoluteFill>
  );
};
