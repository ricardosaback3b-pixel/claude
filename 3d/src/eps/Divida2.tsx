// SÉRIE ESPECIAL "Cidade dividida" — PARTE 2/3: "Nessa cidade, a promessa virou outra coisa" (dono, 15/12/2026). MODELO 2.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./divida2_timing.json";
import amp from "./divida2_amp.json";
import { Cam, smooth, glide, cu, shake, B, Label, Glow, C, BIA, VIZ1, VIZ2, VIZ3, VIZ4, Sky, CamRig } from "./trem_parts";
import { City, CityP, Sun, CHEFE, GUARDA, IG1, IG2, IG3, FUNC, BX, BANCAS, PAL, OUT, PERM, IG_SPOTS, V3, multiTex, Paper, caderTex } from "./divida_parts";
import { PAI20, JORGE20, FILHO, MOCA, RICO, PREF, CHEFE_SEM, VIZIG, Robo, Carro, ESC, Escadas, escY, Banco, BANCO_Z, Caixote, Maleta, Cartola, Jornal, jornalTex, Urna, LojaConselho, LOJA_Z, Sacola, Sapato, FAB, Fabrica, Palco, SetaLivre, Betoneira, Muro, BlocoDescendo, ESTUDO, Estudo } from "./divida2_parts";
import { hand } from "./trem_parts";

const L = timing.starts as number[];
const TOTAL = timing.total as number;
export const DIVIDA2_FRAMES = Math.ceil((TOTAL + 2.8) * 30);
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
  // estado da cidade: ANO 20 (a P1 terminou no ANO 5). No fim (resposta do Conselho) a luz esfria como na P1.
  const fim = t >= L[25];
  const ant = t >= L[1] && t < L[2]; // ANTERIORMENTE: a cidade como estava no fim da P1
  const wallH = smooth(t, W(26, 1), L[27] + 0.2) * 2.8;
  const cp: CityP = { t, paint: 1, perm: 1, night: fim || ant ? 0.35 : 0, cold: fim || ant ? 1 : 0.35 };
  const city = (o: Partial<CityP> = {}) => <City {...cp} {...o} />;
  const sky = fim || ant ? DUSK : DAY;
  const sun = (at: [number, number, number], span = 30) =>
    fim || ant ? <Sun at={at} c="#b8c4ff" i={1.8} hemi={["#8a9ad0", "#3a3440", 1.25]} span={span} /> : <Sun at={at} span={span} />;
  const extras = <><Banco /><LojaConselho /><Muro h={wallH} /></>;
  const ext = (at: [number, number, number], span = 30, o: Partial<CityP> = {}) => <>{city(o)}{extras}{sun(at, span)}</>;
  const TP = V3(-1.3, 0, 0), BP = V3(1.3, 0, 0);
  const F: [number, number] = [60, 260];
  const studio = (at: [number, number, number], c = "#ffe0b0", i = 2.2) => <><Sun at={at} c={c} i={i} span={14} /></>;

  // ---------- 0: gancho — as duas promessas carimbadas em close (a regra visível em 0,0 s), depois a cidade inteira (escala de mundo)
  const stamp = (lt: number, at: number) => (lt < at ? 0 : 1 + 1.6 * (1 - smooth(lt, at, at + 0.14)));
  const OUTN = [Math.sin(PI / 2 - 0.35), 0, Math.cos(PI / 2 - 0.35)];
  add(0, (lt) => ({ sky, fog: F, flash: Math.abs(lt - 0.36) < 0.05 ? 0.35 : 0, cam: { ...glide(lt, 1.2, [OUT[0] + OUTN[0] * 16, 6.6, OUT[2] + OUTN[2] * 16], [OUT[0] + OUTN[0] * 14.5, 6.9, OUT[2] + OUTN[2] * 14.5], [OUT[0], 6.9, OUT[2]], [OUT[0], 7.0, OUT[2]], 50), roll: shake(t, 0.36, 0.05) }, node: <>{ext([-10, 0, -15], 20)}{stamp(lt, 0.22) > 0 && <group position={[OUT[0] + OUTN[0] * 0.35, 6.6, OUT[2] + OUTN[2] * 0.35]} rotation={[0, PI / 2 - 0.35, -0.16]} scale={stamp(lt, 0.22)}><Label p={[0, 0, 0]} txt="NÃO PRA TODOS" bg="#d8201a" fg="#fff" s={[6.2, 1.3]} size={140} /></group>}<C look={VIZ1} pos={[-6, 0, -13]} rotY={-PI / 2 - 0.4} expr="worried" idle={t} /></> }));
  add(W(0, 4), (lt) => ({ sky, fog: F, flash: Math.abs(lt - 0.36) < 0.05 ? 0.35 : 0, cam: { ...glide(lt, 1.0, [3.4, 3.6, 1.5], [4.0, 3.9, 0.5], [13.9, 6.8, -6], [13.9, 7.2, -6], 46), roll: shake(t, W(0, 4) + 0.36, 0.05) }, node: <>{ext([12, 0, -6], 20)}{[0, 1, 2, 3, 4].map((k) => <C key={k} look={[IG1, IG2, IG3, IG1, IG2][k]} pos={[12.6, 0, -4.2 + k * 1.1]} rotY={-PI} expr="worried" idle={t + k} />)}{stamp(lt, 0.22) > 0 && <group position={[13.7, 6.2, -6]} rotation={[0, -PI / 2, -0.18]} scale={stamp(lt, 0.22)}><Label p={[0, 0, 0]} txt="NÃO VIROU" bg="#d8201a" fg="#fff" s={[6.5, 1.4]} size={150} /></group>}</> }));
  add(W(0, 7), (lt) => ({ sky, fog: [90, 380], cam: glide(lt, 1.6, [-2, 20, 18], [0, 14, 10], [0, 0, -14], [0, 1, -8], 52), node: <>{ext([0, 0, -10], 60)}{[-26, -12, 2, 30].map((z, i) => <Robo key={i} p={[-5 - (i % 2) * 2, 0, z + ((t * 3) % 6)]} t={t} />)}{[-40, -33, -26].map((z, i) => <Carro key={i} p={[6, 0, z]} c="#8a8270" old />)}<Carro p={[-10.5, 0, 30]} c="#e8603a" /><Carro p={[-10.5, 0, -6]} c="#2f8ad8" /></> }));
  // ---------- 1: ANTERIORMENTE (máx. 4 s): a linha, a placa SÓ COM PERMISSÃO, a Bia olhando
  add(L[1], (lt) => ({ sky, fog: F, cam: glide(lt, 1.3, [0.6, 0.6, 16], [0.4, 0.8, 9], [0, 0.0, -10], [0, 0.4, -10], 50), node: <>{ext([0, 0, 0], 20)}<C look={GUARDA} pos={[1.4, 0, 6.2]} rotY={-PI / 2} expr="neutral" idle={t} /></> }));
  add(W(1, 5), (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [-3.6, 2.8, 10.5], [-3.0, 3.1, 9.6], [0, 3.1, PERM[2]], [0, 3.3, PERM[2]], 40), node: <>{ext(PERM, 15)}</> }));
  add(W(1, 12), (lt) => ({ sky, fog: F, cam: cu(lt, 1.4, BP, -PI / 2 + 0.25, 1.25, 3.2, 36), node: <>{ext(BP, 12)}<C look={BIA} pos={BP} rotY={-PI / 2 + 0.2} expr="cry" idle={t} /></> }));
  // ---------- 2: no Lado Livre, todo mundo inventava (robôs, carros, vitrines)
  add(L[2], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-2, 2.6, 40], [-3, 2.4, 34], [-8, 1.6, 26], [-8, 1.6, 22], 48), node: <>{ext([-8, 0, 30], 20)}<Robo p={[-6, 0, 32 - lt * 2.2]} t={t} /><Robo p={[-9.5, 0, 26 + lt * 1.6]} rotY={PI} t={t + 1} /><Carro p={[-11.2, 0, 30]} c="#e8603a" /><C look={VIZ2} pos={[-4.0, 0, 28]} rotY={-PI / 2 - 0.4} expr="happy" idle={t} armR={-1.2} /><Glow p={[-3.4, 2.0, 27.6]} s={0.6} c="#3af0ff" o={0.8} /></> }));
  // ---------- 3: o pastel do meu pai virou trinta lojas
  const PZ = -33;
  const pastelSign = <><Label p={[-13.8, 8.2, PZ]} rotY={PI / 2} txt="PASTEL DO PAI" bg="#e85d3a" fg="#fff" s={[6.4, 1.3]} size={130} glow /><Label p={[-13.8, 6.9, PZ]} rotY={PI / 2} txt="30 LOJAS" bg="#ffd400" fg="#111" s={[4, 1.0]} size={130} glow /></>;
  add(L[3], (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [-3, 2.0, PZ + 8], [-4, 2.8, PZ + 6], [-13.8, 7.2, PZ], [-13.8, 7.6, PZ], 50), node: <>{ext([-12, 0, PZ], 20)}{pastelSign}</> }));
  const PP = V3(-11.2, 0, PZ + 1.5);
  add(W(3, 5), (lt) => ({ sky, fog: F, cam: cu(lt, 1.1, PP, PI / 2 + 0.35, 1.7, 3.0, 40), node: <>{ext(PP, 12)}{pastelSign}<C look={PAI20} pos={PP} rotY={PI / 2 + 0.3} expr="happy" idle={t} armR={-2.5} /></> }));
  // ---------- 4: o filho do Seu Jorge estudou à noite / abriu a própria oficina
  add(L[4], (lt) => ({ sky: "#0a0e1a", fog: [20, 60], cam: glide(lt, 1.4, [ESTUDO[0] + 5.5, 3.4, ESTUDO[2] + 3.2], [ESTUDO[0] + 4.6, 3.2, ESTUDO[2] + 2.6], [ESTUDO[0] - 0.4, 2.0, ESTUDO[2]], [ESTUDO[0] - 0.4, 2.0, ESTUDO[2]], 42), node: <><Estudo /><hemisphereLight args={["#7a8ac0", "#201810", 1.1]} /><pointLight position={[ESTUDO[0] + 2.5, 3.5, ESTUDO[2] + 2.5]} intensity={18} distance={10} color="#ffd8a0" /><C look={FILHO} pos={[ESTUDO[0] - 0.2, 0, ESTUDO[2] + 0.6]} rotY={PI - 0.9} expr="determined" idle={t} armR={-1.2 + Math.sin(t * 9) * 0.08} armL={-1.1} /></> }));
  const OZ = -39, FP = V3(-12.0, 0, OZ + 1.5), JP2 = V3(-11.4, 0, OZ - 1.8);
  const portaUp = smooth(t, W(4, 9), W(4, 9) + 0.7);
  const oficina = <><B s={[0.12, 2.8, 3.6]} p={[-13.9, 1.4 + portaUp * 2.4, OZ]} c="#8a8a90" metal={0.6} /><B s={[0.05, 2.8, 3.6]} p={[-14.0, 1.4, OZ]} c="#2a2a30" /><Label p={[-13.8, 3.6, OZ]} rotY={PI / 2} txt="OFICINA JÚNIOR" bg="#2f6db3" fg="#fff" s={[3.8, 0.6]} size={100} glow={portaUp > 0.5} />{portaUp > 0.3 && <Glow p={[-13.6, 1.4, OZ]} s={3} c="#ffe0a0" o={portaUp * 0.5} />}</>;
  add(W(4, 7), (lt) => ({ sky, fog: F, cam: glide(lt, 1.3, [-4.0, 3.6, OZ - 8.5], [-4.6, 3.5, OZ - 7.4], [-12.6, 2.0, OZ + 0.2], [-12.6, 2.2, OZ + 0.2], 46), node: <>{ext([-12, 0, OZ], 15)}{oficina}<C look={FILHO} pos={FP} rotY={-PI + 0.7} expr="happy" idle={t} armR={-2.6} armL={-2.6} /><C look={JORGE20} pos={JP2} rotY={-PI + 0.3} expr="happy" idle={t + 1} armR={-1.4 + Math.abs(Math.sin(t * 10)) * 0.4} /></> }));
  // ---------- 5: dá pra subir. mas não é pra todo mundo (duas escadas)
  const EL = V3(ESC[0] - 1.6, 0, ESC[2]), ER = V3(ESC[0] + 1.6, 0, ESC[2] + 1.0);
  const step = Math.min(6, Math.floor(smooth(t, L[5], L[6]) * 6));
  const subindo = V3(EL[0], escY(0, step), ESC[2] - step * 0.9);
  add(L[5], (lt) => ({ sky: "#1a2a4a", fog: [30, 90], cam: glide(lt, 2.2, [ESC[0] + 1.5, 4.5, ESC[2] + 11], [ESC[0] + 0.5, 4.2, ESC[2] + 9], [ESC[0], 2.6, ESC[2] - 3], [ESC[0], 2.6, ESC[2] - 3], 48), node: <><Escadas />{studio(ESC)}<C look={FILHO} pos={subindo} rotY={PI} expr="happy" walk={t * 6} /><C look={MOCA} pos={ER} rotY={PI} expr="worried" idle={t} armR={-2.6} /></> }));
  // ---------- 6: quem nasce embaixo sobe muito mais devagar (degrau gigante em close)
  add(L[6], (lt) => ({ sky: "#1a2a4a", fog: [30, 90], cam: glide(lt, 1.6, [ESC[0] + 7, 4.2, ESC[2] + 12], [ESC[0] + 6, 3.8, ESC[2] + 10], [ESC[0] + 1.4, 2.0, ESC[2] - 1.5], [ESC[0] + 1.4, 2.0, ESC[2] - 1.5], 44), node: <><Escadas />{studio(ESC)}<C look={MOCA} pos={ER} rotY={PI - 0.2} expr="worried" idle={t} armR={-2.8 + Math.sin(t * 6) * 0.15} armL={-2.8 + Math.cos(t * 6) * 0.15} bob={Math.abs(Math.sin(t * 6)) * 0.15} /><C look={FILHO} pos={V3(EL[0], escY(0, 6), ESC[2] - 5.4)} rotY={PI} expr="happy" idle={t} /></> }));
  // ---------- 7: no ano doze, um banco quebrou
  add(L[7], (lt) => ({ sky, fog: F, flash: lt < 0.07 ? 0.3 : 0, cam: { ...glide(lt, 1.3, [-4, 2.4, BANCO_Z + 7], [-5, 3.0, BANCO_Z + 5], [-13, 3.0, BANCO_Z], [-13, 3.8, BANCO_Z], 48), roll: shake(t, W(7, 5), 0.05) }, node: <>{ext([-12, 0, BANCO_Z], 15)}</> }));
  // ---------- 8: metade da rua perdeu o emprego num mês (fila de gente com caixas)
  add(L[8], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-1.5, 4.4, BANCO_Z + 15], [-2.0, 4.2, BANCO_Z + 13.5], [-10, 1.6, BANCO_Z + 4], [-10, 1.6, BANCO_Z + 3.5], 46), node: <>{ext([-10, 0, BANCO_Z + 2], 15)}{[0, 1, 2, 3, 4].map((k) => { const p = V3(-11.4 + (k % 2) * 1.0, 0, BANCO_Z + 1.5 + k * 1.6 + lt * 0.4); return <group key={k}><C look={[VIZ1, VIZ3, VIZ2, VIZ4, VIZ1][k]} pos={p} rotY={0.2} expr={k % 2 ? "cry" : "worried"} walk={t * 4 + k} armR={-1.0} armL={-1.0} /><Caixote p={hand(p, 0.2, 1, 0)} /></group>; })}</> }));
  // ---------- 9: o homem mais rico tentou comprar o prefeito (maleta)
  const RZ = 42, RP = V3(-7.4, 0, RZ), PF = V3(-4.0, 0, RZ);
  const rico = (lt: number, open: number) => <><C look={RICO} pos={RP} rotY={PI / 2} expr="smug" idle={t} armR={-1.2} /><Cartola p={[RP[0], 3.55, RP[2]]} /><Maleta p={hand(RP, PI / 2, 1, 1)} open={open} /><C look={PREF} pos={PF} rotY={-PI / 2} expr={open > 0.5 ? "shocked" : "neutral"} idle={t + 1} /></>;
  add(L[9], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [-6.2, 2.8, RZ + 8], [-6.0, 2.7, RZ + 6.5], [-6.1, 2.2, RZ], [-6.1, 2.2, RZ], 44), node: <>{ext(RP, 15)}{rico(lt, 0)}</> }));
  add(W(9, 6), (lt) => ({ sky, fog: F, glow: "rgba(120,255,120,0.10)", cam: glide(lt, 1.0, [-5.4, 2.6, RZ - 4.6], [-5.6, 2.5, RZ - 4.0], [hand(RP, PI / 2, 1, 1)[0], 1.95, hand(RP, PI / 2, 1, 1)[2]], [hand(RP, PI / 2, 1, 1)[0], 1.95, hand(RP, PI / 2, 1, 1)[2]], 40), node: <>{ext(RP, 10)}{rico(lt, smooth(lt, 0.1, 0.4))}<pointLight position={[-5.4, 3.4, RZ - 2.6]} intensity={30} distance={8} color="#ffe8c0" /></> }));
  // ---------- 10: só que no Lado Livre, o jornal contou
  const JZ = 36;
  add(L[10], (lt) => ({ sky, fog: F, flash: lt < 0.06 ? 0.25 : 0, cam: glide(lt, 1.6, [-3.4, 2.4, JZ + 3.6], [-3.6, 2.3, JZ + 2.9], [-4.1, 2.0, JZ], [-4.1, 2.0, JZ], 40), node: <>{ext([-4, 0, JZ], 10)}<Jornal p={[-4.45, 0, JZ]} tex={jornalTex("maleta", ["PREFEITO", "E A MALETA"])} /><C look={VIZ3} pos={[-6.2, 0, JZ + 0.6]} rotY={0.6} expr="shocked" idle={t} /></> }));
  // ---------- 11: e a gente votou pra tirar ele (urna; o prefeito sai com a caixa)
  const UZ = 16, UP = V3(-3.5, 0, UZ);
  add(L[11], (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [2.5, 4.2, UZ + 10.5], [2.0, 4.0, UZ + 9.4], [-3.2, 1.9, UZ], [-3.2, 1.9, UZ], 42), node: <>{ext(UP, 12)}<Urna p={UP} /><C look={TEO_R6} pos={[-2.0, 0, UZ + 0.4]} rotY={-PI / 2} expr="determined" idle={t} armR={-1.9 + smooth(lt, 0.2, 0.5) * 0.4} /><Paper p={[-3.1, 2.0 - smooth(lt, 0.2, 0.5) * 0.25, UZ + 0.1]} r={[0, 0.3, 0]} tex={multiTex("voto", ["VOTO"], "#f4f4f4", "#2a6ab8", 256, 160)} s={[0.4, 0.26]} />{[0, 1, 2].map((k) => <C key={k} look={[VIZ1, VIZ4, VIZ2][k]} pos={[-5.6 - k * 0.9, 0, UZ - 1.2 - k * 0.9]} rotY={0.7} expr="neutral" idle={t + k} />)}</> }));
  add(W(11, 4), (lt) => { const p = V3(-6.5 + lt * 1.8, 0, RZ - 1.0); return { sky, fog: F, cam: glide(lt, 1.0, [-1.0, 3.0, RZ + 4.0], [-0.6, 3.0, RZ + 3.4], [-5.5, 2.0, RZ - 1], [-4.5, 2.0, RZ - 1], 44), node: <>{ext(p, 12)}<C look={PREF} pos={p} rotY={PI / 2} expr="cry" walk={t * 5} armR={-1.0} armL={-1.0} /><Caixote p={hand(p, PI / 2, 1, 0)} /></> }; });
  // ---------- 12: do lado da Bia, o problema era outro (câmera atravessa a linha)
  add(L[12], (lt) => ({ sky, fog: F, cam: glide(lt, 1.8, [-6, 3.2, 12], [6, 3.4, 12], [-2, 1.4, -6], [8, 1.8, -6], 50), node: <>{ext([0, 0, 0], 20)}</> }));
  // ---------- 13: tinha pão pra todo mundo / só de um tipo / e tinha fila
  const PDZ = IG_SPOTS.padaria;
  const fila = (n: number, lt: number) => Array.from({ length: n }, (_, k) => <C key={k} look={[IG1, IG2, IG3][k % 3]} pos={[11.8 - (k % 2) * 0.3, 0, PDZ + 3.4 + k * 1.35]} rotY={PI} expr={k % 4 === 1 ? "worried" : "neutral"} idle={t + k} bob={k === 0 ? Math.abs(Math.sin(lt * 4)) * 0.02 : 0} />);
  add(L[13], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [4.5, 3.8, PDZ + 17], [5.5, 3.5, PDZ + 14], [12, 1.8, PDZ + 6], [12.5, 1.8, PDZ + 3], 46), node: <>{ext([12, 0, PDZ + 6], 20)}{fila(12, lt)}</> }));
  add(W(13, 6), (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [8.8, 2.8, PDZ + 5.2], [9.3, 2.6, PDZ + 4.6], [13.4, 1.6, PDZ + 2.0], [13.4, 1.6, PDZ + 2.0], 40), node: <>{ext([12, 0, PDZ], 10)}<Label p={[13.0, 2.1, PDZ + 3]} rotY={-PI / 2} txt="1 TIPO DE PÃO" bg="#f4f0e6" fg="#d8201a" s={[2.2, 0.45]} size={90} /></> }));
  add(W(13, 10), (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [9.5, 1.6, PDZ + 22], [9.8, 1.7, PDZ + 20], [12, 1.9, PDZ + 3], [12, 1.9, PDZ + 3], 40), node: <>{ext([12, 0, PDZ + 10], 20)}{fila(14, lt)}</> }));
  // ---------- 14: Bia: "Sapato tem dois modelos: o marrom e o marrom."
  const BZ = V3(8.4, 0, 30);
  add(L[14], (lt) => ({ sky, fog: F, cam: cu(lt, 1.6, BZ, -0.35, 2.0, 2.4, 42), node: <>{ext(BZ, 12)}<C look={BIA} pos={BZ} rotY={-0.25} expr={t >= W(14, 6) ? "smug" : "talk"} mouth={say(14)} idle={t} armR={-1.25} armL={-1.25} /><group position={[BZ[0] + 0.9 * Math.sin(-0.25), 2.15, BZ[2] + 0.9 * Math.cos(-0.25)]} rotation={[0, -0.25, 0]} scale={1.7}><Sapato p={[-0.42, 0, 0]} r={Math.sin(t * 3) * 0.25} /><Sapato p={[0.42, 0, 0]} r={-Math.sin(t * 3) * 0.25} /><Label p={[-0.42, 0.6, 0.3]} txt="MODELO 1" bg="#f4f0e6" fg="#5a3418" s={[0.62, 0.17]} size={90} /><Label p={[0.42, 0.6, 0.3]} txt="MODELO 2" bg="#f4f0e6" fg="#5a3418" s={[0.62, 0.17]} size={90} /></group></> }));
  // ---------- 15: ninguém podia abrir nada / então ninguém inventava nada (carros velhos do ANO 0, poeira)
  add(L[15], (lt) => ({ sky, fog: F, glow: "rgba(160,140,100,0.18)", cam: glide(lt, 1.6, [3.0, 2.0, -26], [3.6, 2.2, -28], [6, 1.0, -44], [6, 1.0, -46], 46), node: <>{ext([6, 0, -40], 20)}{[-36, -42, -48].map((z, i) => <Carro key={i} p={[6, 0, z]} c={["#8a8270", "#7a7466", "#9a8e74"][i]} old />)}{[-37, -43].map((z, i) => <Label key={i} p={[7.1, 1.6, z]} rotY={PI / 2} txt="ANO 0" bg="#5a5446" fg="#e8e0c8" s={[1.2, 0.4]} size={100} />)}</> }));
  // ---------- 16: mas o Chefe do Conselho tinha carro novo
  const CZ = LOJA_Z + 4.6;
  add(L[16], (lt) => ({ sky, fog: F, cam: glide(lt, 1.4, [7.0, 1.6, CZ + 7], [7.6, 1.8, CZ + 5.6], [9.5, 1.0, CZ], [9.5, 1.2, CZ], 42), node: <>{ext([9, 0, CZ], 12)}<Carro p={[9.5, 0, CZ]} c="#0a0a10" shine /><C look={CHEFE} pos={[11.6, 0, CZ + 2.2]} rotY={-PI / 2 - 0.4} expr="smug" idle={t} /></> }));
  // ---------- 17: e uma loja só pra ele (sai com sacolas)
  const CHP = V3(12.1 - smooth(t, L[17], L[17] + 1.4) * 1.6, 0, LOJA_Z - 0.6);
  add(L[17], (lt) => ({ sky, fog: F, cam: glide(lt, 1.3, [7.0, 2.6, LOJA_Z - 5], [7.5, 2.8, LOJA_Z - 4], [12.6, 2.0, LOJA_Z], [12.6, 2.1, LOJA_Z], 44), node: <>{ext([12, 0, LOJA_Z], 12)}<C look={CHEFE} pos={CHP} rotY={-PI / 2} expr="happy" walk={t * 4} armR={-0.4} armL={-0.4} /><Sacola p={hand(CHP, -PI / 2, 1, 1).map((v, i) => (i === 1 ? v - 0.6 : v)) as [number, number, number]} /><Sacola p={hand(CHP, -PI / 2, 1, -1).map((v, i) => (i === 1 ? v - 0.6 : v)) as [number, number, number]} c="#f2c230" /><C look={FUNC} pos={[11.6, 0, LOJA_Z + 2.6]} rotY={-PI / 2 - 0.3} expr="smile" idle={t} /></> }));
  // ---------- 18: prometeram que todo mundo ia ser igual (faixa TUDO PARA TODOS; Chefe sorrindo)
  add(L[18], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [0.5, 4.2, -6], [1.0, 4.6, -7.5], [7.6, 4.6, -12], [7.6, 4.8, -12], 46), node: <>{ext(PAL, 15)}<C look={CHEFE} pos={[6.6, 1.3, -12]} rotY={-PI / 2} expr="smile" idle={t} armR={-2.4} armL={-2.4} /></> }));
  // ---------- 19: e criaram uma nova elite (close do Chefe / corte pra fila do pão)
  add(L[19], (lt) => ({ sky, fog: F, cam: cu(lt, 1.0, [6.6, 1.3, -12], -PI / 2 + 0.15, 1.1, 3.3, 34), node: <>{ext(PAL, 10)}<C look={CHEFE} pos={[6.6, 1.3, -12]} rotY={-PI / 2} expr="smug" idle={t} /></> }));
  add(W(19, 3), (lt) => ({ sky, fog: F, cam: glide(lt, 1.0, [7.4, 6.2, PDZ - 2.5], [7.6, 6.0, PDZ - 1.8], [11.8, 1.6, PDZ + 9], [11.8, 1.6, PDZ + 9], 44), node: <>{ext([12, 0, PDZ + 6], 12)}{fila(8, lt)}</> }));
  // ---------- 20: um vizinho da Bia foi reclamar disso na praça
  const VZ = V3(5.5, 0, 12);
  add(L[20], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [5.0, 3.6, 22], [5.2, 3.5, 20.5], [5.5, 2.8, 12], [5.5, 3.0, 12], 46), node: <>{ext(VZ, 15)}<Palco p={VZ} /><C look={VIZIG} pos={[VZ[0], 0.7, VZ[2]]} rotY={0.4} expr="angry" mouth={Math.abs(Math.sin(t * 11)) * 0.7} idle={t} armR={-2.6 + Math.sin(t * 7) * 0.4} />{[[2.8, 11.2], [8.2, 11.4], [9.4, 9.6], [1.8, 9.4]].map(([x, z], i) => <C key={i} look={[IG2, IG3, IG1, IG2][i]} pos={[x, 0, z]} rotY={i % 2 ? -PI / 2 - 0.3 : PI / 2 + 0.3} expr="worried" idle={t + i} />)}</> }));
  // ---------- 21: no dia seguinte, a cadeira dele estava vazia (fábrica)
  add(L[21], (lt) => ({ sky: "#5a5a60", fog: [20, 80], cam: glide(lt, 1.4, [FAB[0] - 3, 4.6, FAB[2] + 12], [FAB[0] - 2, 4.2, FAB[2] + 10], [FAB[0], 1.6, FAB[2] - 2], [FAB[0], 1.6, FAB[2] - 2], 46), node: <><Fabrica />{studio(FAB, "#d8e0ff", 1.8)}{[0, 1, 2, 4, 5, 6].map((i, k) => <C key={i} look={[IG1, IG2, IG3, IG1, IG2, IG3][k]} pos={[FAB[0] - 7.2 + i * 2.4, 0, FAB[2] - 2.6]} rotY={0} expr="neutral" idle={t + k} armR={-1.2} armL={-1.2} />)}</> }));
  add(W(21, 6), (lt) => ({ sky: "#5a5a60", fog: [20, 80], cam: glide(lt, 1.6, [FAB[0], 4.0, FAB[2] + 11], [FAB[0], 3.6, FAB[2] + 9.2], [FAB[0], 1.4, FAB[2] - 2.6], [FAB[0], 1.4, FAB[2] - 2.6], 44), node: <><Fabrica />{studio(FAB, "#d8e0ff", 1.8)}{[2, 4].map((i, k) => <C key={i} look={[IG3, IG1][k]} pos={[FAB[0] - 7.2 + i * 2.4, 0, FAB[2] - 2.6]} rotY={0} expr="neutral" idle={t + k} armR={-1.2} armL={-1.2} />)}<spotLight position={[FAB[0], 6, FAB[2] + 1]} angle={0.35} penumbra={0.6} intensity={60} distance={12} color="#fff0d0" /></> }));
  // ---------- 22: e o único jornal dizia: tudo ótimo (pilha intocada)
  const JO = V3(4.2, 0, 22);
  add(L[22], (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [3.8, 3.2, JO[2] + 5], [3.9, 2.9, JO[2] + 3.8], [4.5, 1.9, JO[2]], [4.5, 1.9, JO[2]], 42), node: <>{ext(JO, 10)}<Jornal p={JO} tex={jornalTex("otimo", ["TUDO", "ÓTIMO"], "#e8e0c8", "#2a3a6a")} pile={14} /></> }));
  add(W(22, 5), (lt) => ({ sky, fog: F, cam: glide(lt, 1.2, [4.75, 2.1, JO[2] + 2.0], [4.75, 2.0, JO[2] + 1.6], [4.55, 1.95, JO[2]], [4.55, 1.95, JO[2]], 40), node: <>{ext(JO, 10)}<Jornal p={JO} tex={jornalTex("otimo", ["TUDO", "ÓTIMO"], "#e8e0c8", "#2a3a6a")} pile={14} /></> }));
  // ---------- 23: aí as pessoas começaram a atravessar a linha (com malas)
  const fuga = (n: number, lt: number, sp = 2.6) => Array.from({ length: n }, (_, k) => { const x = 9 - ((lt * sp + k * 1.9) % 16); const p = V3(x, 0, -3 + (k % 4) * 2.6 + (k % 3) * 0.4); return <group key={k}><C look={[IG1, IG2, IG3][k % 3]} pos={p} rotY={-PI / 2} expr={k % 2 ? "worried" : "determined"} walk={t * 7 + k} armR={-0.3} /><Caixote p={[p[0] - 0.2, 0.9, p[2] - 1.0]} s={0.7} /></group>; });
  add(L[23], (lt) => ({ sky, fog: F, cam: glide(lt, 1.6, [-7, 5.5, 17], [-6, 5.2, 15.5], [3, 1.2, 2], [1, 1.2, 2], 48), node: <>{ext([0, 0, 2], 20)}{fuga(10, lt + 0.3)}<SetaLivre z={1.5} /></> }));
  // ---------- 24: todas para o mesmo lado (do alto, seta grande)
  add(L[24], (lt) => ({ sky, fog: [90, 380], cam: glide(lt, 1.3, [10, 22, 18], [8, 24, 14], [0, 0, 2], [-1, 0, 2], 46), node: <>{ext([0, 0, 2], 40)}{fuga(16, lt + 2, 3.2)}<SetaLivre z={-6} /><SetaLivre z={1.5} /><SetaLivre z={9} /></> }));
  // ---------- 25: e o Conselho deu a resposta (o Chefe tira os óculos)
  const off = t >= L[25] + 0.75;
  add(L[25], (lt) => ({ sky, fog: [40, 200], cam: cu(lt, 1.4, [6.6, 1.3, -12], -PI / 2 + 0.1, 1.05, 3.3, 32), node: <>{ext(PAL, 10)}<C look={off ? CHEFE_SEM : CHEFE} pos={[6.6, 1.3, -12]} rotY={-PI / 2} expr={off ? "angry" : "smug"} idle={t} armR={lt < 1.0 ? -2.9 * smooth(lt, 0.2, 0.6) : -2.9 + smooth(lt, 1.0, 1.3) * 2.0} />{off && lt < 1.5 && <B s={[0.5, 0.12, 0.06]} p={[5.3, 3.4 - smooth(lt, 0.75, 1.4) * 1.2, -12.4]} c="#0e0e12" />}<pointLight position={[4, 5.5, -11]} intensity={25} distance={10} color="#b8c8ff" /></> }));
  // ---------- 26: começaram a construir um muro (betoneira; blocos subindo; a Bia atrás)
  add(L[26], (lt) => ({ sky, fog: [40, 200], cam: glide(lt, 1.0, [-7, 4.8, 15], [-6.5, 5.0, 13.5], [1.5, 1.2, 2], [1.0, 1.2, 2], 46), node: <>{ext([0, 0, 0], 20)}<Betoneira p={[3.6, 0, 4]} rotY={PI} t={t} /><BlocoDescendo p={[0, wallH + 0.25, 2]} k={smooth(lt, 0, 0.7)} /></> }));
  add(W(26, 3), (lt) => ({ sky, fog: [40, 200], flash: Math.max(0, 0.8 - lt * 6), cam: glide(lt, 1.6, [-3.6, 3.4, 7.5], [-3.2, 3.2, 6.6], [2.2, 2.2, 0.2], [2.2, 2.1, 0.2], 40), node: <>{ext([0, 0, 0], 15)}<C look={TEO_R6} pos={[-2.4, 0, 2.2]} rotY={PI / 2 - 0.3} expr="shocked" idle={t} /><C look={BIA} pos={[2.2, 0, 0.2]} rotY={-PI / 2} expr="cry" idle={t + 1} armR={-2.0} /><pointLight position={[2, 5, 2]} intensity={60} distance={14} color="#ffd8a8" /><pointLight position={[-3, 5, 3]} intensity={45} distance={12} color="#ffe0c0" /></> }));
  // ---------- 27: segue pra ver a Parte 3 (close do Téo diante dos blocos)
  add(L[27], (lt) => ({ sky, fog: [40, 200], cam: cu(lt, 1.6, TP, PI / 2 - 0.9, 1.2, 3.3, 34), node: <>{ext(TP, 12)}<C look={TEO_R6} pos={TP} rotY={0.5} expr="determined" mouth={say(27)} idle={t} /><pointLight position={[0, 5, 2]} intensity={20} distance={10} color="#ffd8a8" /></> }));
  if (t >= TOTAL - 0.2) return { kind: "end", t: t - (TOTAL - 0.2) };
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0];
  for (const s of list) if (t >= s[0]) cur = s;
  const r = cur[1](t - cur[0]);
  if ((r as SM).kind === "map") return r as SM;
  return { ...(r as R), kind: "3d" } as S3;
}

const MapShot: React.FC<{ t: number }> = () => null;
const EndCard: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#f2b632", alignItems: "center", justifyContent: "center", opacity: smooth(t, 0, 0.25) }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, color: "#1f2f6b", textAlign: "center", transform: `scale(${1 + 0.04 * t})` }}>
      <div style={{ fontSize: 60, background: "#1f2f6b", color: "#ffd21f", padding: "10px 34px", borderRadius: 18, display: "inline-block" }}>PARTE 2/3</div>
      <div style={{ fontSize: 88, marginTop: 40, lineHeight: 1.05 }}>PARTE 3 (FINAL)<br />AMANHÃ 21:52</div>
      <div style={{ fontSize: 70, marginTop: 50 }}>@mundoemhistorias</div>
    </div>
  </AbsoluteFill>
);
const NextCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < L[27] || t >= TOTAL - 0.2) return null;
  const k = smooth(t, L[27], L[27] + 0.25);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 330 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 62, color: "#111", background: "#ffd21f", border: "8px solid #111", borderRadius: 22, padding: "14px 30px", transform: `scale(${0.6 + 0.4 * k}) rotate(-3deg)`, opacity: k }}>PARTE 3 (FINAL) · AMANHÃ 21:52</div>
    </AbsoluteFill>
  );
};
const PartTag: React.FC = () => (
  <div style={{ position: "absolute", top: 54, right: 44, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffd21f", background: "rgba(10,10,20,0.78)", border: "4px solid #ffd21f", borderRadius: 14, padding: "6px 18px" }}>PARTE 2/3</div>
);
// faixa ANTERIORMENTE (linha 1) + leve sépia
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
type HK = { t: number; a?: string; av?: string; b?: string; bv?: string; dir: 1 | -1 | 0; db?: 1 | -1 };
const HUDK: HK[] = [
  { t: 0.05, a: "ANO", av: "20", dir: 1 },
  { t: L[1], a: "ANO", av: "5", dir: -1 },
  { t: L[2], a: "ANO", av: "20", b: "INVENÇÕES", bv: "1.204", dir: 1 },
  { t: L[3], a: "ANO", av: "20", b: "LOJAS DO PAI", bv: "30", dir: 1 },
  { t: L[4], a: "ANO", av: "20", dir: 1 },
  { t: W(4, 9), a: "ANO", av: "20", b: "OFICINAS", bv: "+1", dir: 1 },
  { t: L[6], a: "ANO", av: "20", b: "TEMPO PRA SUBIR", bv: "3x", dir: 1, db: -1 },
  { t: L[7], a: "ANO", av: "12", dir: -1 },
  { t: L[8], a: "ANO", av: "12", b: "EMPREGOS", bv: "-50%", dir: -1, db: -1 },
  { t: W(10, 5), a: "ANO", av: "12", b: "ESCÂNDALO", bv: "NO JORNAL", dir: -1, db: 1 },
  { t: W(11, 4), a: "ANO", av: "12", b: "PREFEITO", bv: "FORA", dir: -1, db: 1 },
  { t: L[12], a: "ANO", av: "20", dir: 1 },
  { t: W(13, 10), a: "ANO", av: "20", b: "FILA DO PÃO", bv: "2 h", dir: 1, db: -1 },
  { t: L[14], a: "ANO", av: "20", b: "MODELOS DE SAPATO", bv: "2", dir: 1, db: -1 },
  { t: L[15], a: "ANO", av: "20", b: "INVENÇÕES", bv: "0", dir: 1, db: -1 },
  { t: L[16], a: "ANO", av: "20", b: "CARRO DO CHEFE", bv: "NOVO", dir: 1, db: 1 },
  { t: L[20], a: "ANO", av: "20", dir: 1 },
  { t: L[21], a: "ANO", av: "20", b: "CADEIRAS VAZIAS", bv: "1", dir: 1, db: -1 },
  { t: L[23], a: "ANO", av: "20", b: "TRAVESSIAS", bv: "→ LIVRE", dir: 1, db: 1 },
  { t: W(26, 2), a: "ANO", av: "20", b: "MURO", bv: "SUBINDO", dir: 1, db: -1 },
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
        <div style={{ fontSize: lab.length > 14 ? 26 : 32, color: "#c8c8d4" }}>{lab}</div>
        <div style={{ fontSize: val.length > 6 ? 50 : val.length > 4 ? 60 : 74, lineHeight: 1 }}>{val} <span style={{ color: col }}>{dir > 0 ? "▲" : "▼"}</span></div>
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
const HOT = /anos|lados|prometeram|contrário|dividida|bia|permissão|livre|inventava|pastel|pai|trinta|lojas|jorge|oficina|subir|embaixo|devagar|doze|banco|rico|prefeito|jornal|votou|pão|tipo|fila|sapato|modelos|marrom|chefe|conselho|carro|loja|igual|elite|vizinho|praça|cadeira|ótimo|linha|lado|muro|parte|anteriormente|resposta|novo/i;
const DANGER = /quebrou|perdeu|emprego|ninguém|nada|vazia|único|construir|muro|reclamar|fila/i;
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
export const Divida2: React.FC = () => {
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
      <Antes t={t} />
      <NextCard t={t} />
      {shot.kind !== "end" && <Caption t={t} />}
      {s3?.flash ? <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, s3.flash)})` }} /> : null}
    </AbsoluteFill>
  );
};


// capa (sem texto; o texto entra no PIL): Téo com sacola cheia de um lado da linha, Bia na fila vazia do outro, blocos do muro começando
export const DividaCapa2: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c={DUSK} fog={[60, 260]} />
      <CamRig cam={{ pos: [0, 3.6, 11.5], look: [0, 3.2, 0], fov: 46 }} />
      <City t={0} paint={1} perm={0} night={0.25} cold={0.8} />
      <Muro h={0.9} />
      <Sun at={[0, 0, 0]} c="#ffc890" i={2.2} hemi={["#ffd8b0", "#4a3a2a", 1.0]} span={15} />
      <C look={TEO_R6} pos={[-1.6, 0, 0.8]} rotY={0.45} expr="worried" armR={-0.4} />
      <Sacola p={[-0.7, 1.4, 1.6]} c="#e85d3a" /><Sacola p={[-0.45, 1.3, 1.4]} c="#2f8ad8" />
      <C look={BIA} pos={[1.6, 0, 0.8]} rotY={-0.45} expr="cry" />
      {[0, 1, 2].map((k) => <C key={k} look={[IG1, IG2, IG3][k]} pos={[2.6 + k * 0.9, 0, -1.4 - k * 1.3]} rotY={PI} expr="worried" />)}
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);
