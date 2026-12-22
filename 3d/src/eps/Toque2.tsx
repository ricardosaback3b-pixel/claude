// SÉRIE "Toque de Silêncio" — PARTE 2/3: "Nessa cidade, quem é levado volta sorrindo" (dono, 18/12/2026). MODELO 2.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./toque2_timing.json";
import amp from "./toque2_amp.json";
import { Cam, smooth, glide, cu, shake, B, Glow, C, BIA, Sky, CamRig, lerp, Label } from "./trem_parts";
import { Sun } from "./divida_parts";
import { Town, Moon, Warm, Truck, Room, TEO_Z, BIA_Z, BOARD, PANT2, V3 } from "./toque_parts";
import { Inside, IN, IL, SEATS, Fone, ConfettiFloor, tagTex, Galpao, GAL, GZ, lightCol } from "./toque2_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const TOQUE2_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number]; tag?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const PI = Math.PI;
const NIGHT = "#1a2442", MORN = "#a8c8e8", DARK = "#06070c", VAN = "#0a0812";
const HICS = [3, 12];
const hhAt = (t: number) => (t >= L[23] ? "22:15" : t >= L[19] ? "22:14" : t >= L[14] ? "22:09" : t >= L[9] ? "22:06" : t >= L[4] ? "22:04" : "22:03");
const antAim = (from: [number, number, number], rotY: number, to: [number, number, number]) => Math.atan2(-(to[2] - from[2]), to[0] - from[0]) - rotY;
const antW = (p: [number, number, number]): [number, number, number] => [p[0], 6.6, p[2] + 2];
const hicJolt = (t: number) => { for (const i of HICS) { const d = t - L[i]; if (d >= 0 && d < 0.3) return Math.sin((d / 0.3) * PI) * 0.18; } return 0; };
// câmera perto de um ponto (para dentro do caminhão): a = ângulo (0 = câmera em +z), r = distância
const ci = (t: number, d: number, p: number[], a: number, r: number, h = 3.3, fov = 38, roll = 0): Cam => {
  const k = smooth(t, 0, d), rr = lerp(r, r * 0.88, k);
  return { pos: [p[0] + Math.sin(a) * rr, p[1] + h + 0.05, p[2] + Math.cos(a) * rr], look: [p[0], p[1] + h * 0.96, p[2]], fov, roll };
};

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const night = (at: [number, number, number], o: Record<string, unknown> = {}, span = 30) => <><Town hh="22:00" red {...o} /><Moon at={at} span={span} /></>;
  const morning = (at: [number, number, number], span = 30) => <><Town morning={1} hh="07:10" /><Sun at={at} span={span} /></>;
  const jolt = hicJolt(t);
  const X = IN[0];
  const TI = V3(X, 0, 1.5); // Téo no corredor do caminhão
  // vizinhos sentados, balançando a cabeça igualzinho (mesmo ritmo)
  const nod = 0.17 * Math.sin(t * 2 * PI * 1.9);
  const offK = smooth(t, L[21], L[21] + 0.6);            // tiram o fone
  const turnK = smooth(t, W(21, 8), W(21, 8) + 0.4);     // viram pro Téo
  const lurch = t >= L[19] && t < L[19] + 1.4 ? Math.sin(Math.min(1, (t - L[19]) / 0.5) * PI) * 0.35 : 0;
  const crowd = (o: { teo?: boolean; teoPos?: [number, number, number]; teoRot?: number; teoExpr?: string; teoArms?: [number, number]; teoTilt?: number; teoBob?: number } = {}) => (
    <>
      {SEATS.map((s, i) => {
        const face = Math.atan2(TI[0] - s.p[0], TI[2] - s.p[2]);
        const ry = lerp(s.rotY, face, turnK * 0.85);
        const tilt = (1 - offK) * nod;
        const after = t >= W(21, 8);
        return (
          <group key={i}>
            <C look={s.look} pos={[s.p[0], s.p[1], s.p[2] + lurch * (s.rotY > 0 ? 1 : 1)]} rotY={ry} expr={after ? "happy" : "smile"} idle={t + i} sit={1} headTilt={tilt} armR={offK > 0 && offK < 1 ? -2.9 : -0.25} armL={offK > 0 && offK < 1 ? -2.9 : -0.25} />
            {offK < 1 && <Fone p={[s.p[0], s.p[1], s.p[2] + lurch]} rotY={ry} tilt={tilt} lift={offK * 0.9} />}
          </group>
        );
      })}
      {o.teo !== false && <C look={TEO_R6} pos={[(o.teoPos ?? TI)[0], (o.teoPos ?? TI)[1], (o.teoPos ?? TI)[2] - lurch * 0.6]} rotY={o.teoRot ?? 0} expr={(o.teoExpr ?? "worried") as never} mouth={0} idle={t} bob={(o.teoBob ?? 0) + jolt} armR={o.teoArms?.[0] ?? -0.2} armL={o.teoArms?.[1] ?? -0.2} headTilt={o.teoTilt ?? 0} />}
    </>
  );
  const inside = (o: { doorOpen?: number; dark?: number } = {}) => <Inside t={t} {...o} />;

  // ---------- 0: ELES ME LEVARAM — DE PERTO e em movimento: a porta traseira batendo e trancando
  const TK = V3(2.4, 0, -5.4);
  add(0, (lt) => ({ sky: NIGHT, fog: [40, 200], flash: lt > 0.33 && lt < 0.4 ? 0.3 : 0, cam: { ...glide(lt, 0.9, [7.0, 4.6, 8.0], [5.6, 4.1, 6.2], [2.4, 3.4, -2.0], [2.4, 3.3, -1.6], 48), roll: shake(t, 0.35, 0.05) }, node: <>{night([2, 0, 0], {}, 15)}<Truck p={TK} rotY={PI / 2} ant={0.4} lights={1} doors={1 - smooth(lt, 0.0, 0.35)} /><Warm at={[2.4, 3, 0]} from={[2, 5, 6]} i={320} c="#c8d4ff" d={30} /><pointLight position={[4, 6, 3]} intensity={60} distance={14} color="#ffcf80" /></> }));
  add(W(0, 2) + 0.3, (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 0.8, [X + 1.7, 2.7, 2.6], [X + 1.2, 2.6, 3.4], [X, 2.4, IL], [X, 2.4, IL], 46), node: <>{inside()}</> }));
  // ---------- 1: nessa cidade, quem é levado volta sorrindo (de manhã, na Parte 1)
  const TKM = V3(1.8, 0, -6);
  add(L[1], (lt) => ({ sky: MORN, fog: [80, 300], tag: "TODA MANHÃ", cam: glide(lt, 1.4, [4.6, 3.4, 10.5], [4.1, 3.2, 9], [1.8, 2.8, 0.6], [1.8, 2.8, 1.2], 44), node: <>{morning([2, 0, 0], 20)}<Truck p={TKM} rotY={PI / 2} doors={1} /><C look={PANT2} pos={[1.8, 0, 0.4 + lt * 1.4]} rotY={0} expr="happy" walk={t * 4} armR={-1.9} /></> }));
  add(W(1, 6), (lt) => ({ sky: MORN, fog: [80, 300], tag: "TODA MANHÃ", cam: cu(lt, 1.0, [1.8, 0, 2.6], 0.3, 1.1, 3.2, 36), node: <>{morning([2, 0, 2], 15)}<Truck p={TKM} rotY={PI / 2} doors={1} /><C look={PANT2} pos={[1.8, 0, 2.6]} rotY={0.2} expr="happy" idle={t} armR={-2.0} /></> }));
  // ---------- 2-3: ANTERIORMENTE (máx. 3 s): o HIC! no quarto e a antena virando
  const TP = V3(200, 0, -3.4);
  add(L[2], (lt) => ({ sky: DARK, fog: [30, 120], tag: "ANTERIORMENTE", cam: cu(lt, 1.4, TP, 0.15, 1.2, 3.2, 36), node: <><Room hh="22:00" red /><hemisphereLight args={["#9aaae0", "#3a2a20", 1.5]} /><directionalLight position={[198, 9, 6]} intensity={0.8} color="#ffe0c0" /><C look={TEO_R6} pos={TP} rotY={0.1} expr="worried" idle={t} armR={-0.6} armL={-0.6} /></> }));
  const TK27 = V3(1.5, 0, 24);
  const HOUSE = V3(-7, 3.9, TEO_Z + 2.4);
  const aim27 = antAim(antW(TK27), PI / 2, HOUSE);
  add(L[3], (lt) => { const a = antW(TK27); return { sky: NIGHT, fog: [40, 200], tag: "ANTERIORMENTE", flash: lt < 0.08 ? 0.35 : 0, cam: glide(lt, 0.7, [-6.5, 8.5, 12.0], [-6.0, 8.8, 13.5], [a[0], a[1] - 1.2, a[2]], [a[0], a[1] - 1.2, a[2]], 46), node: <>{night([0, 0, 12], {}, 25)}<Truck p={TK27} rotY={PI / 2} ant={aim27 + 2.2 * (1 - smooth(lt, 0.0, 0.6))} lights={1} /><Warm at={a} from={[-3, 3, -4]} i={160} c="#c8d4ff" /></> }; });
  // ---------- 4: lá dentro, ninguém falava (plano largo do baú)
  add(L[4], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.4, [X + 2.2, 4.0, -5.7], [X + 1.7, 3.8, -5.1], [X, 1.6, 3], [X, 1.7, 3], 56), node: <>{inside()}{crowd({ teoPos: V3(X, 0, 3.6), teoRot: PI, teoExpr: "worried" })}</> }));
  // ---------- 5: seis vizinhos de pantufa, sentados no escuro (pantufas balançando, depois o banco)
  add(L[5], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.2, [X + 0.4, 0.7, 5.0], [X + 0.3, 0.8, 3.6], [X - 1.4, 0.9, -2], [X - 1.4, 0.9, -2.4], 52), node: <>{inside()}{crowd({ teo: false })}<Warm at={[X - 1.2, 0.9, -1]} from={[1.6, 1.2, 3]} i={30} c="#ffe8d0" d={9} /></> }));
  add(W(5, 5), (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.2, [X + 1.4, 2.5, 5.2], [X + 1.2, 2.6, 4.6], [X - 2.4, 2.4, -0.6], [X - 2.4, 2.5, -1.2], 52), node: <>{inside({ dark: 0.3 })}{crowd({ teo: false })}</> }));
  // ---------- 6: todo mundo balançava a cabeça igualzinho. Em silêncio.
  add(L[6], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 2.0, [X + 1.3, 3.0, 4.6], [X + 1.3, 3.0, 1.6], [X - 2.6, 2.9, 0.4], [X - 2.6, 2.9, -2.2], 50), node: <>{inside()}{crowd({ teo: false })}</> }));
  add(W(6, 6), (lt) => ({ sky: VAN, fog: [10, 60], cam: ci(lt, 1.2, SEATS[3].p, -PI / 2 + 0.35, 4.2, 3.0, 38), node: <>{inside()}{crowd({ teo: false })}<Warm at={[SEATS[3].p[0], 3.2, SEATS[3].p[2]]} from={[-2, 1.5, 1]} i={14} c="#d8b8ff" d={6} /></> }));
  // ---------- 7: eu pensei: é lavagem cerebral (close do Téo apavorado)
  add(L[7], (lt) => ({ sky: VAN, fog: [10, 60], cam: ci(lt, 1.4, TI, 0.15, 4.5, 3.0, 38), node: <>{inside()}{crowd({ teoExpr: "shocked", teoArms: [-0.9, -0.9] })}<Warm at={[TI[0], 3.3, TI[2]]} from={[1, 1, 2.5]} i={18} c="#ffe8d0" d={6} /></> }));
  // ---------- 8: daqui a pouco eu vou balançar a cabeça também (a cabeça dele começa a ir junto)
  add(L[8], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.6, [X + 0.7, 3.4, 5.6], [X + 0.5, 3.3, 4.8], [X, 2.7, 1.5], [X, 2.8, 1.5], 46), node: <>{inside()}{crowd({ teoExpr: "worried", teoTilt: nod * smooth(lt, 0.3, 1.0), teoArms: lt > 1.4 ? [-2.9, -2.9] : [-0.3, -0.3] })}</> }));
  // ---------- 9: tentei ver quem dirigia. A janelinha da frente era preta.
  const TF = V3(X, 0, -4.7);
  add(L[9], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.4, [X + 1.9, 3.5, -1.4], [X + 1.5, 3.6, -2.0], [X, 3.6, -6.2], [X, 3.7, -6.2], 48), node: <>{inside()}{crowd({ teoPos: TF, teoRot: PI, teoExpr: "determined", teoBob: 0.18 * smooth(lt, 0.2, 0.5), teoArms: [-2.4, -2.4] })}</> }));
  add(W(9, 5), (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.4, [X + 0.7, 3.9, -2.6], [X + 0.5, 3.95, -3.2], [X, 4.05, -6.2], [X, 4.05, -6.2], 40), node: <>{inside()}<Label p={[X, 4.55, -IL + 0.12]} txt="MOTORISTA: ???" bg="#111" fg="#ff3b30" s={[2.0, 0.42]} size={100} glow /><Warm at={[X, 3.9, -IL]} from={[0.5, 0.6, 3]} i={22} c="#ffe8d0" d={7} /><Glow p={[X, 3.7, -IL + 0.2]} s={1.2} c="#3a4060" o={0.15} />{crowd({ teo: false })}</> }));
  // ---------- 10: tentei abrir a porta. Trancada por fora.
  const TD = V3(X, 0, 4.7);
  add(L[10], (lt) => ({ sky: VAN, fog: [10, 60], cam: { ...glide(lt, 1.4, [X - 2.6, 3.3, 1.2], [X - 2.4, 3.2, 1.8], [X, 2.4, 5.4], [X, 2.4, 5.4], 48), roll: lt > 0.5 ? Math.sin(t * 40) * 0.008 : 0 }, node: <>{inside()}{crowd({ teoPos: [TD[0] + Math.sin(t * 30) * 0.03, 0, TD[2] - Math.abs(Math.sin(t * 9)) * 0.12], teoRot: 0, teoExpr: "determined", teoArms: [-1.5, -1.5] })}<Warm at={[X, 2.4, IL - 0.3]} from={[-1.5, 1.5, -3]} i={40} c="#ffe8d0" d={9} /></> }));
  // ---------- 11: tinha até uma plaquinha: só abre na chegada
  add(L[11], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.6, [X - 0.8, 3.1, IL - 3.4], [X - 1.0, 3.2, IL - 2.9], [X - 1.3, 3.0, IL], [X - 1.3, 3.0, IL], 38), node: <>{inside()}<Warm at={[X - 1.4, 3.3, IL - 0.1]} from={[0.5, 0.8, -2.5]} i={14} c="#fff0c8" d={6} /></> }));
  // ---------- 12-13: HIC! — e ninguém nem olhou pra mim
  add(L[12], (lt) => ({ sky: VAN, fog: [10, 60], flash: lt < 0.07 ? 0.25 : 0, cam: { ...ci(lt, 0.6, TI, -0.2, 4.5, 3.0, 38), roll: shake(t, L[12], 0.05) }, node: <>{inside()}{crowd({ teoExpr: "shocked", teoArms: [-0.7, -0.7] })}</> }));
  add(L[13], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.4, [X + 0.2, 4.45, 5.8], [X + 0.1, 4.4, 5.2], [X, 1.0, -1.5], [X, 1.0, -2.0], 62), node: <>{inside()}{crowd({ teoExpr: "worried", teoRot: 0.4 * Math.sin(t * 2.5) })}</> }));
  // ---------- 14: no chão, confete (pista) — igual ao do cabelo da Bia (Parte 1)
  add(L[14], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.3, [X + 0.7, 1.0, 2.6], [X + 0.4, 0.8, 1.9], [X, 0, 0.1], [X, 0, 0.0], 44), node: <>{inside()}<ConfettiFloor c={[X, 0, 0]} w={1.8} l={7} n={80} t={t} /><Warm at={[X, 0, 0.2]} from={[0.6, 1.8, 1.2]} i={22} c="#fff4e0" d={6} />{crowd({ teo: false })}</> }));
  const BP = V3(6.0, 0, BIA_Z);
  const conf = (p: [number, number, number], s = 1) => <group position={p}>{[[0.3, 0.55, 0.2, "#ff3b6a"], [-0.32, 0.52, 0.15, "#ffd400"], [0.05, 0.62, -0.1, "#3af0ff"], [-0.15, 0.58, 0.32, "#7aff5a"], [0.42, 0.3, 0.3, "#ff8a20"], [-0.42, 0.28, 0.28, "#c86aff"], [0.15, 0.6, 0.0, "#ffffff"], [-0.05, 0.5, 0.45, "#ff3b6a"]].map(([x, y, z, c], i) => <B key={i} s={[0.15 * s, 0.15 * s, 0.03]} p={[x as number, y as number, z as number]} r={[i, i * 2, i]} c={c as string} e={c as string} ei={0.8} cast={false} />)}<Glow p={[0.25, 0.42, 0.3]} s={0.4 * s} c="#ffffff" o={0.5 + 0.5 * Math.sin(t * 9)} /></group>;
  add(W(14, 4), (lt) => ({ sky: MORN, fog: [80, 300], tag: "PARTE 1", cam: glide(lt, 1.4, [BP[0] - 4.2, 3.9, BP[2] + 2.6], [BP[0] - 3.6, 3.8, BP[2] + 2.2], [BP[0], 3.3, BP[2]], [BP[0], 3.35, BP[2]], 34), node: <>{morning(BP, 12)}<C look={BIA} pos={BP} rotY={-PI / 2 + 0.3} expr="smile" idle={t} />{conf(V3(BP[0], 3.33, BP[2]), 1.4)}<Warm at={V3(BP[0], 3.33, BP[2])} from={[-3, 3, 2]} i={30} c="#fff4e0" /></> }));
  // ---------- 15: VIRADA — a etiqueta no pulso: CONVIDADO Nº 38 (flash, POF!)
  const HAND = V3(TI[0] + 0.95, 2.05, TI[2] + 1.15);
  const tag = (s = 1) => <group position={[HAND[0] - 0.05, HAND[1] - 0.05, HAND[2] + 0.42]} rotation={[-0.35, -0.15, 0.1]}><mesh><planeGeometry args={[0.95 * s, 0.48 * s]} /><meshStandardMaterial map={tagTex()} roughness={0.7} /></mesh><B s={[0.02, 0.02, 0.5]} p={[-0.5 * s, 0, -0.25]} c="#c8201a" cast={false} /></group>;
  add(L[15], (lt) => ({ sky: VAN, fog: [10, 60], flash: Math.max(0, 0.9 - lt * 7), cam: glide(lt, 1.6, [HAND[0] + 0.5, HAND[1] + 0.9, HAND[2] + 2.4], [HAND[0] + 0.3, HAND[1] + 0.6, HAND[2] + 1.7], [HAND[0], HAND[1] + 0.1, HAND[2] + 0.3], [HAND[0], HAND[1], HAND[2] + 0.4], 40), node: <>{inside()}{crowd({ teoExpr: "shocked", teoArms: [-1.45, -0.2], teoTilt: 0.35 })}{tag()}<Warm at={[HAND[0], HAND[1], HAND[2] + 0.4]} from={[0.4, 1.2, 1.6]} i={26} c="#fff4e0" d={6} /></> }));
  // ---------- 16: trinta e sete levados antes de mim. Eu era o próximo. (quadro da praça vira 38)
  const flip = W(16, 7);
  add(L[16], (lt) => ({ sky: NIGHT, fog: [40, 200], flash: Math.abs(t - flip) < 0.05 ? 0.25 : 0, cam: glide(lt, 2.4, [-0.6, 3.0, -48.0], [-1.9, 2.95, -48.7], [BOARD[0], 2.9, BOARD[2]], [BOARD[0], 2.9, BOARD[2]], 40), node: <>{night(BOARD, { board: t >= flip ? 38 : 37 }, 12)}<Warm at={[BOARD[0], 2.9, BOARD[2]]} from={[4, 3, 2]} i={50} /></> }));
  // ---------- 17: convidado? pra quê? (câmera gira em volta do Téo)
  add(L[17], (lt) => { const a = 0.45 - lt * 0.5; return { sky: VAN, fog: [10, 60], cam: { pos: [TI[0] + Math.sin(a) * 4.4, 3.6, TI[2] + Math.cos(a) * 4.4], look: [TI[0], 2.6, TI[2]], fov: 46 }, node: <>{inside()}{crowd({ teoExpr: "worried", teoArms: [-1.45, -0.2], teoTilt: 0.3 })}{tag()}</> }; });
  // ---------- 18: ninguém convida alguém trancando a porta por fora
  const TB = V3(X + 0.3, 0, 3.4);
  add(L[18], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.8, [X + 0.8, 3.6, -1.6], [X + 0.6, 3.5, -1.0], [TB[0], 3.0, TB[2]], [TB[0], 3.05, TB[2]], 40), node: <>{inside()}{crowd({ teoPos: TB, teoRot: PI, teoExpr: "angry", teoArms: [-0.5, -0.5] })}<Warm at={[TB[0], 3.3, TB[2]]} from={[0.5, 1, -2.5]} i={16} c="#ffe8d0" d={6} /></> }));
  // ---------- 19: o caminhão parou (lá fora: chega no GALPÃO 7)
  const TG = (lt: number) => V3(GAL[0] + 1.2, 0, 4 + 9 * (1 - smooth(lt, 0, 0.75)));
  add(L[19], (lt) => ({ sky: NIGHT, fog: [40, 220], cam: { ...glide(lt, 1.0, [GAL[0] + 13, 4.2, 22], [GAL[0] + 12, 4.0, 20], [GAL[0], 3.6, -2], [GAL[0], 3.6, -2], 50), roll: shake(t, L[19] + 0.7, 0.04) }, node: <><Galpao t={t} /><Moon at={[GAL[0], 0, 0]} span={30} /><Truck p={TG(lt)} rotY={PI / 2} ant={0} lights={1} /><Warm at={[GAL[0] + 1.2, 2.5, 4]} from={[6, 5, 6]} i={160} c="#c8d4ff" d={30} /></> }));
  // ---------- 20: meu coração batia mais alto que o soluço
  const beat = Math.pow(Math.max(0, Math.sin(t * 2 * PI * 2.2)), 8);
  add(L[20], (lt) => ({ sky: VAN, fog: [10, 60], glow: `rgba(200,0,0,${0.12 + 0.3 * beat})`, cam: ci(lt, 1.6, TI, 0.1, 4.3 - beat * 0.12, 3.0, 38), node: <>{inside()}{crowd({ teoExpr: "worried", teoArms: [-1.1, -0.3] })}</> }));
  // ---------- 21: todo mundo tirou o fone ao mesmo tempo. E sorriu pra mim.
  add(L[21], (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.4, [X + 1.6, 3.2, 4.8], [X + 1.4, 3.1, 4.0], [X - 2.4, 2.9, 0], [X - 2.4, 3.0, -0.8], 50), node: <>{inside()}{crowd({ teo: false })}<Warm at={[X - 2.4, 3, -0.4]} from={[2.5, 1, 3]} i={40} c="#ffe0ff" d={9} /></> }));
  add(W(21, 7), (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.2, [X + 1.9, 4.1, -5.7], [X + 1.5, 3.9, -5.0], [X, 1.9, 2.4], [X, 2.0, 2.4], 56), node: <>{inside()}{crowd({ teoRot: PI, teoExpr: "shocked" })}</> }));
  add(W(21, 9) + 0.1, (lt) => ({ sky: VAN, fog: [10, 60], cam: ci(lt, 1.0, SEATS[1].p, 1.15, 4.3, 3.0, 40), node: <>{inside()}{crowd({ teo: false })}<Warm at={[SEATS[1].p[0], 3.2, SEATS[1].p[2]]} from={[2, 1, 1]} i={16} c="#ffe0ff" d={6} /></> }));
  // ---------- 22: eu dei um sorriso de volta. De nervoso.
  add(L[22], (lt) => ({ sky: VAN, fog: [10, 60], cam: { ...ci(lt, 1.6, TI, -0.1, 4.4, 3.0, 38), roll: Math.sin(t * 30) * 0.006 }, node: <>{inside()}{crowd({ teoExpr: "smile", teoArms: [-0.4, -0.4] })}<Glow p={[TI[0] + 0.5, 3.75, TI[2] + 0.5]} s={0.35} c="#8ad0ff" o={0.9} /><mesh position={[TI[0] + 0.48, 3.7 - ((t * 0.8) % 0.4), TI[2] + 0.5]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#9ad8ff" emissive="#5aaaff" emissiveIntensity={0.6} /></mesh></> }));
  add(W(22, 6), (lt) => ({ sky: VAN, fog: [10, 60], cam: glide(lt, 1.2, [X + 0.2, 4.4, -5.6], [X + 0.1, 4.3, -5.0], [X, 1.6, 2], [X, 1.6, 2], 58), node: <>{inside()}{crowd({ teoPos: V3(X, 0, 3.0), teoRot: PI, teoExpr: "smile" })}</> }));
  // ---------- 23: a porta abriu num galpão escuro, com uma luz piscando lá no fundo
  add(L[23], (lt) => ({ sky: VAN, fog: [10, 80], cam: glide(lt, 1.6, [X + 0.3, 3.0, -2.6], [X + 0.2, 2.9, -1.4], [X, 2.5, IL], [X, 2.5, IL], 50), node: <>{inside({ doorOpen: smooth(lt, 0.2, 1.4), dark: 0.4 })}{crowd({ teoPos: V3(X, 0, 3.6), teoRot: 0, teoExpr: "shocked" })}</> }));
  const TO = V3(GAL[0] + 0.4, 0, 1.0); // Téo na frente do galpão
  add(W(23, 6), (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 1.8, [GAL[0] + 3.6, 4.6, 13], [GAL[0] + 2.8, 4.3, 10.5], [GAL[0], 3.6, GZ - 4], [GAL[0], 3.6, GZ - 4], 50), node: <><Galpao t={t} door={smooth(t, W(23, 6) - 0.2, W(23, 6) + 1.3)} /><Moon at={[GAL[0], 0, 0]} span={20} /><C look={TEO_R6} pos={TO} rotY={PI} expr="shocked" idle={t} /><Warm at={[GAL[0], 5, GZ]} from={[3, 3, 10]} i={140} c="#c8d4ff" d={30} /></> }));
  // ---------- 24: tinha cheiro de pipoca (pista)
  add(L[24], (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 1.3, [GAL[0] + 2.4, 2.2, GZ + 7.4], [GAL[0] + 2.0, 2.1, GZ + 6.6], [GAL[0] - 0.6, 2.2, GZ + 3.0], [GAL[0] - 0.6, 2.4, GZ + 3.0], 46), node: <><Galpao t={t} door={1} /><Moon at={[GAL[0], 0, 0]} span={20} /><C look={TEO_R6} pos={[GAL[0] - 0.6, 0, GZ + 3.4]} rotY={0.6} expr="happy" idle={t} bob={0.04 * Math.sin(t * 9)} />{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[GAL[0] - 2 + i * 0.5, 1.2 + ((t * 0.7 + i * 0.37) % 1) * 2.6, GZ + 1.6 + Math.sin(t * 2 + i) * 0.4]}><icosahedronGeometry args={[0.13, 0]} /><meshStandardMaterial color="#fff4d0" emissive="#ffe8a0" emissiveIntensity={0.3} /></mesh>)}<Warm at={[GAL[0], 0.3, GZ + 1.6]} from={[1, 2.5, 2]} i={30} c="#fff0c8" d={8} /></> }));
  // ---------- 25-26: alguém lá de dentro chamou o meu nome — "Oi, Téo." (silhueta de tranças contra a luz)
  add(L[25], (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 2.0, [GAL[0] + 0.5, 3.3, 2.4], [GAL[0] + 0.3, 3.2, 0.6], [GAL[0], 2.6, -16], [GAL[0], 2.7, -16], 40), node: <><Galpao t={t} door={1} sil={smooth(lt, 0.4, 2.0)} /><Moon at={[GAL[0], 0, 0]} span={20} /></> }));
  add(L[26], (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 1.0, [GAL[0] + 0.2, 3.0, -3.0], [GAL[0] + 0.15, 3.0, -4.0], [GAL[0], 2.8, -12], [GAL[0], 2.9, -12], 34), node: <><Galpao t={t} door={1} sil={1} /><Moon at={[GAL[0], 0, 0]} span={20} /></> }));
  // ---------- 27: era a voz da Bia (close do Téo boquiaberto, luz colorida no rosto)
  const lc = lightCol(t);
  add(L[27], (lt) => ({ sky: NIGHT, fog: [30, 160], cam: cu(lt, 1.2, TO, PI + 0.15, 1.15, 3.2, 36), node: <><Galpao t={t} door={1} sil={1} /><Moon at={[GAL[0], 0, 0]} span={20} i={1.2} /><C look={TEO_R6} pos={TO} rotY={PI} expr="shocked" mouth={0.8} idle={t} /><Warm at={[TO[0], 3.3, TO[2]]} from={[0, 0.5, -3]} i={70} c={lc} d={10} /></> }));
  // ---------- 28: segue pra ver a parte 3 (Téo de costas olhando pra dentro, a silhueta lá no fundo)
  add(L[28], (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 2.0, [GAL[0] + 1.6, 3.4, 8.0], [GAL[0] + 1.0, 3.3, 5.6], [GAL[0], 2.8, -12], [GAL[0], 2.8, -12], 44), node: <><Galpao t={t} door={1} sil={1} /><Moon at={[GAL[0], 0, 0]} span={20} /><C look={TEO_R6} pos={TO} rotY={PI} expr="shocked" idle={t} walk={lt > 0.6 ? t * 3 : null} /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}

const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0e1428", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 58, color: "#ffd21f" }}>TOQUE DE SILÊNCIO</div>
      <div style={{ fontSize: 60, background: "#ffd21f", color: "#0e1428", padding: "10px 34px", borderRadius: 18, display: "inline-block", marginTop: 24 }}>PARTE 2/3</div>
      <div style={{ fontSize: 88, marginTop: 40, lineHeight: 1.05 }}>PARTE 3 (FINAL)<br /><span style={{ color: "#ffd21f" }}>QUINTA 21:52</span></div>
      <div style={{ fontSize: 66, marginTop: 50 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
const NextCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[28] || t >= TOTAL - 0.2) return null;
  const k = smooth(t, L[28], L[28] + 0.25);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 330 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 62, color: "#111", background: "#ffd21f", border: "8px solid #111", borderRadius: 22, padding: "14px 32px", transform: `scale(${0.6 + 0.4 * k}) rotate(-3deg)`, opacity: k }}>PARTE 3 (FINAL) · QUINTA 21:52</div>
    </AbsoluteFill>
  );
};
const PartTag: React.FC = () => (
  <div style={{ position: "absolute", top: 54, right: 44, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffd21f", background: "rgba(10,10,20,0.78)", border: "4px solid #ffd21f", borderRadius: 14, padding: "6px 18px" }}>PARTE 2/3</div>
);
const Tag: React.FC<{ txt: string }> = ({ txt }) => (
  <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 56, color: "#3a2410", background: "#ffe0a0", border: "6px solid #3a2410", borderRadius: 16, padding: "8px 28px" }}>{txt}</span></div>
);
const Burst: React.FC<{ t: number }> = ({ t }) => {
  const items = HICS.map((i) => ({ at: L[i], txt: "HIC!", col: "#ffd400" }));
  items.push({ at: W(15, 0) + 0.02, txt: "POF!", col: "#ffffff" });
  const it = items.find((x) => t >= x.at && t < x.at + 0.75);
  if (!it) return null;
  const d = t - it.at;
  const sc = (0.5 + 0.6 * smooth(d, 0, 0.12)) * (1 + 0.05 * Math.sin(d * 60));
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
  { t: L[3], b: "SOLUÇOS", bv: "4" },
  { t: L[4] },
  { t: L[7], b: "PLANO DE FUGA", bv: "1" },
  { t: L[9], b: "JANELA", bv: "PRETA", db: -1 },
  { t: L[10], b: "PORTA", bv: "TRANCADA", db: -1 },
  { t: L[12], b: "SOLUÇOS", bv: "5" },
  { t: L[14] },
  { t: L[15], b: "LEVADOS", bv: "38" },
  { t: L[19] },
  { t: L[20], b: "CORAÇÃO", bv: "140" },
  { t: L[21], b: "SORRISOS", bv: "6" },
  { t: L[23] },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK = HUDK[0];
  for (const h of HUDK) if (t >= h.t) k = h;
  const hh = hhAt(t);
  let ch = 0; const cts = [0, L[4], L[9], L[14], L[19], L[23]];
  for (const c of cts) if (t >= c) ch = c;
  const popC = 1 + 0.25 * (1 - smooth(t - ch, 0, 0.2));
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const ccol = "#ff3b30";
  const bcol = (k.db ?? 1) > 0 ? "#3fd16b" : "#ff4a3a";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: k.b ? 60 : 370, width: 330, padding: "12px 18px", background: "rgba(8,8,14,0.8)", border: `5px solid ${ccol}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${popC})` }}>
        <div style={{ fontSize: 30, color: "#c8c8d4" }}>{t >= L[19] ? "PAROU" : "NO CAMINHÃO"}</div>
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
const HOT = /levaram|cidade|sorrindo|soluço|dez|noite|vizinhos|pantufa|escuro|cabeça|igualzinho|silêncio|cerebral|balançar|dirigia|janelinha|preta|porta|plaquinha|chegada|confete|bia|pulso|etiqueta|convidado|trinta|oito|sete|próximo|caminhão|coração|fone|sorriu|sorriso|nervoso|galpão|luz|pipoca|nome|téo|voz|parte/i;
const DANGER = /ninguém|trancada|lavagem|levados|nunca/i;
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

export const Toque2: React.FC = () => {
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

// capa (sem legenda/HUD): Téo dentro do caminhão, cercado de vizinhos sorrindo de fone
export const Toque2Capa: React.FC = () => {
  const X = IN[0], TI = V3(X, 0, 1.5);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <Sky c={VAN} fog={[10, 60]} />
        <CamRig cam={{ pos: [X + 0.4, 4.3, 6.0], look: [X, 2.0, -1.5], fov: 72 }} />
        <Inside t={0.5} />
        {SEATS.map((s, i) => { const f = Math.atan2(TI[0] - s.p[0], 5.6 - s.p[2]); const ry = s.rotY + (f - s.rotY) * 0.6; return <group key={i}><C look={s.look} pos={s.p} rotY={ry} expr="happy" idle={i} sit={1} headTilt={0.1} /><Fone p={s.p} rotY={ry} tilt={0.1} /></group>; })}
        <C look={TEO_R6} pos={TI} rotY={0.2} expr="shocked" armR={-0.6} armL={-0.6} />
        <Warm at={[TI[0], 3.3, TI[2]]} from={[1, 1, 3]} i={22} c="#ffe8d0" d={7} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};
