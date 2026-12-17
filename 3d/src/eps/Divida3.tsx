// SÉRIE ESPECIAL "Cidade dividida" — PARTE 3/3 (FINAL): "Nessa cidade, o muro só tinha um lado" (dono, 15/12/2026). MODELO 2.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./divida3_timing.json";
import amp from "./divida3_amp.json";
import { Cam, smooth, glide, cu, shake, B, Cyl, Label, Glow, C, BIA, VIZ1, VIZ2, VIZ3, VIZ4, Sky, CamRig, hand } from "./trem_parts";
import { City, CityP, Sun, CHEFE, GUARDA, IG1, IG2, IG3, PAL, OUT, IG_SPOTS, V3, multiTex, Paper } from "./divida_parts";
import { Carro, Urna, LojaConselho, LOJA_Z, FAB, Fabrica, Muro, BlocoDescendo } from "./divida2_parts";
import { R6Look } from "../CharR6";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const DIVIDA3_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
const SPEECH_END = TOTAL - 0.95; // depois de "Morava em qual lado?": corte seco pro muro + 1 s de piano
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number] };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const PI = Math.PI;
const DAY = "#9ec8ee", DUSK = "#5a6890", NIGHT = "#141a30";
const WALL = 6.0;

// ---------- elenco novo
const SEMTETO: R6Look = { skin: "#c98a5c", top: "#6a5a44", pants: "#4a4238", hair: "#5a4a3a", hairStyle: "short", beard: "#4a3a2a", boots: "#2a2420" };
const OPER: R6Look = { skin: "#a8693f", top: "#f08a24", pants: "#2b3a67", stripes: "#f4f4f4", cap: "#f2c230", hair: "#222", hairStyle: "short", boots: "#2a2a2a" };
const OPER2: R6Look = { ...OPER, skin: "#f0c8a8", hair: "#8a5a3a" };

// ---------- objetos novos
const Arame: React.FC = () => (
  <group>
    {Array.from({ length: 70 }, (_, i) => -69 + i * 2).map((z) => (
      <mesh key={z} position={[0, WALL + 0.35, z]} rotation={[0, 0, 0]}><torusGeometry args={[0.32, 0.025, 4, 10]} /><meshStandardMaterial color="#8a8a90" metalness={0.8} roughness={0.4} /></mesh>
    ))}
    <B s={[0.04, 0.04, 140]} p={[0, WALL + 0.62, 0]} c="#6a6a70" metal={0.8} />
  </group>
);
// holofote: o facho aponta para +z local; yaw gira em Y, pitch inclina
const Holofote: React.FC<{ p: [number, number, number]; yaw: number; pitch: number; on?: number }> = ({ p, yaw, pitch, on = 1 }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  const len = 16;
  return (
    <group position={p} rotation={[pitch, yaw, 0, "YXZ"]}>
      <Cyl p={[0, 0, -0.2]} r={0.45} h={0.9} c="#2a2a30" rot={[PI / 2, 0, 0]} metal={0.6} />
      <mesh position={[0, 0, 0.27]}><circleGeometry args={[0.42, 20]} /><meshBasicMaterial color="#fffbe8" toneMapped={false} /></mesh>
      <primitive object={tgt} position={[0, 0, 10]} />
      <spotLight ref={ref} position={[0, 0, 0.3]} angle={0.22} penumbra={0.5} intensity={on * 900} distance={40} decay={1.6} color="#fff6d8" />
      <mesh position={[0, 0, len / 2 + 0.3]} rotation={[-PI / 2, 0, 0]}><coneGeometry args={[2.6, len, 24, 1, true]} /><meshBasicMaterial color="#fff4c8" transparent opacity={0.22 * on} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      <Glow p={[0, 0, 0.4]} s={2.2} c="#fff4c8" o={0.9 * on} />
    </group>
  );
};
const TORRES = [V3(3.2, 0, -6), V3(3.2, 0, 22)];
const Torre: React.FC<{ p: [number, number, number]; yaw: number; pitch?: number; guard?: boolean; t: number }> = ({ p, yaw, pitch = 0.45, guard = true, t }) => (
  <group position={p}>
    {[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, z], i) => <B key={i} s={[0.25, 8, 0.25]} p={[x, 4, z]} c="#4a4a50" metal={0.5} />)}
    <B s={[2.6, 0.2, 2.6]} p={[0, 8.1, 0]} c="#3a3a40" />
    <B s={[2.6, 1.0, 0.1]} p={[0, 8.7, 1.3]} c="#3a3a40" /><B s={[2.6, 1.0, 0.1]} p={[0, 8.7, -1.3]} c="#3a3a40" /><B s={[0.1, 1.0, 2.6]} p={[1.3, 8.7, 0]} c="#3a3a40" />
    <B s={[2.8, 0.15, 2.8]} p={[0, 10.4, 0]} c="#2a2a30" />
    {[[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]].map(([x, z], i) => <B key={"p" + i} s={[0.1, 2.2, 0.1]} p={[x, 9.3, z]} c="#2a2a30" />)}
    {guard && <group position={[0.2, 8.2, 0]} scale={0.8}><C look={GUARDA} pos={[0, 0, 0]} rotY={PI / 2} expr="neutral" idle={t} /></group>}
    <Holofote p={[-1.0, 9.4, 0]} yaw={yaw} pitch={pitch} />
  </group>
);
const Escada: React.FC<{ z: number; x0?: number; h?: number }> = ({ z, x0 = 2.4, h = WALL + 0.3 }) => {
  const dx = x0 - 0.4, ang = Math.atan2(dx, h), len = Math.hypot(dx, h);
  return (
    <group position={[0.4 + dx / 2, h / 2, z]} rotation={[0, 0, ang]}>
      {[-0.35, 0.35].map((zz) => <B key={zz} s={[0.1, len, 0.1]} p={[0, 0, zz]} c="#7a5a3a" />)}
      {Array.from({ length: Math.floor(len / 0.5) }, (_, i) => <B key={i} s={[0.07, 0.07, 0.7]} p={[0, -len / 2 + 0.3 + i * 0.5, 0]} c="#8a6a4a" />)}
    </group>
  );
};
const escP = (z: number, k: number, x0 = 2.4): [number, number, number] => [x0 + (0.4 - x0) * k + 0.45, (WALL + 0.3) * k - 0.2, z];
const Balao: React.FC<{ p: [number, number, number]; t: number }> = ({ p, t }) => (
  <group position={p} rotation={[0, t * 0.3, 0]}>
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={i} position={[0, 4.2, 0]} rotation={[0, (i * PI) / 4, 0]}><sphereGeometry args={[2.2, 8, 12, 0, PI / 4]} /><meshStandardMaterial color={["#d8201a", "#f2c230", "#2f8ad8", "#f4f0e6", "#3fa34d", "#e85d3a", "#8a5ad8", "#f4f0e6"][i]} side={THREE.DoubleSide} roughness={0.8} /></mesh>
    ))}
    <Glow p={[0, 1.6, 0]} s={1.2} c="#ffb050" o={0.8} />
    {[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, z], i) => <Cyl key={i} p={[x * 1.3, 1.6, z * 1.3]} r={0.02} h={2.2} c="#3a2a1a" rot={[z * 0.4, 0, -x * 0.4]} />)}
    <B s={[1.2, 0.8, 1.2]} p={[0, 0.4, 0]} c="#8a6a3a" />
  </group>
);
const Tunel: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.04, 0]}><circleGeometry args={[0.9, 20]} /><meshBasicMaterial color="#050403" /></mesh>
    <mesh position={[1.4, 0.45, 0.8]}><coneGeometry args={[1.2, 0.9, 10]} /><meshStandardMaterial color="#6a4a2a" roughness={1} /></mesh>
    <B s={[0.5, 0.5, 0.5]} p={[-1.1, 0.25, 0.6]} c="#5a5a60" metal={0.4} />
    <B s={[0.08, 1.6, 0.08]} p={[-1.2, 0.8, -0.6]} r={[0, 0, 0.4]} c="#7a5a3a" />
  </group>
);
const Bolinha: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <mesh position={p}><icosahedronGeometry args={[0.18, 0]} /><meshStandardMaterial color="#f4f0e6" emissive="#fff4d0" emissiveIntensity={0.4} roughness={0.9} flatShading /></mesh>
);
const Banquinho: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}><B s={[0.9, 0.12, 3.0]} p={[0, 0.8, 0]} c="#7a5a3a" /><B s={[0.12, 0.7, 3.0]} p={[-0.4, 1.2, 0]} c="#6a4a2a" />{[-1.2, 1.2].map((z) => <B key={z} s={[0.7, 0.8, 0.12]} p={[0, 0.4, z]} c="#2a2a30" metal={0.5} />)}</group>
);
const Placa: React.FC<{ p: [number, number, number]; txt: string[]; c: string; fg?: string; rotY?: number }> = ({ p, txt, c, fg = "#111", rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[0.07, 1.6, 0.07]} p={[0, 0.8, 0]} c="#7a5a3a" />
    <Paper p={[0, 1.85, 0.05]} tex={multiTex("pl" + txt.join(""), txt, c, fg, 512, 300)} s={[1.5, 0.9]} />
  </group>
);
const Buraco: React.FC<{ p: [number, number, number]; s: number; fix?: number }> = ({ p, s, fix = 0 }) => (
  <group position={p}>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.02, 0]}><circleGeometry args={[s, 9]} /><meshStandardMaterial color="#1a1814" roughness={1} /></mesh>
    {Array.from({ length: 6 }, (_, i) => <B key={i} s={[0.35 * s, 0.1, 0.25 * s]} p={[Math.cos(i) * s * 1.05, 0.05, Math.sin(i) * s * 1.05]} r={[0, i, 0.15]} c="#3a3a40" />)}
    {fix > 0 && <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.035, 0]} scale={fix}><circleGeometry args={[s * 1.02, 9]} /><meshStandardMaterial color="#1e1e24" roughness={0.6} /></mesh>}
  </group>
);
const Cone: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}><mesh position={[0, 0.4, 0]}><coneGeometry args={[0.25, 0.8, 12]} /><meshStandardMaterial color="#f08a24" /></mesh><B s={[0.55, 0.05, 0.55]} p={[0, 0.02, 0]} c="#222" /></group>
);
const AltoFalante: React.FC<{ p: [number, number, number]; t: number }> = ({ p, t }) => (
  <group position={p}>
    <Cyl p={[0, 2.8, 0]} r={0.09} h={5.6} c="#5a5a60" metal={0.5} />
    {[-0.6, 0.6].map((z) => <group key={z} position={[-0.3, 5.4, z]} rotation={[0, 0, PI / 2 + 0.2]}><mesh><coneGeometry args={[0.45, 0.9, 16, 1, true]} /><meshStandardMaterial color="#b8b8b0" metalness={0.5} roughness={0.5} side={THREE.DoubleSide} /></mesh></group>)}
    {[0, 1, 2].map((k) => { const f = ((t * 1.6 + k / 3) % 1); return <mesh key={k} position={[-0.9 - f * 2.5, 5.45, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.4 + f * 1.4, 0.04, 4, 24, PI]} /><meshBasicMaterial color="#ffd400" transparent opacity={1 - f} toneMapped={false} /></mesh>; })}
  </group>
);
const QUARTO = [120, 0, 0] as [number, number, number];
const Quarto: React.FC<{ t: number }> = ({ t }) => (
  <group position={QUARTO}>
    <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#5a4a3a" /></mesh>
    <B s={[14, 7, 0.3]} p={[0, 3.5, -2.5]} c="#8a8274" />
    <B s={[2.4, 2.0, 0.1]} p={[2.6, 3.6, -2.3]} c="#0a1020" />
    <B s={[0.1, 2.0, 0.12]} p={[2.6, 3.6, -2.25]} c="#5a4a3a" /><B s={[2.4, 0.1, 0.12]} p={[2.6, 3.6, -2.25]} c="#5a4a3a" />
    <Glow p={[2.6 + Math.sin(t * 1.4) * 0.8, 3.9, -2.2]} s={1.4} c="#fff4c8" o={0.7 * Math.max(0, Math.sin(t * 1.4 + 1))} />
    <B s={[2.4, 0.12, 1.2]} p={[0, 1.3, -0.6]} c="#6a4a2a" />
    {[-1, 1].map((x) => <B key={x} s={[0.1, 1.3, 1.0]} p={[x * 1.1, 0.65, -0.6]} c="#4a3020" />)}
    <Paper p={[0.1, 1.37, -0.4]} r={[-PI / 2, 0, 0.1]} tex={cartaTex(4)} s={[0.7, 0.9]} />
    <Cyl p={[0.85, 1.55, -0.8]} r={0.07} h={0.4} c="#f4f0e6" />
    <mesh position={[0.85, 1.83 + Math.sin(t * 13) * 0.01, -0.8]}><sphereGeometry args={[0.06, 8, 8]} /><meshBasicMaterial color="#ffd070" toneMapped={false} /></mesh>
    <Glow p={[0.85, 1.85, -0.8]} s={1.6} c="#ffc060" o={0.8} />
    <pointLight position={[0.85, 2.0, -0.5]} intensity={9 + Math.sin(t * 17) * 0.8} distance={7} color="#ffb860" castShadow />
  </group>
);
// a carta da Bia (letra de mão, sem assinatura)
const cartaTex = (n: number) => multiTex("carta" + n, ["Téo,", "aqui a gente ganhou igualdade.", "Todo mundo igual na fila.", "Menos quem manda.", "E ninguém pode dizer isso.", "Não conta pra ninguém", "que fui eu que escrevi."].slice(0, 1 + n * 1.5 | 0).concat(Array(Math.max(0, 7 - (1 + n * 1.5 | 0))).fill(" ")), "#f4efe2", "#2a3a8a", 512, 640, "#d8d0bc");
const cartaFim = () => multiTex("cartafim", ["Não conta pra ninguém", "que fui eu que escrevi."], "#f4efe2", "#2a3a8a", 512, 260, "#d8d0bc");

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const ant = t >= L[1] && t < L[2];
  const noite = t >= L[15] && t < L[22];
  const fim = t >= L[21];
  const cp: CityP = { t, paint: 1, perm: 0, night: noite ? 0.9 : fim ? 0.55 : 0.2, cold: 0.6 };
  const city = (o: Partial<CityP> = {}) => <City {...cp} {...o} />;
  const sky = noite ? NIGHT : fim ? DUSK : ant ? DUSK : DAY;
  const sun = (at: [number, number, number], span = 30) =>
    noite ? <Sun at={at} c="#9aaae8" i={1.3} hemi={["#6a7ab8", "#1a1820", 1.25]} span={span} /> : fim ? <Sun at={at} c="#b8c4ff" i={1.6} hemi={["#8a9ad0", "#3a3440", 1.2]} span={span} /> : <Sun at={at} span={span} />;
  const sweep = (k: number) => 0.9 * Math.sin(t * 0.9 + k);
  const torres = (pitch = 0.5, inward = false) => TORRES.map((p, i) => <Torre key={i} p={p} yaw={inward ? PI / 2 + sweep(i) * 0.5 : PI + sweep(i)} pitch={pitch} t={t + i} />);
  const muro = <><Muro h={WALL} /><Arame /><LojaConselho /></>;
  const ext = (at: [number, number, number], span = 30, o: Partial<CityP> = {}, inward = false) => <>{city(o)}{muro}{torres(0.5, inward)}{sun(at, span)}</>;
  const F: [number, number] = noite ? [30, 160] : [60, 260];
  const TP = V3(-2.2, 0, 4);

  // ---------- 0: gancho — começa DE PERTO e já em movimento: holofote girando varrendo o arame; recua e desliza ao longo do muro
  const T0 = TORRES[0];
  add(0, (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 1.3, [T0[0] - 3.2, 10.2, T0[2] + 3.6], [T0[0] - 6, 10.8, T0[2] + 8.5], [T0[0] - 1.0, 9.4, T0[2]], [T0[0] - 0.5, 8.4, T0[2] - 2], 44), node: <>{city({ night: 0.55 })}{muro}{TORRES.map((p, i) => <Torre key={i} p={p} yaw={PI - 0.3 + lt * 1.2} pitch={0.55} t={t + i} />)}<Sun at={T0} c="#b8c4ff" i={1.6} hemi={["#8a9ad0", "#3a3440", 1.2]} span={25} /></> }));
  add(1.3, (lt) => ({ sky: DUSK, fog: [60, 260], cam: glide(lt, 1.4, [-1.0, 13, 34], [0.0, 12, 26], [0, 4, -10], [0, 4, -16], 50), node: <>{city({ night: 0.55 })}{muro}{torres(0.55)}<Sun at={[0, 0, 0]} c="#b8c4ff" i={1.6} hemi={["#8a9ad0", "#3a3440", 1.2]} span={40} /><Label p={[-7, 0.1, 18]} rot={[-PI / 2, 0, PI / 2]} txt="NINGUÉM VIGIA" bg="#3fa34d" fg="#fff" s={[5, 1]} size={120} /><Label p={[7, 0.1, 18]} rot={[-PI / 2, 0, -PI / 2]} txt="GUARDA 24 H" bg="#d8201a" fg="#fff" s={[5, 1]} size={120} /></> }));
  // ---------- 1: ANTERIORMENTE (~3 s): fila do pão, loja SÓ CONSELHO, blocos subindo
  const PDZ = IG_SPOTS.padaria;
  const fila = (n: number, lt: number) => Array.from({ length: n }, (_, k) => <C key={k} look={[IG1, IG2, IG3][k % 3]} pos={[11.8 - (k % 2) * 0.3, 0, PDZ + 3.4 + k * 1.35]} rotY={PI} expr={k % 4 === 1 ? "worried" : "neutral"} idle={t + k} bob={k === 0 ? Math.abs(Math.sin(lt * 4)) * 0.02 : 0} />);
  add(L[1], (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [6.0, 5.4, PDZ + 18], [6.5, 5.2, PDZ + 16], [12, 1.8, PDZ + 5], [12.5, 1.8, PDZ + 3], 46), node: <>{ext([12, 0, PDZ + 6], 20)}{fila(10, lt)}</> }));
  add(W(1, 5), (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [7.0, 2.6, LOJA_Z - 5], [7.5, 2.8, LOJA_Z - 4], [12.6, 2.0, LOJA_Z], [12.6, 2.1, LOJA_Z], 44), node: <>{ext([12, 0, LOJA_Z], 12)}<C look={CHEFE} pos={[11.6, 0, LOJA_Z - 1.2]} rotY={-PI / 2} expr="smug" idle={t} /></> }));
  add(W(1, 8), (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [-6, 3.2, 11], [-5.5, 3.6, 10], [0, 2.4, 2], [0, 3.0, 2], 46), node: <>{city()}<Muro h={2.0 + lt * 2} /><BlocoDescendo p={[0, 2.25 + lt * 2, 2]} k={smooth(lt, 0, 0.7)} />{sun([0, 0, 0], 15)}</> }));
  // ---------- 2: ninguém pulava pra entrar (do alto: escadas, balão, túnel — todos do Igual pro Livre)
  const ESCZ = [-14, -2, 9, 30];
  const fuga = <>{ESCZ.map((z) => <Escada key={z} z={z} />)}<Balao p={[3.6 + (t - L[2]) * -0.3, 4.5 + (t - L[2]) * 0.9, 14]} t={t} /><Tunel p={[4.2, 0, -20]} />{[-20, -18.4].map((z, i) => <C key={i} look={[IG1, IG3][i]} pos={[-1.0 - (i * 0.8), 0, z + 0.3]} rotY={-PI / 2} expr="determined" walk={t * 7 + i} />)}</>;
  add(L[2], (lt) => ({ sky, fog: [90, 380], cam: glide(lt, 1.8, [16, 24, 30], [12, 22, 22], [0, 0, 6], [0, 0, 2], 48), node: <>{ext([0, 0, 4], 40)}{fuga}</> }));
  // ---------- 3: todo mundo tentava sair (gente subindo a escada; o balão passando por cima do arame)
  add(L[3], (lt) => { const k = smooth(lt, 0, 1.3) * 0.75; return { sky, fog: F, cam: glide(lt, 1.3, [8.5, 3.0, 2.0], [7.8, 3.6, 1.0], [1.5, 3.4, -2], [1.2, 4.2, -2], 46), node: <>{ext([1, 0, -2], 15)}{fuga}<C look={IG2} pos={escP(-2, k)} rotY={-PI / 2} expr="determined" walk={t * 6} armR={-2.8} armL={-2.6} /><C look={IG1} pos={[4.6, 0, -5.2]} rotY={-PI / 2 - 0.3} expr="worried" idle={t} armR={-2.0} /></> }; });
  // ---------- 4: um muro que serve pra não deixar o próprio povo sair (holofotes virados PRA DENTRO)
  add(L[4], (lt) => ({ sky, fog: F, cam: glide(lt, 1.3, [-9, 11.5, T0[2] - 15], [-8, 11.0, T0[2] - 13], [T0[0], 8.6, T0[2]], [T0[0] + 2, 8.0, T0[2]], 46), node: <>{ext(T0, 20, {}, true)}</> }));
  add(W(4, 6), (lt) => ({ sky, fog: F, glow: "rgba(255,240,180,0.12)", cam: glide(lt, 1.4, [16, 3.0, T0[2] + 10], [15, 3.2, T0[2] + 9], [T0[0] - 1, 8.0, T0[2]], [T0[0] - 1, 8.6, T0[2]], 50), node: <>{ext(T0, 20, {}, true)}{[0, 1, 2].map((k) => <C key={k} look={[IG1, IG2, IG3][k]} pos={[9 + k * 0.9, 0, T0[2] - 1 + k * 1.2]} rotY={-PI / 2 + 0.3} expr="worried" idle={t + k} armR={k === 1 ? -2.6 : 0} />)}</> }));
  // ---------- 5: do meu lado, também não era o paraíso (a câmera vira pro Lado Livre; o Téo olhando)
  add(L[5], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-0.9, 3.4, 13], [-1.3, 3.4, 11], [-2.2, 2.6, 4], [-10, 3.0, -4], 46), node: <>{ext([-6, 0, 2], 20)}<C look={TEO_R6} pos={TP} rotY={-PI / 2 - 0.5} expr="worried" idle={t} /></> }));
  // ---------- 6: ainda tinha gente dormindo na rua (banco embaixo de outdoor de carro de luxo)
  const RZ = 30, RP = V3(-10.5, 0, RZ);
  const rua = <><Banquinho p={RP} /><group position={[RP[0] - 0.1, 1.05, RP[2]]} rotation={[0, 0, PI / 2]}><C look={SEMTETO} pos={[0, 0, 0]} rotY={PI / 2} expr="neutral" idle={t} /></group><B s={[0.9, 0.3, 2.2]} p={[RP[0] - 0.1, 1.1, RP[2] + 0.2]} c="#5a6a4a" /><group position={[-13.0, 0, RZ]}><B s={[0.3, 5, 0.3]} p={[0, 2.5, 0]} c="#3a3a40" /><Paper p={[0.35, 6.6, 0]} r={[0, PI / 2, 0]} tex={multiTex("luxo", ["SUPER CARRO", "SÓ R$ 900 MIL"], "#111", "#ffd400", 768, 300, "#ffd400")} s={[7.0, 2.7]} /><Glow p={[0.6, 6.6, 0]} s={6} c="#ffe8a0" o={0.25} /></group><Carro p={[-8.0, 0, RZ - 6]} c="#c8a020" shine /></>;
  add(L[6], (lt) => ({ sky, fog: F, cam: glide(lt, 1.5, [-5.8, 2.4, RZ + 5.2], [-6.2, 3.4, RZ + 4.6], [-10.5, 1.3, RZ], [-11.8, 4.4, RZ], 48), node: <>{ext(RP, 15)}{rua}</> }));
  // ---------- 7: ainda tinha crise (LIQUIDAÇÃO — FECHANDO)
  const LZ = 16;
  add(L[7], (lt) => ({ sky, fog: F, cam: glide(lt, 1.1, [-6.5, 2.6, LZ + 4.5], [-7.2, 2.8, LZ + 3.6], [-13.8, 2.6, LZ], [-13.8, 2.8, LZ], 42), node: <>{ext([-12, 0, LZ], 12)}<group rotation={[0, 0, 0]}><Label p={[-13.6, 2.4, LZ]} rot={[0, PI / 2, 0.08]} txt="LIQUIDAÇÃO" bg="#d8201a" fg="#fff" s={[3.6, 0.9]} size={150} /><Label p={[-13.6, 1.5, LZ]} rot={[0, PI / 2, -0.05]} txt="FECHANDO" bg="#111" fg="#ffd400" s={[2.8, 0.6]} size={130} /></group><C look={VIZ4} pos={[-12.0, 0, LZ - 2.2]} rotY={PI / 2 + 0.6} expr="worried" idle={t} /></> }));
  // ---------- 8: mas a gente podia reclamar (MAIS AJUDA! x MENOS IMPOSTO!)
  const PZ = -6;
  const protesto = (lt: number) => <>{[["MAIS AJUDA!", "#3fa34d", VIZ1], ["MENOS IMPOSTO!", "#2f8ad8", VIZ2], ["MAIS AJUDA!", "#3fa34d", VIZ3], ["MENOS IMPOSTO!", "#2f8ad8", VIZ4]].map(([tx, c, lk], i) => { const p = V3(-8.5 + (i % 2) * 2.6, 0, PZ + (i < 2 ? 0 : 2.4)); return <group key={i}><C look={lk as R6Look} pos={p} rotY={i % 2 ? -PI / 2 + 0.4 : PI / 2 - 0.4} expr="angry" mouth={Math.abs(Math.sin(t * 9 + i)) * 0.6} idle={t + i} armR={-2.6 + Math.sin(t * 6 + i) * 0.2} /><Placa p={hand(p, i % 2 ? -PI / 2 + 0.4 : PI / 2 - 0.4, 1, 1).map((v, j) => (j === 1 ? 2.6 : v)) as [number, number, number]} txt={[tx as string]} c={c as string} fg="#fff" rotY={i % 2 ? -0.6 : 0.6} /></group>; })}</>;
  add(L[8], (lt) => ({ sky, fog: F, cam: glide(lt, 1.3, [-1.0, 4.6, PZ + 10], [-1.6, 4.2, PZ + 8.5], [-7.2, 3.0, PZ + 1.2], [-7.2, 3.2, PZ + 1.2], 46), node: <>{ext([-7, 0, PZ], 15)}{protesto(lt)}</> }));
  // ---------- 9: votaram uma ajuda pra quem perdia o emprego (urna + placa AJUDA DESEMPREGO)
  const UZ = -22, UP = V3(-6.5, 0, UZ);
  const votacao = <><Urna p={UP} /><Label p={[-6.5, 4.2, UZ - 1.6]} txt="VOTAÇÃO: AJUDA DESEMPREGO" bg="#2a6ab8" fg="#fff" s={[5.4, 0.7]} size={100} glow /></>;
  add(L[9], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [-6.5, 3.8, UZ + 10.5], [-6.5, 3.6, UZ + 9.2], [-6.5, 2.4, UZ], [-6.5, 2.6, UZ], 44), node: <>{ext(UP, 12)}{votacao}<C look={VIZ3} pos={[-5.0, 0, UZ + 0.2]} rotY={-PI / 2} expr="happy" idle={t} armR={-1.9 + smooth(lt, 0.3, 0.6) * 0.4} />{[0, 1, 2].map((k) => <C key={k} look={[VIZ1, VIZ4, VIZ2][k]} pos={[-8.8 - k * 0.2, 0, UZ + 1.6 + k * 1.2]} rotY={PI} expr="neutral" idle={t + k} />)}</> }));
  // ---------- 10: outros acharam que era demais (close de quem reclama)
  const DP = V3(-5.0, 0, UZ + 3);
  add(L[10], (lt) => ({ sky, fog: F, cam: cu(lt, 1.4, DP, -0.4, 1.7, 3.1, 40), node: <>{ext(DP, 12)}{votacao}<C look={VIZ2} pos={DP} rotY={-0.3} expr="angry" mouth={Math.abs(Math.sin(t * 10)) * 0.6} idle={t} armR={-2.6} /><Placa p={hand(DP, -0.3, 1, 1).map((v, j) => (j === 1 ? 2.6 : v)) as [number, number, number]} txt={["É DEMAIS!"]} c="#2f8ad8" fg="#fff" rotY={-0.3} /></> }));
  // ---------- 11: brigaram / e votaram de novo (discussão → aperto de mão)
  const A1 = V3(-7.6, 0, UZ + 2), A2 = V3(-5.4, 0, UZ + 2);
  const paz = t >= W(11, 1);
  add(L[11], (lt) => ({ sky, fog: F, cam: { ...glide(lt, 1.0, [-6.5, 3.6, UZ + 13], [-6.5, 3.7, UZ + 12], [-6.5, 2.4, UZ + 2], [-6.5, 2.4, UZ + 2], 42), roll: paz ? 0 : shake(t, L[11] + 0.1, 0.04) }, node: <>{ext(A1, 12)}{votacao}<C look={VIZ1} pos={A1} rotY={PI / 2} expr={paz ? "smile" : "angry"} mouth={paz ? 0 : Math.abs(Math.sin(t * 11)) * 0.7} idle={t} armR={paz ? -1.4 : -2.4 + Math.sin(t * 8) * 0.4} /><C look={VIZ2} pos={A2} rotY={-PI / 2} expr={paz ? "smile" : "angry"} mouth={paz ? 0 : Math.abs(Math.cos(t * 11)) * 0.7} idle={t + 1} armR={paz ? -1.4 : -2.2 + Math.cos(t * 8) * 0.4} />{paz && <Paper p={[-6.5, 1.9, UZ + 2.3]} tex={multiTex("votodn", ["VOTO"], "#f4f4f4", "#2a6ab8", 256, 160)} s={[0.4, 0.26]} />}</> }));
  // ---------- 12: lá era bagunçado. mas dava pra consertar (operários tapando o buraco)
  const HZ = 6, HP = V3(-6, 0, HZ);
  add(L[12], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-1.5, 6.5, HZ + 10], [-2.2, 5.8, HZ + 8.6], [-6, 1.0, HZ], [-6, 1.2, HZ], 46), node: <>{ext(HP, 12)}<Buraco p={HP} s={1.1} fix={smooth(t, W(12, 4), W(12, 6) + 0.4)} />{[[-1.8, -1.4], [1.8, 1.4], [-1.6, 1.6]].map(([x, z], i) => <Cone key={i} p={[HP[0] + x, 0, HP[2] + z]} />)}<C look={OPER} pos={[HP[0] - 1.6, 0, HP[2] - 0.3]} rotY={PI / 2} expr="happy" idle={t} armR={-1.4 + Math.abs(Math.sin(t * 8)) * 0.6} /><C look={OPER2} pos={[HP[0] + 1.5, 0, HP[2] + 0.4]} rotY={-PI / 2} expr="determined" idle={t + 1} armR={-1.2} armL={-1.2} /><B s={[0.9, 0.5, 0.6]} p={[HP[0] + 2.6, 0.25, HP[2] - 1]} c="#5a5a60" metal={0.4} /></> }));
  // ---------- 13: do lado da Bia, ninguém podia dizer que estava ruim (alto-falante TUDO ÓTIMO, prédios descascando)
  const AZ = 10, AP = V3(10.5, 0, AZ);
  const falante = <><AltoFalante p={AP} t={t} /><Label p={[10.4, 3.4, AZ]} rotY={-PI / 2} txt="TUDO ÓTIMO" bg="#2a3a6a" fg="#fff" s={[2.6, 0.55]} size={110} />{[[13.85, 5, AZ - 3], [13.85, 8.5, AZ + 2], [13.85, 3, AZ + 5]].map(([x, y, z], i) => <B key={i} s={[0.05, 1.2 + i * 0.3, 1.6 + i * 0.4]} p={[x, y, z]} c="#6a6458" />)}</>;
  add(L[13], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [3.0, 3.0, AZ + 9], [3.6, 3.6, AZ + 7.2], [11, 4.2, AZ], [11, 5.0, AZ], 46), node: <>{ext(AP, 15)}{falante}{[0, 1].map((k) => <C key={k} look={[IG2, IG3][k]} pos={[11.6, 0, AZ - 3 - k * 1.2]} rotY={-PI / 2} expr="worried" idle={t + k} />)}</> }));
  // ---------- 14: então nada era consertado (o mesmo buraco do Ano 0, agora maior)
  const H2 = V3(6.5, 0, -24);
  add(L[14], (lt) => ({ sky, fog: F, glow: "rgba(160,140,100,0.16)", cam: glide(lt, 1.4, [3.0, 3.6, H2[2] + 6.5], [3.4, 4.6, H2[2] + 5.6], [6.5, 0.2, H2[2]], [6.5, 0.2, H2[2]], 44), node: <>{ext(H2, 12)}<Buraco p={H2} s={2.1} /><Carro p={[11.0, 0, H2[2] - 4]} c="#8a8270" old /><Label p={[8.6, 0.9, H2[2] + 1.2]} rot={[0, -0.5, 0.1]} txt="BURACO DO ANO 0" bg="#f4f0e6" fg="#5a4a2a" s={[2.4, 0.45]} size={90} /><B s={[0.06, 0.9, 0.06]} p={[8.6, 0.45, H2[2] + 1.1]} c="#7a5a3a" /></> }));
  // ---------- 15: uma noite, um papel dobrado passou por cima do muro (a câmera acompanha; cai aos pés do Téo)
  const k15 = (tt: number) => smooth(tt, L[15] + 0.2, L[16] + 0.1);
  const bolP = (k: number): [number, number, number] => [4.5 - 7.2 * k, 1.8 + 6.4 * Math.sin(PI * Math.min(1, k * 1.0)) * (1 - k * 0.35) + (k > 0.95 ? 0 : 0), 4 + 0.2 * k];
  add(L[15], (lt) => { const bp = bolP(k15(t)); return { sky, fog: F, cam: { pos: [bp[0] - 1.0, Math.max(2.4, bp[1] + 0.6), bp[2] + 7.5], look: [bp[0], bp[1], bp[2]], fov: 44 }, node: <>{ext(bp, 15)}<Bolinha p={bp} /><Glow p={bp} s={0.8} c="#fff4d0" o={0.5} /><C look={TEO_R6} pos={TP} rotY={0.9} expr="shocked" idle={t} /></> }; });
  // ---------- 16: era da Bia (close do Téo abrindo o papel)
  add(L[16], (lt) => ({ sky, fog: F, cam: cu(lt, 1.0, TP, -0.5, 1.4, 2.9, 38), node: <>{ext(TP, 10)}<C look={TEO_R6} pos={TP} rotY={-0.5} expr="shocked" idle={t} armR={-1.3} armL={-1.3} /><Paper p={[TP[0] - 0.55, 2.0, TP[2] + 0.95]} r={[-0.5, -0.5, 0]} tex={cartaTex(4)} s={[0.55, 0.7]} /><pointLight position={[TP[0] - 1, 3.8, TP[2] + 3]} intensity={45} distance={9} color="#ffe0b0" /></> }));
  // ---------- 17: Bia (voz da carta) escrevendo à luz de vela
  const BQ = V3(QUARTO[0] - 0.2, 0, QUARTO[2] + 0.5);
  add(L[17], (lt) => ({ sky: "#0a0e1a", fog: [20, 60], cam: glide(lt, 1.6, [QUARTO[0] + 3.8, 4.6, QUARTO[2] + 3.2], [QUARTO[0] + 3.3, 4.3, QUARTO[2] + 2.7], [QUARTO[0] + 0.1, 1.9, QUARTO[2] - 0.4], [QUARTO[0] + 0.1, 1.9, QUARTO[2] - 0.4], 46), node: <><Quarto t={t} /><hemisphereLight args={["#5a6aa0", "#201810", 1.1]} /><pointLight position={[QUARTO[0] + 2, 3.5, QUARTO[2] + 1]} intensity={10} distance={7} color="#ffc890" /><C look={BIA} pos={BQ} rotY={PI - 0.3} expr="talk" mouth={say(17)} idle={t} armR={-1.2 + Math.sin(t * 9) * 0.08} armL={-1.1} /></> }));
  // ---------- 18: todo mundo igual na fila / menos quem manda (o carro preto do Chefe passa)
  add(L[18], (lt) => ({ sky: DAY, fog: [60, 260], cam: glide(lt, 1.1, [5.5, 5.2, PDZ + 17], [6.0, 5.0, PDZ + 15], [12, 1.8, PDZ + 5], [12.4, 1.8, PDZ + 3], 46), node: <>{city({ night: 0.1 })}{muro}<Sun at={[12, 0, PDZ]} span={20} />{fila(10, lt)}</> }));
  add(W(18, 5), (lt) => ({ sky: DAY, fog: [60, 260], cam: glide(lt, 1.2, [5.0, 3.4, PDZ + 13], [5.2, 3.4, PDZ + 12], [10.5, 1.4, PDZ - 2], [10.5, 1.4, PDZ], 44), node: <>{city({ night: 0.1 })}{muro}<Sun at={[10, 0, PDZ]} span={15} />{fila(8, lt)}<Carro p={[9.0, 0, PDZ - 9 + lt * 8]} rotY={0} c="#0a0a10" shine /></> }));
  // ---------- 19: e ninguém pode dizer isso em voz alta (Bia na janela, o holofote passando)
  add(L[19], (lt) => ({ sky: "#0a0e1a", fog: [20, 60], cam: glide(lt, 1.6, [QUARTO[0] - 0.4, 3.8, QUARTO[2] + 3.2], [QUARTO[0] - 0.1, 3.8, QUARTO[2] + 2.7], [QUARTO[0] + 2.4, 3.5, QUARTO[2] - 1.6], [QUARTO[0] + 2.4, 3.6, QUARTO[2] - 1.6], 46), node: <><Quarto t={t} /><hemisphereLight args={["#5a6aa0", "#201810", 1.1]} /><C look={BIA} pos={V3(QUARTO[0] + 2.1, 0, QUARTO[2] - 1.0)} rotY={PI} expr="worried" mouth={say(19)} idle={t} /><pointLight position={[QUARTO[0] + 2.6 + Math.sin(t * 1.4) * 0.9, 3.8, QUARTO[2] - 1.9]} intensity={22 + 18 * Math.max(0, Math.sin(t * 1.4 + 1))} distance={6} color="#fff4c8" /></> }));
  // ---------- 20: não conta pra ninguém que fui eu (close da última linha, sem assinatura)
  add(L[20], (lt) => ({ sky: NIGHT, fog: F, cam: glide(lt, 2.0, [TP[0] + 0.55, 2.1, TP[2] + 3.6], [TP[0] + 0.55, 2.05, TP[2] + 3.2], [TP[0] + 0.55, 2.0, TP[2] + 0.95], [TP[0] + 0.55, 2.0, TP[2] + 0.95], 40), node: <>{ext(TP, 10)}<Paper p={[TP[0] + 0.55, 2.0, TP[2] + 0.95]} tex={cartaFim()} s={[0.9, 0.46]} /><pointLight position={[TP[0] + 0.8, 3.0, TP[2] + 2.2]} intensity={10} distance={5} color="#ffe0b0" /></> }));
  // ---------- 21: VIRADA — "Eu olhei o muro": flash + câmera sobe do papel até o muro inteiro; Téo de costas
  add(L[21], (lt) => ({ sky, fog: F, flash: Math.max(0, 0.9 - lt * 7), cam: { ...glide(lt, 1.0, [TP[0] - 2.0, 3.0, TP[2] + 4.5], [TP[0] - 6.0, 5.0, TP[2] + 9], [TP[0] + 0.6, 2.0, TP[2]], [1.0, WALL * 0.75, TP[2] - 1], 48), roll: shake(t, L[21], 0.05) }, node: <>{ext([0, 0, TP[2]], 15, {}, true)}<C look={TEO_R6} pos={TP} rotY={PI / 2 + 0.1} expr="determined" idle={t} armR={-1.0} /><Paper p={hand(TP, PI / 2, 1, 1)} r={[0, PI / 2, 0]} tex={cartaTex(4)} s={[0.4, 0.5]} /><pointLight position={[0.9, 7.5, TP[2]]} intensity={70} distance={22} color="#fff4d8" /><pointLight position={[TP[0] - 3, 4, TP[2] + 4]} intensity={20} distance={10} color="#ffd8a8" /></> }));
  // ---------- 22: os dois lados prometeram um paraíso (do alto: metade colorida, metade cinza; a linha amarela embaixo do muro)
  add(L[22], (lt) => ({ sky, fog: [90, 380], cam: glide(lt, 1.7, [0.5, 30, 46], [0.2, 26, 38], [0, 0, 0], [0, 0, -4], 46), node: <>{ext([0, 0, 0], 50, {}, true)}<B s={[1.0, 0.04, 140]} p={[0, 0.06, 0]} c="#ffd21f" e="#ffb800" ei={0.5} /></> }));
  // ---------- 23: nenhum dos dois entregou (as duas promessas carimbadas)
  const stamp = (lt: number, at: number) => (lt < at ? 0 : 1 + 1.6 * (1 - smooth(lt, at, at + 0.14)));
  const OUTN = [Math.sin(PI / 2 - 0.35), 0, Math.cos(PI / 2 - 0.35)];
  add(L[23], (lt) => ({ sky, fog: F, flash: Math.abs(lt - 0.3) < 0.05 ? 0.35 : 0, cam: glide(lt, 0.8, [OUT[0] + OUTN[0] * 15, 6.6, OUT[2] + OUTN[2] * 15], [OUT[0] + OUTN[0] * 13.5, 6.9, OUT[2] + OUTN[2] * 13.5], [OUT[0], 6.9, OUT[2]], [OUT[0], 7.0, OUT[2]], 50), node: <>{ext([-10, 0, -15], 20)}{stamp(lt, 0.25) > 0 && <group position={[OUT[0] + OUTN[0] * 0.35, 6.6, OUT[2] + OUTN[2] * 0.35]} rotation={[0, PI / 2 - 0.35, -0.16]} scale={stamp(lt, 0.25)}><Label p={[0, 0, 0]} txt="NÃO ENTREGOU" bg="#d8201a" fg="#fff" s={[6.2, 1.3]} size={140} /></group>}</> }));
  add(W(23, 3), (lt) => ({ sky, fog: F, flash: Math.abs(lt - 0.25) < 0.05 ? 0.35 : 0, cam: glide(lt, 0.8, [5.4, 3.6, 0.5], [5.6, 3.9, -0.5], [13.9, 7.4, -6], [13.9, 7.4, -6], 46), node: <>{ext([12, 0, -6], 20)}{stamp(lt, 0.2) > 0 && <group position={[13.7, 6.2, -6]} rotation={[0, -PI / 2, -0.18]} scale={stamp(lt, 0.2)}><Label p={[0, 0, 0]} txt="NÃO ENTREGOU" bg="#d8201a" fg="#fff" s={[6.5, 1.4]} size={150} /></group>}</> }));
  // ---------- 24: mas de um lado, dava pra reclamar, votar e tentar de novo
  add(L[24], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-1.0, 4.4, PZ + 10], [-1.4, 4.0, PZ + 8.4], [-7.2, 2.8, PZ + 1.2], [-7.2, 3.0, PZ + 1.2], 46), node: <>{ext([-7, 0, PZ], 15)}{protesto(lt)}</> }));
  add(W(24, 7), (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [-3.0, 3.6, UZ + 9.5], [-3.6, 3.4, UZ + 8.2], [-6.5, 2.6, UZ], [-6.5, 2.8, UZ], 42), node: <>{ext(UP, 12)}{votacao}<C look={VIZ1} pos={A1} rotY={PI / 2} expr="smile" idle={t} armR={-1.4} /><C look={VIZ2} pos={A2} rotY={-PI / 2} expr="smile" idle={t + 1} armR={-1.4} /></> }));
  // ---------- 25: do outro, quem reclamava sumia (a cadeira vazia)
  const studio = (at: [number, number, number], c = "#d8e0ff", i = 1.8) => <Sun at={at} c={c} i={i} span={14} />;
  add(L[25], (lt) => ({ sky: "#5a5a60", fog: [20, 80], cam: glide(lt, 1.4, [FAB[0], 4.0, FAB[2] + 11], [FAB[0], 3.4, FAB[2] + 8.6], [FAB[0], 2.2, FAB[2] - 2.6], [FAB[0], 1.6, FAB[2] - 1.0], 46), node: <><Fabrica />{studio(FAB)}{[0, 1, 2, 4, 5, 6].map((i, k) => <C key={i} look={[IG1, IG2, IG3, IG1, IG2, IG3][k]} pos={[FAB[0] - 7.2 + i * 2.4, 0, FAB[2] - 2.6]} rotY={0} expr="neutral" idle={t + k} armR={-1.2} armL={-1.2} />)}<spotLight position={[FAB[0], 6, FAB[2] + 1]} angle={0.35} penumbra={0.6} intensity={60} distance={12} color="#fff0d0" /></> }));
  // ---------- 26: e pra sair, só pulando um muro (a escada encostada; o holofote passa)
  add(L[26], (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 1.6, [8.5, 2.0, 0.5], [7.8, 2.4, -0.5], [1.0, 4.0, -2], [0.8, 5.2, -2], 46), node: <>{ext([1, 0, -2], 15, {}, false)}<Escada z={-2} /></> }));
  // ---------- 27: e você? morava em qual lado? (close do Téo olhando pra câmera) → corte seco pro muro, 1 s de silêncio
  add(L[27], (lt) => ({ sky, fog: F, cam: cu(lt, 1.6, TP, 0.15, 1.2, 3.25, 34), node: <>{ext(TP, 10)}<C look={TEO_R6} pos={TP} rotY={0.15} expr="determined" mouth={say(27)} idle={t} /><pointLight position={[TP[0] + 0.5, 4.5, TP[2] + 3]} intensity={18} distance={9} color="#ffd8a8" /></> }));
  add(SPEECH_END, (lt) => ({ sky: DUSK, fog: [60, 260], cam: glide(lt, 1.2, [-6, 2.2, 16], [-5.6, 2.3, 15], [0, 5.5, 0], [0, 5.7, 0], 55), node: <>{city()}{muro}{torres(0.5, true)}{sun([0, 0, 0], 20)}</> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}

const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#1f2f6b", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 60, background: "#ffd21f", color: "#1f2f6b", padding: "10px 34px", borderRadius: 18, display: "inline-block" }}>PARTE 3/3</div>
      <div style={{ fontSize: 104, marginTop: 40, lineHeight: 1.05 }}>CIDADE DIVIDIDA</div>
      <div style={{ fontSize: 120, marginTop: 10, color: "#ffd21f" }}>FIM</div>
      <div style={{ fontSize: 70, marginTop: 50 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
const PartTag: React.FC = () => (
  <div style={{ position: "absolute", top: 54, right: 44, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffd21f", background: "rgba(10,10,20,0.78)", border: "4px solid #ffd21f", borderRadius: 14, padding: "6px 18px" }}>PARTE 3/3 · FINAL</div>
);
const Antes: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[1] || t >= L[2]) return null;
  const k = smooth(t, L[1], L[1] + 0.2);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(120,90,40,0.22)", mixBlendMode: "multiply" }} />
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#fff", background: "#d8201a", border: "6px solid #111", borderRadius: 16, padding: "10px 30px", opacity: k, display: "inline-block", transform: `scale(${0.7 + 0.3 * k})` }}>ANTERIORMENTE</span>
      </div>
    </AbsoluteFill>
  );
};

// ================= HUD (D3) =================
type HK = { t: number; a?: string; av?: string; b?: string; bv?: string; dir: 1 | -1 | 0; db?: 1 | -1; spin?: boolean };
const HUDK: HK[] = [
  { t: 0.05, a: "ANO", av: "30", dir: 1 },
  { t: L[1], a: "ANO", av: "20", dir: -1 },
  { t: L[2], a: "ANO", av: "30", b: "TENTATIVAS DE SAIR", bv: "4.812", dir: 1, db: 1 },
  { t: L[4], a: "ANO", av: "30", b: "HOLOFOTES PRA DENTRO", bv: "2", dir: 1, db: -1 },
  { t: L[6], a: "ANO", av: "30", b: "SEM CASA", bv: "1.300", dir: 1, db: -1 },
  { t: L[7], a: "ANO", av: "30", b: "LOJAS FECHANDO", bv: "+12", dir: 1, db: -1 },
  { t: L[8], a: "ANO", av: "30", b: "PROTESTOS", bv: "LIVRES", dir: 1, db: 1 },
  { t: L[9], a: "ANO", av: "30", b: "AJUDA DESEMPREGO", bv: "SIM 52%", dir: 1, db: 1 },
  { t: W(11, 1), a: "ANO", av: "30", b: "VOTAÇÃO", bv: "DE NOVO", dir: 1, db: 1 },
  { t: L[12], a: "ANO", av: "30", b: "CONSERTOS", bv: "318", dir: 1, db: 1 },
  { t: L[13], a: "ANO", av: "30", b: "RECLAMAÇÕES", bv: "PROIBIDAS", dir: 1, db: -1 },
  { t: L[14], a: "ANO", av: "30", b: "CONSERTOS", bv: "0", dir: 1, db: -1 },
  { t: L[15], dir: 0 },
  { t: L[21], a: "ANO", av: "30", b: "TENTATIVAS DE SAIR", bv: "SPIN", dir: 1, db: 1, spin: true },
  { t: L[22], dir: 0 },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK | null = null;
  for (const h of HUDK) if (t >= h.t) k = h;
  if (!k || !k.a) return null;
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const bv = k.spin ? (4812 + Math.floor(smooth(since, 0, 0.8) * 3420)).toLocaleString("pt-BR") : k.bv!;
  const box = (lab: string, val: string, x: number, dir: number, w: number) => {
    const col = dir > 0 ? "#3fd16b" : "#ff4a3a";
    return (
      <div style={{ position: "absolute", top: 150, left: x, width: w, padding: "14px 18px", background: "rgba(10,10,16,0.78)", border: `5px solid ${col}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${pop})`, transformOrigin: "center" }}>
        <div style={{ fontSize: lab.length > 14 ? 26 : 32, color: "#c8c8d4" }}>{lab}</div>
        <div style={{ fontSize: val.length > 6 ? 50 : val.length > 4 ? 60 : 74, lineHeight: 1 }}>{val} <span style={{ color: col }}>{dir > 0 ? "▲" : "▼"}</span></div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      {box(k.a, k.av!, k.b ? 60 : 390, k.dir, k.b ? 260 : 300)}
      {k.b && box(k.b, bv, 360, k.db ?? 1, 460)}
      {since < 0.5 && <div style={{ position: "absolute", top: 100, left: 420, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${0.8 + since})`, opacity: 1 - since * 2 }}>POF!</div>}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /cidade|muro|guarda|lado|igual|elite|fila|povo|paraíso|reclamar|votaram|ajuda|emprego|consertar|bia|papel|igualdade|manda|téo|olhei|lados|prometeram|votar|você|qual|anteriormente|noite|novo/i;
const DANGER = /só|ninguém|sair|crise|rua|dormindo|nada|ruim|sumia|pulando|nenhum|demais|brigaram|alta/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = Math.min((L[w.line + 1] ?? SPEECH_END) - 0.05, w.line === 27 ? SPEECH_END : 999);
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) && txt.length > 2 ? "#ff3b30" : HOT.test(txt) && txt.length > 2 ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

export const Divida3: React.FC = () => {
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
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />}
      {s3 && t < SPEECH_END && <Hud t={t} />}
      {s3 && <PartTag />}
      <Antes t={t} />
      {s3 && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (sem texto; o texto entra no PIL): o muro alto, a Bia em cima de uma escada do lado de lá, o Téo olhando do lado de cá
export const DividaCapa3: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c={DUSK} fog={[60, 260]} />
      <CamRig cam={{ pos: [-6.0, 3.0, 15], look: [0, 7.0, 1], fov: 46 }} />
      <City t={0} paint={1} night={0.5} cold={0.6} />
      <Muro h={WALL} /><Arame />
      <Torre p={TORRES[0]} yaw={PI / 2 + 0.3} pitch={0.4} t={0} />
      <Escada z={1} x0={2.4} />
      <C look={BIA} pos={[0.6, WALL - 2.0, 1]} rotY={-PI / 2 + 0.35} expr="worried" armR={-2.8} />
      <C look={TEO_R6} pos={[-2.6, 0, 3.6]} rotY={-0.45} expr="shocked" armR={-0.6} />
      <Sun at={[0, 0, 0]} c="#ffc890" i={2.0} hemi={["#ffd8b0", "#4a3a2a", 1.0]} span={15} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);
