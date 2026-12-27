// "Nessa cidade, ninguém enxerga as cores" (cidade-sem-cor, dom 27/12/2026, 21:52) — MODELO 2.
// Base: estrutura de Cubo.tsx (planos por shotAt, legenda de 1 palavra, cartão final). Peças em cor_parts.tsx.
// O CINZA: uma camada com backdrop-filter grayscale por cima do 3D, com FUROS (máscara) em volta do pote e do que ele colore.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./cor_timing.json";
import amp from "./cor_amp.json";
import { Cam, smooth, glide, cu, shake, Glow, C, Sky, CamRig, Key } from "./trem_parts";
import { Sun } from "./divida_parts";
import { Moon } from "./toque_parts";
import { Flora, Jairo, Pote, Rua, Praca, Quarto, MuroJairo, CaixaM, CaminhaoM, Espelho, Guardioes, Cracha, Bilhete, ChuvaCor, Coluna, Limb, handLocal, RODA, BAL, FLORA_Z, QX, JX, PX, V3, VZA, VZC, PIJ1, PIJ2 } from "./cor_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
const END_AT = 62.45;
export const COR_FRAMES = Math.round(64.36 * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws.length ? ws[Math.min(k, ws.length - 1)].s : L[line];
};
type Col = { k?: number; holes?: [V3, number][]; top?: number };
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; sky?: string; fog?: [number, number]; col?: Col; pov?: boolean };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const PI = Math.PI;
const DAY = "#8ec8f0", NIGHT = "#1c2a4e", ROOMSKY = "#141a2a";
const FLASH_AT = W(12, 2);
const SOME_AT = W(8, 3); // "Depois, cinza de novo": a cor some
const ease = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.8);
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const key = (at: V3, b = 0.6, from: V3 = [3, 5, 7], k = 1) => <Key at={at} b={b} from={from} k={k} />;
  const sunAt = (at: V3, i = 1.8) => <Sun at={at} i={i} hemi={["#d8e8ff", "#6a6a5a", 1.0]} />;
  const moonAt = (at: V3, i = 1.6) => <Moon at={at} i={i} hemi={1.7} />;
  // Téo com o pote na mão direita (o pote segue a mão, inclusive andando)
  const teo = (pos: V3, rotY: number, o: { expr?: any; walk?: number | null; armL?: number; on?: number; open?: number; empty?: boolean; pot?: boolean; potRot?: V3; armR?: number; headTilt?: number } = {}) => {
    const a = o.armR ?? -1.0;
    const swA = o.walk == null ? 0 : ease(Math.sin(o.walk - 0.25)) * 0.6;
    const yb = o.walk == null ? Math.sin(t * 2) * 0.015 : Math.abs(Math.cos(o.walk)) * 0.07;
    const h = handLocal(pos, rotY, a - swA, 1);
    const pp: V3 = [h[0], h[1] + 0.14 + yb, h[2]];
    const pot = o.pot ?? true;
    return {
      pp,
      node: <>
        <C look={TEO_R6} pos={pos} rotY={rotY} expr={o.expr ?? "smile"} walk={o.walk ?? null} armR={a} armL={o.armL ?? -0.15} idle={t} headTilt={o.headTilt ?? 0} />
        <Cracha pos={[pos[0], pos[1] + yb, pos[2]]} rotY={rotY} />
        {pot && <Pote p={pp} t={t} s={0.75} on={o.on ?? 1} open={o.open ?? 0} empty={o.empty} rot={o.potRot ?? [0.04 * Math.sin(t * 9), t * 1.5, 0]} />}
      </>,
    };
  };
  const potC = (pp: V3, s = 0.75): V3 => [pp[0], pp[1] + 0.5 * s, pp[2]];
  const ruaDia = (extra?: React.ReactNode) => <><Rua />{sunAt([0, 0, 0])}{extra}</>;
  // luz de dia suave para os planos coloridos do fim (pele do Téo fiel à ficha #b9774f)
  const softDay = (at: V3) => <><Sun at={at} i={1.1} hemi={["#fff6ea", "#a89a88", 1.6]} /><directionalLight position={[at[0] + 6, at[1] + 8, at[2] + 30]} intensity={1.5} color="#fff4e8" /></>;
  const ruaDia2 = (extra?: React.ReactNode) => <><Rua />{softDay([0, 0, 0])}{extra}</>;
  const ruaNoite = (extra?: React.ReactNode, lit?: (i: number) => number) => <><Rua night={1} lit={lit ?? ((i) => (i % 5 === 1 || i === 101 ? 1 : 0))} />{moonAt([0, 0, 8])}<hemisphereLight args={["#8a9ad8", "#3a3040", 0.6]} />{extra}</>;
  const floraHead = (p: V3, s = 0.9): V3 => [p[0], p[1] + 3.45 * s, p[2]];

  // ================= 1: "Nessa cidade, ninguém enxerga as cores: elas ficam presas neste pote."
  const T1: V3 = [-1.5, 0, 2];
  add(0, (lt) => {
    const tp = teo(T1, 0.35, { expr: "determined", potRot: [0.05 * Math.sin(t * 23), t * 4.5, 0.03 * Math.sin(t * 31)] });
    const c = potC(tp.pp);
    return { sky: DAY, fog: [30, 140], col: { holes: [[c, 0.85]] }, cam: glide(lt, 1.6, add3(c, [1.4, 0.5, 3.8]), add3(c, [0.9, 0.35, 3.1]), add3(c, [0, 0.05, 0]), add3(c, [0, 0.05, 0]), 40), node: ruaDia(<>{tp.node}{key(c, 0.7, [-2, 2, 4])}</>) };
  });
  add(1.6, (lt) => {
    const tp = teo(T1, 0.35, { expr: "smile" });
    const c = potC(tp.pp);
    return { sky: DAY, fog: [30, 160], col: { holes: [[c, 0.75]] }, cam: glide(lt, 1.1, add3(c, [0.6, 0.6, 3.2]), [0.5, 4.6, 15], add3(c, [0, 0.2, 0]), [-1.2, 2.8, 0], 44), node: ruaDia(<>{tp.node}{key([-1.5, 2.5, 2], 0.7)}</>) };
  });
  add(W(0, 8), (lt) => {
    const tp = teo(T1, 0.35, { expr: "smile" });
    const c = potC(tp.pp);
    return { sky: DAY, fog: [30, 140], col: { holes: [[c, 0.8]] }, cam: glide(lt, 1.3, add3(c, [-1.1, 1.2, 2.6]), add3(c, [-0.9, 1.0, 2.2]), add3(c, [0, 0, 0]), add3(c, [0, 0.05, 0]), 36), node: ruaDia(<>{tp.node}{key(c, 0.8, [2, 2, 4])}</>) };
  });

  // ================= 2: Flora vai embora amanhã, sem nunca ter visto o próprio cabelo laranja
  const FP: V3 = [4.4, 0, 9.6];
  const floraCaixa = (pos: V3, rotY: number, lt: number) => {
    const h = handLocal(pos, rotY, -1.3, 1), h2 = handLocal(pos, rotY, -1.3, -1);
    const s = 0.9; const mid: V3 = [(h[0] + h2[0]) / 2 * 1, 0, (h[2] + h2[2]) / 2];
    return <><Flora pos={pos} rotY={rotY} expr="smile" armR={-1.3} armL={-1.3} idle={t} /><CaixaM p={[pos[0] + (mid[0] - pos[0]) * s, pos[1] + 1.75, pos[2] + (mid[2] - pos[2]) * s]} rotY={rotY} s={0.95} /></>;
  };
  add(L[1], (lt) => ({ sky: DAY, fog: [30, 160], col: {}, cam: glide(lt, 1.6, [-0.4, 3.2, 17.6], [0.0, 3.0, 16.3], [3.8, 2.4, 9.4], [3.9, 2.4, 9.4], 42), node: ruaDia(<>{floraCaixa(FP, -0.5, lt)}<CaminhaoM p={[1.6, 0, 3.5]} />{key([4.4, 2.5, 9.6], 0.6, [-4, 4, 6])}</>) }));
  add(W(1, 6), (lt) => ({ sky: DAY, fog: [30, 160], col: {}, cam: glide(lt, 1.1, [-4.0, 4.2, -11], [-3.6, 4.0, -10], [0.4, 2.0, -3.0], [0.4, 2.1, -3.0], 44), node: ruaDia(<><CaminhaoM p={[1.6, 0, 3.5]} /><CaixaM p={[-0.6, 0.07, -5.6]} rotY={0.3} /><CaixaM p={[-0.7, 0.82, -5.6]} rotY={-0.2} />{floraCaixa([-1.6, 0, -3.4], 1.3, lt)}{key([0, 2.5, -2], 0.6, [-4, 4, 4])}</>) }));
  const FM: V3 = [4.6, 0, 9.0];
  const espelhoNode = (expr: any = "neutral") => { const ry = -0.6, lx = -0.6, lz = 0.95; const mp: V3 = [FM[0] + lx * Math.cos(ry) + lz * Math.sin(ry), 2.85, FM[2] - lx * Math.sin(ry) + lz * Math.cos(ry)]; return <><Flora pos={FM} rotY={ry} expr={expr} armR={-1.5} armL={-0.2} idle={t} /><Espelho p={mp} r={[0, ry + PI + 0.5, 0]} s={1.1} /></>; };
  add(W(1, 10), (lt) => ({ sky: DAY, fog: [30, 160], col: {}, cam: cu(lt, 1.2, FM, -0.25, 1.45, 3.0, 34), node: ruaDia(<>{espelhoNode("worried")}{key(floraHead(FM), 0.7, [-2, 2, 5])}</>) }));
  add(W(1, 16), (lt) => ({ sky: DAY, fog: [30, 160], pov: true, col: { k: 1 }, cam: cu(lt, 1.2, FM, -0.6, 1.4, 3.1, 32), node: ruaDia(<>{espelhoNode("neutral")}{key(floraHead(FM), 0.8, [-2, 2, 5])}</>) }));

  // ================= 3: só o guardião enxerga colorido; esse ano sou eu
  add(L[2], (lt) => {
    const tp = teo([-1.2, 0, 7 - lt * 1.0], 0, { expr: "smile", walk: t * 5 });
    return { sky: DAY, fog: [30, 160], col: { holes: [[potC(tp.pp), 0.75]] }, cam: glide(lt, 1.0, [0.6, 3.4, 19], [0.4, 3.3, 17.8], [-1.0, 2.6, 4], [-1.0, 2.6, 3.5], 44), node: ruaDia(<>{tp.node}{key([-1.2, 2.5, 6.5], 0.6)}</>) };
  });
  add(W(2, 5), (lt) => ({ sky: DAY, fog: [60, 240], pov: true, col: { k: 1 }, cam: glide(lt, 1.2, [-1.0, 3.3, 8], [-0.8, 3.5, 6], [1.5, 2.6, -30], [-1.5, 3.4, -30], 50), node: ruaDia(<><Flora pos={[4.4, 0, -6]} rotY={-1.3} expr="smile" idle={t} /><Jairo pos={[-4.4, 0, -12]} rotY={1.2} expr="smile" idle={t} /></>) }));
  const T3: V3 = [-1.0, 0, 3];
  add(W(2, 7), (lt) => {
    const tp = teo(T3, 0.25, { expr: "happy" });
    return { sky: DAY, fog: [30, 160], col: { holes: [[potC(tp.pp), 0.8], [[T3[0] - 0.3, 2.62, T3[2] + 0.4], 0.45]] }, cam: cu(lt, 1.2, T3, 0.15, 1.45, 2.7, 34), node: ruaDia(<>{tp.node}{key([-1, 2.8, 3], 0.75, [-2, 2, 5])}</>) };
  });

  // ================= 4: seu Jairo pintou a casa de azul, e secou cinza
  const JL: V3 = [JX - 0.2, 1.4, -0.55];
  const muro = (stroke: number, dry: number, kids?: React.ReactNode) => <><MuroJairo stroke={stroke} dry={dry} />{sunAt([JX, 0, 0], 1.3)}{kids}</>;
  add(L[3], (lt) => ({ sky: DAY, fog: [30, 120], col: {}, cam: glide(lt, 1.3, [JX + 3.4, 3.4, 5.4], [JX + 3.0, 3.4, 4.7], [JX - 0.1, 3.7, -1.2], [JX - 0.1, 3.8, -1.2], 44), node: muro(smooth(lt, 0.2, 1.2), 0, <><Jairo pos={JL} rotY={PI - 0.7} expr="smile" idle={t} armR={-2.5 + 0.25 * Math.sin(t * 6)} armL={-0.3} brush />{key([JX, 3.5, -1], 0.6, [3, 3, 5])}</>) }));
  add(W(3, 4), (lt) => ({ sky: DAY, fog: [30, 120], col: {}, cam: glide(lt, 1.0, [JX + 1.4, 3.3, 4.6], [JX + 1.2, 3.5, 4.1], [JX - 0.1, 4.4, -0.55], [JX - 0.1, 4.6, -0.55], 40), node: muro(1, 0, <><Jairo pos={JL} rotY={0.35} expr="smile" idle={t} armR={-1.3 + 0.2 * Math.sin(t * 6)} armL={-0.3} brush />{key([JX, 3, 0], 0.65, [3, 2, 5])}</>) }));
  add(W(3, 11), (lt) => {
    const dry = smooth(lt, 0.25, 0.6);
    return { sky: DAY, fog: [30, 120], col: { holes: [[[JX + 0.3, 4.6, -1.96], 1.3 * (1 - dry)]] }, cam: glide(lt, 1.6, [JX + 1.0, 4.6, 2.6], [JX + 0.9, 4.6, 2.2], [JX + 0.1, 4.5, -2.0], [JX + 0.1, 4.5, -2.0], 44), node: muro(1, dry, <>{dry > 0.05 && dry < 0.99 && <><Glow p={[JX + 0.3, 4.6, -1.6]} s={1.6 * dry} c="#ffffff" o={0.7 * (1 - dry)} /><Glow p={[JX + 0.3, 5.4, -1.4]} s={1.2} c="#ffffff" o={0.5 * (1 - dry)} /></>}{key([JX, 4.4, -1], 0.7, [3, 2, 5])}</>) };
  });

  // ================= 5: meia roxa há trinta e um anos
  const JC: V3 = [JX + 0.6, 0, 0.9];
  const canelas = (pov: boolean) => (lt: number): R => ({ sky: DAY, fog: [30, 120], pov, col: pov ? { k: 1 } : {}, cam: glide(lt, 1.0, [JX + 2.6, 2.2, 7.4], [JX + 2.4, 2.1, 6.8], [JC[0], 1.4, JC[2]], [JC[0], 1.35, JC[2]], 40), node: muro(1, 1, <><Jairo pos={JC} rotY={0.35} expr="smile" idle={t} armR={-0.4} armL={-0.2} brush />{key([JC[0], 1, JC[2]], 0.7, [2, 2, 4])}</>) });
  add(L[4], canelas(false));
  add(W(4, 4), canelas(true));
  const TR: V3 = [JX + 3.2, 0, 2.6];
  add(W(4, 9), (lt) => {
    const tp = teo(TR, -0.7, { expr: "happy", armL: -2.75, headTilt: 0.12 * Math.sin(t * 9) });
    return { sky: DAY, fog: [30, 120], col: { holes: [[potC(tp.pp), 0.7]] }, cam: cu(lt, 1.0, TR, -0.5, 1.45, 3.0, 34), node: muro(1, 1, <>{tp.node}{key([TR[0], 3, TR[2]], 0.75, [-2, 2, 5])}</>) };
  });

  // ================= 6: ninguém me conta por que só um pode ver (quarto, noite)
  const TQ: V3 = [QX - 0.4, 0, 0.9];
  const quarto = (kids?: React.ReactNode) => <><Quarto t={t} /><hemisphereLight args={["#6a7aa8", "#2a2030", 0.9]} />{kids}</>;
  const POTQ: V3 = [QX - 1.6, 2.6, -2.38];
  add(L[5], (lt) => { const tp = teo([QX + 0.6, 0, 0.6], 0.35, { expr: "worried", headTilt: 0.25 }); return { sky: ROOMSKY, fog: [20, 60], col: { holes: [[potC(tp.pp), 0.75]] }, cam: cu(lt, 1.0, [QX + 0.6, 0, 0.6], 0.5, 1.45, 2.9, 38), node: quarto(<>{tp.node}{key([QX + 0.6, 3.2, 0.6], 0.6, [-2, 2, 4])}</>) }; });
  add(W(5, 5), (lt) => ({ sky: ROOMSKY, fog: [20, 60], col: {}, cam: glide(lt, 1.0, [QX + 1.2, 3.6, 0.9], [QX + 3.6, 3.6, 0.9], [QX + 1.4, 3.6, -2.9], [QX + 3.4, 3.6, -2.9], 44), node: quarto(key([QX + 2.4, 3.6, -2.9], 0.7, [0, 1, 4])) }));

  // ================= 7: levei o pote escondido até a janela da Flora (noite)
  const hoodie = (pos: V3, rotY: number, walk: number | null, on = 1) => {
    const yb = walk == null ? 0 : Math.abs(Math.cos(walk)) * 0.07;
    const fz = 0.42; const pp: V3 = [pos[0] + Math.sin(rotY) * fz, 1.75 + yb, pos[2] + Math.cos(rotY) * fz];
    return { pp, node: <><C look={TEO_R6} pos={pos} rotY={rotY} expr="determined" walk={walk} armR={-0.5} armL={-0.5} idle={t} /><Pote p={pp} t={t} s={0.55} on={on} /><Glow p={add3(pp, [0, 0.3, 0])} s={2.2} c="#ffd0ff" o={0.5} /></> };
  };
  add(L[6], (lt) => {
    const hz = hoodie([-1.2, 0, -4 + lt * 1.7], 0, t * 5);
    return { sky: NIGHT, fog: [25, 110], col: { holes: [[add3(hz.pp, [0, 0.25, 0]), 0.9]] }, cam: glide(lt, 1.4, [2.6, 4.4, 9], [2.0, 4.0, 8], [-1.2, 2.2, -3], [-1.2, 2.2, -1], 46), node: ruaNoite(hz.node) };
  });
  add(W(6, 6), (lt) => {
    const z = 1 + lt * 1.7; const hz = hoodie([-1.0, 0, z], 0.3, t * 5);
    return { sky: NIGHT, fog: [25, 110], col: { holes: [[add3(hz.pp, [0, 0.25, 0]), 0.9]] }, cam: { pos: [1.6, 2.8, z + 4.4], look: [-0.9, 2.4, z], fov: 40 }, node: ruaNoite(<>{hz.node}{key([-1, 2.4, z], 0.6, [3, 3, 4])}</>) };
  });
  const TJ: V3 = [3.4, 0, FLORA_Z + 2.4];
  const floraBal = (expr: any = "smile", o: { armR?: number; mouth?: number; head?: number } = {}) => <Flora pos={BAL} rotY={-PI / 2} expr={expr} idle={t} armR={o.armR ?? -0.2} armL={-0.2} mouth={o.mouth ?? 0} headTilt={o.head ?? 0} />;
  add(W(6, 9), (lt) => {
    const tp = teo(TJ, PI / 2, { expr: "smile" });
    const up = smooth(lt, 0.2, 0.8);
    return { sky: NIGHT, fog: [25, 110], col: { holes: [[potC(tp.pp), 0.8]] }, cam: glide(lt, 1.2, [-1.2, 1.8, 23], [-1.0, 2.1, 21.6], [5.2, 4.6, 14.4], [5.4, 5.2, 14.4], 46), node: ruaNoite(<>{tp.node}<group position={[0, (up - 1) * 1.2, 0]}>{floraBal("smile")}</group><CaixaM p={[5.6, 5.95, FLORA_Z + 3.6]} rotY={-PI / 2} s={0.7} />{key([5.6, 6, 14.4], 0.7, [-4, 2, 3])}</>, (i) => (i === 101 || i === 103 || i % 7 === 2 ? 1 : 0)) };
  });

  // ================= 8: abri a tampa sozinho, e o cabelo dela acendeu laranja
  const balNoite = (kids: React.ReactNode) => ruaNoite(<>{kids}<CaixaM p={[5.6, 5.95, FLORA_Z + 3.6]} rotY={-PI / 2} s={0.7} /></>, (i) => (i === 101 || i === 103 || i % 7 === 2 ? 1 : 0));
  add(L[7], (lt) => {
    const op = smooth(lt, 0.3, 1.0);
    const tp = teo(TJ, PI / 2, { expr: "determined", open: op, potRot: [0, 0, 0] });
    const c = potC(tp.pp);
    const lid: V3 = add3(tp.pp, [0, 0.85, 0]);
    return { sky: NIGHT, fog: [25, 110], col: { holes: [[c, 0.9]] }, cam: glide(lt, 1.2, add3(c, [-0.3, 0.6, 2.1]), add3(c, [-0.2, 0.5, 1.7]), add3(c, [0, 0.15, 0]), add3(c, [0, 0.2, 0]), 40), node: balNoite(<>{tp.node}<Limb a={add3(lid, [-1.4, 1.2, 0.4])} b={add3(lid, [-0.05, 0.12 + op * 0.4, 0.15])} w={0.42} sleeve="#f2b632" skin="#b9774f" cuff="#3a8aff" />{key(c, 0.8, [-2, 2, 3])}</>) };
  });
  add(W(7, 4), (lt) => {
    const tp = teo(TJ, PI / 2, { expr: "shocked", open: 1, potRot: [0, 0, 0] });
    const c = potC(tp.pp); const hh = smooth(lt, 0, 0.5) * 5.6;
    const fh = floraHead(BAL);
    return { sky: NIGHT, fog: [25, 110], col: { holes: [[c, 1.0], [add3(c, [0, hh * 0.3, 0]), 1.0], [add3(c, [0, hh * 0.65, 0]), 1.0], [add3(c, [0, hh, 0]), 1.1], ...(lt > 0.5 ? [[fh, 1.1 * smooth(lt, 0.5, 0.6)] as [V3, number]] : [])] }, cam: glide(lt, 0.6, [-0.6, 3.0, 24.5], [-0.4, 3.2, 23.6], [4.6, 5.0, 14.2], [4.8, 5.2, 14.2], 46), node: balNoite(<>{tp.node}<group rotation={[0, 0, 0]}><Coluna p={add3(c, [0, 0.3, 0])} t={t} h={hh} /></group>{floraBal(lt > 0.55 ? "shocked" : "smile")}{key([5.6, 6, 14.4], 0.7, [-4, 2, 3])}</>) };
  });
  const FC = (lt: number, a: number, d = 1.45): Cam => cu(lt, 1.2, BAL, -PI / 2 + a, d, 3.0, 34);
  const hairHole = (r = 1.05): [V3, number] => [floraHead(BAL), r];
  add(W(7, 8), (lt) => ({ sky: NIGHT, fog: [25, 110], col: { holes: [hairHole()] }, cam: FC(lt, -0.35), node: balNoite(<>{floraBal("shocked", { armR: -2.6 })}<Glow p={add3(floraHead(BAL), [-0.3, 0.3, 0])} s={3} c="#ffa04a" o={0.35} />{key(floraHead(BAL), 0.8, [-3, 1, 2])}</>) }));

  // ================= 9: por três segundos. Depois, cinza de novo.
  add(L[8], (lt) => ({ sky: NIGHT, fog: [25, 110], col: { holes: [hairHole()] }, cam: FC(lt, 0.3, 1.5), node: balNoite(<>{floraBal("happy", { armR: -2.6 })}{key(floraHead(BAL), 0.8, [-3, 1, -2])}</>) }));
  add(SOME_AT, (lt) => ({ sky: NIGHT, fog: [25, 110], col: { holes: [hairHole(1.05 * (1 - smooth(lt, 0.0, 0.55)))] }, cam: glide(lt, 0.7, [1.0, 5.6, 20.5], [1.2, 5.8, 20.0], [5.9, 7.0, 14.4], [5.9, 7.1, 14.4], 40), node: balNoite(<>{floraBal("worried", { armR: -2.4 })}{key([5.6, 6, 14.4], 0.7, [-4, 2, 3])}</>) }));
  add(W(8, 5) + 0.05, (lt) => {
    const tp = teo(TJ, PI / 2 - 0.6, { expr: "worried", empty: true, on: 0, headTilt: 0.3 });
    return { sky: NIGHT, fog: [25, 110], col: {}, cam: cu(lt, 1.0, TJ, PI / 2 - 0.3, 1.45, 3.0, 34), node: balNoite(<>{tp.node}{key([TJ[0], 3, TJ[2]], 0.7, [-3, 2, 2])}</>) };
  });

  // ================= 10: FLORA — "Téo... o que foi isso?"
  add(L[9] - 0.1, (lt) => ({ sky: NIGHT, fog: [25, 110], col: {}, cam: FC(lt, 0.1, 1.45), node: balNoite(<>{floraBal("shocked", { armR: -2.5, mouth: say(9) })}{key(floraHead(BAL), 0.8, [-3, 1, 1])}</>) }));

  // ================= 11: e a rua inteira viu o clarão
  add(L[10], (lt) => {
    const k = lt;
    const lit = (i: number) => (i === 101 || i === 103 ? 1 : smooth(k, ((i * 37) % 23) / 23 * 0.8, ((i * 37) % 23) / 23 * 0.8 + 0.1));
    return { sky: NIGHT, fog: [30, 140], col: {}, cam: glide(lt, 1.0, [0.5, 5.2, 30], [0.3, 4.8, 28.5], [0, 3.6, 14], [0, 3.8, 14], 46), node: ruaNoite(<>
      <C look={PIJ1} pos={[-5.6, 0, 12]} rotY={1.0} expr="shocked" idle={t} armR={-0.3} armL={-0.2} />
      <C look={PIJ2} pos={[5.4, 0, 24]} rotY={-1.9} expr="shocked" idle={t + 1} armR={-0.3} armL={-0.2} />
      <C look={VZA} pos={[-5.5, 0, -12]} rotY={1.3} expr="shocked" idle={t + 2} />
      <Jairo pos={[-5.0, 0, 22]} rotY={2.2} pij touca expr="shocked" idle={t} armR={-1.6} armL={-0.2} />
      {teo([2.6, 0, 14.4], PI / 2, { expr: "shocked", on: 0, empty: true }).node}
    </>, lit) };
  });
  const TC: V3 = [2.6, 0, 14.4];
  add(W(10, 6), (lt) => ({ sky: NIGHT, fog: [25, 110], col: {}, cam: cu(lt, 0.8, TC, 0.4, 1.45, 3.0, 34, shake(t, W(10, 6), 0.03)), node: ruaNoite(<>{teo(TC, 0.2, { expr: "shocked", armR: 0.5, empty: true, on: 0 }).node}{key([TC[0], 3, TC[2]], 0.7, [3, 2, 5])}</>, (i) => (i % 2 ? 1 : 0)) }));

  // ================= 12: no fundo do pote vazio, tinha um bilhete
  const MAC: V3 = [-2.0, 2.6, 6.0];
  add(L[11], (lt) => {
    const fall = smooth(lt, 0.35, 0.95);
    return { sky: NIGHT, fog: [25, 110], col: {}, cam: glide(lt, 1.1, add3(MAC, [1.0, 0.3, 3.8]), add3(MAC, [0.8, 0.2, 3.3]), add3(MAC, [0, -0.3, 0]), add3(MAC, [0, -0.4, 0]), 42), node: ruaNoite(<>
      <Pote p={add3(MAC, [0, 0.5, 0])} t={t} s={0.9} empty open={1} rot={[PI, 0, 0.15]} />
      <Limb a={add3(MAC, [1.8, 0.3, -0.6])} b={add3(MAC, [0.45, 0.1, 0])} w={0.42} sleeve="#f2b632" skin="#b9774f" cuff="#3a8aff" />
      <Bilhete p={add3(MAC, [0, -0.4 - fall * 0.9, 0.05])} r={[0, 0.3 + fall * 1.5, fall * 0.6]} s={0.8} fold={1} />
      {key(MAC, 0.8, [2, 2, 3])}
    </>) };
  });
  const NOTE: V3 = [-2.0, 2.4, 6.0];
  const nota = (k: number, unfold: number, hole: boolean) => <>
    <Bilhete p={NOTE} r={[-0.5, 0, 0]} s={0.35 + 0.65 * unfold} k={k} fold={unfold < 0.3 ? 1 : 0} />
    <Limb a={add3(NOTE, [-1.5, -1.0, 0.9])} b={add3(NOTE, [-0.55, -0.1, 0.2])} w={0.36} sleeve="#f2b632" skin="#b9774f" cuff="#3a8aff" />
    <Limb a={add3(NOTE, [1.5, -1.0, 0.9])} b={add3(NOTE, [0.55, -0.1, 0.2])} w={0.36} sleeve="#f2b632" skin="#b9774f" cuff="#3a8aff" />
    {hole && <Glow p={add3(NOTE, [0, 0, 0.1])} s={2.4} c="#7aff9a" o={0.3} />}
    <pointLight position={add3(NOTE, [0, 1.2, 1.6])} intensity={10} distance={6} color="#ffe8c0" />
  </>;
  add(W(11, 5), (lt) => ({ sky: NIGHT, fog: [25, 110], col: {}, cam: glide(lt, 1.0, add3(NOTE, [0, 2.4, 3.3]), add3(NOTE, [0, 2.2, 3.0]), NOTE, NOTE, 50), node: ruaNoite(nota(0, smooth(lt, 0.1, 0.7), false)) }));

  // ================= 13: duas palavras: abrir junto (VIRADA + escrita ao vivo)
  add(L[12], (lt) => ({ sky: NIGHT, fog: [25, 110], col: {}, cam: glide(lt, 1.0, add3(NOTE, [0.2, 2.2, 3.0]), add3(NOTE, [0.1, 2.0, 2.7]), NOTE, NOTE, 50), node: ruaNoite(nota(0, 1, false)) }));
  add(FLASH_AT, (lt) => ({ sky: NIGHT, fog: [25, 110], flash: lt < 0.13 ? 1 - (lt / 0.13) * 0.3 : 0, col: { holes: [[NOTE, 1.0]] }, cam: glide(lt, 1.3, add3(NOTE, [0, 2.0, 2.8]), add3(NOTE, [0, 1.85, 2.55]), NOTE, NOTE, 50), node: ruaNoite(nota(smooth(lt, 0.05, 0.9), 1, true)) }));

  // ================= 14: o pote nunca foi pra um só guardar
  const TT: V3 = [-2.0, 0, 6.0];
  add(L[13], (lt) => ({ sky: NIGHT, fog: [25, 110], col: {}, cam: cu(lt, 1.0, TT, 0.3, 1.45, 3.0, 34), node: ruaNoite(<>{teo(TT, 0.3, { expr: "shocked", pot: false, armR: -0.9 }).node}<Bilhete p={handLocal(TT, 0.3, -0.9, 1)} r={[-0.3, 0.3, 0]} s={0.45} k={1} />{key([TT[0], 3, TT[2]], 0.8, [2, 2, 5])}</>) }));
  add(W(13, 4), (lt) => ({ sky: ROOMSKY, fog: [20, 60], col: {}, cam: glide(lt, 1.0, [QX + 4.0, 3.5, 0.6], [QX + 1.8, 3.7, 0.5], [QX + 3.4, 3.5, -2.9], [QX + 1.6, 3.7, -2.9], 44), node: quarto(key([QX + 2.4, 3.6, -2.9], 0.7, [0, 1, 4])) }));

  // ================= 15: chamei a rua toda pra praça, e cada um pôs a mão na tampa
  add(L[14], (lt) => {
    const z = -4 + lt * 3.0;
    return { sky: NIGHT, fog: [25, 120], col: {}, cam: { pos: [1.6, 3.3, z + 7.2], look: [-0.6, 2.6, z - 1], fov: 46 }, node: ruaNoite(<>
      <C look={TEO_R6} pos={[-0.6, 0, z]} rotY={0.15} expr="happy" walk={t * 8} armR={-2.9 + 0.3 * Math.sin(t * 10)} armL={-0.3} idle={t} />
      <C look={PIJ1} pos={[-4.8, 0, z - 6]} rotY={0.8} expr="smile" walk={t * 5} idle={t} />
      <C look={VZC} pos={[4.6, 0, z - 9]} rotY={-0.6} expr="smile" walk={t * 5 + 1} idle={t} />
      <Jairo pos={[-4.6, 0, z - 13]} rotY={0.6} pij touca expr="worried" idle={t} />
    </>, (i) => (i % 3 ? 1 : 0)) };
  });
  const POT_F: V3 = [PX, 1.92, 0];
  const pracaNoite = (kids?: React.ReactNode) => <><Praca t={t} lamps={1} />{moonAt([PX, 0, 0], 1.4)}{kids}</>;
  const RR = 3.6, AJ = 0.785, AF = -0.785;
  const roda = (exclude: number[] = []) => <>{RODA.map((r, i) => exclude.includes(i) ? null : <C key={i} look={r.look} pos={[PX + Math.sin(r.a) * RR, 0, Math.cos(r.a) * RR]} rotY={r.a + PI} expr="smile" idle={t + i} armR={-1.1} armL={-0.2} />)}</>;
  const TPR: V3 = [PX, 0, RR];
  const JPR: V3 = [PX + Math.sin(AJ) * RR, 0, Math.cos(AJ) * RR];
  const FPR: V3 = [PX + Math.sin(AF) * RR, 0, Math.cos(AF) * RR];
  const trio = (o: { pot?: React.ReactNode; tExpr?: any; jMouth?: number; jExpr?: any; noF?: boolean; noT?: boolean } = {}) => <>
    {!o.noT && <C look={TEO_R6} pos={TPR} rotY={PI} expr={o.tExpr ?? "determined"} idle={t} armR={-1.1} armL={-0.2} />}
    {!o.noT && <Cracha pos={TPR} rotY={PI} />}
    <Jairo pos={JPR} rotY={AJ + PI} pij touca expr={o.jExpr ?? "smile"} mouth={o.jMouth ?? 0} idle={t} armR={-1.1} armL={-0.2} />
    {!o.noF && <Flora pos={FPR} rotY={AF + PI} expr="smile" idle={t} armR={-1.1} armL={-0.2} />}
    {o.pot ?? <Pote p={POT_F} t={t} s={1.2} empty on={0} />}
  </>;
  add(W(14, 6), (lt) => ({ sky: NIGHT, fog: [30, 140], col: {}, cam: glide(lt, 1.4, [PX + 1.0, 13, 14], [PX + 0.6, 11.5, 12], [PX, 1.4, 0], [PX, 1.4, 0], 44), node: pracaNoite(<>{roda()}{trio()}</>) }));
  // mãos de todos na tampa
  const maos = (rot: number, n = 9) => <>{Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2 + rot;
    const tip: V3 = [POT_F[0] + Math.sin(a) * 0.32, POT_F[1] + 1.2 * 1.2 + 0.05, POT_F[2] + Math.cos(a) * 0.32];
    const base: V3 = [POT_F[0] + Math.sin(a) * 2.2, POT_F[1] + 1.6, POT_F[2] + Math.cos(a) * 2.2];
    const sk = ["#b9774f", "#e8b896", "#c98a5c", "#f0c8a8", "#a8693f", "#e3b48f"][i % 6];
    const sl = ["#f2b632", "#4a6a9a", "#9ab0d8", "#f4f0e6", "#2f8a7a", "#c8507a", "#d9a62a", "#f8e0ea", "#7a58a8"][i % 9];
    return <Limb key={i} a={base} b={tip} w={0.24} sleeve={sl} skin={sk} cuff={i === 0 ? "#3a8aff" : undefined} />;
  })}</>;
  add(W(14, 8), (lt) => ({ sky: NIGHT, fog: [30, 140], col: {}, cam: glide(lt, 1.6, [PX + 5.6, 5.6, 2.6], [PX + 5.0, 5.3, 2.3], [PX, 2.6, 0], [PX, 2.7, 0], 42), node: pracaNoite(<>{roda()}{trio()}{maos(0, 9)}{key([PX, 3.2, 0], 0.7, [2, 3, 3])}</>) }));

  // ================= 16: SEU JAIRO — "Se não der nada, eu volto pra cama."
  add(L[15] - 0.1, (lt) => ({ sky: NIGHT, fog: [30, 140], col: {}, cam: cu(lt, 1.2, JPR, AJ + PI + 0.45, 1.45, 3.0, 34), node: pracaNoite(<>{trio({ jMouth: say(15), jExpr: "talk", noF: true, noT: true })}{key([JPR[0], 3, JPR[2]], 0.75, [-2, 2, 4])}</>) }));
  add(W(15, 4), (lt) => ({ sky: NIGHT, fog: [30, 140], col: {}, cam: glide(lt, 1.2, [PX + 1.6, 6.2, -6.6], [PX + 1.5, 6.0, -6.0], [PX + 1.4, 2.6, 1.8], [PX + 1.4, 2.6, 1.8], 44), node: pracaNoite(<>{roda()}{trio({ jMouth: say(15), jExpr: "talk" })}{key([PX, 3, 1.5], 0.7, [3, 3, 5])}</>) }));

  // ================= 17: a gente girou junto
  add(L[16], (lt) => {
    const r = smooth(lt, 0.1, 0.6) * 0.9; const on = smooth(lt, 0.5, 1.2);
    return { sky: NIGHT, fog: [30, 140], col: { holes: [[add3(POT_F, [0, 0.6, 0]), 1.1 * on]] }, cam: glide(lt, 1.2, [PX - 5.4, 5.4, -2.4], [PX - 4.9, 5.1, -2.2], [PX, 2.7, 0], [PX, 2.8, 0], 42), node: pracaNoite(<>{roda()}{trio({ pot: <></> })}<Pote p={POT_F} t={t} s={1.2} on={on} open={smooth(lt, 0.55, 1.1) * 0.25} rot={[0, r * 0.3, 0]} />{maos(r, 9)}{key([PX, 3.2, 0], 0.7, [2, 3, 3])}</>) };
  });

  // ================= 18: a cor subiu e caiu primeiro no cabelo da Flora
  const pracaChuva = (kids: React.ReactNode, on = 1) => pracaNoite(<>{kids}<ChuvaCor c={[PX, 0, 0]} t={t} w={14} h={14} n={120} on={on} /></>);
  add(L[17], (lt) => {
    const hh = smooth(lt, 0, 0.6) * 26;
    return { sky: NIGHT, fog: [30, 160], col: { holes: [[add3(POT_F, [0, 1, 0]), 2.2], [add3(POT_F, [0, hh * 0.25, 0]), 3.0], [add3(POT_F, [0, hh * 0.5, 0]), 3.5], [add3(POT_F, [0, hh * 0.8, 0]), 4.0]] }, cam: glide(lt, 1.2, [PX + 2, 1.6, 16], [PX + 1.6, 1.8, 15], [PX, 6, 0], [PX, 8, 0], 52), node: pracaNoite(<>{roda()}{trio({ pot: <Pote p={POT_F} t={t} s={1.2} open={1} on={1} />, tExpr: "shocked" })}<Coluna p={add3(POT_F, [0, 1.0, 0])} t={t} h={hh} /></>) };
  });
  const FPh = floraHead(FPR);
  add(W(17, 6), (lt) => ({ sky: NIGHT, fog: [30, 140], col: { holes: [[FPh, 1.25 * smooth(lt, 0.1, 0.6)]] }, cam: cu(lt, 1.2, FPR, AF + PI - 0.3, 1.45, 3.0, 34), node: pracaChuva(<>{trio({ noT: true, pot: <Pote p={POT_F} t={t} s={1.2} open={1} on={1} /> })}<Glow p={add3(FPh, [0, 0.2, 0.3])} s={3} c="#ffa04a" o={0.3 * smooth(lt, 0.1, 0.5)} />{key(FPh, 0.8, [-2, 2, 3])}</>) }));

  // ================= 19: FLORA — "É laranja mesmo!"
  const FPm = handLocal(FPR, AF + PI, -1.5, 1);
  add(L[18] - 0.1, (lt) => ({ sky: NIGHT, fog: [30, 140], col: { holes: [[add3(FPh, [0, -0.6, 0]), 2.1]] }, cam: cu(lt, 1.0, FPR, AF + PI + 0.25, 1.45, 3.0, 34), node: pracaChuva(<>
    <Flora pos={FPR} rotY={AF + PI} expr="happy" mouth={say(18)} idle={t} armR={-1.5} armL={-2.6} bob={0.03 * Math.abs(Math.sin(t * 9))} />
    <Espelho p={[FPm[0], FPm[1] + 0.35, FPm[2]]} r={[0, AF + PI + PI + 0.4, 0]} s={0.9} />
    {key(FPh, 0.85, [-2, 2, 3])}
  </>) }));

  // ================= 20: depois, o céu, as casas e a meia roxa do seu Jairo
  add(L[19], (lt) => ({ sky: "#4a7ad8", fog: [40, 220], col: { top: smooth(lt, 0.4, 1.1) * 0.5 }, cam: glide(lt, 1.1, [PX + 2, 2.0, 18], [PX + 1.6, 2.4, 17], [PX, 9, -10], [PX, 10, -10], 56), node: pracaChuva(<>{roda()}{trio({ pot: <Pote p={POT_F} t={t} s={1.2} open={1} on={1} /> })}{Array.from({ length: 30 }, (_, i) => <Glow key={i} p={[PX - 60 + ((i * 47) % 120), 30 + ((i * 29) % 30), -80]} s={1.2} c="#ffffff" o={0.9} />)}</>, 0.6) }));
  add(W(19, 4), (lt) => ({ sky: "#24408a", fog: [30, 140], col: { top: 0.35 + smooth(lt, 0.0, 0.6) * 0.75 }, cam: glide(lt, 0.7, [0.4, 4.0, 30], [0.2, 4.4, 27], [0, 4, 0], [0, 4.4, 0], 46), node: ruaNoite(null, (i) => (i % 3 === 0 ? 0 : 1)) }));
  const JS: V3 = [PX - 1.5, 0, 6.2];
  add(W(19, 7), (lt) => ({ sky: "#24408a", fog: [30, 140], col: { k: 1 }, cam: glide(lt, 1.0, [JS[0] + 1.6, 1.6, JS[2] + 4.8], [JS[0] + 1.4, 1.5, JS[2] + 4.2], [JS[0], 1.0, JS[2]], [JS[0], 0.95, JS[2]], 40), node: pracaNoite(<><Jairo pos={JS} rotY={0.2} pij touca expr="shocked" idle={t} />{key([JS[0], 1, JS[2]], 0.8, [2, 2, 4])}</>) }));

  // ================= 21: SEU JAIRO — "Meia roxa?! Trinta e um anos!"
  add(L[20] - 0.1, (lt) => ({ sky: "#24408a", fog: [30, 140], col: { k: 1 }, cam: cu(lt, 1.2, JS, 0.25, 1.45, 2.9, 34, shake(t, L[20] + 0.3, 0.025)), node: pracaNoite(<><Jairo pos={JS} rotY={0.2} pij touca expr="shocked" mouth={say(20)} idle={t} headTilt={0.35} armR={-0.9} armL={-0.9} />{key([JS[0], 3, JS[2]], 0.85, [2, 2, 4])}</>) }));
  add(W(20, 2), (lt) => ({ sky: "#24408a", fog: [30, 140], col: { k: 1 }, cam: glide(lt, 1.2, [JS[0] + 1.2, 3.4, JS[2] + 8], [JS[0] + 1.0, 3.3, JS[2] + 7.2], [JS[0] + 0.6, 2.4, JS[2] - 1.5], [JS[0] + 0.6, 2.4, JS[2] - 1.5], 44), node: pracaNoite(<>
    <Jairo pos={JS} rotY={0.2} pij touca expr="shocked" mouth={say(20)} idle={t} headTilt={0.3} armR={-0.9} armL={-0.9} />
    <C look={PIJ1} pos={[JS[0] - 2.8, 0, JS[2] - 2.6]} rotY={0.4} expr="happy" idle={t} bob={0.04 * Math.abs(Math.sin(t * 8))} armR={-0.6} armL={-0.5} />
    <C look={VZC} pos={[JS[0] + 3.0, 0, JS[2] - 2.8]} rotY={-0.4} expr="happy" idle={t + 1} bob={0.04 * Math.abs(Math.sin(t * 8 + 1))} />
    <Flora pos={[JS[0] + 0.4, 0, JS[2] - 4.4]} rotY={0} expr="happy" idle={t} armR={-0.4} />
    {key([JS[0], 3, JS[2]], 0.8, [2, 3, 6])}
  </>) }));

  // ================= 22: a Flora se mudou com o cabelo mais laranja da estrada (dia, colorido)
  const truck = (z: number) => <CaminhaoM p={[1.6, 0, z]} boxes={false} flora={<Flora pos={[-0.95, -0.15, 3.3]} rotY={-PI / 2} expr="happy" idle={t} armR={-2.8 + 0.3 * Math.sin(t * 10)} armL={-0.2} />} />;
  add(L[21], (lt) => ({ sky: DAY, fog: [40, 220], col: { k: 1 }, cam: glide(lt, 1.0, [-3.6, 3.2, 16], [-3.4, 3.2, 15.2], [0.4, 2.8, 6], [0.4, 2.8, 8], 46), node: ruaDia2(<>{truck(2 + (t - L[21]) * 3.2)}
    <C look={TEO_R6} pos={[-5.0, 0, 12]} rotY={1.7} expr="happy" idle={t} armR={-2.8 + 0.3 * Math.sin(t * 9)} armL={-0.2} /><Cracha pos={[-5.0, 0, 12]} rotY={1.7} />
    <Jairo pos={[-5.4, 0, 15.2]} rotY={1.9} expr="happy" idle={t} armR={-2.8 + 0.3 * Math.sin(t * 9 + 1)} armL={-0.2} />
  </>) }));
  add(W(21, 6), (lt) => { const z = 4 + (t - L[21]) * 3.2; const fh: V3 = [1.6 - 0.95, 3.0, z + 3.3]; return { sky: DAY, fog: [40, 220], col: { k: 1 }, cam: { pos: [fh[0] - 4.4, fh[1] + 0.3, fh[2] + 1.2], look: [fh[0], fh[1] - 0.1, fh[2]], fov: 36 }, node: ruaDia2(<>{truck(z)}</>) }; });
  const TW: V3 = [-4.0, 0, 15.6];
  add(W(21, 8), (lt) => ({ sky: DAY, fog: [40, 220], col: { k: 1 }, cam: glide(lt, 1.2, [1.8, 3.1, 24.5], [1.5, 3.1, 23.6], [-4.4, 2.6, 17.4], [-4.4, 2.6, 17.4], 42), node: ruaDia2(<>
    <C look={TEO_R6} pos={TW} rotY={1.0} expr="happy" idle={t} armR={-2.8 + 0.3 * Math.sin(t * 9)} armL={-0.2} /><Cracha pos={TW} rotY={1.0} />
    <Jairo pos={[-4.6, 0, 18.9]} rotY={1.1} expr="happy" idle={t} armR={-2.8 + 0.3 * Math.sin(t * 9 + 1)} armL={-0.2} />
    
  </>) }));

  // ================= 23: nessa cidade, ninguém enxergava as cores. Faltava abrir junto.
  const pracaDia = (kids?: React.ReactNode) => <><Praca t={t} lamps={0} />{softDay([PX, 0, 0])}{kids}</>;
  const finalNode = <>{roda([1, 4])}<Pote p={POT_F} t={t} s={1.2} open={1} on={0.8} /><Bilhete p={[PX + 0.9, 2.2, 0.7]} r={[-0.2, 0.6, 0]} s={0.55} k={1} /></>;
  add(L[22], (lt) => ({ sky: DAY, fog: [40, 220], col: { k: 1 }, cam: glide(lt, 1.4, [PX + 4.5, 3.2, 9.5], [PX + 3.6, 3.4, 8.4], [PX, 2.0, 0], [PX, 2.1, 0], 46), node: pracaDia(<>{finalNode}<C look={TEO_R6} pos={[PX + 1.6, 0, 2.6]} rotY={0.6} expr="happy" idle={t} armR={-0.3} armL={-0.2} /><Cracha pos={[PX + 1.6, 0, 2.6]} rotY={0.6} /></>) }));
  const TF: V3 = [PX + 1.6, 0, 2.6];
  add(W(22, 4), (lt) => ({ sky: DAY, fog: [40, 220], col: { k: 1 }, cam: cu(lt, 1.0, TF, 0.6, 1.45, 2.8, 34), node: pracaDia(<>{finalNode}<C look={TEO_R6} pos={TF} rotY={0.6} expr="happy" idle={t} armR={-0.3} armL={-0.2} /><Cracha pos={TF} rotY={0.6} /></>) }));
  add(W(22, 6), (lt) => ({ sky: DAY, fog: [50, 260], col: { k: 1 }, cam: glide(lt, 1.5, [PX + 2.5, 3.0, 10], [PX + 3.5, 10, 18], [PX, 2.2, 0], [PX, 1.5, -6], 46), node: pracaDia(<>{finalNode}<C look={TEO_R6} pos={TF} rotY={0.6} expr="happy" idle={t} armR={-2.8 + 0.3 * Math.sin(t * 9)} armL={-0.2} /><Cracha pos={TF} rotY={0.6} /><Flora pos={[PX - 1.8, 0, 2.8]} rotY={-0.5} expr="happy" idle={t} /><Jairo pos={[PX + 3.4, 0, 0.2]} rotY={1.2} expr="happy" idle={t} /></>) }));

  if (t >= END_AT) return { kind: "end", t: t - END_AT };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}

// ---------- projeção (para o furo de cor seguir o pote na tela) ----------
const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: number[]) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const proj = (cam: Cam, p: V3, wpx: number, hpx: number) => {
  const f = norm(sub(cam.look, cam.pos)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f);
  const d = sub(p, cam.pos); const z = dot(d, f);
  if (z < 0.05) return null;
  const F = (hpx / 2) / Math.tan((cam.fov * PI) / 360);
  return { x: wpx / 2 + (dot(d, r) / z) * F, y: hpx / 2 - (dot(d, u) / z) * F, s: F / z };
};
const Cinza: React.FC<{ col: Col; cam: Cam; w: number; h: number }> = ({ col, cam, w, h }) => {
  const k = col.k ?? 0;
  const layers: string[] = [];
  for (const [p, r] of col.holes ?? []) {
    if (r <= 0.01) continue;
    const q = proj(cam, p, w, h); if (!q) continue;
    const R = r * q.s;
    layers.push(`radial-gradient(circle at ${q.x.toFixed(1)}px ${q.y.toFixed(1)}px, transparent ${(R * 0.7).toFixed(1)}px, black ${R.toFixed(1)}px)`);
  }
  if (col.top !== undefined && col.top > 0) { const Y = col.top * h * 1.1; layers.push(`linear-gradient(to bottom, transparent ${(Y - 90).toFixed(0)}px, black ${(Y + 90).toFixed(0)}px)`); }
  if (k >= 1) return null;
  const g = 1 - k;
  const mask = layers.length ? layers.join(", ") : undefined;
  return <AbsoluteFill style={{ backdropFilter: `grayscale(${g}) brightness(${1 - 0.07 * g}) contrast(${1 + 0.16 * g})`, WebkitBackdropFilter: `grayscale(${g})`, ...(mask ? { WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: layers.length > 1 ? "source-in" : undefined, maskComposite: layers.length > 1 ? "intersect" : undefined } as any : {}) }} />;
};
const Lente: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 62% 48% at 50% 48%, transparent 70%, rgba(255,210,80,0.18) 88%, rgba(0,0,0,0.55) 100%)" }} />
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 46, color: "#1a1a1a", background: "linear-gradient(90deg,#ff5a4a,#ffd400,#3fd16b,#3a8aff,#a65aff)", borderRadius: 14, padding: "8px 24px", border: "5px solid #111" }}>OS OLHOS DO GUARDIÃO</span></div>
  </AbsoluteFill>
);

const RAINBOW = ["#ff4a3a", "#ff8a1f", "#ffd400", "#3fd16b", "#3a8aff", "#a65aff"];
const Arco: React.FC<{ txt: string; size: number }> = ({ txt, size }) => <span>{txt.split("").map((ch, i) => <span key={i} style={{ color: ch === " " ? undefined : RAINBOW[i % 6] }}>{ch}</span>)}</span>;
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0e1428", alignItems: "center", justifyContent: "flex-start", paddingTop: 460, opacity: smooth(t, 0, 0.2) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${1 + 0.04 * t})`, WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>
      <div style={{ fontSize: 80, lineHeight: 1.1 }}>FALTAVA</div>
      <div style={{ fontSize: 104, lineHeight: 1.1 }}><Arco txt="ABRIR JUNTO" size={104} /></div>
      <div style={{ fontSize: 64, marginTop: 70 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  if (t >= 2.4) return null;
  const k = 1 - smooth(t, 2.15, 2.4);
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 104, lineHeight: 1.06, WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.45)", opacity: k }}>
      <div style={{ color: "#ffffff" }}>NINGUÉM ENXERGA</div>
      <div><Arco txt="AS CORES" size={104} /></div>
    </div>
  );
};
const Burst: React.FC<{ t: number }> = ({ t }) => {
  const items = [
    { at: W(3, 11), txt: "AZUL", col: "#3a8aff", dur: 0.75 },
    { at: W(3, 13) + 0.05, txt: "FSSS... CINZA", col: "#b8b8b8", dur: 0.75 },
    { at: W(4, 6), txt: "31 ANOS", col: "#a65aff", dur: 0.9 },
    { at: W(7, 9), txt: "LARANJA!", col: "#ff7a1a", dur: 0.85 },
    { at: L[8], txt: "3", col: "#ff3b30", dur: 0.48 },
    { at: L[8] + 0.5, txt: "2", col: "#ff3b30", dur: 0.48 },
    { at: L[8] + 1.0, txt: "1", col: "#ff3b30", dur: 0.48 },
    { at: W(10, 6), txt: "TODO MUNDO VIU", col: "#ffd400", dur: 0.6 },
    { at: W(16, 2), txt: "CLACK!", col: "#ffd400", dur: 0.6 },
    { at: W(19, 8), txt: "ROXA!", col: "#a65aff", dur: 0.7 },
  ];
  const it = items.find((x) => t >= x.at && t < x.at + x.dur);
  if (!it) return null;
  const d = t - it.at;
  const sc = (0.5 + 0.6 * smooth(d, 0, 0.12)) * (1 + 0.05 * Math.sin(d * 60));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -380 }}>
      <svg width={1080} height={1080} style={{ position: "absolute" }}>
        {[0, 1].map((q) => <circle key={q} cx={540} cy={540} r={120 + (d * 900 + q * 120) % 500} fill="none" stroke={it.col} strokeWidth={14} opacity={Math.max(0, 0.8 - d * 1.1)} />)}
      </svg>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: it.txt.length > 8 ? 110 : it.txt.length <= 2 ? 300 : 170, color: it.col, WebkitTextStroke: "20px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${sc})`, opacity: Math.min(1, (it.dur - d) * 5), textShadow: "0 12px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>{it.txt}</div>
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9), palavra de cor na própria cor =================
const COLW: [RegExp, string][] = [[/^laranja/i, "#ff7a1a"], [/^azul/i, "#3a8aff"], [/^roxa/i, "#b06aff"], [/^cinza/i, "#a8a8a8"], [/^(cores|colorido|cor)$/i, "rainbow"]];
const HOT = /flora|pote|guardião|jairo|tinta|meia|janela|tampa|bilhete|abrir|junto|praça|clarão|céu|casas|cabelo|cidade|trinta|três|segundos|amanhã|estrada/i;
const DANGER = /^ninguém|^nunca|^sozinho/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, "").replace(/[?!]+$/, "").replace(/^\.+/, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const cw = COLW.find(([re]) => re.test(txt));
  const col = cw ? cw[1] : DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 11 ? 92 : txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col === "rainbow" ? "white" : col }}>{col === "rainbow" ? <Arco txt={txt.toUpperCase()} size={136} /> : txt}</div>
    </AbsoluteFill>
  );
};

export const Cor: React.FC<{ clean?: boolean }> = ({ clean }) => {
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
          <Sky c={s3.sky ?? DAY} fog={s3.fog ?? [40, 200]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3 && <Cinza col={s3.col ?? {}} cam={s3.cam} w={width} h={height} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.25) 100%)" }} />}
      {s3?.pov && !clean && <Lente />}
      {!clean && <Burst t={t} />}
      {!clean && <Gancho t={t} />}
      {!clean && shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};
// quadro limpo (sem legenda) para o capista
export const CorLimpo: React.FC = () => <Cor clean />;
void VZA; void PIJ1; void PIJ2; void Guardioes;
