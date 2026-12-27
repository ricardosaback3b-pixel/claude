// Peças de "Nessa cidade, ninguém enxerga as cores" (cidade-sem-cor, dom 27/12/2026) — MODELO 2.
// Cidade cinza: o cinza é feito na tela (Cor.tsx, filtro com furo em volta do pote). Aqui as peças têm as cores reais.
import React, { useMemo } from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, Cyl, Glow, canvasTex, C, VIZ1, VIZ2, VIZ3, VIZ4, ROUPAO, ROUPAO2 } from "./trem_parts";
import { signTex } from "./toque_parts";
import { handLocal } from "./cubo_parts";
import type { Expr } from "../tex";

export const PI = Math.PI;
export type V3 = [number, number, number];
const rnd = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// ---------------- elenco novo (registrado em estado3d.json > elenco, modelo 2) ----------------
export const FLORA: R6Look = { skin: "#e8b896", top: "#4a6a9a", pants: "#8a8a90", pockets: true, zip: true, hairStyle: "none", lash: true, boots: "#f4f4f4" };
export const JAIRO: R6Look = { skin: "#c98a5c", top: "#8ab8d8", pants: "#a89a7a", straps: "#6a3a22", pockets: true, hairStyle: "none", mustache: true, boots: "#e8e2d4" };
export const JAIRO_PIJ: R6Look = { skin: "#c98a5c", top: "#9ab0d8", pants: "#9ab0d8", stripes: "#e8eef8", hairStyle: "none", mustache: true, boots: "#e8e2d4" };
export const VZA: R6Look = { ...VIZ1, top: "#2f8a7a" };
export const VZB: R6Look = { ...VIZ2 };
export const VZC: R6Look = { ...VIZ3, top: "#c8507a" };
export const VZD: R6Look = { ...VIZ4 };
export const PIJ1: R6Look = { ...ROUPAO };
export const PIJ2: R6Look = { ...ROUPAO2 };
export const ORANGE = ["#ff7a1a", "#e85d0a", "#ffa04a"];

type CharP = { pos: V3; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; idle?: number; bob?: number; sit?: number; headTilt?: number };

// FLORA: escala 0,9, cabelo laranja cacheado em mechas de 3 tons, presilha branca, sardas
const HAIR_PTS: [number, number, number, number][] = (() => {
  const r = rnd(11); const out: [number, number, number, number][] = [];
  for (let i = 0; i < 34; i++) {
    const a = r() * PI * 2, el = r() * 1.2 - 0.2;
    const x = Math.cos(a) * 0.52 * Math.cos(el), z = Math.sin(a) * 0.5 * Math.cos(el) - 0.08, y = 3.62 + Math.sin(el) * 0.36;
    if (z > 0.18 && y < 3.86) continue; // deixa o rosto livre
    out.push([x, y, z, 0.17 + r() * 0.1]);
  }
  // volume atrás e dos lados descendo até o ombro
  for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1; out.push([sd * (0.46 + r() * 0.12), 3.1 + r() * 0.5, -0.25 + r() * 0.35, 0.16 + r() * 0.07]); }
  for (let i = 0; i < 8; i++) out.push([-0.4 + r() * 0.8, 3.0 + r() * 0.6, -0.42, 0.2]);
  return out;
})();
export const Flora: React.FC<CharP & { hairOn?: number }> = ({ pos, rotY = 0, bob = 0, ...o }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={0.9}>
    <C look={FLORA} pos={[0, 0, 0]} bob={bob} {...o} />
    <group position={[0, bob, 0]} rotation={[o.headTilt ?? 0, 0, 0]}>
      {HAIR_PTS.map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[s, 10, 8]} /><meshStandardMaterial color={ORANGE[i % 3]} roughness={0.75} /></mesh>)}
      {/* franja */}
      {[-0.3, -0.1, 0.12, 0.32].map((x, i) => <mesh key={"f" + i} position={[x, 3.82, 0.36]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color={ORANGE[(i + 1) % 3]} roughness={0.75} /></mesh>)}
      {/* presilha branca */}
      <B s={[0.12, 0.34, 0.1]} p={[0.5, 3.72, 0.22]} r={[0, 0, -0.4]} c="#ffffff" cast={false} />
      {/* sardas */}
      {[[-0.16, 3.24], [-0.1, 3.2], [-0.2, 3.18], [0.16, 3.24], [0.1, 3.2], [0.2, 3.18]].map(([x, y], i) => <mesh key={"s" + i} position={[x, y, 0.462]}><circleGeometry args={[0.018, 8]} /><meshBasicMaterial color="#b0603a" /></mesh>)}
      {/* camiseta branca aparecendo na gola */}
      <B s={[0.5, 0.3, 0.06]} p={[0, 2.72, 0.37]} c="#f4f4f4" cast={false} />
    </group>
  </group>
);

// SEU JAIRO: careca, cabelo branco dos lados, bigode branco grosso, suspensório, meia ROXA numa canela, brocha
export const Jairo: React.FC<CharP & { pij?: boolean; brush?: boolean; touca?: boolean }> = ({ pos, rotY = 0, bob = 0, pij, brush, touca, ...o }) => {
  const hp = handLocal([0, 0, 0], 0, o.armR ?? 0, 1);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <C look={pij ? JAIRO_PIJ : JAIRO} pos={[0, 0, 0]} bob={bob} {...o} />
      <group position={[0, bob, 0]}>
        <group rotation={[o.headTilt ?? 0, 0, 0]}>
          {[-1, 1].map((sd) => <group key={sd}>{[0, 1, 2].map((k) => <B key={k} s={[0.16, 0.24, 0.24]} p={[sd * (0.48 + k * 0.02), 3.3 + 0.12 - k * 0.1, -0.2 + k * 0.16]} c="#e8e8ec" cast={false} />)}</group>)}
          <B s={[0.46, 0.09, 0.06]} p={[0, 3.255, 0.47]} c="#f0f0f4" cast={false} />
          <B s={[0.12, 0.08, 0.06]} p={[-0.25, 3.22, 0.47]} r={[0, 0, 0.5]} c="#f0f0f4" cast={false} />
          <B s={[0.12, 0.08, 0.06]} p={[0.25, 3.22, 0.47]} r={[0, 0, -0.5]} c="#f0f0f4" cast={false} />
          {touca && <group position={[0.08, 4.22, -0.12]} rotation={[-0.35, 0, -0.3]}>
            <mesh><coneGeometry args={[0.5, 1.0, 16]} /><meshStandardMaterial color="#5a6ab8" roughness={0.9} /></mesh>
            <mesh position={[0, -0.45, 0]}><torusGeometry args={[0.46, 0.08, 8, 20]} /><meshStandardMaterial color="#f4f4f4" roughness={0.9} /></mesh>
            <mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.13, 10, 8]} /><meshStandardMaterial color="#f4f4f4" roughness={0.9} /></mesh>
          </group>}
        </group>
        {/* meias até a canela: uma ROXA (perna esquerda), outra branca */}
        {o.walk == null && !(o.sit) && <>
          <B s={[0.74, 0.5, 0.74]} p={[-0.37, 0.42, 0]} c="#7a3ab8" cast={false} rough={0.95} />
          <B s={[0.74, 0.5, 0.74]} p={[0.37, 0.42, 0]} c="#f0f0f0" cast={false} rough={0.95} />
        </>}
        {brush && <group position={hp} rotation={[0.3 + (o.armR ?? 0), 0, 0]}>
          <B s={[0.1, 0.55, 0.1]} p={[0, -0.05, 0.3]} c="#8a5a2a" cast={false} />
          <B s={[0.34, 0.14, 0.18]} p={[0, -0.36, 0.3]} c="#9a9a9a" cast={false} />
          <B s={[0.32, 0.26, 0.14]} p={[0, -0.55, 0.3]} c="#3a6ad8" cast={false} />
        </group>}
      </group>
    </group>
  );
};

// ---------------- O POTE ----------------
const SW_COL = ["#ff3b30", "#ff8a1f", "#ffd400", "#3fd16b", "#3a8aff", "#a65aff", "#ff4fa8"];
export const Pote: React.FC<{ p: V3; t: number; s?: number; on?: number; open?: number; empty?: boolean; rot?: V3; light?: boolean }> = ({ p, t, s = 1, on = 1, open = 0, empty = false, rot = [0, 0, 0], light = true }) => {
  const lc = SW_COL[Math.floor(t * 2) % 7];
  return (
    <group position={p} rotation={rot} scale={s}>
      {/* vidro */}
      <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.4, 0.42, 0.9, 28, 1, true]} /><meshPhysicalMaterial color={empty ? "#a8b0b8" : "#e8f6ff"} transparent opacity={empty ? 0.55 : 0.3} roughness={0.08} metalness={0} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.42, 28]} /><meshStandardMaterial color="#8a9aa4" roughness={0.3} /></mesh>
      <mesh position={[0, 0.9, 0]}><torusGeometry args={[0.36, 0.05, 8, 28]} /><meshStandardMaterial color="#d8eef8" transparent opacity={0.5} roughness={0.1} /></mesh>
      {/* tampa de rosca de latão com selo */}
      <group position={[0, 0.98 + open * 0.5, open * 0.25]} rotation={[open * -0.9, t * 0 + open * 2, 0]}>
        <mesh><cylinderGeometry args={[0.39, 0.39, 0.18, 28]} /><meshStandardMaterial color="#c8a040" metalness={0.6} roughness={0.3} /></mesh>
        {Array.from({ length: 14 }, (_, i) => <B key={i} s={[0.04, 0.16, 0.05]} p={[Math.cos(i / 14 * PI * 2) * 0.39, 0, Math.sin(i / 14 * PI * 2) * 0.39]} r={[0, -i / 14 * PI * 2, 0]} c="#a88030" metal={0.6} cast={false} />)}
        <mesh position={[0, 0.095, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.18, 20]} /><meshStandardMaterial color="#b8201a" roughness={0.5} /></mesh>
        <mesh position={[0, 0.1, 0]} rotation={[-PI / 2, 0, 0]}><ringGeometry args={[0.09, 0.12, 16]} /><meshStandardMaterial color="#f4d890" roughness={0.5} /></mesh>
      </group>
      {/* redemoinho de cores */}
      {!empty && on > 0.02 && <>
        {Array.from({ length: 14 }, (_, i) => {
          const a = t * 2.6 + i * 0.9, rr = 0.12 + (i % 3) * 0.08, y = 0.2 + ((i * 0.13 + t * 0.35) % 0.6);
          return <mesh key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]}><sphereGeometry args={[0.07 + (i % 2) * 0.03, 10, 8]} /><meshBasicMaterial color={SW_COL[i % 7]} toneMapped={false} transparent opacity={on} /></mesh>;
        })}
        <Glow p={[0, 0.45, 0]} s={1.6 * on} c={lc} o={0.7 * on} />
        <Glow p={[0, 0.95, 0]} s={1.2 * on} c={SW_COL[(Math.floor(t * 2) + 3) % 7]} o={0.6 * on} />
        {light && <pointLight position={[0, 0.6, 0.3]} intensity={6 * on} distance={4} decay={1.5} color={lc} />}
      </>}
    </group>
  );
};

// ---------------- CASA de dois andares (frente para a rua; sd -1 = esquerda, frente em +x) ----------------
const HCOL = ["#f2d06a", "#8ec88a", "#f2a0b8", "#8ab8e8", "#f0b07a", "#c8a8e8"];
const ROOF = ["#a83a2a", "#3a5a8a", "#7a3a5a", "#3a7a4a"];
const facadeTex = (c: string, seed: number) => canvasTex("cf" + c + seed, 256, 256, (g) => {
  const r = rnd(seed + 7);
  g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 256, r() * 256, 3, 3); }
  g.fillStyle = "rgba(0,0,0,0.10)"; for (let x = 0; x < 256; x += 18) g.fillRect(x, 0, 2, 256);
});
const gableGeo = (() => {
  const sh = new THREE.Shape(); sh.moveTo(-4.4, 0); sh.lineTo(4.4, 0); sh.lineTo(0, 3.0); sh.lineTo(-4.4, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 9.6, bevelEnabled: false }); g.translate(0, 0, -4.8); return g;
})();
export const Casa: React.FC<{ z: number; sd: number; k: number; lit?: number[]; balcony?: boolean; night?: number }> = ({ z, sd, k, lit = [0, 0, 0, 0], balcony }) => {
  const x = sd * 11, fx = x - sd * 4.0;
  return (
    <group>
      <mesh position={[x, 4.2, z]} castShadow receiveShadow><boxGeometry args={[8, 8.4, 9]} /><meshStandardMaterial map={facadeTex(HCOL[k % 6], k)} roughness={0.9} /></mesh>
      <mesh geometry={gableGeo} position={[x, 8.4, z]} castShadow><meshStandardMaterial color={ROOF[k % 4]} roughness={0.8} flatShading /></mesh>
      <B s={[8.8, 0.3, 9.8]} p={[x, 8.45, z]} c="#e8e4dc" cast={false} />
      {[[-2.4, 2.6], [2.4, 2.6], [-2.4, 6.0], [2.4, 6.0]].map(([dz, y], i) => (
        <group key={i}>
          <B s={[0.14, 1.9, 1.7]} p={[fx - sd * 0.02, y, z + dz]} c="#f4f0e6" />
          <B s={[0.06, 1.6, 1.4]} p={[fx - sd * 0.08, y, z + dz]} c={lit[i] ? "#ffd070" : "#28344a"} e={lit[i] ? "#ffb040" : "#000"} ei={lit[i] ? 1.5 * lit[i] : 0} cast={false} />
          <B s={[0.1, 0.08, 1.4]} p={[fx - sd * 0.1, y, z + dz]} c="#f4f0e6" cast={false} />
          <B s={[0.3, 0.12, 2.0]} p={[fx - sd * 0.15, y - 1.0, z + dz]} c="#e8e4dc" cast={false} />
          {i < 2 && <mesh position={[fx - sd * 0.35, y - 0.85, z + dz]}>{/* floreira */}<boxGeometry args={[0.4, 0.3, 1.6]} /><meshStandardMaterial color="#8a5a3a" /></mesh>}
          {i < 2 && [0, 1, 2, 3].map((f) => <mesh key={f} position={[fx - sd * 0.38, y - 0.6, z + dz - 0.6 + f * 0.4]}><sphereGeometry args={[0.16, 8, 6]} /><meshStandardMaterial color={["#ff3b4a", "#ffd400", "#ff6ab0", "#ffffff"][(f + k) % 4]} /></mesh>)}
          {lit[i] ? <Glow p={[fx - sd * 0.5, y, z + dz]} s={2.6} c="#ffc060" o={0.4 * lit[i]} /> : null}
        </group>
      ))}
      <B s={[0.14, 3.0, 1.6]} p={[fx - sd * 0.06, 1.5, z]} c={["#5a3a22", "#2f5a8a", "#8a2a2a"][k % 3]} />
      <B s={[0.16, 0.12, 0.12]} p={[fx - sd * 0.15, 1.5, z + 0.5]} c="#d8b040" metal={0.7} />
      <B s={[1.4, 0.2, 2.4]} p={[fx - sd * 0.7, 0.1, z]} c="#8a8a8a" />
      {balcony && <group>
        <B s={[1.6, 0.22, 3.0]} p={[fx - sd * 0.8, 4.75, z + 2.4]} c="#e8e4dc" />
        {[-1.4, -0.7, 0, 0.7, 1.4].map((dz) => <B key={dz} s={[0.08, 1.0, 0.08]} p={[fx - sd * 1.55, 5.35, z + 2.4 + dz]} c="#f4f4f4" cast={false} />)}
        <B s={[0.12, 0.1, 3.0]} p={[fx - sd * 1.55, 5.85, z + 2.4]} c="#f4f4f4" cast={false} />
      </group>}
    </group>
  );
};

// cerca branca (textura vazada)
const fenceTex = () => { const t = canvasTex("fence", 256, 64, (g) => { g.clearRect(0, 0, 256, 64); g.fillStyle = "#f4f4f0"; for (let x = 4; x < 256; x += 32) { g.fillRect(x, 10, 18, 54); g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 9, 0); g.lineTo(x + 18, 10); g.fill(); } g.fillRect(0, 22, 256, 7); g.fillRect(0, 46, 256, 7); }); t.wrapS = THREE.RepeatWrapping; return t; };
const Fence: React.FC<{ x: number; z0: number; z1: number }> = ({ x, z0, z1 }) => {
  const L = Math.abs(z1 - z0); const tx = useMemo(() => { const t = fenceTex().clone(); t.needsUpdate = true; t.repeat.set(L / 2.4, 1); return t; }, [L]);
  return <mesh position={[x, 0.55, (z0 + z1) / 2]} rotation={[0, PI / 2, 0]}><planeGeometry args={[L, 1.1]} /><meshStandardMaterial map={tx} transparent alphaTest={0.5} side={THREE.DoubleSide} roughness={0.8} /></mesh>;
};
export const Poste: React.FC<{ p: V3; on?: number }> = ({ p, on = 0 }) => (
  <group position={p}>
    <Cyl p={[0, 0.2, 0]} r={0.22} h={0.4} c="#1e1e24" metal={0.5} />
    <Cyl p={[0, 2.9, 0]} r={0.09} h={5.6} c="#24242a" metal={0.6} />
    <B s={[0.8, 0.08, 0.08]} p={[0, 5.5, 0]} c="#24242a" />
    <mesh position={[0, 5.9, 0]}><cylinderGeometry args={[0.15, 0.32, 0.5, 6]} /><meshStandardMaterial color="#ffe8b0" emissive="#ffc870" emissiveIntensity={on * 2.2} /></mesh>
    <mesh position={[0, 6.25, 0]}><coneGeometry args={[0.4, 0.3, 6]} /><meshStandardMaterial color="#24242a" /></mesh>
    {on > 0 && <Glow p={[0, 5.9, 0]} s={2.8} c="#ffd890" o={0.7 * on} />}
    {on > 0 && <pointLight position={[0, 5.6, 0]} intensity={18 * on} distance={12} decay={1.5} color="#ffcf80" />}
  </group>
);
export const Placa: React.FC<{ p: V3; rotY?: number; lines: string[]; s?: [number, number]; bg?: string; fg?: string }> = ({ p, rotY = 0, lines, s = [2.4, 1.0], bg = "#2a5a8a", fg = "#ffffff" }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, 1.4, -0.06]} r={0.06} h={2.8} c="#3a3a40" metal={0.5} />
    <mesh position={[0, 3.0, 0]}><planeGeometry args={s} /><meshStandardMaterial map={signTex(lines, bg, fg, 512, Math.round(512 * s[1] / s[0]))} roughness={0.6} side={THREE.DoubleSide} /></mesh>
  </group>
);

// RUA 7: casas dos dois lados (x = ±11, frentes em ±7), calçadas de pedra, cercas, postes, placa
export const ZS = [-36, -24, -12, 0, 12, 24, 36];
export const FLORA_Z = 12; // casa da Flora: lado direito, sacada no 2º andar (frente em x = 7)
export const BAL: V3 = [5.9, 4.86, FLORA_Z + 2.4]; // pé da Flora na sacada
export const Rua: React.FC<{ night?: number; lit?: (i: number) => number; lamps?: number }> = ({ night = 0, lit, lamps }) => {
  const on = lamps ?? night;
  const stoneTex = useMemo(() => { const t = canvasTex("pedra", 256, 256, (g) => { g.fillStyle = "#9a948a"; g.fillRect(0, 0, 256, 256); const r = rnd(4); for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.06)`; g.fillRect(x + ((y / 32) % 2) * 16, y, 30, 30); g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2; g.strokeRect(x + ((y / 32) % 2) * 16, y, 30, 30); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 40); return t; }, []);
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#5a7a4a" roughness={0.95} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><planeGeometry args={[10, 110]} /><meshStandardMaterial color="#4a4a52" roughness={0.9} /></mesh>
      {[-20, -10, 0, 10, 20, 30, -30, 40, -40].map((z) => <mesh key={z} rotation={[-PI / 2, 0, 0]} position={[0, 0.012, z]}><planeGeometry args={[0.25, 4]} /><meshStandardMaterial color="#e8e0b0" /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={sd} rotation={[-PI / 2, 0, 0]} position={[sd * 6, 0.06, 0]} receiveShadow><planeGeometry args={[2.2, 110]} /><meshStandardMaterial map={stoneTex} roughness={0.9} /></mesh>)}
      {[-1, 1].map((sd) => <B key={"g" + sd} s={[0.25, 0.14, 110]} p={[sd * 4.9, 0.07, 0]} c="#b8b4aa" cast={false} />)}
      {ZS.map((z, i) => <Casa key={"l" + z} z={z} sd={-1} k={i} lit={lit ? [lit(i * 4), lit(i * 4 + 1), lit(i * 4 + 2), lit(i * 4 + 3)] : [0, 0, 0, 0]} />)}
      {ZS.map((z, i) => <Casa key={"r" + z} z={z} sd={1} k={i + 3} balcony={z === FLORA_Z} lit={lit ? [lit(100 + i * 4), lit(101 + i * 4), lit(102 + i * 4), lit(103 + i * 4)] : [0, 0, 0, 0]} />)}
      {ZS.map((z) => [-1, 1].map((sd) => <group key={z + "f" + sd}><Fence x={sd * 6.95} z0={z - 4.6} z1={z - 1.3} /><Fence x={sd * 6.95} z0={z + 1.3} z1={z + 4.6} /></group>))}
      {[-30, -6, 18, 42].map((z) => <Poste key={"a" + z} p={[-5.3, 0, z]} on={on} />)}
      {[-18, 6, 30].map((z) => <Poste key={"b" + z} p={[5.3, 0, z]} on={on} />)}
      <Placa p={[-5.4, 0, 3.5]} rotY={0.5} lines={["RUA 7", "CASAS 1–24"]} />
    </group>
  );
};

// caixa de mudança com o nome
export const CaixaM: React.FC<{ p: V3; rotY?: number; s?: number; txt?: string }> = ({ p, rotY = 0, s = 1, txt = "FLORA" }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <B s={[1.0, 0.75, 0.75]} p={[0, 0.375, 0]} c="#c8a070" rough={0.95} />
    <B s={[1.02, 0.06, 0.2]} p={[0, 0.76, 0]} c="#d8c8a0" cast={false} />
    <mesh position={[0, 0.4, 0.38]}><planeGeometry args={[0.8, 0.34]} /><meshStandardMaterial map={signTex([txt], "#f4ecd8", "#1a1a1a", 256, 108)} roughness={0.9} /></mesh>
  </group>
);
// caminhão de mudança (frente em +z local)
export const CaminhaoM: React.FC<{ p: V3; rotY?: number; flora?: React.ReactNode; boxes?: boolean }> = ({ p, rotY = 0, flora, boxes = true }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[3.6, 4.0, 7.5]} p={[0, 2.9, -1.6]} c="#e8e4dc" />
    <mesh position={[1.81, 3.2, -1.6]} rotation={[0, PI / 2, 0]}><planeGeometry args={[6.0, 1.3]} /><meshStandardMaterial map={signTex(["MUDANÇAS", "LEVA & TRAZ"], "#f4f0e6", "#1a3a7a", 512, 112, "#d8302a")} roughness={0.6} /></mesh>
    <mesh position={[-1.81, 3.2, -1.6]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[6.0, 1.3]} /><meshStandardMaterial map={signTex(["MUDANÇAS", "LEVA & TRAZ"], "#f4f0e6", "#1a3a7a", 512, 112, "#d8302a")} roughness={0.6} /></mesh>
    {/* cabine com janelas laterais abertas */}
    <B s={[3.4, 1.5, 2.4]} p={[0, 1.65, 3.4]} c="#d8302a" />
    <B s={[3.4, 0.3, 2.4]} p={[0, 3.55, 3.4]} c="#d8302a" />
    {[[-1.6, 2.3], [1.6, 2.3], [-1.6, 4.5], [1.6, 4.5]].map(([x, z], i) => <B key={i} s={[0.2, 1.2, 0.2]} p={[x, 2.95, z]} c="#c8282a" cast={false} />)}
    <B s={[3.0, 1.1, 0.06]} p={[0, 2.95, 4.58]} c="#9ac8e8" rough={0.1} cast={false} />
    <B s={[3.6, 0.5, 0.3]} p={[0, 1.0, 4.65]} c="#3a3a3a" />
    {[[-1.5, 3.4], [1.5, 3.4], [-1.5, -3.6], [1.5, -3.6], [-1.5, -1.2], [1.5, -1.2]].map(([x, z], i) => <mesh key={i} position={[x, 0.55, z]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.55, 0.55, 0.45, 16]} /><meshStandardMaterial color="#1a1a1a" roughness={0.8} /></mesh>)}
    {boxes && <><CaixaM p={[0.6, 0.9, -5.6]} /><CaixaM p={[-0.6, 0.9, -5.7]} rotY={0.2} txt="FLORA" /></>}
    {flora}
  </group>
);
// abajur de chão
export const Abajur: React.FC<{ p: V3; on?: number }> = ({ p, on = 1 }) => (
  <group position={p}>
    <Cyl p={[0, 0.05, 0]} r={0.35} h={0.1} c="#3a3a3a" />
    <Cyl p={[0, 1.4, 0]} r={0.04} h={2.8} c="#c8a040" metal={0.5} />
    <mesh position={[0, 2.9, 0]}><cylinderGeometry args={[0.35, 0.6, 0.7, 20, 1, true]} /><meshStandardMaterial color="#f4e0b0" emissive="#ffb860" emissiveIntensity={on * 0.9} side={THREE.DoubleSide} /></mesh>
    {on > 0 && <><Glow p={[0, 2.8, 0]} s={2.6} c="#ffc070" o={0.6 * on} /><pointLight position={[0, 2.6, 0.3]} intensity={20 * on} distance={9} decay={1.4} color="#ffc070" /></>}
  </group>
);
// espelho de mão
export const Espelho: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <B s={[0.1, 0.5, 0.08]} p={[0, -0.45, 0]} c="#f2a0b8" cast={false} />
    <mesh rotation={[0, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.06, 24]} /><meshStandardMaterial color="#f2a0b8" /></mesh>
    <mesh position={[0, 0, 0.035]} rotation={[0, 0, 0]}><circleGeometry args={[0.25, 24]} /><meshStandardMaterial color="#e8f4ff" metalness={0.9} roughness={0.05} /></mesh>
  </group>
);

// quadro com as fotos dos guardiões antigos (cada um segurando o pote sozinho)
const guardTex = () => canvasTex("guardioes2", 1024, 512, (g) => {
  g.fillStyle = "#3a2a1a"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#f4e8c8"; g.font = "900 42px Montserrat, Arial, sans-serif"; g.textAlign = "center"; g.fillText("GUARDIÕES DO POTE", 512, 52);
  const sk = ["#f0c8a8", "#a8693f", "#e3b48f", "#7a4a2e", "#d9a07a", "#c98a5c"], tp = ["#5a6a8a", "#8a3a3a", "#3a6a4a", "#6a5a8a", "#8a7a3a", "#3a5a7a"];
  for (let i = 0; i < 6; i++) {
    const x = 30 + (i % 3) * 330, y = 80 + Math.floor(i / 3) * 215;
    g.fillStyle = "#c8a860"; g.fillRect(x, y, 300, 200); g.fillStyle = "#d8d0c0"; g.fillRect(x + 10, y + 10, 280, 155);
    g.fillStyle = tp[i]; g.fillRect(x + 110, y + 95, 80, 70); // tronco
    g.fillStyle = sk[i]; g.fillRect(x + 118, y + 35, 64, 60); // cabeça
    g.fillStyle = "#111"; g.fillRect(x + 132, y + 58, 8, 8); g.fillRect(x + 160, y + 58, 8, 8); g.fillRect(x + 136, y + 80, 28, 4); // sério
    g.fillStyle = "#cfe8f0"; g.fillRect(x + 130, y + 115, 40, 46); g.fillStyle = "#c8a040"; g.fillRect(x + 128, y + 108, 44, 10); // pote
    g.fillStyle = "#3a2a1a"; g.font = "900 28px Montserrat, Arial, sans-serif"; g.textAlign = "center"; g.fillText(String(2020 + i), x + 150, y + 190);
  }
});
export const Guardioes: React.FC<{ p: V3; rotY?: number; s?: number }> = ({ p, rotY = 0, s = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <B s={[4.3, 2.3, 0.12]} p={[0, 0, -0.07]} c="#6a4a22" />
    <mesh position={[0, 0, 0.0]}><planeGeometry args={[4.1, 2.05]} /><meshStandardMaterial map={guardTex()} roughness={0.7} /></mesh>
  </group>
);
// crachá "GUARDIÃO 2026" (no peito do Téo; coordenadas do personagem)
const badgeTex = () => canvasTex("cracha", 256, 160, (g) => {
  g.fillStyle = "#c8a040"; g.beginPath(); g.roundRect(4, 4, 248, 152, 22); g.fill();
  g.strokeStyle = "#7a5a18"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#3a2a08"; g.textAlign = "center"; g.font = "900 46px Montserrat, sans-serif"; g.fillText("GUARDIÃO", 128, 70); g.font = "900 58px Montserrat, sans-serif"; g.fillText("2026", 128, 130);
});
export const Cracha: React.FC<{ pos: V3; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[-0.42, 2.62, 0.37]}><planeGeometry args={[0.46, 0.29]} /><meshStandardMaterial map={badgeTex()} metalness={0.4} roughness={0.35} /></mesh>
  </group>
);
// estante com o suporte de madeira do pote
export const Estante: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[3.2, 4.2, 0.9]} p={[0, 2.1, -0.1]} c="#7a5228" />
    {[0.9, 2.1, 3.3].map((y) => <B key={y} s={[3.0, 0.1, 0.9]} p={[0, y, 0.05]} c="#8a6232" cast={false} />)}
    {[[-1.1, 0.95, "#c8302a"], [-0.8, 0.95, "#3a6aa8"], [-0.55, 0.95, "#3a8a4a"], [0.9, 3.35, "#d8a030"], [1.15, 3.35, "#7a3a8a"]].map(([x, y, c], i) => <B key={i} s={[0.2, 0.75, 0.6]} p={[x as number, (y as number) + 0.4, 0.05]} c={c as string} cast={false} />)}
    <B s={[1.1, 0.16, 0.7]} p={[0, 2.23, 0.1]} c="#5a3a1a" />
    <mesh position={[0, 2.33, 0.1]}><torusGeometry args={[0.44, 0.06, 8, 24]} /><meshStandardMaterial color="#5a3a1a" /></mesh>
  </group>
);
// quarto do Téo (à noite): parede, janela com lua, estante, abajur, quadro dos guardiões
export const QX = -300;
export const Quarto: React.FC<{ t: number }> = ({ t }) => (
  <group position={[QX, 0, 0]}>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#8a6a4a" roughness={0.9} /></mesh>
    <mesh position={[0, 4, -3]} receiveShadow><planeGeometry args={[20, 8]} /><meshStandardMaterial color="#6a7a9a" roughness={0.95} /></mesh>
    <mesh position={[-5, 4, 0]} rotation={[0, PI / 2, 0]} receiveShadow><planeGeometry args={[12, 8]} /><meshStandardMaterial color="#5a6a8a" roughness={0.95} /></mesh>
    <Estante p={[-1.6, 0, -2.5]} />
    <Pote p={[-1.6, 2.33, -2.38]} t={t} s={0.7} />
    <Guardioes p={[2.4, 3.6, -2.93]} />
    <Abajur p={[0.6, 0, -2.2]} />
    {/* janela com a lua */}
    <B s={[2.2, 2.0, 0.1]} p={[-4.9, 4.6, -0.2]} r={[0, PI / 2, 0]} c="#1a2a4a" e="#2a3a6a" ei={0.4} cast={false} />
    <Glow p={[-4.8, 5.0, 0.2]} s={0.8} c="#e8eeff" o={0.8} />
    <B s={[3.6, 0.6, 1.8]} p={[2.6, 0.3, -1.6]} c="#3a5a9a" />
  </group>
);

// muro da casa do seu Jairo (para a cena da pintura) — em JX
export const JX = 150;
export const MuroJairo: React.FC<{ stroke?: number; dry?: number }> = ({ stroke = 0, dry = 0 }) => (
  <group position={[JX, 0, 0]}>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#9a948a" roughness={0.9} /></mesh>
    <mesh position={[0, 4.5, -2]} receiveShadow><planeGeometry args={[16, 9]} /><meshStandardMaterial map={facadeTex("#f0b07a", 3)} roughness={0.9} /></mesh>
    <B s={[1.7, 1.9, 0.14]} p={[3.6, 4.2, -1.95]} c="#f4f0e6" /><B s={[1.4, 1.6, 0.06]} p={[3.6, 4.2, -1.9]} c="#28344a" cast={false} />
    {/* faixa já pintada (seca cinza) e a pincelada nova */}
    <mesh position={[-1.4, 4.2, -1.97]}><planeGeometry args={[2.4, 2.6]} /><meshStandardMaterial color="#b8b8b8" roughness={0.6} /></mesh>
    {stroke > 0 && <mesh position={[0.3 , 4.6 - 0.9 * (1 - stroke) * 0, -1.96]}><planeGeometry args={[0.9, 2.2 * stroke]} /><meshStandardMaterial color={dry > 0.5 ? "#b8b8b8" : "#2f6ad8"} roughness={0.3} /></mesh>}
    {/* escada */}
    <group position={[-0.2, 0, -1.0]} rotation={[-0.18, 0, 0]}>
      {[-0.7, 0.7].map((x) => <B key={x} s={[0.14, 5.6, 0.14]} p={[x, 2.8, 0]} c="#c8a070" />)}
      {[0.6, 1.4, 2.2, 3.0, 3.8, 4.6].map((y) => <B key={y} s={[1.4, 0.1, 0.18]} p={[0, y, 0]} c="#b89060" />)}
    </group>
    {/* lata AZUL (pendurada na escada) */}
    <group position={[0.75, 2.6, -0.85]}>
      <Cyl p={[0, 0.35, 0]} r={0.32} h={0.7} c="#c8ccd4" metal={0.5} />
      <mesh position={[0, 0.72, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.3, 20]} /><meshStandardMaterial color="#2f6ad8" roughness={0.2} /></mesh>
      <mesh position={[0, 0.38, 0.325]}><planeGeometry args={[0.5, 0.3]} /><meshStandardMaterial map={signTex(["AZUL"], "#2f6ad8", "#ffffff", 256, 150)} roughness={0.6} /></mesh>
    </group>
    <Glow p={[0, 6, 4]} s={0.1} o={0} />
  </group>
);

// PRAÇA: coreto de ferro, chafariz seco, bancos, árvore grande, postes
export const PX = 300;
export const FONTE: V3 = [PX, 0, 0];
const Arvore: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 2, 0]} r={0.45} h={4} c="#6a4a2a" />
    <mesh position={[0, 5.4, 0]} castShadow><icosahedronGeometry args={[2.8, 0]} /><meshStandardMaterial color="#3a9a4a" roughness={0.9} flatShading /></mesh>
    <mesh position={[1.4, 4.4, 0.8]} castShadow><icosahedronGeometry args={[1.7, 0]} /><meshStandardMaterial color="#4aa83a" roughness={0.9} flatShading /></mesh>
  </group>
);
export const Praca: React.FC<{ t: number; lamps?: number }> = ({ lamps = 1 }) => (
  <group position={[PX, 0, 0]}>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#5a8a4a" roughness={0.95} /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><circleGeometry args={[11, 40]} /><meshStandardMaterial color="#b8ac98" roughness={0.9} /></mesh>
    {/* chafariz seco */}
    <Cyl p={[0, 0.45, 0]} r={2.2} h={0.9} c="#c8c0b0" />
    <mesh position={[0, 0.91, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[1.95, 28]} /><meshStandardMaterial color="#8a8478" roughness={0.95} /></mesh>
    <Cyl p={[0, 1.3, 0]} r={0.35} h={1.0} c="#c8c0b0" />
    <Cyl p={[0, 1.85, 0]} r={0.8} h={0.14} c="#d8d0c0" />
    {/* coreto ao fundo */}
    <group position={[0, 0, -12]}>
      <Cyl p={[0, 0.4, 0]} r={4.2} h={0.8} c="#e8e4dc" />
      {Array.from({ length: 8 }, (_, i) => <Cyl key={i} p={[Math.cos(i / 8 * PI * 2) * 3.8, 3.0, Math.sin(i / 8 * PI * 2) * 3.8]} r={0.12} h={4.4} c="#2a3a4a" metal={0.5} />)}
      <mesh position={[0, 5.8, 0]} castShadow><coneGeometry args={[4.8, 2.0, 8]} /><meshStandardMaterial color="#3a7a6a" roughness={0.6} flatShading /></mesh>
      <mesh position={[0, 7.0, 0]}><sphereGeometry args={[0.3, 10, 8]} /><meshStandardMaterial color="#d8b040" metalness={0.6} roughness={0.3} /></mesh>
      {Array.from({ length: 16 }, (_, i) => <B key={i} s={[0.06, 0.8, 0.06]} p={[Math.cos(i / 16 * PI * 2) * 3.9, 1.2, Math.sin(i / 16 * PI * 2) * 3.9]} c="#2a3a4a" cast={false} />)}
    </group>
    <Arvore p={[-9, 0, -6]} s={1.2} />
    <Arvore p={[10, 0, -9]} />
    {[[-6.5, 4, 0.9], [6.5, 4, -0.9], [-7, -3, 1.3]].map(([x, z, r], i) => <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}><B s={[3, 0.18, 0.9]} p={[0, 1, 0]} c="#7a5a3a" /><B s={[3, 0.8, 0.12]} p={[0, 1.5, -0.42]} c="#7a5a3a" />{[-1.3, 1.3].map((xx) => <B key={xx} s={[0.12, 1, 0.8]} p={[xx, 0.5, 0]} c="#2a2a30" />)}</group>)}
    {[[-10, 8], [10, 8], [-11, -14], [11, -14]].map(([x, z]) => <Poste key={x + "," + z} p={[x, 0, z]} on={lamps} />)}
    {/* casas ao redor da praça */}
    {[-16, -6, 4, 14].map((x, i) => <group key={x}><mesh position={[x, 4.2, -24]} castShadow receiveShadow><boxGeometry args={[9, 8.4, 6]} /><meshStandardMaterial map={facadeTex(HCOL[(i + 2) % 6], i + 20)} roughness={0.9} /></mesh><mesh geometry={gableGeo} position={[x, 8.4, -24]} rotation={[0, PI / 2, 0]} scale={[0.7, 1, 1]}><meshStandardMaterial color={ROOF[i % 4]} flatShading /></mesh></group>)}
  </group>
);
// gente em volta do chafariz (sem fala)
export const RODA: { look: R6Look; a: number }[] = [
  { look: VZA, a: 1.571 }, { look: PIJ1, a: 2.356 }, { look: VZC, a: 3.142 }, { look: VZB, a: 3.927 }, { look: PIJ2, a: 4.712 },
];

// bilhete amarelado com escrita ao vivo
export const bilheteTex = (txt: string, k: number) => canvasTex("bil" + txt + Math.round(k * 24), 512, 320, (g) => {
  g.fillStyle = "#e8d8a8"; g.fillRect(0, 0, 512, 320);
  const r = rnd(9); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,90,30,${r() * 0.08})`; g.fillRect(r() * 512, r() * 320, 4, 4); }
  g.strokeStyle = "rgba(120,90,30,0.3)"; g.lineWidth = 3; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 320); g.moveTo(0, 160); g.lineTo(512, 160); g.stroke();
  const n = Math.round(txt.length * Math.min(1, k));
  g.font = "900 92px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  const parts = txt.slice(0, n).split(" ");
  g.lineWidth = 6; g.strokeStyle = "#0a4a1a"; g.fillStyle = "#1aa83a";
  if (parts[0]) { g.strokeText(parts[0], 256, 110); g.fillText(parts[0], 256, 110); }
  if (parts[1] !== undefined) { g.strokeText(parts[1], 256, 225); g.fillText(parts[1], 256, 225); }
});
export const Bilhete: React.FC<{ p: V3; r?: V3; s?: number; k?: number; txt?: string; fold?: number }> = ({ p, r = [0, 0, 0], s = 1, k = 0, txt = "ABRIR JUNTO", fold = 0 }) => (
  <group position={p} rotation={r} scale={s}>
    {fold > 0.5
      ? <B s={[0.5, 0.32, 0.04]} p={[0, 0, 0]} c="#e8d8a8" cast={false} />
      : <mesh><planeGeometry args={[1.2, 0.75]} /><meshStandardMaterial map={bilheteTex(txt, k)} roughness={0.9} side={THREE.DoubleSide} /></mesh>}
  </group>
);

// chuva de cor (partículas coloridas caindo) em volta de c
export const ChuvaCor: React.FC<{ c: V3; t: number; w?: number; h?: number; n?: number; on?: number }> = ({ c, t, w = 14, h = 14, n = 90, on = 1 }) => (
  <>{Array.from({ length: n }, (_, i) => {
    const r = rnd(i * 31 + 7); const x = (r() - 0.5) * w, z = (r() - 0.5) * w, ph = r();
    const y = h - ((t * 3.2 + ph * h) % h);
    return <mesh key={i} position={[c[0] + x, c[1] + y, c[2] + z]}><sphereGeometry args={[0.09, 6, 4]} /><meshBasicMaterial color={SW_COL[i % 7]} toneMapped={false} transparent opacity={on} /></mesh>;
  })}</>
);
// coluna de luz colorida subindo do pote
export const Coluna: React.FC<{ p: V3; t: number; h: number; on?: number }> = ({ p, t, h, on = 1 }) => (
  <group position={p}>
    {SW_COL.map((c, i) => <mesh key={i} position={[Math.cos(t * 3 + i) * 0.25, h / 2, Math.sin(t * 3 + i) * 0.25]}><cylinderGeometry args={[0.18 + i * 0.03, 0.3, h, 10, 1, true]} /><meshBasicMaterial color={c} transparent opacity={0.22 * on} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
    {Array.from({ length: 10 }, (_, i) => <Glow key={i} p={[0, (i / 10) * h, 0]} s={1.6} c={SW_COL[i % 7]} o={0.5 * on} />)}
  </group>
);
// braço solto (mãos em close na tampa)
export { Limb } from "./cubo_parts";
export { handLocal };
