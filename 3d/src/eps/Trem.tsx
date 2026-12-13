// "Nessa cidade, a nota decide o seu vagão" — MODELO 2 (CharR6, luz de cinema, sombras). 13/12/2026.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./trem_timing.json";
import amp from "./trem_amp.json";
import {
  Cam, smooth, glide, cu, shake, B, Label, Glow, C, BIA, VICENTE, DONA, VIZ1, VIZ2, VIZ3, VIZ4, ROUPAO, ROUPAO2,
  Paper, provaTex, versoTex, manualTex, Wagon, WL, WW, WH, READER, CORD, HATCH, WIN_Y, hand, Duct, Cabin, TrainExt, Land, wagonX, TL, Sky, CamRig, Key, Duck, Sandwich, canvasTex,
} from "./trem_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const TREM_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
const V3 = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];

type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number] };
type SM = { kind: "map"; t: number };
type S2 = { kind: "end"; t: number };
type Shot = S3 | SM | S2;

const planoTex = () =>
  canvasTex("plano", 512, 360, (g) => {
    g.fillStyle = "#2a4a3a"; g.fillRect(0, 0, 512, 360);
    g.fillStyle = "#f4f0e6"; g.font = "900 44px Montserrat, sans-serif"; g.textAlign = "left";
    g.textAlign = "center";
    g.font = "900 64px Montserrat, sans-serif"; g.fillText("NOTA 10", 256, 90);
    g.fillText("= PERTO", 256, 170);
    g.fillStyle = "#ffd21f"; g.fillText("= LÊ PRA MIM", 256, 250);
    g.fillStyle = "#ff6a5a"; g.font = "900 44px Montserrat, sans-serif"; g.fillText("(NINGUÉM BATEU)", 256, 325);
  });

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R | SM][] = [];
  const add = (a: number, f: (lt: number) => R | SM) => list.push([a, f]);
  const DARK = "#07080c";
  const EXT = "#f0a870";
  const TP = V3(0, 0, 2.5);
  const LOCO = wagonX(1) + TL;
  const RD = READER;
  const extNode = (lit = 1, v = 30, praia = false, steam = 0, sun = true) => <><TrainExt t={t} lit={lit} steam={steam} /><Land t={t} v={v} praia={praia} /><directionalLight position={[40, 60, 30]} intensity={2.0} color="#ffd8a8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-170} shadow-camera-right={170} shadow-camera-top={170} shadow-camera-bottom={-170} shadow-camera-far={400} /><hemisphereLight args={["#ffd0a0", "#2a3a2a", 1.0]} />{sun && <Glow p={[wagonX(6), 30, -160]} s={90} c="#ffd08a" o={0.8} />}</>;
  const fundao = (o: Partial<React.ComponentProps<typeof Wagon>> = {}) => <Wagon n={12} kind="fundao" t={t} {...o} />;
  const w11 = (o: Partial<React.ComponentProps<typeof Wagon>> = {}) => <Wagon n={11} kind="fundao" t={t} {...o} />;
  const luxo = (o: Partial<React.ComponentProps<typeof Wagon>> = {}) => <Wagon n={1} kind="luxo" t={t} {...o} />;
  const paperCam = (lt: number, z: number, y = 1.6) => glide(lt, 1.2, [0.1, y + 0.1, z + 2.7], [0.1, y + 0.1, z + 2.3], [0.1, y, z], [0.1, y, z], 32);
  const readerCam = (lt: number, a = 0) => glide(lt, 0.8, [1.2 - a, 3.0, -WL + 5.4], [1.2 - a, 2.9, -WL + 4.6], [1.0 - a, 2.4, -WL], [1.0 - a, 2.4, -WL], 44);

  // ---------- 0/1: gancho — o trem inteiro no fim de tarde (escala de mundo)
  add(0, (lt) => ({ sky: EXT, fog: [80, 420], cam: glide(lt, 1.6, [wagonX(9), 26, 48], [wagonX(6), 15, 33], [wagonX(6), 2, 0], [wagonX(4), 3, 0], 50), node: extNode() }));
  add(W(1, 3), (lt) => ({ sky: EXT, fog: [60, 300], cam: glide(lt, 1.0, [wagonX(1) - 10, 4, 12], [wagonX(2) - 4, 4.4, 11], [wagonX(1), 3, 0], [wagonX(2), 3, 0], 48), node: extNode() }));
  // ---------- 2: minha melhor amiga caiu pro último
  const BF = V3(0.6, 0, 0);
  add(L[2], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.3, BF, 0.25, 1.8, 3.0, 38), node: <>{fundao({ dark: 0.3 })}<C look={BIA} pos={BF} rotY={0.2} expr="worried" idle={t} armR={-1.1} /><Paper p={hand(BF, 0.2)} r={[-0.2, 0.2, 0]} tex={provaTex("4,5", "#d8282a", true)} s={0.9} /><Key at={BF} b={0.2} warm="#ffb070" /></> }));
  add(W(2, 8), (lt) => ({ sky: DARK, fog: [14, 50], cam: paperCam(lt, 1.6), node: <>{fundao({ dark: 0.3 })}<Paper p={[0.1, 1.6, 1.6]} r={[0, 0, 0.05]} tex={provaTex("4,5", "#d8282a", true)} s={1.3} /><Key at={[0, 1.6, 1.6]} b={0.3} /></> }));
  // ---------- 3: a cidade é um trem (mapa) / nunca para
  add(L[3], (lt) => ({ kind: "map", t: lt } as SM));
  add(W(3, 8), (lt) => ({ sky: EXT, fog: [60, 300], cam: glide(lt, 1.3, [wagonX(6) + 20, 2.5, 9], [wagonX(6) + 8, 2.6, 8.5], [wagonX(6), 2.5, 0], [wagonX(7), 2.5, 0], 56, shake(t, W(3, 8), 0.03)), node: extNode(1, 60) }));
  // ---------- 4: nota dez = vagão um, piscina, boia de pato
  add(L[4], (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.12)", cam: glide(lt, 1.4, [2.0, 4.6, 11.4], [1.2, 4.4, 10.4], [0, 2.2, -5], [0, 2.0, -5], 54), node: <>{luxo()}<C look={ROUPAO} pos={[-3.0, 0, 4.0]} rotY={0.6} expr="smug" idle={t} /><C look={ROUPAO2} pos={[3.0, 0, 1.0]} rotY={-0.7} expr="happy" idle={t + 1} armR={-1.0} /><Key at={[0, 1, -1]} b={1} /></> }));
  add(W(4, 6), (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.12)", cam: glide(lt, 1.0, [-3.2, 3.6, 3.4], [-2.6, 3.3, 2.7], [0, 0.8, -2], [0, 0.8, -2], 48), node: <>{luxo()}<C look={ROUPAO2} pos={[2.6, 0, -7]} rotY={-0.4} expr="smile" idle={t} /><Key at={[0, 1, -1.5]} b={1} /></> }));
  add(W(4, 8), (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.12)", cam: glide(lt, 1.0, [3.4, 3.0, 2.4], [3.0, 2.8, 1.8], [0.55, 0.9, -1.75], [0.55, 0.9, -1.75], 42), node: <>{luxo()}<Key at={[0.5, 0.9, -1.7]} b={1} /></> }));
  // ---------- 5: fundão
  add(L[5], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.4, [0.6, 4.6, 10.8], [0.3, 4.4, 9.8], [0, 2.4, -5], [0, 2.2, -6], 54), node: <>{fundao({ dark: 0.35 })}<C look={VIZ1} pos={[-0.9, 0, 3.0]} rotY={0.3} expr="worried" idle={t} /><C look={VIZ3} pos={[1.2, 0, -2.5]} rotY={-0.3} expr="neutral" idle={t + 2} /><Key at={[0, 1, 1]} b={0.15} warm="#ff9a50" /></> }));
  add(W(5, 5), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.0, [-0.2, 3.7, 0.6], [-0.8, 3.6, -0.2], [-WW, 3.2, -2.7], [-WW, 3.2, -2.7], 50), node: <>{fundao({ dark: 0.35 })}<C look={VIZ2} pos={[-2.5, 0, -3.6]} rotY={-1.3} expr="angry" idle={t} armR={-1.6 + Math.sin(t * 9) * 0.25} armL={-1.6 + Math.sin(t * 9 + 1) * 0.25} /><Key at={[-2.5, 2.5, -2.7]} b={0.15} warm="#ff9a50" /></> }));
  add(W(5, 7), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 0.8, [0.9, 2.4, 2.2], [0.7, 2.2, 1.8], [0, 1.0, 0], [0, 1.0, 0], 38), node: <>{fundao({ dark: 0.35 })}<B s={[1.6, 0.1, 1.2]} p={[0, 0.85, 0]} c="#6a4a2a" /><B s={[0.15, 0.85, 0.15]} p={[0, 0.42, 0]} c="#3a2a1a" /><Sandwich p={[0, 0.92, 0]} /><Key at={[0, 1, 0]} b={0.2} warm="#ffb070" /></> }));
  add(W(5, 10), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.0, [0, 4.2, 10.6], [0, 4.2, 9.6], [0, 2.2, 0], [0, 2.2, 0], 52), node: <>{fundao({ dark: 0.35 })}{[[-1.4, 2.6, VIZ1], [0.6, 1.0, VIZ3], [1.6, 4.0, VIZ4], [-0.6, -2.0, VIZ2]].map(([x, z, lk], i) => <C key={i} look={lk as typeof VIZ1} pos={[x as number, 0, z as number]} rotY={Math.sin(t * 4 + i) * 0.4} expr="happy" idle={t} armR={-2.6 + Math.sin(t * 8 + i) * 0.5} armL={-2.6 + Math.sin(t * 8 + i + 2) * 0.5} bob={Math.abs(Math.sin(t * 8 + i)) * 0.15} />)}<Key at={[0, 1, 1]} b={0.2} warm="#ff9a50" /></> }));
  // ---------- 6: por que ninguém vai pra frente? porta com crachá
  add(L[6], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.4, [2.0, 4.4, -WL + 9], [1.6, 4.3, -WL + 7.5], [0.3, 2.6, -WL], [0.3, 2.4, -WL], 50), node: <>{fundao({ dark: 0.3 })}<C look={VIZ3} pos={[0.3, 0, -WL + 2.6]} rotY={Math.PI} expr="worried" idle={t} armR={-1.3} /><Key at={[0, 2, -WL + 1]} b={0.2} from={[2, 3, 6]} /></> }));
  add(W(6, 6), (lt) => ({ sky: DARK, fog: [14, 50], cam: readerCam(lt), node: <>{fundao({ dark: 0.3, led: t > W(6, 12) ? "red" : "off" })}<Key at={RD} b={0.25} from={[0, 1, 4]} /></> }));
  // ---------- 7: pra fora? só com o trem parado
  add(L[7], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.2, [1.0, 2.3, -0.6], [0.6, 2.1, -1.2], [-WW, 1.6, -2.7], [-WW, 1.6, -2.7], 46), node: <>{fundao({ dark: 0.3 })}<Label p={[-WW + 0.16, 1.75, -2.7]} rotY={Math.PI / 2} txt="SÓ ABRE" bg="#d8201a" fg="#fff" s={[1.1, 0.38]} size={110} glow /><Label p={[-WW + 0.16, 1.3, -2.7]} rotY={Math.PI / 2} txt="PARADO" bg="#d8201a" fg="#fff" s={[1.1, 0.38]} size={110} glow /><Key at={[-3, 1.5, -2.7]} b={0.2} from={[3, 2, 3]} /></> }));
  add(W(7, 8), (lt) => ({ sky: EXT, fog: [60, 300], cam: glide(lt, 1.0, [wagonX(11) - 6, 1.4, 7], [wagonX(11) - 2, 1.6, 6.5], [wagonX(11) + 4, 2.6, 0], [wagonX(11) + 6, 2.6, 0], 60, shake(t, W(7, 8), 0.04)), node: extNode(1, 70) }));
  // ---------- 8: eu tirei cinco — vagão onze
  add(L[8], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.3, TP, -0.2, 1.8, 3.0, 38), node: <>{w11({ dark: 0.2 })}<C look={TEO_R6} pos={TP} rotY={-0.1} expr="smile" idle={t} armR={-1.1} /><Paper p={hand(TP, -0.1)} r={[-0.2, -0.1, 0]} tex={provaTex("5,0", "#2f6db3")} s={0.9} /><Key at={TP} b={0.3} /></> }));
  add(W(8, 4), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.0, [0.4, 3.4, -3.2], [0.2, 3.6, -1.8], [0, 4.6, WL], [0, 4.8, WL], 50), node: <>{w11({ dark: 0.2 })}<C look={TEO_R6} pos={[0.8, 0, 4.0]} rotY={Math.PI} expr="smile" idle={t} /><C look={VIZ4} pos={[-1.6, 0, 6.5]} rotY={Math.PI - 0.4} expr="neutral" idle={t + 1} /><Key at={[0, 2, 4]} b={0.3} from={[0, 4, -6]} /></> }));
  // ---------- 9: a Bia tirou 4,5; a letra dela
  add(L[9], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.2, [-1.2, 4.0, 7.4], [-0.8, 3.9, 6.4], [0.6, 2.6, 0], [0.6, 2.6, 0], 46), node: <>{fundao({ dark: 0.3 })}<C look={BIA} pos={BF} rotY={0.4} expr="smile" idle={t} armR={-1.1} /><Paper p={hand(BF, 0.4)} r={[-0.2, 0.4, 0]} tex={provaTex("4,5", "#d8282a", true)} s={0.9} /><Key at={BF} b={0.25} /></> }));
  add(W(9, 6), (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.0, BF, 0.1, 1.2, 3.3, 34), node: <>{fundao({ dark: 0.3 })}<C look={BIA} pos={BF} rotY={0.1} expr="smug" idle={t} /><Key at={BF} b={0.25} /></> }));
  add(W(9, 9), (lt) => ({ sky: DARK, fog: [14, 50], cam: paperCam(lt, 1.6), node: <>{fundao({ dark: 0.3 })}<Paper p={[0.1, 1.6, 1.6]} r={[0, 0, -0.04]} tex={provaTex("4,5", "#d8282a", true)} s={1.3} /><Key at={[0, 1.6, 1.6]} b={0.3} /></> }));
  // ---------- 10: Bia — menos mil pontos de aura
  add(L[10], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.4, BF, -0.15, 1.1, 3.3, 34), node: <>{fundao({ dark: 0.3 })}<C look={BIA} pos={BF} expr="cry" mouth={say(10)} idle={t} armR={-0.6} armL={-0.6} /><Key at={BF} b={0.25} /></> }));
  // ---------- 11: só pela janelinha
  add(L[11], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.4, [2.4, 4.6, -WL + 8.0], [2.0, 4.5, -WL + 6.8], [-0.2, 3.4, -WL], [-0.2, 3.3, -WL], 46), node: <>{fundao({ dark: 0.3 })}<C look={TEO_R6} pos={[0.2, 0, -WL + 1.8]} rotY={Math.PI} expr="worried" idle={t} armR={-2.2} /><Key at={[0, 2, -WL + 1]} b={0.25} from={[2, 3, 6]} /></> }));
  add(W(11, 6), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.2, [0.05, WIN_Y + 0.05, -WL + 2.8], [0.05, WIN_Y + 0.05, -WL + 2.2], [0, WIN_Y, -WL - 1], [0, WIN_Y, -WL - 1], 36), node: <>{fundao({ dark: 0.3 })}<group position={[0, 0, -WL - 0.75]}><C look={BIA} pos={[0, WIN_Y - 3.3, 0]} expr="cry" idle={t} armR={-2.1} /><pointLight position={[0, WIN_Y, 0.6]} intensity={6} distance={3} color="#ffb070" /></group><Key at={[0, WIN_Y, -WL]} b={0.3} from={[1, 1, 4]} /></> }));
  // ---------- 12: coisas estranhas
  add(L[12], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.0, TP, 0.3, 1.6, 3.2, 36), node: <>{w11({ dark: 0.55 })}<C look={TEO_R6} pos={TP} rotY={0.3} expr="determined" idle={t} /><Key at={TP} b={0.05} k={0.7} warm="#8a9ae0" /></> }));
  // ---------- 13: ninguém viu o maquinista / provas pelo buraco no teto
  add(L[13], (lt) => ({ sky: "#c88a7a", fog: [40, 200], cam: glide(lt, 1.4, [LOCO - 4, 3.4, 15], [LOCO - 1, 3.6, 12.5], [LOCO, 3.2, 0], [LOCO, 3.4, 0], 46), node: extNode(1, 30) }));
  add(W(13, 6), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.2, [-1.0, 2.6, 9.6], [-1.2, 2.8, 8.8], [HATCH[0], WH - 0.6, HATCH[2]], [HATCH[0], WH - 0.8, HATCH[2]], 50), node: <>{w11({ dark: 0.3 })}{[0, 1, 2].map((k) => { const y = WH - ((lt * 2.4 + k * 1.1) % 5.0); return <Paper key={k} p={[HATCH[0] + Math.sin(k * 2 + lt * 3) * 0.4, y, HATCH[2] + k * 0.2]} r={[1.2 + Math.sin(lt * 4 + k), lt * 2 + k, 0.3]} tex={provaTex(["7,5", "5,0", "9,0"][k], "#2f6db3")} s={0.9} />; })}<Key at={[HATCH[0], 3, HATCH[2]]} b={0.3} from={[3, -1, 4]} /></> }));
  // ---------- 14: o carimbo no verso
  add(L[14], (lt) => ({ sky: DARK, fog: [14, 50], cam: { ...paperCam(lt, 1.6), roll: shake(t, W(14, 6), 0.03) }, node: <>{w11({ dark: 0.3 })}<Paper p={[0.1, 1.6, 1.6]} r={[0, 0, 0.04]} tex={t < W(14, 6) ? provaTex("5,0", "#2f6db3") : versoTex()} s={1.3} /><Key at={[0, 1.6, 1.6]} b={0.3} /></> }));
  add(W(14, 7), (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.0, TP, -0.25, 1.8, 3.0, 38), node: <>{w11({ dark: 0.3 })}<C look={TEO_R6} pos={TP} rotY={-0.2} expr="shocked" idle={t} armR={-1.1} /><Paper p={hand(TP, -0.2)} r={[-0.2, -0.2, 0]} tex={versoTex()} s={0.9} /><Key at={TP} b={0.3} /></> }));
  // ---------- 15: corda vermelha / não puxe
  add(L[15], (lt) => ({ sky: DARK, fog: [14, 70], cam: glide(lt, 1.6, [CORD.x - 1.4, CORD.y - 0.7, WL - 0.8], [CORD.x - 1.1, CORD.y - 0.6, WL - 2.4], [CORD.x, CORD.y - 0.4, -WL], [CORD.x, CORD.y - 0.4, -WL], 52), node: <>{w11({ dark: 0.2 })}<Key at={[1, 3, 0]} b={0.3} /></> }));
  add(W(15, 8), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.0, [CORD.x - 4.4, CORD.signY - 0.4, CORD.signZ + 0.8], [CORD.x - 4.0, CORD.signY - 0.3, CORD.signZ + 0.5], [CORD.x, CORD.signY, CORD.signZ], [CORD.x, CORD.signY, CORD.signZ], 38), node: <>{w11({ dark: 0.2 })}<Key at={[CORD.x, CORD.signY, CORD.signZ]} b={0.3} from={[-3, 0, 2]} /></> }));
  // ---------- 16-18: tentei a porta — vermelho. claro.
  add(L[16], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.2, [2.8, 4.6, -WL + 8.5], [2.4, 4.5, -WL + 7.2], [0.8, 2.8, -WL], [1.0, 2.7, -WL], 46), node: <>{w11({ dark: 0.2 })}<C look={TEO_R6} pos={[0.6, 0, -WL + 1.8]} rotY={Math.PI - 0.2} expr="determined" idle={t} armR={-1.5} /><Key at={[0.5, 2, -WL + 1]} b={0.3} from={[2, 3, 6]} /></> }));
  add(L[17], (lt) => ({ sky: DARK, fog: [14, 50], flash: lt < 0.12 ? 0.25 : 0, glow: "rgba(255,40,30,0.25)", cam: { ...readerCam(lt), roll: shake(t, L[17], 0.05) }, node: <>{w11({ dark: 0.2, led: "red" })}<Key at={RD} b={0.15} from={[0, 1, 4]} warm="#ff6a5a" /></> }));
  add(L[18], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.2, [0.6, 0, -WL + 1.8], -0.2, 1.2, 3.3, 34), node: <>{w11({ dark: 0.2, led: "red" })}<C look={TEO_R6} pos={[0.6, 0, -WL + 1.8]} rotY={-0.2} expr="neutral" idle={t} /><Key at={[0.6, 2, -WL + 1.8]} b={0.25} from={[2, 3, 5]} /></> }));
  // ---------- 19: você esperaria... eu fui pedir meio ponto
  add(L[19], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.6, [-1.6, 4.4, 10.6], [-0.8, 4.3, 9.4], [0, 2.2, -4], [0, 2.2, -4], 52), node: <>{w11({ dark: 0.25 })}{[[-1.4, 3, VIZ1], [1.6, -0.5, VIZ2], [-1.2, -4.5, VIZ4]].map(([x, z, lk], i) => <C key={i} look={lk as typeof VIZ1} pos={[x as number, 0, z as number]} rotY={i % 2 ? -0.5 : 0.5} expr="neutral" idle={t + i} armR={-1.1} />)}<Key at={[0, 1, 0]} b={0.2} /></> }));
  add(W(19, 5), (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.2, TP, 0.2, 1.6, 3.2, 36), node: <>{w11({ dark: 0.25 })}<C look={TEO_R6} pos={TP} rotY={0.1} expr="determined" mouth={say(19)} idle={t} /><Key at={TP} b={0.3} /></> }));
  // ---------- 20: E isso foi só o começo. (re-gancho, troca de cor)
  add(L[20], (lt) => ({ sky: "#0a1830", fog: [8, 40], flash: lt < 0.1 ? 0.35 : 0, cam: glide(lt, 1.0, [0, 2.6, 5.5], [0, 2.8, 4.4], [0, 2.4, -6], [0, 2.4, -6], 56), node: <><Duct t={t} below="#7ab0ff" /><C look={TEO_R6} pos={[0, 0, -1.5 - lt * 1.5]} rotY={Math.PI} expr="determined" walk={t * 5} /><Key at={[0, 1.5, -1.5]} b={0.15} warm="#7ab0ff" from={[0, 3, 4]} /></> }));
  add(L[20] + 0.85, (lt) => ({ sky: "#0a1830", fog: [8, 40], cam: cu(lt, 0.8, [0, 0, -3.0], Math.PI, 1.6, 3.2, 38), node: <><Duct t={t} below="#7ab0ff" /><C look={TEO_R6} pos={[0, 0, -3.0]} rotY={Math.PI} expr="smug" mouth={say(20)} idle={t} /><Key at={[0, 1.5, -3]} b={0.2} warm="#9ac0ff" from={[0, 3, -4]} /></> }));
  // ---------- 21: duto: dez, nove, oito
  add(W(21, 6), (lt) => ({ sky: "#0a1830", fog: [8, 40], cam: glide(lt, 2.4, [0.4, 4.2, -0.5 - lt * 3], [0.4, 4.2, -9 - lt * 3], [0, 2.4, -6 - lt * 3], [0, 2.4, -14 - lt * 3], 52), node: <><Duct t={t} /><C look={TEO_R6} pos={[0, 0, -3.5 - lt * 4.2]} rotY={Math.PI} expr="determined" walk={t * 5} /><Key at={[0, 1.5, -4 - lt * 4]} b={0.2} from={[0, 3, 4]} /></> }));
  add(W(21, 11), (lt) => ({ sky: "#0a1830", fog: [8, 40], cam: cu(lt, 0.8, [0, 0, -20], Math.PI + 0.15, 1.5, 3.1, 38), node: <><Duct t={t} /><C look={TEO_R6} pos={[0, 0, -20]} rotY={Math.PI} expr="smile" idle={t} /><Key at={[0, 1.5, -20]} b={0.3} from={[0, 3, -4]} /></> }));
  // ---------- 22: no oito — mesma prova, mesmo carimbo
  add(L[22], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.6, [0, WH - 0.6, 8.1], [0, WH - 0.7, 6.1], [0, 1.4, -3], [0, 1.4, -4], 56), node: <><Wagon n={8} kind="biblio" t={t} />{[[-1.0, 3.2, VIZ1, 0.4], [1.2, 1.0, VIZ3, -0.5], [-0.8, -1.6, VIZ2, 0.3], [1.0, -4.0, VIZ4, -0.3]].map(([x, z, lk, r], i) => <group key={i}><C look={lk as typeof VIZ1} pos={[x as number, 0, z as number]} rotY={r as number} expr="neutral" idle={t + i} armR={-1.1} /><Paper p={hand([x as number, 0, z as number], r as number)} r={[-0.3, r as number, 0]} tex={versoTex()} s={0.8} /></group>)}<Key at={[0, 1, 0]} b={0.5} /></> }));
  add(W(22, 8), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.2, [-0.6, 3.4, 6.6], [-0.3, 3.3, 5.8], [0.2, 2.4, 0], [0.2, 2.4, 0], 42), node: <><Wagon n={8} kind="biblio" t={t} />{[[-1.0, 0], [1.2, -0.6]].map(([x, z], i) => <group key={i}><C look={[VIZ3, VIZ1][i]} pos={[x, 0, z]} rotY={0} expr="worried" idle={t + i} armR={-1.1} /><Paper p={hand([x, 0, z])} r={[-0.2, 0, 0]} tex={versoTex()} s={0.85} /></group>)}<Key at={[0, 1.6, 0]} b={0.5} /></> }));
  // ---------- 23: a senhora cochicha (vagão 4)
  const DP = V3(-0.6, 0, 1.0);
  add(L[23], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.4, DP, 0.35, 1.6, 3.2, 36), node: <><Wagon n={4} kind="meio" t={t} /><C look={DONA} pos={DP} rotY={0.3} expr="worried" mouth={say(23)} idle={t} armR={-1.4} /><Key at={DP} b={0.5} /></> }));
  // ---------- 24: cheguei no primeiro
  add(L[24], (lt) => ({ sky: DARK, fog: [16, 60], flash: lt < 0.1 ? 0.4 : 0, glow: "rgba(255,220,140,0.14)", cam: glide(lt, 1.2, [1.0, 4.3, 10.6], [0.6, 4.2, 9.4], [0, 3.0, 3.6], [0, 3.2, 3.6], 46), node: <>{luxo()}<C look={TEO_R6} pos={[0, 0, 3.6]} rotY={0.3} expr="shocked" idle={t} /><Key at={[0, 1, 1]} b={1} /></> }));
  add(W(24, 4), (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.14)", cam: cu(lt, 1.0, [0, 0, 3.6], 0.0, 1.2, 3.3, 34), node: <>{luxo()}<C look={TEO_R6} pos={[0, 0, 3.6]} expr="happy" idle={t} /><Key at={[0, 2, 3.6]} b={1} from={[2, 3, 4]} /></> }));
  // ---------- 25: piscina, massagem, pastel infinito
  add(L[25], (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.14)", cam: glide(lt, 1.0, [3.2, 3.8, 4.8], [2.6, 3.5, 4.0], [0, 1.0, -1.3], [0, 1.0, -1.3], 48), node: <>{luxo()}<C look={ROUPAO} pos={[-0.4, -1.8, -1.6]} rotY={0.5} expr="happy" idle={t} armR={-2.6} armL={-2.6} /><Key at={[0, 1, -1]} b={1} /></> }));
  add(W(25, 1), (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.14)", cam: glide(lt, 0.9, [-1.0, 3.8, 11.4], [-0.6, 3.7, 10.8], [2.6, 2.2, 7.2], [2.6, 2.2, 7.2], 46), node: <>{luxo()}<C look={ROUPAO2} pos={[2.9, 0, 7.2]} rotY={-0.4} expr="happy" idle={t} bob={Math.sin(t * 20) * 0.04} /><Label p={[2.9, 5.0, 7.2]} txt="MASSAGEM" bg="#d8a830" fg="#fff" s={[1.8, 0.45]} size={110} /><Key at={[2.6, 1.5, 7.2]} b={1} /></> }));
  add(W(25, 3), (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.14)", cam: glide(lt, 1.0, [0.6, 3.0, 11.8], [0.8, 2.8, 11.4], [1.6, 1.3, 8.5], [1.6, 1.3, 8.5], 50), node: <>{luxo()}<B s={[1.6, 0.9, 1.2]} p={[1.6, 0.45, 8.5]} c="#d8a830" metal={0.4} />{Array.from({ length: 9 }, (_, i) => <B key={i} s={[0.5, 0.12, 0.3]} p={[1.4 + (i % 3) * 0.2 - 0.2, 1.0 + Math.floor(i / 3) * 0.13, 8.5 + ((i * 7) % 3) * 0.1 - 0.1]} r={[0, i, 0]} c="#e0a050" />)}<Label p={[1.6, 1.6, 9.15]} txt="PASTEL ∞" bg="#b8282a" fg="#ffe9a8" s={[1.2, 0.34]} size={110} glow /><Key at={[1.6, 1, 8.5]} b={1} /></> }));
  add(W(25, 5), (lt) => ({ sky: DARK, fog: [16, 60], glow: "rgba(255,220,140,0.14)", cam: glide(lt, 1.2, [0, 4.0, 11.4], [0, 4.0, 10.4], [0, 2.4, 0], [0, 2.4, 0], 54), node: <>{luxo()}<C look={ROUPAO} pos={[-2.8, 0, 3.0]} rotY={0.4} expr="smug" idle={t} armR={-1.8} /><C look={ROUPAO2} pos={[2.8, 0, 3.0]} rotY={-0.4} expr="happy" idle={t + 1} armR={-2.4} /><Key at={[0, 1, 1]} b={1} /></> }));
  // ---------- 26-28: ninguém batia na porta do maquinista; eu bati; toc toc
  add(L[26], (lt) => ({ sky: DARK, fog: [16, 60], cam: glide(lt, 1.6, [-1.2, 3.4, -WL + 6.5], [-0.8, 3.2, -WL + 5.0], [0, 2.8, -WL], [0, 2.8, -WL], 46), node: <>{luxo()}{[[-0.6, 3.6], [0.7, 4.0]].map(([x, y], i) => <B key={i} s={[0.9, 0.02, 0.02]} p={[x, y, -WL + 0.36]} r={[0, 0, 0.6 - i * 1.2]} c="#e8e8e8" cast={false} />)}<Label p={[0, 1.3, -WL + 0.36]} txt="NÃO BATA?" bg="#f4f0e6" fg="#b8282a" s={[1.3, 0.3]} size={100} /><Key at={[0, 2, -WL + 1]} b={0.7} from={[2, 2, 5]} /></> }));
  add(L[27], (lt) => ({ sky: DARK, fog: [16, 60], cam: glide(lt, 1.0, [3.0, 4.6, -WL + 8.5], [2.6, 4.5, -WL + 7.2], [0, 2.8, -WL], [0, 2.8, -WL], 46), node: <>{luxo()}<C look={TEO_R6} pos={[0.1, 0, -WL + 1.8]} rotY={Math.PI} expr="determined" idle={t} armR={lt < 0.3 ? -1.4 : -2.2 + Math.abs(Math.sin(lt * 14)) * 0.6} /><Key at={[0, 2, -WL + 1]} b={0.7} from={[2, 2, 5]} /></> }));
  add(L[28], (lt) => ({ sky: DARK, fog: [16, 60], cam: { ...glide(lt, 0.6, [0.2, 3.0, -WL + 4.8], [0.2, 3.0, -WL + 4.2], [0, 2.8, -WL], [0, 2.8, -WL], 40), roll: shake(t, L[28], 0.04) + shake(t, L[28] + 0.3, 0.04) }, node: <>{luxo()}<Label p={[0.1, 3.0, -WL + 0.38]} txt="TOC TOC" bg="#ffd21f" fg="#111" s={[1.1, 0.34]} size={110} glow /><Key at={[0, 2, -WL + 1]} b={0.7} from={[2, 2, 5]} /></> }));
  // ---------- 29-30: vovô tremendo com o caderno
  const VP = V3(0.8, 0, -3.2);
  const cab = (o: Partial<React.ComponentProps<typeof Cabin>> = {}) => <Cabin t={t} {...o} />;
  add(L[29], (lt) => ({ sky: DARK, fog: [14, 50], flash: lt < 0.08 ? 0.3 : 0, cam: glide(lt, 1.4, [-1.6, 4.0, 3.6], [-1.2, 3.9, 2.8], [0.4, 2.6, -3], [0.4, 2.6, -3], 54), node: <>{cab({ open: 1 })}<C look={VICENTE} pos={VP} rotY={0.4} expr="worried" idle={t} armR={-1.1} bob={Math.sin(t * 40) * 0.02} /><Key at={VP} b={0.8} warm="#fff0e0" from={[-1.5, 3, 5]} /></> }));
  add(W(29, 5), (lt) => ({ sky: DARK, fog: [14, 50], cam: { ...cu(lt, 1.0, VP, 0.2, 1.6, 3.1, 36), roll: Math.sin(t * 40) * 0.006 }, node: <>{cab()}<C look={VICENTE} pos={VP} rotY={0.1} expr="worried" idle={t} armR={-1.1} bob={Math.sin(t * 40) * 0.02} /><mesh position={hand(VP, 0.1)} rotation={[-0.2, 0.1, 0]}><planeGeometry args={[0.9, 0.68]} /><meshStandardMaterial map={manualTex(false)} side={THREE.DoubleSide} /></mesh><Key at={VP} b={0.8} warm="#fff0e0" from={[-1.5, 3, 5]} /></> }));
  add(L[30], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.4, VP, -0.1, 1.1, 3.3, 34), node: <>{cab()}<C look={VICENTE} pos={VP} rotY={0} expr="happy" mouth={say(30)} idle={t} armR={-1.6} armL={-1.6} /><Key at={VP} b={0.8} warm="#fff0e0" from={[-1.5, 3, 5]} /></> }));
  // ---------- 31: o manual do freio, letra feia
  add(L[31], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.2, [0.1, 2.0, 1.9], [0.1, 2.0, 1.6], [0.1, 2.0, 0], [0.1, 2.0, 0], 40), node: <>{cab()}<mesh position={[0.1, 2.0, 0]}><planeGeometry args={[1.4, 1.05]} /><meshStandardMaterial map={manualTex(t >= W(31, 4))} side={THREE.DoubleSide} /></mesh><Key at={[0.1, 2, 0]} b={0.5} from={[1, 2, 3]} /></> }));
  add(W(31, 9), (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.0, [-0.4, 0, -2.4], 0.4, 1.2, 3.3, 34), node: <>{cab()}<C look={TEO_R6} pos={[-0.4, 0, -2.4]} rotY={0.3} expr="shocked" idle={t} /><Key at={[-0.4, 2, -0.8]} b={0.45} warm="#e8e0ff" from={[3, 3, 4]} /></> }));
  // ---------- 32: o plano dele (quadro na parede)
  add(L[32], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.4, [0.9, 3.8, 1.6], [0.5, 3.8, 1.2], [-4.1, 3.8, 0.7], [-4.1, 3.8, 0.7], 46), node: <>{cab()}<mesh position={[-4.12, 3.78, 0.7]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.1, 1.48]} /><meshStandardMaterial map={planoTex()} /></mesh><C look={VICENTE} pos={[-2.4, 0, 2.6]} rotY={-1.3} expr="smile" idle={t} armR={-1.8} /><Key at={[-3.6, 3.6, 0.7]} b={0.5} from={[3, 2, 2]} /></> }));
  add(W(32, 7), (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 0.9, [-2.2, 0, 1.0], 1.1, 1.1, 3.3, 34), node: <>{cab()}<C look={VICENTE} pos={[-2.2, 0, 1.0]} rotY={0.9} expr="smile" idle={t} armR={-2.0} /><Key at={[-2.2, 2, 1.0]} b={0.8} from={[2, 2, 4]} /></> }));
  // ---------- 33: mas ninguém nunca leu
  add(L[33], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.1, VP, 0.2, 1.1, 3.3, 34), node: <>{cab()}<C look={VICENTE} pos={VP} rotY={0.1} expr="cry" idle={t} /><Key at={VP} b={0.35} warm="#b0b8f0" from={[-1.5, 3, 5]} /></> }));
  // ---------- 34: VIRADA — a nota nunca foi prêmio (flash branco)
  add(L[34], (lt) => ({ sky: "#fff4e0", fog: [14, 60], flash: Math.max(0, 0.9 - lt * 7), glow: "rgba(255,240,200,0.18)", cam: cu(lt, 1.6, [-0.4, 0, -2.4], 0.0, 1.2, 3.3, 34), node: <>{cab()}<C look={TEO_R6} pos={[-0.4, 0, -2.4]} expr="shocked" idle={t} /><Key at={[-0.4, 2, -0.8]} b={1} from={[2, 3, 4]} /></> }));
  add(W(34, 6), (lt) => ({ sky: DARK, fog: [14, 50], glow: "rgba(255,240,200,0.12)", cam: paperCam(lt, 1.6), node: <>{w11({ dark: 0.1 })}<Paper p={[0.1, 1.6, 1.6]} r={[0, 0, 0.04]} tex={versoTex()} s={1.3} /><Glow p={[0.1, 1.6, 1.5]} s={2.4} c="#fff0c0" o={0.5} /><Key at={[0, 1.6, 1.6]} b={0.6} /></> }));
  // ---------- 35: eu sabia quem entende letra feia
  add(L[35], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.2, [-0.4, 0, -2.4], -0.3, 1.4, 3.2, 36), node: <>{cab()}<C look={TEO_R6} pos={[-0.4, 0, -2.4]} rotY={-0.2} expr="smug" mouth={say(35)} idle={t} /><Key at={[-0.4, 2, -0.8]} b={0.5} from={[2, 3, 4]} /></> }));
  // ---------- 36: abriu todas as portas; a Bia correu
  add(L[36], (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.0, [-0.6, 3.8, 1.2], [-0.2, 3.7, 0.4], [1.8, 2.2, -4.8], [1.8, 2.2, -4.8], 46), node: <>{cab()}<C look={VICENTE} pos={[1.2, 0, -2.6]} rotY={Math.PI - 0.3} expr="determined" idle={t} armR={-1.6} /><Glow p={[2.0, 2.4, -5.0]} s={1.6} c="#3aff7a" /><Key at={[1, 1.6, -3]} b={0.5} from={[-2, 3, 4]} /></> }));
  add(W(36, 3), (lt) => ({ sky: DARK, fog: [14, 50], cam: readerCam(lt), node: <>{w11({ led: "green", doorOpen: smooth(lt, 0.2, 0.7) })}<Key at={RD} b={0.4} from={[0, 1, 4]} warm="#a0ffc0" /></> }));
  add(W(36, 6), (lt) => ({ sky: DARK, fog: [14, 60], cam: glide(lt, 2.0, [0.8, 4.2, -WL + 3], [0.8, 4.2, -WL + 1.8], [0, 2.8, 4], [0, 2.8, 2], 50), node: <>{fundao({ dark: 0.2, led: "green", doorOpen: 1 })}<C look={BIA} pos={[0, 0, 6 - lt * 3.4]} rotY={Math.PI} expr="happy" walk={t * 9} /><Key at={[0, 2, 2]} b={0.4} from={[0, 3, -6]} /></> }));
  add(W(36, 11), (lt) => ({ sky: DARK, fog: [14, 60], glow: "rgba(255,220,140,0.1)", cam: glide(lt, 1.2, [-1.2, 3.0, -9.5], [-1.6, 3.1, -10.6], [-3.2, 2.8, 2], [-3.2, 2.8, 0], 56), node: <>{luxo({ doorOpen: 1, led: "green" })}<C look={BIA} pos={[-3.2, 0, 6 - lt * 6]} rotY={Math.PI} expr="happy" walk={t * 9} /><C look={ROUPAO} pos={[2.6, 0, -7]} rotY={-0.8} expr="shocked" idle={t} /><Key at={[-2, 2, 2]} b={0.8} from={[0, 3, -6]} /></> }));
  // ---------- 37: Bia lê: todo mundo puxa a corda junto
  const BC = V3(-0.6, 0, -2.8);
  add(L[37], (lt) => ({ sky: DARK, fog: [14, 50], cam: cu(lt, 1.3, BC, 0.25, 1.5, 3.1, 36), node: <>{cab()}<C look={BIA} pos={BC} rotY={0.2} expr="smug" mouth={say(37)} idle={t} armR={-1.1} /><mesh position={hand(BC, 0.2)} rotation={[-0.2, 0.2, 0]}><planeGeometry args={[0.9, 0.68]} /><meshStandardMaterial map={manualTex(true)} side={THREE.DoubleSide} /></mesh><Key at={BC} b={0.5} warm="#e8e0ff" from={[3, 3, 4]} /></> }));
  add(W(37, 3), (lt) => ({ sky: DARK, fog: [14, 50], cam: glide(lt, 1.0, [1.4, 4.6, 3.6], [1.0, 4.5, 3.0], [-0.2, 2.4, -1.2], [-0.2, 2.4, -1.2], 50), node: <>{cab()}<C look={BIA} pos={BC} rotY={0.4} expr="happy" mouth={say(37)} idle={t} armR={-2.4} /><C look={VICENTE} pos={[1.6, 0, -2.2]} rotY={-0.5} expr="shocked" idle={t + 1} /><C look={TEO_R6} pos={[-2.6, 0, 0.4]} rotY={0.6} expr="happy" idle={t + 2} /><Key at={[-0.4, 2, -1]} b={0.5} warm="#e8e0ff" from={[3, 3, 4]} /></> }));
  // ---------- 38: doze vagões puxaram juntos
  const pull = (lt: number) => 0.5 + 0.5 * Math.sin(lt * 7);
  add(L[38], (lt) => ({ sky: DARK, fog: [14, 60], cam: glide(lt, 1.2, [-1.6, 4.0, 10.4], [-1.0, 3.9, 9.2], [1.6, 4.0, -3], [1.6, 4.0, -3], 52), node: <><Wagon n={6} kind="meio" t={t} pulled={pull(lt)} />{[6, 2.5, -1].map((z, i) => <C key={i} look={[ROUPAO, ROUPAO2, VIZ2][i]} pos={[1.4, 0, z]} rotY={-1.4} expr="determined" idle={t} armR={-2.8 + pull(lt) * 0.4} armL={-2.8 + pull(lt) * 0.4} />)}<Key at={[1, 2, 1]} b={0.7} /></> }));
  add(W(38, 3), (lt) => ({ sky: DARK, fog: [14, 60], cam: glide(lt, 1.0, [-1.4, 3.8, 10.2], [-0.9, 3.8, 9.2], [1.6, 4.0, -3], [1.6, 4.0, -3], 52), node: <>{fundao({ pulled: pull(lt), dark: 0.2 })}{[5, 1.5, -2, -5.5].map((z, i) => <C key={i} look={[VIZ1, VIZ3, VIZ4, TEO_R6][i]} pos={[1.2, 0, z]} rotY={-1.4} expr="determined" idle={t} armR={-2.8 + pull(lt) * 0.4} armL={-2.8 + pull(lt) * 0.4} />)}<Key at={[1, 2, 1]} b={0.4} warm="#ff9a50" /></> }));
  // ---------- 39-40: o trem parou, bem na praia; apito
  add(L[39], (lt) => ({ sky: "#ffcf9a", fog: [60, 300], cam: { ...glide(lt, 1.6, [wagonX(4), 4, 16], [wagonX(3), 3.4, 13], [wagonX(4) + 10, 2.4, 0], [wagonX(3) + 8, 2.4, 0], 54), roll: shake(t, W(39, 4), 0.05) }, node: <>{extNode(1, 30 * (1 - smooth(t, L[39], W(39, 6))))}{lt < 1.2 && [0, 1, 2, 3, 4, 5].map((k) => <Glow key={k} p={[wagonX(3) + k * 4 - 10, 0.4, 1.6]} s={1.2 + (k % 2)} c="#ffb040" />)}</> }));
  add(W(39, 7), (lt) => ({ sky: "#ffcf9a", fog: [80, 500], flash: Math.max(0, 0.5 - lt * 4), cam: glide(lt, 1.6, [wagonX(6), 40, 70], [wagonX(5), 26, 52], [wagonX(5), 0, -10], [wagonX(4), 0, -14], 52), node: extNode(1, 0, true) }));
  add(L[40], (lt) => ({ sky: "#ffcf9a", fog: [60, 300], cam: glide(lt, 1.0, [LOCO - 24, 8, 30], [LOCO - 20, 7, 26], [LOCO - 8, 4.0, 0], [LOCO - 6, 4.6, 0], 52), node: extNode(1, 0, true, 1, false) }));
  // ---------- 41: Vicente pisa na areia (areia em -z, mar atrás)
  const VA = V3(wagonX(1) + 4, 0, -10);
  const beach = <>{extNode(1, 0, true)}</>;
  add(L[41], (lt) => ({ sky: "#ffcf9a", fog: [60, 300], cam: cu(lt, 1.4, VA, 0.3, 1.8, 3.0, 38), node: <>{beach}<C look={VICENTE} pos={VA} rotY={0.2} expr="happy" mouth={say(41)} idle={t} armR={-2.6} armL={-2.6} bob={Math.abs(Math.sin(t * 7)) * 0.1} /><Key at={VA} b={1} from={[4, 6, 8]} /></> }));
  add(W(41, 3), (lt) => ({ sky: "#ffcf9a", fog: [60, 300], cam: glide(lt, 1.0, [VA[0] + 1.8, 1.4, VA[2] + 4.2], [VA[0] + 1.4, 1.2, VA[2] + 3.6], [VA[0], 0.5, VA[2]], [VA[0], 0.5, VA[2]], 44), node: <>{beach}<C look={VICENTE} pos={[VA[0], 0, VA[2] + lt * 0.6]} rotY={0.2} expr="happy" walk={t * 4} /><Key at={VA} b={1} from={[4, 6, 8]} /></> }));
  // ---------- 42: o fundão ensina a dança; aura +1000
  const crowd = [[-6, -9, VIZ1], [-3, -12, VIZ3], [0, -10, VIZ4], [3, -12.5, VIZ2], [6, -9.5, ROUPAO], [-1.5, -14, ROUPAO2], [4.5, -15, DONA], [8.5, -12, VIZ1]] as const;
  add(L[42], (lt) => ({ sky: "#ffcf9a", fog: [60, 300], cam: glide(lt, 1.8, [wagonX(1) + 2, 5.5, -0.8], [wagonX(1) + 3, 4.8, -2.2], [wagonX(1) + 1, 2, -12], [wagonX(1) + 1.5, 2, -12], 54), node: <>{beach}{crowd.map(([x, z, lk], i) => <C key={i} look={lk} pos={[wagonX(1) + x, 0, z]} rotY={Math.sin(t * 4 + i) * 0.5} expr="happy" idle={t} armR={-2.6 + Math.sin(t * 8 + i) * 0.5} armL={-2.6 + Math.sin(t * 8 + i + 2) * 0.5} bob={Math.abs(Math.sin(t * 8 + i)) * 0.18} />)}<Key at={[wagonX(1) + 1, 1, -11]} b={1} from={[4, 8, 10]} /></> }));
  const BB = V3(wagonX(1) + 1.5, 0, -11);
  add(W(42, 9), (lt) => ({ sky: "#ffcf9a", fog: [60, 300], cam: cu(lt, 1.2, BB, -0.2, 1.2, 3.3, 38), node: <>{beach}<C look={BIA} pos={BB} rotY={-0.1} expr="happy" idle={t} armR={-2.6 + Math.sin(t * 8) * 0.4} armL={-2.6 + Math.sin(t * 8 + 2) * 0.4} bob={Math.abs(Math.sin(t * 8)) * 0.12} /><Key at={BB} b={1} from={[4, 6, 8]} /></> }));
  // ---------- 43: final (turma na areia, trem atrás)
  const FIN = [[VICENTE, -3.6, 0.4], [BIA, -1.8, 0.2], [TEO_R6, 0, 0], [DONA, 1.8, -0.2], [VIZ2, 3.6, -0.4]] as const;
  const FX = wagonX(1) + 1, FZ = -12;
  const finGroup = (arms: boolean) => FIN.map(([lk, x, r], i) => <C key={i} look={lk} pos={[FX + x, 0, FZ - Math.abs(x) * 0.2]} rotY={Math.PI + r} expr="happy" mouth={lk === TEO_R6 && !arms ? say(43) : 0} idle={t + i} armR={arms ? -2.6 : 0} armL={arms ? -2.6 : 0} />);
  add(L[43], (lt) => ({ sky: "#ffcf9a", fog: [60, 300], cam: glide(lt, 2.0, [FX, 3.6, FZ - 11], [FX, 3.8, FZ - 9], [FX, 2.6, FZ], [FX, 2.8, FZ], 50), node: <>{beach}{finGroup(false)}<Key at={[FX, 1.5, FZ]} b={1} from={[4, 6, -8]} /></> }));
  add(W(43, 8), (lt) => ({ sky: "#ffcf9a", fog: [80, 600], cam: glide(lt, 2.4, [FX, 4, FZ - 10], [wagonX(4), 45, FZ - 60], [FX, 2, FZ], [wagonX(4), 0, 0], 50), node: <>{beach}{finGroup(true)}<Key at={[FX, 1.5, FZ]} b={1} from={[4, 6, -8]} /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  if ((r as SM).kind === "map") return r as SM;
  return { ...(r as R), kind: "3d" } as S3;
}

// ================= mapa do trem (D2) =================
const MapShot: React.FC<{ t: number }> = ({ t }) => {
  const x0 = 140, x1 = 940;
  const ys = (i: number) => 330 + i * 112; // vagão 1 no topo, 12 embaixo
  return (
    <AbsoluteFill style={{ background: "#0b0a10", transform: `scale(${1.04 - 0.04 * smooth(t, 0, 3)})` }}>
      <svg width={1080} height={1920}>
        <text x={540} y={210} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={64} fill="#ffe9a8">A CIDADE = 1 TREM</text>
        <rect x={x0 + 60} y={150 + 100} width={x1 - x0 - 120} height={60} rx={14} fill="#2a3a5a" stroke="#000" strokeWidth={5} />
        <text x={540} y={295} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={38} fill="#ff5a4a">MAQUINISTA ???</text>
        {Array.from({ length: 12 }, (_, i) => {
          const n = i + 1, k = (12 - n) / 11;
          const c = "#" + new THREE.Color("#5a3a2a").lerp(new THREE.Color("#e8c860"), k).getHexString();
          const op = smooth(t, 0.1 + i * 0.07, 0.3 + i * 0.07);
          return (
            <g key={n} opacity={op}>
              <rect x={x0} y={ys(i)} width={x1 - x0} height={96} rx={12} fill={c} stroke="#000" strokeWidth={5} />
              <text x={x0 + 30} y={ys(i) + 66} fontFamily="Montserrat" fontWeight={900} fontSize={52} fill="#fff" stroke="#000" strokeWidth={4} paintOrder="stroke">{n}</text>
              <text x={x1 - 30} y={ys(i) + 66} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#fff" stroke="#000" strokeWidth={4} paintOrder="stroke">{n === 1 ? "NOTA 10 · PISCINA" : n === 12 ? "NOTA < 5 · FUNDÃO" : "NOTA " + (10 - (n - 1) * 0.5).toString().replace(".", ",")}</text>
            </g>
          );
        })}
        <g opacity={smooth(t, 1.1, 1.4)}>
          <text x={x0 - 10} y={ys(10) + 66} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#ffd400" stroke="#000" strokeWidth={6} paintOrder="stroke">TÉO▶</text>
          <text x={x0 - 10} y={ys(11) + 66} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#3fd16b" stroke="#000" strokeWidth={6} paintOrder="stroke">BIA▶</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 84, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      @mundoemhistorias
      <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 48, marginTop: 30 }}>Nessa cidade... nada é normal.</div>
    </div>
  </AbsoluteFill>
);

// ================= HUD (D3) =================
type HK = { t: number; a?: string; av?: string; b?: string; bv?: string; dir: 1 | -1 | 0 };
const HUDK: HK[] = [
  { t: W(2, 7), a: "VAGÃO", av: "12", b: "NOTA", bv: "4,5", dir: -1 },
  { t: L[3], dir: 0 },
  { t: L[4], a: "VAGÃO", av: "1", b: "NOTA", bv: "10", dir: 1 },
  { t: L[5], a: "VAGÃO", av: "12", b: "NOTA", bv: "< 5", dir: -1 },
  { t: L[6], dir: 0 },
  { t: W(7, 8), a: "VELOCIDADE", av: "120", b: "PARADAS", bv: "0", dir: 1 },
  { t: L[8], a: "VAGÃO", av: "11", b: "NOTA", bv: "5,0", dir: -1 },
  { t: L[9], a: "VAGÃO", av: "12", b: "NOTA", bv: "4,5", dir: -1 },
  { t: L[10], a: "AURA", av: "-1000", dir: -1 },
  { t: L[11], dir: 0 },
  { t: W(21, 6), a: "VAGÃO", av: "11", dir: 1 },
  { t: W(21, 8), a: "VAGÃO", av: "10", dir: 1 },
  { t: W(21, 10), a: "VAGÃO", av: "9", dir: 1 },
  { t: W(21, 12), a: "VAGÃO", av: "8", dir: 1 },
  { t: L[23], a: "VAGÃO", av: "4", dir: 1 },
  { t: L[24], a: "VAGÃO", av: "1", dir: 1 },
  { t: L[26], dir: 0 },
  { t: L[38], a: "VELOCIDADE", av: "120", dir: 1 },
  { t: W(38, 5), a: "VELOCIDADE", av: "60", dir: -1 },
  { t: W(39, 5), a: "VELOCIDADE", av: "0", b: "PARADAS", bv: "1", dir: 1 },
  { t: W(39, 7), dir: 0 },
  { t: W(42, 12), a: "AURA", av: "+1000", dir: 1 },
  { t: L[43], dir: 0 },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK | null = null;
  for (const h of HUDK) if (t >= h.t) k = h;
  if (!k || !k.a) return null;
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const col = k.dir > 0 ? "#3fd16b" : "#ff4a3a";
  const box = (lab: string, val: string, x: number) => (
    <div style={{ position: "absolute", top: 150, left: x, width: 400, padding: "14px 18px", background: "rgba(10,10,16,0.78)", border: `5px solid ${col}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${pop})`, transformOrigin: "center" }}>
      <div style={{ fontSize: 34, color: "#c8c8d4" }}>{lab}</div>
      <div style={{ fontSize: 74, lineHeight: 1 }}>
        {val} <span style={{ color: col }}>{k!.dir > 0 ? "▲" : "▼"}</span>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      {box(k.a, k.av!, k.b ? 70 : 340)}
      {k.b && box(k.b, k.bv!, 610)}
      {since < 0.5 && <div style={{ position: "absolute", top: 100, left: 420, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${0.8 + since})`, opacity: 1 - since * 2 }}>POF!</div>}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /nota|vagão|vagões|amiga|meio|ponto|trem|doze|dez|piscina|pato|cinco|fundão|dança|crachá|frente|parado|onze|bia|quatro|letra|aura|janelinha|maquinista|provas|buraco|carimbo|ler|corda|vermelha|começo|duto|oito|nove|primeiro|pastel|massagem|bati|vovô|caderno|manual|freio|feia|prêmio|ajuda|portas|junto|juntos|praia|areia|sexta|decide|mil/i;
const DANGER = /nunca|ninguém|último|emperrada|não|vermelho|estranhas|tremendo/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, "").replace(/\.\.\.$/, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Trem: React.FC = () => {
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
          <Sky c={s3.sky ?? "#07080c"} fog={s3.fog ?? [10, 40]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : shot.kind === "map" ? (
        <MapShot t={(shot as SM).t} />
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />}
      {shot.kind !== "end" && <Hud t={t} />}
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (sem legenda/HUD): Téo no corredor do fundão, a corda vermelha e a porta vermelha lá na frente
export const TremCapa: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c="#07080c" fog={[14, 40]} />
      <CamRig cam={{ pos: [0.9, 3.5, 9.6], look: [0.3, 2.7, 0], fov: 44 }} />
      <Wagon n={11} kind="fundao" t={0.5} dark={0.25} led="red" />
      <C look={TEO_R6} pos={[0, 0, 2.4]} rotY={0.1} expr="shocked" armR={-1.1} />
      <Paper p={hand([0, 0, 2.4], 0.1)} r={[-0.1, 0.1, 0.05]} tex={versoTex()} s={1.2} />
      <Key at={[0, 2, 2.4]} b={0.35} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);
