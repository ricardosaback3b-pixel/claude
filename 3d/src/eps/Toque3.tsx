// SÉRIE "Toque de Silêncio" — PARTE 3/3 (FINAL): "Nessa cidade, o silêncio tinha um segredo" (dono, 18/12/2026). MODELO 2.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./toque3_timing.json";
import amp from "./toque3_amp.json";
import { Cam, smooth, glide, cu, shake, Glow, C, BIA, Sky, CamRig, lerp, canvasTex } from "./trem_parts";
import { Sun } from "./divida_parts";
import { Town, Moon, Warm, Truck, V3, BOARD, PANT1, PANT2, PANT3, PANT4 } from "./toque_parts";
import { Fone, tagTex, Galpao, GAL } from "./toque2_parts";
import { TruckDia, Salao, MiniCrowd, DANCERS, FX, STAGE_Y, BIA_F, MESA_F, TEO_F, PREF_F, fcol, MesaSom, Prefeito, Baby, Quarto, QX, BERCO, PlacaSexta, Laco, Panela, Colher, Escadinha, Confete, ConfettiRain, handAt, PANT7, PANT8 } from "./toque3_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const TOQUE3_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws.length ? ws[Math.min(k, ws.length - 1)].s : L[line];
};
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number]; tag?: string };
type S2 = { kind: "end"; t: number };
type Shot = S3 | S2;
const PI = Math.PI;
const NIGHT = "#1a2442", MORN = "#a8c8e8", PARTY = "#140a22";
const HIC_AT = L[15], HIC3_AT = L[18];
const hicJolt = (t: number) => { const d = t - HIC_AT; return d >= 0 && d < 0.3 ? Math.sin((d / 0.3) * PI) * 0.2 : 0; };

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R][] = [];
  const add = (a: number, f: (lt: number) => R) => list.push([a, f]);
  const jolt = hicJolt(t);
  // congelam do HIC até a Bia botar na música
  const fz = smooth(t, HIC_AT, HIC_AT + 0.35) * (1 - smooth(t, W(17, 7), W(17, 7) + 0.3));
  const calm = fz > 0.5 ? 1 : 0;
  const lc = calm ? "#f4f0ff" : fcol(t);
  const teoFone = t >= L[4];
  const flashAll = t >= HIC_AT && t < HIC_AT + 0.25 ? 1 : t >= HIC3_AT && t < L[19] ? 0.5 * Math.pow(Math.max(0, Math.sin(t * PI * 4)), 4) : 0;
  type TO = { show?: boolean; p?: [number, number, number]; rotY?: number; expr?: string; armR?: number; armL?: number; bob?: number; tilt?: number; walk?: number | null; fone?: boolean };
  type BO = { show?: boolean; p?: [number, number, number]; rotY?: number; expr?: string; armR?: number; armL?: number; mouth?: number };
  const festa = (o: { teo?: TO; bia?: BO; pref?: { show?: boolean; dance?: number; expr?: string; armR?: number; armL?: number }; mesaWave?: number; dancers?: boolean; mini?: boolean; hide?: number[]; k?: number } = {}) => {
    const tp = o.teo?.p ?? TEO_F;
    return (
      <>
        <Salao t={t} calm={calm} flashAll={flashAll} k={o.k ?? 1} />
        {o.mini !== false && <MiniCrowd t={t} c={[FX, 0, 0]} freeze={fz} look={[tp[0], tp[2]]} lc={lc} />}
        {o.dancers !== false && DANCERS.map((d, i) => {
          if (o.hide?.includes(i)) return null;
          const jump = (1 - fz) * 0.32 * Math.abs(Math.sin(t * PI * 2 + d.ph));
          const face = Math.atan2(tp[0] - d.p[0], tp[2] - d.p[2]);
          const ry = lerp(0.45 * Math.sin(t * 0.9 + d.ph), face, fz);
          const ar = lerp(-2.7 + 0.5 * Math.sin(t * 4 + d.ph), -0.25, fz);
          const al = lerp(i % 3 === 0 ? -2.7 + 0.5 * Math.sin(t * 4 + d.ph + 1) : -0.6 + 0.4 * Math.sin(t * 4 + d.ph), -0.25, fz);
          return (
            <group key={i}>
              <C look={d.look} pos={d.p} rotY={ry} expr={fz > 0.5 ? "shocked" : "happy"} idle={t + i} bob={jump} armR={ar} armL={al} />
              <Fone p={[d.p[0], d.p[1] + jump, d.p[2]]} rotY={ry} on={calm ? 0.3 : 1} />
            </group>
          );
        })}
        <MesaSom p={MESA_F} t={t} wave={o.mesaWave ?? 0} />
        {o.bia?.show !== false && (() => { const bp = o.bia?.p ?? BIA_F; const br = o.bia?.rotY ?? 0; return (
          <group>
            <C look={BIA} pos={bp} rotY={br} expr={(o.bia?.expr ?? "happy") as never} mouth={o.bia?.mouth ?? 0} idle={t} armR={o.bia?.armR ?? -0.9 + 0.15 * Math.sin(t * 3)} armL={o.bia?.armL ?? -0.9 + 0.15 * Math.sin(t * 3 + 1)} bob={0.04 * Math.abs(Math.sin(t * PI * 2))} />
            <Fone p={bp} rotY={br} c="#2f9a3a" />
            <group position={bp} rotation={[0, br, 0]}><Confete p={[0, 3.35, 0]} t={t} s={1.2} /></group>
          </group>
        ); })()}
        {o.pref?.show && <Prefeito p={PREF_F} rotY={0.35} t={t} dance={o.pref.dance ?? 1} expr={o.pref.expr ?? "smile"} armR={o.pref.armR} armL={o.pref.armL} />}
        {o.teo?.show !== false && (
          <group>
            <C look={TEO_R6} pos={tp} rotY={o.teo?.rotY ?? 0} expr={(o.teo?.expr ?? "happy") as never} mouth={0} idle={t} bob={(o.teo?.bob ?? 0) + jolt} armR={o.teo?.armR ?? -0.3} armL={o.teo?.armL ?? -0.3} headTilt={o.teo?.tilt ?? 0} walk={o.teo?.walk ?? null} />
            {(o.teo?.fone ?? teoFone) && <Fone p={[tp[0], tp[1] + (o.teo?.bob ?? 0) + jolt, tp[2]]} rotY={o.teo?.rotY ?? 0} tilt={o.teo?.tilt ?? 0} />}
          </group>
        )}
      </>
    );
  };
  const night = (at: [number, number, number], span = 30) => <><Town hh="22:20" red /><Moon at={at} span={span} /></>;
  const morning = (at: [number, number, number], span = 30) => <><Town morning={1} hh="18:00" /><Sun at={at} span={span} /></>;
  const tagAt = (h: [number, number, number], s = 1) => <group position={[h[0], h[1] - 0.05, h[2] + 0.4]} rotation={[-0.3, 0, 0.1]}><mesh><planeGeometry args={[0.95 * s, 0.48 * s]} /><meshStandardMaterial map={tagTex()} roughness={0.7} /></mesh></group>;

  // ---------- 0: DE PERTO e em movimento: pantufas pulando no concreto → a câmera sobe e revela a multidão
  const D0 = DANCERS[0].p;
  add(0, (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.0, [FX - 1.5, 0.8, 10.0], [FX - 1.2, 5.2, 13.2], [FX - 2.0, 2.0, 3.0], [FX, 3.0, -4], 48), node: <>{festa({ hide: [10] })}<Warm at={[FX - 2.2, 2.0, 3.0]} from={[1, 1.5, 5]} i={50} c="#fff0e0" d={12} /></> }));
  // dançando: plano largo de cima
  add(W(0, 6), (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.1, [FX + 11, 9.5, 15], [FX + 9, 8.8, 13], [FX, 2, -4], [FX - 0.5, 2, -4.5], 56), node: festa() }));
  // sem som nenhum: close no fone aceso de uma vizinha (tudo mudo)
  const D1 = DANCERS[1].p;
  add(W(0, 7), (lt) => ({ sky: PARTY, fog: [14, 70], cam: { pos: [D1[0] - 2.0 + lt * 0.2, 4.1, D1[2] + 5.6 - lt * 0.3], look: [D1[0] + 0.1, 3.3, D1[2]], fov: 36 }, node: <>{festa()}<Warm at={[D1[0], 3.4, D1[2]]} from={[-1.5, 1.2, 4]} i={60} c="#fff0e0" d={9} /></> }));
  // ---------- 1: ANTERIORMENTE (máx. 3 s): o caminhão me levou (porta batendo) → a Bia me chamou (silhueta de tranças)
  const TK = V3(2.4, 0, -5.4);
  add(L[1], (lt) => ({ sky: NIGHT, fog: [40, 200], tag: "ANTERIORMENTE", flash: lt < 0.1 ? 0.5 : 0, cam: { ...glide(lt, 1.4, [-3.8, 6.0, 12.0], [-3.4, 5.8, 11.0], [2.0, 2.8, -4], [2.0, 2.8, -3.6], 48), roll: shake(t, L[1] + 0.5, 0.04) }, node: <>{night([2, 0, 0], 15)}<Truck p={TK} rotY={PI / 2} ant={0.4} lights={1} doors={1 - smooth(lt, 0.1, 0.5)} /><Warm at={[2.4, 3, 0]} from={[2, 5, 6]} i={320} c="#c8d4ff" d={30} /><pointLight position={[4, 6, 3]} intensity={60} distance={14} color="#ffcf80" /></> }));
  add(W(1, 5), (lt) => ({ sky: NIGHT, fog: [30, 160], tag: "ANTERIORMENTE", cam: glide(lt, 1.3, [GAL[0] + 0.5, 3.3, 2.0], [GAL[0] + 0.3, 3.2, 0.4], [GAL[0], 2.6, -14], [GAL[0], 2.7, -14], 40), node: <><Galpao t={t} door={1} sil={1} /><Moon at={[GAL[0], 0, 0]} span={20} /></> }));
  // ---------- 2: BIA — "Bem-vindo à festa do silêncio!" na mesa de som
  add(L[2], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.7, [FX + 2.6, 5.0, -2.4], [FX + 2.0, 4.8, -3.4], [FX, 3.7, -12.4], [FX, 3.8, -12.4], 40), node: festa({ bia: { mouth: say(2), expr: "happy", armR: -2.3, armL: -2.3 }, teo: { show: false }, hide: [5, 4] }) }));
  // ---------- 3: era a Bia (Téo boquiaberto) → de confete no cabelo (close nas tranças)
  add(L[3], (lt) => ({ sky: PARTY, fog: [14, 70], cam: cu(lt, 0.8, TEO_F, PI + 0.25, 1.5, 3.1, 36), node: <>{festa({ teo: { rotY: PI + 0.1, expr: "shocked", fone: false } })}<Warm at={[TEO_F[0], 3.3, TEO_F[2]]} from={[0.5, 0.8, -3]} i={40} c={lc} d={8} /></> }));
  add(W(3, 3), (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.5, [BIA_F[0] + 3.0, BIA_F[1] + 4.3, BIA_F[2] + 3.2], [BIA_F[0] + 2.6, BIA_F[1] + 4.2, BIA_F[2] + 2.7], [BIA_F[0], BIA_F[1] + 3.45, BIA_F[2]], [BIA_F[0], BIA_F[1] + 3.5, BIA_F[2]], 34), node: <>{festa({ teo: { show: false } })}<Warm at={[BIA_F[0], BIA_F[1] + 3.4, BIA_F[2]]} from={[2, 1.5, 2]} i={40} c="#fff4e0" d={8} /></> }));
  // ---------- 4: todo mundo que era levado vinha pra cá (vizinhos de pantufa dançando) → festa de fone (caixa de fones)
  add(L[4], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 2.0, [FX - 7.5, 3.4, 9.5], [FX - 3.5, 3.6, 10.5], [FX - 3.5, 2.6, 1.5], [FX - 0.5, 2.6, 1.5], 50), node: festa({ teo: { show: false } }) }));
  const BOX = V3(FX + 11, 0, 9), bd = [Math.sin(-0.6), Math.cos(-0.6)], bx = [Math.cos(-0.6), -Math.sin(-0.6)];
  const TBX = V3(BOX[0] + 2.0 * bd[0] + 1.0 * bx[0], 0, BOX[2] + 2.0 * bd[1] + 1.0 * bx[1]);
  add(W(4, 8), (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.6, [BOX[0] + 9.6 * bd[0] + 0.5 * bx[0], 3.8, BOX[2] + 9.6 * bd[1] + 0.5 * bx[1]], [BOX[0] + 8.8 * bd[0] + 0.5 * bx[0], 3.7, BOX[2] + 8.8 * bd[1] + 0.5 * bx[1]], [BOX[0] + 0.5 * bx[0], 3.4, BOX[2] + 0.5 * bx[1]], [BOX[0] + 0.5 * bx[0], 3.4, BOX[2] + 0.5 * bx[1]], 48), node: <>{festa({ teo: { p: TBX, rotY: -0.6 + 0.2, expr: "happy", armL: lt < 0.8 ? -1.3 : -2.8, armR: -0.3, fone: lt > 0.8 } })}<Warm at={[BOX[0], 2.6, BOX[2]]} from={[-2, 4, 4]} i={60} c="#fff0d0" d={12} /></> }));
  // ---------- 5: lá fora, silêncio (rua vazia, placa) → aqui dentro, música alta
  add(L[5], (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 1.2, [1.0, 3.7, 35.0], [1.5, 3.7, 34.0], [5.6, 3.3, 26], [5.6, 3.4, 26], 40), node: <>{night([4, 0, 26], 15)}<Warm at={[5.9, 3.9, 26]} from={[-3, 3, 4]} i={60} c="#c8d4ff" /></> }));
  add(W(5, 3), (lt) => ({ sky: PARTY, fog: [14, 70], flash: lt < 0.1 ? 0.35 : 0, cam: { ...glide(lt, 1.8, [FX - 4, 5.5, 12], [FX + 3, 6.5, 11], [FX, 2.5, -6], [FX, 2.5, -6], 58), roll: 0.04 * Math.sin(t * 3) }, node: festa({ teo: { show: false }, pref: { show: true, dance: 1 } }) }));
  // ---------- 6: mas por quê? (close do Téo, etiqueta no pulso)
  const HTEO = handAt(TEO_F, 0.2, -1.0, 1);
  add(L[6], (lt) => ({ sky: PARTY, fog: [14, 70], cam: cu(lt, 1.1, TEO_F, -0.5, 1.55, 2.8, 38), node: <>{festa({ teo: { rotY: 0.2, expr: "worried", armR: -1.0, tilt: 0.12 }, hide: [0, 10] })}{tagAt(HTEO, 0.9)}<Warm at={[TEO_F[0], 3.2, TEO_F[2]]} from={[1, 1, 3]} i={40} c="#fff0e0" d={9} /></> }));
  // ---------- 7: VIRADA (flash + POF!): o prefeito dançando devagar, bebê dormindo no canguru
  add(L[7], (lt) => ({ sky: PARTY, fog: [14, 70], flash: Math.max(0, 1 - lt * 7), cam: glide(lt, 1.6, [PREF_F[0] + 2.4, 4.0, PREF_F[2] + 7.4], [PREF_F[0] + 1.8, 3.8, PREF_F[2] + 6.4], [PREF_F[0], 2.8, PREF_F[2]], [PREF_F[0], 2.9, PREF_F[2]], 40), node: <>{festa({ teo: { show: false }, pref: { show: true, dance: 0.6 }, hide: [0, 4, 10] })}<Warm at={[PREF_F[0], 3, PREF_F[2]]} from={[1.5, 2, 3]} i={60} c="#fff0e0" d={10} /></> }));
  // ---------- 8: ele só queria que o bebê dormisse (close do bebê) → quarto com berço e SHHH → caminhão saindo de ré
  const BB = V3(PREF_F[0] + Math.sin(0.35) * 0.7, 2.2, PREF_F[2] + Math.cos(0.35) * 0.7);
  add(L[8], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.5, [BB[0] + 1.0, BB[1] + 0.5, BB[2] + 2.9], [BB[0] + 0.8, BB[1] + 0.45, BB[2] + 2.4], [BB[0], BB[1] + 0.1, BB[2]], [BB[0], BB[1] + 0.1, BB[2]], 36), node: <>{festa({ teo: { show: false }, pref: { show: true, dance: 0.4 }, hide: [0, 4, 10] })}<Warm at={BB} from={[0.6, 1.2, 2]} i={30} c="#fff0e0" d={6} /></> }));
  add(W(8, 7), (lt) => ({ sky: "#0a1020", fog: [20, 60], cam: glide(lt, 1.7, [QX + 2.6, 4.6, 6.2], [QX + 1.8, 4.3, 4.8], [QX - 0.8, 2.6, -2.6], [QX - 0.8, 2.6, -2.6], 48), node: <Quarto t={t} /> }));
  const HOUSE_Z = -24;
  add(W(8, 13) - 0.3, (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 1.6, [-2.4, 4.3, -17.0], [-2.0, 4.2, -18.0], [6.0, 3.6, HOUSE_Z], [6.0, 3.6, HOUSE_Z], 44), node: <>{night([2, 0, HOUSE_Z], 18)}<hemisphereLight args={["#9aaae8", "#3a3040", 1.4]} /><pointLight position={[5.5, 4.5, HOUSE_Z]} intensity={40} distance={10} color="#ffd8a0" /><mesh position={[6.85, 4.6, HOUSE_Z]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[2.4, 1.2]} /><meshStandardMaterial map={tagShhh()} roughness={0.7} /></mesh><Truck p={V3(1.6, 0, HOUSE_Z - 12 + lt * 1.2)} rotY={PI / 2} ant={0} lights={1} /><Warm at={[6.5, 3.5, HOUSE_Z]} from={[-4, 3, -3]} i={70} c="#ffe0b0" d={14} /></> }));
  // ---------- 9: o caminhão não prendeu ninguém (porta aberta, escadinha) → ele dava carona (vizinho subindo)
  const TK9 = V3(1.8, 0, -6), BACK = -6 + 5.22;
  add(L[9], (lt) => ({ sky: NIGHT, fog: [30, 160], cam: glide(lt, 1.4, [-3.8, 5.0, 9.8], [-3.3, 4.8, 8.8], [1.8, 2.6, -2], [1.8, 2.6, -2.2], 46), node: <>{night([2, 0, -2], 15)}<hemisphereLight args={["#9aaae8", "#3a3040", 1.3]} /><Warm at={[1.8, 2.5, -1]} from={[-5, 4, 6]} i={90} c="#ffe0c0" d={24} /><Truck p={TK9} rotY={PI / 2} doors={1} lights={1} /><Escadinha p={V3(1.8, 0, BACK + 1.7)} /></> }));
  add(W(9, 5), (lt) => { const k = smooth(lt, 0.1, 1.2); return { sky: NIGHT, fog: [30, 160], cam: glide(lt, 1.3, [-6.8, 4.2, 4.2], [-6.3, 4.1, 3.7], [1.8, 2.3, 1.2], [1.8, 2.4, 0.9], 42), node: <>{night([2, 0, -2], 15)}<hemisphereLight args={["#9aaae8", "#3a3040", 1.3]} /><Warm at={[1.8, 2.5, 1.5]} from={[5, 4, 4]} i={140} c="#ffe0c0" d={20} /><Truck p={TK9} rotY={PI / 2} doors={1} lights={1} /><Escadinha p={V3(1.8, 0, BACK + 1.7)} /><C look={PANT2} pos={[1.8, k * 0.75, 3.0 - k * 1.9]} rotY={PI - 0.5 + 0.5 * k} expr="happy" walk={t * 5} armR={-1.9} armL={-0.4} /><Fone p={[1.8, k * 0.75, 3.0 - k * 1.9]} rotY={PI - 0.5 + 0.5 * k} /></> }; });
  // ---------- 10: e por que ninguém contava? (Téo vira pra Bia na mesa)
  const TS = V3(FX + 1.4, 0, -8.4);
  add(L[10], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.3, [FX + 4.2, 4.6, -3.6], [FX + 3.6, 4.5, -4.4], [FX + 0.4, 3.6, -11.5], [FX + 0.4, 3.7, -11.5], 42), node: festa({ teo: { p: TS, rotY: PI - 0.25 * smooth(lt, 0, 0.5), expr: "worried", armR: -0.9, armL: -0.3 }, bia: { rotY: 0.15 } }) }));
  // ---------- 11: BIA — "Se todo mundo soubesse..." → IMAGINA: a cidade batendo panela na janela → a antena tonta
  add(L[11], (lt) => ({ sky: PARTY, fog: [14, 70], cam: cu(lt, 1.2, BIA_F, 0.1, 1.3, 3.2, 34), node: festa({ teo: { p: TS, rotY: PI }, bia: { mouth: say(11), expr: "talk", armR: -1.4, armL: -0.9 } }) }));
  add(W(11, 4), (lt) => ({ sky: NIGHT, fog: [30, 160], tag: "IMAGINA…", glow: "rgba(255,190,60,0.25)", cam: { ...glide(lt, 1.1, [-1.0, 4.2, 21], [-1.4, 4.3, 18.5], [-6.4, 3.5, 6], [-6.4, 3.5, 4], 46), roll: 0.02 * Math.sin(t * 25) }, node: <>{night([0, 0, 6], 22)}{Panelaco({ t })}<hemisphereLight args={["#ffd8a0", "#3a3040", 1.6]} /><Warm at={[-6.2, 3.5, 6]} from={[5, 3, 6]} i={200} c="#ffd8a0" d={30} /></> }));
  const TK11 = V3(1.5, 0, 6);
  add(W(11, 9), (lt) => ({ sky: NIGHT, fog: [30, 160], tag: "IMAGINA…", glow: "rgba(255,190,60,0.25)", cam: glide(lt, 1.0, [-5.5, 7.5, 17], [-5.0, 7.8, 16], [1.5, 6.3, 8], [1.5, 6.3, 8], 46), node: <>{night([0, 0, 6], 18)}<Truck p={TK11} rotY={PI / 2} ant={t * 14} lights={1} />{Panelaco({ t })}<Warm at={[1.5, 6.5, 8]} from={[-3, 3, 4]} i={200} c="#c8d4ff" /><hemisphereLight args={["#ffd8a0", "#3a3040", 1.2]} /></> }));
  // ---------- 12: eu ia bater panela todo dia (Téo de panela e colher, Bia revirando os olhos)
  const TP12 = V3(FX + 1.8, 0, -7.6), rP = 0.35;
  const bang = 0.35 * Math.sin(t * 18);
  const hL = handAt(TP12, rP, -1.6, -1), hR = handAt(TP12, rP, -2.3 + bang, 1);
  add(L[12], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.6, [FX + 4.6, 4.0, 0.6], [FX + 4.2, 3.9, -0.4], [FX + 1.4, 3.3, -8.6], [FX + 1.4, 3.4, -8.6], 42), node: <>{festa({ teo: { p: TP12, rotY: rP, expr: "smug", armL: -1.6, armR: -2.3 + bang }, bia: { expr: "smug", rotY: 0.3 }, hide: [5, 9, 3] })}<Panela p={[hL[0], hL[1] + 0.1, hL[2]]} r={[0, rP, 0]} s={0.9} /><Colher p={[hR[0], hR[1] - 0.3, hR[2]]} r={[-0.4, 0, 0]} /><Warm at={[TP12[0], 3, TP12[2]]} from={[1, 1.5, 3]} i={40} c="#fff0e0" d={9} /></> }));
  // ---------- 13: por isso a Bia não falava comigo (close dela, sem graça) → prometeu guardar o segredo (dedinho) → Téo aliviado
  add(L[13], (lt) => ({ sky: PARTY, fog: [14, 70], cam: cu(lt, 1.4, BIA_F, -0.25, 1.3, 3.2, 34), node: festa({ teo: { show: false }, bia: { expr: "worried", armR: -0.6, armL: -0.6 } }) }));
  const HB = handAt(BIA_F, 0, -1.9, 1);
  add(W(13, 7), (lt) => ({ sky: PARTY, fog: [14, 70], tag: "PROMESSA", cam: glide(lt, 1.3, [BIA_F[0] - 2.8, BIA_F[1] + 4.0, BIA_F[2] + 5.4], [BIA_F[0] - 2.4, BIA_F[1] + 3.9, BIA_F[2] + 4.8], [BIA_F[0] + 0.4, BIA_F[1] + 3.0, BIA_F[2]], [BIA_F[0] + 0.4, BIA_F[1] + 3.1, BIA_F[2]], 38), node: <>{festa({ teo: { show: false }, bia: { expr: "smile", armR: -1.9, armL: -0.4 } })}<Glow p={[HB[0], HB[1] + 0.3, HB[2]]} s={1.2} c="#ffd400" o={0.6 + 0.3 * Math.sin(t * 10)} /><Warm at={[HB[0], HB[1], HB[2]]} from={[1, 1, 2]} i={30} c="#fff0d0" d={6} /></> }));
  add(W(13, 10) - 0.05, (lt) => ({ sky: PARTY, fog: [14, 70], cam: cu(lt, 1.0, TS, 0.3, 1.4, 3.1, 36), node: festa({ teo: { p: TS, rotY: 0.2, expr: "happy", armR: -0.5, armL: -0.5, bob: 0.05 * Math.abs(Math.sin(t * 10)) } }) }));
  // ---------- 14-15: aí… HIC! (todos os fones piscam, letreiro gigante)
  add(L[14], (lt) => ({ sky: PARTY, fog: [14, 70], cam: cu(lt, 0.5, TEO_F, 0.15, 1.35, 3.1, 36), node: festa({ teo: { expr: "worried", tilt: -0.1 } }) }));
  add(HIC_AT, (lt) => ({ sky: PARTY, fog: [14, 70], flash: lt < 0.08 ? 0.45 : 0, cam: { ...glide(lt, 0.8, [FX + 3.5, 4.8, 9.5], [FX + 3.2, 4.7, 8.8], [TEO_F[0], 3.0, TEO_F[2]], [TEO_F[0], 3.0, TEO_F[2]], 52), roll: shake(t, HIC_AT, 0.06) }, node: festa({ teo: { expr: "shocked", armR: -0.8, armL: -0.8 } }) }));
  // ---------- 16: todo mundo parou e olhou pra mim (de cima; depois o olhar deles, do ponto de vista do Téo)
  add(L[16], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.0, [FX + 4.5, 10.8, 11.5], [FX + 4.0, 10.2, 10.5], [TEO_F[0], 1.0, TEO_F[2] - 1], [TEO_F[0], 1.0, TEO_F[2] - 1], 52), node: festa({ teo: { expr: "shocked", armR: -0.6, armL: -0.6 } }) }));
  add(W(16, 4), (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.0, [FX + 2.6, 3.6, 0.4], [FX + 2.3, 3.6, 0.7], [FX - 1.8, 3.3, 3.6], [FX - 1.9, 3.3, 3.7], 42), node: festa({ teo: { show: false }, hide: [4, 5] }) }));
  // ---------- 17: a Bia gravou o meu soluço (telinha com a onda HIC-HIC-HIC) → e botou na música
  const SCR = V3(MESA_F[0] + 1.4, MESA_F[1] + 2.5, MESA_F[2] - 0.45);
  add(L[17], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.3, [SCR[0] + 1.8, SCR[1] + 1.0, SCR[2] + 4.4], [SCR[0] + 1.5, SCR[1] + 0.9, SCR[2] + 3.8], [SCR[0] - 0.1, SCR[1] - 0.1, SCR[2]], [SCR[0] - 0.1, SCR[1], SCR[2]], 42), node: <>{festa({ teo: { show: false }, mesaWave: lt > 0.3 ? 1 : 0, bia: { expr: "happy", armR: -0.9 + 0.3 * Math.max(0, Math.sin(t * 14)), armL: -0.9 } })}<Warm at={SCR} from={[1, 1, 2]} i={25} c="#d0ffd8" d={6} /></> }));
  add(W(17, 7), (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.1, [FX - 9, 6.5, 11], [FX - 7, 6.0, 10], [FX, 2.2, -4], [FX, 2.2, -4], 56), node: festa({ teo: { expr: "happy", armR: -2.5, armL: -2.5, bob: 0.25 * Math.abs(Math.sin(t * PI * 2)) } }) }));
  // ---------- 18: o remix do soluço (multidão pulando de baixo)
  add(HIC3_AT, (lt) => ({ sky: PARTY, fog: [14, 70], cam: { ...glide(lt, 1.4, [FX + 1.0, 1.3, 9.5], [FX + 2.2, 1.6, 8.5], [FX, 4.5, -4], [FX, 4.8, -4], 62), roll: 0.03 * Math.sin(t * 6) }, node: festa({ teo: { expr: "happy", armR: -2.6, armL: -2.6, bob: 0.3 * Math.abs(Math.sin(t * PI * 2)) }, pref: { show: true, dance: 1 } }) }));
  // ---------- 19: o bebê dormiu no ritmo do meu soluço (close) → prefeito dá joinha
  add(L[19], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.3, [BB[0] - 0.9, BB[1] + 0.4, BB[2] + 2.8], [BB[0] - 0.7, BB[1] + 0.35, BB[2] + 2.3], [BB[0], BB[1] + 0.1, BB[2]], [BB[0], BB[1] + 0.1, BB[2]], 36), node: <>{festa({ teo: { show: false }, pref: { show: true, dance: 0.5 } })}<Warm at={BB} from={[-0.6, 1.2, 2]} i={30} c="#fff0e0" d={6} /><Glow p={[BB[0] + 0.5, BB[1] + 0.6, BB[2]]} s={0.5} c="#ffffff" o={0.7} /></> }));
  add(W(19, 5), (lt) => ({ sky: PARTY, fog: [14, 70], cam: cu(lt, 1.3, PREF_F, 0.35, 1.7, 2.8, 40), node: festa({ teo: { show: false }, pref: { show: true, dance: 0.3, expr: "happy", armR: -2.7, armL: -0.5 }, hide: [0, 4, 10] }) }));
  // ---------- 20: o prefeito mudou a regra (praça de dia, placa nova) → SEXTA: FESTA DE FONE PRA TODOS → cidade inteira → sem caminhão (laço)
  const BR = PI / 2 - 0.3, bn = [Math.sin(BR), Math.cos(BR)], bxx = [Math.cos(BR), -Math.sin(BR)];
  const PL = V3(BOARD[0] + 0.35 * bn[0], 0, BOARD[2] + 0.35 * bn[1]);
  const PF = V3(PL[0] + 2.2 * bn[0] + 1.7 * bxx[0], 0, PL[2] + 2.2 * bn[1] + 1.7 * bxx[1]);
  const praca = (o: { pref?: boolean; crowd?: boolean } = {}) => <>{morning([PL[0], 0, PL[2]], 22)}<PlacaSexta p={PL} rotY={BR} />{o.pref !== false && <Prefeito p={PF} rotY={BR - 0.3} t={t} dance={0} expr="happy" armR={-0.4} armL={-1.5} fone={false} />}{o.crowd && PracaGente({ t })}</>;
  add(L[20], (lt) => ({ sky: MORN, fog: [80, 300], tag: "SEXTA", flash: lt < 0.1 ? 0.4 : 0, cam: glide(lt, 1.5, [PL[0] + 11.4 * bn[0] + 0.4 * bxx[0], 3.4, PL[2] + 11.4 * bn[1] + 0.4 * bxx[1]], [PL[0] + 10.9 * bn[0] + 0.4 * bxx[0], 3.4, PL[2] + 10.9 * bn[1] + 0.4 * bxx[1]], [PL[0] + 0.4 * bxx[0], 3.0, PL[2] + 0.4 * bxx[1]], [PL[0] + 0.4 * bxx[0], 3.0, PL[2] + 0.4 * bxx[1]], 64), node: praca() }));
  add(W(20, 6), (lt) => ({ sky: MORN, fog: [80, 300], cam: glide(lt, 1.6, [PL[0] + 9.6 * bn[0], 3.5, PL[2] + 9.6 * bn[1]], [PL[0] + 8.6 * bn[0], 3.4, PL[2] + 8.6 * bn[1]], [PL[0], 3.3, PL[2]], [PL[0], 3.3, PL[2]], 56), node: praca({ pref: false }) }));
  add(W(20, 12), (lt) => ({ sky: MORN, fog: [80, 300], cam: glide(lt, 0.9, [3.5, 7.5, -30], [2.5, 7.8, -32], [0, 2.5, -52], [0, 2.5, -53], 54), node: praca({ crowd: true, pref: false }) }));
  const TKP = V3(3.0, 0, -36);
  add(W(20, 14), (lt) => ({ sky: MORN, fog: [80, 300], cam: glide(lt, 1.3, [-4.4, 5.6, -17.5], [-4.0, 5.4, -19.0], [2.8, 3.0, -34], [2.8, 3.0, -34], 44), node: <>{praca({ crowd: true, pref: false })}<Truck p={TKP} rotY={PI / 2} lights={1} /><TruckDia p={TKP} rotY={PI / 2} /><Laco p={TKP} rotY={PI / 2} /></> }));
  // ---------- 21: e a Bia voltou a falar comigo (Téo e Bia rindo, dividindo um fone)
  const TB = V3(FX - 1.55, 0, -7.4), BB2 = V3(FX + 1.55, 0, -7.4);
  const duo = (dance: number) => { const j = dance * 0.25 * Math.abs(Math.sin(t * PI * 2)); return <>
    {festa({ teo: { p: [TB[0], 0, TB[2]], rotY: 0.12, expr: "happy", armR: -0.1, armL: dance ? -2.6 : -0.4, bob: j, fone: false }, bia: { p: [BB2[0], 0, BB2[2]], rotY: -0.12, expr: "happy", armR: dance ? -2.6 : -0.4, armL: -0.1 } , hide: [4, 5], k: 0.5 })}
    <group position={[FX, j + 3.35 + 0.0, TB[2]]}><group scale={[3.9, 1, 1]}><Fone p={[0, -3.35, 0]} rotY={0} c="#2f9a3a" /></group></group>
  </>; };
  add(L[21], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.6, [FX + 0.6, 4.2, 1.8], [FX + 0.4, 4.1, 0.8], [FX, 3.1, -7.4], [FX, 3.15, -7.4], 54), node: <>{duo(0)}</> }));
  // ---------- 22: nessa cidade, quem faz barulho… ganha uma festa (dançando, confete caindo) → grua para cima
  add(L[22], (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.4, [FX + 2.6, 3.8, 0.4], [FX + 1.8, 4.2, -0.6], [FX, 3.0, -7.4], [FX, 3.1, -7.4], 46), node: <>{duo(1)}<ConfettiRain c={[FX, 0, -7.4]} t={t} w={9} /></> }));
  add(W(22, 5), (lt) => ({ sky: PARTY, fog: [14, 70], cam: glide(lt, 1.1, [FX + 1.5, 5.0, 2.0], [FX + 2.5, 10.5, 8.0], [FX, 3.0, -7.4], [FX, 1.5, -6], 52), node: <>{duo(1)}<ConfettiRain c={[FX, 0, -7.4]} t={t} w={12} n={90} /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  return { ...cur[1](t - cur[0]), kind: "3d" } as S3;
}

// plaquinha SHHH na porta da casa do prefeito
const tagShhh = () => canvasTex("shhh-door", 512, 256, (g) => {
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#2a3a6a"; g.lineWidth = 16; g.strokeRect(8, 8, 496, 240);
  g.fillStyle = "#c8201a"; g.font = "900 130px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SHHH!", 256, 100);
  g.fillStyle = "#2a3a6a"; g.font = "900 46px Montserrat, sans-serif"; g.fillText("CASA DO PREFEITO", 256, 200);
});
// a cidade imaginada batendo panela nas janelas (na frente das janelas acesas)
const Panelaco = ({ t }: { t: number }) => {
  const spots: [number, number, number, number][] = [];
  for (const z of [12, 0, -12]) for (const dz of [-2.4, 2.4]) spots.push([-6.1, 0, z + dz, PI / 2]);
  for (const z of [12, 0, -12]) for (const dz of [-2.4, 2.4]) spots.push([6.1, 0, z + dz, -PI / 2]);
  const looks = [PANT1, PANT2, PANT3, PANT4, PANT7, PANT8];
  return <>{spots.map(([x, y, z, ry], i) => {
    const b = 0.4 * Math.sin(t * 16 + i * 1.3);
    const pr = handAt([x, y, z], ry, -2.5, -1), sp = handAt([x, y, z], ry, -2.2 + b, 1);
    return <group key={i}>
      <C look={looks[i % 6]} pos={[x, y, z]} rotY={ry} expr="happy" mouth={0.5 + 0.5 * Math.abs(Math.sin(t * 8 + i))} idle={t + i} armL={-2.5} armR={-2.2 + b} />
      <Panela p={[pr[0], pr[1] + 0.15, pr[2]]} r={[0, ry, 0]} s={0.8} />
      <Colher p={[sp[0], sp[1] - 0.2, sp[2]]} r={[0, ry, 0]} s={0.9} />
      <Glow p={[pr[0], pr[1] + 0.3, pr[2]]} s={0.8} c="#ffffff" o={Math.max(0, Math.sin(t * 16 + i * 1.3)) * 0.8} />
    </group>;
  })}</>;
};
// moradores de pantufa e fone dançando na praça de dia
const PracaGente = ({ t }: { t: number }) => {
  const ps: [number, number][] = [[-2.4, -44], [1.8, -46], [-0.4, -48.5], [3.4, -50], [-3.2, -53], [1.2, -54.5], [4.0, -56]];
  const looks = [PANT1, PANT2, PANT3, PANT4, PANT7, PANT8, BIA];
  return <>{ps.map(([x, z], i) => {
    const j = 0.28 * Math.abs(Math.sin(t * PI * 2 + i)); const ry = 0.4 * Math.sin(t + i);
    const look = i === 6 ? PANT3 : looks[i];
    return <group key={i}><C look={look} pos={[x, 0, z]} rotY={ry} expr="happy" idle={t + i} bob={j} armR={-2.5 + 0.4 * Math.sin(t * 4 + i)} armL={-0.5} /><Fone p={[x, j, z]} rotY={ry} /></group>;
  })}</>;
};

const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0e1428", alignItems: "center", justifyContent: "flex-start", paddingTop: 380, opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#fff", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 84, color: "#ffd21f", lineHeight: 1.05 }}>TOQUE DE<br />SILÊNCIO</div>
      <div style={{ fontSize: 120, background: "#ffd21f", color: "#0e1428", padding: "6px 60px", borderRadius: 22, display: "inline-block", marginTop: 30 }}>FIM</div>
      <div style={{ fontSize: 46, marginTop: 34, color: "#ff6a6a" }}>Feliz Natal!</div>
      <div style={{ fontSize: 62, marginTop: 40 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  if (t >= 1.3) return null;
  const k = 1 - smooth(t, 1.1, 1.3);
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, lineHeight: 1.1, WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.45)", opacity: k }}>
      <div style={{ color: "#ffd400" }}>MIL PESSOAS.</div>
      <div style={{ color: "#ff3b30" }}>ZERO SOM.</div>
    </div>
  );
};
const PartTag: React.FC = () => (
  <div style={{ position: "absolute", top: 54, right: 44, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffd21f", background: "rgba(10,10,20,0.78)", border: "4px solid #ffd21f", borderRadius: 14, padding: "6px 18px" }}>PARTE 3/3</div>
);
const Tag: React.FC<{ txt: string }> = ({ txt }) => (
  <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 56, color: "#3a2410", background: "#ffe0a0", border: "6px solid #3a2410", borderRadius: 16, padding: "8px 28px" }}>{txt}</span></div>
);
const Burst: React.FC<{ t: number }> = ({ t }) => {
  const items = [{ at: HIC_AT, txt: "HIC!", col: "#ffd400", dur: 0.85 }, { at: HIC3_AT, txt: "HIC-HIC!", col: "#3aff7a", dur: 1.2 }, { at: L[7] + 0.02, txt: "POF!", col: "#ffffff", dur: 0.75 }];
  const it = items.find((x) => t >= x.at && t < x.at + x.dur);
  if (!it) return null;
  const d = t - it.at;
  const sc = (0.5 + 0.6 * smooth(d, 0, 0.12)) * (1 + 0.05 * Math.sin(d * 60));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -330 }}>
      <svg width={1080} height={1080} style={{ position: "absolute" }}>
        {[0, 1].map((q) => <circle key={q} cx={540} cy={540} r={120 + (d * 900 + q * 120) % 500} fill="none" stroke={it.col} strokeWidth={14} opacity={Math.max(0, 0.8 - d * 1.1)} />)}
      </svg>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: it.txt.length > 5 ? 150 : 210, color: it.col, WebkitTextStroke: "22px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${sc})`, opacity: Math.min(1, (it.dur - d) * 5), textShadow: "0 12px 0 rgba(0,0,0,0.5)" }}>{it.txt}</div>
    </AbsoluteFill>
  );
};

// ================= HUD (D3): relógio + contador (sem o contador LEVADOS nesta parte) =================
type HK = { t: number; b?: string; bv?: string; db?: 1 | -1; ar?: string };
const HUDK: HK[] = [
  { t: 0.0 },
  { t: W(0, 7), b: "SOM", bv: "0", db: -1 },
  { t: L[1] },
  { t: L[4], b: "FESTA", bv: "22h–6h" },
  { t: L[5] },
  { t: L[7], b: "SEGREDO", bv: "ACHADO" },
  { t: L[8] },
  { t: L[9], b: "PRESOS", bv: "0", db: -1 },
  { t: L[10] },
  { t: W(11, 4), b: "BARULHO", bv: "MÁX", ar: "▲▲▲" },
  { t: L[12] },
  { t: HIC_AT, b: "SOLUÇOS", bv: "6" },
  { t: L[16] },
  { t: W(19, 4), b: "BEBÊ", bv: "DORMIU" },
];
const hhAt = (t: number) => (t >= L[19] ? "22:26" : t >= HIC_AT ? "22:23" : t >= L[11] ? "22:20" : t >= L[7] ? "22:18" : "22:16");
const Hud: React.FC<{ t: number }> = ({ t }) => {
  if (t >= L[20]) return null;
  let k: HK = HUDK[0];
  for (const h of HUDK) if (t >= h.t) k = h;
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const ccol = "#ff3b9a";
  const bcol = (k.db ?? 1) > 0 ? "#3fd16b" : "#ff4a3a";
  const ante = t >= L[1] && t < L[2];
  return (
    <AbsoluteFill>
      {!ante && <div style={{ position: "absolute", top: 150, left: k.b ? 60 : 370, width: 330, padding: "12px 18px", background: "rgba(8,8,14,0.8)", border: `5px solid ${ccol}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff" }}>
        <div style={{ fontSize: 30, color: "#c8c8d4" }}>NO GALPÃO 7</div>
        <div style={{ fontSize: 82, lineHeight: 1, color: ccol, fontFamily: "'Courier New', monospace" }}>{hhAt(t)}</div>
      </div>}
      {k.b && (
        <div style={{ position: "absolute", top: 150, left: 430, width: 420, padding: "12px 18px", background: "rgba(8,8,14,0.8)", border: `5px solid ${bcol}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${pop})` }}>
          <div style={{ fontSize: 30, color: "#c8c8d4" }}>{k.b}</div>
          <div style={{ fontSize: k.bv!.length > 4 ? 58 : 82, lineHeight: 1, whiteSpace: "nowrap" }}>{k.bv} <span style={{ color: bcol }}>{k.ar ?? ((k.db ?? 1) > 0 ? "▲" : "▼")}</span></div>
        </div>
      )}
      {k.b && since < 0.5 && <div style={{ position: "absolute", top: 96, left: 600, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${0.8 + since})`, opacity: 1 - since * 2 }}>POF!</div>}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /galpão|mil|pessoas|dançando|caminhão|bia|festa|silêncio|confete|cabelo|fone|ouvido|música|alta|bebê|prefeito|dormisse|barulho|berço|carona|segredo|panela|soluço|gravou|dormiu|ritmo|regra|sexta|cidade|inteira|falar|ganha|levado|lá|fora|aqui|dentro/i;
const DANGER = /^nenhum|^ninguém|^prendeu|^parou|^propósito/i;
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
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 11 ? 96 : txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

export const Toque3: React.FC = () => {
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
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.3) 100%)" }} />}
      {s3?.tag && <Tag txt={s3.tag} />}
      {shot.kind === "3d" && <Hud t={t} />}
      {shot.kind !== "end" && <PartTag />}
      <Burst t={t} />
      <Gancho t={t} />
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (sem legenda/HUD): Téo e Bia de fone no meio da multidão
export const Toque3Capa: React.FC = () => {
  const t = 1.3;
  const TB = V3(FX - 1.55, 0, -7.4), BB2 = V3(FX + 1.55, 0, -7.4);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
        <Sky c={PARTY} fog={[14, 70]} />
        <CamRig cam={{ pos: [FX + 0.3, 4.4, 2.6], look: [FX, 3.1, -7.4], fov: 50 }} />
        <Salao t={t} k={0.5} />
        <MiniCrowd t={t} c={[FX, 0, 0]} lc="#3af0ff" />
        {DANCERS.map((d, i) => { if (i === 4 || i === 5) return null; const j = 0.3 * Math.abs(Math.sin(t * PI * 2 + d.ph)); const ry = 0.45 * Math.sin(t * 0.9 + d.ph); return <group key={i}><C look={d.look} pos={d.p} rotY={ry} expr="happy" idle={t + i} bob={j} armR={-2.6} armL={-0.6} /><Fone p={[d.p[0], j, d.p[2]]} rotY={ry} /></group>; })}
        <MesaSom p={MESA_F} t={t} />
        <C look={TEO_R6} pos={TB} rotY={0.12} expr="happy" armR={-0.1} armL={-2.6} />
        <Fone p={TB} rotY={0.12} />
        <C look={BIA} pos={BB2} rotY={-0.12} expr="happy" armR={-2.6} armL={-0.1} />
        <Fone p={BB2} rotY={-0.12} c="#2f9a3a" />
        <group position={BB2} rotation={[0, -0.12, 0]}><Confete p={[0, 3.35, 0]} t={t} s={1.2} /></group>
        <ConfettiRain c={[FX, 0, -7.4]} t={t} w={9} />
        
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />
    </AbsoluteFill>
  );
};
