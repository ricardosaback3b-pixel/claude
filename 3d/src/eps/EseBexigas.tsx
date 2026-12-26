// E SE…? "E Se Eu Voasse com Bexigas de Festa?" (26/12/2026, 17:52). MODELO 2: TEO_R6 narrador e protagonista; vizinho JORGE (divida_parts). Base: EseBuraco.tsx.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./ese_bexigas_timing.json";
import amp from "./ese_bexigas_amp.json";
import { Cam, smooth, glide, cu, shake, B, Cyl, Label, Glow, C, Sky, CamRig, canvasTex, mix } from "./trem_parts";
import { Sun, JORGE } from "./divida_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
const END = 2.6;
export const ESEBEXIGAS_FRAMES = Math.ceil((TOTAL + END) * 30);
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
const stripeTex = () =>
  canvasTex("stripe", 256, 256, (g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#2a8ad8"; g.fillRect(i * 32, 0, 32, 256); }
  });

// ================= peças =================
const PAL = ["#e8302a", "#ffcc1a", "#2a7ae8", "#3fbf4a", "#ff6ab4", "#ff8a1a", "#8a4ae8", "#20c8c8"];
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
// cacho de bexigas instanciado: n bexigas num elipsoide acima de "at"; fios até "at"
type BP = { at: [number, number, number]; n: number; sp: [number, number, number]; h: number; r?: number; t: number; seed?: number; show?: number; shrink?: number; strings?: number; popFrom?: number; popT?: number; cast?: boolean };
const Balloons: React.FC<BP> = ({ at, n, sp, h, r = 0.42, t, seed = 11, show, shrink = 1, strings = 40, popFrom = -1, popT = 0, cast = true }) => {
  const data = useMemo(() => {
    const R = rnd(seed); const out: { p: THREE.Vector3; c: THREE.Color; ph: number }[] = [];
    while (out.length < n) {
      const x = R() * 2 - 1, y = R() * 2 - 1, z = R() * 2 - 1;
      if (x * x + y * y + z * z > 1) continue;
      out.push({ p: new THREE.Vector3(x * sp[0], y * sp[1], z * sp[2]), c: new THREE.Color(PAL[Math.floor(R() * PAL.length)]), ph: R() * 6.28 });
    }
    out.sort((a, b) => a.p.y - b.p.y); // os de baixo aparecem primeiro
    return out;
  }, [n, sp[0], sp[1], sp[2], seed]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const sref = useRef<THREE.InstancedMesh>(null);
  const cnt = Math.max(0, Math.min(n, Math.round(show ?? n)));
  const ns = Math.min(strings, cnt);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const d = data[i];
      const sw = 0.12 * Math.sin(t * 1.3 + d.ph);
      let k = shrink;
      if (popFrom >= 0 && i >= popFrom) { const born = popT * (n - popFrom) - (i - popFrom); k *= born <= 0 ? 0.001 : Math.min(1, born / 12) * (1 + 0.25 * Math.max(0, 1 - born / 12)); }
      o.position.set(at[0] + d.p.x + sw, at[1] + h + d.p.y * shrink + Math.sin(t * 1.7 + d.ph) * 0.06, at[2] + d.p.z);
      o.scale.set(r * k, r * 1.18 * k, r * k);
      o.rotation.set(0, 0, sw * 0.5);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, d.c);
    }
    m.count = cnt; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    const s = sref.current; if (!s) return;
    const up = new THREE.Vector3(0, 1, 0);
    for (let j = 0; j < ns; j++) {
      const i = Math.floor((j * cnt) / ns); const d = data[i];
      const sw = 0.12 * Math.sin(t * 1.3 + d.ph);
      const top = new THREE.Vector3(at[0] + d.p.x + sw, at[1] + h + d.p.y * shrink - r * 1.1 * shrink, at[2] + d.p.z);
      const a = new THREE.Vector3(...at);
      const dir = top.clone().sub(a); const len = dir.length();
      o.position.copy(a.clone().add(top).multiplyScalar(0.5)); o.quaternion.setFromUnitVectors(up, dir.normalize()); o.scale.set(1, len, 1); o.rotation.setFromQuaternion(o.quaternion);
      o.updateMatrix(); s.setMatrixAt(j, o.matrix);
    }
    s.count = ns; s.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow={cast} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial roughness={0.28} metalness={0.05} />
      </instancedMesh>
      {strings > 0 && (
        <instancedMesh ref={sref} args={[undefined, undefined, Math.max(1, strings)]} frustumCulled={false}>
          <cylinderGeometry args={[0.012, 0.012, 1, 4]} />
          <meshBasicMaterial color="#f4f4f4" />
        </instancedMesh>
      )}
    </group>
  );
};
// uma bexiga solta (mesh comum), com fio até "tie"
const OneBalloon: React.FC<{ p: [number, number, number]; c: string; r?: number; tie?: [number, number, number]; squash?: number }> = ({ p, c, r = 0.45, tie, squash = 1 }) => {
  const a = new THREE.Vector3(...(tie ?? [p[0], p[1] - r * 1.2 - 1.4, p[2]])); const b = new THREE.Vector3(p[0], p[1] - r * 1.15 * squash, p[2]);
  const mid = a.clone().add(b).multiplyScalar(0.5); const len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <group>
      <mesh position={p} scale={[r * (2 - squash) * 0.9 + r * 0.1, r * 1.18 * squash, r * (2 - squash) * 0.9 + r * 0.1]} castShadow><sphereGeometry args={[1, 24, 18]} /><meshStandardMaterial color={c} roughness={0.25} /></mesh>
      <mesh position={[p[0], p[1] - r * 1.18 * squash, p[2]]}><coneGeometry args={[r * 0.12, r * 0.2, 8]} /><meshStandardMaterial color={c} roughness={0.3} /></mesh>
      <mesh position={mid.toArray() as [number, number, number]} quaternion={q}><cylinderGeometry args={[0.014, 0.014, len, 4]} /><meshBasicMaterial color="#f4f4f4" /></mesh>
    </group>
  );
};
// cadeira de praia (assento a ~0,5 m; encosto inclinado); topo do encosto = ponto onde as bexigas são amarradas
const SEAT = 0.5;
const TIE = V(0, 2.5, -0.75);
const Chair: React.FC<{ p: [number, number, number]; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[-1, 1].map((sd) => <Cyl key={sd} p={[sd * 1.0, 0.25, 0.55]} r={0.05} h={0.5} c="#c8ccd2" metal={0.6} />)}
    {[-1, 1].map((sd) => <Cyl key={"b" + sd} p={[sd * 1.0, 0.3, -0.45]} r={0.05} h={0.6} c="#c8ccd2" metal={0.6} />)}
    <mesh position={[0, SEAT - 0.02, 0.05]} rotation={[-PI / 2, 0, 0]} castShadow receiveShadow><planeGeometry args={[1.9, 1.1]} /><meshStandardMaterial map={stripeTex()} side={THREE.DoubleSide} /></mesh>
    <group position={[0, SEAT, -0.5]} rotation={[-0.32, 0, 0]}>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow><planeGeometry args={[1.9, 2.0]} /><meshStandardMaterial map={stripeTex()} side={THREE.DoubleSide} /></mesh>
      {[-1, 1].map((sd) => <Cyl key={sd} p={[sd * 0.98, 1.0, 0]} r={0.05} h={2.05} c="#c8ccd2" metal={0.6} />)}
      <Cyl p={[0, 2.02, 0]} r={0.05} h={2.0} c="#c8ccd2" rot={[0, 0, PI / 2]} metal={0.6} />
    </group>
    {[-1, 1].map((sd) => <B key={"a" + sd} s={[0.16, 0.08, 1.1]} p={[sd * 1.08, 1.05, 0.0]} c="#d8a050" />)}
  </group>
);
// Téo sentado na cadeira em "p" (posição da cadeira)
const sitPos = (p: [number, number, number]): [number, number, number] => [p[0], p[1] + SEAT - 1.08 + 0.05, p[2] - 0.15];
const Backpack: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B s={[0.9, 1.1, 0.5]} p={[0, 0.55, 0]} c="#d8302a" />
    <B s={[0.7, 0.45, 0.14]} p={[0, 0.38, 0.3]} c="#b02020" />
    <B s={[0.9, 0.16, 0.52]} p={[0, 1.02, 0]} c="#2a2a30" />
    {[-0.25, 0.25].map((x) => <B key={x} s={[0.1, 0.8, 0.06]} p={[x, 0.6, -0.28]} c="#2a2a30" />)}
    <B s={[0.3, 0.12, 0.08]} p={[0, 1.18, 0]} c="#2a2a30" />
  </group>
);
const Phone: React.FC<{ p: [number, number, number]; rot?: [number, number, number] }> = ({ p, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot}>
    <B s={[0.5, 1.0, 0.07]} p={[0, 0, 0]} c="#1a1a20" rough={0.3} />
    <mesh position={[0, 0, 0.037]}><planeGeometry args={[0.44, 0.9]} /><meshBasicMaterial map={phoneTex()} toneMapped={false} /></mesh>
  </group>
);
const phoneTex = () =>
  canvasTex("phone15", 220, 450, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 450); gr.addColorStop(0, "#3a7ae8"); gr.addColorStop(1, "#8a4ae8"); g.fillStyle = gr; g.fillRect(0, 0, 220, 450);
    g.fillStyle = "#fff"; g.font = "900 64px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("17:52", 110, 120);
    g.font = "900 40px Montserrat, sans-serif"; g.fillText("200 g", 110, 300);
  });
const Scale: React.FC<{ p: [number, number, number]; v: string }> = ({ p, v }) => (
  <group position={p}>
    <B s={[1.8, 0.18, 1.5]} p={[0, 0.09, 0]} c="#f4f4f6" rough={0.4} />
    <B s={[1.5, 0.02, 1.0]} p={[0, 0.19, -0.1]} c="#d8dce2" />
    <B s={[0.9, 0.3, 0.06]} p={[0, 0.2, 0.78]} c="#1a1a20" />
    <Label p={[0, 0.21, 0.815]} txt={v} bg="#0a2a14" fg="#5aff8a" s={[0.8, 0.26]} size={150} glow /><B s={[0.08, 0.9, 0.08]} p={[1.2, 0.45, 0.9]} c="#c8ccd2" /><Label p={[1.2, 1.15, 0.95]} txt={v} bg="#0a2a14" fg="#5aff8a" s={[1.2, 0.5]} size={150} glow />
  </group>
);
const GasTank: React.FC<{ p: [number, number, number]; rot?: [number, number, number] }> = ({ p, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot}>
    <Cyl p={[0, 0.9, 0]} r={0.32} h={1.8} c="#2a6ad8" metal={0.4} />
    <mesh position={[0, 1.8, 0]}><sphereGeometry args={[0.32, 14, 8, 0, 2 * PI, 0, PI / 2]} /><meshStandardMaterial color="#2a6ad8" metalness={0.4} roughness={0.5} /></mesh>
    <Cyl p={[0, 2.18, 0]} r={0.08} h={0.3} c="#c8ccd2" metal={0.8} />
    <B s={[0.5, 0.25, 0.02]} p={[0, 1.0, 0.32]} c="#ffd400" />
  </group>
);
const Dust: React.FC<{ at: [number, number, number]; t: number; t0: number }> = ({ at, t, t0 }) => {
  const k = (t - t0) / 0.8;
  if (k < 0 || k > 1) return null;
  return <group position={at}>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return <mesh key={i} position={[Math.cos(a) * (0.9 + 1.4 * k), 0.15 + 0.4 * k, Math.sin(a) * (0.9 + 1.4 * k)]}><sphereGeometry args={[0.22 * (1 - k * 0.4), 8, 6]} /><meshStandardMaterial color="#d8c8a8" transparent opacity={0.8 * (1 - k)} /></mesh>; })}</group>;
};
const Hose: React.FC<{ p: [number, number, number]; t: number }> = ({ p, t }) => (
  <group position={p}>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0.8, 0.12, 0.6]}><torusGeometry args={[0.5, 0.08, 8, 24]} /><meshStandardMaterial color="#3fbf4a" /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0.8, 0.26, 0.6]}><torusGeometry args={[0.42, 0.08, 8, 24]} /><meshStandardMaterial color="#3fbf4a" /></mesh>
    {Array.from({ length: 10 }, (_, i) => { const ph = (t * 2 + i / 10) % 1; return <mesh key={i} position={[-0.4 + ph * 1.6, 1.9 - ph * ph * 2.2, 1.0 + ph * 0.6]}><sphereGeometry args={[0.06, 6, 5]} /><meshStandardMaterial color="#9ad8ff" transparent opacity={0.8} /></mesh>; })}
  </group>
);
// quintal do Téo (j=false) ou do Jorge (j=true)
const Yard: React.FC<{ j?: boolean }> = ({ j = false }) => (
  <group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[220, 220]} /><meshStandardMaterial map={grassTex()} roughness={1} /></mesh>
    <mesh position={[0, 0.9, -6]} castShadow receiveShadow><boxGeometry args={[30, 1.8, 0.5]} /><meshStandardMaterial map={brickTex()} /></mesh>
    <B s={[30.4, 0.15, 0.7]} p={[0, 1.85, -6]} c="#e8e0d0" />
    <B s={[9, 6, 6]} p={[-9, 3, -13]} c={j ? "#c8e0f4" : "#f2d08a"} />
    <B s={[9.6, 0.6, 6.6]} p={[-9, 6.3, -13]} c={j ? "#3a5a8a" : "#b8442a"} />
    <B s={[1.6, 2.6, 0.1]} p={[-9, 1.3, -9.95]} c="#7a4a2a" />
    {[-11.5, -6.5].map((x) => <B key={x} s={[1.6, 1.4, 0.1]} p={[x, 3.6, -9.95]} c="#8ac8f0" e="#406080" ei={0.2} />)}
    <B s={[8, 5, 6]} p={[8, 2.5, -14]} c={j ? "#f4c8a8" : "#9ad0c0"} />
    <B s={[8.6, 0.6, 6.6]} p={[8, 5.3, -14]} c="#5a5a6a" />
    {[[-14, -3], [13, -2], [-5, -18], [17, -9]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}><B s={[0.5, 2.6, 0.5]} p={[0, 1.3, 0]} c="#5a3a22" /><B s={[2.6, 2.2, 2.6]} p={[0, 3.4, 0]} c="#3f8a3a" /><B s={[1.8, 1.4, 1.8]} p={[0.2, 4.8, 0.1]} c="#4fa045" /></group>
    ))}
    {j && <>
      {/* canteiro de flores + caixa de correio JORGE */}
      <B s={[6, 0.3, 1.2]} p={[-4, 0.15, -4.8]} c="#6a4424" />
      {Array.from({ length: 12 }, (_, i) => <B key={i} s={[0.3, 0.3, 0.3]} p={[-6.6 + i * 0.47, 0.5, -4.8 + ((i % 3) - 1) * 0.3]} c={PAL[i % PAL.length]} />)}
      <group position={[4.5, 0, -4.6]}><B s={[0.15, 1.4, 0.15]} p={[0, 0.7, 0]} c="#5a3a22" /><B s={[0.7, 0.5, 0.9]} p={[0, 1.6, 0]} c="#d8302a" /><Label p={[0.36, 1.6, 0]} rotY={PI / 2} txt="JORGE" bg="#f4f0e6" fg="#111" s={[0.85, 0.32]} size={120} /></group>
    </>}
  </group>
);
// cidade vista de cima (para o voo)
const Town: React.FC = () => {
  const hs = useMemo(() => {
    const R = rnd(5); const out: { x: number; z: number; w: number; d: number; h: number; c: string; rc: string }[] = [];
    for (let i = -7; i <= 7; i++) for (let k = -7; k <= 7; k++) {
      if (Math.abs(i) <= 1 && Math.abs(k) <= 1) continue;
      const x = i * 14 + (R() - 0.5) * 3, z = k * 14 + (R() - 0.5) * 3;
      out.push({ x, z, w: 6 + R() * 4, d: 6 + R() * 4, h: 3 + R() * 6, c: ["#f2d08a", "#9ad0c0", "#f4c8a8", "#c8e0f4", "#f4f0e6", "#e8b0b0"][Math.floor(R() * 6)], rc: ["#b8442a", "#5a5a6a", "#3a5a8a", "#8a4a2a"][Math.floor(R() * 4)] });
    }
    return out;
  }, []);
  return (
    <group>
      {Array.from({ length: 15 }, (_, i) => <B key={"r" + i} s={[3, 0.02, 220]} p={[(i - 7) * 14 + 7, 0.0, 0]} c="#6a6a72" cast={false} />)}
      {Array.from({ length: 15 }, (_, i) => <B key={"c" + i} s={[220, 0.02, 3]} p={[0, 0.005, (i - 7) * 14 + 7]} c="#6a6a72" cast={false} />)}
      {hs.map((h, i) => <group key={i}><B s={[h.w, h.h, h.d]} p={[h.x, h.h / 2, h.z]} c={h.c} cast={false} /><B s={[h.w + 0.4, 0.5, h.d + 0.4]} p={[h.x, h.h + 0.25, h.z]} c={h.rc} cast={false} /></group>)}
    </group>
  );
};
const Clouds: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <group>{[[-14, 0, -20], [18, 6, -30], [-6, -8, -40], [10, 12, 10], [-20, 4, 6]].map(([x, dy, z], i) => (
    <group key={i} position={[x + ((t * 1.5) % 10), y + dy, z]}>{[0, 1, 2].map((k) => <mesh key={k} position={[k * 1.8 - 1.8, (k % 2) * 0.6, 0]}><sphereGeometry args={[1.6 + (k % 2) * 0.5, 12, 10]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>)}</group>
  ))}</group>
);

// ================= planos =================
const CH = V(0, 0, 0.6); // cadeira no quintal do Téo
const JP = V(2.6, 0, -6.7); // Jorge atrás do muro
function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const sun = (at: [number, number, number], span = 20) => <Sun at={at} span={span} />;
  const yard = (j = false, span = 16) => <><Yard j={j} />{sun([0, 0, 0], span)}</>;
  const tie = (p: [number, number, number], dy = 0): [number, number, number] => [p[0] + TIE[0], p[1] + TIE[1] + dy, p[2] + TIE[2]];
  const cacho100 = (p: [number, number, number], dy = 0, seed = 11) => <Balloons at={tie(p, dy)} n={100} sp={[1.7, 1.2, 1.4]} h={2.6} t={t} seed={seed} strings={40} />;

  // 0: GANCHO — Téo sentado na cadeira com 100 bexigas, olhando para a câmera
  add(0, (lt) => ({ sky: DAY, fog: [40, 180], cam: glide(lt, 2.4, [1.2, 3.4, 10.5], [0.8, 3.0, 7.6], [0, 2.6, 0], [0, 2.4, 0.3], 46), node: <>{yard()}<Chair p={CH} /><C look={TEO_R6} pos={sitPos(CH)} sit={1} expr="happy" mouth={say(0)} idle={t} armR={-0.25 + Math.sin(t * 3) * 0.05} armL={-0.25} />{cacho100(CH)}</> }));
  // 1: E não saí do chão — pulinho e POF; Jorge rindo no muro
  add(L[1], (lt) => {
    const hop = Math.max(0, Math.sin(smooth(lt, 0.1, 0.5) * PI)) * 0.12;
    return { sky: DAY, fog: [40, 180], cam: { ...glide(lt, 1.2, [3.2, 2.6, 8.6], [2.8, 2.5, 7.8], [0.8, 1.9, -1.8], [0.8, 1.9, -2.0], 48), roll: shake(t, L[1] + 0.52, 0.03) }, node: <>{yard()}<group position={[0, hop, 0]}><Chair p={CH} /><C look={TEO_R6} pos={sitPos(CH)} sit={1} expr={lt < 0.5 ? "determined" : "worried"} idle={t} armR={-0.25} armL={-0.25} />{cacho100(CH)}</group><Dust at={[CH[0], 0, CH[2]]} t={lt} t0={0.5} /><C look={JORGE} pos={JP} rotY={-0.3} expr="happy" idle={t} armR={-1.6 + Math.sin(t * 9) * 0.15} bob={Math.abs(Math.sin(t * 10)) * 0.06} /></> };
  });
  // 2: muita gente acha — plano aberto, etiqueta MITO sobre o cacho
  add(L[2], (lt) => ({ sky: DAY, fog: [40, 180], cam: glide(lt, 2.4, [-4.5, 4.2, 13], [-3.8, 4.6, 12.2], [0, 3.2, 0], [0, 3.6, 0], 46), node: <>{yard()}<Chair p={CH} /><C look={TEO_R6} pos={sitPos(CH)} sit={1} expr="smile" idle={t} armR={-0.25} armL={-0.25} />{cacho100(CH)}<Label p={[0.6, 5.6, 2.2]} rotY={-0.3} txt="MITO" bg="#d8201a" fg="#fff" s={[2.6 * (lt > 0.9 ? 1 + 0.3 * (1 - smooth(lt, 0.9, 1.1)) : 0.001), 1.0]} size={140} glow /><C look={JORGE} pos={JP} rotY={-0.2} expr="smile" idle={t} /></> }));
  // 3: Mas… UMA bexiga levantando a etiqueta 14 g
  add(L[3], (lt) => {
    const y = 3 + 0.6 * smooth(lt, 0.2, 2.0) + 0.05 * Math.sin(t * 2);
    const sw = Math.sin(t * 1.8) * 0.12;
    return { sky: "#7ec0f4", fog: [60, 220], flash: lt < 0.07 ? 0.5 : 0, cam: glide(lt, 2.2, [0.6, y - 0.2, 7.0], [0.3, y - 0.1, 5.8], [0, y - 0.3, 0], [0, y - 0.2, 0], 44), node: <><Clouds y={y - 6} t={t} />{sun([0, y, 0], 10)}<OneBalloon p={[sw, y + 1.4, 0]} c="#e8302a" r={0.6} tie={[0, y - 0.6, 0]} /><Label p={[0, y - 0.9, 0.02]} rot={[0, 0, sw * 0.4]} txt={`${Math.round(14 * smooth(lt, 0.4, 1.6))} g`} bg="#ffd400" fg="#111" s={[1.3, 0.62]} size={150} glow /></> };
  });
  // 4: 100 bexigas levantam só a mochila; Téo de pé olhando
  const BK = V(1.2, 0, 1.4);
  add(L[4], (lt) => {
    const up = 1.8 * smooth(lt, 1.6, 3.6);
    return { sky: DAY, fog: [40, 180], cam: glide(lt, 3.6, [-1.6, 3.2, 9.2], [-1.2, 3.8, 8.4], [0.6, 2.4, 0.5], [0.8, 3.4, 0.5], 46), node: <>{yard()}<Chair p={CH} /><C look={TEO_R6} pos={[-1.5, 0, 1.6]} rotY={0.5} expr={lt < 1.6 ? "worried" : "smug"} mouth={say(4)} idle={t} armR={lt > 2.4 ? -1.2 : 0} /><Backpack p={[BK[0], up, BK[2]]} s={0.9} /><Balloons at={[BK[0], up + 1.1, BK[2]]} n={100} sp={[1.4, 1.0, 1.2]} h={2.2} t={t} seed={21} strings={36} /><Label p={[-1.0, 4.7, 2.0]} rotY={0.1} txt="100 = 1,4 kg" bg="#ffd400" fg="#111" s={[2.6 * smooth(lt, 0.9, 1.1) + 0.001, 0.7]} size={120} glow /></> };
  });
  // 5: celular com 15 bexigas
  add(L[5], (lt) => {
    const y = 1.4 + 0.5 * smooth(lt, 0.0, 1.8);
    return { sky: DAY, fog: [40, 180], cam: glide(lt, 1.9, [0.9, y + 0.9, 5.2], [0.5, y + 1.2, 4.2], [0, y + 0.6, 0], [0, y + 1.0, 0], 46), node: <>{yard()}<Phone p={[0, y, 0]} rot={[0.05, 0.2 * Math.sin(t), 0.1 * Math.sin(t * 1.3)]} /><Balloons at={[0, y + 0.5, 0]} n={15} sp={[0.75, 0.45, 0.6]} h={1.5} r={0.3} t={t} seed={7} strings={15} /><Label p={[0.05, y - 0.62, 0.5]} rotY={-0.1} txt="200 g = 15" bg="#ffd400" fg="#111" s={[1.3 * smooth(lt, 0.4, 0.6) + 0.001, 0.42]} size={120} glow /></> };
  });
  // 6: Téo em cima da balança — 45 kg
  add(L[6], (lt) => {
    const v = Math.round(45 * smooth(lt, 0.3, 1.3));
    return { sky: DAY, fog: [40, 180], cam: glide(lt, 1.5, [1.4, 1.9, 8.0], [1.0, 2.1, 7.2], [0, 1.5, 0.6], [0, 1.7, 0.6], 50), node: <>{yard()}<Scale p={[0, 0, 0.6]} v={`${v} kg`} /><C look={TEO_R6} pos={[0, 0.19, 0.4]} expr={lt < 1.2 ? "determined" : "shocked"} mouth={say(6)} idle={t} armR={-0.15} armL={-0.15} /></> };
  });
  // 7: 3.215 bexigas: a montanha cobre o quintal; Jorge some atrás; câmera recua
  add(L[7], (lt) => ({ sky: DAY, fog: [60, 240], cam: glide(lt, 2.8, [3.0, 3.6, 10], [6.0, 12, 26], [0, 3.2, -1], [0, 5.5, -2], 46), node: <>{yard(false, 24)}<Chair p={CH} /><C look={TEO_R6} pos={sitPos(CH)} sit={1} expr="shocked" idle={t} armR={-2.6} armL={-2.6} /><C look={JORGE} pos={JP} rotY={-0.2} expr="shocked" idle={t} /><Balloons at={[0, 0, -2]} n={3215} sp={[9, 3.6, 4.6]} h={3.0} r={0.4} t={t} seed={31} show={3215 * smooth(lt, 0.2, 2.2)} strings={0} cast={false} /></> }));
  // 8: flutuar parado — Téo 10 cm acima da cadeira, braços abertos; EQUILÍBRIO
  const big = (p: [number, number, number], extra = 0, popT = 0, shrink = 1) => <Balloons at={tie(p)} n={3215 + extra} sp={[4.2, 3.0, 4.2]} h={4.2} r={0.36} t={t} seed={41} strings={60} popFrom={extra ? 3215 : -1} popT={popT} shrink={shrink} cast={false} />;
  add(L[8], (lt) => {
    const f = 0.1 * smooth(lt, 0.1, 0.6) + 0.02 * Math.sin(t * 2.4);
    return { sky: DAY, fog: [60, 240], cam: glide(lt, 1.7, [2.4, 3.0, 9.0], [1.8, 3.3, 8.0], [0, 2.4, 0], [0, 2.8, 0], 48), node: <>{yard(false, 20)}<group position={[0, f, 0]}><Chair p={CH} /><C look={TEO_R6} pos={sitPos(CH)} sit={1} expr="smile" idle={t} armR={-1.6} armL={-1.6} />{big(CH)}</group><Label p={[0.7, 1.35, 2.5]} rotY={-0.2} txt="EQUILÍBRIO" bg="#2a8ad8" fg="#fff" s={[2.0 * smooth(lt, 0.5, 0.7) + 0.001, 0.6]} size={120} glow /></> };
  });
  // 9: +500 bexigas entrando com pop
  add(L[9], (lt) => ({ sky: DAY, fog: [60, 240], cam: glide(lt, 2.0, [-3.6, 3.4, 11], [-2.8, 5.2, 13], [0, 3.6, 0], [0, 5.0, 0], 48), node: <>{yard(false, 20)}<Chair p={CH} /><C look={TEO_R6} pos={sitPos(CH)} sit={1} expr="happy" idle={t} armR={-2.8} armL={-0.4} />{big(CH, 500, smooth(lt, 0.4, 1.8))}<Label p={[-1.4, 2.4, 2.4]} rotY={0.3} txt="+500" bg="#3fbf4a" fg="#fff" s={[1.6 * smooth(lt, 0.4, 0.6) + 0.001, 0.7]} size={140} glow /></> }));
  // 10: 52.000 L de hélio — pilha de cilindros
  add(L[10], (lt) => ({ sky: DAY, fog: [40, 200], cam: glide(lt, 2.2, [-1.2, 2.8, 8.8], [-1.6, 3.1, 7.6], [-2.6, 1.9, -1.5], [-2.8, 2.1, -1.5], 54), node: <>{yard(false, 20)}{Array.from({ length: 7 }, (_, c) => smooth(lt, c * 0.04, c * 0.04 + 0.2) > 0.01 ? <GasTank key={"a" + c} p={[-4 + (c - 3) * 0.72, 0, -2.2]} /> : null)}{Array.from({ length: 6 }, (_, c) => smooth(lt, 0.3 + c * 0.05, 0.5 + c * 0.05) > 0.01 ? <GasTank key={"b" + c} p={[-4 + (c - 2.5) * 0.72, 0, -1.4]} /> : null)}{Array.from({ length: 5 }, (_, c) => smooth(lt, 0.6 + c * 0.05, 0.8 + c * 0.05) > 0.01 ? <GasTank key={"c" + c} p={[-4 + (c - 2) * 0.72, 0, -0.6]} /> : null)}<C look={TEO_R6} pos={[-0.7, 0, -0.5]} rotY={-0.5} expr="smug" idle={t} armR={-1.3} /><Label p={[-3.4, 3.4, -0.6]} rotY={0.1} txt="52.000 L DE HÉLIO" bg="#ffd400" fg="#111" s={[3.4 * smooth(lt, 0.9, 1.1) + 0.001, 0.7]} size={110} glow /></> }));
  // 11: Aí sim… eu subi! — câmera lenta + flash; cidade fica pequena
  add(L[11], (lt) => {
    const y = 0.4 * lt * lt + 2.4 * smooth(lt, 0.3, 1.3) * lt * 1.2;
    const p: [number, number, number] = [0, y, 0];
    return { sky: "#86c2f2", fog: [80, 320], flash: Math.abs(lt - 0.35) < 0.08 ? 0.6 : 0, cam: glide(lt, 1.6, [4.5, y + 1.6, 9], [5.5, y + 3.5, 11], [0, y + 1.0, 0], [0, y - 2.0, 0], 50), node: <><mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial map={grassTex()} roughness={1} /></mesh><Town /><Yard />{sun([0, y, 0], 24)}<Chair p={p} /><C look={TEO_R6} pos={sitPos(p)} sit={1} expr="happy" mouth={say(11)} idle={t} armR={-2.9 + Math.sin(t * 8) * 0.2} armL={-2.9 + Math.cos(t * 8) * 0.2} />{big(p, 500, 1)}</> };
  });
  // 12: Mas e pra descer? — close no alto, preocupado, vento
  const HI = V(0, 60, 0);
  add(L[12], (lt) => ({ sky: "#86c2f2", fog: [60, 260], cam: { ...cu(lt, 1.0, sitPos(HI), 0.35, 0.95, 3.0, 36), roll: Math.sin(t * 7) * 0.012 }, node: <><mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[400, 400]} /><meshStandardMaterial map={grassTex()} roughness={1} /></mesh><Town /><Clouds y={58} t={t} />{sun(HI, 14)}<Chair p={HI} /><C look={TEO_R6} pos={sitPos(HI)} sit={1} expr="worried" idle={t} headTilt={0.25} armR={-0.3} armL={-0.3} />{big(HI, 500, 1)}</> }));
  // 13: látex murcha em menos de um dia — timelapse, bexigas encolhendo, descendo
  add(L[13], (lt) => {
    const k = smooth(lt, 0.1, 2.2);
    const y = 60 - 22 * k;
    const p: [number, number, number] = [0, y, 0];
    const sk = k < 0.5 ? mix("#86c2f2", "#f4a060", k * 2) : mix("#f4a060", "#86c2f2", (k - 0.5) * 2);
    return { sky: sk, fog: [60, 260], cam: glide(lt, 2.3, [6, y + 2.5, 12], [5, y + 1.5, 11], [0, y + 3.5, 0], [0, y + 3.0, 0], 48), node: <><mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[400, 400]} /><meshStandardMaterial map={grassTex()} roughness={1} /></mesh><Town /><Clouds y={y - 4} t={t * 6} />{sun(p, 16)}<Chair p={p} /><C look={TEO_R6} pos={sitPos(p)} sit={1} expr="worried" idle={t} armR={-0.3} armL={-0.3} />{big(p, 500, 1, 1 - 0.38 * k)}<Label p={[-0.5, y + 1.0, 3.4]} rotY={0.2} txt="LÁTEX: ~12–24 h" bg="#ff6a1a" fg="#fff" s={[2.6 * smooth(lt, 0.5, 0.7) + 0.001, 0.62]} size={110} glow /></> };
  });
  // 14a: desci sozinho — descendo sobre o quintal do Jorge
  const JY = V(0, 0, 0.6);
  add(L[14], (lt) => {
    const y = 9 - 6.5 * smooth(lt, 0, 1.4);
    const p: [number, number, number] = [JY[0], y, JY[2]];
    return { sky: DAY, fog: [40, 200], cam: glide(lt, 1.4, [5, 6.5, 14], [4, 4.5, 12], [0, y + 2, 0], [0, y + 1.5, 0], 48), node: <>{yard(true, 22)}<Chair p={p} /><C look={TEO_R6} pos={sitPos(p)} sit={1} expr="smile" idle={t} armR={-0.3} armL={-0.3} />{big(p, 500, 1, 0.62)}</> };
  });
  // 14b: Bem devagarinho — a cadeira encosta na grama
  add(W(14, 4), (lt) => {
    const y = 0.9 * (1 - smooth(lt, 0, 0.9));
    const p: [number, number, number] = [JY[0], y, JY[2]];
    return { sky: DAY, fog: [40, 200], cam: glide(lt, 1.2, [3.6, 2.6, 8.6], [3.2, 2.3, 7.6], [0, 1.9, 0.6], [0, 1.7, 0.6], 44), node: <>{yard(true, 12)}<Chair p={p} /><C look={TEO_R6} pos={sitPos(p)} sit={1} expr="smile" idle={t} armR={-0.3} armL={-0.3} /><Dust at={[0, 0, JY[2]]} t={lt} t0={0.85} /></> };
  });
  // 14c: No quintal do Jorge — Jorge com a mangueira, boquiaberto; Téo acena
  const JG = V(3.2, 0, 2.2);
  add(W(14, 6), (lt) => ({ sky: DAY, fog: [40, 200], cam: glide(lt, 1.4, [-2.5, 3.2, 10.5], [-2.0, 3.0, 9.4], [1.4, 2.2, 0.8], [1.5, 2.2, 0.8], 46), node: <>{yard(true, 16)}<Chair p={JY} /><C look={TEO_R6} pos={sitPos(JY)} sit={1} expr="happy" idle={t} armR={-2.8 + Math.sin(t * 9) * 0.35} armL={-0.3} /><Balloons at={tie(JY)} n={300} sp={[2.4, 1.6, 2.2]} h={2.4} r={0.25} t={t} seed={51} strings={30} /><C look={JORGE} pos={JG} rotY={-1.0} expr="shocked" idle={t} armR={-1.3} /><Hose p={JG} t={t} /></> }));
  // 15: Manda pra quem… — Téo de pé, bexiga murcha na mão, sorriso maroto
  add(L[15], (lt) => ({ sky: DAY, fog: [40, 200], cam: glide(lt, 2.4, [0.6, 3.4, 8.2], [0.4, 3.2, 6.6], [0, 2.4, 0.8], [0, 2.5, 0.8], 46), node: <>{yard(true, 14)}<Chair p={[0, 0, -0.6]} /><C look={TEO_R6} pos={[0, 0, 0.8]} expr="smug" mouth={say(15)} idle={t} armR={-1.3} armL={-0.2} /><OneBalloon p={[-1.1, 2.0, 2.1]} c="#e8302a" r={0.24} squash={0.6} tie={[-1.08, 1.6, 2.05]} /><C look={JORGE} pos={[3.6, 0, -0.4]} rotY={-0.6} expr="smile" idle={t} /></> }));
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
  { t: 0, a: "BEXIGAS 100", v: () => "ALTURA 0 m", dir: 0 },
  { t: L[1], a: "ALTURA", v: () => "0 m", dir: -1 },
  { t: L[3], a: "1 BEXIGA", v: (s) => `${Math.round(14 * smooth(s, 0.4, 1.6))} g`, dir: 1 },
  { t: L[4], a: "100 BEXIGAS", v: () => "1,4 kg", dir: 0 },
  { t: L[5], a: "CELULAR 200 g", v: () => "15", dir: 0 },
  { t: L[6], a: "TÉO", v: (s) => `${Math.round(45 * smooth(s, 0.3, 1.3))} kg`, dir: 0 },
  { t: L[7], a: "BEXIGAS", v: (s) => fmt(Math.round(3215 * smooth(s, 0.2, 2.2))), dir: 1 },
  { t: L[8], a: "ALTURA", v: () => "0,1 m", dir: 0 },
  { t: L[9], a: "BEXIGAS", v: (s) => fmt(3215 + Math.round(500 * smooth(s, 0.4, 1.8))), dir: 1 },
  { t: L[10], a: "HÉLIO", v: () => "52.000 L", dir: 0 },
  { t: L[11], a: "ALTURA", v: (s) => `${Math.round(120 * smooth(s, 0.3, 1.3))} m`, dir: 1 },
  { t: L[13], a: "ALTURA", v: (s) => `${Math.round(120 - 80 * smooth(s, 0.1, 2.2))} m`, dir: -1 },
  { t: L[14], a: "ALTURA", v: (s) => `${Math.max(0, Math.round(18 - 18 * smooth(s, 0, 1.8)))} m`, dir: -1 },
  { t: W(14, 6), a: "ALTURA", v: () => "0 m", dir: 0, col: "#3fd16b" },
  { t: L[15] },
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
      {since < 0.45 && k.t > 0 && <div style={{ position: "absolute", top: 110, left: 760, fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-10deg) scale(${0.8 + since})`, opacity: 1 - since * 2.2 }}>POF!</div>}
    </AbsoluteFill>
  );
};
// texto grande do gancho (0,0 s)
const HookText: React.FC<{ t: number }> = ({ t }) => {
  if (t >= L[1]) return null;
  const k = smooth(t, 0, 0.12);
  return (
    <AbsoluteFill style={{ top: 360, alignItems: "center" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 108, lineHeight: 1.0, color: "#ffd400", textAlign: "center", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", transform: `scale(${0.85 + 0.15 * k}) rotate(-3deg)`, textShadow: "0 10px 0 rgba(0,0,0,0.4)" }}>100 BEXIGAS<br /><span style={{ color: "#fff" }}>= VOO?</span></div>
    </AbsoluteFill>
  );
};
// tarja "NÃO TENTE ISSO EM CASA" no voo
const Warn: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[11] + 0.3 || t >= L[13]) return null;
  return (
    <AbsoluteFill style={{ top: 322, alignItems: "center" }}>
      <div style={{ background: "#111", color: "#ffd400", border: "5px solid #ffd400", borderRadius: 14, padding: "8px 26px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, letterSpacing: 1 }}>⚠ NÃO TENTE ISSO EM CASA</div>
    </AbsoluteFill>
  );
};
// relógio do timelapse (murcha em < 1 dia)
const Clock: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[13] || t >= L[14]) return null;
  const s = t - L[13];
  const h = 24 * smooth(s, 0.1, 2.2);
  return (
    <AbsoluteFill style={{ top: 1150, left: 700 }}>
      <div style={{ width: 300, height: 300, borderRadius: 150, background: "#f4f0e6", border: "12px solid #111", position: "relative", fontFamily: "Montserrat", fontWeight: 900 }}>
        {[0, 1, 2, 3].map((k) => <div key={k} style={{ position: "absolute", left: 140, top: 14, width: 8, height: 30, background: "#111", transformOrigin: "4px 124px", transform: `rotate(${k * 90}deg)` }} />)}
        <div style={{ position: "absolute", left: 141, top: 50, width: 14, height: 100, background: "#111", borderRadius: 7, transformOrigin: "7px 100px", transform: `rotate(${h * 30}deg)` }} />
        <div style={{ position: "absolute", left: 143, top: 30, width: 10, height: 120, background: "#d8201a", borderRadius: 5, transformOrigin: "5px 120px", transform: `rotate(${h * 360}deg)` }} />
        <div style={{ position: "absolute", top: 300, width: 300, textAlign: "center", fontSize: 54, color: "#ffd400", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>{Math.round(h)} h</div>
      </div>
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

// ================= legenda: UMA palavra por vez (números viram algarismos) =================
const OVR: [number, number, number, string][] = [
  [0, 2, 2, "100"], [2, 5, 5, "100"], [3, 5, 6, "14 GRAMAS"], [4, 0, 0, "100"], [4, 2, 5, "1,4 KG"], [5, 2, 2, "15"],
  [6, 2, 5, "45 KG"], [7, 2, 6, "3.215"], [9, 4, 5, "+500"], [10, 1, 5, "52 MIL LITROS"], [13, 6, 9, "< 1 DIA"], [15, 5, 5, "100"],
];
const HOT = /bexiga|catorze|gramas|quilo|mochila|celular|quilos|parado|hélio|subi|descer|látex|devagarinho|jorge|manda|cadeira|100|14|1,4|15|45|3\.215|500|52|DIA/i;
const DANGER = /^não$|chão|murcha|mito/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lw = WORDS.filter((x) => x.line === w.line);
  const k = lw.indexOf(w);
  const o = OVR.find((x) => x[0] === w.line && k >= x[1] && k <= x[2]);
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nxIdx = o ? idx + (o[2] - k) + 1 : idx + 1;
  const nx = WORDS[nxIdx];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const s0 = o ? lw[o[1]].s : w.s;
  const txt = o ? o[3] : w.w.replace(/[,.:;!?…]+$/, "").replace(/^\.+/, "");
  if (!txt) return null;
  const pop = 1 + 0.16 * (1 - smooth(t, s0, s0 + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 640, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Poppins, Montserrat", fontWeight: 800, fontSize: txt.length > 9 ? 104 : 132, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const EseBexigas: React.FC = () => {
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
      <Warn t={t} />
      <Clock t={t} />
      {s3 && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa limpa: Téo na cadeira subindo com o cacho enorme, cidade embaixo
export const EseBexigasCapa: React.FC = () => {
  const p: [number, number, number] = [0, 30, 0];
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <Sky c="#86c2f2" fog={[80, 320]} />
        <CamRig cam={{ pos: [3.2, 31.0, 8.2], look: [0, 32.6, 0], fov: 52 }} />
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[400, 400]} /><meshStandardMaterial map={grassTex()} roughness={1} /></mesh>
        <Town />
        <Sun at={p} span={16} />
        <Chair p={p} />
        <C look={TEO_R6} pos={sitPos(p)} sit={1} expr="happy" armR={-2.9} armL={-0.4} />
        <Balloons at={[p[0] + TIE[0], p[1] + TIE[1], p[2] + TIE[2]]} n={3715} sp={[4.2, 3.0, 4.2]} h={4.2} r={0.36} t={0} seed={41} strings={60} cast={false} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />
    </AbsoluteFill>
  );
};
