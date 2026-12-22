// Peças do especial de Natal "A Heroína de Uma Noite" (dono, 22/12/2026) — cidade nevada, sala da avó, gigante do gelo.
import React, { useMemo } from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, C, Cyl, Glow, Label } from "./trem_parts";
import { AVO, Cone } from "./rei_parts";
type V3 = [number, number, number];
export const AVOH: R6Look = { ...AVO, top: "#c8202c", pants: "#8a1620", cape: "#e8283a", belt: "#f2c230", apron: undefined, boots: "#e87aa8" };
export const AVOCASA: R6Look = { ...AVO, boots: "#e87aa8" };
export const GIG: R6Look = { skin: "#a4dcf8", top: "#4a9ae0", pants: "#2f6ab8", hair: "#f4fbff", hairStyle: "spiky", boots: "#dff2ff", belt: "#dff2ff" };
export const POL: R6Look = { skin: "#d9a07a", top: "#24468a", pants: "#1a2f5a", cap: "#16264a", belt: "#111", pockets: true, tag: "POL", boots: "#111" };

export const MASK: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    {[-1, 1].map((k) => <group key={k}>
      <mesh position={[k * 0.2, 0, 0]}><boxGeometry args={[0.38, 0.27, 0.05]} /><meshStandardMaterial color="#14141c" roughness={0.4} /></mesh>
      <mesh position={[k * 0.19, 0, 0.03]}><planeGeometry args={[0.2, 0.1]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>
      <mesh position={[k * 0.42, 0.09, -0.01]} rotation={[0, 0, k * 0.5]}><boxGeometry args={[0.2, 0.1, 0.04]} /><meshStandardMaterial color="#14141c" /></mesh>
    </group>)}
  </group>
);
// heroína: hood = capuz vermelho, mask = máscara. Pantufas rosa (a pista!)
export const Hero: React.FC<{ pos: V3; rotY?: number; expr?: any; armR?: number; armL?: number; walk?: number | null; idle?: number; mouth?: number; hood?: boolean; aura?: number; scale?: number; tilt?: V3; look?: R6Look; t?: number }> = ({ pos, rotY = 0, expr = "determined", armR = 0, armL = 0, walk = null, idle = 0, mouth = 0, hood = true, aura = 0, scale = 1, tilt = [0, 0, 0], look = AVOH, t = 0 }) => (
  <group position={pos} rotation={[tilt[0], rotY, tilt[2]]} scale={scale}>
    <C look={look} pos={[0, 0, 0]} expr={expr} armR={armR} armL={armL} walk={walk} idle={idle} mouth={mouth} />
    {!hood && <group position={[0, 3.38, 0.5]}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.17, 0, 0]}><torusGeometry args={[0.155, 0.022, 8, 28]} /><meshStandardMaterial color="#c8922a" metalness={0.5} roughness={0.3} /></mesh>)}<B s={[0.07, 0.03, 0.03]} p={[0, 0.02, 0]} c="#c8922a" /></group>}
    {!hood && <mesh position={[0, 3.98, -0.3]} castShadow><sphereGeometry args={[0.34, 16, 12]} /><meshStandardMaterial color="#f0f0f6" roughness={0.8} /></mesh>}
    {hood && <group position={[0, 3.4, 0]}>
      <B s={[1.2, 0.2, 1.16]} p={[0, 0.62, -0.04]} c="#e8283a" /><B s={[1.2, 1.3, 0.18]} p={[0, 0, -0.6]} c="#e8283a" />
      {[-1, 1].map((k) => <B key={k} s={[0.14, 1.2, 1.12]} p={[k * 0.56, 0.05, -0.05]} c="#e8283a" />)}
      <B s={[1.3, 0.2, 0.16]} p={[0, 0.6, 0.56]} c="#fff6f0" />{[-1, 1].map((k) => <B key={k} s={[0.17, 1.1, 0.16]} p={[k * 0.58, 0, 0.56]} c="#fff6f0" />)}
      <Cone p={[0, 1.05, -0.2]} r={0.5} h={0.8} c="#e8283a" rot={[-0.4, 0, 0]} /><mesh position={[0, 1.42, -0.38]}><sphereGeometry args={[0.17, 12, 10]} /><meshStandardMaterial color="#fff" roughness={0.9} /></mesh>
      <MASK p={[0, -0.02, 0.5]} />
    </group>}
    {walk === null && [-1, 1].map((k) => <group key={k} position={[k * 0.37, 0.12, 0.18]}><B s={[0.62, 0.24, 1.0]} p={[0, 0, 0]} c="#ff7ab0" /><mesh position={[0, 0.18, 0.32]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color="#fff" roughness={1} /></mesh></group>)}
    {aura > 0 && <>
      <Glow p={[0, 2.2, -1.2]} s={8 * aura} c="#ffb030" o={0.42} />
      {Array.from({ length: 14 }, (_, i) => { const a = i * 2.4 + t * 3, y = (i * 0.37 + t * 3) % 5; return Math.sin(a) > 0.2 ? null : <mesh key={i} position={[Math.cos(a) * 1.7, y, Math.sin(a) * 1.7]}><boxGeometry args={[0.09, 0.35, 0.09]} /><meshBasicMaterial color="#ffe080" toneMapped={false} /></mesh>; })}
      <pointLight position={[0.8, 4.2, 2.2]} intensity={17 * aura} distance={14} color="#ffc860" /></>}
  </group>
);
export const Touca: React.FC<{ p: V3; s?: number; k?: number }> = ({ p, s = 1, k = 1 }) => (
  <group position={p} scale={s}>
    {Array.from({ length: Math.max(1, Math.round(k * 7)) }, (_, i) => <mesh key={i} position={[0, 0.09 + i * 0.16, 0]} castShadow><cylinderGeometry args={[i ? 0.66 - i * i * 0.012 : 0.72, i ? 0.68 - i * i * 0.008 : 0.74, i ? 0.155 : 0.24, 20]} /><meshStandardMaterial color={i === 0 ? "#fff6f0" : i % 2 ? "#e0202e" : "#1f9a50"} roughness={1} /></mesh>)}
    {k >= 1 && <mesh position={[0, 1.26, 0]} castShadow><sphereGeometry args={[0.24, 14, 12]} /><meshStandardMaterial color="#fff" roughness={1} /></mesh>}
  </group>
);
// gigante (escala 7 ≈ 27 de altura)
export const Giant: React.FC<{ pos: V3; rotY?: number; expr?: any; armR?: number; armL?: number; walk?: number | null; idle?: number; mouth?: number; scale?: number; tilt?: V3; hat?: boolean; tears?: number; t?: number }> = ({ pos, rotY = 0, expr = "angry", armR = 0, armL = 0, walk = null, idle = 0, mouth = 0, scale = 7, tilt = [0, 0, 0], hat = false, tears = 0, t = 0 }) => (
  <group position={pos} rotation={[tilt[0], rotY, tilt[2]]} scale={scale}>
    <C look={GIG} pos={[0, 0, 0]} expr={expr} armR={armR} armL={armL} walk={walk} idle={idle} mouth={mouth} />
    {[-1, 1].map((k) => [0, 1, 2].map((j) => <Cone key={k + "" + j} p={[k * (0.75 + j * 0.24), 3.0 + (j === 1 ? 0.2 : 0.08), -0.05]} r={0.14} h={0.55 + (j === 1 ? 0.25 : 0)} c="#dff6ff" seg={5} rot={[0, 0, -k * 0.25 * j]} e="#6ac8ff" ei={0.5} />))}
    {[-0.28, -0.14, 0, 0.14, 0.28].map((x, i) => <Cone key={x} p={[x, 2.86 - (2 - Math.abs(i - 2)) * 0.05, 0.42]} r={0.085} h={0.3 + (2 - Math.abs(i - 2)) * 0.1} c="#eefaff" seg={5} rot={[Math.PI, 0, 0]} e="#8ad8ff" ei={0.4} />)}
    {hat && <Touca p={[0, 3.62, 0]} s={0.86} />}
    {tears > 0 && [-1, 1].map((k) => [0, 1, 2, 3].map((j) => { const y = ((t * 1.1 + j * 0.25 + (k > 0 ? 0.12 : 0)) % 1); return <mesh key={k + "" + j} position={[k * 0.24, 3.3 - y * 2.6, 0.55 + y * 0.35]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#9ae8ff" toneMapped={false} /></mesh>; }))}
  </group>
);
// pé do gigante (sola em y=0)
export const Foot: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <B s={[5.4, 1.1, 9]} p={[0, 0.55, 0]} c="#7ab8e0" />
    {Array.from({ length: 6 }, (_, i) => <B key={i} s={[4.8, 0.35, 0.7]} p={[0, -0.12, -3.6 + i * 1.45]} c="#4a86b8" />)}
    <B s={[5, 2.4, 7.6]} p={[0, 2.2, -0.3]} c="#dff2ff" /><B s={[4.6, 14, 4.8]} p={[0, 10, -1.4]} c="#2f6ab8" />
    <mesh position={[0, 1.95, 3.5]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[1.45, 1.45, 5, 24]} /><meshStandardMaterial color="#dff2ff" roughness={0.5} /></mesh>
    {[-1.6, 0, 1.6].map((x) => <Cone key={x} p={[x, 0.9, 5]} r={0.35} h={1.4} c="#c8f0ff" rot={[Math.PI / 2, 0, 0]} e="#6ac8ff" ei={0.4} />)}
  </group>
);
export const SnowFall: React.FC<{ t: number; n?: number; c?: V3; box?: V3; size?: number; wind?: number }> = ({ t, n = 420, c = [0, 0, -4], box = [44, 22, 44], size = 0.16, wind = 0.6 }) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const h = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    a[i * 3] = c[0] + ((((h(1) + (t * wind) / box[0]) % 1) + 1) % 1 - 0.5) * box[0] + Math.sin(t * 1.5 + i) * 0.3;
    a[i * 3 + 1] = c[1] + (1 - ((h(2) + (t * (2 + h(4) * 1.6)) / box[1]) % 1)) * box[1];
    a[i * 3 + 2] = c[2] + (h(3) - 0.5) * box[2];
  }
  return <points key={t} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[a, 3]} /></bufferGeometry><pointsMaterial color="#ffffff" size={size} sizeAttenuation transparent opacity={0.9} fog={false} /></points>;
};
export const Stars: React.FC = () => {
  const a = useMemo(() => { const v = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) { const th = i * 2.399, y = ((i * 37) % 100) / 100; v[i * 3] = Math.cos(th) * 230 * (1 - y * 0.6); v[i * 3 + 1] = 12 + y * 190; v[i * 3 + 2] = Math.sin(th) * 230 * (1 - y * 0.6); } return v; }, []);
  return <points frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[a, 3]} /></bufferGeometry><pointsMaterial color="#fff" size={2.4} sizeAttenuation={false} fog={false} /></points>;
};
export const BigMoon: React.FC<{ p: V3; s?: number; r?: number }> = ({ p, s = 6, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh><sphereGeometry args={[s, 40, 24]} /><meshStandardMaterial color="#fff2c8" emissive="#ffe6a0" emissiveIntensity={0.55} roughness={1} fog={false} /></mesh>
    {Array.from({ length: 16 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 16, q = Math.sqrt(1 - y * y), a = i * 2.4; const n = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)); return <mesh key={i} position={n.multiplyScalar(s * 1.003).toArray() as V3} rotation={[e.x, e.y, e.z]}><circleGeometry args={[s * (0.1 + (i % 4) * 0.045), 20]} /><meshStandardMaterial color="#d8c48a" emissive="#c8a860" emissiveIntensity={0.35} side={2} fog={false} /></mesh>; })}
    <Glow p={[0, 0, 0]} s={s * 5} c="#ffe8a8" o={0.5} />
  </group>
);
const CORES = ["#ff4a4a", "#ffd23a", "#3aff7a", "#4ab8ff", "#ff7ae0"];
const NHouse: React.FC<{ p: V3; c: string; rotY: number; on: number; i: number; t: number }> = ({ p, c, rotY, on, i, t }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[4.4, 4 + (i % 3), 4]} p={[0, (4 + (i % 3)) / 2, 0]} c={c} />
    <group position={[0, 4 + (i % 3), 0]}>
      <mesh position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.7, 2.4, 4]} /><meshStandardMaterial color="#f4faff" roughness={0.9} /></mesh>
      <B s={[4.9, 0.3, 4.5]} p={[0, 0.08, 0]} c="#ffffff" /><B s={[0.7, 1.7, 0.7]} p={[1.2, 1.9, -0.5]} c="#9a4a3a" /><B s={[0.9, 0.25, 0.9]} p={[1.2, 2.8, -0.5]} c="#fff" />
      {Array.from({ length: 9 }, (_, k) => { const col = CORES[(k + i) % 5], bl = on * (0.75 + 0.25 * Math.sin(t * 6 + k * 2)); return <mesh key={k} position={[-2.2 + k * 0.55, -0.2 - (k % 2) * 0.12, 2.3]}><sphereGeometry args={[0.14, 8, 6]} /><meshBasicMaterial color={on > 0.05 ? new THREE.Color(col).multiplyScalar(0.3 + bl) : "#3a3a48"} toneMapped={false} /></mesh>; })}
      {on > 0.05 && <Glow p={[0, -0.2, 2.6]} s={6 * on} c={CORES[i % 5]} o={0.28} />}
    </group>
    {[-1.2, 1.2].map((x) => [1.5, 3.4].map((y) => <group key={x + "" + y}><B s={[1.05, 1.05, 0.1]} p={[x, y, 2.0]} c="#fff" cast={false} /><B s={[0.85, 0.85, 0.12]} p={[x, y, 2.02]} c={on > 0.05 ? "#ffdf90" : "#26304e"} e="#ffb040" ei={1.5 * on} cast={false} /></group>))}
    <B s={[0.95, 1.8, 0.12]} p={[0, 0.9, 2.02]} c={["#b8202a", "#1f7a48", "#2a5ab0"][i % 3]} /><mesh position={[0, 1.3, 2.12]}><torusGeometry args={[0.24, 0.08, 8, 16]} /><meshStandardMaterial color="#1f9a40" /></mesh>
  </group>
);
export const Tree: React.FC<{ p: V3; on: number; t: number; s?: number }> = ({ p, on, t, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.8, 0]} r={0.6} h={1.6} c="#6a4426" />
    {[0, 1, 2, 3].map((k) => <group key={k}><Cone p={[0, 3 + k * 2, 0]} r={3.8 - k * 0.8} h={3.4} c={["#17653a", "#1b7442", "#20824b", "#259354"][k]} seg={10} />
      {Array.from({ length: 9 - k }, (_, j) => { const a = (j / (9 - k)) * 6.283 + k, r = 3.45 - k * 0.76, col = CORES[(j + k) % 5]; const bl = 0.7 + 0.3 * Math.sin(t * 5 + j + k); return <group key={j} position={[Math.cos(a) * r, 1.6 + k * 2, Math.sin(a) * r]}><mesh><sphereGeometry args={[0.24, 10, 8]} /><meshBasicMaterial color={on > 0.05 ? new THREE.Color(col).multiplyScalar(0.3 + bl * on) : "#44445a"} toneMapped={false} /></mesh>{on > 0.05 && <Glow p={[0, 0, 0]} s={1.5 * on} c={col} o={0.6} />}</group>; })}</group>)}
    <mesh position={[0, 11.4, 0]} rotation={[0, t, 0]}><octahedronGeometry args={[0.8, 0]} /><meshBasicMaterial color={on > 0.05 ? "#ffe060" : "#6a6040"} toneMapped={false} /></mesh>
    {on > 0.05 && <><Glow p={[0, 11.4, 0]} s={7 * on} c="#ffd860" o={0.9} /><pointLight position={[0, 6, 4.5]} intensity={160 * on} distance={34} color="#ffd8a0" /></>}
  </group>
);
// relógio da torre; seg = segundos que faltam pra meia-noite
export const ClockFace: React.FC<{ p: V3; s?: number; falta: number }> = ({ p, s = 1, falta }) => {
  const mn = -(falta / 60) * (Math.PI / 30), sec = -(falta % 60) * (Math.PI / 30);
  const tx = Array.from({ length: 12 }, (_, i) => i);
  return <group position={p} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.75, 1.75, 0.2, 40]} /><meshStandardMaterial color="#c89a30" metalness={0.5} roughness={0.35} /></mesh>
    <mesh position={[0, 0, 0.11]}><circleGeometry args={[1.55, 40]} /><meshBasicMaterial color="#fff6dc" toneMapped={false} /></mesh>
    {tx.map((i) => { const a = (i * Math.PI) / 6; return <mesh key={i} position={[Math.sin(a) * 1.3, Math.cos(a) * 1.3, 0.12]} rotation={[0, 0, -a]}><planeGeometry args={[i % 3 ? 0.07 : 0.14, i % 3 ? 0.22 : 0.36]} /><meshBasicMaterial color="#2a1a10" /></mesh>; })}
    <group rotation={[0, 0, -mn / 12]} position={[0, 0, 0.14]}><mesh position={[0, 0.38, 0]}><planeGeometry args={[0.15, 0.85]} /><meshBasicMaterial color="#1a1010" /></mesh></group>
    <group rotation={[0, 0, -mn]} position={[0, 0, 0.15]}><mesh position={[0, 0.55, 0]}><planeGeometry args={[0.1, 1.25]} /><meshBasicMaterial color="#1a1010" /></mesh></group>
    <group rotation={[0, 0, -sec]} position={[0, 0, 0.16]}><mesh position={[0, 0.55, 0]}><planeGeometry args={[0.045, 1.5]} /><meshBasicMaterial color="#e01a24" /></mesh></group>
  </group>;
};
export const Bell: React.FC<{ p: V3; r: number; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={[0, 0, r]} scale={s}>
    <mesh position={[0, -1.1, 0]} castShadow><cylinderGeometry args={[0.5, 1.15, 1.7, 24, 1, true]} /><meshStandardMaterial color="#e8b030" metalness={0.6} roughness={0.25} side={2} emissive="#8a5a10" emissiveIntensity={0.4} /></mesh>
    <mesh position={[0, -0.28, 0]}><sphereGeometry args={[0.52, 20, 12]} /><meshStandardMaterial color="#e8b030" metalness={0.6} roughness={0.25} /></mesh>
    <mesh position={[-r * 0.7, -2.0, 0]}><sphereGeometry args={[0.26, 14, 10]} /><meshStandardMaterial color="#8a5a18" metalness={0.5} /></mesh>
  </group>
);
export const City: React.FC<{ t: number; on?: number | ((i: number) => number); falta?: number; tower?: boolean; tree?: boolean; snow?: boolean; moon?: boolean; lamps?: boolean }> = ({ lamps = true, t, on = 1, falta = 50, tower = true, tree = true, snow = true, moon = true }) => {
  const k = (i: number) => (typeof on === "function" ? on(i) : on);
  const HS: [number, number, number][] = [[-11, 3, 1.2], [-11.5, -4, 1.35], [-12, -11, 1.45], [-12, -18, 1.4], [11, 3, -1.2], [11.5, -4, -1.35], [12, -11, -1.45], [-6.5, -26, 0.25], [6, -27, -0.2], [-19, -24, 0.6], [20, -24, -0.6], [-20, -8, 1.3], [20, -8, -1.3], [0, -33, 0]];
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[260, 260]} /><meshStandardMaterial color="#dce9ff" roughness={0.95} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -4]} receiveShadow><planeGeometry args={[9, 44]} /><meshStandardMaterial color="#b6c6e6" roughness={0.9} /></mesh>
    {HS.map(([x, z, r], i) => <NHouse key={i} i={i} p={[x, 0, z]} rotY={r} c={["#e07a5a", "#f0c070", "#7ab8d8", "#e8a0a8", "#8ac890"][i % 5]} on={k(i)} t={t} />)}
    {lamps && [-6, 6].map((x) => [6, -2, -10, -18].map((z, i) => <group key={x + "" + z} position={[x, 0, z]}><Cyl p={[0, 1.7, 0]} r={0.09} h={3.4} c="#22304a" /><mesh position={[0, 3.6, 0]}><boxGeometry args={[0.42, 0.55, 0.42]} /><meshBasicMaterial color={k(i + 3) > 0.05 ? "#ffe09a" : "#3a4460"} toneMapped={false} /></mesh><B s={[0.6, 0.14, 0.6]} p={[0, 3.95, 0]} c="#fff" />{k(i + 3) > 0.05 && <Glow p={[0, 3.6, 0]} s={3.4 * k(i + 3)} c="#ffc060" o={0.7} />}</group>))}
    {tower && <group position={[13, 0, -20]} rotation={[0, -0.45, 0]}>
      <B s={[5, 14, 5]} p={[0, 7, 0]} c="#c8a080" /><B s={[5.6, 0.5, 5.6]} p={[0, 14.2, 0]} c="#fff" />
      <ClockFace p={[0, 11, 2.6]} s={1.15} falta={falta} />
      {[-1, 1].map((a) => [-1, 1].map((b) => <B key={a + "" + b} s={[0.6, 3.4, 0.6]} p={[a * 2.1, 16, b * 2.1]} c="#b89070" />))}
      <Bell p={[0, 17.6, 0]} r={falta <= 0 ? Math.sin(t * 7) * 0.6 : 0} /><Cone p={[0, 19.8, 0]} r={4.2} h={4.4} c="#f4faff" seg={4} rot={[0, Math.PI / 4, 0]} />
    </group>}
    {tree && <Tree p={[0, 0, -17]} on={k(2)} t={t} />}
    {[[-60, -120, 46], [-20, -135, 58], [30, -128, 50], [75, -120, 44], [-100, -110, 40]].map(([x, z, h], i) => <group key={i}><mesh position={[x, h / 2 - 2, z]}><coneGeometry args={[h * 0.85, h, 7]} /><meshStandardMaterial color="#6a86c0" roughness={1} flatShading /></mesh><mesh position={[x, h * 0.8 - 2, z]}><coneGeometry args={[h * 0.35, h * 0.41, 7]} /><meshStandardMaterial color="#eef6ff" roughness={1} flatShading /></mesh></group>)}
    <Stars />{moon && <BigMoon p={[-55, 88, -190]} s={13} />}
    {snow && <SnowFall t={t} />}
  </group>;
};
export const Bus: React.FC<{ p: V3; r?: V3; t: number }> = ({ p, r, t }) => (
  <group position={p} rotation={r}>
    <B s={[9, 3, 3.2]} p={[0, 0, 0]} c="#f2b020" /><B s={[9.05, 0.4, 3.25]} p={[0, -0.7, 0]} c="#1a1a22" /><B s={[8.6, 0.3, 3]} p={[0, 1.6, 0]} c="#fff" />
    {[-3.3, -1.1, 1.1, 3.3].map((x, i) => <group key={x}><B s={[1.7, 1.15, 0.1]} p={[x, 0.5, 1.6]} c="#ffe8a8" e="#ffc860" ei={0.9} cast={false} /><C look={POLV[i]} pos={[x, -1.55, 1.25]} rotY={0} expr="shocked" idle={t + i} scale={0.56} armR={-2.8} armL={-2.8} /></group>)}
    {[-3, 3].map((x) => <mesh key={x} position={[x, -1.6, 1.4]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.8, 0.8, 0.5, 20]} /><meshStandardMaterial color="#1a1a1e" /></mesh>)}
    <Glow p={[4.8, -0.5, 1]} s={3} c="#fff0b0" o={0.9} />
  </group>
);
const POLV: R6Look[] = [{ skin: "#f0c8a8", top: "#c8282a", pants: "#333", hair: "#3a2416", hairStyle: "short" }, { skin: "#a8693f", top: "#2f8a7a", pants: "#333", hair: "#1a1010", hairStyle: "braids", lash: true }, { skin: "#e8c0a0", top: "#7a58a8", pants: "#333", hair: "#c4502a", hairStyle: "bob", lash: true }, { skin: "#8d5a3b", top: "#d96a2a", pants: "#333", hair: "#222", hairStyle: "spiky" }];
// agulha gigante (macro): furo em (0,0)
export const Needle: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh scale={[0.62, 1.5, 0.6]}><torusGeometry args={[0.42, 0.13, 14, 36]} /><meshStandardMaterial color="#e4ecf6" metalness={0.55} roughness={0.2} emissive="#8aa0c0" emissiveIntensity={0.3} /></mesh>
    <mesh position={[0, -3.6, 0]}><cylinderGeometry args={[0.19, 0.04, 5.8, 16]} /><meshStandardMaterial color="#e4ecf6" metalness={0.55} roughness={0.2} emissive="#8aa0c0" emissiveIntensity={0.3} /></mesh>
  </group>
);
// linha vermelha: ponta em x=tip, y=ty; vem da direita
export const Thread: React.FC<{ tip: number; ty: number; t: number; z?: number }> = ({ tip, ty, t, z = 0 }) => {
  const c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map((i) => new THREE.Vector3(tip + i * 1.3, ty + Math.sin(i * 1.3 + t * 2) * 0.16 * i - i * 0.14, z)));
  return <mesh castShadow><tubeGeometry args={[c, 40, 0.085, 10]} /><meshStandardMaterial color="#ff2a3a" roughness={0.9} emissive="#a00a14" emissiveIntensity={0.4} /></mesh>;
};
export const Bokeh: React.FC<{ t: number }> = ({ t }) => <>{Array.from({ length: 16 }, (_, i) => <Glow key={i} p={[((i * 37) % 17) - 8, ((i * 23) % 19) - 9, -7 - (i % 3)]} s={2.4 + (i % 4) * 0.7} c={CORES[i % 5]} o={0.8 + 0.2 * Math.sin(t * 2 + i)} />)}</>;
// sala da avó: janela aberta no fundo (centro x=1.6, y=2.9), poltrona em (-1.4,-0.6)
export const Room: React.FC<{ t: number; chair?: boolean }> = ({ t, chair = true }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#b0683a" roughness={0.8} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.02, 0.6]} receiveShadow><circleGeometry args={[3, 32]} /><meshStandardMaterial color="#c8303a" roughness={1} /></mesh>
    <B s={[6.5, 7, 0.3]} p={[-3.45, 3.5, -3]} c="#f0c890" /><B s={[4, 7, 0.3]} p={[5.4, 3.5, -3]} c="#f0c890" /><B s={[3.7, 1.5, 0.3]} p={[1.6, 0.75, -3]} c="#f0c890" /><B s={[3.7, 2.6, 0.3]} p={[1.6, 5.7, -3]} c="#f0c890" />
    <B s={[14, 6, 0.3]} p={[0, 9.9, -3]} c="#f0c890" /><B s={[3.7, 0.2, 0.7]} p={[1.6, 1.5, -2.8]} c="#fff" />{[-0.2, 3.4].map((x) => <B key={x} s={[0.22, 3.1, 0.45]} p={[x, 2.95, -2.9]} c="#fff" />)}<B s={[3.9, 0.22, 0.45]} p={[1.6, 4.45, -2.9]} c="#fff" />
    {[-0.55, 3.75].map((x) => <B key={x} s={[0.7, 3.5, 0.2]} p={[x, 3.0, -2.6]} c="#c8283a" />)}
    <mesh position={[-5.5, 6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#e8b880" /></mesh>
    {Array.from({ length: 14 }, (_, k) => <group key={k} position={[-5 + k * 0.62, 5.2 - Math.sin((k / 13) * 9.42) ** 2 * 0.4, -2.75]}><mesh><sphereGeometry args={[0.11, 8, 6]} /><meshBasicMaterial color={CORES[k % 5]} toneMapped={false} /></mesh><Glow p={[0, 0, 0]} s={0.8} c={CORES[k % 5]} o={0.6} /></group>)}
    <Tree p={[-4.1, 0, -1.7]} on={1} t={t} s={0.36} />
    {chair && <group position={[-1.4, 0, -0.9]}><B s={[2.7, 1.3, 2]} p={[0, 0.65, 0]} c="#2a7a58" /><B s={[2.7, 3.6, 0.6]} p={[0, 1.9, -0.9]} c="#2f8a64" />{[-1, 1].map((k) => <B key={k} s={[0.5, 2.1, 2.1]} p={[k * 1.35, 1.05, 0.1]} c="#35986e" />)}</group>}
    <pointLight position={[-1, 5.6, 2.4]} intensity={75} distance={17} color="#ffd8a0" castShadow shadow-bias={-0.002} /><hemisphereLight args={["#fff0d8", "#7a4a30", 1.25]} />
  </group>
);
