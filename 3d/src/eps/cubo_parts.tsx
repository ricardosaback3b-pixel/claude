// Peças de "Nessa cidade, as salas trocam de lugar" (cubo-das-salas, 25/12/2026) — MODELO 2.
// Sala de aço com portinhas redondas (furo de verdade na parede), sininho colorido, número em estêncil,
// cuco de madeira, lâmpada de gaiola, maquete de vidro; cubo gigante de salas; sala da segunda-feira; sala 100; parque.
import React, { useMemo } from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, Cyl, Glow, canvasTex, C, VIZ1, VIZ2, VIZ3, VIZ4 } from "./trem_parts";
import { signTex } from "./toque_parts";
import { Expr } from "../tex";

export const PI = Math.PI;
// ---------------- elenco novo (registrado em estado3d.json > elenco) ----------------
export const NINA: R6Look = { skin: "#b9774f", top: "#f4f0e8", stripes: "#d8302a", pants: "#6fa8dc", straps: "#6fa8dc", pockets: true, hair: "#1a1010", hairStyle: "short", lash: true, boots: "#f4f4f4" };
export const INVENTOR: R6Look = { skin: "#e3b48f", top: "#4a6a3a", pants: "#4a6a3a", suit: true, pockets: true, zip: true, belt: "#5a3a22", hair: "#e8e8ec", hairStyle: "none", boots: "#5a3a22" };
export const LAURO: R6Look = { skin: "#c98a5c", top: "#22305a", pants: "#d8d8e8", stripes: "#3a4a8a", belt: "#3a4a8a", hair: "#8a8a90", hairStyle: "short", mustache: true, boots: "#3a2a20" };
export const VZ1: R6Look = { ...VIZ1, top: "#2f8a7a" };
export const VZ2: R6Look = { ...VIZ2 };
export const VZ3: R6Look = { ...VIZ3, top: "#c8507a" };
export const VZ4: R6Look = { ...VIZ4 };
// cores das notas / sininhos (mesma ordem do cubo_timing.json > cuco > notas)
export const NOTE_COL = ["#ff8a1f", "#3fd16b", "#3a8aff", "#a65aff", "#ff3b30", "#ffd400"];
// face de cada nota: c = teto, b = fundo, r = direita, l = esquerda, f = frente, d = chão
export const NOTE_FACE = ["c", "b", "r", "l", "f", "d"] as const;
export type Face = "b" | "l" | "r" | "f" | "c" | "d";
const BELL: Record<Face, number> = { c: 0, b: 1, r: 2, l: 3, f: 4, d: 5 };

export const S = 8, H = 7.5, HY = 2.4, HR = 1.15; // sala, altura, centro e raio da portinha
const rnd = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// ---------------- texturas ----------------
const steelTex = (tone = "#9aa2ac") => {
  const t = canvasTex("steel" + tone, 512, 512, (g) => {
    g.fillStyle = tone; g.fillRect(0, 0, 512, 512);
    const r = rnd(5);
    for (let i = 0; i < 520; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"; g.fillRect(0, r() * 512, 512, 1 + r() * 2); }
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 4; g.strokeRect(2, 2, 508, 508);
    g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2; g.strokeRect(7, 7, 498, 498);
    for (let k = 0; k < 8; k++) for (const [x, y] of [[20 + k * 67, 20], [20 + k * 67, 492], [20, 20 + k * 67], [492, 20 + k * 67]]) {
      g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(x + 1.5, y + 1.5, 7, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 4, 1 / 4);
  return t;
};
export const numTex = (n: string, fg = "#ffd400", bg = "#2a2e34") => canvasTex("num" + n + fg + bg, 256, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 6; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = fg; g.font = "900 100px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 128, 70);
  g.fillStyle = bg; for (const x of [96, 160]) g.fillRect(x - 3, 14, 6, 100); // pontes do estêncil
});
const noteTex = (c: string) => canvasTex("note" + c, 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  g.font = "900 110px serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 12; g.strokeStyle = "#000"; g.strokeText("♪", 64, 70); g.fillStyle = c; g.fillText("♪", 64, 70);
});
const clockTex = () => canvasTex("cucoclock", 256, 256, (g) => {
  g.fillStyle = "#f4ead0"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.strokeStyle = "#3a2410"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#3a2410"; g.font = "700 34px serif"; g.textAlign = "center"; g.textBaseline = "middle";
  ["XII", "III", "VI", "IX"].forEach((s, i) => { const a = (i * PI) / 2 - PI / 2; g.fillText(s, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); });
  g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.stroke(); g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 128); g.stroke();
});
const stripeTex = () => canvasTex("ninastripe", 64, 64, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f4f0e8" : "#d8302a"; g.fillRect(0, i * 16, 64, 16); } });
const panelTex = (n: number, gold = false) => canvasTex("cpanel" + n + gold, 256, 256, (g) => {
  g.fillStyle = gold ? "#c8a040" : ["#8a929c", "#7e8690", "#949ca6"][n % 3]; g.fillRect(0, 0, 256, 256);
  const r = rnd(n + 3); for (let i = 0; i < 160; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)"; g.fillRect(0, r() * 256, 256, 1 + r() * 2); }
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248);
  for (let k = 0; k < 6; k++) for (const [x, y] of [[16 + k * 45, 14], [16 + k * 45, 242], [14, 16 + k * 45], [242, 16 + k * 45]]) { g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  g.fillStyle = "#1a1c20"; g.beginPath(); g.arc(128, 140, 58, 0, 7); g.fill();
  g.fillStyle = "#ffcf70"; g.beginPath(); g.arc(128, 140, 44, 0, 7); g.fill();
  g.strokeStyle = "#3a3e44"; g.lineWidth = 6; g.beginPath(); g.moveTo(84, 140); g.lineTo(172, 140); g.moveTo(128, 96); g.lineTo(128, 184); g.stroke();
  g.fillStyle = gold ? "#fff4c0" : "#ffd400"; g.font = "900 44px 'Courier New', monospace"; g.textAlign = "center"; g.fillText(gold ? "100" : String(10 + ((n * 37) % 89)), 128, 62);
});
const panelEmi = () => canvasTex("cpanelE", 256, 256, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ffb850"; g.beginPath(); g.arc(128, 140, 44, 0, 7); g.fill(); });

// ---------------- parede com furo redondo (ExtrudeGeometry) ----------------
const wallGeo = new Map<string, THREE.BufferGeometry>();
const holedWall = (w: number, h: number, hy: number | null, r = HR) => {
  const k = [w, h, hy, r].join();
  if (wallGeo.has(k)) return wallGeo.get(k)!;
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.lineTo(-w / 2, 0);
  if (hy !== null) { const hole = new THREE.Path(); hole.absarc(0, hy, r, 0, PI * 2, true); sh.holes.push(hole); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, -0.15);
  wallGeo.set(k, g);
  return g;
};
const matCache = new Map<string, THREE.Material>();
const wallMat = (tone: string) => {
  if (!matCache.has(tone)) matCache.set(tone, new THREE.MeshStandardMaterial({ map: steelTex(tone), roughness: 0.55, metalness: 0.15 }));
  return matCache.get(tone)!;
};
export const Wall: React.FC<{ w: number; h: number; hy?: number | null; tone?: string; p?: [number, number, number]; r?: [number, number, number] }> = ({ w, h, hy = HY, tone = "#9aa2ac", p = [0, 0, 0], r = [0, 0, 0] }) => (
  <mesh geometry={holedWall(w, h, hy)} material={wallMat(tone)} position={p} rotation={r} castShadow receiveShadow />
);

// ---------------- sininho ----------------
export const Bell: React.FC<{ p: [number, number, number]; c: string; lit?: number }> = ({ p, c, lit = 0 }) => (
  <group position={p}>
    <B s={[0.1, 0.35, 0.3]} p={[0, 0.22, -0.12]} c="#3a3e44" cast={false} />
    <mesh position={[0, 0, 0.05]}><cylinderGeometry args={[0.12, 0.3, 0.42, 18, 1, true]} /><meshStandardMaterial color="#c8a040" metalness={0.5} roughness={0.35} emissive={c} emissiveIntensity={lit * 1.6} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.2, 0.05]}><sphereGeometry args={[0.13, 12, 8]} /><meshStandardMaterial color="#c8a040" metalness={0.5} roughness={0.35} emissive={c} emissiveIntensity={lit * 1.6} /></mesh>
    <mesh position={[0, -0.1, 0.05]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.045, 8, 24]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.5 + lit * 2.5} roughness={0.4} /></mesh>
    <mesh position={[0, -0.26, 0.05]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#8a6a2a" /></mesh>
    {lit > 0.05 && <Glow p={[0, 0, 0.3]} s={1.4 + lit * 1.4} c={c} o={Math.min(1, lit)} />}
  </group>
);

// ---------------- portinha (escotilha) em coordenadas locais da parede (+z = dentro da sala) ----------------
export const Hatch: React.FC<{ n: string; open?: number; bell?: string; lit?: number; beyond?: string; hy?: number; noPlate?: boolean }> = ({ n, open = 0, bell = "#ff8a1f", lit = 0, beyond, hy = HY, noPlate }) => (
  <group>
    {/* aro */}
    <mesh position={[0, hy, 0.18]}><torusGeometry args={[HR + 0.08, 0.14, 12, 40]} /><meshStandardMaterial color="#3e444c" metalness={0.4} roughness={0.4} /></mesh>
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * PI * 2; return <mesh key={i} position={[Math.cos(a) * (HR + 0.08), hy + Math.sin(a) * (HR + 0.08), 0.32]}><sphereGeometry args={[0.05, 6, 4]} /><meshStandardMaterial color="#c8ccd4" metalness={0.5} roughness={0.3} /></mesh>; })}
    {/* porta com volante, dobradiça na esquerda */}
    <group position={[-HR, hy, 0.24]} rotation={[0, -open * 1.95, 0]}>
      <group position={[HR, 0, 0]}>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[HR - 0.03, HR - 0.03, 0.12, 40]} /><meshStandardMaterial color="#6a727c" metalness={0.3} roughness={0.45} /></mesh>
        <mesh position={[0, 0, 0.12]}><torusGeometry args={[0.5, 0.06, 8, 24]} /><meshStandardMaterial color="#c8282a" roughness={0.45} /></mesh>
        {[0, 1, 2, 3].map((k) => <B key={k} s={[1.0, 0.07, 0.07]} p={[0, 0, 0.12]} r={[0, 0, (k * PI) / 4]} c="#a0242a" cast={false} />)}
        <Cyl p={[0, 0, 0.12]} r={0.1} h={0.12} c="#2a2a2a" rot={[PI / 2, 0, 0]} />
      </group>
      <B s={[0.16, 0.5, 0.2]} p={[0, 0, -0.04]} c="#2a2e34" cast={false} />
    </group>
    {beyond && open > 0.02 && <><mesh position={[0, hy, -0.3]}><circleGeometry args={[HR, 32]} /><meshBasicMaterial color={beyond} toneMapped={false} /></mesh><Glow p={[0, hy, 0.4]} s={HR * 4 * open} c={beyond} o={0.6 * open} /></>}
    {!noPlate && <mesh position={[0, hy + HR + 0.48, 0.17]}><planeGeometry args={[1.1, 0.55]} /><meshStandardMaterial map={numTex(n)} roughness={0.6} /></mesh>}
    <group position={[0, hy + HR + 1.35, 0.32]} scale={1.5}><Bell p={[0, 0, 0]} c={bell} lit={lit} /></group>
  </group>
);
// portinha no teto/chão (sem furo): disco + aro + sininho
export const HatchFlat: React.FC<{ n: string; open?: number; bell: string; lit?: number; beyond?: string }> = ({ n, open = 0, bell, lit = 0, beyond = "#0a0c10" }) => (
  <group>
    <mesh><torusGeometry args={[HR + 0.08, 0.14, 12, 40]} /><meshStandardMaterial color="#3e444c" metalness={0.4} roughness={0.4} /></mesh>
    <mesh position={[0, 0, -0.02]}><circleGeometry args={[HR, 32]} /><meshBasicMaterial color={beyond} /></mesh>
    <group position={[-HR, 0, 0.05]} rotation={[0, -open * 1.7, 0]}>
      <group position={[HR, 0, 0]}>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[HR - 0.03, HR - 0.03, 0.12, 40]} /><meshStandardMaterial color="#6a727c" metalness={0.3} roughness={0.45} /></mesh>
        <mesh position={[0, 0, 0.12]}><torusGeometry args={[0.5, 0.06, 8, 24]} /><meshStandardMaterial color="#c8282a" roughness={0.45} /></mesh>
        {[0, 1, 2, 3].map((k) => <B key={k} s={[1.0, 0.07, 0.07]} p={[0, 0, 0.12]} r={[0, 0, (k * PI) / 4]} c="#a0242a" cast={false} />)}
      </group>
    </group>
    <mesh position={[0, -HR - 0.5, 0.02]}><planeGeometry args={[1.1, 0.55]} /><meshStandardMaterial map={numTex(n)} roughness={0.6} /></mesh>
    <Bell p={[HR + 0.7, 0, 0.32]} c={bell} lit={lit} />
  </group>
);

// ---------------- cuco ----------------
export const Cuco: React.FC<{ p: [number, number, number]; out?: number; t: number; s?: number; gold?: boolean }> = ({ p, out = 0, t, s = 1, gold }) => {
  const wood = gold ? "#c8a040" : "#7a4a24", dark = gold ? "#8a6a20" : "#4a2a14";
  return (
    <group position={p} scale={s}>
      <B s={[1.3, 1.4, 0.5]} p={[0, 0, 0]} c={wood} rough={0.8} />
      {[-1, 1].map((sd) => <B key={sd} s={[0.95, 0.12, 0.66]} p={[sd * 0.38, 0.88, 0]} r={[0, 0, -sd * 0.62]} c={dark} />)}
      {[-1, 1].map((sd) => <B key={"l" + sd} s={[0.3, 0.5, 0.06]} p={[sd * 0.55, 0.95, 0.28]} r={[0, 0, sd * 0.5]} c="#3a7a3a" cast={false} />)}
      <mesh position={[0, -0.15, 0.26]}><circleGeometry args={[0.42, 32]} /><meshStandardMaterial map={clockTex()} roughness={0.7} /></mesh>
      {/* portinha do passarinho */}
      <B s={[0.36, 0.32, 0.06]} p={[0, 0.48, 0.27]} c="#1a1008" cast={false} />
      <group position={[-0.18, 0.48, 0.3]} rotation={[0, -out * 1.6, 0]}><B s={[0.36, 0.32, 0.04]} p={[0.18, 0, 0]} c={dark} cast={false} /></group>
      <group position={[0, 0.48, 0.1 + out * 0.6]}>
        <B s={[0.26, 0.22, 0.34]} p={[0, 0, 0]} c="#e8b830" rough={0.6} />
        <B s={[0.2, 0.18, 0.16]} p={[0, 0.12, 0.18]} c="#e8b830" rough={0.6} />
        <mesh position={[0, 0.1, 0.32]} rotation={[PI / 2, 0, 0]}><coneGeometry args={[0.05, 0.14, 8]} /><meshStandardMaterial color="#ff6a1a" /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.1, 0.16, 0.24]}><sphereGeometry args={[0.025, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>)}
        <B s={[0.32, 0.04, 0.2]} p={[0, 0.02, -0.02]} r={[0, 0, 0.3 * Math.sin(t * 20) * out]} c="#c89820" cast={false} />
      </group>
      {/* pêndulo e pesos */}
      <group position={[0, -0.7, 0.2]} rotation={[0, 0, 0.35 * Math.sin(t * 3.2)]}><Cyl p={[0, -0.45, 0]} r={0.025} h={0.9} c="#c8a040" metal={0.5} /><mesh position={[0, -0.95, 0]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.05, 20]} /><meshStandardMaterial color="#c8a040" metalness={0.5} roughness={0.3} /></mesh></group>
      {[-0.3, 0.3].map((x, i) => <group key={x}><Cyl p={[x, -1.1 - i * 0.3, 0.05]} r={0.012} h={0.9} c="#888" /><Cyl p={[x, -1.65 - i * 0.3, 0.05]} r={0.09} h={0.4} c="#5a3a1a" /></group>)}
    </group>
  );
};

// ---------------- notas musicais flutuando ----------------
export const Notes: React.FC<{ from: [number, number, number]; t: number; on?: number; dir?: [number, number, number]; n?: number; s?: number; to?: [number, number, number] }> = ({ from, t, on = 1, dir = [0, 1, 1], n = 9, s = 0.7, to }) => (
  <>{Array.from({ length: n }, (_, i) => {
    const k = ((t * 0.55 + i / n) % 1);
    const c = NOTE_COL[i % 6];
    const p: [number, number, number] = to
      ? [from[0] + (to[0] - from[0]) * k + Math.sin(t * 3 + i) * 0.15 * (1 - k), from[1] + (to[1] - from[1]) * k + Math.sin(k * PI) * 0.6, from[2] + (to[2] - from[2]) * k]
      : [from[0] + dir[0] * k * 2.4 + Math.sin(t * 2.5 + i * 1.7) * 0.5, from[1] + dir[1] * k * 2.4, from[2] + dir[2] * k * 2.4 + Math.cos(t * 2 + i) * 0.3];
    const o = on * Math.min(1, k * 6) * Math.min(1, (1 - k) * 4);
    return <sprite key={i} position={p} scale={[s, s, 1]}><spriteMaterial map={noteTex(c)} transparent opacity={o} depthWrite={false} toneMapped={false} /></sprite>;
  })}</>
);

// ---------------- lâmpada de gaiola ----------------
export const CageLamp: React.FC<{ p: [number, number, number]; t: number; swing?: number; i?: number; c?: string }> = ({ p, t, swing = 0.06, i = 30, c = "#ffc070" }) => (
  <group position={p} rotation={[swing * Math.sin(t * 2.1), 0, swing * 0.7 * Math.cos(t * 1.7)]}>
    <Cyl p={[0, -0.6, 0]} r={0.02} h={1.2} c="#222" />
    <group position={[0, -1.4, 0]}>
      <mesh><sphereGeometry args={[0.2, 14, 10]} /><meshStandardMaterial color="#fff4d0" emissive={c} emissiveIntensity={3} toneMapped={false} /></mesh>
      {[0, 1, 2].map((k) => <mesh key={k} rotation={[0, (k * PI) / 3, 0]}><torusGeometry args={[0.3, 0.015, 6, 20]} /><meshStandardMaterial color="#222" /></mesh>)}
      <mesh rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.015, 6, 20]} /><meshStandardMaterial color="#222" /></mesh>
      <B s={[0.24, 0.16, 0.24]} p={[0, 0.32, 0]} c="#2a2a2a" cast={false} />
      <Glow p={[0, 0, 0]} s={2.2} c={c} o={0.8} />
      <pointLight intensity={i} distance={14} decay={1.4} color={c} />
    </group>
  </group>
);

// ---------------- maquete de vidro do cubo ----------------
export const Maquete: React.FC<{ p: [number, number, number]; t: number; rot?: number; away?: number; s?: number; solved?: number }> = ({ p, t, rot = 0, away = 0, s = 1, solved = 0 }) => {
  const cells: [number, number, number][] = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) cells.push([x, y, z]);
  const cs = 0.42;
  const nina = [lerp3(1, -1, away), 1, 1] as [number, number, number];
  return (
    <group position={p} scale={s}>
      <B s={[1.8, 1.8, 0.1]} p={[0, 0, -0.75]} c="#1a2a3a" cast={false} />
      <mesh position={[0, -0.95, -0.2]}><boxGeometry args={[1.6, 0.12, 1.2]} /><meshStandardMaterial color="#c8a040" metalness={0.4} roughness={0.4} /></mesh>
      {cells.map(([x, y, z], i) => {
        const inRot = y === 0;
        const a = inRot ? rot : 0;
        const px = x * cs * Math.cos(a) + z * cs * Math.sin(a), pz = -x * cs * Math.sin(a) + z * cs * Math.cos(a);
        return <mesh key={i} position={[px, y * cs, pz]} rotation={[0, a, 0]}><boxGeometry args={[cs * 0.9, cs * 0.9, cs * 0.9]} /><meshStandardMaterial color={solved > 0.5 ? "#7aff9a" : "#a8e0ff"} transparent opacity={0.42} roughness={0.1} emissive={solved > 0.5 ? "#2a8a3a" : "#2a6a9a"} emissiveIntensity={0.9} depthWrite={false} /></mesh>;
      })}
      <Glow p={[-1 * cs, -1 * cs, 1 * cs]} s={0.45} c="#3a8aff" o={0.9 + 0.1 * Math.sin(t * 8)} />
      <mesh position={[-1 * cs, -1 * cs, 1 * cs]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#3a8aff" toneMapped={false} /></mesh>
      <Glow p={[nina[0] * cs, nina[1] * cs, nina[2] * cs]} s={0.45} c="#ffd400" o={0.9 + 0.1 * Math.sin(t * 8 + 1)} />
      <mesh position={[nina[0] * cs, nina[1] * cs, nina[2] * cs]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#ffd400" toneMapped={false} /></mesh>
      {away > 0.05 && <group position={[0.1, 1.0 * cs + 0.25, 1 * cs]}><B s={[0.7 * away, 0.06, 0.06]} p={[-0.35 * away, 0, 0]} c="#ff3b30" e="#ff3b30" ei={1.5} cast={false} /><mesh position={[-0.7 * away - 0.05, 0, 0]} rotation={[0, 0, PI / 2]}><coneGeometry args={[0.09, 0.18, 3]} /><meshStandardMaterial color="#ff3b30" emissive="#ff3b30" emissiveIntensity={1.5} /></mesh></group>}
    </group>
  );
};
const lerp3 = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------- papel na parede com escrita ao vivo ----------------
export const paperTex = (txt: string, k: number, col = "#1a8a3a", title = "") => canvasTex("pap" + txt + Math.round(k * 20) + col + title, 512, 384, (g) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "rgba(90,120,200,0.35)"; g.lineWidth = 2; for (let y = 60; y < 384; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  if (title) { g.fillStyle = "#333"; g.font = "700 46px serif"; g.textAlign = "center"; g.fillText(title, 256, 50); }
  const n = Math.round(txt.length * Math.min(1, k));
  let fs = 96; g.font = `900 ${fs}px Montserrat, sans-serif`; while (g.measureText(txt).width > 470 && fs > 30) { fs -= 4; g.font = `900 ${fs}px Montserrat, sans-serif`; }
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(txt.slice(0, n), 256, 220);
});
export const Paper: React.FC<{ p: [number, number, number]; txt: string; k: number; col?: string; title?: string; s?: number }> = ({ p, txt, k, col, title, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh><planeGeometry args={[2.0, 1.5]} /><meshStandardMaterial map={paperTex(txt, k, col, title)} roughness={0.9} /></mesh>
    <mesh position={[0, 0.66, 0.02]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#d8302a" /></mesh>
  </group>
);

// ---------------- SALA DE AÇO ----------------
// p = centro do chão; omit = paredes que não aparecem (para a câmera ficar de fora); doors = abertura de cada portinha;
// lit = brilho de cada sininho; beyond = cor vista pelo furo quando aberta.
export type SalaP = { p?: [number, number, number]; n?: number; t: number; omit?: Face[]; doors?: Partial<Record<Face, number>>; lit?: Partial<Record<Face, number>>; beyond?: Partial<Record<Face, string>>; cuco?: number | false; maq?: { rot?: number; away?: number; solved?: number } | false; tone?: string; lamp?: boolean; lampC?: string; children?: React.ReactNode; paper?: { txt: string; k: number; col?: string; title?: string } };
export const Sala: React.FC<SalaP> = ({ p = [0, 0, 0], n = 37, t, omit = ["f"], doors = {}, lit = {}, beyond = {}, cuco = 0, maq = false, tone = "#9aa2ac", lamp = true, lampC = "#ffc070", children, paper }) => {
  const has = (f: Face) => !omit.includes(f);
  const num = (f: Face) => String(n + BELL[f] * 3);
  const hp = (f: Face) => <Hatch n={num(f)} open={doors[f] ?? 0} bell={NOTE_COL[BELL[f]]} lit={lit[f] ?? 0} beyond={beyond[f] ?? "#0c1018"} />;
  return (
    <group position={p}>
      {/* chão com chapa xadrez */}
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[S, S]} /><meshStandardMaterial map={steelTex("#6a7078")} roughness={0.7} metalness={0.15} /></mesh>
      {has("d") && <group position={[-2.2, 0.02, -1.6]} rotation={[-PI / 2, 0, 0]}><HatchFlat n={num("d")} bell={NOTE_COL[5]} lit={lit.d ?? 0} open={doors.d ?? 0} /></group>}
      {has("b") && <group position={[0, 0, -S / 2]}><Wall w={S} h={H} tone={tone} />{hp("b")}</group>}
      {has("l") && <group position={[-S / 2, 0, 0]} rotation={[0, PI / 2, 0]}><Wall w={S} h={H} tone={tone} />{hp("l")}</group>}
      {has("r") && <group position={[S / 2, 0, 0]} rotation={[0, -PI / 2, 0]}><Wall w={S} h={H} tone={tone} />{hp("r")}</group>}
      {has("f") && <group position={[0, 0, S / 2]} rotation={[0, PI, 0]}><Wall w={S} h={H} tone={tone} />{hp("f")}</group>}
      {has("c") && <group position={[0, H, 0]}>
        <mesh rotation={[PI / 2, 0, 0]} receiveShadow><planeGeometry args={[S, S]} /><meshStandardMaterial map={steelTex("#7a828c")} roughness={0.6} side={THREE.DoubleSide} /></mesh>
        <group position={[0, -0.02, 0]} rotation={[PI / 2, 0, 0]}><HatchFlat n={num("c")} bell={NOTE_COL[0]} lit={lit.c ?? 0} open={doors.c ?? 0} beyond={beyond.c ?? "#0c1018"} /></group>
      </group>}
      {/* rodapé e cantoneiras */}
      {has("b") && <B s={[S, 0.3, 0.2]} p={[0, 0.15, -S / 2 + 0.2]} c="#4a5058" cast={false} />}
      {cuco !== false && has("b") && <Cuco p={[2.5, 4.9, -S / 2 + 0.42]} out={cuco} t={t} />}
      {maq && has("b") && <Maquete p={[-2.6, 4.4, -S / 2 + 1.0]} t={t} rot={maq.rot} away={maq.away} solved={maq.solved} />}
      {paper && has("b") && <Paper p={[-2.6, 2.0, -S / 2 + 0.17]} {...paper} />}
      {lamp && <CageLamp p={[1.4, H, 0.8]} t={t} c={lampC} />}
      {children}
    </group>
  );
};

// ---------------- personagens com detalhes extra ----------------
type CharP = { pos: [number, number, number]; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; idle?: number; bob?: number; sit?: number; headTilt?: number };
export const Nina: React.FC<CharP & { cap?: boolean }> = ({ pos, rotY = 0, bob = 0, cap, ...o }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={0.72}>
    <C look={NINA} pos={[0, 0, 0]} bob={bob} {...o} />
    <group position={[0, bob, 0]}>
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.5, 3.85, -0.05]}>
        <mesh><sphereGeometry args={[0.3, 14, 10]} /><meshStandardMaterial color="#1a1010" roughness={0.95} /></mesh>
        <mesh position={[-sd * 0.12, -0.16, 0]} rotation={[0, 0, sd * 0.8]}><torusGeometry args={[0.16, 0.05, 8, 16]} /><meshStandardMaterial color="#ffd400" roughness={0.5} /></mesh>
      </group>)}
      {cap && <HelperCap y={3.85} c="#ffd400" />}
    </group>
  </group>
);
const HelperCap: React.FC<{ y: number; c: string }> = ({ y, c }) => (
  <group position={[0, y, 0]}>
    <mesh><sphereGeometry args={[0.5, 18, 10, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
    <B s={[0.9, 0.06, 0.5]} p={[0, 0.02, 0.45]} c={c} cast={false} />
    <B s={[0.22, 0.22, 0.04]} p={[0, 0.25, 0.47]} c="#c8282a" cast={false} />
  </group>
);
export const TeoCap: React.FC<{ pos: [number, number, number]; rotY?: number; bob?: number }> = ({ pos, rotY = 0, bob = 0 }) => (
  <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]}><HelperCap y={3.82} c="#3a8aff" /></group>
);
export const Inventor: React.FC<CharP & { key2?: boolean; turn?: number }> = ({ pos, rotY = 0, bob = 0, key2 = true, turn = 0, ...o }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <C look={INVENTOR} pos={[0, 0, 0]} bob={bob} {...o} />
    <group position={[0, bob, 0]}>
      {/* cabelo branco arrepiado dos lados */}
      {[-1, 1].map((sd) => <group key={sd}>{[0, 1, 2].map((k) => <B key={k} s={[0.2, 0.26, 0.24]} p={[sd * (0.5 + k * 0.04), 3.35 + 0.18 - k * 0.12, -0.18 + k * 0.14]} r={[0, 0, sd * (0.5 + k * 0.3)]} c="#e8e8ec" cast={false} />)}</group>)}
      {/* óculos redondos dourados + lupa no olho direito */}
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.17, 3.38, 0.48]}><torusGeometry args={[0.12, 0.022, 8, 20]} /><meshStandardMaterial color="#d8b040" metalness={0.6} roughness={0.3} /></mesh>)}
      <B s={[0.12, 0.025, 0.02]} p={[0, 3.4, 0.48]} c="#d8b040" cast={false} />
      <mesh position={[-0.17, 3.38, 0.56]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.12, 0.14, 16, 1, true]} /><meshStandardMaterial color="#3a3a3a" metalness={0.4} roughness={0.4} side={THREE.DoubleSide} /></mesh>
      {/* chave de corda de latão maior que ele, apoiada ao lado */}
      {key2 && <group position={[1.75, 0, 0.3]} rotation={[0, 0, turn]}>
        <Cyl p={[0, 2.2, 0]} r={0.12} h={4.4} c="#c8a040" metal={0.5} />
        <group position={[0, 4.9, 0]}>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.62, 0, 0]}><torusGeometry args={[0.55, 0.13, 10, 24]} /><meshStandardMaterial color="#d8b040" metalness={0.5} roughness={0.3} /></mesh>)}
          <mesh><sphereGeometry args={[0.24, 12, 8]} /><meshStandardMaterial color="#c8a040" metalness={0.5} roughness={0.3} /></mesh>
        </group>
        <B s={[0.4, 0.5, 0.4]} p={[0, 0.25, 0]} c="#a88030" metal={0.5} />
      </group>}
    </group>
  </group>
);
export const Mug: React.FC<{ p: [number, number, number]; steam?: number; t?: number }> = ({ p, steam = 0, t = 0 }) => (
  <group position={p}>
    <Cyl p={[0, 0, 0]} r={0.16} h={0.32} c="#f4f0e6" />
    <mesh position={[0.2, 0, 0]}><torusGeometry args={[0.09, 0.03, 6, 12]} /><meshStandardMaterial color="#f4f0e6" /></mesh>
    <mesh position={[0, 0.15, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.14, 12]} /><meshStandardMaterial color="#3a2010" /></mesh>
    {steam > 0 && [0, 1].map((k) => <Glow key={k} p={[0.05 * Math.sin(t * 3 + k), 0.4 + ((t * 0.5 + k * 0.5) % 1) * 0.6, 0]} s={0.35} c="#ffffff" o={0.25} />)}
  </group>
);
// mãos nos ouvidos (blocos de pele dos lados da cabeça), em coordenadas do personagem
export const EarHands: React.FC<{ pos: [number, number, number]; rotY?: number; skin: string; s?: number }> = ({ pos, rotY = 0, skin, s = 1 }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    {[-1, 1].map((sd) => <B key={sd} s={[0.24, 0.46, 0.42]} p={[sd * 0.58, 3.35, 0.02]} c={skin} cast={false} />)}
  </group>
);
// vizinho tapando os ouvidos
export const Tapando: React.FC<{ look: R6Look; pos: [number, number, number]; rotY?: number; t: number; ph?: number }> = ({ look, pos, rotY = 0, t, ph = 0 }) => (
  <group>
    <C look={look} pos={pos} rotY={rotY} expr="worried" idle={t + ph} armR={-2.75 + 0.05 * Math.sin(t * 5 + ph)} armL={-2.75 + 0.05 * Math.sin(t * 5 + ph + 1)} headTilt={0.08 * Math.sin(t * 3 + ph)} />
    <EarHands pos={pos} rotY={rotY} skin={look.skin} />
  </group>
);

// ---------------- braço solto (para os closes das mãos) ----------------
export const Limb: React.FC<{ a: [number, number, number]; b: [number, number, number]; w: number; sleeve: string; skin: string; cuff?: string; stripes?: boolean }> = ({ a, b, w, sleeve, skin, cuff, stripes }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va); const len = d.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat, len };
  }, [a.join(), b.join()]);
  const st = stripes ? stripeTex() : undefined;
  return (
    <group position={pos} quaternion={quat}>
      <mesh position={[0, -w * 0.4, 0]} castShadow><boxGeometry args={[w, len - w * 0.8, w]} /><meshStandardMaterial color={stripes ? "#ffffff" : sleeve} map={st} roughness={0.7} /></mesh>
      {cuff && <mesh position={[0, len / 2 - w * 0.95, 0]}><boxGeometry args={[w * 1.08, w * 0.35, w * 1.08]} /><meshStandardMaterial color={cuff} roughness={0.6} /></mesh>}
      <mesh position={[0, len / 2 - w * 0.35, 0]} castShadow><boxGeometry args={[w * 0.92, w * 0.85, w * 0.6]} /><meshStandardMaterial color={skin} roughness={0.6} /></mesh>
      <mesh position={[w * 0.5, len / 2 - w * 0.45, 0.05]} castShadow><boxGeometry args={[w * 0.25, w * 0.5, w * 0.3]} /><meshStandardMaterial color={skin} roughness={0.6} /></mesh>
    </group>
  );
};

// ---------------- CUBO GIGANTE (exterior) ----------------
export const CN = 5, CP = 8.6; // 5x5x5 salas, passo
export const CuboGrande: React.FC<{ p?: [number, number, number]; rot?: number; rot2?: number; s?: number; goldAt?: number }> = ({ p = [0, 0, 0], rot = 0, rot2 = 0, s = 1 }) => {
  const mats = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshStandardMaterial({ map: panelTex(i), emissiveMap: panelEmi(), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.2, roughness: 0.55, metalness: 0.15 })), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ map: panelTex(0, true), emissiveMap: panelEmi(), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.6, roughness: 0.35, metalness: 0.3 }), []);
  const geo = useMemo(() => new THREE.BoxGeometry(8, 8, 8), []);
  const h = (CN - 1) / 2;
  const cells: { x: number; y: number; z: number; i: number }[] = [];
  let i = 0;
  for (let x = 0; x < CN; x++) for (let y = 0; y < CN; y++) for (let z = 0; z < CN; z++) {
    if (x > 0 && x < CN - 1 && y > 0 && y < CN - 1 && z > 0 && z < CN - 1) continue;
    cells.push({ x: x - h, y: y - h, z: z - h, i: i++ });
  }
  const layer = (yy: number, a: number, isRow2 = false) => (
    <group rotation={[0, a, 0]}>
      {cells.filter((c) => c.y === yy).map((c) => {
        const isGold = isRow2 && c.x === h && c.z === h;
        return <mesh key={c.i} geometry={geo} material={isGold ? gold : mats[c.i % 6]} position={[c.x * CP, 0, c.z * CP]} />;
      })}
    </group>
  );
  return (
    <group position={p} scale={s}>
      {[-2, -1, 0, 1, 2].map((yy) => <group key={yy} position={[0, yy * CP, 0]}>{layer(yy, yy === 0 ? rot : yy === 1 ? rot2 : 0, yy === 0)}</group>)}
      {/* trilhos entre as camadas */}
      {[-0.5, 0.5].map((yy) => <mesh key={yy} position={[0, yy * CP, 0]}><boxGeometry args={[CN * CP + 0.4, 0.35, CN * CP + 0.4]} /><meshStandardMaterial color="#3a3e44" metalness={0.3} roughness={0.5} /></mesh>)}
    </group>
  );
};

// ---------------- SALA DA SEGUNDA-FEIRA ----------------
export const QUEUE: { look: R6Look; p: [number, number, number]; ry: number }[] = [
  { look: LAURO, p: [-1.2, 0, 0.6], ry: -0.7 },
  { look: VZ1, p: [-2.9, 0, 0.6], ry: -PI / 2 },
  { look: VZ3, p: [1.6, 0, -1.9], ry: PI / 2 },
  { look: VZ2, p: [-0.4, 0, -1.9], ry: PI / 2 },
  { look: VZ4, p: [3.0, 0, 0.6], ry: -PI / 2 },
];
export const Segunda: React.FC<{ t: number; look?: [number, number]; flick?: number; stamp?: number; door?: number }> = ({ t, look, flick = 1, stamp = 0, door = 0 }) => {
  const fl = 1 - flick * 0.25 * (Math.sin(t * 37) > 0.85 ? 1 : 0);
  const ring = 0.08 * Math.sin(t * 60);
  return (
    <group>
      <Sala t={t} tone="#8a8462" lamp={false} cuco={false} omit={["f", "c"]} />
      {/* teto baixo com lâmpadas fluorescentes */}
      <mesh position={[0, H, 0]} rotation={[PI / 2, 0, 0]}><planeGeometry args={[S, S]} /><meshStandardMaterial color="#5a5a44" side={THREE.DoubleSide} /></mesh>
      {[-1.6, 1.6].map((x) => <group key={x}><B s={[0.4, 0.12, 4.5]} p={[x, H - 0.1, 0]} c="#e8ffe0" e="#d8ffd0" ei={2.2 * fl} cast={false} /><pointLight position={[x, H - 0.8, 0]} intensity={26 * fl} distance={14} decay={1.3} color="#d8f4c0" /></group>)}
      {/* placa */}
      <mesh position={[1.9, 5.6, -S / 2 + 0.18]}><planeGeometry args={[3.0, 1.2]} /><meshStandardMaterial map={signTex(["SEGUNDA", "07:00"], "#f4f0e6", "#2a2a2a", 512, 200, "#c8201a")} roughness={0.6} /></mesh>
      {/* despertador tocando */}
      <group position={[-1.9, 5.6, -S / 2 + 0.35]} rotation={[0, 0, ring]}>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.55, 0.3, 24]} /><meshStandardMaterial color="#d8302a" roughness={0.4} /></mesh>
        <mesh position={[0, 0, 0.16]}><circleGeometry args={[0.45, 24]} /><meshStandardMaterial map={clockTex()} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.4, 0.55, 0]}><sphereGeometry args={[0.2, 12, 8, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color="#c8a040" metalness={0.5} roughness={0.3} /></mesh>)}
      </group>
      {/* fila em zigue-zague com fitinha */}
      {[[-4, 1.8], [-1.6, 1.8], [0.8, 1.8], [3.2, 1.8], [-3.2, -0.7], [-0.8, -0.7], [1.6, -0.7], [3.6, -0.7]].map(([x, z], i) => <group key={i}><Cyl p={[x, 0.6, z]} r={0.06} h={1.2} c="#c8ccd4" metal={0.5} /><Cyl p={[x, 0.05, z]} r={0.22} h={0.1} c="#3a3a3a" /></group>)}
      {[[-4, 1.8, -1.6, 1.8], [-1.6, 1.8, 0.8, 1.8], [0.8, 1.8, 3.2, 1.8], [-3.2, -0.7, -0.8, -0.7], [-0.8, -0.7, 1.6, -0.7], [1.6, -0.7, 3.6, -0.7]].map(([x1, z1, x2], i) => <B key={i} s={[x2 - x1, 0.12, 0.04]} p={[(x1 + x2) / 2, 1.08, z1]} c="#c8201a" cast={false} />)}
      {/* mesinha com garrafa de café velho */}
      <group position={[3.0, 0, -3.0]}>
        <B s={[1.4, 1.3, 0.9]} p={[0, 0.65, 0]} c="#5a4a32" />
        <Cyl p={[-0.3, 1.65, 0]} r={0.2} h={0.7} c="#2a2a2a" metal={0.3} />
        <Cyl p={[-0.3, 2.05, 0]} r={0.12} h={0.12} c="#c8201a" />
        <Mug p={[0.3, 1.46, 0.1]} />
      </group>
      {/* porta de saída com carimbo */}
      <group position={[S / 2 - 0.17, 0, 2.0]} rotation={[0, -PI / 2, 0]}>
        <B s={[2.4, 4.4, 0.2]} p={[0, 2.2, 0]} c="#2a2e34" />
        <group position={[-1.1, 0, 0.12]} rotation={[0, -door * 1.4, 0]}><B s={[2.2, 4.2, 0.12]} p={[1.1, 2.15, 0]} c="#6a6a52" /><mesh position={[1.1, 2.6, 0.08]} rotation={[0, 0, -0.18]}><planeGeometry args={[2.0, 0.8]} /><meshBasicMaterial map={stampTex()} transparent opacity={stamp} toneMapped={false} /></mesh></group>
        {door > 0.05 && <mesh position={[0, 2.15, -0.12]}><planeGeometry args={[2.2, 4.2]} /><meshBasicMaterial color="#ffe8b0" toneMapped={false} /></mesh>}
      </group>
      {/* gente na fila, com sono */}
      {QUEUE.map((q, i) => {
        const ry = look ? Math.atan2(look[0] - q.p[0], look[1] - q.p[2]) : q.ry;
        return <group key={i}><C look={q.look} pos={q.p} rotY={ry} expr={look ? "shocked" : i === 0 ? "worried" : "neutral"} idle={t + i * 0.7} armR={i === 0 ? -1.2 : -0.15} armL={-0.15} headTilt={look ? 0 : 0.12} />{i === 0 && <Mug p={handLocal(q.p, ry, -1.2, 1)} steam={1} t={t} />}</group>;
      })}
      <hemisphereLight args={["#d8e0b8", "#3a3424", 1.6]} />
    </group>
  );
};
const stampTex = () => canvasTex("liberado", 512, 200, (g) => {
  g.clearRect(0, 0, 512, 200); g.strokeStyle = "#1a9a3a"; g.lineWidth = 14; g.strokeRect(14, 14, 484, 172);
  g.fillStyle = "#1a9a3a"; g.font = "900 104px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LIBERADO", 256, 104);
});
// mão de um personagem em pé (mesma conta de handAt)
export const handLocal = (pos: [number, number, number], rotY: number, a: number, sd = 1): [number, number, number] => {
  const fwd = Math.max(0, -a);
  const bend = -(0.1 + 0.6 * Math.min(1, fwd / 0.6));
  const y1 = 2.86 - 0.72 * Math.cos(a), z1 = -0.72 * Math.sin(a);
  const y2 = y1 - 0.6 * Math.cos(a + bend), z2 = z1 - 0.6 * Math.sin(a + bend);
  const lx = sd * 1.084, lz = z2;
  return [pos[0] + lx * Math.cos(rotY) + lz * Math.sin(rotY), pos[1] + y2, pos[2] - lx * Math.sin(rotY) + lz * Math.cos(rotY)];
};

// ---------------- SALA 100 (saída) ----------------
const gearGeo = new Map<number, THREE.BufferGeometry>();
const Gear: React.FC<{ p: [number, number, number]; r: number; a: number; c?: string }> = ({ p, r, a, c = "#c8a040" }) => {
  const n = Math.max(8, Math.round(r * 10));
  return (
    <group position={p} rotation={[0, 0, a]}>
      <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[r, r, 0.18, 28]} /><meshStandardMaterial color={c} metalness={0.5} roughness={0.35} /></mesh>
      {Array.from({ length: n }, (_, i) => <B key={i} s={[0.2, 0.24, 0.18]} p={[Math.cos((i / n) * PI * 2) * (r + 0.08), Math.sin((i / n) * PI * 2) * (r + 0.08), 0]} r={[0, 0, (i / n) * PI * 2]} c={c} metal={0.5} cast={false} />)}
      <Cyl p={[0, 0, 0.12]} r={r * 0.25} h={0.1} c="#5a4a2a" rot={[PI / 2, 0, 0]} />
    </group>
  );
};
void gearGeo;
export const Sala100: React.FC<{ t: number; garage?: number; spin?: number; paper?: { txt: string; k: number }; maq?: { rot?: number; solved?: number } }> = ({ t, garage = 0, spin = 1, paper, maq }) => (
  <group>
    <Sala t={t} n={100} tone="#d8e2e8" lampC="#e8fff4" cuco={false} omit={["f", "b"]} beyond={{}} />
    {/* parede do fundo que sobe como porta de garagem */}
    <group position={[0, garage * (H - 0.4), -S / 2]}>
      <B s={[S, H, 0.3]} p={[0, H / 2, 0]} c="#c8d4dc" rough={0.5} />
      {Array.from({ length: 6 }, (_, i) => <B key={i} s={[S, 0.08, 0.36]} p={[0, 0.9 + i * 1.15, 0]} c="#a8b4bc" cast={false} />)}
      {/* painel de engrenagens e alavancas */}
      <group position={[-1.6, 3.6, 0.2]}>
        <B s={[3.6, 3.0, 0.2]} p={[0, 0, 0]} c="#3a3226" />
        <Gear p={[-0.8, 0.5, 0.2]} r={0.75} a={t * spin} />
        <Gear p={[0.55, 0.85, 0.2]} r={0.5} a={-t * spin * 1.5 + 0.2} c="#b89030" />
        <Gear p={[0.6, -0.55, 0.2]} r={0.6} a={-t * spin * 1.25} c="#d8b040" />
        <Gear p={[-1.15, -0.85, 0.2]} r={0.35} a={-t * spin * 2.1} c="#b89030" />
        <group position={[1.4, -1.0, 0.3]} rotation={[0, 0, -0.4 + 0.2 * Math.sin(t * 2)]}><Cyl p={[0, 0.6, 0]} r={0.06} h={1.2} c="#888" metal={0.5} /><mesh position={[0, 1.25, 0]}><sphereGeometry args={[0.16, 12, 8]} /><meshStandardMaterial color="#c8282a" /></mesh></group>
      </group>
      <Cuco p={[2.4, 4.6, 0.42]} out={0} t={t} gold />
      {maq && <Maquete p={[2.4, 2.0, 0.9]} t={t} rot={maq.rot} solved={maq.solved} s={0.9} />}
      {paper && <Paper p={[0.7, 1.3, 0.17]} txt={paper.txt} k={paper.k} col="#1a8a3a" s={0.8} />}
    </group>
    {/* moldura dourada 100 no alto da parede esquerda */}
    <group position={[-S / 2 + 0.2, 5.6, 0]} rotation={[0, PI / 2, 0]}>
      <B s={[2.6, 1.3, 0.12]} p={[0, 0, 0]} c="#d8b040" metal={0.5} rough={0.3} />
      <mesh position={[0, 0, 0.07]}><planeGeometry args={[2.3, 1.0]} /><meshBasicMaterial map={numTex("100", "#fff4c0", "#8a6a20")} toneMapped={false} /></mesh>
    </group>
    <hemisphereLight args={["#e8fff8", "#6a8898", 1.3]} />
    <pointLight position={[0, 5, 2]} intensity={40} distance={16} decay={1.2} color="#d8fff0" />
  </group>
);

// ---------------- PARQUE ----------------
const Tree: React.FC<{ p: [number, number, number]; s?: number; c?: string }> = ({ p, s = 1, c = "#3a9a4a" }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 1.6, 0]} r={0.35} h={3.2} c="#6a4a2a" />
    <mesh position={[0, 4.2, 0]} castShadow><icosahedronGeometry args={[2.1, 0]} /><meshStandardMaterial color={c} roughness={0.9} flatShading /></mesh>
    <mesh position={[0.9, 3.4, 0.6]} castShadow><icosahedronGeometry args={[1.3, 0]} /><meshStandardMaterial color={c} roughness={0.9} flatShading /></mesh>
  </group>
);
export const Parque: React.FC<{ z0?: number }> = ({ z0 = 0 }) => (
  <group position={[0, 0, z0]}>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[220, 220]} /><meshStandardMaterial color="#6ab84a" roughness={0.95} /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.02, -20]} receiveShadow><planeGeometry args={[4, 60]} /><meshStandardMaterial color="#d8c8a0" roughness={0.95} /></mesh>
    {[[-8, -6], [9, -10], [-12, -22], [13, -26], [-6, -34], [7, -40], [-16, -8], [17, -16], [-20, -30], [22, -36]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={0.9 + (i % 3) * 0.2} c={["#3a9a4a", "#4aa83a", "#2f8a3f"][i % 3]} />)}
    {/* banco e flores */}
    <group position={[5, 0, -4]}><B s={[3, 0.2, 1]} p={[0, 1, 0]} c="#8a5a2a" /><B s={[3, 1, 0.15]} p={[0, 1.6, -0.45]} c="#8a5a2a" />{[-1.3, 1.3].map((x) => <B key={x} s={[0.15, 1, 0.9]} p={[x, 0.5, 0]} c="#333" />)}</group>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-4 + (i % 7) * 1.3, 0.25, -3 - Math.floor(i / 7) * 1.1]}><sphereGeometry args={[0.22, 8, 6]} /><meshStandardMaterial color={["#ff6a8a", "#ffd400", "#ffffff", "#c86aff"][i % 4]} /></mesh>)}
  </group>
);
export const Caixa: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[1.1, 0.6, 0.6]} p={[0, 0, 0]} c="#c8282a" rough={0.5} />
    <B s={[1.14, 0.1, 0.64]} p={[0, 0.3, 0]} c="#8a1a1a" cast={false} />
    <B s={[0.5, 0.08, 0.08]} p={[0, 0.5, 0]} c="#222" cast={false} />
  </group>
);
// mesa do café da manhã (lembrança)
export const Cafe: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <B s={[4.4, 0.2, 2.4]} p={[0, 1.3, 0]} c="#a8743a" />
    {[[-2, -1], [2, -1], [-2, 1], [2, 1]].map(([x, z], i) => <B key={i} s={[0.2, 1.3, 0.2]} p={[x, 0.65, z]} c="#7a5228" />)}
    <B s={[4.6, 0.04, 2.6]} p={[0, 1.42, 0]} c="#f4e0e0" cast={false} />
    <Cyl p={[-0.6, 1.6, 0.3]} r={0.42} h={0.3} c="#f4f0e6" />
    <mesh position={[-0.6, 1.76, 0.3]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.36, 16]} /><meshStandardMaterial color="#f4d890" /></mesh>
    <Cyl p={[1.2, 1.7, -0.4]} r={0.2} h={0.5} c="#fff" />
    <B s={[0.6, 0.6, 0.3]} p={[0.3, 1.75, -0.6]} c="#ffd400" />
    <Glow p={[0, 4, 0]} s={8} c="#ffd8a0" o={0.25 + 0.05 * Math.sin(t)} />
  </group>
);
