// SÉRIE "Toque de Silêncio" — PARTE 1/3: "Nessa cidade, quem faz barulho é levado" (dono, 18/12/2026). MODELO 2.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6, R6Look } from "../CharR6";
import timing from "./toque_timing.json";
import amp from "./toque_amp.json";
import { Cam, smooth, glide, cu, shake, B, Label, Glow, C, BIA, Sky, CamRig, mix } from "./trem_parts";
import { Sun } from "./divida_parts";
import { Town, TownP, Moon, Warm, Truck, Room, ROOM, SOFA, WARD, WIN, TEO_Z, BIA_Z, SNEEZE_Z, TOWER, GATE, BOARD, PANT1, PANT2, PANT3, PANT4, V3 } from "./toque_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const TOQUE_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number]; tag?: string };
type SM = { kind: "map"; t: number };
type S2 = { kind: "end"; t: number };
type Shot = S3 | SM | S2;
const PI = Math.PI;
const NIGHT = "#1a2442", MORN = "#a8c8e8", DARK = "#06070c";
const HICS = [3, 16, 18, 26];
// hora do relógio ao longo do vídeo
const hhAt = (t: number) => (t >= L[26] ? "22:00" : t >= L[25] ? "21:59" : t >= L[24] ? "21:58" : t >= L[22] ? "21:57" : t >= L[20] ? "21:56" : t >= L[14] ? "21:53" : "21:50");
const antAim = (from: [number, number, number], rotY: number, to: [number, number, number]) => Math.atan2(-(to[2] - from[2]), to[0] - from[0]) - rotY;
// antena no mundo (caminhão com rotY = PI/2 em p): local (-2, 5.3, 0) -> (p.x, 5.3, p.z + 2)
const antW = (p: [number, number, number]): [number, number, number] => [p[0], 6.6, p[2] + 2];
const hicJolt = (t: number) => { for (const i of HICS) { const d = t - L[i]; if (d >= 0 && d < 0.3) return Math.sin((d / 0.3) * PI) * 0.18; } return 0; };

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R | SM][] = [];
  const add = (a: number, f: (lt: number) => R | SM) => list.push([a, f]);
  const hh = hhAt(t), red = t >= L[25];
  const night = (at: [number, number, number], o: Partial<TownP> = {}, span = 30) => <><Town hh={hh} red={red} {...o} /><Moon at={at} span={span} /></>;
  const morning = (at: [number, number, number], span = 30) => <><Town morning={1} hh="07:10" /><Sun at={at} span={span} /></>;
  const room = (o: { wardOpen?: number; lamp?: number } = {}) => <><Room hh={hh} red={red} {...o} /><hemisphereLight args={["#9aaae0", "#3a2a20", 1.5]} /><directionalLight position={[198, 9, 6]} intensity={0.8} color="#ffe0c0" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} /></>;
  const F: [number, number] = [40, 200];
  const jolt = hicJolt(t);
  const TP = V3(200, 0, -3.4); // Téo na janela do quarto

  // ---------- 0: gancho — DE PERTO e em movimento: a antena de prato girando no teto do caminhão
  const tz = 34 - t * 2.2;
  const TK = V3(1.5, 0, tz);
  add(0, (lt) => { const a = antW(TK); return { sky: NIGHT, fog: F, cam: glide(lt, 1.6, [a[0] + 3.4, a[1] + 1.3, a[2] - 3.4], [a[0] + 4.6, a[1] + 0.5, a[2] - 5.6], [a[0], a[1] + 0.2, a[2]], [a[0] - 0.5, a[1] - 0.6, a[2] + 1], 44), node: <>{night([1, 0, tz])}<Truck p={TK} rotY={PI / 2} ant={-0.7 + t * 0.9} /><Warm at={a} from={[3, 3, -4]} i={55} c="#c8d4ff" /></> }; });
  add(W(0, 5), (lt) => ({ sky: NIGHT, fog: F, cam: glide(lt, 1.6, [-4.2, 3.4, tz - 15], [-3.6, 3.8, tz - 13], [1.5, 2.8, tz], [1.5, 3.0, tz + 1], 46), node: <>{night([1, 0, tz - 4])}<Truck p={TK} rotY={PI / 2} ant={t * 2.2} lights={1} /><Warm at={[1.5, 3, tz - 2]} from={[-5, 5, -7]} i={120} c="#c8d4ff" d={30} /></> }));
  add(W(0, 11), (lt) => ({ sky: NIGHT, fog: [60, 240], cam: glide(lt, 1.6, [0, 16, -10], [0, 14, -6], [0, 0, 24], [0, 0, 24], 46), node: <>{night([0, 0, 15], {}, 40)}<Truck p={TK} rotY={PI / 2} ant={t * 2.2} lights={1} /></> }));
  // ---------- 1: toda noite, das dez às seis (mapa D2)
  add(L[1], (lt) => ({ kind: "map", t: lt } as SM));
  // ---------- 2: ninguém nunca viu quem dirige (para-brisa preto)
  const TK2 = V3(1.5, 0, 20);
  add(L[6], (lt) => ({ sky: NIGHT, fog: F, cam: glide(lt, 1.4, [3.6, 3.2, 7.4], [3.0, 3.5, 8.8], [1.5, 3.7, 16], [1.5, 3.8, 16], 46), node: <>{night([1.5, 0, 16], {}, 15)}<Truck p={TK2} rotY={PI / 2} ant={t} lights={1} /><Label p={[1.5, 5.6, 15.6]} rotY={PI} txt="MOTORISTA: ???" bg="#111" fg="#ff3b30" s={[3.4, 0.7]} size={100} glow /><Warm at={[1.5, 3, 15.8]} from={[3, 4, -6]} i={130} c="#c8d4ff" d={30} /></> }));
  // ---------- 3: todo mundo anda de pantufa / a rua tem tapete
  add(L[5], (lt) => ({ sky: NIGHT, fog: F, cam: glide(lt, 1.6, [2.4, 1.2, 8.8], [2.0, 1.3, 7.0], [0, 0.9, -1], [0, 1.0, -2], 44), node: <>{night([0, 0, 0], {}, 15)}{[PANT1, PANT2, PANT3].map((lk, i) => <C key={i} look={lk} pos={[-0.9 + i * 0.9, 0, -3 - i * 1.6 + lt * 1.3]} rotY={0} expr="neutral" walk={t * 4 + i * 2} />)}<Warm at={[0, 0.5, 0]} from={[3, 4, 4]} i={45} /></> }));
  add(W(5, 5), (lt) => ({ sky: NIGHT, fog: F, cam: glide(lt, 1.6, [0.4, 7.5, 12], [0.2, 6.5, 8], [0, 0, 0], [0, 0, -4], 48), node: <>{night([0, 0, 0], {}, 20)}<C look={PANT4} pos={[0, 0, -2 + lt * 1.1]} rotY={0} expr="smile" walk={t * 4} /><Warm at={[0, 0, 0]} from={[2, 6, 3]} i={40} /></> }));
  // ---------- 4: e hoje eu tô com soluço (Téo na janela do quarto)
  add(L[2], (lt) => ({ sky: DARK, fog: [30, 120], cam: cu(lt, 1.4, TP, 0.15, 1.7, 3.0, 36), node: <>{room()}<C look={TEO_R6} pos={TP} rotY={0.1} expr="worried" mouth={say(2)} idle={t} /></> }));
  // ---------- 5: HIC! (close, tranco)
  add(L[3], (lt) => ({ sky: DARK, fog: [30, 120], flash: lt < 0.07 ? 0.25 : 0, cam: { ...cu(lt, 0.8, TP, -0.1, 0.85, 3.3, 34), roll: shake(t, L[3], 0.05) }, node: <>{room()}<C look={TEO_R6} pos={TP} rotY={0} expr="shocked" idle={t} bob={jolt} armR={-0.6} armL={-0.6} /></> }));
  // ---------- 6: e faltam dez minutos (relógio do quarto, depois a torre)
  add(L[4], (lt) => ({ sky: DARK, fog: [30, 120], cam: glide(lt, 1.0, [196.6, 5.0, 1.4], [195.4, 5.2, 0.8], [193, 5.2, 0.5], [193, 5.2, 0.5], 40), node: <>{room()}</> }));
  add(W(4, 2), (lt) => ({ sky: NIGHT, fog: [60, 240], cam: glide(lt, 1.0, [3, 8, -46], [1.5, 10.5, -50], [0, 12.5, -64], [0, 12.5, -64], 40), node: <>{night(TOWER, {}, 20)}</> }));
  // ---------- 7: quem é levado volta no outro dia... calado e sorrindo (manhã)
  const TKM = V3(1.8, 0, -6);
  add(L[7], (lt) => ({ sky: MORN, fog: [80, 300], cam: glide(lt, 1.6, [6, 2.6, 8], [5, 2.4, 6.5], [1.8, 2.2, 0], [1.8, 2.2, 0], 46), node: <>{morning([2, 0, 0], 20)}<Truck p={TKM} rotY={PI / 2} doors={1} /><C look={PANT2} pos={[1.8, 0, 0.4 + lt * 1.4]} rotY={0} expr="happy" walk={t * 4} armR={-1.9} /></> }));
  add(W(7, 7), (lt) => ({ sky: MORN, fog: [80, 300], cam: cu(lt, 1.2, [1.8, 0, 2.6], 0.3, 1.0, 3.3, 34), node: <>{morning([2, 0, 2], 15)}<Truck p={TKM} rotY={PI / 2} doors={1} /><C look={PANT2} pos={[1.8, 0, 2.6]} rotY={0.2} expr="happy" idle={t} armR={-2.0} /></> }));
  // ---------- 8: já foram trinta e sete (quadro da praça)
  add(L[8], (lt) => ({ sky: NIGHT, fog: F, flash: Math.abs(t - W(8, 2)) < 0.05 ? 0.2 : 0, cam: glide(lt, 1.2, [-0.6, 3.0, -48.0], [-1.9, 2.95, -48.7], [BOARD[0], 2.9, BOARD[2]], [BOARD[0], 2.9, BOARD[2]], 40), node: <>{night(BOARD, { board: t >= W(8, 2) ? 37 : 36 }, 12)}<Warm at={[BOARD[0], 2.9, BOARD[2]]} from={[4, 3, 2]} i={50} /></> }));
  // ---------- 9: e ninguém conta pra onde foi (vizinhos fazendo "shh")
  add(L[9], (lt) => ({ sky: MORN, fog: [80, 300], cam: glide(lt, 1.3, [-1.0, 3.2, 13.5], [-0.6, 3.1, 12.0], [-0.3, 2.4, 3.8], [-0.3, 2.4, 3.8], 44), node: <>{morning([0, 0, 3], 15)}<C look={TEO_R6} pos={[-2.2, 0, 4.4]} rotY={PI / 2 + 0.3} expr="worried" idle={t} armR={-1.2} armL={-1.2} /><C look={PANT1} pos={[1.0, 0, 2.6]} rotY={-PI / 2 + 0.3} expr="happy" idle={t + 1} armR={-2.0} /><C look={PANT3} pos={[1.4, 0, 5.0]} rotY={-PI / 2 - 0.2} expr="happy" idle={t + 2} armL={-2.0} /></> }));
  // ---------- 10: nem a Bia, a minha melhor amiga (porta da Bia, confete)
  const BP = V3(6.0, 0, BIA_Z);
  const conf = (p: [number, number, number], s = 1) => <group position={p}>{[[0.3, 0.55, 0.2, "#ff3b6a"], [-0.32, 0.52, 0.15, "#ffd400"], [0.05, 0.62, -0.1, "#3af0ff"], [-0.15, 0.58, 0.32, "#7aff5a"], [0.42, 0.3, 0.3, "#ff8a20"], [-0.42, 0.28, 0.28, "#c86aff"], [0.15, 0.6, 0.0, "#ffffff"], [-0.05, 0.5, 0.45, "#ff3b6a"]].map(([x, y, z, c], i) => <B key={i} s={[0.15 * s, 0.15 * s, 0.03]} p={[x as number, y as number, z as number]} r={[i, i * 2, i]} c={c as string} e={c as string} ei={0.8} cast={false} />)}<Glow p={[0.25, 0.42, 0.3]} s={0.4 * s} c="#ffffff" o={0.5 + 0.5 * Math.sin(t * 9)} /></group>;
  const biaHead = (p: [number, number, number]) => V3(p[0], 3.33, p[2]);
  add(L[10], (lt) => ({ sky: MORN, fog: [80, 300], cam: cu(lt, 1.4, BP, -PI / 2 + 0.35, 1.15, 3.3, 36), node: <>{morning(BP, 15)}<C look={BIA} pos={BP} rotY={-PI / 2 + 0.3} expr="smile" idle={t} armR={-2.0} />{conf(biaHead(BP))}</> }));
  // ---------- 11: a gente fazia tudo junto (antes: os dois andando e rindo, luz dourada)
  add(L[11], (lt) => ({ sky: "#f0c890", fog: [80, 300], glow: "rgba(255,190,110,0.28)", tag: "ANTES DE SEXTA", cam: glide(lt, 1.3, [0.5, 3.2, -30 + lt * 1.4], [0.5, 3.4, -31 + lt * 1.4], [0, 2.4, -38 + lt * 1.4], [0, 2.4, -38 + lt * 1.4], 44), node: <>{morning([0, 0, -36], 15)}<C look={TEO_R6} pos={[-0.8, 0, -38 + lt * 1.4]} rotY={0.2} expr="happy" walk={t * 4} /><C look={BIA} pos={[0.8, 0, -38.3 + lt * 1.4]} rotY={-0.2} expr="happy" walk={t * 4 + 1} /></> }));
  // ---------- 12: desde sexta, ela não fala comigo (Téo acena, a Bia passa reto)
  add(L[12], (lt) => ({ sky: MORN, fog: [80, 300], cam: glide(lt, 1.6, [-1.2, 3.2, 20], [-1.0, 3.2, 18.5], [0, 2.4, 9], [0.2, 2.4, 9], 46), node: <>{morning([0, 0, 7], 15)}<C look={TEO_R6} pos={[-2.2, 0, 8]} rotY={PI / 2 - 0.2} expr={lt > 0.9 ? "worried" : "smile"} idle={t} armR={-2.6 + Math.sin(t * 14) * 0.3} /><C look={BIA} pos={[1.2, 0, 5 + lt * 2.4]} rotY={0} expr="smile" walk={t * 5} />{conf(V3(1.2, 3.33, 5 + lt * 2.4), 0.9)}</> }));
  // ---------- 13: e voltou com confete no cabelo (close)
  add(L[13], (lt) => ({ sky: MORN, fog: [80, 300], cam: glide(lt, 1.6, [BP[0] - 2.6, 4.4, BP[2] + 1.8], [BP[0] - 2.2, 4.3, BP[2] + 1.4], [BP[0], 3.7, BP[2]], [BP[0], 3.8, BP[2]], 32), node: <>{morning(BP, 12)}<C look={BIA} pos={BP} rotY={-PI / 2 + 0.3} expr="smile" idle={t} />{conf(biaHead(BP), 1.4)}<Warm at={biaHead(BP)} from={[-3, 3, 2]} i={30} c="#fff4e0" /></> }));
  // ---------- 14: eu tentei de tudo (quarto)
  add(L[14], (lt) => ({ sky: DARK, fog: [30, 120], cam: glide(lt, 1.0, [200.5, 3.2, 5.0], [200.4, 3.3, 3.6], [200, 2.6, -2], [200, 2.7, -2], 44), node: <>{room()}<C look={TEO_R6} pos={[200, 0, -1.4]} rotY={0} expr="determined" idle={t} armR={-0.4} armL={-0.4} /></> }));
  // ---------- 15-16: prendi a respiração (fica vermelho) + HIC!
  const red15 = smooth(t, L[15], L[16]);
  const TEO_RED: R6Look = { ...TEO_R6, skin: mix(TEO_R6.skin, "#d8483a", red15 * 0.75) };
  add(L[15], (lt) => ({ sky: DARK, fog: [30, 120], flash: t >= L[16] && t < L[16] + 0.07 ? 0.25 : 0, cam: { ...cu(lt, 1.6, [200, 0, -1.4], 0.2, 0.9, 3.3, 34), roll: shake(t, L[16], 0.05) }, node: <>{room()}<C look={t >= L[16] ? TEO_R6 : TEO_RED} pos={[200, 0, -1.4]} rotY={0.15} expr={t >= L[16] ? "shocked" : "determined"} idle={t} bob={jolt} /></> }));
  // ---------- 17-18: água de cabeça pra baixo + HIC! (a água espirra)
  const UPD = (o: number) => <group position={[SOFA[0], 4.3, SOFA[2] + 0.2]} rotation={[0, 0, PI]}><C look={TEO_R6} pos={[0, 0, 0]} rotY={o} expr={t >= L[18] ? "shocked" : "determined"} idle={t} armR={-0.3} armL={-1.0} /></group>;
  const splash = (k: number) => <>{Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 0.2 + k * 1.6; return <mesh key={i} position={[SOFA[0] + Math.cos(a) * r, 0.9 + k * 1.2 - k * k * 1.4 + (i % 3) * 0.2, SOFA[2] + 0.9 + Math.sin(a) * r * 0.5]}><sphereGeometry args={[0.07 + (i % 3) * 0.03, 8, 6]} /><meshStandardMaterial color="#8ad0ff" emissive="#4a9aff" emissiveIntensity={0.4} transparent opacity={0.85} /></mesh>; })}</>;
  add(L[17], (lt) => ({ sky: DARK, fog: [30, 120], cam: glide(lt, 1.6, [SOFA[0] + 0.3, 2.0, SOFA[2] + 6.4], [SOFA[0] + 0.2, 1.9, SOFA[2] + 5.4], [SOFA[0], 2.0, SOFA[2]], [SOFA[0], 1.9, SOFA[2]], 48), node: <>{room()}{UPD(0)}<Warm at={[SOFA[0], 1.5, SOFA[2]]} from={[2, 3, 5]} i={90} c="#ffe8c8" /><mesh position={[SOFA[0] + 0.9, 0.95, SOFA[2] + 0.6]}><cylinderGeometry args={[0.14, 0.11, 0.34, 14]} /><meshStandardMaterial color="#bfe4ff" transparent opacity={0.7} /></mesh></> }));
  add(L[18], (lt) => ({ sky: DARK, fog: [30, 120], flash: lt < 0.07 ? 0.25 : 0, cam: { ...glide(lt, 0.6, [SOFA[0] + 0.5, 1.9, SOFA[2] + 6.4], [SOFA[0] + 0.4, 1.8, SOFA[2] + 5.6], [SOFA[0], 1.5, SOFA[2]], [SOFA[0], 1.5, SOFA[2]], 44), roll: shake(t, L[18], 0.06) }, node: <>{room()}{UPD(0)}{splash(Math.min(1, lt * 1.6))}</> }));
  // ---------- 19: e só molhei a cara inteira (close molhado)
  const drips = (p: [number, number, number]) => <>{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[p[0] - 0.35 + (i % 4) * 0.23, 3.6 - (((t * 1.6 + i * 0.37) % 1) * 1.3), p[2] + 0.5]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#9ad8ff" emissive="#5aaaff" emissiveIntensity={0.5} transparent opacity={0.9} /></mesh>)}<mesh position={[p[0], 3.33, p[2] + 0.47]}><planeGeometry args={[0.8, 0.8]} /><meshStandardMaterial color="#6ab8ff" transparent opacity={0.25} roughness={0.05} metalness={0.3} /></mesh></>;
  const TW = V3(201.8, 0, 0.4);
  add(L[19], (lt) => ({ sky: DARK, fog: [30, 120], cam: cu(lt, 1.4, TW, -0.2, 1.3, 3.3, 34), node: <>{room()}<C look={TEO_R6} pos={TW} rotY={-0.15} expr="worried" idle={t} />{drips(TW)}</> }));
  // ---------- 20: VIRADA — sair da cidade? o portão da estrada fecha às dez (flash, câmera sobe)
  const gc = 0.15 + 0.85 * smooth(t, L[20] + 0.2, W(20, 6));
  add(L[20], (lt) => ({ sky: NIGHT, fog: [60, 260], flash: Math.max(0, 0.9 - lt * 7), cam: glide(lt, 1.4, [0, 1.8, 52], [0, 8, 61], [0, 3.4, 74], [0, 3.6, 74], 46), node: <>{night(GATE, { gate: gc }, 25)}<Warm at={[0, 3, 74]} from={[0, 7, -9]} i={200} d={30} /><pointLight position={[0, 7, 68]} intensity={60} distance={20} color="#ffd8a0" /></> }));
  add(W(20, 6), (lt) => ({ sky: NIGHT, fog: [60, 260], cam: glide(lt, 1.6, [2.2, 3.6, 67], [1.2, 3.1, 69.6], [0, 2.8, 74], [0, 2.7, 74], 44), node: <>{night(GATE, { gate: gc }, 15)}<Warm at={[0, 2.7, 74]} from={[2, 4, -6]} i={200} c="#fff0d8" /></> }));
  // ---------- 21: a antena escuta até um espirro a três ruas
  const TK21 = V3(1.5, 0, 12);
  const SNZ = V3(6.0, 0, SNEEZE_Z);
  const aim21 = antAim(antW(TK21), PI / 2, SNZ);
  const base21 = antAim(antW(TK21), PI / 2, [TK21[0] - 3, 0, TK21[2] + 5]) + 1.0 + 0.5 * Math.sin(t * 2.2);
  const ant21 = t < W(21, 6) ? base21 : aim21 + (base21 - aim21) * (1 - smooth(t, W(21, 6) + 0.2, W(21, 6) + 0.7));
  add(L[21], (lt) => { const a = antW(TK21); return { sky: NIGHT, fog: F, cam: glide(lt, 1.4, [a[0] - 3, a[1] + 1.4, a[2] + 3], [a[0] - 3.6, a[1] + 1.0, a[2] + 2.0], [a[0], a[1] + 0.3, a[2]], [a[0], a[1] + 0.3, a[2]], 40), node: <>{night(TK21, {}, 15)}<Truck p={TK21} rotY={PI / 2} ant={ant21} /><Warm at={a} from={[-3, 3, 4]} i={45} c="#b8c8ff" /></> }; });
  add(W(21, 4), (lt) => ({ sky: NIGHT, fog: F, cam: cu(lt, 1.0, SNZ, -PI / 2 - 0.4, 1.4, 3.3, 36), node: <>{night(SNZ, {}, 12)}<C look={PANT4} pos={SNZ} rotY={-PI / 2} expr={lt < 0.3 ? "worried" : "shocked"} idle={t} bob={lt > 0.3 && lt < 0.6 ? 0.12 : 0} armR={lt > 0.3 ? -1.4 : -1.9} /><Warm at={[SNZ[0], 3, SNZ[2]]} from={[-4, 3, -2]} i={120} /></> }));
  add(W(21, 8), (lt) => ({ sky: NIGHT, fog: [60, 260], cam: glide(lt, 1.4, [-12, 20, 22], [-13, 22, 20], [2, 0, -10], [2, 0, -12], 46), node: <>{night([2, 0, -10], {}, 40)}<Truck p={TK21} rotY={PI / 2 + 0.35 * smooth(lt, 0.4, 1.3)} ant={aim21} lights={1} />{[0, 1, 2].map((k) => { const r = ((lt * 6 + k * 3) % 9) + 0.5; return <mesh key={k} position={[SNZ[0], 3, SNZ[2]]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[r, 0.08, 8, 48]} /><meshBasicMaterial color="#ffd400" transparent opacity={Math.max(0, 1 - r / 9)} toneMapped={false} /></mesh>; })}</> }));
  // ---------- 22-23: me escondi no armário com o travesseiro na boca / fiquei bem quieto
  const TA = V3(WARD[0], 0, WARD[2] + 0.15);
  const pillow = <B s={[1.1, 0.5, 0.36]} p={[TA[0], 2.92, TA[2] + 0.6]} c="#f4f0e6" />;
  add(L[22], (lt) => ({ sky: DARK, fog: [30, 120], cam: glide(lt, 1.6, [WARD[0] + 0.3, 3.8, 8.4], [WARD[0] + 0.1, 3.6, 6.8], [WARD[0], 2.9, WARD[2]], [WARD[0], 3.0, WARD[2]], 46), node: <>{room({ wardOpen: 0.95 - 0.35 * smooth(lt, 0.8, 1.8) })}<Warm at={[TA[0], 3, TA[2]]} from={[1.5, 1.5, 5]} i={35} c="#ffe0b8" /><C look={TEO_R6} pos={TA} rotY={0} expr="worried" idle={t} armR={-1.2} armL={-1.2} />{pillow}</> }));
  const slit = <><Warm at={[TA[0], 3.35, TA[2]]} from={[0.6, 0.2, 4]} i={10} c="#ffd8a0" d={10} /><Glow p={[TA[0] + 0.55, 3.2, TA[2] + 1.1]} s={0.6} c="#ffd8a0" o={0.4} /></>;
  add(L[23], (lt) => ({ sky: DARK, fog: [10, 60], cam: glide(lt, 1.6, [TA[0] + 0.3, 3.5, TA[2] + 4.6], [TA[0] + 0.2, 3.45, TA[2] + 3.9], [TA[0], 3.35, TA[2]], [TA[0], 3.38, TA[2]], 36), node: <><Room hh={hh} noDoor lamp={0.15} /><hemisphereLight args={["#3a4468", "#0a0808", 0.55]} /><C look={TEO_R6} pos={TA} rotY={0} expr="worried" idle={t} armR={-1.2} armL={-1.2} />{pillow}{slit}</> }));
  // ---------- 24: e o relógio não parava
  add(L[24], (lt) => ({ sky: DARK, fog: [30, 120], cam: glide(lt, 1.3, [197.2, 5.0, 2.4], [196.2, 5.2, 1.4], [193, 5.2, 0.5], [193, 5.2, 0.5], 42), node: <>{room({ lamp: 0.4 })}</> }));
  // ---------- 25: vinte e uma e cinquenta e nove (close dos olhos, escuro)
  add(L[25], (lt) => ({ sky: DARK, fog: [10, 60], glow: "rgba(120,0,0,0.25)", cam: glide(lt, 1.6, [TA[0] + 0.05, 3.45, TA[2] + 2.3], [TA[0] + 0.03, 3.42, TA[2] + 1.9], [TA[0], 3.42, TA[2]], [TA[0], 3.42, TA[2]], 32), node: <><Room hh={hh} red noDoor lamp={0.15} /><hemisphereLight args={["#3a4468", "#0a0808", 0.55]} /><C look={TEO_R6} pos={TA} rotY={0} expr="shocked" idle={t} armR={-1.2} armL={-1.2} />{pillow}{slit}</> }));
  // ---------- 26: HIC! às 22:00 (flash; o soluço ecoa pela rua vazia)
  add(L[26], (lt) => ({ sky: NIGHT, fog: [60, 260], flash: Math.max(0, 1 - lt * 6), cam: glide(lt, 1.2, [10, 16, 18], [11, 19, 20], [-8, 2, 0], [-8, 2, 0], 50), node: <>{night([-4, 0, 0], {}, 30)}{[0, 1, 2].map((k) => { const r = ((lt * 9 + k * 4) % 14) + 0.5; return <mesh key={k} position={[-7.5, 3.9, 2.4]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[r, 0.12, 8, 56]} /><meshBasicMaterial color="#ff3b30" transparent opacity={Math.max(0, 1 - r / 14)} toneMapped={false} /></mesh>; })}</> }));
  // ---------- 27: aí, a antena virou pra minha casa
  const TK27 = V3(1.5, 0, 24);
  const HOUSE = V3(-7, 3.9, TEO_Z + 2.4);
  const aim27 = antAim(antW(TK27), PI / 2, HOUSE);
  add(L[27], (lt) => { const a = antW(TK27); return { sky: NIGHT, fog: F, cam: glide(lt, 1.6, [-1.6, 5.6, 17.2], [-1.2, 5.8, 18.6], a, a, 34), node: <>{night([0, 0, 12], {}, 25)}<Truck p={TK27} rotY={PI / 2} ant={aim27 + 2.2 * (1 - smooth(lt, 0.1, 1.0))} lights={1} /><Warm at={a} from={[-3, 3, -4]} i={160} c="#c8d4ff" /></> }; });
  // ---------- 28: os faróis acenderam na minha janela (fora, depois dentro)
  const TK28 = V3(5.2, 0, 1.0);
  const lit28 = smooth(t, W(28, 2), W(28, 2) + 0.15);
  add(L[28], (lt) => ({ sky: NIGHT, fog: F, cam: glide(lt, 1.6, [9, 2.6, 11], [8.4, 2.8, 9.6], [-6, 2.6, 1], [-6, 2.8, 1], 44), node: <>{night([-2, 0, 1], {}, 15)}<Truck p={TK28} rotY={PI} ant={aim27} lights={lit28} /><Warm at={[-7, 3, 1]} from={[6, 0, 1]} i={lit28 * 120} c="#fff8e8" /></> }));
  add(W(28, 4), (lt) => ({ sky: DARK, fog: [30, 120], flash: lt < 0.1 ? 0.35 : 0, cam: cu(lt, 1.2, TP, 0.2, 1.0, 3.3, 34), node: <>{room({ lamp: 0.2 })}<C look={TEO_R6} pos={TP} rotY={0.1} expr="shocked" idle={t} armR={-1.6} armL={-1.6} /><Warm at={[TP[0], 3.3, TP[2]]} from={[0, 0.4, -1.5]} i={110} c="#fff8e8" d={10} /><Glow p={[WIN[0], WIN[1], -4.8]} s={4} c="#ffffff" o={0.7} /></> }));
  // ---------- 29: e o caminhão parou na minha porta (porta traseira abrindo, luz forte)
  const TK29 = V3(2.4, 0, -5.4);
  add(L[29], (lt) => ({ sky: NIGHT, fog: F, glow: "rgba(255,240,210,0.10)", cam: glide(lt, 1.8, [-6.0, 4.6, 10.5], [-5.2, 4.4, 9.4], [2.4, 3.0, -0.2], [2.4, 3.1, -0.2], 46), node: <>{night([0, 0, 0], {}, 18)}<Truck p={TK29} rotY={PI / 2} ant={aim27} lights={1} doors={smooth(lt, 0.6, 1.8)} /><Warm at={[2.4, 3, 0]} from={[-4, 4, 6]} i={120} c="#c8d4ff" /><C look={TEO_R6} pos={[-2.2, 0, 4.0]} rotY={2.31} expr="shocked" idle={t} armR={-1.6} armL={-1.6} /></> }));
  // ---------- 30: segue pra ver a parte 2 (close do Téo na porta, luz branca no rosto)
  add(L[30], (lt) => ({ sky: NIGHT, fog: F, cam: cu(lt, 1.6, [-2.2, 0, 4.0], 2.31 - 0.5, 1.1, 3.3, 34), node: <>{night([-5, 0, 0], {}, 12)}<Truck p={TK29} rotY={PI / 2} ant={aim27} lights={1} doors={1} /><C look={TEO_R6} pos={[-2.2, 0, 4.0]} rotY={2.31 - 0.4} expr="shocked" mouth={say(30)} idle={t} armR={-1.6} armL={-1.6} /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  if ((r as SM).kind === "map") return r as SM;
  return { ...(r as R), kind: "3d" } as S3;
}

// ================= mapa: a cidade e a regra (D2) =================
const MapShot: React.FC<{ t: number }> = ({ t }) => {
  const k = smooth(t, 0.2, 1.2);
  const zz = 340 + 1100 * k;
  return (
    <AbsoluteFill style={{ background: "#0b0e1c", transform: `scale(${1.06 - 0.06 * smooth(t, 0, 1.4)})` }}>
      <svg width={1080} height={1920}>
        <text x={540} y={230} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={70} fill="#fff">TOQUE DE SILÊNCIO</text>
        <text x={540} y={320} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={84} fill="#ffd400" stroke="#000" strokeWidth={8} paintOrder="stroke">22h → 6h</text>
        <rect x={470} y={380} width={140} height={1160} fill="#2c2e36" stroke="#000" strokeWidth={5} />
        <rect x={522} y={380} width={36} height={1160} fill="#9a2a2a" />
        {Array.from({ length: 8 }, (_, i) => <g key={i} opacity={smooth(t, 0.1 + i * 0.04, 0.3 + i * 0.04)}><rect x={290} y={420 + i * 140} width={150} height={100} fill={["#c8b8a0", "#9ab0c8", "#d8a890", "#a8c0a0"][i % 4]} stroke="#000" strokeWidth={4} /><rect x={420} y={445 + i * 140} width={16} height={26} fill="#ffd070" /><rect x={640} y={420 + i * 140} width={150} height={100} fill={["#a8c0a0", "#c8a8c0", "#d8c890", "#9ab0c8"][i % 4]} stroke="#000" strokeWidth={4} /><rect x={644} y={445 + i * 140} width={16} height={26} fill="#ffd070" /></g>)}
        {/* casa do Téo */}
        <g opacity={smooth(t, 0.5, 0.7)}><rect x={286} y={976} width={158} height={108} fill="none" stroke="#ffd400" strokeWidth={8} /><text x={260} y={1046} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={48} fill="#ffd400" stroke="#000" strokeWidth={7} paintOrder="stroke">TÉO</text></g>
        {/* o caminhão descendo a rua, com o raio da antena */}
        <g transform={`translate(540, ${zz})`}>
          {[0, 1, 2].map((q) => { const r = ((t * 260 + q * 90) % 270) + 20; return <circle key={q} r={r} fill="none" stroke="#ff3b30" strokeWidth={5} opacity={1 - r / 290} />; })}
          <rect x={-34} y={-70} width={68} height={140} rx={8} fill="#111" stroke="#ff3b30" strokeWidth={5} />
          <circle r={14} fill="#c8ccd8" />
        </g>
        <text x={540} y={1690} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={60} fill="#fff" stroke="#000" strokeWidth={8} paintOrder="stroke" opacity={smooth(t, 0.6, 0.8)}>BARULHO = <tspan fill="#ff3b30">LEVADO</tspan></text>
      </svg>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0e1428", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 58, color: "#ffd21f" }}>TOQUE DE SILÊNCIO</div>
      <div style={{ fontSize: 60, background: "#ffd21f", color: "#0e1428", padding: "10px 34px", borderRadius: 18, display: "inline-block", marginTop: 24 }}>PARTE 1/3</div>
      <div style={{ fontSize: 92, marginTop: 40, lineHeight: 1.05 }}>PARTE 2<br /><span style={{ color: "#ffd21f" }}>TERÇA 21:52</span></div>
      <div style={{ fontSize: 66, marginTop: 50 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
const NextCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[30] || t >= TOTAL - 0.2) return null;
  const k = smooth(t, L[30], L[30] + 0.25);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 330 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#111", background: "#ffd21f", border: "8px solid #111", borderRadius: 22, padding: "14px 36px", transform: `scale(${0.6 + 0.4 * k}) rotate(-3deg)`, opacity: k }}>PARTE 2 · TERÇA 21:52</div>
    </AbsoluteFill>
  );
};
const PartTag: React.FC = () => (
  <div style={{ position: "absolute", top: 54, right: 44, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffd21f", background: "rgba(10,10,20,0.78)", border: "4px solid #ffd21f", borderRadius: 14, padding: "6px 18px" }}>PARTE 1/3</div>
);
const Tag: React.FC<{ txt: string }> = ({ txt }) => (
  <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 56, color: "#3a2410", background: "#ffe0a0", border: "6px solid #3a2410", borderRadius: 16, padding: "8px 28px" }}>{txt}</span></div>
);
// ================= HIC! (bordão sonoro na tela) e ATCHIM! =================
const Burst: React.FC<{ t: number }> = ({ t }) => {
  const items: { at: number; txt: string; big: boolean; col: string }[] = HICS.map((i) => ({ at: L[i], txt: "HIC!", big: i === 26, col: i === 26 ? "#ff3b30" : "#ffd400" }));
  items.push({ at: W(21, 6), txt: "ATCHIM!", big: false, col: "#ffffff" });
  const it = items.find((x) => t >= x.at && t < x.at + 0.75);
  if (!it) return null;
  const d = t - it.at;
  const sc = (it.big ? 1.5 : 1) * (0.5 + 0.6 * smooth(d, 0, 0.12)) * (1 + 0.05 * Math.sin(d * 60));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -330 }}>
      <svg width={1080} height={1080} style={{ position: "absolute" }}>
        {[0, 1].map((q) => <circle key={q} cx={540} cy={540} r={120 + (d * 900 + q * 120) % 500} fill="none" stroke={it.col} strokeWidth={14} opacity={Math.max(0, 0.8 - d * 1.1)} />)}
      </svg>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 210, color: it.col, WebkitTextStroke: "22px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${sc})`, opacity: Math.min(1, (0.75 - d) * 5), textShadow: "0 12px 0 rgba(0,0,0,0.5)" }}>{it.txt}</div>
    </AbsoluteFill>
  );
};

// ================= HUD (D3): relógio + contador =================
type HK = { t: number; b?: string; bv?: string; db?: 1 | -1 };
const HUDK: HK[] = [
  { t: 0.0 },
  { t: L[3], b: "SOLUÇOS", bv: "1" },
  { t: L[8], b: "LEVADOS", bv: "37" },
  { t: L[14], b: "SOLUÇOS", bv: "1" },
  { t: L[16], b: "SOLUÇOS", bv: "2" },
  { t: L[18], b: "SOLUÇOS", bv: "3" },
  { t: L[20], b: "SAÍDA", bv: "FECHADA", db: -1 },
  { t: L[22], b: "SOLUÇOS", bv: "3" },
  { t: L[26], b: "SOLUÇOS", bv: "4" },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK = HUDK[0];
  for (const h of HUDK) if (t >= h.t) k = h;
  const hh = hhAt(t), red = t >= L[25];
  let ch = 0; const cts = [0, L[14], L[20], L[22], L[24], L[25], L[26]];
  for (const c of cts) if (t >= c) ch = c;
  const popC = 1 + 0.25 * (1 - smooth(t - ch, 0, 0.2));
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const blink = t >= L[4] && t < L[5] ? (Math.floor(t * 4) % 2 ? 0.35 : 1) : 1;
  const ccol = red ? "#ff3b30" : "#3aff7a";
  const bcol = (k.db ?? 1) > 0 ? "#3fd16b" : "#ff4a3a";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: k.b ? 60 : 370, width: 330, padding: "12px 18px", background: "rgba(8,8,14,0.8)", border: `5px solid ${ccol}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${popC})`, opacity: blink }}>
        <div style={{ fontSize: 30, color: "#c8c8d4" }}>{red ? "TOQUE!" : "FALTAM"} {red ? "" : `${60 - Number(hh.slice(3))} MIN`}</div>
        <div style={{ fontSize: 82, lineHeight: 1, color: ccol, fontFamily: "'Courier New', monospace" }}>{hh}</div>
      </div>
      {k.b && (
        <div style={{ position: "absolute", top: 150, left: 430, width: 420, padding: "12px 18px", background: "rgba(8,8,14,0.8)", border: `5px solid ${bcol}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${pop})` }}>
          <div style={{ fontSize: 30, color: "#c8c8d4" }}>{k.b}</div>
          <div style={{ fontSize: k.bv!.length > 4 ? 60 : 82, lineHeight: 1 }}>{k.bv} <span style={{ color: bcol }}>{(k.db ?? 1) > 0 ? "▲" : "▼"}</span></div>
        </div>
      )}
      {k.b && since < 0.5 && <div style={{ position: "absolute", top: 96, left: 600, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${0.8 + since})`, opacity: 1 - since * 2 }}>POF!</div>}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /cidade|barulho|caminhão|dez|seis|dirige|pantufa|tapete|soluço|minutos|calado|sorrindo|trinta|sete|bia|amiga|junto|sexta|confete|cabelo|respiração|água|cabeça|cara|portão|estrada|antena|espirro|ruas|armário|travesseiro|quieto|relógio|cinquenta|nove|casa|faróis|janela|porta|parte/i;
const DANGER = /levado|ninguém|nunca|fecha|sem/i;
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
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Toque: React.FC = () => {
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
          <Sky c={s3.sky ?? NIGHT} fog={s3.fog ?? [40, 200]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : shot.kind === "map" ? (
        <MapShot t={(shot as SM).t} />
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />}
      {s3?.tag && <Tag txt={s3.tag} />}
      {shot.kind === "3d" && <Hud t={t} />}
      {shot.kind !== "end" && <PartTag />}
      <Burst t={t} />
      <NextCard t={t} />
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (sem legenda/HUD): Téo com a mão na boca, o caminhão de faróis acesos atrás
export const ToqueCapa: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c={NIGHT} fog={[40, 200]} />
      <CamRig cam={{ pos: [-0.4, 3.6, 13.5], look: [0.6, 3.0, -3], fov: 42 }} />
      <Town hh="21:59" red />
      <Moon at={[0, 0, 0]} span={15} />
      <Truck p={[1.6, 0, -7]} rotY={-PI / 2 + 0.2} ant={0.6} lights={1} />
      <C look={TEO_R6} pos={[-1.5, 0, 4.2]} rotY={0.45} expr="shocked" armR={-0.2} armL={-0.2} />
      <Warm at={[-1.5, 3.3, 4.2]} from={[3, 2, 5]} i={18} c="#fff0d8" />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);
