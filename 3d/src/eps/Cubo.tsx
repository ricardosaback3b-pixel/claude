// "Nessa cidade, as salas trocam de lugar" (cubo-das-salas, sex 25/12/2026, 21:52) — MODELO 2.
// Base: estrutura de Toque3.tsx (planos por shotAt, HUD, legenda de 1 palavra, cartão final). Peças em cubo_parts.tsx.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./cubo_timing.json";
import amp from "./cubo_amp.json";
import { Cam, smooth, glide, cu, shake, Glow, C, Sky, CamRig, Key, B } from "./trem_parts";
import { Sun } from "./divida_parts";
import { numTex as numTexP, Sala, Wall, Hatch, Cuco, Notes, Maquete, CuboGrande, Segunda, Sala100, Parque, Caixa, Cafe, Nina, Inventor, TeoCap, Tapando, Limb, Mug, handLocal, LAURO, VZ1, VZ2, VZ3, VZ4, NOTE_COL, S, H, HY, HR, CN, CP, Paper } from "./cubo_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
const END_AT = 67.0;
export const CUBO_FRAMES = Math.round(69.3 * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws.length ? ws[Math.min(k, ws.length - 1)].s : L[line];
};
const CU = timing.cuco as { toques: number[]; notas: { cor: string; dt: number }[]; cucu_dt: number[] };
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number]; tag?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const PI = Math.PI;
const STEEL = "#3a4660", MIST = "#5a6c8e", DAY = "#8ec8f0", MON = "#4a4a34", EXIT = "#bfe8e0";
const FLASH_AT = L[13];
// pássaro do cuco: sai em cada toque (as 6 notas) e "cu-cu" no fim
const cucoOut = (t: number) => { for (const a of CU.toques) { const d = t - a; if (d > -0.1 && d < 1.9) return smooth(d, -0.1, 0.15) * (1 - smooth(d, 1.6, 1.9)); } return 0; };
// brilho da nota i (0..5) no último toque
const noteLit = (t: number, i: number) => { let v = 0; for (const a of CU.toques) { const d = t - (a + CU.notas[i].dt); if (d >= 0 && d < 1.2) v = Math.max(v, 1 - d / 1.2); } return v; };
const litAll = (t: number, base = 0) => ({ c: Math.max(base, noteLit(t, 0)), b: Math.max(base, noteLit(t, 1)), r: Math.max(base, noteLit(t, 2)), l: Math.max(base, noteLit(t, 3)), f: Math.max(base, noteLit(t, 4)), d: Math.max(base, noteLit(t, 5)) });
const TEO_IN: [number, number, number] = [0.6, 0, 0.6];

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const co = cucoOut(t);
  const key = (at: [number, number, number], b = 0.6, from: [number, number, number] = [3, 5, 7], k = 1) => <Key at={at} b={b} from={from} k={k} />;
  // sala padrão com o Téo
  const sala = (o: Partial<React.ComponentProps<typeof Sala>> = {}, kids?: React.ReactNode) => <Sala t={t} cuco={co} lit={litAll(t)} {...o}>{kids}</Sala>;

  // ---------- 0: CLOSE da portinha 37 aberta, mãos se soltando enquanto a sala da Nina sobe
  add(0, (lt) => {
    const sl = smooth(lt, 0.25, 1.45) * 3.2;
    const tr = 0.25 * smooth(lt, 0.25, 1.2);
    const th: [number, number, number] = [0.12, 2.28 + tr, -0.3];
    const nh: [number, number, number] = [-0.02, 2.4 + sl, -0.38];
    return {
      sky: "#20283a", fog: [30, 80],
      cam: { pos: [0.6 - lt * 0.1, 2.6, 4.3 - lt * 0.3], look: [0, 2.5, -0.4], fov: 48, roll: 0.012 * Math.sin(lt * 40) * smooth(lt, 0.25, 0.4) },
      node: <>
        <Wall w={S} h={H} />
        <Hatch n="37" open={1} bell={NOTE_COL[2]} beyond={undefined} />
        {/* parede da sala da Nina subindo, 0,6 atrás */}
        <group position={[0, sl, -0.75]}>
          <Wall w={S} h={H} r={[0, PI, 0]} tone="#8a929c" />
          <mesh position={[0, HY, 0.17]}><torusGeometry args={[HR + 0.08, 0.14, 12, 40]} /><meshStandardMaterial color="#3e444c" metalness={0.4} roughness={0.4} /></mesh>
          {/* trilho com dentes (catraca) */}
          {Array.from({ length: 14 }, (_, i) => <B key={i} s={[0.5, 0.18, 0.12]} p={[3.4, -2 + i * 0.6, 0.2]} c="#55595f" cast={false} />)}
          {/* interior quente da sala da Nina */}
          <mesh position={[0, 3, -4]}><planeGeometry args={[10, 9]} /><meshStandardMaterial color="#56647a" roughness={0.9} /></mesh>
          <Glow p={[0.8, 3.6, -3.6]} s={4} c="#ffc070" o={0.8} />
          <pointLight position={[0, 3, -2.6]} intensity={22} distance={8} color="#ffc070" />
          <Limb a={[-0.55, 3.5, -1.5]} b={[nh[0], nh[1] - sl, nh[2] + 0.75]} w={0.48} sleeve="#d8302a" skin="#b9774f" stripes />
        </group>
        <mesh position={[0, HY - HR - 0.42, 0.17]}><planeGeometry args={[0.9, 0.45]} /><meshStandardMaterial map={numTexP("37")} roughness={0.6} /></mesh>
        <Limb a={[1.5, 0.6, 3.4]} b={th} w={0.5} sleeve="#f2b632" skin="#b9774f" cuff="#3a8aff" />
        {key([0, 2.5, 0], 0.7, [2.5, 3, 6])}
        <pointLight position={[1.2, 3.6, 2.4]} intensity={14} distance={8} color="#fff0d8" />
      </>,
    };
  });
  // o cubo gigante girando uma fileira na névoa
  const cubo = (rot: number, rot2 = 0) => <><CuboGrande rot={rot} rot2={rot2} /><hemisphereLight args={["#c8d4ff", "#3a3a4a", 1.7]} /><directionalLight position={[60, 50, 70]} intensity={2.2} color="#ffe0b8" /><directionalLight position={[-40, 20, -60]} intensity={1.2} color="#5a78ff" /></>;
  add(1.5, (lt) => ({ sky: MIST, fog: [70, 230], cam: glide(lt, 1.6, [62, 34, 80], [56, 26, 74], [0, 4, 0], [0, 2, 0], 40), node: cubo(0.25 + t * 0.55) }));
  // "com a gente dentro": salas em corte, uma fileira deslizando com os moradores
  const corte = (shift: number, who: "todos" | "teo-nina" = "todos") => {
    const rooms: { x: number; y: number; look?: React.ReactNode }[] = [];
    const P = S + 0.6;
    for (let row = 0; row < 3; row++) for (let col = -1; col <= 1; col++) {
      const x = col * P + (row === 1 ? shift : 0), y = row * (H + 0.5);
      rooms.push({ x, y });
    }
    return <>{rooms.map((r, i) => <Sala key={i} t={t} p={[r.x, r.y, 0]} n={11 + i * 7} cuco={i % 2 ? false : co} lamp lit={{}} omit={["f"]} />)}
      {/* moradores */}
      <C look={TEO_R6} pos={[0 + shift, H + 0.5, 0.8]} rotY={0.2} expr={who === "teo-nina" ? "shocked" : "smile"} idle={t} armR={-0.4} armL={-0.3} />
      <Nina pos={[-P + 1.2, 0, 1.0]} rotY={0.3} expr="happy" idle={t} armR={-0.5} armL={-0.3} />
      <C look={VZ1} pos={[P, 0, 0.8]} rotY={-0.3} expr="neutral" idle={t + 1} armR={-0.2} armL={-0.2} />
      <C look={VZ3} pos={[P + shift, H + 0.5, 0.6]} rotY={-0.2} expr="smile" idle={t + 2} />
      <C look={VZ2} pos={[-P + shift, H + 0.5, 0.6]} rotY={0.2} expr="neutral" idle={t + 3} />
      <C look={VZ4} pos={[0, 2 * (H + 0.5), 0.6]} rotY={0} expr="smile" idle={t + 4} />
      <hemisphereLight args={["#c8d0e8", "#3a3a4a", 1.5]} />
      <directionalLight position={[10, 20, 30]} intensity={1.4} color="#ffe8d0" />
    </>;
  };
  add(W(0, 10), (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.4, [2, 9.5, 31], [1, 9.0, 29], [0, 8.6, 0], [0, 8.3, 0], 46), node: corte(-3.0 + lt * 2.6) }));

  // ---------- 1: segurava a mão da Nina (sala do Téo + sala da Nina ao lado, subindo)
  const NX = S + 0.4;
  const duasSalas = (lt: number, slide: number, teoExpr: "shocked" | "worried" = "shocked") => {
    const tp: [number, number, number] = [NX / 2 - 1.05, 0, 1.08];
    return <>
      {sala({ omit: ["f", "c"], doors: { r: 1 }, beyond: { r: "#c89a6a" } })}
      <Sala t={t} p={[NX, slide, 0]} n={52} cuco={false} omit={["f", "c"]} doors={{ l: 1 }} lamp lampC="#ffc070" />
      <C look={TEO_R6} pos={tp} rotY={PI / 2} expr={teoExpr} idle={t} armR={-1.1 - 0.4 * smooth(lt, 0, 1)} armL={-0.4} />
      <Nina pos={[NX - 0.7, slide, 0.6]} rotY={-PI / 2 + 0.7} expr="shocked" idle={t} armR={-1.5} armL={-0.7} />
      {key([NX / 2, 2.5, 0], 0.65, [-3, 6, 8])}
    </>;
  };
  add(L[1], (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.4, [NX / 2 - 0.6, 4.4, 17.5], [NX / 2 - 0.2, 4.6, 16.6], [NX / 2 + 0.3, 3.6, 0], [NX / 2 + 0.3, 4.0, 0], 48), node: duasSalas(lt, 0.8 + (t - L[1]) * 1.6) }));
  // close na Nina, pompons, subindo
  add(W(1, 5), (lt) => { const sl = 0.8 + (t - L[1]) * 1.6; return { sky: STEEL, fog: [40, 120], cam: { pos: [NX - 0.2, sl + 2.9 + lt * 0.3, 6.4 - lt * 0.3], look: [NX - 0.7, sl + 2.3 + lt * 0.3, 0.6], fov: 38 }, node: duasSalas(lt, sl) }; });
  // close do Téo assustado
  add(W(1, 9), (lt) => ({ sky: STEEL, fog: [40, 120], cam: cu(lt, 1.0, [0.6, 0, 0.6], 0.25, 1.05, 3.25, 34, shake(t, W(1, 9), 0.03)), node: <>{sala({ omit: ["f", "c"] })}<C look={TEO_R6} pos={[0.6, 0, 0.6]} rotY={0.45} expr="shocked" idle={t} armR={-1.3} armL={-0.5} />{key([0.6, 3.2, 0.6], 0.7, [-2, 2, 5])}</> }));

  // ---------- 2: dez minutos (maquete de vidro na parede) → cubo gira e leva ela pra longe
  add(L[2], (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.3, [-1.2, 5.0, 2.4], [-1.6, 4.8, 1.5], [-2.6, 4.4, -3.0], [-2.6, 4.4, -3.0], 40), node: <>{sala({ maq: { away: 0 } })}<C look={TEO_R6} pos={[-0.6, 0, 0.6]} rotY={PI + 0.3} expr="worried" idle={t} />{key([-2.6, 4.2, -3], 0.6, [3, 3, 6])}</> }));
  add(W(2, 5), (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.2, [-2.0, 4.6, 0.9], [-2.2, 4.5, 0.4], [-2.6, 4.4, -3.0], [-2.6, 4.4, -3.0], 38), node: <>{sala({ maq: { rot: smooth(lt, 0, 0.9) * PI / 2, away: smooth(lt, 0.3, 1.3) } })}{key([-2.6, 4.2, -3], 0.6, [3, 3, 6])}</> }));
  add(W(2, 10), (lt) => ({ sky: MIST, fog: [70, 230], cam: glide(lt, 1.0, [48, 12, 60], [44, 10, 58], [0, 0, 0], [0, 0, 0], 40), node: cubo(PI / 2 * smooth(lt, 0, 0.9) + 0.0) }));

  // ---------- 3: antes de cada giro, o cuco toca (close do cuco)
  const CUC: [number, number, number] = [2.5, 4.9, -S / 2 + 0.42];
  add(L[3], (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.7, [CUC[0] - 0.4, CUC[1] - 0.2, CUC[2] + 5.2], [CUC[0] - 0.2, CUC[1] - 0.1, CUC[2] + 3.6], [CUC[0], CUC[1] - 0.3, CUC[2]], [CUC[0], CUC[1] - 0.2, CUC[2]], 40), node: <>{sala()}<C look={TEO_R6} pos={[1.0, 0, -0.6]} rotY={PI - 0.4} expr="neutral" idle={t} />{key(CUC, 0.7, [-2, 1, 5])}</> }));
  // o toque: passarinho sai, notas coloridas
  add(CU.toques[0] - 0.02, (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 2.0, [CUC[0] + 0.3, CUC[1] + 0.1, CUC[2] + 3.4], [CUC[0] + 0.1, CUC[1], CUC[2] + 2.8], [CUC[0], CUC[1] + 0.1, CUC[2]], [CUC[0], CUC[1] + 0.2, CUC[2]], 42), node: <>{sala()}<Notes from={[CUC[0], CUC[1] + 0.5, CUC[2] + 0.6]} t={t} on={smooth(lt, 0, 0.2)} dir={[0, 0.6, 0.8]} n={10} s={0.5} />{key(CUC, 0.7, [-2, 1, 5])}</> }));

  // ---------- 5: todos tapam os ouvidos (vizinhos em salas) → menos a Nina: ela canta
  const tapam = (lt: number, teo = false) => {
    const P = H + 0.5;
    return <>
      {[0, 1].map((r) => <Sala key={r} t={t} p={[0, r * P, 0]} n={20 + r * 9} cuco={co} lit={{}} omit={["f"]} />)}
      <Tapando look={VZ4} pos={[-1.6, P, 0.9]} rotY={0.25} t={t} ph={1} />
      <Tapando look={VZ1} pos={[1.7, P, 0.6]} rotY={-0.25} t={t} />
      {teo ? <C look={TEO_R6} pos={[0, 0, 0.8]} rotY={0} expr="smile" idle={t} armR={-0.15} armL={-0.15} headTilt={0.1} /> : <Tapando look={VZ2} pos={[0, 0, 0.8]} rotY={0} t={t} ph={2} />}
      <Notes from={[2.5, 5.6, -3.4]} t={t} dir={[-0.5, 0.3, 1]} n={8} s={0.5} />
      <Notes from={[2.5, P + 5.6, -3.4]} t={t + 0.5} dir={[-0.5, 0.3, 1]} n={6} s={0.5} />
      <hemisphereLight args={["#c8d0e8", "#3a3a4a", 1.5]} />
      <directionalLight position={[8, 16, 26]} intensity={1.6} color="#ffe8d0" castShadow />
    </>;
  };
  add(L[5], (lt) => ({ sky: STEEL, fog: [40, 140], cam: glide(lt, 1.4, [-2.5, 8.6, 25], [-1.5, 8.2, 23.5], [0, 7.6, 0], [0, 7.7, 0], 44), node: tapam(lt) }));
  add(W(5, 4), (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.6, [1.6, 2.6, 6.2], [1.2, 2.6, 5.4], [0, 2.1, 0.4], [0, 2.2, 0.4], 38), node: <>{sala({ n: 52, lampC: "#ffc070" })}<Nina pos={[0, 0, 0.4]} rotY={0.15} expr="happy" idle={t} bob={0.06 * Math.abs(Math.sin(t * PI * 2))} armR={-0.9 + 0.3 * Math.sin(t * 5)} armL={-0.9 + 0.3 * Math.sin(t * 5 + 1)} headTilt={0.12 * Math.sin(t * 4)} /><Notes from={[0.2, 2.6, 0.9]} t={t} dir={[0.3, 1, 0.5]} n={8} s={0.42} />{key([0, 2, 0.4], 0.7, [2, 3, 5])}</> }));

  // ---------- 6: paredes de aço (soco: TONG) → a saída 100 passando
  const TW: [number, number, number] = [-S / 2 + 1.9, 0, 0.3];
  add(L[6], (lt) => { const hit = smooth(lt, 0.25, 0.4) * (1 - smooth(lt, 0.55, 0.8)); return { sky: STEEL, fog: [40, 120], cam: { ...glide(lt, 1.2, [-0.6, 3.6, 8.6], [-0.9, 3.5, 7.8], [-2.9, 2.6, 0.3], [-3.0, 2.6, 0.3], 40), roll: shake(t, L[6] + 0.38, 0.05) }, node: <>{sala()}<C look={TEO_R6} pos={TW} rotY={-PI / 2 + 0.15} expr="determined" idle={t} armR={-1.0 - 0.5 * hit} armL={-0.3} />{key([-S / 2 + 1, 2.6, 0], 0.65, [4, 3, 5])}</> }; });
  add(W(6, 5), (lt) => { const a = -0.25 + lt * 0.7, gx = 17.2 * Math.cos(a) + 17.2 * Math.sin(a), gz = -17.2 * Math.sin(a) + 17.2 * Math.cos(a); return { sky: MIST, fog: [70, 230], cam: { pos: [gx * 1.9 + 4, 9, gz * 1.9 + 8], look: [gx, 0, gz], fov: 40 }, node: cubo(a) }; });

  // ---------- 7: portinha trocada → segunda-feira; seu Lauro, seis horas de fila
  add(L[7], (lt) => ({ sky: MON, fog: [30, 90], cam: glide(lt, 1.5, [-2.5, 5.6, 9.5], [-1.5, 5.2, 8.5], [0.2, 3.0, -1], [0.2, 3.0, -1.2], 50), node: <Segunda t={t} /> }));
  add(W(7, 9), (lt) => ({ sky: MON, fog: [30, 90], cam: cu(lt, 1.4, [-1.2, 0, 0.6], -0.25, 1.15, 3.1, 36), node: <Segunda t={t} /> }));

  // ---------- 8: a sala da Nina subiu → abri a portinha de cima (banquinho)
  add(L[8], (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.3, [0.5, 1.5, 3.8], [0.4, 1.4, 3.2], [0, H, 0], [0.1, H, -0.2], 52), node: <>{sala({ lit: { c: 0.8 + 0.2 * Math.sin(t * 6) } })}<C look={TEO_R6} pos={[0.8, 0, 1.0]} rotY={PI} expr="worried" idle={t} headTilt={-0.4} />{key([0, H - 1, 0], 0.65, [2, -3, 5])}</> }));
  const STOOL = <group position={[0, 0, 0]}><B s={[1.8, 0.25, 1.8]} p={[0, 1.6, 0]} c="#7a5228" />{[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([x, z], i) => <B key={i} s={[0.2, 1.5, 0.2]} p={[x, 0.75, z]} c="#5a3a1a" />)}</group>;
  add(W(8, 5), (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.4, [3.2, 4.6, 7.5], [2.8, 4.8, 6.8], [0, 4.8, 0], [0, 5.2, 0], 50), node: <>{sala({ doors: { c: smooth(lt, 0.4, 1.2) }, lit: { c: 0.8 } })}{STOOL}<C look={TEO_R6} pos={[0, 1.72, 0.55]} rotY={0} expr="determined" idle={t} armR={-2.95} armL={-2.95 + 0.1 * Math.sin(t * 8)} headTilt={-0.35} />{key([0, 4, 0], 0.65, [3, 2, 6])}</> }));

  // ---------- 9: caí na segunda-feira, na frente de todos
  add(L[9], (lt) => { const f = smooth(lt, 0, 0.4); return { sky: MON, fog: [30, 90], cam: { ...glide(lt, 1.2, [3.0, 4.2, 9.2], [2.6, 4.0, 8.4], [0.6, 2.0, 0.2], [0.6, 1.8, 0.2], 48), roll: shake(t, L[9] + 0.4, 0.06) }, node: <><Segunda t={t} look={lt > 0.45 ? [0.6, 0.2] : undefined} /><C look={TEO_R6} pos={[0.6, (1 - f) * 5.5 - 1.08 * smooth(lt, 0.3, 0.42), -0.6]} rotY={0.3} expr="shocked" idle={t} sit={smooth(lt, 0.25, 0.42)} armR={-1.5} armL={-1.5} /></> }; });
  add(W(9, 3), (lt) => ({ sky: MON, fog: [30, 90], cam: cu(lt, 1.0, [0.6, -1.08, -0.6], 0.4, 1.15, 3.3, 38), node: <><Segunda t={t} look={[0.6, -0.6]} /><C look={TEO_R6} pos={[0.6, -1.08, -0.6]} rotY={0.3} expr="worried" idle={t} sit={1} armR={-0.6} armL={-0.6} headTilt={0.15} /></> }));

  // ---------- 10: saí faltando um minuto (LIBERADO) → o cuco tocou
  add(L[10], (lt) => ({ sky: MON, fog: [30, 90], cam: glide(lt, 1.2, [-4.6, 4.6, 8.4], [-4.2, 4.5, 8.0], [3.6, 2.8, 2.0], [3.6, 2.8, 2.0], 46), node: <><Segunda t={t} stamp={smooth(lt, 0.05, 0.2)} door={smooth(lt, 0.3, 0.8)} /><C look={TEO_R6} pos={[1.0 + lt * 1.6, 0, 1.0 + lt * 1.0]} rotY={PI / 2 - 0.3} expr="determined" idle={t} walk={t * 9} /></> }));
  add(W(10, 4), (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.0, [CUC[0] - 0.6, CUC[1] + 0.3, CUC[2] + 3.6], [CUC[0] - 0.3, CUC[1] + 0.2, CUC[2] + 3.0], [CUC[0], CUC[1], CUC[2]], [CUC[0], CUC[1] + 0.1, CUC[2]], 42), node: <>{sala()}{key(CUC, 0.7, [-2, 1, 5])}</> }));
  // o toque 2: sala inteira com o cuco e as notas
  add(CU.toques[1] - 0.02, (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 2.0, [-2.2, 4.4, 9.5], [-1.6, 4.6, 8.4], [1.2, 3.8, -2], [1.4, 4.0, -2], 46), node: <>{sala()}<C look={TEO_R6} pos={[-0.8, 0, 1.2]} rotY={0.5} expr="worried" idle={t} headTilt={-0.15} /><Notes from={[CUC[0], CUC[1] + 0.5, CUC[2] + 0.6]} t={t} dir={[-0.8, 0.4, 1]} n={10} s={0.5} />{key([0, 3, 0], 0.65)}</> }));

  // ---------- 12: todo mundo tampou os ouvidos → eu escutei (close, notas entrando)
  add(L[12], (lt) => ({ sky: STEEL, fog: [40, 140], cam: glide(lt, 1.3, [2.5, 8.0, 24], [1.5, 7.6, 22.5], [0, 7.4, 0], [0, 7.3, 0], 44), node: tapam(lt, true) }));
  add(W(12, 5), (lt) => ({ sky: STEEL, fog: [40, 120], cam: cu(lt, 1.6, TEO_IN, 0.55, 1.05, 3.3, 34), node: <>{sala()}<C look={TEO_R6} pos={TEO_IN} rotY={0.1} expr="smile" idle={t} armR={-0.1} armL={-0.1} headTilt={0.12} /><Notes from={[CUC[0], CUC[1] + 0.3, CUC[2] + 0.6]} to={[TEO_IN[0] - 0.55, 3.4, TEO_IN[2]]} t={t} n={8} s={0.4} />{key([0.6, 3.3, 0.6], 0.75, [2, 2, 5])}</> }));

  // ---------- 13: VIRADA — flash + cada portinha tem um sininho com uma nota (câmera gira na sala)
  add(FLASH_AT, (lt) => {
    const a = -0.4 + lt * 1.9;
    return { sky: STEEL, fog: [40, 120], flash: lt < 0.13 ? 1 - lt / 0.13 * 0.3 : 0, cam: { pos: [Math.sin(a) * 2.6, 3.4, Math.cos(a) * 2.6], look: [-Math.sin(a) * 4, 3.6, -Math.cos(a) * 4], fov: 72 }, node: <>{sala({ omit: [], lit: litAll(t, 0.12) })}<hemisphereLight args={["#e0e4f0", "#3a3a4a", 1.4]} /></> };
  });

  // ---------- 14: a música era o mapa (escrita ao vivo) → graças à Nina (lembrança no café da manhã)
  add(L[14], (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.4, [-2.2, 2.4, -0.4], [-2.4, 2.2, -1.2], [-2.6, 2.0, -S / 2], [-2.6, 2.0, -S / 2], 40), node: <>{sala({ paper: { txt: "↑ → ↓ ←", k: smooth(lt, 0.1, 1.0), title: "♪ = MAPA" } })}{key([-2.6, 2, -3.6], 0.8, [2, 2, 5])}</> }));
  add(W(14, 6), (lt) => ({ sky: "#6a4a30", fog: [20, 60], tag: "LEMBRANÇA", glow: "rgba(255,180,90,0.35)", cam: glide(lt, 1.3, [1.6, 2.9, 6.6], [1.3, 2.8, 5.9], [0, 2.1, -1], [0, 2.2, -1], 42), node: <><Cafe t={t} /><Nina pos={[0, 0, -1.9]} rotY={0} expr="happy" idle={t} armR={-1.6 + 0.4 * Math.sin(t * 7)} armL={-0.8} bob={0.04 * Math.abs(Math.sin(t * 6))} headTilt={0.1 * Math.sin(t * 4)} /><B s={[0.08, 0.6, 0.06]} p={[0.78, 2.1 + 0.15 * Math.sin(t * 7), -0.9]} c="#c8c8d0" /><Notes from={[0, 2.6, -1.2]} t={t} dir={[0.3, 1, 0.6]} n={7} s={0.4} /><hemisphereLight args={["#ffe0b8", "#5a3a20", 1.6]} /><directionalLight position={[4, 8, 6]} intensity={1.6} color="#ffd8a0" castShadow /><mesh position={[0, 3, -4]}><planeGeometry args={[16, 10]} /><meshStandardMaterial color="#d8b890" /></mesh></> }));

  // ---------- 15: fui de portinha em portinha, cantando mal (montagem)
  const P15 = S + 0.4;
  add(L[15], (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 0.8, [-2.0, 4.0, 10], [-1.4, 4.0, 9.4], [2.6, 2.6, 0], [3.0, 2.6, 0], 46), node: <>{sala({ omit: ["f", "c"], doors: { r: 1 }, lit: { r: 1 }, beyond: { r: "#d8c090" } })}<C look={TEO_R6} pos={[2.0 + lt * 1.4, 0, 0.0]} rotY={PI / 2} expr="talk" idle={t} walk={t * 6} armR={-1.3} />{key([2, 2.5, 0], 0.65)}</> }));
  add(W(15, 3), (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 0.8, [P15 - 0.6, 4.2, 10.5], [P15 + 0.2, 4.1, 10.0], [P15 - 1.0, 3.0, 0.6], [P15 + 0.2, 3.0, 0.6], 46), node: <>{sala({ omit: ["f", "c"], doors: { r: 1 } })}<Sala t={t} p={[P15, 0, 0]} n={64} cuco={false} omit={["f", "c"]} doors={{ l: 1, r: smooth(lt, 0.3, 0.6) }} lit={{ r: 1 }} /><C look={TEO_R6} pos={[P15 - 1.6 + lt * 2.0, 0, 0.6]} rotY={0.55} expr="talk" idle={t} walk={t * 6} armR={-0.6} armL={-2.2 + 0.2 * Math.sin(t * 9)} /><Tapando look={VZ3} pos={[P15 + 1.8, 0, 1.6]} rotY={-0.6} t={t} /><Notes from={[P15 - 1.0 + lt * 2, 3.8, 0.9]} t={t} dir={[0, 1, 0.4]} n={6} s={0.45} />{key([P15 / 2, 2.5, 0], 0.65, [0, 6, 8])}</> }));

  // ---------- 16: a última abriu na saída (luz clara, moldura 100)
  add(L[16], (lt) => ({ sky: STEEL, fog: [40, 120], cam: glide(lt, 1.2, [-0.8, 3.0, 2.4], [-0.5, 2.9, 1.6], [0, HY, -S / 2], [0, HY, -S / 2], 44), node: <>{sala({ doors: { b: smooth(lt, 0.0, 0.4) }, beyond: { b: "#d8fff0" }, lit: { b: 1 } })}<pointLight position={[0, HY, -S / 2 + 1]} intensity={60 * smooth(lt, 0, 0.4)} distance={12} color="#c8fff0" /><C look={TEO_R6} pos={[1.6, 0, 0.6]} rotY={PI + 0.4} expr="shocked" idle={t} />{key([0, HY, -3], 0.65, [3, 3, 5])}</> }));
  // ---------- 17: NINA — "Demorou, hein, maninho!" (sala 100)
  add(L[17] - 0.25, (lt) => ({ sky: EXIT, fog: [40, 120], cam: cu(lt, 1.2, [0.4, 0, -0.6], 0.15, 0.85, 2.25, 34), node: <><Sala100 t={t} /><Nina pos={[0.4, 0, -0.6]} rotY={0.1} expr="smug" mouth={say(17)} idle={t} armR={-0.7} armL={-0.7} />{key([0.4, 2, -0.6], 0.55, [2, 3, 6])}</> }));
  // ---------- 18: com ela, um velhinho com uma chave de corda gigante
  const INV: [number, number, number] = [-1.8, 0, -1.0];
  add(L[18], (lt) => ({ sky: EXIT, fog: [40, 120], cam: glide(lt, 1.6, [0.4, 4.0, 11.5], [0.2, 3.9, 10.6], [-0.4, 3.0, -1.0], [-0.4, 3.0, -1.0], 44), node: <><Sala100 t={t} /><Nina pos={[1.8, 0, -0.6]} rotY={-0.2} expr="happy" idle={t} armR={-0.4} armL={-0.4} /><Inventor pos={INV} rotY={0.2} expr="smile" idle={t} armR={-0.9} armL={-0.3} />{key([0, 3, -1], 0.55, [2, 4, 7])}</> }));
  add(W(18, 6), (lt) => ({ sky: EXIT, fog: [40, 120], cam: glide(lt, 1.0, [INV[0] + 3.4, 4.6, 4.0], [INV[0] + 3.0, 4.5, 3.4], [INV[0] + 1.8, 4.3, -0.7], [INV[0] + 1.8, 4.4, -0.7], 42), node: <><Sala100 t={t} /><Inventor pos={INV} rotY={0.2} expr="smile" idle={t} armR={-0.9} armL={-0.3} />{key([INV[0] + 1.8, 4, -0.7], 0.55, [2, 2, 5])}</> }));
  // ---------- 19: INVENTOR — "Até que enfim alguém escutou!" (close rindo)
  add(L[19] - 0.25, (lt) => ({ sky: EXIT, fog: [40, 120], cam: cu(lt, 1.0, INV, 0.25, 0.95, 3.25, 34), node: <><Sala100 t={t} /><Inventor pos={INV} rotY={0.2} expr="happy" mouth={say(19)} idle={t} armR={-1.5} armL={-0.3} bob={0.03 * Math.abs(Math.sin(t * 9))} />{key([INV[0], 3.3, INV[2]], 0.55, [2, 2, 5])}</> }));
  // ---------- 20: girava o cubo como um quebra-cabeça (maquete encaixa, RESOLVIDO) → cubo gigante alinha
  add(L[20], (lt) => ({ sky: EXIT, fog: [40, 120], cam: glide(lt, 1.2, [1.6, 2.9, 3.4], [1.6, 2.8, 2.8], [1.6, 1.8, -3.6], [1.6, 1.75, -3.6], 46), node: <><Sala100 t={t} spin={3} maq={{ rot: (1 - smooth(lt, 0.2, 0.9)) * 1.3, solved: lt > 0.95 ? 1 : 0 }} paper={{ txt: "RESOLVIDO", k: smooth(lt, 0.3, 1.1) }} /><Inventor pos={INV} rotY={0.6} expr="happy" idle={t} armR={-1.3} armL={-0.3} turn={0.4 * Math.sin(t * 6)} />{key([2.4, 2.2, -3], 0.55, [-1, 3, 5])}</> }));
  add(W(20, 6), (lt) => ({ sky: MIST, fog: [70, 230], cam: glide(lt, 1.4, [58, 30, 70], [54, 22, 72], [0, 2, 0], [0, 0, 0], 40), node: cubo((1 - smooth(lt, 0.1, 0.6)) * 1.1, (1 - smooth(lt, 0.4, 0.9)) * -0.8) }));

  // ---------- 21: a saída dava num parque (a parede sobe) → o inventor ganhou dois ajudantes
  add(L[21], (lt) => { const g = smooth(lt, 0.0, 0.8); return { sky: DAY, fog: [60, 260], cam: glide(lt, 1.4, [0.3, 4.2, 6.5], [0.2, 4.0, 5.2], [0, 3.0, -10], [0, 3.0, -12], 50), node: <><Sala100 t={t} garage={g} /><group position={[0, 0, -S / 2 - 1]}><Parque /></group><Sun at={[0, 0, -20]} i={2.4} hemi={["#d8ecff", "#6a8a4a", 1.4]} /><C look={TEO_R6} pos={[1.4, 0, -1.0 - lt * 1.4]} rotY={PI} expr="happy" idle={t} walk={t * 5} /><Nina pos={[-0.6, 0, -0.6 - lt * 1.4]} rotY={PI} expr="happy" idle={t} walk={t * 5 + 1} /><Inventor pos={[-2.6, 0, -1.6 - lt * 1.2]} rotY={PI} expr="happy" idle={t} walk={t * 4} key2={false} /></> }; });
  const PK: [number, number, number] = [0, 0, -14];
  const trio = (lt: number, caps = true) => <>
    <Parque /><Sun at={PK} i={2.6} hemi={["#d8ecff", "#6a8a4a", 1.4]} />
    <Inventor pos={[PK[0] - 3.1, 0, PK[2]]} rotY={0.25} expr="happy" idle={t} armR={-0.9} armL={-0.3} />
    <C look={TEO_R6} pos={[PK[0] + 0.4, 0, PK[2] + 0.4]} rotY={-0.1} expr="happy" idle={t} armR={-0.25} armL={-0.25} />
    {caps && <TeoCap pos={[PK[0] + 0.4, 0, PK[2] + 0.4]} rotY={-0.1} />}
    <Nina pos={[PK[0] + 2.7, 0, PK[2] + 0.6]} rotY={-0.25} expr="happy" idle={t} cap={caps} armR={-0.25} armL={-0.25} />
    <Caixa p={[PK[0] + 1.5, 0.3, PK[2] + 1.6]} rotY={0.2} />
  </>;
  add(W(21, 5), (lt) => ({ sky: DAY, fog: [60, 260], cam: glide(lt, 1.4, [0.8, 4.0, PK[2] + 15.5], [0.4, 3.9, PK[2] + 14.5], [0, 2.7, PK[2]], [0, 2.7, PK[2]], 46), node: trio(lt) }));

  // ---------- 22: nessa cidade… (parque, cubo ao fundo, mãos dadas) → quem escuta a música se encontra
  add(L[22], (lt) => ({ sky: DAY, fog: [80, 420], cam: glide(lt, 1.8, [2.5, 3.2, PK[2] + 12], [1.5, 4.8, PK[2] + 14], [0, 5, PK[2] - 40], [0, 7, PK[2] - 40], 52), node: <>{trio(lt)}<CuboGrande p={[0, 30, PK[2] - 120]} rot={t * 0.4} s={1} /><hemisphereLight args={["#d8ecff", "#6a8a4a", 0.6]} /></> }));
  add(W(22, 7), (lt) => ({ sky: DAY, fog: [80, 420], cam: glide(lt, 1.9, [1.1, 2.2, 6.4], [1.1, 3.4, 7.6], [1.1, 3.2, -40], [1.1, 9, -40], 46), node: <>
    <Parque /><Sun at={[0, 0, 0]} i={2.6} hemi={["#d8ecff", "#6a8a4a", 1.4]} />
    <C look={TEO_R6} pos={[0, 0, 0]} rotY={PI} expr="happy" idle={t} armR={-0.2} armL={-0.15} />
    <Nina pos={[2.0, 0, 0]} rotY={PI} expr="happy" idle={t} armR={-0.15} armL={-0.2} />
    <Limb a={[1.06, 1.75, 0.0]} b={[1.28, 1.25, 0.0]} w={0.3} sleeve="#b9774f" skin="#b9774f" />
    <Tapando look={VZ1} pos={[-4.5, 0, -3]} rotY={PI} t={t} />
    <C look={VZ3} pos={[5.5, 0, -4]} rotY={PI + 0.3} expr="happy" idle={t} armR={-2.6} armL={-0.2} />
    <CuboGrande p={[0, 30, -120]} rot={t * 0.4} />
  </> }));
  if (t >= END_AT) return { kind: "end", t: t - END_AT };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}
void handLocal; void Mug; void LAURO; void Maquete; void Cuco; void Paper; void CN; void CP;

const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0e1428", alignItems: "center", justifyContent: "flex-start", paddingTop: 420, opacity: smooth(t, 0, 0.2) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 76, color: "#ffd21f", lineHeight: 1.1 }}>QUEM ESCUTA<br />A MÚSICA<br />SE ENCONTRA</div>
      <div style={{ fontSize: 110, marginTop: 40 }}>♪</div>
      <div style={{ fontSize: 64, marginTop: 30 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  if (t >= 1.5) return null;
  const k = 1 - smooth(t, 1.3, 1.5);
  return (
    <div style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 96, lineHeight: 1.08, WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.45)", opacity: k }}>
      <div style={{ color: "#ffd400" }}>AS SALAS</div>
      <div style={{ color: "#ffffff" }}>TROCAM DE LUGAR</div>
    </div>
  );
};
const Tag: React.FC<{ txt: string }> = ({ txt }) => (
  <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 56, color: "#3a2410", background: "#ffe0a0", border: "6px solid #3a2410", borderRadius: 16, padding: "8px 28px" }}>{txt}</span></div>
);
const Burst: React.FC<{ t: number }> = ({ t }) => {
  const items = [
    { at: L[6] + 0.38, txt: "TONG!", col: "#c8d4ff", dur: 0.7 },
    { at: L[9] + 0.38, txt: "CAIU!", col: "#ffd400", dur: 0.8 },
    { at: FLASH_AT + 0.05, txt: "DING!", col: "#ffd400", dur: 0.8 },
    { at: W(15, 5), txt: "♪ DESAFINADO ♪", col: "#ff8a1f", dur: 0.9 },
  ];
  const it = items.find((x) => t >= x.at && t < x.at + x.dur);
  if (!it) return null;
  const d = t - it.at;
  const sc = (0.5 + 0.6 * smooth(d, 0, 0.12)) * (1 + 0.05 * Math.sin(d * 60));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -360 }}>
      <svg width={1080} height={1080} style={{ position: "absolute" }}>
        {[0, 1].map((q) => <circle key={q} cx={540} cy={540} r={120 + (d * 900 + q * 120) % 500} fill="none" stroke={it.col} strokeWidth={14} opacity={Math.max(0, 0.8 - d * 1.1)} />)}
      </svg>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: it.txt.length > 8 ? 104 : 190, color: it.col, WebkitTextStroke: "20px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${sc})`, opacity: Math.min(1, (it.dur - d) * 5), textShadow: "0 12px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>{it.txt}</div>
    </AbsoluteFill>
  );
};

// ================= HUD (D3): PRÓXIMO GIRO (a partir da 3ª frase) + placa extra =================
const CK: [number, number][] = [[L[2], 599], [L[8] - 0.4, 420], [L[8] + 0.2, 372], [L[10] - 0.3, 300], [L[10] + 0.2, 59], [L[15], 40], [W(15, 6), 3], [L[16] + 0.2, 0]];
const secsAt = (t: number) => {
  if (t <= CK[0][0]) return CK[0][1];
  for (let i = 0; i < CK.length - 1; i++) { const [a, va] = CK[i], [b, vb] = CK[i + 1]; if (t <= b) return Math.round(va + (vb - va) * (t - a) / (b - a)); }
  return 0;
};
const DROPS = [L[2], L[8] + 0.2, L[10] + 0.2, L[16] + 0.2];
type HK = { t: number; b?: string; bv?: string; db?: 1 | -1 };
const HUDK: HK[] = [
  { t: 0 },
  { t: W(7, 13), b: "FILA", bv: "6 HORAS", db: 1 },
  { t: L[8] },
  { t: L[13] + 0.2, b: "SININHOS", bv: "6 NOTAS", db: 1 },
  { t: L[14] },
  { t: L[16] + 0.2, b: "SAÍDA", bv: "SALA 100", db: 1 },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[2] || t >= L[18]) return null;
  if (t >= W(14, 6) && t < L[15]) return null; // lembrança
  const s = secsAt(t);
  const mm = String(Math.floor(s / 60)).padStart(2, "0"), ss = String(s % 60).padStart(2, "0");
  const drop = DROPS.find((d) => t >= d && t < d + 0.6);
  const red = s < 60;
  const ccol = red ? "#ff3b30" : "#ffd400";
  let k: HK = HUDK[0];
  for (const h of HUDK) if (t >= h.t) k = h;
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const cpop = drop !== undefined ? 1 + 0.22 * (1 - smooth(t, drop, drop + 0.2)) : 1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: k.b ? 60 : 345, width: 390, padding: "12px 18px", background: "rgba(8,8,14,0.8)", border: `5px solid ${ccol}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${cpop})` }}>
        <div style={{ fontSize: 30, color: "#c8c8d4" }}>PRÓXIMO GIRO</div>
        <div style={{ fontSize: 86, lineHeight: 1, color: ccol, fontFamily: "'Courier New', monospace", whiteSpace: "nowrap" }}>{mm}:{ss} <span style={{ fontSize: 60, color: "#ff4a3a" }}>▼</span></div>
      </div>
      {drop !== undefined && t - drop < 0.5 && <div style={{ position: "absolute", top: 100, left: k.b ? 280 : 600, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${0.8 + (t - drop)})`, opacity: 1 - (t - drop) * 2 }}>POF!</div>}
      {k.b && (
        <div style={{ position: "absolute", top: 150, left: 480, width: 400, padding: "12px 18px", background: "rgba(8,8,14,0.8)", border: "5px solid #3fd16b", borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${pop})` }}>
          <div style={{ fontSize: 30, color: "#c8c8d4" }}>{k.b}</div>
          <div style={{ fontSize: 58, lineHeight: 1.1, whiteSpace: "nowrap" }}>{k.bv} <span style={{ color: "#3fd16b" }}>▲</span></div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /salas|lugar|nina|cubo|cuco|musiquinha|música|aço|saída|segunda|lauro|fila|portinha|sininho|nota|mapa|escutei|escuta|parque|ajudantes|chave|quebra|minuto|dez|seis|canta|ouvidos|velhinho|gigante|encontra|cidade/i;
const DANGER = /^nunca|^trocada|^caí|^longe|^embora/i;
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
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 11 ? 92 : txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

export const Cubo: React.FC<{ clean?: boolean }> = ({ clean }) => {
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
          <Sky c={s3.sky ?? STEEL} fog={s3.fog ?? [40, 200]} />
          <CamRig cam={s3.cam} />
          {s3.node}
        </ThreeCanvas>
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.25) 100%)" }} />}
      {!clean && s3?.tag && <Tag txt={s3.tag} />}
      {!clean && shot.kind === "3d" && <Hud t={t} />}
      {!clean && <Burst t={t} />}
      {!clean && <Gancho t={t} />}
      {!clean && shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};
// quadro limpo (sem legenda/HUD) para o capista
export const CuboLimpo: React.FC = () => <Cubo clean />;
