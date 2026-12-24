// Peças da PARTE 3/3 (FINAL) de "Toque de Silêncio" (dono, 18/12/2026) — MODELO 2.
// FESTA (x = 600): dentro do galpão, multidão de fone com luz, globo, feixes coloridos, palco com a mesa de som da Bia.
// QUARTO DO BEBÊ (x = 800): berço, móbile, plaquinha SHHH.
// PREFEITO (novo): R6 de terno azul com canguru e o bebê de touca dormindo.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, Cyl, Label, Glow, canvasTex, C, VIZ1, VIZ2, VIZ3, VIZ4 } from "./trem_parts";
import { PANT1, PANT2, PANT3, PANT4, V3, signTex } from "./toque_parts";
import { Fone } from "./toque2_parts";

export const PI = Math.PI;
// ---------------- elenco novo ----------------
export const PREFEITO: R6Look = { skin: "#d9a07a", top: "#2a4a8a", pants: "#2a4a8a", tie: "#c8201a", hair: "#7a7a82", hairStyle: "short", mustache: true, boots: "#151515" };
export const PANT7: R6Look = { ...VIZ3, boots: "#f4a0c0" };
export const PANT8: R6Look = { ...VIZ4, boots: "#a0d0f4" };
export const PANT9: R6Look = { ...VIZ1, boots: "#a0f4c8" };
export const PANT10: R6Look = { ...VIZ2, boots: "#f4e0a0" };

// mão (centro) de um personagem em pé: braço com ângulo a (como o armR/armL do CharR6), lado sd (+1 = armR)
export const handAt = (pos: [number, number, number], rotY: number, a: number, sd = 1, bob = 0): [number, number, number] => {
  const fwd = Math.max(0, -a);
  const bend = -(0.1 + 0.6 * Math.min(1, fwd / 0.6));
  const y1 = 2.86 - 0.72 * Math.cos(a), z1 = -0.72 * Math.sin(a);
  const y2 = y1 - 0.6 * Math.cos(a + bend), z2 = z1 - 0.6 * Math.sin(a + bend);
  const lx = sd * 1.084, lz = z2;
  return [pos[0] + lx * Math.cos(rotY) + lz * Math.sin(rotY), pos[1] + y2 + bob, pos[2] - lx * Math.sin(rotY) + lz * Math.cos(rotY)];
};

// ---------------- texturas ----------------
const rnd = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const concTex = () => canvasTex("conc3", 512, 512, (g) => {
  g.fillStyle = "#4a4a52"; g.fillRect(0, 0, 512, 512);
  const r = rnd(9); for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.1)"; g.fillRect(r() * 512, r() * 512, 3, 3); }
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
const babyFace = () => canvasTex("babyface", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#2a1a12"; g.lineWidth = 12; g.lineCap = "round";
  [[78, 120], [178, 120]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y - 6, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); });
  g.fillStyle = "rgba(255,120,120,0.45)"; g.beginPath(); g.arc(56, 160, 20, 0, 7); g.fill(); g.beginPath(); g.arc(200, 160, 20, 0, 7); g.fill();
  g.lineWidth = 9; g.beginPath(); g.arc(128, 168, 18, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
});
export const waveTex = (on: number) => canvasTex("wave" + on, 512, 256, (g) => {
  g.fillStyle = "#06120a"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#3aff7a"; g.lineWidth = 6; g.beginPath();
  for (let x = 0; x < 512; x += 4) { const k = Math.floor(x / 170); const ph = (x % 170) / 170; const amp = on ? (ph < 0.35 ? 90 * Math.sin(ph / 0.35 * Math.PI) : 6) : 10; const y = 150 + Math.sin(x * 0.9 + k) * amp; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
  if (on) { g.fillStyle = "#ffd400"; g.font = "900 64px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("HIC-HIC-HIC", 256, 62); }
});

// ---------------- bebê e canguru ----------------
export const Baby: React.FC<{ p: [number, number, number]; rotY?: number; s?: number; fone?: boolean }> = ({ p, rotY = 0, s = 1, fone = true }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh><boxGeometry args={[0.62, 0.6, 0.58]} /><meshStandardMaterial color="#c98a5c" roughness={0.5} /></mesh>
    <mesh position={[0, -0.02, 0.292]}><planeGeometry args={[0.56, 0.56]} /><meshBasicMaterial map={babyFace()} transparent toneMapped={false} /></mesh>
    {/* touca listrada com pompom */}
    <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.36, 20, 10, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color="#d8302a" roughness={0.9} /></mesh>
    <B s={[0.7, 0.12, 0.66]} p={[0, 0.3, 0]} c="#f4f0e6" cast={false} />
    <mesh position={[0, 0.7, 0]}><sphereGeometry args={[0.12, 12, 8]} /><meshStandardMaterial color="#f4f0e6" roughness={1} /></mesh>
    {fone && <>{[-1, 1].map((sd) => <group key={sd}><B s={[0.1, 0.22, 0.22]} p={[sd * 0.34, 0.0, 0]} c="#ffd400" cast={false} /><B s={[0.03, 0.06, 0.06]} p={[sd * 0.4, 0, 0]} c="#3aff7a" e="#3aff7a" ei={2} cast={false} /></group>)}<B s={[0.72, 0.06, 0.1]} p={[0, 0.48, 0]} c="#ffd400" cast={false} /></>}
  </group>
);
// prefeito com o canguru no peito (o bebê vem junto)
export const Prefeito: React.FC<{ p: [number, number, number]; rotY?: number; t: number; dance?: number; expr?: string; armR?: number; armL?: number; fone?: boolean; mouth?: number }> = ({ p, rotY = 0, t, dance = 0, expr = "smile", armR, armL, fone = true, mouth = 0 }) => {
  const bob = dance * 0.08 * Math.abs(Math.sin(t * PI * 1.2));
  const sway = dance * 0.18 * Math.sin(t * PI * 0.6);
  return (
    <group position={p} rotation={[0, rotY + sway, 0]}>
      <C look={PREFEITO} pos={[0, 0, 0]} expr={expr as never} idle={t} bob={bob} armR={armR ?? (-0.5 - dance * 0.3 * Math.sin(t * 2))} armL={armL ?? (-0.5 + dance * 0.3 * Math.sin(t * 2))} mouth={mouth} />
      {fone && <Fone p={[0, bob, 0]} rotY={0} c="#1a2a5a" />}
      <group position={[0, bob, 0]}>
        {/* alças do canguru */}
        {[-1, 1].map((sd) => <B key={sd} s={[0.16, 1.3, 0.06]} p={[sd * 0.42, 2.2, 0.39]} c="#3a3a44" cast={false} />)}
        <B s={[1.0, 0.85, 0.42]} p={[0, 1.6, 0.6]} c="#4a5a6a" rough={0.9} />
        <B s={[1.04, 0.12, 0.46]} p={[0, 2.0, 0.6]} c="#3a4654" cast={false} />
        <Baby p={[0, 2.2, 0.7]} s={0.8} fone={fone} />
      </group>
    </group>
  );
};

// ---------------- figurante simples (fundo da multidão) ----------------
const MCOL = ["#c8282a", "#3a7ad8", "#d9a62a", "#7a58a8", "#2f8a7a", "#e86a9a", "#5a7a9a", "#c86a3a"];
const MSKIN = ["#f0c8a8", "#a8693f", "#e8c0a0", "#c98a5c", "#8d5a3b", "#d9a07a"];
export const MiniCrowd: React.FC<{ t: number; c: [number, number, number]; freeze?: number; look?: [number, number]; lc: string }> = ({ t, c, freeze = 0, look, lc }) => {
  const pts = useMemo(() => {
    const out: [number, number, number][] = []; const r = rnd(17);
    for (let z = -9; z <= 13; z += 2.1) for (let x = -18; x <= 18; x += 2.0) {
      if (Math.abs(x) < 8.5 && z > -9.5 && z < 8) continue;
      if (x > 6.5 && z > 4.5) continue; // caixa de fones na entrada
      if (Math.abs(x) < 5.5 && z >= 7) continue; // corredor da câmera
      out.push([x + (r() - 0.5) * 0.9, z + (r() - 0.5) * 0.8, r()]);
    }
    return out;
  }, []);
  return (
    <group position={c}>
      {pts.map(([x, z, k], i) => {
        const jump = (1 - freeze) * 0.32 * Math.abs(Math.sin(t * PI * 2.0 + k * 6));
        const ry = look ? Math.atan2(look[0] - (c[0] + x), look[1] - (c[2] + z)) * freeze + (1 - freeze) * (k - 0.5) : (k - 0.5);
        const arm = (1 - freeze) * (k > 0.5 ? 1 : 0);
        const col = MCOL[i % MCOL.length], sk = MSKIN[i % MSKIN.length];
        return (
          <group key={i} position={[x, jump, z]} rotation={[0, ry, 0]}>
            <B s={[1.36, 1.44, 0.66]} p={[0, 0.72, 0]} c="#2a2a34" cast={false} />
            <B s={[1.44, 1.44, 0.72]} p={[0, 2.16, 0]} c={col} cast={false} />
            {arm > 0 && <B s={[0.5, 1.4, 0.5]} p={[0.9, 3.3, 0]} c={col} cast={false} />}
            <B s={[0.9, 0.9, 0.9]} p={[0, 3.35, 0]} c={sk} cast={false} />
            <B s={[1.06, 0.12, 0.2]} p={[0, 3.88, 0]} c="#22242c" cast={false} />
            {[-1, 1].map((sd) => <B key={sd} s={[0.16, 0.4, 0.4]} p={[sd * 0.52, 3.35, 0]} c="#22242c" e={lc} ei={freeze > 0.5 ? 0.6 : 2.2} cast={false} />)}
          </group>
        );
      })}
    </group>
  );
};

// ---------------- mesa de som ----------------
export const MesaSom: React.FC<{ p: [number, number, number]; t: number; wave?: number }> = ({ p, t, wave = 0 }) => (
  <group position={p}>
    <B s={[4.2, 1.8, 1.3]} p={[0, 0.9, 0]} c="#1a1a22" rough={0.5} metal={0.3} />
    <B s={[4.2, 0.08, 1.3]} p={[0, 1.84, 0]} c="#2a2a34" metal={0.4} />
    <B s={[4.24, 0.12, 0.08]} p={[0, 1.5, 0.66]} c="#3aff7a" e="#3aff7a" ei={1.6} cast={false} />
    {/* botões, faders e LEDs */}
    {Array.from({ length: 8 }, (_, i) => <group key={i}>
      {[0, 1].map((r) => <mesh key={r} position={[-1.7 + i * 0.48, 1.94, -0.35 + r * 0.25]}><cylinderGeometry args={[0.08, 0.08, 0.1, 12]} /><meshStandardMaterial color={["#ff3b6a", "#ffd400", "#3af0ff", "#f4f0e6"][(i + r) % 4]} roughness={0.4} /></mesh>)}
      <B s={[0.1, 0.06, 0.4]} p={[-1.7 + i * 0.48, 1.9, 0.3]} c="#0a0a0e" cast={false} />
      <B s={[0.16, 0.1, 0.1]} p={[-1.7 + i * 0.48, 1.96, 0.3 + 0.15 * Math.sin(t * 3 + i)]} c="#e8e8f0" cast={false} />
      {[0, 1, 2, 3].map((l) => <B key={"l" + l} s={[0.08, 0.06, 0.06]} p={[-1.62 + i * 0.48, 1.92, -0.58 + l * 0.0]} c={l < 2 ? "#3aff7a" : "#ff3b30"} e={l < 2 ? "#3aff7a" : "#ff3b30"} ei={Math.sin(t * 9 + i) > l * 0.4 - 0.5 ? 2 : 0} cast={false} />)}
    </group>)}
    {/* telinha com a onda sonora */}
    <group position={[1.4, 2.5, -0.45]} rotation={[-0.25, 0, 0]}>
      <B s={[1.5, 0.9, 0.08]} p={[0, 0, -0.05]} c="#111" />
      <mesh position={[0, 0, 0.0]}><planeGeometry args={[1.38, 0.78]} /><meshBasicMaterial map={waveTex(wave)} toneMapped={false} /></mesh>
      <B s={[0.1, 0.6, 0.1]} p={[0, -0.6, -0.05]} c="#222" />
    </group>
    {/* microfone */}
    <group position={[-1.6, 1.88, 0.2]}>
      <Cyl p={[0, 0.45, 0]} r={0.03} h={0.9} c="#444" metal={0.7} />
      <mesh position={[0, 0.98, 0.05]}><sphereGeometry args={[0.12, 14, 10]} /><meshStandardMaterial color="#9a9aa8" metalness={0.6} roughness={0.4} /></mesh>
    </group>
    {/* cabo enrolado */}
    <mesh position={[1.9, 0.12, 0.9]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.05, 8, 20]} /><meshStandardMaterial color="#111" /></mesh>
    <mesh position={[1.9, 0.2, 0.9]} rotation={[PI / 2, 0, 0.6]}><torusGeometry args={[0.27, 0.05, 8, 20]} /><meshStandardMaterial color="#111" /></mesh>
    {/* placa na frente */}
    <Label p={[0, 0.95, 0.66]} txt="DJ BIA" bg="#111" fg="#3aff7a" s={[1.8, 0.6]} size={110} glow />
  </group>
);

// ---------------- confete ----------------
export const Confete: React.FC<{ p: [number, number, number]; t: number; s?: number }> = ({ p, t, s = 1 }) => (
  <group position={p}>
    {[[0.3, 0.55, 0.2, "#ff3b6a"], [-0.32, 0.52, 0.15, "#ffd400"], [0.05, 0.62, -0.1, "#3af0ff"], [-0.15, 0.58, 0.32, "#7aff5a"], [0.42, 0.3, 0.3, "#ff8a20"], [-0.42, 0.28, 0.28, "#c86aff"], [0.15, 0.6, 0.0, "#ffffff"], [-0.05, 0.5, 0.45, "#ff3b6a"], [0.36, 0.1, 0.35, "#ffd400"], [-0.38, 0.05, 0.3, "#3af0ff"]].map(([x, y, z, c], i) =>
      <B key={i} s={[0.13 * s, 0.13 * s, 0.03]} p={[x as number, y as number, z as number]} r={[i, i * 2, i]} c={c as string} e={c as string} ei={0.8 + 0.6 * Math.max(0, Math.sin(t * 7 + i))} cast={false} />)}
  </group>
);
export const ConfettiRain: React.FC<{ c: [number, number, number]; t: number; w?: number; n?: number }> = ({ c, t, w = 8, n = 70 }) => {
  const items = useMemo(() => { const r = rnd(33); return Array.from({ length: n }, () => [r(), r(), r(), Math.floor(r() * 6)]); }, [n]);
  const cols = ["#ff3b6a", "#ffd400", "#3af0ff", "#7aff5a", "#ff8a20", "#c86aff"];
  return <>{items.map(([a, b, k, ci], i) => { const y = 7 - ((t * (0.9 + k * 0.6) + b * 7) % 7); return <B key={i} s={[0.16, 0.16, 0.02]} p={[c[0] + (a - 0.5) * w + Math.sin(t * 2 + i) * 0.2, c[1] + y, c[2] + (b - 0.5) * w * 0.6]} r={[t * 3 + i, t * 2 + k * 5, i]} c={cols[ci]} e={cols[ci]} ei={0.6} cast={false} />; })}</>;
};

// ================= A FESTA (x = 600) =================
export const FX = 600;
export const STAGE_Y = 1.0;
export const BIA_F = V3(FX, STAGE_Y, -12.4);
export const MESA_F = V3(FX, STAGE_Y, -11.0);
export const TEO_F = V3(FX + 1.6, 0, 1.2);
export const PREF_F = V3(FX - 4.2, 0, -2.4);
export const fcol = (t: number) => ["#ff3b9a", "#3af0ff", "#ffd400", "#7aff5a", "#c86aff"][Math.floor(t * 2.5) % 5];
export const DANCERS: { look: R6Look; p: [number, number, number]; ph: number }[] = [
  { look: PANT1, p: V3(FX - 2.2, 0, 3.0), ph: 0.0 },
  { look: PANT2, p: V3(FX + 4.4, 0, 3.6), ph: 1.3 },
  { look: PANT3, p: V3(FX - 5.6, 0, 1.6), ph: 2.1 },
  { look: PANT4, p: V3(FX + 5.4, 0, -0.6), ph: 0.7 },
  { look: PANT7, p: V3(FX - 1.4, 0, -1.8), ph: 1.9 },
  { look: PANT8, p: V3(FX + 2.4, 0, -3.6), ph: 2.7 },
  { look: PANT9, p: V3(FX - 6.6, 0, -4.6), ph: 0.4 },
  { look: PANT10, p: V3(FX + 6.8, 0, -5.4), ph: 1.1 },
  { look: PANT3, p: V3(FX - 4.8, 0, -7.6), ph: 2.4 },
  { look: PANT1, p: V3(FX + 4.6, 0, -8.0), ph: 0.9 },
  { look: PANT2, p: V3(FX - 0.6, 0, 5.6), ph: 1.6 },
  { look: PANT4, p: V3(FX + 7.2, 0, 6.2), ph: 2.9 },
];
// salão: chão, paredes, teto, globo, feixes, palco, letreiro, caixa de fones, luzes
export const Salao: React.FC<{ t: number; calm?: number; flashAll?: number; k?: number }> = ({ t, calm = 0, flashAll = 0, k = 1 }) => {
  const lc = calm > 0.5 ? "#f4f0ff" : fcol(t);
  const lc2 = calm > 0.5 ? "#f4f0ff" : fcol(t + 0.8);
  const ct = concTex();
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  const wall = "#2a2a36";
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[FX, 0, 0]} receiveShadow><planeGeometry args={[44, 44]} /><meshStandardMaterial map={ct} color="#9a96a8" roughness={0.75} metalness={0.1} /></mesh>
      <B s={[44, 13, 0.4]} p={[FX, 6.5, -16]} c={wall} rough={0.6} metal={0.3} />
      <B s={[44, 13, 0.4]} p={[FX, 6.5, 20]} c={wall} rough={0.6} metal={0.3} />
      {[-1, 1].map((sd) => <B key={sd} s={[0.4, 13, 36]} p={[FX + sd * 21, 6.5, 2]} c={wall} rough={0.6} metal={0.3} />)}
      <B s={[44, 0.4, 36]} p={[FX, 13, 2]} c="#121218" />
      {/* nervuras + faixas de neon nas paredes */}
      {Array.from({ length: 14 }, (_, i) => <B key={i} s={[0.14, 13, 0.12]} p={[FX - 19.5 + i * 3, 6.5, -15.75]} c="#3a3a48" cast={false} />)}
      {[-1, 1].map((sd) => <B key={"n" + sd} s={[0.12, 0.18, 34]} p={[FX + sd * 20.75, 6.2, 2]} c={sd > 0 ? "#3af0ff" : "#ff3b9a"} e={sd > 0 ? "#3af0ff" : "#ff3b9a"} ei={2.2} cast={false} />)}
      <B s={[40, 0.18, 0.12]} p={[FX, 10.2, -15.75]} c="#ffd400" e="#ffd400" ei={2} cast={false} />
      {/* treliça e cabeças móveis no teto */}
      {[-8, 0, 8].map((z) => <B key={"tr" + z} s={[40, 0.3, 0.3]} p={[FX, 11.4, z]} c="#55555f" metal={0.7} cast={false} />)}
      {Array.from({ length: 6 }, (_, i) => {
        const x = FX - 12.5 + i * 5, z = i % 2 ? -8 : 0;
        const a = calm > 0.5 ? 0 : Math.sin(t * 1.3 + i * 1.7) * 0.5, b = calm > 0.5 ? 0 : Math.cos(t * 1.1 + i) * 0.35;
        const col = calm > 0.5 ? "#f4f0ff" : fcol(t + i * 0.4);
        return (
          <group key={"h" + i} position={[x, 11.1, z]} rotation={[b, 0, a]}>
            <B s={[0.6, 0.6, 0.6]} p={[0, 0, 0]} c="#1a1a20" e={col} ei={1.2} cast={false} />
            <mesh position={[0, -5.4, 0]}><coneGeometry args={[1.6, 10.6, 18, 1, true]} /><meshBasicMaterial color={col} transparent opacity={0.07 + flashAll * 0.1} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
          </group>
        );
      })}
      {/* globo de luz */}
      <group position={[FX, 9.2, -2]} rotation={[0, t * 1.2, 0]}>
        <Cyl p={[0, 1.4, 0]} r={0.03} h={2.6} c="#888" />
        <mesh><sphereGeometry args={[0.9, 16, 12]} /><meshStandardMaterial color="#e8e8f4" metalness={1} roughness={0.15} flatShading emissive="#444" emissiveIntensity={0.5} /></mesh>
        <Glow p={[0, 0, 0]} s={3.4} c="#ffffff" o={0.35 + 0.25 * Math.max(0, Math.sin(t * 8))} />
      </group>
      {/* palco + letreiro */}
      <B s={[12, STAGE_Y, 6]} p={[FX, STAGE_Y / 2, -13]} c="#1c1a24" rough={0.7} />
      <B s={[12.04, 0.12, 0.08]} p={[FX, STAGE_Y - 0.1, -9.98]} c={lc} e={lc} ei={2} cast={false} />
      <Label p={[FX, 8.0, -15.7]} txt="FESTA DO SILÊNCIO" bg="#14001a" fg="#ff3b9a" s={[11, 2.0]} size={150} glow />
      <Glow p={[FX, 8.0, -15.3]} s={12} c="#ff3b9a" o={0.25} />
      {/* caixa de fones na entrada */}
      <group position={[FX + 11, 0, 9]} rotation={[0, -0.6, 0]}>
        <B s={[3.4, 1.9, 1.4]} p={[0, 0.95, 0]} c="#6a4a2e" />
        <B s={[3.0, 0.7, 1.1]} p={[0, 2.2, 0]} c="#8a6a44" />
        {Array.from({ length: 8 }, (_, i) => <group key={i} position={[-1.1 + (i % 4) * 0.72, 2.62, -0.2 + Math.floor(i / 4) * 0.42]}><B s={[0.6, 0.08, 0.12]} p={[0, 0.2, 0]} c="#22242c" cast={false} />{[-1, 1].map((sd) => <B key={sd} s={[0.12, 0.26, 0.26]} p={[sd * 0.3, 0.02, 0]} c="#22242c" e="#3aff7a" ei={0.8} cast={false} />)}</group>)}
        <Cyl p={[-1.4, 3.6, -0.3]} r={0.06} h={2.4} c="#555" /><Cyl p={[1.4, 3.6, -0.3]} r={0.06} h={2.4} c="#555" /><mesh position={[0, 4.75, 0.1]}><planeGeometry args={[3.2, 1.2]} /><meshStandardMaterial map={signTex(["PEGUE SEU FONE", "FESTA 22h – 6h"], "#ffd400", "#111", 512, 192)} roughness={0.6} /></mesh>
      </group>
      {/* luzes */}
      <hemisphereLight args={[calm > 0.5 ? "#c8c8e0" : "#9a88d8", "#2a1a30", (1.9 + flashAll) * k]} />
      <primitive object={tgt} position={[FX, 0, -1]} />
      <spotLight ref={ref} position={[FX + 3, 12.4, 6]} angle={0.95} penumbra={0.9} intensity={170 * k} distance={34} decay={1.2} color="#fff0e0" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0015} />
      <pointLight position={[FX - 9, 8, 2]} intensity={70 * k} distance={26} decay={1.3} color={lc} />
      <pointLight position={[FX + 9, 8, -3]} intensity={70 * k} distance={26} decay={1.3} color={lc2} />
      <pointLight position={[FX, 6, -9]} intensity={50} distance={18} decay={1.3} color="#ff5ab0" />
      <directionalLight position={[FX - 6, 9, -30]} intensity={1.0} color="#5a78ff" />
    </group>
  );
};

// ================= QUARTO DO BEBÊ (x = 800) =================
export const QX = 800;
export const BERCO = V3(QX, 0, -1.5);
export const Quarto: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[QX, 0, 0]} receiveShadow><planeGeometry args={[16, 14]} /><meshStandardMaterial color="#8a6a4a" roughness={0.8} /></mesh>
    {[-1, 1].map((sd) => <B key={sd} s={[0.3, 7, 14]} p={[QX + sd * 7, 3.5, 0]} c="#7a9ac0" rough={0.9} />)}
    <B s={[14, 7, 0.3]} p={[QX, 3.5, -5]} c="#8aaad0" rough={0.9} />
    {/* tapete redondo */}
    <mesh rotation={[-PI / 2, 0, 0]} position={[QX, 0.02, 0.6]} receiveShadow><circleGeometry args={[3, 32]} /><meshStandardMaterial color="#f4e0a0" roughness={1} /></mesh>
    {/* janela com a noite */}
    <B s={[2.6, 2.2, 0.1]} p={[QX + 3.6, 4.2, -4.82]} c="#0a1430" e="#1a2a5a" ei={0.6} cast={false} />
    <B s={[2.8, 0.12, 0.2]} p={[QX + 3.6, 3.1, -4.75]} c="#f4f0e6" />
    <Glow p={[QX + 4.2, 4.8, -4.7]} s={0.7} c="#f4f0d8" o={0.9} />
    {/* berço */}
    <group position={BERCO}>
      <B s={[3.4, 0.3, 1.9]} p={[0, 1.2, 0]} c="#f4f0e6" />
      <B s={[3.2, 0.3, 1.7]} p={[0, 1.45, 0]} c="#c8e0f4" rough={1} />
      {[-1, 1].map((sd) => <group key={sd}><B s={[0.16, 2.6, 0.16]} p={[sd * 1.7, 1.3, 0.95]} c="#f4f0e6" /><B s={[0.16, 2.6, 0.16]} p={[sd * 1.7, 1.3, -0.95]} c="#f4f0e6" /><B s={[3.5, 0.12, 0.12]} p={[0, 2.45, sd * 0.95]} c="#f4f0e6" /></group>)}
      {Array.from({ length: 9 }, (_, i) => <B key={i} s={[0.07, 1.0, 0.07]} p={[-1.4 + i * 0.35, 1.95, 0.95]} c="#f4f0e6" cast={false} />)}
      <Baby p={[0.6, 1.95, 0.1]} rotY={0} s={1.1} fone={false} />
      <B s={[1.8, 0.35, 1.3]} p={[-0.4, 1.75, 0.05]} c="#f4a0c0" rough={1} />
      {/* móbile girando */}
      <group position={[0, 4.3, 0]} rotation={[0, t * 0.8, 0]}>
        <Cyl p={[0, 0.5, 0]} r={0.03} h={1.0} c="#ddd" />
        {[0, 1, 2, 3].map((k) => <group key={k} rotation={[0, (k * PI) / 2, 0]}><B s={[1.2, 0.03, 0.03]} p={[0.6, 0, 0]} c="#ddd" cast={false} /><mesh position={[1.2, -0.45, 0]}><octahedronGeometry args={[0.2, 0]} /><meshStandardMaterial color={["#ffd400", "#ff8ab0", "#8ad0ff", "#a0f4c8"][k]} emissive={["#ffd400", "#ff8ab0", "#8ad0ff", "#a0f4c8"][k]} emissiveIntensity={0.4} /></mesh></group>)}
      </group>
    </group>
    {/* plaquinha SHHH */}
    <mesh position={[QX - 3.4, 4.4, -4.8]}><planeGeometry args={[2.4, 1.2]} /><meshStandardMaterial map={signTex(["SHHH!", "BEBÊ DORMINDO"], "#f4f0e6", "#2a3a6a", 512, 256, "#c8201a")} roughness={0.7} /></mesh>
    {/* abajur */}
    <group position={[QX - 3.2, 0, -3.6]}>
      <B s={[1.2, 1.6, 1.0]} p={[0, 0.8, 0]} c="#e8d0b0" />
      <Cyl p={[0, 2.0, 0]} r={0.06} h={0.9} c="#888" />
      <mesh position={[0, 2.6, 0]}><coneGeometry args={[0.5, 0.6, 16, 1, true]} /><meshStandardMaterial color="#ffe8b0" emissive="#ffc860" emissiveIntensity={1.2} side={THREE.DoubleSide} /></mesh>
      <pointLight position={[0, 2.4, 0.4]} intensity={22} distance={10} decay={1.4} color="#ffc070" />
      <Glow p={[0, 2.5, 0.2]} s={1.8} c="#ffc070" o={0.6} />
    </group>
    <hemisphereLight args={["#a8b8e8", "#4a3a2a", 1.6]} />
    <directionalLight position={[QX + 4, 8, 6]} intensity={1.4} color="#c8d0ff" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
  </group>
);

// ================= PEÇAS DA CIDADE =================
// placa nova da praça (fica na frente do quadro antigo, que some atrás dela)
export const PlacaSexta: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[-2.1, 2.1].map((x) => <Cyl key={x} p={[x, 1.9, -0.06]} r={0.1} h={3.8} c="#5a3a22" />)}
    <B s={[4.8, 3.3, 0.12]} p={[0, 3.3, -0.1]} c="#5a3a22" />
    <mesh position={[0, 3.3, 0.0]}><planeGeometry args={[4.5, 3.0]} /><meshStandardMaterial map={signTex(["SEXTA:", "FESTA DE FONE", "PRA TODOS"], "#ffd400", "#111", 512, 340, "#c8201a")} roughness={0.6} /></mesh>
    {/* bandeirinhas */}
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-2.1 + i * 0.7, 5.2 - Math.sin((i / 6) * PI) * 0.3, 0]} rotation={[0, 0, PI]}><coneGeometry args={[0.2, 0.4, 3]} /><meshStandardMaterial color={["#ff3b6a", "#ffd400", "#3af0ff", "#7aff5a"][i % 4]} /></mesh>)}
  </group>
);
// laço no caminhão (coordenadas locais do Truck)
export const Laco: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[0.4, 4.5, 3.9]} p={[-3.4, 3.1, 0]} c="#d8201a" rough={0.5} cast={false} />
    <B s={[6.5, 0.06, 0.4]} p={[-2, 5.33, 0]} c="#d8201a" rough={0.5} cast={false} />
    {[-1, 1].map((sd) => <mesh key={sd} position={[-3.4 + sd * 0.55, 5.75, 0]} rotation={[0, PI / 2, sd * 0.5]}><torusGeometry args={[0.5, 0.16, 10, 20]} /><meshStandardMaterial color="#e8261e" roughness={0.45} /></mesh>)}
    <B s={[0.36, 0.36, 0.36]} p={[-3.4, 5.6, 0]} c="#b8160e" cast={false} />
  </group>
);
// panela + colher
export const Panela: React.FC<{ p: [number, number, number]; r?: [number, number, number]; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh><cylinderGeometry args={[0.42, 0.36, 0.42, 20, 1, true]} /><meshStandardMaterial color="#c8c8d0" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.21, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.36, 20]} /><meshStandardMaterial color="#a8a8b0" metalness={0.85} roughness={0.3} side={THREE.DoubleSide} /></mesh>
    <B s={[0.7, 0.08, 0.1]} p={[0.7, 0.1, 0]} c="#2a2a2a" />
  </group>
);
export const Colher: React.FC<{ p: [number, number, number]; r?: [number, number, number]; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <B s={[0.08, 0.9, 0.06]} p={[0, 0.3, 0]} c="#8a5a2a" />
    <mesh position={[0, 0.82, 0]} scale={[1, 1.3, 0.5]}><sphereGeometry args={[0.13, 12, 8]} /><meshStandardMaterial color="#8a5a2a" /></mesh>
  </group>
);
// escadinha da porta do caminhão
export const Escadinha: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[0, 1, 2].map((k) => <B key={k} s={[2.2, 0.14, 0.7]} p={[0, 0.3 + k * 0.32, -k * 0.55]} c="#c8c8d0" metal={0.6} />)}
    {[-1, 1].map((sd) => <B key={sd} s={[0.1, 1.2, 0.1]} p={[sd * 1.1, 0.6, -0.6]} r={[0.5, 0, 0]} c="#9a9aa8" metal={0.6} />)}
  </group>
);
// convite de papel CONVIDADO 38 (reaproveita a textura da Parte 2)
export { Fone };

// detalhes do caminhão para o plano de dia (coordenadas locais do Truck): frisos cromados, faixa amarela, letreiro, refletores
export const TruckDia: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[-1, 1].map((sd) => <group key={sd}>
      <B s={[6.3, 0.14, 0.03]} p={[-2, 1.5, sd * 1.92]} c="#e8e8f0" metal={0.9} rough={0.2} cast={false} />
      <B s={[6.3, 0.3, 0.03]} p={[-2, 2.0, sd * 1.92]} c="#ffd400" e="#ffd400" ei={0.3} cast={false} />
      <B s={[6.3, 0.14, 0.03]} p={[-2, 4.9, sd * 1.92]} c="#e8e8f0" metal={0.9} rough={0.2} cast={false} />
      <mesh position={[-2, 3.5, sd * 1.93]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[5.4, 1.4]} /><meshStandardMaterial map={signTex(["FESTA DE FONE", "CARONA GRÁTIS"], "#f4f0e6", "#111", 512, 140, "#c8201a")} roughness={0.6} /></mesh>
      <B s={[0.06, 0.4, 0.5]} p={[-5.25, 1.6, sd * 1.5]} c="#ff2010" e="#ff2010" ei={1.5} cast={false} />
      <B s={[2.9, 0.1, 0.03]} p={[2.7, 1.3, sd * 1.82]} c="#e8e8f0" metal={0.9} rough={0.2} cast={false} />
    </group>)}
    {[-1.2, 1.2].map((zz) => <B key={zz} s={[0.04, 3.9, 0.1]} p={[-5.27, 3.1, zz * 0.02]} c="#e8e8f0" metal={0.9} rough={0.2} cast={false} />)}
    <B s={[0.03, 0.3, 3.6]} p={[-5.27, 1.4, 0]} c="#ffd400" cast={false} />
    <pointLight position={[-2, 4, 6]} intensity={60} distance={14} color="#fff4e0" />
  </group>
);
