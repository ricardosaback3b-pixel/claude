// Peças da SÉRIE "Toque de Silêncio" (dono, 18/12/2026) — MODELO 2 (CharR6, luz de cinema, sombras).
// A cidade pequena de noite: uma rua comprida (eixo z) com TAPETE vermelho no meio, casas dos dois lados com janelas amarelas,
// postes, a placa TOQUE DE SILÊNCIO, a torre do relógio na praça (z = -62) e o portão da estrada (z = +70).
// O CAMINHÃO DO SILÊNCIO: preto, sem logotipo, antena de prato que gira no teto.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, Cyl, Label, Glow, canvasTex, mix } from "./trem_parts";

export const V3 = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

// ================= elenco extra (registrado em estado3d.json > elenco) =================
// vizinhos de PANTUFA (pantufa = bota rosa/azul felpuda)
export const PANT1: R6Look = { skin: "#f0c8a8", top: "#7a8ab8", pants: "#5a6a9a", stripes: "#9aa8d8", hair: "#3a2416", hairStyle: "short", boots: "#f4a0c0" };
export const PANT2: R6Look = { skin: "#a8693f", top: "#c86a3a", pants: "#4a3a3a", hair: "#222", hairStyle: "bun", lash: true, boots: "#a0d0f4" };
export const PANT3: R6Look = { skin: "#e8c0a0", top: "#4a8a6a", pants: "#3a4a44", hair: "#c4502a", hairStyle: "bob", lash: true, boots: "#f4e0a0" };
export const PANT4: R6Look = { skin: "#c98a5c", top: "#8a5ab8", pants: "#3a3044", hair: "#9a9aa0", hairStyle: "short", beard: "#9a9aa0", boots: "#f4a0c0" };

// ================= texturas =================
export const signTex = (lines: string[], bg: string, fg: string, w = 512, h = 256, accent?: string) =>
  canvasTex("ts" + lines.join("|") + bg + fg + w + h + (accent ?? ""), w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#111"; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.textAlign = "center"; g.textBaseline = "middle";
    const n = lines.length, lh = (h - 30) / n;
    lines.forEach((t, i) => {
      let sz = Math.min(lh * 0.8, 120);
      g.font = `900 ${sz}px Montserrat, sans-serif`;
      while (g.measureText(t).width > w - 40 && sz > 16) { sz -= 3; g.font = `900 ${sz}px Montserrat, sans-serif`; }
      g.fillStyle = accent && i === n - 1 ? accent : fg;
      g.fillText(t, w / 2, 15 + lh * (i + 0.5) + 4);
    });
  });
const facade = (c: string, seed: number) =>
  canvasTex("tf" + c + seed, 256, 256, (g) => {
    const r = rnd(seed + 7);
    g.fillStyle = c; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 256, r() * 256, 3, 3); }
    g.fillStyle = "rgba(0,0,0,0.12)"; for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 256, 2);
  });
const rugTex = () =>
  canvasTex("rug", 128, 512, (g) => {
    g.fillStyle = "#9a2a2a"; g.fillRect(0, 0, 128, 512);
    g.fillStyle = "#e0b040"; g.fillRect(8, 0, 8, 512); g.fillRect(112, 0, 8, 512);
    g.fillStyle = "#6a1a1a"; for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(64, y + 8); g.lineTo(96, y + 32); g.lineTo(64, y + 56); g.lineTo(32, y + 32); g.fill(); }
    const r = rnd(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.1)"; g.fillRect(r() * 128, r() * 512, 2, 2); }
  });
export const clockTex = (hh: string, red: boolean) =>
  canvasTex("clk" + hh + red, 512, 256, (g) => {
    g.fillStyle = "#0a0a0e"; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#3a3a44"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 242);
    g.font = "900 170px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = red ? "#ff3020" : "#3aff7a"; g.shadowColor = g.fillStyle; g.shadowBlur = 24;
    g.fillText(hh, 256, 136);
  });
const nightView = () =>
  canvasTex("nv", 512, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0a1230"); gr.addColorStop(1, "#2a3a6a");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    const r = rnd(21); for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(255,255,255," + (0.3 + r() * 0.6) + ")"; g.fillRect(r() * 512, r() * 260, 2, 2); }
    g.fillStyle = "#f4f0d8"; g.beginPath(); g.arc(400, 90, 34, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 6; k++) { const x = k * 90 - 10, h = 120 + (k % 3) * 40; g.fillStyle = "#141a2e"; g.fillRect(x, 512 - h, 80, h); g.fillStyle = "#ffd070"; g.fillRect(x + 14, 512 - h + 30, 18, 22); g.fillRect(x + 48, 512 - h + 30, 18, 22); }
  });
export const boardTex = (n: number) =>
  canvasTex("brd" + n, 512, 384, (g) => {
    g.fillStyle = "#1e2a22"; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "#6a4a2a"; g.lineWidth = 22; g.strokeRect(11, 11, 490, 362);
    g.fillStyle = "#f4f0e0"; g.textAlign = "center"; g.font = "900 64px Montserrat, sans-serif"; g.fillText("LEVADOS", 256, 92);
    g.font = "900 150px Montserrat, sans-serif"; g.fillStyle = "#ffd400"; g.fillText(String(n), 256, 250);
    g.strokeStyle = "rgba(244,240,224,0.8)"; g.lineWidth = 6;
    for (let k = 0; k < 7; k++) { const x = 60 + k * 58; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + j * 9, 300); g.lineTo(x + j * 9, 350); g.stroke(); } g.beginPath(); g.moveTo(x - 6, 345); g.lineTo(x + 34, 305); g.stroke(); }
  });

// ================= peças =================
export const Moon: React.FC<{ at: [number, number, number]; span?: number; i?: number; hemi?: number }> = ({ at, span = 30, i = 2.2, hemi = 1.9 }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  return (
    <>
      <primitive object={tgt} position={at} />
      <directionalLight ref={ref} position={[at[0] + 25, at[1] + 40, at[2] + 30]} intensity={i} color="#a8b8ff" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-span} shadow-camera-right={span} shadow-camera-top={span} shadow-camera-bottom={-span} shadow-camera-near={1} shadow-camera-far={160} shadow-bias={-0.0008} />
      <hemisphereLight args={["#7a8ac8", "#2a2030", hemi]} />
      <directionalLight position={[at[0] - 20, at[1] + 8, at[2] - 30]} intensity={0.9} color="#5a78ff" />
    </>
  );
};
// spot quente de cinema num ponto (sem sombra extra, barato)
export const Warm: React.FC<{ at: [number, number, number]; from?: [number, number, number]; i?: number; c?: string; d?: number }> = ({ at, from = [3, 5, 5], i = 60, c = "#ffc890", d = 22 }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  return (<><primitive object={tgt} position={at} /><spotLight ref={ref} position={[at[0] + from[0], at[1] + from[1], at[2] + from[2]]} angle={0.55} penumbra={0.9} intensity={i} distance={d} decay={1.3} color={c} /></>);
};
const Lamp: React.FC<{ p: [number, number, number]; light?: boolean }> = ({ p, light }) => (
  <group position={p}>
    <Cyl p={[0, 2.8, 0]} r={0.09} h={5.6} c="#22222a" metal={0.6} />
    <B s={[0.55, 0.3, 0.55]} p={[0, 5.7, 0]} c="#22222a" e="#ffd890" ei={2.2} />
    <Glow p={[0, 5.45, 0]} s={2.6} c="#ffd890" o={0.75} />
    {light && <pointLight position={[0, 5.2, 0]} intensity={22} distance={13} decay={1.5} color="#ffcf80" />}
  </group>
);
const HCOL = ["#c8b8a0", "#9ab0c8", "#d8a890", "#a8c0a0", "#c8a8c0", "#d8c890"];
const ROOF = ["#6a3a2a", "#3a4a6a", "#5a2a2a", "#2a4a3a"];
// casa: frente virada para a rua (sd = -1 lado esquerdo, frente em +x; sd = 1 direito, frente em -x)
export const House: React.FC<{ z: number; sd: number; k: number; lit?: number[]; door?: string }> = ({ z, sd, k, lit = [1, 1], door = "#5a3a22" }) => {
  const x = sd * 11, fx = x - sd * 4.0, rot = sd < 0 ? Math.PI / 2 : -Math.PI / 2;
  return (
    <group>
      <mesh position={[x, 3.2, z]} castShadow receiveShadow><boxGeometry args={[8, 6.4, 9]} /><meshStandardMaterial map={facade(HCOL[k % 6], k)} roughness={0.9} /></mesh>
      <mesh position={[x, 7.8, z]} rotation={[0, Math.PI / 4, 0]} castShadow><cylinderGeometry args={[0.01, 6.6, 2.8, 4, 1]} /><meshStandardMaterial color={ROOF[k % 4]} roughness={0.8} flatShading /></mesh>
      {[-2.4, 2.4].map((dz, i) => (
        <group key={i}>
          <B s={[0.12, 1.8, 1.7]} p={[fx - sd * 0.02, 3.9, z + dz]} c="#2a2a30" />
          <B s={[0.06, 1.5, 1.4]} p={[fx - sd * 0.08, 3.9, z + dz]} c={lit[i] ? "#ffd070" : "#1a2236"} e={lit[i] ? "#ffb040" : "#000"} ei={lit[i] ? 1.6 : 0} cast={false} />
          {lit[i] ? <Glow p={[fx - sd * 0.5, 3.9, z + dz]} s={2.4} c="#ffc060" o={0.35} /> : null}
          <B s={[0.1, 0.12, 1.9]} p={[fx - sd * 0.12, 2.95, z + dz]} c="#e8e0d0" />
        </group>
      ))}
      <B s={[0.12, 3.0, 1.6]} p={[fx - sd * 0.06, 1.5, z]} c={door} />
      <B s={[0.14, 0.12, 0.12]} p={[fx - sd * 0.14, 1.5, z + 0.5]} c="#d8b040" metal={0.7} />
      <B s={[1.2, 0.08, 2.2]} p={[fx - sd * 0.65, 0.04, z]} c="#7a2a2a" />
      <Label p={[fx - sd * 0.08, 3.3, z]} rotY={rot} txt={String(10 + k * 2)} bg="#f4f0e6" fg="#1a1a2a" s={[0.6, 0.38]} size={110} />
    </group>
  );
};
// O CAMINHÃO DO SILÊNCIO (frente em +x local). ant = ângulo da antena; doors = 0..1 porta traseira aberta; lights = faróis
export const Truck: React.FC<{ p: [number, number, number]; rotY?: number; ant?: number; doors?: number; lights?: number; inside?: number }> = ({ p, rotY = 0, ant = 0, doors = 0, lights = 0, inside = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[6.4, 4.4, 3.8]} p={[-2, 3.1, 0]} c="#141418" rough={0.35} metal={0.5} />
    <B s={[3.0, 3.2, 3.6]} p={[2.7, 2.5, 0]} c="#18181c" rough={0.35} metal={0.5} />
    <B s={[0.06, 1.3, 3.2]} p={[4.22, 3.2, 0]} r={[0, 0, -0.25]} c="#05060a" rough={0.1} metal={0.9} />
    <B s={[1.6, 1.2, 0.06]} p={[2.9, 3.2, 1.81]} c="#05060a" rough={0.1} metal={0.9} />
    <B s={[1.6, 1.2, 0.06]} p={[2.9, 3.2, -1.81]} c="#05060a" rough={0.1} metal={0.9} />
    <B s={[0.2, 0.5, 3.8]} p={[4.2, 1.1, 0]} c="#2a2a30" metal={0.6} />
    {[-1.3, 1.3].map((zz) => <B key={zz} s={[0.1, 0.45, 0.8]} p={[4.25, 1.7, zz]} c="#e8e8f0" e="#fff4d0" ei={lights * 4} cast={false} />)}
    {lights > 0 && [-1.3, 1.3].map((zz) => <Glow key={"g" + zz} p={[4.6, 1.7, zz]} s={2.8} c="#fff4d0" o={lights * 0.9} />)}
    {[-4.2, -1.0, 2.8].map((xx) => [-1.9, 1.9].map((zz) => <mesh key={xx + "_" + zz} position={[xx, 0.75, zz]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.75, 0.75, 0.5, 18]} /><meshStandardMaterial color="#0c0c0e" roughness={0.9} /></mesh>))}
    {[-5.2, 4.21].map((xx) => <B key={xx} s={[0.08, 0.25, 0.9]} p={[xx, 0.95, 0]} c="#d8d8e0" metal={0.6} />)}
    {/* luz vermelha de cima */}
    <B s={[0.3, 0.2, 0.3]} p={[3.6, 4.2, 0]} c="#5a0a0a" e="#ff2010" ei={1.5} />
    {/* antena de prato */}
    <group position={[-2, 5.3, 0]} rotation={[0, ant, 0]}>
      <Cyl p={[0, 0.5, 0]} r={0.12} h={1.0} c="#3a3a44" metal={0.7} />
      <group position={[0.3, 1.5, 0]} rotation={[0, 0, -Math.PI / 2 + 0.35]}>
        <mesh castShadow><sphereGeometry args={[1.25, 24, 10, 0, Math.PI * 2, 0, 0.9]} /><meshStandardMaterial color="#b4b8c6" metalness={0.15} roughness={0.45} side={THREE.DoubleSide} /></mesh>
        <Cyl p={[0, 0.9, 0]} r={0.05} h={1.2} c="#888" metal={0.7} />
        <B s={[0.18, 0.18, 0.18]} p={[0, 1.55, 0]} c="#ff3020" e="#ff3020" ei={1.4} /><Glow p={[0, 1.6, 0]} s={1.2} c="#ff3020" o={0.8} />
      </group>
    </group>
    {/* porta traseira (duas folhas) */}
    {[-1, 1].map((sd) => (
      <group key={sd} position={[-5.22, 3.1, sd * 1.9]} rotation={[0, sd * doors * 1.9, 0]}>
        <B s={[0.08, 4.2, 1.88]} p={[0, 0, -sd * 0.94]} c="#1c1c22" rough={0.4} metal={0.5} />
        <B s={[0.12, 0.8, 0.08]} p={[-0.06, 0, -sd * 1.7]} c="#888" metal={0.7} />
      </group>
    ))}
    {doors > 0 && <><B s={[0.04, 4.1, 3.6]} p={[-5.0, 3.1, 0]} c="#fff4e0" e="#fff0d0" ei={1.8 + inside} cast={false} /><Glow p={[-5.8, 3.1, 0]} s={7} c="#fff0d0" o={doors * 0.9} /><pointLight position={[-6.5, 3.2, 0]} intensity={doors * 16} distance={16} color="#ffe8c8" /></>}
  </group>
);
// placa TOQUE DE SILÊNCIO
export const SignToque: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, 1.7, 0]} r={0.09} h={3.4} c="#555" metal={0.5} />
    <mesh position={[0, 3.9, 0.06]}><planeGeometry args={[3.0, 1.6]} /><meshStandardMaterial map={signTex(["TOQUE DE SILÊNCIO", "22h – 6h", "🤫"], "#f4f0e6", "#1a1a2a", 512, 280, "#d8201a")} side={THREE.DoubleSide} /></mesh>
  </group>
);
// torre do relógio da praça
export const TOWER = V3(0, 0, -64);
export const Tower: React.FC<{ hh: string; red?: boolean }> = ({ hh, red = false }) => (
  <group position={TOWER}>
    <B s={[5, 16, 5]} p={[0, 8, 0]} c="#8a7a6a" />
    <mesh position={[0, 18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><cylinderGeometry args={[0.01, 4.2, 4, 4]} /><meshStandardMaterial color="#4a2a22" flatShading /></mesh>
    <mesh position={[0, 12.5, 2.52]}><planeGeometry args={[4, 2]} /><meshBasicMaterial map={clockTex(hh, red)} toneMapped={false} /></mesh>
    <Glow p={[0, 12.5, 3]} s={5} c={red ? "#ff4030" : "#3aff7a"} o={0.35} />
  </group>
);
// portão da estrada
export const GATE = V3(0, 0, 74);
export const Gate: React.FC<{ close?: number }> = ({ close = 1 }) => (
  <group position={GATE}>
    {[-5.5, 5.5].map((x) => <B key={x} s={[1.2, 6, 1.2]} p={[x, 3, 0]} c="#a89a88" />)}
    {[-5.5, 5.5].map((x) => <group key={'l' + x}><B s={[0.6, 0.4, 0.6]} p={[x, 6.2, -0.7]} c="#22222a" e="#ffd890" ei={2} /><Glow p={[x, 6.0, -0.9]} s={2.6} c="#ffd890" o={0.8} /><pointLight position={[x * 0.7, 5.5, -2.5]} intensity={45} distance={14} color="#ffcf80" /></group>)}
    {[-1, 1].map((sd) => (
      <group key={sd} position={[sd * 4.9, 0, 0]} rotation={[0, -sd * (1 - close) * 1.4, 0]}>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => <B key={k} s={[0.16, 4.6, 0.16]} p={[-sd * (0.4 + k * 0.65), 2.6, 0]} c="#7a7a88" metal={0.3} />)}
        <B s={[4.6, 0.2, 0.2]} p={[-sd * 2.4, 4.6, 0]} c="#7a7a88" metal={0.3} />
        <B s={[4.6, 0.2, 0.2]} p={[-sd * 2.4, 1.0, 0]} c="#7a7a88" metal={0.3} />
      </group>
    ))}
    {close > 0.95 && <>
      {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[-0.6 + k * 0.3, 2.8 + Math.sin(k) * 0.08, -0.15]} rotation={[0, k % 2 ? Math.PI / 2 : 0, 0]}><torusGeometry args={[0.16, 0.05, 8, 16]} /><meshStandardMaterial color="#c8c8d0" metalness={0.8} roughness={0.3} /></mesh>)}
      <B s={[0.45, 0.55, 0.25]} p={[0.15, 2.4, -0.25]} c="#e8b830" metal={0.4} />
    </>}
    <mesh position={[0, 6.6, 0.1]}><planeGeometry args={[6, 1.5]} /><meshStandardMaterial map={signTex(["FECHADO ATÉ 6h"], "#d8201a", "#fff", 512, 128)} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 6.6, -0.1]} rotation={[0, Math.PI, 0]}><planeGeometry args={[6, 1.5]} /><meshStandardMaterial map={signTex(["FECHADO ATÉ 6h"], "#d8201a", "#fff", 512, 128)} /></mesh>
    {/* estrada saindo */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 40]} receiveShadow><planeGeometry args={[9, 80]} /><meshStandardMaterial color="#2a2a30" roughness={0.95} /></mesh>
  </group>
);
// quadro LEVADOS na praça
export const BOARD = V3(-5.6, 0, -50);
export const Board: React.FC<{ n: number }> = ({ n }) => (
  <group position={BOARD} rotation={[0, Math.PI / 2 - 0.3, 0]}>
    {[-1.4, 1.4].map((x) => <Cyl key={x} p={[x, 1.6, -0.05]} r={0.07} h={3.2} c="#4a3a2a" />)}
    <mesh position={[0, 2.9, 0]} castShadow><planeGeometry args={[3.4, 2.55]} /><meshStandardMaterial map={boardTex(n)} roughness={0.8} /></mesh>
  </group>
);
// banco de praça
export const Bench: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[3.2, 0.14, 0.9]} p={[0, 1.0, 0]} c="#7a5a3a" />
    <B s={[3.2, 0.8, 0.12]} p={[0, 1.5, -0.42]} c="#7a5a3a" />
    {[-1.4, 1.4].map((x) => <B key={x} s={[0.12, 1.0, 0.8]} p={[x, 0.5, 0]} c="#2a2a30" metal={0.6} />)}
  </group>
);

// ================= cidade inteira =================
export const TEO_Z = 0, BIA_Z = 12, SNEEZE_Z = -36;
export const TEO_DOOR = V3(-6.6, 0, TEO_Z), BIA_DOOR = V3(6.6, 0, BIA_Z);
export type TownP = { morning?: number; lights?: number; hh?: string; red?: boolean; gate?: number; board?: number; teoDark?: boolean };
export const Town: React.FC<TownP> = ({ morning = 0, hh = "21:50", red = false, gate = 1, board = 37, teoDark = false }) => {
  const zs = [-48, -36, -24, -12, 0, 12, 24, 36, 48];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color={mix("#20242c", "#5a6a4a", morning)} roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><planeGeometry args={[10, 150]} /><meshStandardMaterial color={mix("#2c2e36", "#6a6a70", morning)} roughness={0.9} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} rotation={[-Math.PI / 2, 0, 0]} position={[sd * 6, 0.02, 0]} receiveShadow><planeGeometry args={[2.2, 150]} /><meshStandardMaterial color={mix("#4a4a52", "#a8a49a", morning)} roughness={0.9} /></mesh>)}
      {/* TAPETE no meio da rua */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} receiveShadow><planeGeometry args={[2.6, 140]} /><meshStandardMaterial map={rugTex()} color={mix("#c8b8b8", "#ffffff", morning)} roughness={1} /></mesh>
      {zs.map((z, i) => <House key={"l" + z} z={z} sd={-1} k={i} lit={z === TEO_Z && teoDark ? [0, 0] : [morning < 0.5 ? 1 : 0, morning < 0.5 && i % 3 !== 1 ? 1 : 0]} />)}
      {zs.map((z, i) => <House key={"r" + z} z={z} sd={1} k={i + 3} lit={[morning < 0.5 && i % 2 ? 1 : 0, morning < 0.5 ? 1 : 0]} door={z === BIA_Z ? "#2f7a3a" : "#5a3a22"} />)}
      {[-42, -18, 6, 30].map((z, i) => <Lamp key={"a" + z} p={[-6.3, 0, z]} light={morning < 0.5 && i < 4} />)}
      {[-30, -6, 18, 42].map((z, i) => <Lamp key={"b" + z} p={[6.3, 0, z]} light={morning < 0.5 && i < 4} />)}
      <SignToque p={[5.9, 0, 26]} rotY={-0.5} />
      <SignToque p={[-5.9, 0, -20]} rotY={0.5} />
      <Tower hh={hh} red={red} />
      <Board n={board} />
      <Bench p={[4.6, 0, -52]} rotY={-Math.PI / 2} />
      <Gate close={gate} />
    </group>
  );
};

// ================= quarto do Téo (longe da cidade, em x = 200) =================
export const ROOM = V3(200, 0, 0);
export const SOFA = V3(203, 0, -1.5), WARD = V3(196.5, 0, -2.6), WIN = V3(200, 3.6, -4.9);
export const Room: React.FC<{ hh: string; red?: boolean; wardOpen?: number; lamp?: number; noDoor?: boolean }> = ({ hh, red = false, wardOpen = 0.3, lamp = 1, noDoor = false }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[200, 0.0, 0]} receiveShadow><planeGeometry args={[16, 14]} /><meshStandardMaterial color="#7a5a3e" roughness={0.8} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[200.5, 0.01, 0.5]} receiveShadow><planeGeometry args={[6, 4]} /><meshStandardMaterial color="#3a5a8a" roughness={1} /></mesh>
    <mesh position={[200, 4, -5]} receiveShadow><planeGeometry args={[16, 8]} /><meshStandardMaterial color="#4a6a8a" roughness={0.9} /></mesh>
    <mesh position={[193, 4, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[14, 8]} /><meshStandardMaterial color="#5a7a9a" roughness={0.9} /></mesh>
    <mesh position={[207, 4, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[14, 8]} /><meshStandardMaterial color="#4a6a8a" roughness={0.9} /></mesh>
    {/* janela com a rua de noite */}
    <mesh position={[WIN[0], WIN[1], -4.97]}><planeGeometry args={[3.4, 2.6]} /><meshBasicMaterial map={nightView()} toneMapped={false} /></mesh>
    <B s={[3.7, 0.18, 0.25]} p={[WIN[0], WIN[1] + 1.35, -4.9]} c="#e8e0d0" /><B s={[3.7, 0.18, 0.35]} p={[WIN[0], WIN[1] - 1.35, -4.85]} c="#e8e0d0" />
    <B s={[0.18, 2.8, 0.25]} p={[WIN[0] - 1.75, WIN[1], -4.9]} c="#e8e0d0" /><B s={[0.18, 2.8, 0.25]} p={[WIN[0] + 1.75, WIN[1], -4.9]} c="#e8e0d0" /><B s={[0.1, 2.6, 0.2]} p={[WIN[0], WIN[1], -4.9]} c="#e8e0d0" />
    {/* cortinas */}
    <B s={[0.7, 3.4, 0.1]} p={[WIN[0] - 2.2, WIN[1] - 0.1, -4.8]} c="#c84a3a" /><B s={[0.7, 3.4, 0.1]} p={[WIN[0] + 2.2, WIN[1] - 0.1, -4.8]} c="#c84a3a" />
    {/* relógio digital na parede da esquerda */}
    <mesh position={[193.05, 5.2, 0.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.2, 1.1]} /><meshBasicMaterial map={clockTex(hh, red)} toneMapped={false} /></mesh>
    <Glow p={[193.4, 5.2, 0.5]} s={2.6} c={red ? "#ff4030" : "#3aff7a"} o={0.3} />
    {/* sofá */}
    <group position={SOFA}>
      <B s={[3.6, 0.9, 1.6]} p={[0, 0.65, 0]} c="#3a6a5a" /><B s={[3.6, 1.3, 0.45]} p={[0, 1.5, -0.6]} c="#2f5a4a" />
      <B s={[0.45, 1.2, 1.6]} p={[-1.8, 1.0, 0]} c="#2f5a4a" /><B s={[0.45, 1.2, 1.6]} p={[1.8, 1.0, 0]} c="#2f5a4a" />
      <B s={[0.9, 0.6, 0.3]} p={[0.9, 1.4, -0.25]} r={[0.2, 0, 0.1]} c="#f2b632" />
    </group>
    {/* armário */}
    <group position={WARD}>
      <B s={[2.8, 0.12, 1.6]} p={[0, 5.54, 0]} c="#8a5a32" /><B s={[2.8, 0.12, 1.6]} p={[0, 0.06, 0]} c="#8a5a32" /><B s={[0.1, 5.6, 1.6]} p={[-1.35, 2.8, 0]} c="#8a5a32" /><B s={[0.1, 5.6, 1.6]} p={[1.35, 2.8, 0]} c="#8a5a32" /><B s={[2.6, 0.08, 0.08]} p={[0, 5.0, -0.2]} c="#c8c8d0" metal={0.6} />{[-0.8, 0.9].map((x) => <B key={x} s={[0.7, 1.6, 0.06]} p={[x, 4.1, -0.2]} r={[0, 0, 0]} c={x < 0 ? "#c84a3a" : "#3a6ab8"} />)}
      <B s={[2.6, 5.3, 0.06]} p={[0, 2.8, -0.74]} c="#2a1a10" />
      {!noDoor && [-1, 1].map((sd) => <group key={sd} position={[sd * 1.35, 2.8, 0.82]} rotation={[0, sd * wardOpen * 1.6, 0]}><B s={[1.32, 5.3, 0.1]} p={[-sd * 0.66, 0, 0]} c="#9a6a3a" /><B s={[0.08, 0.5, 0.1]} p={[-sd * 1.15, 0, 0.08]} c="#d8b040" metal={0.7} /></group>)}
    </group>
    {/* mesinha, abajur, cama */}
    <B s={[1.0, 1.0, 1.0]} p={[205.6, 0.5, -3.6]} c="#6a4a2a" />
    <Cyl p={[205.6, 1.4, -3.6]} r={0.08} h={0.8} c="#333" />
    <mesh position={[205.6, 2.0, -3.6]}><cylinderGeometry args={[0.3, 0.5, 0.6, 16]} /><meshStandardMaterial color="#f4e0b0" emissive="#ffc870" emissiveIntensity={lamp * 1.2} /></mesh>
    <pointLight position={[205.6, 2.4, -3.2]} intensity={lamp * 30} distance={14} decay={1.4} color="#ffc070" />
    <B s={[3, 0.8, 4.4]} p={[204.8, 0.4, 3.2]} c="#2f4f8f" /><B s={[3, 0.35, 1]} p={[204.8, 0.95, 1.4]} c="#f4f0e6" />
    {/* copo d'água */}
    <Cyl p={[204.6, 1.15, -1.0]} r={0.12} h={0.3} c="#9ad0ff" />
  </group>
);
