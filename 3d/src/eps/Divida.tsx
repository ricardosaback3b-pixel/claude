// SÉRIE ESPECIAL "Cidade dividida" — PARTE 1/3: "Nessa cidade, um muro separa dois sistemas" (dono, 15/12/2026). MODELO 2.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./divida_timing.json";
import amp from "./divida_amp.json";
import { Cam, smooth, glide, cu, shake, B, Label, Glow, C, BIA, VIZ1, VIZ2, VIZ3, VIZ4, Sky, CamRig } from "./trem_parts";
import { City, CityP, Sun, PAI, JORGE, ROSA, CHEFE, GUARDA, IG1, IG2, IG3, FUNC, Paper, caderTex, BX, BANCAS, PAL, OUT, PERM, IG_SPOTS, V3, multiTex } from "./divida_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const DIVIDA_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const W = (line: number, k: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[Math.min(k, ws.length - 1)].s;
};
type S3 = { kind: "3d"; node: React.ReactNode; cam: Cam; flash?: number; glow?: string; sky?: string; fog?: [number, number] };
type SM = { kind: "map"; t: number };
type S2 = { kind: "end"; t: number };
type Shot = S3 | SM | S2;
const PI = Math.PI;
const DAY = "#9ec8ee", AFT = "#f0c090", DUSK = "#5a6890";

function shotAt(t: number, m: number): Shot {
  const say = (line: number) => (t >= L[line] && t < (L[line + 1] ?? TOTAL) ? m : 0);
  type R = Omit<S3, "kind">;
  const list: [number, (lt: number) => R | SM][] = [];
  const add = (a: number, f: (lt: number) => R | SM) => list.push([a, f]);
  // estado da cidade ao longo do tempo
  const ano5 = t >= L[24];
  const cp: CityP = {
    t,
    paint: 0.35 + 0.65 * smooth(t, 0, 2.7),
    signs: [smooth(t, L[2] + 0.1, L[2] + 0.9), smooth(t, L[4] + 0.1, L[4] + 0.9)],
    bancas: [t >= L[9] ? 1 : 0, ...[0, 1, 2].map((k) => smooth(t, W(10, 2) + k * 0.25, W(10, 2) + k * 0.25 + 0.35))],
    preco: t >= W(11, 3) ? "R$4" : "R$5",
    brig: t >= W(11, 5),
    jorge: t >= W(17, 6) ? "fechada" : "aberta",
    mega: smooth(t, L[18], L[18] + 0.7),
    caixas: smooth(t, L[5], L[5] + 0.8),
    perm: smooth(t, W(25, 1), W(25, 1) + 0.6),
    night: ano5 ? 0.35 : 0,
    cold: ano5 ? 1 : t >= L[21] ? 0.3 : 0,
  };
  const city = (o: Partial<CityP> = {}) => <City {...cp} {...o} />;
  const sky = ano5 ? DUSK : t >= L[21] ? AFT : DAY;
  const sun = (at: [number, number, number], span = 30) =>
    ano5 ? <Sun at={at} c="#b8c4ff" i={1.8} hemi={["#8a9ad0", "#3a3440", 1.25]} span={span} /> : t >= L[21] ? <Sun at={at} c="#ffc890" i={2.4} hemi={["#ffd8b0", "#4a3a2a", 1.0]} span={span} /> : <Sun at={at} span={span} />;
  const ext = (at: [number, number, number], span = 30, o: Partial<CityP> = {}) => <>{city(o)}{sun(at, span)}</>;
  const TP = V3(-1.3, 0, 0), BP = V3(1.3, 0, 0);
  const F: [number, number] = [60, 260];

  // ---------- 0: gancho — a cidade inteira, a linha sendo pintada (escala de mundo)
  add(0, (lt) => ({ sky, fog: [90, 380], cam: glide(lt, 1.6, [-9, 9, -22], [-20, 30, 30], [0, 0.5, -33], [0, 0, -2], 50), node: <>{ext([0, 0, 0], 80)}<C look={TEO_R6} pos={TP} rotY={PI / 2} expr="worried" idle={t} /><C look={BIA} pos={BP} rotY={-PI / 2} expr="worried" idle={t} /></> }));
  // mapa (D2)
  add(W(0, 5), (lt) => ({ kind: "map", t: lt } as SM));
  // ---------- 1: minha melhor amiga ficou do outro lado
  add(L[1], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [0.4, 3.0, 9.5], [0.2, 3.1, 8.2], [0, 2.4, 0], [0, 2.5, 0], 44), node: <>{ext([0, 0, 0])}<C look={TEO_R6} pos={TP} rotY={PI / 2} expr="worried" idle={t} /><C look={BIA} pos={BP} rotY={-PI / 2} expr="worried" idle={t + 1} /></> }));
  add(W(1, 5), (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [0.2, 1.3, 3.4], [0.1, 1.0, 3.0], [0, 0.3, 0], [0, 0.2, 0], 40), node: <>{ext([0, 0, 0], 15)}<C look={TEO_R6} pos={[-0.9, 0, 0]} rotY={PI / 2} expr="worried" idle={t} /><C look={BIA} pos={[0.9, 0, 0]} rotY={-PI / 2} expr="worried" idle={t + 1} /></> }));
  // ---------- 2: Do lado de cá, o Lado Livre (placa subindo)
  add(L[2], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [-3.6, 2.4, 4.0], [-3.2, 2.8, 2.6], [-2.4, 3.0, -5], [-2.4, 3.3, -5], 46), node: <>{ext([-2, 0, -4], 20)}<C look={TEO_R6} pos={[-5.4, 0, -7.0]} rotY={0.6} expr="smile" idle={t} /></> }));
  // ---------- 3: cada pessoa abre o que quiser / fica com o que ganhar
  add(L[3], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-5, 4.5, -22], [-5.5, 4.2, -10], [-14, 3, -12], [-14, 3, 2], 50), node: <>{ext([-12, 0, -8], 30)}{[-26, -12, -1, 10].map((z, i) => <C key={i} look={[VIZ1, VIZ2, VIZ3, VIZ4][i]} pos={[-12.2, 0, z]} rotY={PI / 2} expr="happy" idle={t + i} armR={-2.4} />)}</> }));
  add(W(3, 7), (lt) => ({ sky, fog: F, cam: cu(lt, 1.2, [-5.6, 0, 2.2], PI / 2 + 0.6, 1.9, 2.9, 40), node: <>{ext([-6, 0, 2], 15)}<C look={VIZ2} pos={[-6.4, 0, 2]} rotY={PI / 2 + 0.3} expr="happy" idle={t} armR={-1.3} /><group position={[-4.9, 0, 2.2]}><B s={[0.8, 1.6, 1.0]} p={[0, 0.8, 0]} c="#6a4a2a" />{[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0.05 * k - 0.1, 1.65 + k * 0.07, 0.1 * (k % 2)]} castShadow><cylinderGeometry args={[0.18, 0.18, 0.06, 18]} /><meshStandardMaterial color="#f2c230" metalness={0.8} roughness={0.3} /></mesh>)}<Glow p={[0, 1.9, 0]} s={1.4} c="#ffe08a" o={0.6} /></group><Label p={[-4.4, 2.8, 2.2]} rotY={PI / 2} txt="+ LUCRO" bg="#3fa34d" fg="#fff" s={[1.4, 0.45]} size={100} glow /></> }));
  // ---------- 4: Do lado da Bia, o Lado Igual (placa subindo)
  add(L[4], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [3.6, 2.4, 4.0], [3.2, 2.8, 2.6], [2.4, 3.0, -5], [2.4, 3.3, -5], 46), node: <>{ext([2, 0, -4], 20)}<C look={BIA} pos={[5.4, 0, -7.0]} rotY={-0.6} expr="smile" idle={t} /></> }));
  // ---------- 5: tudo é de todos (caixas iguais em cada porta) / o Conselho divide
  add(L[5], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [4, 3.6, -16], [5, 3.2, -6], [13.5, 1.0, -10], [13.5, 1.0, 4], 48), node: <>{ext([12, 0, -6], 25)}{[-4, 3, 10].map((z, i) => <C key={i} look={[IG1, IG2, IG3][i]} pos={[12.4, 0, z + 0.6]} rotY={-PI / 2} expr="smile" idle={t + i} armR={-1.0} />)}</> }));
  add(W(5, 4), (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [0.0, 5.2, -6.5], [1.2, 5.0, -8.5], [6.6, 3.8, -12], [6.6, 4.0, -12], 44), node: <>{ext(PAL, 15)}<C look={CHEFE} pos={[6.6, 1.3, -12]} rotY={-PI / 2} expr="smile" mouth={0} idle={t} armR={-2.2} armL={-2.2} />{[[3.2, -16], [2.4, -17.5], [4.0, -18.5]].map(([x, z], i) => <C key={i} look={[IG1, IG2, IG3][i]} pos={[x, 0, z]} rotY={PI / 2} expr="happy" idle={t + i} armR={-2.5 + Math.sin(t * 9 + i) * 0.3} />)}</> }));
  // ---------- 6: os dois lados fizeram uma promessa (close Téo olhando os dois palanques)
  add(L[6], (lt) => ({ sky, fog: F, cam: cu(lt, 1.6, TP, PI / 2 - 0.5, 1.15, 3.3, 34), node: <>{ext(TP, 15)}<C look={TEO_R6} pos={TP} rotY={PI / 2 + Math.sin(lt * 2.4) * 0.6} expr="determined" idle={t} /></> }));
  // ---------- 7: o nosso: quem trabalha, sobe (outdoor com escada dourada)
  add(L[7], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-3, 2.0, -9], [-4, 3.2, -10], [OUT[0], 5.8, OUT[2]], [OUT[0], 7.4, OUT[2]], 50), node: <>{ext([-8, 0, -14], 20)}<C look={VIZ1} pos={[-6, 0, -13]} rotY={-PI / 2 - 0.4} expr="happy" idle={t} /></> }));
  // ---------- 8: o dela: ninguém nunca mais vai passar necessidade (faixa enorme) + povo aplaudindo
  add(L[8], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [3, 2.0, 2], [3.6, 2.6, 0], [13.9, 6.0, -6], [13.9, 7.4, -6], 52), node: <>{ext([12, 0, -6], 20)}</> }));
  add(W(8, 6), (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [4.0, 3.4, 4.0], [4.6, 3.3, 3.0], [10, 2.6, -4], [10, 2.6, -4], 48), node: <>{ext([10, 0, -4], 20)}{[[9, -2], [10.5, -4.5], [8.5, -6.5], [11, -1]].map(([x, z], i) => <C key={i} look={[IG1, IG2, IG3, IG1][i]} pos={[x, 0, z]} rotY={-PI / 2 - 0.5} expr="happy" idle={t + i} armR={-1.6 + Math.abs(Math.sin(t * 12 + i)) * 0.5} armL={-1.6 + Math.abs(Math.sin(t * 12 + i + 1)) * 0.5} />)}</> }));
  // ---------- 9: ano um — meu pai abriu uma banca de pastel
  const PP = V3(BX - 1.3, 0, BANCAS[0]);
  add(L[9], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [-1, 3.4, 8.5], [-2, 3.2, 6.5], [BX, 1.8, 2], [BX, 1.8, 2], 46), node: <>{ext([BX, 0, 2], 15)}<C look={PAI} pos={PP} rotY={PI / 2} expr="happy" idle={t} armR={-1.3} /><C look={TEO_R6} pos={[-5.2, 0, 6.6]} rotY={-PI / 2 - 0.6} expr="happy" idle={t + 1} /></> }));
  add(W(9, 6), (lt) => ({ sky, fog: F, cam: cu(lt, 1.2, PP, PI / 2 + 0.25, 1.2, 3.1, 36), node: <>{ext(PP, 12)}<C look={PAI} pos={PP} rotY={PI / 2} expr="happy" idle={t} armR={-1.4 + Math.sin(t * 6) * 0.2} /><Glow p={[BX - 0.2, 1.8, BANCAS[0] - 0.9]} s={1.2} c="#ffd08a" o={0.5} /></> }));
  // ---------- 10: na mesma rua abriram mais três
  add(L[10], (lt) => ({ sky, fog: F, cam: glide(lt, 1.5, [-2.5, 4.0, -2], [-2.0, 4.2, 4], [BX, 1.5, 6], [BX, 1.5, 16], 50), node: <>{ext([BX, 0, 11], 20)}<C look={PAI} pos={PP} rotY={PI / 2} expr="shocked" idle={t} />{[1, 2, 3].map((k) => <C key={k} look={[VIZ1, VIZ3, VIZ4][k - 1]} pos={[BX - 1.3, 0, BANCAS[k]]} rotY={PI / 2} expr="smug" idle={t + k} armR={-1.2} />)}</> }));
  // ---------- 11: baixou o preço (R$5 → R$4) / pastel de brigadeiro
  add(L[11], (lt) => ({ sky, fog: F, flash: Math.abs(t - W(11, 3)) < 0.06 ? 0.25 : 0, cam: { ...glide(lt, 1.0, [BX + 3.4, 2.2, BANCAS[0] - 1.0], [BX + 2.8, 2.1, BANCAS[0] - 1.1], [BX + 0.95, 2.05, BANCAS[0] - 1.2], [BX + 0.95, 2.05, BANCAS[0] - 1.2], 40), roll: shake(t, W(11, 3), 0.03) }, node: <>{ext(PP, 12)}</> }));
  add(W(11, 5), (lt) => ({ sky, fog: F, glow: "rgba(255,200,120,0.12)", cam: glide(lt, 1.2, [BX + 1.8, 2.6, BANCAS[0] + 1.6], [BX + 1.4, 2.3, BANCAS[0] + 1.2], [BX + 0.2, 1.45, BANCAS[0] + 0.6], [BX + 0.2, 1.45, BANCAS[0] + 0.6], 38), node: <>{ext(PP, 10)}<Glow p={[BX + 0.2, 1.6, BANCAS[0] + 0.56]} s={0.9} c="#ffe0a0" o={0.6} /><Label p={[BX + 0.9, 2.3, BANCAS[0] + 0.4]} rotY={PI / 2} txt="BRIGADEIRO!" bg="#5a3018" fg="#ffd400" s={[1.6, 0.4]} size={100} glow /></> }));
  // ---------- 12: fila na porta
  add(L[12], (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [1.5, 3.8, 9], [0.8, 3.6, 7.5], [-6, 1.8, 2], [-6, 1.8, 2], 50), node: <>{ext([-5, 0, 2], 15)}<C look={PAI} pos={PP} rotY={PI / 2} expr="happy" idle={t} armR={-2.4} />{[-6.3, -4.9, -3.5, -2.1].map((x, i) => <C key={i} look={[VIZ1, VIZ2, VIZ3, VIZ4][i]} pos={[x, 0, BANCAS[0] + Math.sin(i * 2) * 0.3]} rotY={-PI / 2} expr="happy" idle={t + i} bob={Math.abs(Math.sin(t * 6 + i)) * 0.05} />)}</> }));
  // ---------- 13: ninguém ficou sem casa / nem sem escola
  add(L[13], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [2.5, 5.5, -14], [3.5, 5.0, -2], [14, 4, -8], [14, 4, 6], 52), node: <>{ext([13, 0, -2], 25)}{[-11, -4, 3, 10].map((z, i) => <C key={i} look={[IG2, IG1, IG3, IG2][i]} pos={[12.6, 0, z + 0.5]} rotY={-PI / 2} expr="happy" idle={t + i} armR={-2.6 + Math.sin(t * 7 + i) * 0.4} />)}{[-11, -4, 3, 10].map((z, i) => <C key={"k" + i} look={[IG3, IG1, IG3, IG1][i]} pos={[11.6, 0, z - 0.6]} rotY={-PI / 2} expr="happy" scale={0.6} idle={t + i} armR={-2.4} />)}</> }));
  add(W(13, 8), (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [4.5, 3.2, 8], [5.5, 3.0, 9], [13.9, 2.8, 13], [13.9, 3.2, 13], 46), node: <>{ext([12, 0, 13], 15)}{[0, 1, 2, 3].map((k) => <C key={k} look={[IG1, IG2, IG3, IG1][k]} pos={[9.5 + k * 0.9 + (lt * 1.4), 0, 12 + (k % 2) * 1.4]} rotY={PI / 2} expr="happy" scale={0.62} walk={t * 6 + k} />)}</> }));
  // ---------- 14: a mãe dela, médica, atende de graça
  const RP = V3(12.4, 0, IG_SPOTS.clinica);
  add(L[14], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [6.0, 3.6, -0.5], [6.8, 3.4, 0.2], [11.6, 2.4, 4.3], [11.6, 2.4, 4.3], 44), node: <>{ext(RP, 15)}<C look={ROSA} pos={RP} rotY={-PI / 2 - 0.3} expr="smile" idle={t} armR={-1.5} /><C look={IG1} pos={[10.4, 0, 4.7]} rotY={PI / 2 - 0.2} expr="happy" idle={t + 1} /></> }));
  add(W(14, 4), (lt) => ({ sky, fog: F, cam: cu(lt, 1.0, RP, -PI / 2 - 0.4, 1.2, 3.2, 36), node: <>{ext(RP, 12)}<C look={ROSA} pos={RP} rotY={-PI / 2 - 0.4} expr="happy" idle={t} armR={-1.6} /></> }));
  // ---------- 15: Bia na linha: "Aqui, ninguém paga médico!"
  add(L[15], (lt) => ({ sky, fog: F, cam: cu(lt, 1.2, BP, -PI / 2 + 0.25, 1.25, 3.2, 36), node: <>{ext(BP, 12)}<C look={BIA} pos={BP} rotY={-PI / 2 + 0.2} expr="happy" mouth={say(15)} idle={t} armR={-2.2} armL={-2.2} /></> }));
  // ---------- 16: E ela tinha razão (close do Téo, sem graça)
  add(L[16], (lt) => ({ sky, fog: F, cam: cu(lt, 1.1, TP, PI / 2 - 0.2, 1.15, 3.3, 34), node: <>{ext(TP, 12)}<C look={TEO_R6} pos={TP} rotY={PI / 2 - 0.15} expr="worried" idle={t} bob={Math.sin(lt * 10) * 0.03} /></> }));
  // ---------- 17: Seu Jorge perdeu a oficina
  const JP = V3(-12.2, 0, -46);
  add(L[17], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [-3.5, 3.4, -40], [-4.5, 3.2, -42], [-13, 2.2, -46], [-13, 2.2, -46], 46), node: <>{ext(JP, 15, { mega: 0 })}<C look={JORGE} pos={JP} rotY={PI / 2 - 0.4} expr={t >= W(17, 6) ? "worried" : "smile"} idle={t} /></> }));
  add(W(17, 6), (lt) => ({ sky, fog: F, cam: { ...glide(lt, 0.8, [-10.4, 2.0, -44.3], [-10.8, 1.9, -44.8], [-13.9, 1.6, -46], [-13.9, 1.6, -46], 40), roll: shake(t, W(17, 6), 0.03) }, node: <>{ext(JP, 12, { mega: 0 })}</> }));
  // ---------- 18: abriram uma maior do lado (mega oficina)
  add(L[18], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [-4, 1.6, -44], [-4.5, 2.4, -46], [-14, 4, -54], [-14, 8, -56], 48), node: <>{ext([-14, 0, -52], 20)}<C look={JORGE} pos={JP} rotY={-0.9} expr="shocked" idle={t} /></> }));
  // ---------- 19: Jorge: "E agora? Quem vai me ajudar?"
  add(L[19], (lt) => ({ sky, fog: F, cam: cu(lt, 1.4, JP, PI / 2 + 0.2, 1.2, 3.1, 36), node: <>{ext(JP, 12)}<C look={JORGE} pos={JP} rotY={PI / 2 + 0.2} expr="cry" mouth={say(19)} idle={t} armR={-0.5} /><B s={[0.9, 0.4, 0.45]} p={[-11.2, 0.2, -45.4]} c="#c8282a" metal={0.3} /></> }));
  // ---------- 20: ninguém ajudou / quem cai, cai sozinho
  add(L[20], (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [-8.6, 3.4, -36], [-9.0, 3.5, -37], [-12.2, 1.8, -46], [-12.2, 1.8, -46], 50), node: <>{ext(JP, 15)}<C look={JORGE} pos={JP} rotY={PI / 2} expr="cry" idle={t} />{[0, 1, 2].map((k) => <C key={k} look={[VIZ1, VIZ3, VIZ2][k]} pos={[-13.0 - k * 0.3, 0, -52 + ((lt * 4 + k * 3) % 12)]} rotY={0} expr="neutral" walk={t * 7 + k} />)}</> }));
  add(W(20, 2), (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [-6, 14, -36], [-7, 18, -38], [-12, 0, -46], [-12, 0, -46], 46), node: <>{ext(JP, 20)}<C look={JORGE} pos={JP} rotY={PI / 2} expr="cry" idle={t} />{[0, 1, 2, 3, 4].map((k) => <C key={k} look={[VIZ1, VIZ3, VIZ2, VIZ4, VIZ1][k]} pos={[-13.0 - (k % 2) * 0.4, 0, -56 + ((lt * 5 + k * 2.6) % 16)]} rotY={0} expr="neutral" walk={t * 8 + k} />)}</> }));
  // ---------- 21: ano três — a Bia queria abrir uma banca (caderno)
  const BB = V3(4.6, 0, 22);
  add(L[21], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [0.5, 3.6, 28], [1.2, 3.4, 27], [4.6, 2.0, 22], [4.6, 2.0, 22], 44), node: <>{ext(BB, 15)}<C look={BIA} pos={BB} rotY={-0.4} expr="determined" idle={t} armR={-1.1} /><Paper p={[4.0, 1.95, 23.2]} r={[-0.4, -0.4, 0]} tex={caderTex(false)} /></> }));
  add(W(21, 8), (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [4.1, 2.9, 24.4], [4.1, 2.7, 24.0], [4.0, 1.95, 23.2], [4.0, 1.95, 23.2], 40), node: <>{ext(BB, 10)}<Paper p={[4.0, 1.95, 23.2]} r={[-0.4, -0.4, 0]} tex={caderTex(false)} /></> }));
  // ---------- 22: só o Conselho decide o que abre (guichê; carimbo NEGADO)
  const GZ = IG_SPOTS.guiche;
  const guiche = <><B s={[0.8, 1.3, 3]} p={[12.6, 0.65, GZ]} c="#5a6a8a" /><B s={[0.9, 0.08, 3.1]} p={[12.6, 1.34, GZ]} c="#2a3448" /><C look={FUNC} pos={[13.4, 0, GZ]} rotY={-PI / 2} expr="smug" idle={t} armR={t >= W(22, 7) && t < W(22, 7) + 0.4 ? -1.9 + smooth(t, W(22, 7), W(22, 7) + 0.15) * 0.6 : -1.9} /></>;
  add(L[22], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [6.5, 3.4, GZ + 5], [7.3, 3.2, GZ + 3.8], [12.8, 2.4, GZ], [12.8, 2.4, GZ], 46), node: <>{ext([12, 0, GZ], 15)}{guiche}<C look={BIA} pos={[10.9, 0, GZ]} rotY={PI / 2} expr="smile" idle={t} armR={-1.2} /></> }));
  add(W(22, 7), (lt) => ({ sky, fog: F, flash: lt < 0.08 ? 0.3 : 0, cam: { ...glide(lt, 0.8, [11.4, 2.6, GZ + 0.6], [11.6, 2.4, GZ + 0.5], [12.4, 1.38, GZ], [12.4, 1.38, GZ], 38), roll: shake(t, W(22, 7) + 0.12, 0.05) }, node: <>{ext([12, 0, GZ], 10)}{guiche}<Paper p={[12.4, 1.39, GZ]} r={[-PI / 2, 0, -PI / 2]} tex={caderTex(lt > 0.12)} /><B s={[0.35, 0.5, 0.35]} p={[12.4, 1.4 + 0.5 * (1 - smooth(lt, 0, 0.12)) + 0.5 * smooth(lt, 0.3, 0.6), GZ]} c="#7a1a1a" /></> }));
  // ---------- 23: Bia: "Negado. Porque já existe a Padaria Número Três." / a padaria nº 3
  add(L[23], (lt) => ({ sky, fog: F, cam: cu(lt, 1.2, [10.6, 0, GZ], -PI / 2 + 0.35, 1.25, 3.1, 36), node: <>{ext([10.6, 0, GZ], 12)}<C look={BIA} pos={[10.6, 0, GZ]} rotY={-PI / 2 + 0.3} expr="angry" mouth={say(23)} idle={t} armR={-1.3} /><Paper p={[10.6 - 1.2, 1.95, GZ + 0.95]} r={[-0.25, -PI / 2 + 0.3, 0]} tex={caderTex(true)} /></> }));
  add(W(23, 4), (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [7, 2.4, IG_SPOTS.padaria + 5], [8, 2.8, IG_SPOTS.padaria + 4], [13.6, 2.4, IG_SPOTS.padaria + 0.8], [13.6, 2.6, IG_SPOTS.padaria + 0.8], 46), node: <>{ext([13, 0, IG_SPOTS.padaria], 12)}<C look={IG2} pos={[12.6, 0, IG_SPOTS.padaria + 1.6]} rotY={-PI / 2 - 0.2} expr="neutral" idle={t} /><Label p={[13.0, 2.1, IG_SPOTS.padaria + 3]} rotY={-PI / 2} txt="1 TIPO DE PÃO" bg="#f4f0e6" fg="#d8201a" s={[2.2, 0.45]} size={90} /></> }));
  // ---------- 24: ano cinco — o Conselho fez uma regra nova (luz fria)
  add(L[24], (lt) => ({ sky, fog: [40, 200], cam: glide(lt, 1.2, [-1, 2.0, -6], [0, 2.4, -8], [6.6, 3.6, -12], [6.6, 3.9, -12], 46), node: <>{ext(PAL, 15)}<C look={CHEFE} pos={[6.6, 1.3, -12]} rotY={-PI / 2} expr="smug" idle={t} armR={-1.6} /><pointLight position={[3, 6, -12]} intensity={30} distance={14} color="#9ab8ff" /></> }));
  add(W(24, 5), (lt) => ({ sky, fog: [40, 200], cam: cu(lt, 1.2, [6.6, 1.3, -12], -PI / 2, 1.15, 3.3, 34), node: <>{ext(PAL, 10)}<C look={CHEFE} pos={[6.6, 1.3, -12]} rotY={-PI / 2} expr="smile" idle={t} /><pointLight position={[4, 5.5, -11]} intensity={25} distance={10} color="#b8c8ff" /></> }));
  // ---------- 25: pra atravessar a linha, agora precisa de permissão (placa; guarda de costas)
  add(L[25], (lt) => ({ sky, fog: [40, 200], cam: glide(lt, 1.2, [-5, 2.6, 9.5], [-4.2, 3.0, 8.5], [0, 3.0, PERM[2]], [0, 3.3, PERM[2]], 44), node: <>{ext(PERM, 15)}<pointLight position={[-2, 5, 7]} intensity={25} distance={12} color="#ffd8a8" /></> }));
  add(W(25, 4), (lt) => ({ sky, fog: [40, 200], cam: glide(lt, 1.4, [7.0, 4.4, 3.8], [6.4, 4.2, 3.4], [-1.3, 2.4, 3.0], [-1.3, 2.4, 3.0], 44), node: <>{ext(PERM, 15)}<C look={GUARDA} pos={[1.3, 0, 6.4]} rotY={-PI / 2} expr="neutral" walk={lt < 0.6 ? t * 5 : null} idle={t} /><C look={TEO_R6} pos={[-1.6, 0, 3.2]} rotY={PI / 2} expr="worried" idle={t} /><pointLight position={[0, 5, 6]} intensity={25} distance={12} color="#ffd8a8" /></> }));
  // ---------- 26: a Bia ficou do lado de lá (por cima do ombro do Téo)
  add(L[26], (lt) => ({ sky, fog: [40, 200], cam: glide(lt, 1.3, [-6.8, 4.9, 2.0], [-6.3, 4.7, 1.7], [1.6, 2.7, 0.3], [1.6, 2.7, 0.2], 40), node: <>{ext([0, 0, 0], 15)}<C look={TEO_R6} pos={[-2.4, 0, 2.0]} rotY={PI / 2 - 0.3} expr="worried" idle={t} /><C look={BIA} pos={[2.2, 0, 0.2]} rotY={-PI / 2} expr="cry" idle={t + 1} /><C look={GUARDA} pos={[1.4, 0, 6.2]} rotY={-PI / 2} expr="neutral" idle={t} /><pointLight position={[2, 5, 2]} intensity={60} distance={14} color="#ffd8a8" /><pointLight position={[-3, 5, 3]} intensity={45} distance={12} color="#ffe0c0" /></> }));
  // ---------- 27: e foi aí que tudo começou a mudar (flash; câmera sobe)
  add(L[27], (lt) => ({ sky, fog: [60, 320], flash: Math.max(0, 0.9 - lt * 7), cam: glide(lt, 1.8, [-3, 3.5, 6], [-14, 34, 34], [0, 2, 0], [0, 0, -2], 50), node: <>{ext([0, 0, 0], 50)}<C look={TEO_R6} pos={TP} rotY={PI / 2} expr="worried" idle={t} /><C look={BIA} pos={BP} rotY={-PI / 2} expr="cry" idle={t} /><C look={GUARDA} pos={[1.4, 0, 6.2]} rotY={-PI / 2} expr="neutral" idle={t} /></> }));
  // ---------- 28: segue pra ver a parte 2 (close do Téo olhando a linha)
  add(L[28], (lt) => ({ sky, fog: [40, 200], cam: cu(lt, 1.6, TP, PI / 2 - 0.6, 1.2, 3.3, 34), node: <>{ext(TP, 12)}<C look={TEO_R6} pos={TP} rotY={0.4} expr="determined" mouth={say(28)} idle={t} /><pointLight position={[0, 5, 2]} intensity={20} distance={10} color="#ffd8a8" /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  if ((r as SM).kind === "map") return r as SM;
  return { ...(r as R), kind: "3d" } as S3;
}

// ================= mapa: a cidade cortada ao meio (D2) =================
const MapShot: React.FC<{ t: number }> = ({ t }) => {
  const k = smooth(t, 0, 0.6);
  return (
    <AbsoluteFill style={{ background: "#0b0d14", transform: `scale(${1.05 - 0.05 * smooth(t, 0, 1.3)})` }}>
      <svg width={1080} height={1920}>
        <text x={540} y={250} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={66} fill="#fff">A CIDADE DIVIDIDA</text>
        <rect x={90} y={340} width={450} height={1240} fill="#3a8a4a" stroke="#000" strokeWidth={6} opacity={smooth(t, 0.15, 0.4)} />
        <rect x={540} y={340} width={450} height={1240} fill="#8a8678" stroke="#000" strokeWidth={6} opacity={smooth(t, 0.25, 0.5)} />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={130 + (i % 3) * 130} y={400 + Math.floor(i / 3) * 280} width={90 + (i % 2) * 20} height={120 + (i % 3) * 30} fill={["#e8603a", "#2f8ad8", "#f2c230", "#d84a8a"][i % 4]} stroke="#000" strokeWidth={4} opacity={smooth(t, 0.3 + i * 0.03, 0.5 + i * 0.03)} />)}
        {Array.from({ length: 12 }, (_, i) => <rect key={"g" + i} x={580 + (i % 3) * 130} y={400 + Math.floor(i / 3) * 280} width={100} height={140} fill="#bfb49c" stroke="#000" strokeWidth={4} opacity={smooth(t, 0.3 + i * 0.03, 0.5 + i * 0.03)} />)}
        <rect x={528} y={340} width={24} height={1240 * k} fill="#ffd21f" stroke="#000" strokeWidth={4} />
        <text x={315} y={1660} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={58} fill="#3fd16b" stroke="#000" strokeWidth={8} paintOrder="stroke" opacity={smooth(t, 0.5, 0.7)}>LADO LIVRE</text>
        <text x={765} y={1660} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={58} fill="#c8c8d4" stroke="#000" strokeWidth={8} paintOrder="stroke" opacity={smooth(t, 0.55, 0.75)}>LADO IGUAL</text>
        <g opacity={smooth(t, 0.7, 0.9)}>
          <circle cx={480} cy={980} r={26} fill="#f2b632" stroke="#000" strokeWidth={5} />
          <text x={450} y={990} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#ffd400" stroke="#000" strokeWidth={7} paintOrder="stroke">TÉO</text>
          <circle cx={600} cy={980} r={26} fill="#3fa34d" stroke="#000" strokeWidth={5} />
          <text x={632} y={990} fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#3fd16b" stroke="#000" strokeWidth={7} paintOrder="stroke">BIA</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 60, background: "#1f2f6b", color: "#ffd21f", padding: "10px 34px", borderRadius: 18, display: "inline-block" }}>PARTE 1/3</div>
      <div style={{ fontSize: 92, marginTop: 40, lineHeight: 1.05 }}>PARTE 2<br />AMANHÃ 21:52</div>
      <div style={{ fontSize: 70, marginTop: 50 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
// "PARTE 2 — AMANHÃ 21:52" durante a última fala
const NextCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[28] || t >= TOTAL - 0.2) return null;
  const k = smooth(t, L[28], L[28] + 0.25);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 330 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#111", background: "#ffd21f", border: "8px solid #111", borderRadius: 22, padding: "14px 36px", transform: `scale(${0.6 + 0.4 * k}) rotate(-3deg)`, opacity: k }}>PARTE 2 · AMANHÃ 21:52</div>
    </AbsoluteFill>
  );
};
const PartTag: React.FC = () => (
  <div style={{ position: "absolute", top: 54, right: 44, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffd21f", background: "rgba(10,10,20,0.78)", border: "4px solid #ffd21f", borderRadius: 14, padding: "6px 18px" }}>PARTE 1/3</div>
);

// ================= HUD (D3) =================
type HK = { t: number; a?: string; av?: string; b?: string; bv?: string; dir: 1 | -1 | 0; db?: 1 | -1 };
const HUDK: HK[] = [
  { t: 0.05, a: "ANO", av: "0", dir: 1 },
  { t: W(3, 3), a: "ANO", av: "0", b: "LOJAS", bv: "42", dir: 1 },
  { t: L[5], a: "ANO", av: "0", b: "CAIXA POR CASA", bv: "1", dir: 1 },
  { t: L[6], a: "ANO", av: "0", dir: 1 },
  { t: L[9], a: "ANO", av: "1", dir: 1 },
  { t: W(10, 2), a: "ANO", av: "1", b: "BANCAS", bv: "4", dir: 1 },
  { t: W(11, 3), a: "ANO", av: "1", b: "PREÇO", bv: "R$4", dir: 1, db: -1 },
  { t: L[12], a: "ANO", av: "1", b: "VENDAS", bv: "300", dir: 1 },
  { t: L[13], a: "ANO", av: "1", b: "SEM CASA", bv: "0", dir: 1, db: -1 },
  { t: L[14], a: "ANO", av: "1", b: "CONSULTA", bv: "R$0", dir: 1, db: -1 },
  { t: W(17, 6), a: "ANO", av: "2", b: "OFICINA", bv: "FECHOU", dir: 1, db: -1 },
  { t: L[20], a: "ANO", av: "2", b: "AJUDA", bv: "0", dir: 1, db: -1 },
  { t: L[21], a: "ANO", av: "3", dir: 1 },
  { t: W(22, 7), a: "ANO", av: "3", b: "PEDIDO", bv: "NEGADO", dir: 1, db: -1 },
  { t: L[24], a: "ANO", av: "5", dir: 1 },
  { t: W(25, 1), a: "ANO", av: "5", b: "TRAVESSIA", bv: "FECHADA", dir: 1, db: -1 },
  { t: L[27], dir: 0 },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  let k: HK | null = null;
  for (const h of HUDK) if (t >= h.t) k = h;
  if (!k || !k.a) return null;
  const since = t - k.t;
  const pop = 1 + 0.25 * (1 - smooth(since, 0, 0.2));
  const box = (lab: string, val: string, x: number, dir: number, w: number) => {
    const col = dir > 0 ? "#3fd16b" : "#ff4a3a";
    return (
      <div style={{ position: "absolute", top: 150, left: x, width: w, padding: "14px 18px", background: "rgba(10,10,16,0.78)", border: `5px solid ${col}`, borderRadius: 18, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", transform: `scale(${pop})`, transformOrigin: "center" }}>
        <div style={{ fontSize: 32, color: "#c8c8d4" }}>{lab}</div>
        <div style={{ fontSize: val.length > 4 ? 60 : 74, lineHeight: 1 }}>{val} <span style={{ color: col }}>{dir > 0 ? "▲" : "▼"}</span></div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      {box(k.a, k.av!, k.b ? 60 : 390, k.dir, k.b ? 260 : 300)}
      {k.b && box(k.b, k.bv!, 360, k.db ?? 1, 460)}
      {since < 0.5 && <div style={{ position: "absolute", top: 100, left: 420, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color: "#ffd400", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", transform: `rotate(-8deg) scale(${0.8 + since})`, opacity: 1 - since * 2 }}>POF!</div>}
    </AbsoluteFill>
  );
};

// ================= legenda: UMA palavra por vez (D9) =================
const HOT = /linha|amarela|amiga|livre|igual|conselho|promessa|trabalha|sobe|pastel|brigadeiro|fila|casa|escola|médica|graça|médico|razão|jorge|oficina|maior|ano|banca|negado|padaria|três|cinco|regra|permissão|bia|pai|mudar|parte|todos|divide|lado|lados|preço/i;
const DANGER = /ninguém|nunca|necessidade|perdeu|sozinho|cai|negado|permissão/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1;
  for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx];
  const lineEnd = (L[w.line + 1] ?? TOTAL) - 0.05;
  const nx = WORDS[idx + 1];
  const end = nx && nx.line === w.line ? nx.s : lineEnd;
  if (t >= end) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, "");
  const pop = 1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1));
  const col = DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600, padding: "0 40px" }}>
      <div style={{ textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 9 ? 112 : 136, lineHeight: 1.05, textTransform: "uppercase", WebkitTextStroke: "18px #000", paintOrder: "stroke fill", transform: `scale(${pop})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)", color: col }}>{txt}</div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const Divida: React.FC = () => {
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
      ) : shot.kind === "map" ? (
        <MapShot t={(shot as SM).t} />
      ) : (
        <EndCard t={(shot as S2).t} />
      )}
      {s3?.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 35%, ${s3.glow} 100%)` }} />}
      {s3 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%)" }} />}
      {shot.kind === "3d" && <Hud t={t} />}
      {shot.kind !== "end" && <PartTag />}
      <NextCard t={t} />
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};

// capa (sem legenda/HUD): Téo de um lado da linha, Bia do outro
export const DividaCapa: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c={AFT} fog={[60, 260]} />
      <CamRig cam={{ pos: [0, 4.4, 11.5], look: [0, 4.3, 0], fov: 44 }} />
      <City t={0} night={0.15} cold={0.4} perm={0} />
      <Sun at={[0, 0, 0]} c="#ffc890" i={2.4} hemi={["#ffd8b0", "#4a3a2a", 1.0]} span={15} />
      <C look={TEO_R6} pos={[-1.2, 0, 0.6]} rotY={0.5} expr="worried" />
      <C look={BIA} pos={[1.2, 0, 0.6]} rotY={-0.5} expr="cry" />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);
