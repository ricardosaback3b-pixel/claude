// Téo 3D "O Rei do Cristal Verde" (dono, 16/12/2026, pedido no chat) — MODELO 2. Post extra: sex 18/12.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6, R6Look } from "../CharR6";
import timing from "./rei_timing.json";
import amp from "./rei_amp.json";
import edit from "./rei_edit.json";
import { Cam, smooth, glide, cu, shake, B, C, Glow, Sky, CamRig } from "./trem_parts";
import { Sun } from "./divida_parts";
import { REI, AVO, RELOGIO, LAVA, ESPELHO, VELOZ, POVO, CRIANCA, ESTATUA, Kingdom, Moon, UpsideWorld, Crack, DarkCity, Candle, Hall, AvoRoom, Clouds, Mirror, Beam, Watch, Bucket, Bowl, Lanterns, Crystal, House, Island, Plaza } from "./rei_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const REI_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number] };
type SP = { kind: "scroll"; t: number };
type S2 = { kind: "end"; t: number };
type Shot = S3 | SP | S2;
const PI = Math.PI;
const DUSK = "#3a4a7e", NIGHT = "#0e1530", DARK = "#08080e", GOLD = "#e8a878", BLUE = "#5a7ab8";
const TEO: R6Look = { ...TEO_R6, cape: "#2f8f5a" }; // rei sem coroa

const CrownObj: React.FC<{ p: [number, number, number]; r?: [number, number, number]; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh><cylinderGeometry args={[0.42, 0.4, 0.16, 8, 1, true]} /><meshStandardMaterial color="#f2c230" metalness={0.5} roughness={0.3} side={2} /></mesh>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <mesh key={k} position={[Math.sin(k * PI / 4) * 0.41, 0.16, Math.cos(k * PI / 4) * 0.41]}><coneGeometry args={[0.07, 0.2, 4]} /><meshStandardMaterial color="#f2c230" metalness={0.5} roughness={0.3} /></mesh>)}
    <mesh position={[0, 0.02, 0.42]}><sphereGeometry args={[0.055, 12, 8]} /><meshStandardMaterial color="#2bff7a" emissive="#1aff6a" emissiveIntensity={1.4} /></mesh>
    <Glow p={[0, 0.1, 0]} s={1.4} c="#ffe08a" o={0.5} />
  </group>
);
// personagem caído/deitado (gira em volta dos pés)
const Fall: React.FC<{ k: number; p: [number, number, number]; rotY?: number; children: React.ReactNode }> = ({ k, p, rotY = 0, children }) => (
  <group position={p} rotation={[0, rotY, 0]}><group rotation={[k * PI / 2, 0, 0]}>{children}</group></group>
);

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R | SP][] = [];
  const add = (a: number, f: (lt: number) => R | SP) => list.push([a, f]);
  const dusk = (at: [number, number, number] = [0, 0, -6], span = 30) => <Sun at={at} c="#ffb880" i={1.8} hemi={["#9ab0e0", "#2a2030", 1.05]} span={span} />;
  const night = (at: [number, number, number] = [0, 0, -6], span = 30) => <><Sun at={at} c="#a8c0ff" i={1.0} hemi={["#5a6aa0", "#10101a", 0.9]} span={span} /><Moon /></>;
  const king = (o: { lit?: number; snow?: boolean; glow?: number; crystal?: boolean; n?: boolean; at?: [number, number, number]; span?: number } = {}) => <><Kingdom t={t} lit={o.lit ?? 1} snow={o.snow} glow={o.glow ?? 1} crystal={o.crystal ?? true} />{o.n ? night(o.at, o.span) : dusk(o.at, o.span)}</>;
  const TP: [number, number, number] = [0, 0, -10];
  const povo = (z = -13.5, expr: any = "worried", n = 5) => POVO.slice(0, n).map((lk, i) => <C key={"p" + i} look={lk} pos={[-4 + i * 2, 0, z - (i % 2) * 1.2]} rotY={0} expr={expr} idle={t + i} />);
  const herois = (z = -2, ex: any = "determined") => <>
    <C look={RELOGIO} pos={[-4.4, 0, z]} rotY={PI} expr={ex} idle={t} />
    <C look={ESPELHO} pos={[-1.8, 0, z - 0.4]} rotY={PI} expr={ex} idle={t + 1} />
    <C look={VELOZ} pos={[1.8, 0, z - 0.4]} rotY={PI} expr={ex} idle={t + 2} />
    <C look={LAVA} pos={[4.8, 0, z]} rotY={PI} expr={ex} idle={t + 3} scale={1.7} />
    <Mirror p={[-0.6, 2.2, z - 0.9]} rotY={PI} />
    <pointLight position={[3.6, 3.5, z - 1.5]} intensity={40} distance={9} color="#ff7a2a" />
  </>;
  const F: [number, number] = [70, 320];

  // ---------- 0: gancho — 4 heróis de costas, o Téo rei na frente do povo
  add(0, (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 1.6, [0.6, 4.6, 16], [0.3, 4.2, 12.5], [0, 2.8, -10], [0, 3.0, -10], 44), node: <>{king()}{herois(1, "angry")}<C look={REI} pos={TP} rotY={0} expr="determined" idle={t} />{povo()}<pointLight position={[0, 5, -6]} intensity={60} distance={12} color="#ffd8a8" /></> }));
  add(W(0, 4), (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 1.2, [0.8, 2.0, -16], [0.6, 2.2, -17.5], [0, 3.4, 2], [0, 3.6, 2], 42), node: <>{king()}{herois(1, "angry")}<C look={REI} pos={TP} rotY={0} expr="determined" idle={t} /></> }));
  // ---------- 1: funeral (flash-forward): estátua + povo chorando
  const ST: [number, number, number] = [0, 1.6, -6];
  const statue = <><B s={[2.4, 1.6, 2.4]} p={[0, 0.8, -6]} c="#8a8478" /><C look={ESTATUA} pos={ST} rotY={0} expr="determined" scale={1.15} /></>;
  add(L[1], (lt) => ({ sky: NIGHT, fog: [40, 220], cam: glide(lt, 1.6, [0, 6.5, 12], [0, 6.0, 9.5], [0, 3.6, -6], [0, 3.8, -6], 44), node: <>{king({ n: true })}{statue}{POVO.map((lk, i) => <C key={i} look={lk} pos={[-4 + i * 2, 0, -1.2 - (i % 2) * 0.8]} rotY={PI} expr="cry" idle={t + i} />)}{[[-1, -4.6], [1, -4.6], [0, -4.4]].map(([x, z], i) => <Glow key={i} p={[x, 0.3, z]} s={0.9} c="#ffb040" o={0.8} />)}<pointLight position={[0, 4, -2.5]} intensity={70} distance={12} color="#ffc890" /></> }));
  add(W(1, 8), (lt) => ({ sky: NIGHT, fog: [40, 220], cam: cu(lt, 1.2, [0, 0, -1.2], 0, 1.3, 3.2, 38), node: <>{king({ n: true })}{statue}{POVO.slice(1, 4).map((lk, i) => <C key={i} look={lk} pos={[-1.8 + i * 1.8, 0, -1.2]} rotY={0.2 - i * 0.2} expr="cry" idle={t + i} bob={Math.sin(t * 9 + i) * 0.02} />)}</> }));
  // ---------- 2: virei rei faz três semanas (trono)
  const hallL = <><hemisphereLight args={["#8a7a6a", "#1a1010", 0.7]} /><directionalLight position={[4, 10, 6]} intensity={0.8} color="#ffd8a8" /></>;
  add(L[2], (lt) => ({ sky: "#1a1410", fog: [30, 90], cam: glide(lt, 1.4, [0, 3.0, -12], [0, 3.4, -15], [0, 3.6, -21.5], [0, 3.8, -21.5], 40), node: <><Hall />{hallL}<C look={REI} pos={[0, 0.6, -21]} rotY={0} expr="happy" idle={t} armR={-0.4} /></> }));
  // ---------- 3: ainda me perco no meu próprio castelo
  add(L[3], (lt) => ({ sky: "#1a1410", fog: [20, 70], cam: glide(lt, 2.0, [2.0, 3.4, 13], [1.6, 3.4, 10], [0, 2.6, -2], [0, 2.6, -6], 44), node: <><Hall />{hallL}<C look={REI} pos={[0, 0, 2 - lt * 1.6]} rotY={PI + Math.sin(lt * 3) * 0.9} expr="worried" walk={t * 5} /></> }));
  add(W(3, 5), (lt) => ({ sky: "#1a1410", fog: [20, 70], cam: cu(lt, 1.2, [0, 0, -1.5], 0.6, 1.2, 3.2, 36), node: <><Hall />{hallL}<C look={REI} pos={[0, 0, -1.5]} rotY={0.9 - lt * 1.8} expr="shocked" idle={t} /></> }));
  // ---------- 4: o reino flutua em cima de um cristal verde
  add(L[4], (lt) => ({ sky: DUSK, fog: [120, 500], cam: glide(lt, 2.0, [90, -4, 80], [80, -10, 68], [0, -16, -10], [0, -18, -10], 50), node: <>{king()}<Clouds y={-34} t={t} n={10} c="#c8c8e8" /></> }));
  add(W(4, 8), (lt) => ({ sky: DUSK, fog: [60, 300], cam: glide(lt, 1.4, [14, -24, 20], [10, -27, 14], [0, -30, -10], [0, -31, -10], 44), node: <>{king()}</> }));
  // ---------- 5: toda noite acende a lua e esquenta as casas
  add(L[5], (lt) => ({ sky: NIGHT, fog: [80, 400], cam: glide(lt, 1.6, [-6, 3, 16], [-4, 6, 12], [20, 30, -100], [30, 50, -150], 50), node: <>{king({ n: true })}<Beam a={[0, -10, -10]} b={[60, 70, -180]} w={0.15 + 0.1 * smooth(lt, 0, 0.6)} /></> }));
  add(W(5, 6), (lt) => ({ sky: NIGHT, fog: [40, 300], cam: glide(lt, 1.2, [-9, 2.4, 6], [-10, 2.2, 4], [-14, 1.8, -4], [-14, 1.8, -4], 42), node: <>{king({ n: true, snow: true })}<C look={POVO[3]} pos={[-12.8, 0, -1.8]} rotY={-0.8} expr="happy" idle={t} /></> }));
  // ---------- 6: até que o céu rachou
  add(L[6], (lt) => ({ sky: DUSK, fog: [60, 400], flash: Math.max(0, 0.7 - lt * 3), cam: { ...glide(lt, 1.0, [0, 1.8, 6], [0, 1.6, 6.5], [0, 30, -50], [0, 34, -50], 52), roll: shake(t, L[6] + 0.1, 0.05) }, node: <>{king()}<Crack k={smooth(lt, 0, 0.5)} /><C look={REI} pos={[0, 0, 0]} rotY={PI} expr="shocked" idle={t} /></> }));
  // ---------- 7: apareceu um mundo inteiro apagado
  add(L[7], (lt) => ({ sky: DUSK, fog: [60, 400], cam: glide(lt, 2.0, [10, 2, 20], [8, 6, 14], [0, 50, -30], [-10, 60, -30], 56), node: <>{king()}<Crack k={1} y={60} /><UpsideWorld y={66} /></> }));
  add(W(7, 6), (lt) => ({ sky: DARK, fog: [70, 260], cam: glide(lt, 1.6, [6, 4, 14], [2, 5, 10], [0, 6, -20], [0, 7, -20], 48), node: <><DarkCity /><hemisphereLight args={["#5a5a8a", "#0a0a10", 1.2]} /></> }));
  // ---------- 8: era a terra dos heróis
  add(L[8], (lt) => ({ sky: DARK, fog: [70, 260], cam: glide(lt, 1.4, [0, 2.6, 12], [0, 3.0, 9], [0, 3.0, 0], [0, 3.3, 0], 46), node: <><DarkCity /><hemisphereLight args={["#6a6a9a", "#0a0a10", 1.3]} />{herois(0, "determined")}<directionalLight position={[0, 8, 12]} intensity={1.2} color="#8a9aff" /></> }));
  // ---------- 9: profecia — heróis lendo
  add(L[9], (lt) => ({ sky: DARK, fog: [70, 260], cam: cu(lt, 1.2, [-1.2, 0, -0.4], -0.3, 1.3, 3.3, 38), node: <><DarkCity /><hemisphereLight args={["#6a6a9a", "#0a0a10", 1.3]} /><C look={ESPELHO} pos={[-1.2, 0, -0.4]} rotY={-0.4} expr="talk" idle={t} armR={-1.3} armL={-1.3} /><B s={[1.4, 1.0, 0.04]} p={[-1.5, 2.3, 0.9]} r={[-0.5, -0.4, 0]} c="#f0e0b0" e="#f0e0b0" ei={0.4} /><Candle p={[-0.4, 2.1, 0.9]} t={t} /></> }));
  add(W(9, 4), (lt) => ({ kind: "scroll", t: t - W(9, 4) } as SP));
  // ---------- 12: eles vieram buscar / eu fui na frente do meu povo
  add(L[12], (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 1.4, [0, 6, -18], [0, 5, -16], [0, 2, 0], [0, 2.4, 2], 46), node: <>{king()}{["0", "1", "2", "3"].map((k, i) => null)}<C look={RELOGIO} pos={[-3.4, 0, 6 - lt * 2]} rotY={PI} expr="angry" walk={t * 5} /><C look={ESPELHO} pos={[-1.2, 0, 5.6 - lt * 2]} rotY={PI} expr="angry" walk={t * 5 + 1} /><C look={VELOZ} pos={[1.0, 0, 5.6 - lt * 2]} rotY={PI} expr="angry" walk={t * 5 + 2} /><C look={LAVA} pos={[3.6, 0, 6 - lt * 2]} rotY={PI} expr="angry" walk={t * 4} scale={1.7} /><pointLight position={[3.6, 3.5, 4]} intensity={40} distance={9} color="#ff7a2a" /></> }));
  add(W(12, 4), (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 1.4, [3.0, 3.6, -2.5], [2.6, 3.6, -2.0], [0, 3.0, -14], [0, 3.1, -14], 42), node: <>{king()}<C look={REI} pos={[0, 0, -9 + 1.2 * smooth(lt, 0, 1)]} rotY={0} expr="determined" walk={lt < 1 ? t * 5 : null} idle={t} />{povo(-13.5, "worried")}</> }));
  // ---------- 13: a menina do relógio congelou o tempo
  add(L[13], (lt) => ({ sky: DUSK, fog: F, cam: cu(lt, 1.2, [-1.5, 0, -2], PI - 0.3, 1.25, 3.2, 36), node: <>{king()}<C look={RELOGIO} pos={[-1.5, 0, -2]} rotY={PI - 0.2} expr="smug" idle={t} armR={-2.0} /><Watch p={[-0.9, 2.5, -3.0]} t={t} s={0.8} rotY={PI} /></> }));
  add(W(13, 4), (lt) => ({ sky: BLUE, fog: F, glow: "rgba(90,170,255,0.35)", flash: Math.max(0, 0.5 - lt * 3), cam: glide(lt, 1.2, [5, 3, 4], [4, 3.4, 2], [0, 2.4, -8], [0, 2.6, -8], 46), node: <>{king()}<Glow p={[-1.5, 3, -2]} s={4 + lt * 30} c="#7ad0ff" o={Math.max(0, 0.7 - lt * 0.5)} /><C look={REI} pos={TP} rotY={0} expr="shocked" /><C look={RELOGIO} pos={[-1.5, 0, -2]} rotY={PI - 0.2} expr="smug" armR={-2.0} />{povo(-13.5, "shocked")}</> }));
  // ---------- 14: eu esperei / ser rei é passar o dia esperando em reunião
  add(L[14], (lt) => ({ sky: BLUE, fog: F, glow: "rgba(90,170,255,0.3)", cam: cu(lt, 1.6, TP, 0.3, 1.15, 3.3, 34), node: <>{king()}<C look={REI} pos={TP} rotY={0.2} expr={lt > 0.7 ? "smug" : "neutral"} idle={t} armR={-0.3} armL={-0.3} /></> }));
  add(W(14, 2), (lt) => ({ sky: "#1a1410", fog: [30, 90], cam: glide(lt, 1.6, [3, 3.5, -12], [2.4, 3.4, -14], [0, 3.6, -21.5], [0, 3.8, -21.5], 40), node: <><Hall />{hallL}<C look={REI} pos={[0, 0.6, -21]} rotY={0} expr="neutral" idle={t * 0.3} />{[-1, 1].map((sd, i) => <C key={i} look={POVO[i + 1]} pos={[sd * 2.4, 0, -18.5]} rotY={-sd * 0.9} expr="talk" mouth={Math.abs(Math.sin(t * 8 + i))} idle={t + i} armR={-1.2 + Math.sin(t * 5 + i) * 0.4} />)}</> }));
  // ---------- 15: o gigante de lava me deu um abraço de três mil graus
  const hug = (k: number) => <><C look={LAVA} pos={[0, 0, -8.2]} rotY={PI} expr="angry" idle={t} scale={1.7} armR={-1.5 * k} armL={-1.5 * k} /><C look={REI} pos={TP} rotY={0} expr="smug" idle={t} /><pointLight position={[0, 3.5, -8.5]} intensity={70} distance={10} color="#ff6a1a" /><pointLight position={[8, 5, -8]} intensity={90} distance={16} color="#ffb070" /><Glow p={[0, 3, -9]} s={6} c="#ff7a2a" o={0.5} /></>;
  add(L[15], (lt) => ({ sky: DUSK, fog: F, glow: "rgba(255,110,40,0.18)", cam: glide(lt, 1.4, [13, 4, -8], [12, 4.2, -9], [0, 3.2, -9], [0, 3.4, -9], 44), node: <>{king()}{hug(smooth(lt, 0.2, 0.9))}</> }));
  add(W(15, 7), (lt) => ({ sky: DUSK, fog: F, glow: "rgba(255,110,40,0.25)", cam: { ...cu(lt, 1.2, TP, PI - 0.5, 1.15, 3.3, 34), roll: shake(t, W(15, 7), 0.03) }, node: <>{king()}{hug(1)}</> }));
  // ---------- 16: o povo agradeceu, o inverno tava pesado (neve)
  add(L[16], (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 1.6, [-15, 6, 6], [-13, 5.5, 4], [0, 2.4, -8], [0, 2.6, -8], 46), node: <>{king({ snow: true })}{hug(1)}{POVO.map((lk, i) => <C key={i} look={lk} pos={[-3.5 + (i % 3) * 1.4, 0, -6 - Math.floor(i / 3) * 1.6 - (i % 2) * 0.4]} rotY={PI / 2 + 0.4} expr="happy" idle={t + i} armR={-1.3} armL={-1.3} />)}</> }));
  // ---------- 17: o guerreiro do escudo de espelho refletiu o meu raio
  const MP: [number, number, number] = [0, 0, -3];
  const duel = (fl: number, kneel = 0) => <><C look={REI} pos={TP} rotY={0} expr="determined" idle={t} armR={-1.5} /><C look={ESPELHO} pos={[MP[0], -0.9 * kneel, MP[2]]} rotY={PI} expr={kneel ? "cry" : "determined"} idle={t} armL={-1.4} /><Mirror p={[MP[0] + 0.6, 2.4 - 1.2 * kneel, MP[2] - 0.9]} rotY={PI} flash={fl} /></>;
  add(L[17], (lt) => {
    const hit = smooth(lt, 0.4, 0.7);
    return { sky: DUSK, fog: F, cam: glide(lt, 1.4, [16, 3.4, -6.5], [15, 3.6, -6.8], [0, 2.6, -6.5], [0, 2.6, -6.5], 46), node: <>{king()}{duel(hit)}{lt > 0.3 && <Beam a={[0.9, 2.3, -9.3]} b={[0.6, 2.4, -3.9]} />}</> };
  });
  // ---------- 18: refleti de volta, vinte minutos nisso, ele cansou primeiro
  add(L[18], (lt) => {
    const ping = Math.floor(lt * 5) % 2;
    return { sky: DUSK, fog: F, cam: glide(lt, 1.6, [-15, 3.0, -5], [-16, 3.8, -6.5], [0, 2.5, -6.5], [0, 2.5, -6.5], 46), node: <>{king()}{duel(ping ? 1 : 0.3)}<Beam a={[0.9, 2.3, -9.3]} b={[0.6, 2.4, -3.9]} c={ping ? "#3aff8a" : "#7ad0ff"} /></> };
  });
  add(W(18, 7), (lt) => ({ sky: DUSK, fog: F, cam: cu(lt, 1.2, MP, PI + 0.4, 1.2, 2.8, 36), node: <>{king()}{duel(0, smooth(lt, 0, 0.5))}</> }));
  // ---------- 19: o mais rápido correu até o cristal (corredor)
  add(L[19], (lt) => ({ sky: "#1a1410", fog: [20, 70], cam: { ...glide(lt, 1.6, [2.2, 1.6, 4], [1.8, 1.8, 3], [0, 2, -10], [0, 2, -10], 54), roll: Math.sin(t * 20) * 0.01 }, node: <><Hall />{hallL}<C look={VELOZ} pos={[0, 0, -18 + lt * 10]} rotY={0} expr="determined" walk={t * 14} />{[0, 1, 2, 3, 4].map((k) => <B key={k} s={[0.04, 0.04, 2.4]} p={[-0.8 + k * 0.4, 1 + (k % 3) * 0.8, -20 + lt * 10]} c="#ffffff" cast={false} e="#fff" ei={1} />)}</> }));
  // ---------- 20: e foi de cara no tapete que a minha avó tinha acabado de lavar
  add(L[20], (lt) => {
    const k = smooth(lt, 0.25, 0.6);
    return { sky: "#1a1410", fog: [20, 70], cam: { ...glide(lt, 1.4, [5.2, 3.2, 8.0], [5.0, 3.0, 7.4], [-1.0, 1.2, 0], [-1.0, 1.0, 0], 52), roll: shake(t, L[20] + 0.6, 0.04) }, node: <><Hall wet={1} />{hallL}<Fall k={k} p={[0, 0, -1.5 + 1.4 * k]}><C look={VELOZ} pos={[0, 0, 0]} rotY={0} expr="shocked" walk={k < 0.5 ? t * 14 : null} armR={-2.5 * k} armL={-2.5 * k} /></Fall><C look={AVO} pos={[-2.6, 0, 1.2]} rotY={0.8} expr="angry" idle={t} armR={-0.8} /><Bucket p={[-1.6, 0, 1.6]} /><B s={[0.08, 2.4, 0.08]} p={[-3.1, 1.2, 1.4]} r={[0, 0, 0.15]} c="#8a6a3a" /></> };
  });
  // ---------- 21: avó: "Tava molhado, menino!"
  add(L[21], (lt) => ({ sky: "#1a1410", fog: [20, 70], cam: cu(lt, 1.2, [-2.6, 0, 1.2], 0.9, 1.2, 3.1, 36), node: <><Hall wet={1} />{hallL}<C look={AVO} pos={[-2.6, 0, 1.2]} rotY={0.9} expr="angry" mouth={say(21)} idle={t} armR={-1.6} /><B s={[0.08, 2.4, 0.08]} p={[-3.1, 1.2, 1.4]} r={[0, 0, 0.15]} c="#8a6a3a" /></> }));
  // ---------- 22: eu venci
  add(L[22], (lt) => ({ sky: DUSK, fog: F, cam: glide(lt, 0.9, [0, 1.4, -3], [0, 1.8, -4.5], [0, 3.4, -10], [0, 3.5, -10], 40), node: <>{king()}<C look={REI} pos={TP} rotY={0} expr="happy" idle={t} armR={-2.6} /><C look={ESPELHO} pos={[-2, -0.9, -4]} rotY={PI} expr="cry" /><C look={LAVA} pos={[2.6, 0, -4.4]} rotY={PI - 0.3} expr="worried" scale={1.7} />{povo(-13.5, "happy")}</> }));
  // ---------- 23: crianças acendendo vela pra não ter medo do escuro
  const kids = (ex: any) => CRIANCA.map((lk, i) => <group key={i}><C look={lk} pos={[-1.6 + i * 1.6, 0, 0.4 * (i % 2)]} rotY={0.1 * (1 - i)} expr={ex} idle={t + i} scale={0.68} armR={-1.3} /><Candle p={[-1.6 + i * 1.6 - 0.3, 1.4, 0.75 + 0.4 * (i % 2)]} t={t + i} on={smooth(t, L[23] + 0.6 + i * 0.4, L[23] + 0.9 + i * 0.4)} /></group>);
  add(L[23], (lt) => ({ sky: DARK, fog: [20, 120], cam: glide(lt, 1.8, [0, 2.4, 9], [0, 2.0, 6.5], [0, 1.6, 0], [0, 1.6, 0], 42), node: <><DarkCity /><hemisphereLight args={["#4a4a74", "#0a0a10", 0.9]} /><directionalLight position={[3, 8, 8]} intensity={0.6} color="#7a8aff" />{kids("worried")}</> }));
  add(W(23, 10), (lt) => ({ sky: DARK, fog: [20, 120], cam: cu(lt, 1.2, [0, 0, 0], 0.1, 0.8, 2.2, 34), node: <><DarkCity /><hemisphereLight args={["#4a4a74", "#0a0a10", 0.8]} /><directionalLight position={[3, 8, 8]} intensity={0.5} color="#7a8aff" />{kids("cry")}</> }));
  // ---------- 24: igual às do meu reino
  add(L[24], (lt) => ({ sky: DUSK, fog: F, cam: cu(lt, 1.3, TP, 0.2, 1.15, 3.3, 34), node: <>{king()}<C look={REI} pos={TP} rotY={0.1} expr="worried" idle={t} /></> }));
  // ---------- 25: o cristal não podia ficar em dois mundos / mas podia ficar entre eles
  add(L[25], (lt) => ({ sky: DUSK, fog: [60, 300], cam: glide(lt, 1.6, [3.5, -27.2, 6], [3, -27.6, 4.5], [0, -28, -8], [0, -28.4, -8], 44), node: <>{king()}<C look={REI} pos={[0, -29.6 + 0, -3.2]} rotY={PI} expr="determined" idle={t} /><mesh position={[0, -29.7, -3.2]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[1.2, 20]} /><meshStandardMaterial color="#6a5a4a" /></mesh></> }));
  add(W(25, 7), (lt) => ({ sky: DUSK, fog: [150, 600], cam: glide(lt, 1.8, [140, 35, 80], [130, 35, 70], [0, 35, -10], [0, 35, -10], 50), node: <>{king()}<UpsideWorld y={70} /><Glow p={[0, 35, -10]} s={8 + 10 * Math.abs(Math.sin(lt * 4))} c="#4aff8a" o={0.8} /></> }));
  // ---------- 26: tirei a coroa, abracei o cristal e subi
  add(L[26], (lt) => ({ sky: DUSK, fog: [60, 300], cam: cu(lt, 1.2, [0, -29.6, -3.2], 0.35, 1.15, 3.3, 34), node: <>{king()}<C look={lt > 0.5 ? TEO : REI} pos={[0, -29.6, -3.2]} rotY={0.2} expr="determined" idle={t} armR={lt > 0.25 && lt < 0.6 ? -2.6 : 0} />{lt > 0.5 && <CrownObj p={[1.3, -29.55, -2.0]} />}<mesh position={[0, -29.7, -3.2]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[1.2, 20]} /><meshStandardMaterial color="#6a5a4a" /></mesh></> }));
  add(W(26, 4), (lt) => {
    const up = smooth(lt, 0.3, 1.8) * 26;
    return { sky: DUSK, fog: [60, 300], glow: "rgba(40,255,120,0.15)", cam: glide(lt, 1.8, [7, -27, 4], [7, -6, 4], [0, -29, -6], [0, -5, -6], 48), node: <><Island glow={1.6} t={t} crystal={false} /><Kingdom t={t} crystal={false} />{dusk()}<Crystal p={[0, -31 + up, -10]} s={1.8} glow={1.4} t={t} /><C look={TEO} pos={[0, -30.8 + up, -5.2]} rotY={PI} expr="determined" armR={-1.4} armL={-1.4} /></> };
  });
  // ---------- 27: explosão verde / a coroa caindo sozinha
  add(L[27], (lt) => ({ sky: DUSK, fog: [60, 400], flash: Math.max(0, 1 - lt * 2.2), glow: "rgba(40,255,120,0.3)", cam: { ...glide(lt, 1.2, [0, 1.6, 8], [0, 1.6, 9], [0, 30, -40], [0, 32, -40], 56), roll: shake(t, L[27] + 0.05, 0.06) }, node: <>{king()}<mesh position={[0, 22, -30]}><sphereGeometry args={[2 + lt * 12, 24, 16]} /><meshBasicMaterial color="#b8ffd0" transparent opacity={Math.max(0, 0.9 - lt * 0.35)} toneMapped={false} /></mesh><Glow p={[0, 22, -30]} s={40 + lt * 60} c="#4aff8a" o={Math.max(0.3, 1 - lt * 0.4)} />{povo(-2, "shocked")}</> }));
  add(W(27, 8), (lt) => {
    const y = 14 - 13.4 * smooth(lt, 0, 1.3);
    return { sky: DUSK, fog: F, cam: glide(lt, 1.4, [2.5, 6, 0], [2.4, 1.6, 2], [0, 10, -6], [0, 0.6, -6], 44), node: <>{king()}<CrownObj p={[0, y, -6]} r={[lt * 3, lt * 2, 0.3]} s={1.6} /></> };
  });
  // ---------- 28: fizeram funeral, fizeram estátua, todo mundo chorou
  add(L[28], (lt) => ({ sky: NIGHT, fog: [40, 220], cam: glide(lt, 1.4, [-6, 8, 8], [-4, 6, 6], [0, 2, -4], [0, 2, -4], 46), node: <>{king({ n: true })}<B s={[2.4, 1.6, 2.4]} p={[0, 0.8, -6]} c="#8a8478" /><CrownObj p={[0, 1.7, -6]} s={1.3} />{POVO.map((lk, i) => <C key={i} look={lk} pos={[-4 + i * 2, 0, -1.2 - (i % 2) * 0.8]} rotY={PI} expr="cry" idle={t + i} />)}<pointLight position={[0, 5, -1]} intensity={90} distance={14} color="#ffc890" /></> }));
  add(W(28, 2), (lt) => ({ sky: NIGHT, fog: [40, 220], cam: glide(lt, 1.4, [1.5, 1.4, 0], [1.2, 1.6, -0.5], [0, 4.6, -6], [0, 4.8, -6], 44), node: <>{king({ n: true })}{statue}<pointLight position={[0, 5, -1]} intensity={90} distance={14} color="#ffc890" /></> }));
  add(W(28, 5), (lt) => ({ sky: NIGHT, fog: [40, 220], cam: cu(lt, 1.2, [0, 0, -1.2], 0, 1.4, 3.2, 38), node: <>{king({ n: true })}{statue}{POVO.slice(0, 4).map((lk, i) => <C key={i} look={lk} pos={[-2.7 + i * 1.8, 0, -1.2]} rotY={0} expr="cry" idle={t + i} bob={Math.sin(t * 9 + i) * 0.02} />)}<pointLight position={[0, 5, -1]} intensity={90} distance={14} color="#ffc890" /></> }));
  // ---------- 29: menos a minha avó
  add(L[29], (lt) => ({ sky: NIGHT, fog: [40, 220], cam: glide(lt, 0.9, [1.0, 3.5, 6.5], [0.9, 3.4, 5.6], [0.6, 3.0, -1.2], [0.6, 3.0, -1.2], 40), node: <>{king({ n: true })}{statue}<C look={POVO[1]} pos={[-1.7, 0, -1.4]} rotY={0} expr="cry" idle={t} /><C look={AVO} pos={[0.6, 0, -1.2]} rotY={0} expr="smug" idle={t} armR={-0.9} armL={-0.9} /><C look={POVO[2]} pos={[2.9, 0, -1.4]} rotY={0} expr="cry" idle={t + 1} /><pointLight position={[0, 5, -1]} intensity={90} distance={14} color="#ffc890" /></> }));
  // ---------- 30: avó: "Ele nunca terminou uma sopa na vida..."
  add(L[30], (lt) => ({ sky: NIGHT, fog: [40, 220], cam: cu(lt, 1.6, [0.6, 0, -1.2], 0.2, 1.15, 3.1, 34), node: <>{king({ n: true })}{statue}<C look={AVO} pos={[0.6, 0, -1.2]} rotY={0.1} expr="smug" mouth={say(30)} idle={t} armR={-0.9} armL={-0.9} /><pointLight position={[0, 5, -1]} intensity={90} distance={14} color="#ffc890" /></> }));
  // ---------- 31: eu tava lá em cima, entre os dois céus, brilhando como lua
  const MOONTEO = (lt: number) => <><Crystal p={[0, 35, -10.6]} s={0.5} glow={1.5} t={t} /><C look={TEO} pos={[0, 33 + Math.sin(lt * 2) * 0.15, -9]} rotY={0} expr="smile" idle={t} armR={-1.3} armL={-1.3} /><Glow p={[0, 35, -10]} s={14} c="#7aff9a" o={0.6} /><pointLight position={[0, 36, -6]} intensity={60} distance={14} color="#aaffc0" /></>;
  add(L[31], (lt) => ({ sky: NIGHT, fog: [60, 400], cam: glide(lt, 1.6, [0, 36.4, 4], [1.5, 36.2, 2.4], [0, 35.6, -9], [0, 35.6, -9], 40), node: <>{king({ n: true })}<UpsideWorld y={70} />{MOONTEO(lt)}</> }));
  add(W(31, 7), (lt) => ({ sky: NIGHT, fog: [150, 700], cam: glide(lt, 2.2, [150, 35, 90], [140, 35, 80], [0, 35, -10], [0, 35, -10], 50), node: <>{king({ n: true })}<UpsideWorld y={70} />{MOONTEO(lt)}<Glow p={[0, 35, -10]} s={40} c="#7aff9a" o={0.9} /></> }));
  // ---------- 32: toda noite ela deixava um prato de sopa na janela
  add(L[32], (lt) => ({ sky: NIGHT, fog: [20, 100], cam: glide(lt, 1.6, [3.8, 2.8, 7.5], [3.0, 2.6, 5.2], [0.8, 2.0, -2.2], [1.2, 2.1, -2.6], 44), node: <><AvoRoom t={t} /><C look={AVO} pos={[0.2, 0, -1.6]} rotY={0.6} expr="smile" idle={t} armR={-1.4} /></> }));
  // ---------- 33: o cristal deixou uma semente no mundo dos heróis
  add(L[33], (lt) => ({ sky: DARK, fog: [20, 120], cam: glide(lt, 1.6, [0, 3.2, 11], [0, 2.6, 9], [0, 1.0, -0.5], [0, 0.9, -0.5], 40), node: <><DarkCity /><hemisphereLight args={["#4a4a74", "#0a0a10", 0.9]} /><Crystal p={[0, 0.4 + 0.3 * smooth(lt, 0, 1.4), 0]} s={0.12 + 0.08 * smooth(lt, 0, 1.4)} glow={0.25} t={t} /><pointLight position={[0, 1.2, 1]} intensity={14} distance={8} color="#6aff9a" />{CRIANCA.map((lk, i) => <C key={i} look={lk} pos={[-1.6 + i * 1.6, 0, -1.4]} rotY={0} expr="shocked" scale={0.68} idle={t + i} />)}</> }));
  // ---------- 34: um ano depois, virou um sol / não precisavam mais de mim
  add(L[34], (lt) => ({ sky: mixc(DARK, "#8ac0f0", smooth(lt, 0, 1.4)), fog: [40, 200], cam: glide(lt, 1.8, [0, 2.4, 14], [0, 3.6, 12], [0, 6, -20], [0, 10, -20], 50), node: <><DarkCity sun={1} /><group position={[0, 4 + 16 * smooth(lt, 0, 1.6), -40]}><mesh><sphereGeometry args={[4, 24, 12]} /><meshBasicMaterial color="#ffe89a" toneMapped={false} /></mesh><Glow p={[0, 0, 0]} s={36} c="#ffd870" o={0.8} /></group><hemisphereLight args={["#ffe8c8", "#3a3020", 0.5 + smooth(lt, 0, 1.4)]} /><directionalLight position={[0, 20, -30]} intensity={2 * smooth(lt, 0, 1.4)} color="#ffe0a0" />{herois(0, "happy")}{CRIANCA.map((lk, i) => <C key={i} look={lk} pos={[-5 + i * 5, 0, 3]} rotY={PI} expr="happy" scale={0.68} idle={t + i} armR={-2.6} />)}</> }));
  add(W(34, 8), (lt) => ({ sky: NIGHT, fog: [60, 400], cam: cu(lt, 1.4, [0, 33, -9], 0, 1.1, 3.3, 34), node: <>{king({ n: true })}<Crystal p={[0, 35, -10.6]} s={0.5} glow={1.5 - lt} t={t} /><C look={TEO} pos={[0, 33, -9]} rotY={0} expr="shocked" idle={t} armR={-1.3} armL={-1.3} /></> }));
  // ---------- 35: então eu caí
  add(L[35], (lt) => ({ sky: NIGHT, fog: [30, 200], cam: { ...glide(lt, 0.7, [0, 28, 6], [0, 26, 6], [0, 34, -9], [0, 30, -9], 54), roll: Math.sin(t * 12) * 0.05 }, node: <>{king({ n: true })}<C look={TEO} pos={[0, 33 - lt * 8, -9]} rotY={0} expr="shocked" armR={-3.0} armL={-3.0} /></> }));
  // ---------- 36: atravessei as nuvens, o telhado da minha avó
  add(L[36], (lt) => ({ sky: NIGHT, fog: [20, 120], cam: { pos: [0, 6, 7], look: [0, 1.6, -2], fov: 60, roll: Math.sin(t * 10) * 0.06 }, node: <><Clouds y={8 - lt * 30} t={t} c="#b8c0e0" /><C look={TEO} pos={[0, 0.5, -2]} rotY={0.4 + lt} expr="shocked" armR={-3.0} armL={-3.0} /><hemisphereLight args={["#8a9ad0", "#1a1a2a", 1.2]} /><Moon p={[30, 40, -120]} /></> }));
  add(W(36, 4), (lt) => {
    const y = 14 - 12 * smooth(lt, 0, 0.6);
    return { sky: NIGHT, fog: [30, 200], flash: lt > 0.55 && lt < 0.7 ? 0.5 : 0, cam: { ...glide(lt, 1.0, [8, 3, 10], [8, 3.2, 10], [-12, 4, 0], [-12, 3.2, 0], 44), roll: shake(t, W(36, 4) + 0.6, 0.06) }, node: <>{king({ n: true })}<C look={TEO} pos={[-14, Math.max(2.6, y), -4]} rotY={0} expr="shocked" armR={-3.0} armL={-3.0} /></> };
  });
  // ---------- 37: e parei de cara no prato
  add(L[37], (lt) => {
    const k = smooth(lt, 0, 0.35);
    return { sky: NIGHT, fog: [20, 100], flash: lt > 0.3 && lt < 0.42 ? 0.3 : 0, cam: { ...glide(lt, 1.2, [0.6, 2.6, 2.8], [0.4, 2.4, 2.3], [-1.4, 1.2, -1.0], [-1.4, 1.1, -1.0], 50), roll: shake(t, L[37] + 0.35, 0.05) }, node: <><AvoRoom t={t} soup={false} hole={1} /><Bowl p={[-1.4, 1.15, -0.6]} t={t} steam={0} /><Fall k={1} p={[-1.4, 1.1 + 5 * (1 - k), -4.0]}><C look={TEO} pos={[0, 0, 0]} rotY={0} expr="shocked" armR={-3.0} armL={-3.0} /></Fall>{lt > 0.35 && [0, 1, 2, 3, 4, 5].map((i) => <B key={i} s={[0.1, 0.1, 0.1]} p={[-1.4 + Math.cos(i) * (lt - 0.35) * 2.5, 1.3 + (lt - 0.35) * 2 - (lt - 0.35) ** 2 * 6, -0.6 + Math.sin(i) * (lt - 0.35) * 2.5]} c="#e8a040" cast={false} />)}</> };
  });
  // ---------- 38: a sopa tava gelada
  const soupFace = [[-0.15, 3.2], [0.18, 3.05], [0.02, 3.4]].map(([x, y], i) => <B key={i} s={[0.16, 0.12, 0.04]} p={[-1.4 + x, y, 0.05]} c="#e8a040" cast={false} />);
  add(L[38], (lt) => ({ sky: NIGHT, fog: [20, 100], cam: { ...cu(lt, 1.0, [-1.4, 0, -0.4], 0.2, 1.1, 3.1, 34), roll: Math.sin(t * 40) * 0.008 }, node: <><AvoRoom t={t} soup={false} hole={1} /><C look={TEO} pos={[-1.4, 0, -0.4]} rotY={0.2} expr="shocked" idle={t} bob={Math.sin(t * 50) * 0.02} />{soupFace}</> }));
  // ---------- 39: avó: "Chegou atrasado."
  add(L[39], (lt) => ({ sky: NIGHT, fog: [20, 100], cam: cu(lt, 1.2, [1.2, 0, 0.6], -0.5, 1.1, 3.0, 34), node: <><AvoRoom t={t} soup={false} hole={1} /><C look={AVO} pos={[1.2, 0, 0.6]} rotY={-0.6} expr="smile" mouth={say(39)} idle={t} armR={-0.9} armL={-0.9} /></> }));
  // ---------- 40: festa no reino / os heróis vieram também
  const party = <><Lanterns t={t} />{POVO.map((lk, i) => <C key={i} look={lk} pos={[-4 + i * 2, 0, -9.5 - (i % 2) * 1.2]} rotY={0} expr="happy" idle={t + i} bob={Math.abs(Math.sin(t * 7 + i)) * 0.25} armR={-2.6 + Math.sin(t * 7 + i) * 0.3} armL={-2.6 + Math.cos(t * 7 + i) * 0.3} />)}</>;
  add(L[40], (lt) => ({ sky: NIGHT, fog: [40, 260], cam: glide(lt, 1.8, [0, 12, 14], [0, 8, 10], [0, 1.6, -6], [0, 2, -6], 50), node: <>{king({ n: true })}{party}<C look={REI} pos={[0, 0, -6]} rotY={0} expr="happy" idle={t} bob={Math.abs(Math.sin(t * 7)) * 0.2} armR={-2.6} /></> }));
  add(W(40, 7), (lt) => ({ sky: NIGHT, fog: [40, 260], cam: glide(lt, 1.6, [0, 2.6, 5], [0, 3.0, 3.5], [0, 3, -4], [0, 3.2, -4], 44), node: <>{king({ n: true })}<Lanterns t={t} /><C look={RELOGIO} pos={[-3.2, 0, -4]} rotY={0.3} expr="happy" idle={t} armR={-2.6 + Math.sin(t * 8) * 0.4} /><C look={ESPELHO} pos={[-1.1, 0, -4.4]} rotY={0.1} expr="happy" idle={t + 1} bob={Math.abs(Math.sin(t * 7)) * 0.2} /><C look={VELOZ} pos={[1.1, 0, -4.4]} rotY={-0.1} expr="happy" idle={t + 2} armR={-2.6} armL={-2.6} /><C look={LAVA} pos={[3.6, 0, -4.8]} rotY={-0.3} expr="happy" idle={t + 3} scale={1.7} /><pointLight position={[3.6, 3.5, -3]} intensity={40} distance={9} color="#ff7a2a" /></> }));
  // ---------- 41: o gigante de lava esquentou a sopa
  add(L[41], (lt) => ({ sky: NIGHT, fog: [40, 260], glow: "rgba(255,120,40,0.15)", cam: glide(lt, 1.6, [1.2, 3.6, 0], [1.0, 3.5, -1], [-0.2, 3.3, -4.4], [-0.2, 3.3, -4.4], 40), node: <>{king({ n: true })}<Lanterns t={t} /><C look={LAVA} pos={[0.6, 0, -6.6]} rotY={-0.2} expr="smile" idle={t} scale={1.7} armR={-1.3} /><Bowl p={[-0.2, 3.1, -4.4]} t={t} steam={smooth(lt, 0.2, 0.8)} s={1.6} /><pointLight position={[-0.2, 3.6, -4.0]} intensity={30 + 20 * Math.sin(t * 10)} distance={6} color="#ff7a2a" /><Glow p={[-0.2, 3.1, -4.4]} s={2.4} c="#ff8a3a" o={0.6} /></> }));
  // ---------- 42: e foi a melhor sopa que eu já tomei
  add(L[42], (lt) => ({ sky: NIGHT, fog: [40, 260], cam: glide(lt, 2.4, [0, 3.4, 7], [0, 3.4, 5.2], [0, 3.0, -6], [0, 3.2, -6], 40), node: <>{king({ n: true })}{party}<C look={REI} pos={[-0.9, 0, -6]} rotY={0.3} expr="happy" idle={t} armR={-1.3} /><Bowl p={[-0.6, 2.05, -5.2]} t={t} s={1.0} /><C look={AVO} pos={[0.9, 0, -6]} rotY={-0.3} expr="happy" idle={t + 1} armL={-1.0} /><pointLight position={[0, 4.5, -2]} intensity={60} distance={10} color="#ffd8a8" /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  if ((r as SP).kind === "scroll") return r as SP;
  return { ...(r as R), kind: "3d" } as S3;
}
const mixc = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.min(1, Math.max(0, k))).toString(16).padStart(2, "0")).join("");
};

// ================= pergaminho da profecia (linhas 9–11) =================
const ScrollShot: React.FC<{ t: number }> = ({ t }) => {
  const tt = t + W(9, 4);
  const down = smooth(tt, L[10] + 0.3, L[10] + 1.3);
  const red = smooth(tt, L[11] + 0.1, L[11] + 0.4);
  const zoom = 1 + 0.25 * smooth(tt, L[11], L[11] + 1.2);
  const sh = tt > L[11] + 0.1 && tt < L[11] + 0.4 ? Math.sin(tt * 90) * 8 : 0;
  return (
    <AbsoluteFill style={{ background: "#0b0a08" }}>
      <AbsoluteFill style={{ transform: `translate(${sh}px, ${-700 * down * zoom}px) scale(${zoom})`, transformOrigin: "center 70%" }}>
        <div style={{ position: "absolute", left: 120, top: 320, width: 840, height: 2200, background: "linear-gradient(#f4e2b0,#e8d098)", border: "10px solid #8a6a3a", borderRadius: 24, boxShadow: "0 0 80px rgba(255,200,120,0.35)" }}>
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, color: "#5a3a1a", fontSize: 54, textAlign: "center", marginTop: 70 }}>PROFECIA</div>
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#1f6a3a", fontSize: 92, lineHeight: 1.05, textAlign: "center", marginTop: 90, padding: "0 50px" }}>O CRISTAL VERDE VAI SALVAR VOCÊS</div>
          <div style={{ fontFamily: "Georgia, serif", color: "#7a5a3a", fontSize: 34, textAlign: "center", marginTop: 900, padding: "0 70px", lineHeight: 1.3 }}>letras miúdas:</div>
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: red > 0 ? "#c8201a" : "#7a5a3a", fontSize: 40 + 36 * red, textAlign: "center", marginTop: 20, padding: "0 50px", lineHeight: 1.1 }}>...E VAI APAGAR O REINO QUE TEM ELE AGORA</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
// ================= etiquetas (D3) =================
const TAGS: { t: number; e: number; txt: string; c: string }[] = [
  { t: L[2] + 0.2, e: L[3], txt: "REI HÁ 3 SEMANAS", c: "#ffd21f" },
  { t: W(13, 4), e: L[15], txt: "TEMPO: CONGELADO", c: "#7ad0ff" },
  { t: W(15, 7), e: L[16], txt: "3.000 °C", c: "#ff6a1a" },
  { t: W(18, 3), e: W(18, 7), txt: "20 MINUTOS", c: "#3fd16b" },
  { t: L[28], e: L[29], txt: "REI TÉO ✝", c: "#c8c8d4" },
  { t: L[34], e: W(34, 8), txt: "1 ANO DEPOIS", c: "#ffd21f" },
];
const Tags: React.FC<{ t: number }> = ({ t }) => {
  const k = TAGS.find((x) => t >= x.t && t < x.e);
  if (!k) return null;
  const s = t - k.t;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ marginTop: 170, fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: "#fff", background: "rgba(10,10,16,0.8)", border: `6px solid ${k.c}`, borderRadius: 20, padding: "10px 30px", transform: `scale(${1 + 0.25 * (1 - smooth(s, 0, 0.2))})` }}>{k.txt}</div>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0e1530", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 66, color: "#3aff8a" }}>O REI DO</div>
      <div style={{ fontSize: 110, color: "#3aff8a", lineHeight: 1 }}>CRISTAL VERDE</div>
      <div style={{ fontSize: 64, marginTop: 70, color: "#ffd21f" }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);

// ================= legenda: UMA palavra por vez =================
const HOT = /heróis|reino|funeral|rei|castelo|cristal|verde|lua|casas|céu|apagado|sol|profecia|baixo|povo|relógio|tempo|reunião|gigante|lava|abraço|graus|inverno|espelho|raio|vinte|rápido|tapete|avó|venci|crianças|vela|escuro|mundos|coroa|subi|explosão|estátua|sopa|janela|semente|caí|nuvens|telhado|prato|gelada|festa|melhor|molhado|atrasado/i;
const DANGER = /apagar|apagado|funeral|chorou|explosão|caí|escuro/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, "").replace(/^\.+|\.+$/g, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

export const Rei: React.FC<{ at?: number }> = ({ at }) => {
  const cf = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = at ?? cf / 30;
  const frame = Math.floor(t * 30);
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(t, mouth);
  const s3 = shot.kind === "3d" ? (shot as S3) : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {s3 ? (
        <ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
          <Sky c={s3.sky ?? DUSK} fog={s3.fog ?? [60, 260]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : shot.kind === "scroll" ? (
        <ScrollShot t={(shot as SP).t} />
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />}
      {shot.kind !== "end" && <Tags t={t} />}
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa: Téo rei com o cristal brilhando atrás, heróis de costas
export const ReiCapa: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c={DUSK} fog={[70, 320]} />
      <CamRig cam={{ pos: [0, 3.3, -0.5], look: [0, 3.3, -10], fov: 40 }} />
      <Kingdom t={0} />
      <Sun at={[0, 0, -6]} c="#ffb880" i={1.8} hemi={["#9ab0e0", "#2a2030", 1.05]} span={30} />
      <C look={REI} pos={[0, 0, -10]} rotY={0} expr="determined" />
      <Glow p={[0, 4, -13]} s={10} c="#4aff8a" o={0.5} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 470 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, textAlign: "center", textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", lineHeight: 1.0 }}>
        <div style={{ fontSize: 96, color: "#fff" }}>O REI DO</div>
        <div style={{ fontSize: 128, color: "#3aff8a" }}>CRISTAL VERDE</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// versão EDIT (dono, 22/12/2026): só os trechos de rei_edit.json, 1,07x, com a tela pulsando na batida da música
export const REI_EDIT_FRAMES = Math.round(edit.fim * 30);
export const ReiEdit: React.FC = () => {
  const f = useCurrentFrame() / 30;
  let sg = edit.segs[0];
  for (const x of edit.segs) if (f + 1e-4 >= x.f) sg = x;
  const at = Math.min(sg.b - 0.001, sg.a + (f - sg.f) * edit.v);
  let p = 0, h = 0, sh = 0;
  for (const [b, g] of edit.beats as [number, number][]) if (f >= b - 0.01 && f < b + 0.4) p = Math.max(p, g * Math.exp(-(f - b) / 0.09));
  for (const b of edit.hits) if (f >= b - 0.01 && f < b + 0.6) { h = Math.max(h, Math.exp(-(f - b) / 0.07)); sh = Math.exp(-(f - b) / 0.16); }
  const z = 1 + 0.035 * p + 0.09 * h + 0.02 * sh;
  return (
    <AbsoluteFill style={{ background: "black", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 95) * 9 * sh}px, ${Math.cos(f * 83) * 9 * sh}px) scale(${z})` }}><Rei at={at} /></AbsoluteFill>
      {h > 0.02 && f > 0.2 && <AbsoluteFill style={{ background: `rgba(255,255,255,${0.4 * h})` }} />}
    </AbsoluteFill>
  );
};
