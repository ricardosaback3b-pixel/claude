// Especial de Natal "A Heroína de Uma Noite" (dono, 22/12/2026) — MODELO 2, regras H1–H7 do ESTILO.md
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6 } from "../CharR6";
import timing from "./natal_timing.json";
import amp from "./natal_amp.json";
import edit from "./natal_edit.json";
import { Cam, smooth, glide, cu, shake, B, C, Glow, Sky, CamRig, Label } from "./trem_parts";
import { Sun } from "./divida_parts";
import { POVO, CRIANCA } from "./rei_parts";
import { AVOH, AVOCASA, POL, MASK, Hero, Giant, Foot, Touca, City, SnowFall, Stars, BigMoon, ClockFace, Bell, Bus, Needle, Thread, Bokeh, Room, Tree } from "./natal_parts";
type V3 = [number, number, number];
const L = timing.starts as number[]; const TOTAL = timing.total as number;
type Wd = { w: string; s: number; line: number };
const WORDS = timing.words as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}-]/gu, "");
export const W = (line: number, w: string) => { const x = WORDS.find((k) => k.line === line && norm(k.w) === w); if (!x) throw new Error("palavra " + line + " " + w); return x.s; };
export const NATAL_FRAMES = Math.round((edit as any).fim * 30);
const PI = Math.PI, NIGHT = "#16245a", WARM = "#3a2016";
type Shot = { sky: string; fog: [number, number]; cam: Cam; node: React.ReactNode; flash?: number; glow?: string };

function shotAt(t: number, m: number): Shot {
  const say = (l: number) => (t >= L[l] && t < (L[l + 1] ?? TOTAL) ? m : 0);
  const list: [number, (lt: number) => Shot][] = [];
  const add = (a: number, f: (lt: number) => Omit<Shot, "sky" | "fog"> & Partial<Shot>) => list.push([a, (lt) => ({ sky: NIGHT, fog: [50, 330], ...f(lt) }) as Shot]);
  const luz = (at: V3 = [0, 0, -5], span = 24, i = 1.5) => <Sun at={at} c="#cfdcff" i={i} hemi={["#a8c0ff", "#6a78b0", 1.35]} span={span} />;
  const FALTA = Math.max(0.5, 60 * (1 - (t - L[4]) / (W(15, "tocou") - L[4])));
  const apag = (i: number) => (t < W(4, "apagou") ? 1 : t < W(4, "apagou") + 0.05 + i * 0.045 ? 1 : 0);
  const povo = (z: number, ex: any, n = 5, w: number | null = null, x0 = -4, dx = 2) => [...POVO, ...POVO].slice(0, n).map((lk, i) => <C key={"p" + i} look={lk} pos={[x0 + i * dx, 0, z - (i % 2) * 1.3]} rotY={w === null ? 0.15 * ((i % 3) - 1) : PI} expr={ex} idle={t + i} walk={w === null ? null : w + i} armR={ex === "happy" ? -2.7 + Math.sin(t * 7 + i) * 0.3 : 0} armL={ex === "happy" ? -2.7 + Math.cos(t * 7 + i) * 0.3 : 0} bob={ex === "happy" ? Math.abs(Math.sin(t * 7 + i)) * 0.3 : 0} />);
  const teo = (p: V3, ex: any, o: any = {}) => <C look={TEO_R6} pos={p} expr={ex} idle={t} {...o} />;
  const chaves = <group position={[-1.4, 0, -0.9]}><B s={[2.2, 1.0, 1.7]} p={[0, 1.45, 0.5]} c="#c8303a" /><B s={[2.22, 0.2, 1.72]} p={[0, 1.4, 0.5]} c="#f4e6d0" /></group>;

  // 0 gancho: ela segura um ônibus
  add(0, (lt) => ({ cam: glide(lt, 1.5, [3.4, 1.0, 9.5], [2.4, 1.2, 7.6], [0, 4.6, -4], [0, 4.4, -4], 60), node: <><City t={t} tree={false} />{luz()}<Hero pos={[0, 0, -4]} rotY={0.1} expr="smug" armR={-3.0} armL={-3.0} idle={t} t={t} aura={0.9} /><Bus p={[0, 6.3 + Math.sin(t * 9) * 0.06, -4]} r={[0.05, 0, Math.sin(t * 5) * 0.05]} t={t} /><pointLight position={[0, 4, 4]} intensity={70} distance={18} color="#ffd8a0" /></> }));
  add(W(0, "só"), (lt) => ({ cam: cu(lt, 0.9, [0, 0, -4], 0.15, 1.05, 3.4, 34), node: <><City t={t} tree={false} />{luz()}<Hero pos={[0, 0, -4]} rotY={0.1} expr="smug" idle={t} t={t} aura={0.8} /></> }));
  add(W(0, "uma"), (lt) => ({ sky: WARM, fog: [30, 90], cam: glide(lt, 0.9, [0, -0.5, 12.5], [0, -0.5, 10.6], [0, -0.5, 0], [0, -0.5, 0], 44), node: <><Bokeh t={t} /><hemisphereLight args={["#fff", "#aaa", 2.4]} /><group rotation={[0, 0, Math.sin(lt * 9) * 0.04 * (1 - smooth(lt, 0, 0.8))]}><B s={[3.4, 4, 0.2]} p={[0, 0, -0.15]} c="#fff" /><Label p={[0, 1.35, 0]} txt="DEZEMBRO" bg="#d8202c" s={[3.3, 1.1]} size={84} /><Label p={[0, -0.6, 0]} txt="24" bg="#ffffff" fg="#1a1a22" s={[3.3, 2.7]} size={330} /></group></> }));
  // 1 segura a lua
  add(L[1], (lt) => ({ fog: [70, 420], cam: glide(lt, 1.4, [11, 3, 13], [8, 2.4, 13], [0, 7, -4], [0, 7.4, -4], 58), node: <><City t={t} moon={false} tree={false} lamps={false} />{luz()}<Hero pos={[0, 0, -4]} rotY={0.35} expr="smug" armR={-3.05} idle={t} t={t} aura={1} /><BigMoon p={[-0.7, 10.1 + Math.sin(t * 4) * 0.12, -4]} s={5.4} r={t * 0.7} /><pointLight position={[2, 6, 4]} intensity={150} distance={26} color="#ffe6a8" /></> }));
  add(W(1, "com"), (lt) => ({ cam: glide(lt, 0.9, [0.6, 1.0, 1.4], [0.5, 0.9, 0.8], [-0.3, 5.0, -4], [-0.3, 5.4, -4], 68), node: <><City t={t} moon={false} tree={false} lamps={false} />{luz()}<Hero pos={[0, 0, -4]} rotY={0.1} expr="happy" armR={-3.05} idle={t} t={t} aura={1} /><BigMoon p={[-0.7, 10.1, -4]} s={5.4} r={t * 0.7} /><pointLight position={[0, 4, 1]} intensity={90} distance={20} color="#ffe6a8" /></> }));
  // 2 linha na agulha
  const poltrona = (ex: any, hood: boolean, o: any = {}) => <><Hero pos={[-1.4, -0.35, -0.75]} look={hood ? AVOH : AVOCASA} hood={hood} walk={0} expr={ex} idle={t} armR={-1.35 + Math.sin(t * 13) * 0.04} armL={-1.35 + Math.cos(t * 12) * 0.04} {...o} />{chaves}</>;
  add(L[2], (lt) => ({ sky: "#0e1840", fog: [40, 200], cam: glide(lt, 1.4, [1.6, 3.6, 7.8], [0.6, 3.4, 6.4], [-0.8, 2.6, -1], [-1.0, 2.6, -1], 46), node: <><Room t={t} />{poltrona("worried", true)}<group position={[-1.35, 2.35, 0.95]}><Needle p={[0.35, 0.2, 0]} s={0.16} r={[0, 0, 0.1]} /></group></> }));
  const macro = (tip: number, ty: number, lt: number) => <><Bokeh t={t} /><hemisphereLight args={["#fff4e0", "#8a5a40", 1.1]} /><directionalLight position={[3, 5, 8]} intensity={1.5} color="#ffe8c0" /><Needle p={[-0.7, 0.5, 0]} s={1.25} /><Thread tip={tip} ty={ty} t={t} z={0.1} /></>;
  add(W(2, "passar"), (lt) => { const f = lt * 3.2, h = Math.abs(((f % 2) + 2) % 2 - 1); return { sky: WARM, fog: [30, 90], cam: glide(lt, 1.4, [0, 0, 9.5], [0, 0.1, 8.2], [0, 0, 0], [0, 0.2, 0], 40), node: macro(-0.75 + h * 1.5, 0.5 + (Math.floor(f / 2) % 2 ? 1.2 : -1.25), lt) }; });
  // 3 ninguém sabe / só eu / prometi
  add(L[3], (lt) => ({ cam: glide(lt, 1.2, [0, 3.2, 8.5], [0, 3.1, 7.2], [0, 2.7, -3], [0, 2.7, -3], 46), node: <><City t={t} />{luz()}{povo(-3, "worried", 5, null, -3.8, 1.9)}{[-1.15, 1.25].map((x) => <Label key={x} p={[x, (x < 0 ? 4.75 : 5.7) + Math.sin(t * 5 + x) * 0.1, -3.2]} rot={[0, 0, x < 0 ? 0.08 : -0.08]} txt="QUEM É ELA?" bg="#ffd23a" fg="#1a1a22" s={[2.5, 0.86]} />)}<pointLight position={[0, 5, 2]} intensity={60} distance={16} color="#ffd8a0" /></> }));
  add(W(3, "só"), (lt) => ({ cam: cu(lt, 0.7, [0, 0, -3], 0, 1.0, 3.3, 34), node: <><City t={t} />{luz()}{teo([0, 0, -3], "smug", { armR: -2.6 })}<pointLight position={[1, 4, 1]} intensity={40} distance={12} color="#ffd8a0" /></> }));
  add(W(3, "prometi"), (lt) => ({ cam: glide(lt, 1.2, [0.4, 3.4, 5.4], [0.2, 3.3, 4.6], [0.5, 2.9, -3], [0.6, 2.9, -3], 46), node: <><City t={t} />{luz()}{teo([-0.9, 0, -3], "shocked", { rotY: 0.2, armL: -2.3 })}<Hero pos={[1.6, 0, -4.2]} rotY={-0.4} expr="smug" armR={-2.2} idle={t} t={t} /><pointLight position={[1, 4, 1]} intensity={50} distance={12} color="#ffd8a0" /></> }));
  // 4 faltando um minuto / apagou
  add(L[4], (lt) => ({ cam: glide(lt, 1.3, [6.6, 10.6, -7.0], [8.0, 10.8, -9.8], [11.8, 11.2, -17.6], [11.8, 11.0, -17.6], 46), node: <><City t={t} falta={FALTA} />{luz([12, 0, -18], 24)}<pointLight position={[10, 12, -12]} intensity={60} distance={14} color="#ffe0a8" /></> }));
  add(W(4, "cidade"), (lt) => ({ cam: glide(lt, 1.6, [0, 13, 21], [0, 14.5, 24], [0, 4, -12], [0, 4, -12], 58), node: <><City t={t} on={apag} falta={FALTA} />{luz([0, 0, -10], 34, 1.2)}</> }));
  // 5 gigante
  add(L[5], (lt) => ({ cam: { ...glide(lt, 1.0, [8, 2.2, 10], [7.6, 2.4, 9.4], [0, 4.4, -8], [0, 4.0, -8], 58), roll: shake(t, L[5] + 0.42, 0.06) }, node: <><City t={t} on={0} falta={FALTA} lamps={false} />{luz([0, 0, -8], 24, 1.7)}<Foot p={[0, 12 * (1 - smooth(lt, 0, 0.42)), -8]} />{lt > 0.42 && Array.from({ length: 16 }, (_, i) => { const a = i * 0.39, r = 4 + (lt - 0.42) * 7; return <mesh key={i} position={[Math.cos(a) * r, Math.max(0.2, 1.4 * Math.sin((lt - 0.42) * 4)), -8 + Math.sin(a) * r]}><sphereGeometry args={[0.55, 8, 6]} /><meshStandardMaterial color="#fff" /></mesh>; })}</> }));
  add(W(5, "gigante"), (lt) => ({ cam: { ...glide(lt, 1.2, [1.5, 1.2, 9], [0.8, 1.4, 7.5], [0, 13, -26], [0, 15, -26], 66), roll: shake(t, W(5, "gigante"), 0.04) }, node: <><City t={t} on={0} falta={FALTA} tree={false} />{luz([0, 0, -20], 40, 1.7)}<Giant pos={[0, 0, -30]} walk={t * 2.4} t={t} /><pointLight position={[0, 24, -12]} intensity={900} distance={50} color="#a8e0ff" />{povo(-1, "shocked", 5, null, -3.6, 1.8)}</> }));
  // 6 polícia
  add(L[6], (lt) => ({ cam: glide(lt, 1.2, [-3, 2.2, 8], [-2, 2.4, 6], [0, 7, -22], [0, 8, -22], 62), node: <><City t={t} on={0} falta={FALTA} tree={false} />{luz([0, 0, -12], 36, 1.6)}<Giant pos={[0, 0, -29]} idle={t} t={t} />{[0, 1, 2, 3, 4].map((i) => <C key={i} look={POL} pos={[-3.6 + i * 1.8, 0, -1 - lt * 6 - (i % 2) * 1.4]} rotY={PI} walk={t * 11 + i} expr="determined" armR={-1.4} />)}{[-1, 1].map((k) => <Glow key={k} p={[k * 5, 2, -4]} s={8} c={(Math.floor(t * 8) + (k > 0 ? 1 : 0)) % 2 ? "#ff2a3a" : "#3a7aff"} o={0.6} />)}<pointLight position={[0, 24, -12]} intensity={700} distance={50} color="#a8e0ff" /></> }));
  add(W(6, "ele"), (lt) => { const s = smooth(lt, 0.28, 0.42); return { cam: { ...glide(lt, 0.9, [0, 23.6, -9], [0, 23.4, -11], [0, 23.4, -28], [0, 23.4, -28], 40), roll: s > 0 && lt < 0.8 ? Math.sin(t * 70) * 0.03 : 0 }, node: <><City t={t} on={0} tree={false} snow={false} falta={FALTA} />{luz([0, 20, -28], 30, 1.8)}<Giant pos={[0, 0, -30]} expr={s > 0.1 ? "talk" : "cry"} mouth={s} tilt={[-0.1 + s * 0.22, 0, 0]} t={t} />{s > 0 && Array.from({ length: 46 }, (_, i) => { const u = (lt - 0.28) * 26 * (0.6 + (i % 5) * 0.12); const a = i * 2.4; return <mesh key={i} position={[Math.cos(a) * u * 0.16, 22.4 + Math.sin(a) * u * 0.16, -26 + u]}><sphereGeometry args={[0.16 + (i % 3) * 0.09, 6, 5]} /><meshBasicMaterial color={i % 2 ? "#fff" : "#a8e8ff"} /></mesh>; })}<pointLight position={[0, 25, -20]} intensity={260} distance={26} color="#c8ecff" /></> }; });
  // 7 chuva de polícia
  add(L[7], (lt) => ({ cam: glide(lt, 1.8, [0, 1.8, 9], [0, 2.0, 8], [0, 5, -5], [0, 3.2, -5], 60), node: <><City t={t} on={0} falta={FALTA} />{luz()}{Array.from({ length: 8 }, (_, i) => { const y = 17 + i * 1.9 - lt * 15, x = ((i * 47) % 13) - 6, z = -4 - (i % 3) * 2.2, ch = y < 0.2; return <group key={i} position={[x, Math.max(0.2, y), z]} rotation={ch ? [PI, 0, (i % 2 ? 0.2 : -0.2)] : [lt * 7 + i, 0, lt * 4 + i]}><C look={POL} pos={[0, ch ? -2.2 : -1.8, 0]} expr="shocked" armR={-2.6} armL={-2.6} walk={ch ? t * 9 + i : t * 14} /></group>; })}{teo([0, 0, 1.2], "shocked", { rotY: Math.sin(t * 5) * 0.6 })}</> }));
  // 8 minha rua / levantou o pé
  add(L[8], (lt) => ({ cam: glide(lt, 1.4, [1, 20, -8], [0.6, 20.5, -10], [0, 23.2, -28], [0, 23.2, -28], 42), node: <><City t={t} on={0} tree={false} falta={FALTA} />{luz([0, 20, -28], 30, 1.8)}<Giant pos={[0, 0, -30]} rotY={0.7 - 0.7 * smooth(lt, 0.2, 0.8)} tilt={[0.16 * smooth(lt, 0.5, 1.0), 0, 0]} expr="angry" t={t} /><pointLight position={[0, 22, -18]} intensity={300} distance={28} color="#a8e0ff" /></> }));
  const pe = (y: number, z = -6) => <><Foot p={[0, y, z]} r={[-0.12, 0, 0]} /><pointLight position={[0, y - 2, z + 4]} intensity={60} distance={14} color="#a8e0ff" /></>;
  add(W(8, "levantou"), (lt) => ({ cam: glide(lt, 1.3, [0, 0.9, 6.5], [0, 0.8, 5.5], [0, 6, -5], [0, 6.6, -5], 72), node: <><City t={t} on={0} falta={FALTA} tree={false} />{luz([0, 0, -5], 26, 1.4)}{pe(4 + 5 * smooth(lt, 0, 0.8))}{teo([0, 0, -1.6], "shocked", { rotY: PI })}</> }));
  // 9 força só à meia-noite
  add(L[9], (lt) => ({ sky: "#0e1840", cam: { ...glide(lt, 1.1, [0, 11, -11], [0.2, 11, -12.4], [12.2, 11, -17.6], [12.2, 11, -17.6], 20), pos: [8.0 + lt * 0.4, 10.8, -9.8 - lt * 0.8] as V3, look: [11.8, 10.8, -17.6] as V3, fov: 40 }, node: <><City t={t} on={0} falta={FALTA} />{luz([12, 0, -18], 24, 1.3)}<pointLight position={[10, 12, -13]} intensity={70} distance={14} color="#ffe0a8" /></> }));
  add(W(9, "só") > L[9] + 0.6 ? W(9, "só") : W(9, "chega"), (lt) => ({ cam: { ...cu(lt, 0.8, [0, 0, -2], 0.1, 0.95, 3.3, 34), roll: Math.sin(t * 30) * 0.006 }, node: <><City t={t} on={0} />{luz()}{teo([0, 0, -2], "shocked", { armR: -0.4, armL: -0.4 })}<pointLight position={[-1, 4, 2]} intensity={30} distance={10} color="#a8d8ff" /></> }));
  // 10 entrou na frente / de chinelo
  add(L[10], (lt) => ({ cam: glide(lt, 1.6, [2.6, 2.2, 6.6], [1.8, 1.9, 5.6], [0, 4.2, -5], [0, 4.4, -5], 66), node: <><City t={t} on={0} tree={false} />{luz([0, 0, -5], 26, 1.6)}{pe(8.4)}<Hero pos={[-5 + 5 * smooth(lt, 0, 0.7), 0, -4]} rotY={lt < 0.6 ? PI / 2 : PI} walk={lt < 0.65 ? t * 11 : null} idle={t} armR={lt > 0.7 ? -2.6 : 0} armL={lt > 0.7 ? -2.6 : 0} t={t} />{teo([-1.9, 0, -1.4], "shocked", { rotY: PI - 0.4 })}</> }));
  add(W(10, "chinelo") - 0.18, (lt) => ({ cam: glide(lt, 0.7, [1.7, 1.0, 0.0], [1.3, 0.9, -0.6], [0, 0.35, -3.8], [0, 0.3, -3.8], 42), node: <><City t={t} on={0} snow={false} tree={false} />{luz([0, 0, -4], 10, 1.7)}<Hero pos={[0, 0, -4]} rotY={0.25} idle={t} t={t} /><pointLight position={[1, 1.6, -1.6]} intensity={10} distance={6} color="#ffd8e8" /></> }));
  // 11 na minha rua não
  add(L[11], (lt) => ({ cam: { ...cu(lt, 0.7, [0, 0, -4], -0.12, 0.98, 3.35, 34), roll: shake(t, L[11] + 0.1, 0.03) }, node: <><City t={t} on={0} tree={false} />{luz()}<Hero pos={[0, 0, -4]} expr="angry" mouth={say(11)} idle={t} t={t} armR={-2.6} armL={-2.6} /><pointLight position={[1, 4, 0]} intensity={40} distance={10} color="#ffe0c0" /></> }));
  // 12 máscara caiu / cidade viu
  add(L[12], (lt) => ({ cam: glide(lt, 1.1, [0.3, 2.2, 3.4], [0.1, 1.9, 2.7], [0, 0.4, 0], [0, 0.0, 0], 46), node: <><City t={t} on={0} snow={false} tree={false} />{luz([0, 0, 0], 8, 1.7)}<MASK p={[0, 0.12 + 2.6 * (1 - smooth(lt, 0, 0.55)), 0]} r={[-1.3 * smooth(lt, 0.2, 0.6), 0, 2.4 * (1 - smooth(lt, 0, 0.6)) + 0.2]} s={1.5} /></> }));
  add(W(12, "cidade"), (lt) => ({ cam: glide(lt, 1.1, [-3, 3.2, 7.5], [-1.5, 3.2, 6.5], [0, 2.8, -3], [0, 2.8, -3], 48), node: <><City t={t} on={0} />{luz()}{povo(-3, "shocked", 6, null, -4.6, 1.8)}{teo([0.2, 0, 0], "worried")}<pointLight position={[0, 5, 3]} intensity={50} distance={16} color="#ffe0c0" /></> }));
  // 13 era a minha avó
  add(L[13], (lt) => ({ flash: Math.max(0, 0.5 - lt * 3), cam: cu(lt, 1.5, [0, 0, -4], 0.12, 1.12, 3.3, 34), node: <><City t={t} on={0} tree={false} />{luz()}<Hero pos={[0, 0, -4]} hood={false} expr="determined" idle={t} t={t} armR={-2.6} armL={-2.6} /><pointLight position={[1.2, 4.4, 0]} intensity={60} distance={11} color="#ffe0b0" /></> }));
  // 14 sem força / agulha de tricô
  const tremor = Math.sin(t * 40) * 0.03;
  add(L[14], (lt) => ({ cam: glide(lt, 1.3, [7.5, 1.8, 1.5], [6.6, 1.6, 0.6], [0, 2.6, -4.6], [0, 2.2, -4.6], 58), node: <><City t={t} on={0} tree={false} />{luz([0, 0, -5], 18, 1.7)}<Foot p={[0, 5.2 - 0.9 * smooth(lt, 0, 1.3) + tremor, -5]} /><Hero pos={[tremor, -0.7 * smooth(lt, 0.1, 1.3), -2.6]} rotY={0.5} hood={false} expr="cry" armR={-3} armL={-3} idle={t} t={t} /><pointLight position={[4, 4, 0]} intensity={60} distance={13} color="#ffe0c0" /></> }));
  add(W(14, "segurando"), (lt) => ({ cam: { ...glide(lt, 1.5, [2.2, 1.0, 2.4], [1.7, 1.0, 1.8], [-0.2, 4.4, -4], [-0.2, 4.2, -4], 64), roll: tremor * 0.4 }, node: <><City t={t} on={0} tree={false} />{luz([0, 0, -4], 18, 1.7)}<Foot p={[0, 6.0 + tremor * 2, -4.4]} /><Hero pos={[0, -0.7, -3.2]} rotY={0.15} hood={false} expr="angry" armR={-3.0} armL={-3.0} idle={t} t={t} /><Needle p={[-0.6 + tremor, 4.0, -3.4]} s={0.36} r={[0, 0, PI]} /><Glow p={[-0.6, 5.6, -3.2]} s={2.6 + Math.sin(t * 30)} c="#fff0b0" o={0.9} /><pointLight position={[1, 3, 0]} intensity={40} distance={10} color="#ffe0c0" /></> }));
  // 15 sino / meia-noite
  add(L[15], (lt) => ({ cam: glide(lt, 0.9, [7.5, 14.2, -8.5], [8.4, 15, -11], [12.8, 16.4, -20], [12.8, 16.4, -20], 48), node: <><City t={t} on={0} falta={0} tree={false} />{luz([12, 10, -18], 20, 1.7)}<group position={[13, 17.6, -20]}><Glow p={[0, -1, 2]} s={14 + Math.sin(t * 14) * 3} c="#ffd060" o={0.6} /></group><pointLight position={[10, 18, -14]} intensity={160} distance={18} color="#ffe0a0" /></> }));
  add(W(15, "meia-noite"), (lt) => ({ flash: Math.max(0, 0.9 - lt * 3.5), glow: "rgba(255,200,60,0.35)", cam: glide(lt, 1.1, [0, 1.6, 5.4], [0, 1.4, 6.8], [0, 3.4, -4], [0, 4.0, -4], 58), node: <><City t={t} on={0} tree={false} />{luz([0, 0, -4], 18, 1.7)}<Foot p={[0, 4.3 + 4 * smooth(lt, 0.05, 0.5), -5.5]} r={[-0.25 * smooth(lt, 0, 0.5), 0, 0]} /><Hero pos={[0, 0.3 * smooth(lt, 0, 0.4), -3]} hood={false} expr="determined" armR={-3} armL={-3} idle={t} t={t} aura={1.3 + 0.2 * Math.sin(t * 20)} />{[0, 1, 2].map((k) => { const r = 1 + ((lt * 1.6 + k * 0.33) % 1) * 9; return <mesh key={k} position={[0, 0.1, -3]} rotation={[-PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.35, 48]} /><meshBasicMaterial color="#ffd860" transparent opacity={0.7} toneMapped={false} /></mesh>; })}</> }));
  // 16 dedão / girou / três voltas na lua
  add(L[16], (lt) => ({ glow: "rgba(255,200,60,0.18)", cam: { ...glide(lt, 1.1, [9, 2.4, 4], [8, 3.2, 3], [0, 3, -4], [0, 4.4, -4], 60), roll: shake(t, L[16] + 0.5, 0.05) }, node: <><City t={t} on={0} tree={false} />{luz([0, 0, -4], 26, 1.7)}<Foot p={[0, 0.8 + 3.4 * smooth(lt, 0.4, 1.0), -6]} r={[-0.5 * smooth(lt, 0.4, 1.0), 0, 0]} /><Hero pos={[0, 0, -0.6]} rotY={PI} hood={false} armR={-1.7 - 0.6 * smooth(lt, 0.4, 1)} armL={-1.7 - 0.6 * smooth(lt, 0.4, 1)} idle={t} t={t} aura={1.1} /></> }));
  add(W(16, "girou"), (lt) => ({ glow: "rgba(255,200,60,0.2)", cam: { ...glide(lt, 0.8, [0, 12, 20], [0, 13.5, 22], [0, 3.4, -4], [0, 3.8, -4], 58), roll: Math.sin(t * 24) * 0.02 }, node: <><City t={t} on={0} tree={false} tower={false} lamps={false} />{luz([0, 0, -4], 34, 1.7)}<Hero pos={[0, 0, -4]} rotY={lt * 15} hood={false} armR={-1.6} armL={-1.6} expr="determined" idle={t} t={t} aura={1.1} /><group position={[0, 3, -4]} rotation={[0, lt * 15, 0]}><group position={[0, -0.6, 1.5]} rotation={[PI / 2 - 0.3, 0, 0]}><Giant pos={[0, 0, 0]} scale={1.9} expr="shocked" armR={-3} armL={-3} walk={t * 10} t={t} /></group></group>{[0, 1].map((k) => <mesh key={k} position={[0, 3.4 + k, -4]} rotation={[PI / 2, 0, lt * 15 + k]}><torusGeometry args={[6 + k * 2.4, 0.12, 6, 50, 3.6]} /><meshBasicMaterial color="#d8f4ff" transparent opacity={0.55} toneMapped={false} /></mesh>)}</> }));
  const VOL = W(16, "três") - 0.12;
  add(VOL, (lt) => { const d = Math.max(0.6, L[17] - VOL - 0.05), a = -(lt / d) * PI * 6 - 1.2; const pt = (q: number): V3 => [Math.cos(q) * 4.3, Math.cos(q + 0.6) * 2.2, Math.sin(q) * 5]; const p = pt(a); return { sky: "#080c2c", fog: [100, 600], cam: glide(lt, 1.6, [0, 3.4, 21], [0, 4.4, 23.5], [0, 0, 0], [0, 0, 0], 48), node: <><Stars /><ambientLight intensity={0.9} /><directionalLight position={[8, 8, 14]} intensity={1.7} /><BigMoon p={[0, 0, 0]} s={2.9} r={lt * 0.4} />{Array.from({ length: 22 }, (_, i) => { const q = pt(a + 0.09 * (i + 1)); return <mesh key={i} position={q}><sphereGeometry args={[0.36 * (1 - i / 24), 8, 6]} /><meshBasicMaterial color={i % 2 ? "#a8e8ff" : "#ffffff"} transparent opacity={0.85 - i / 28} toneMapped={false} /></mesh>; })}<group position={p} rotation={[t * 6, -a, t * 8]}><Giant pos={[0, -1.7, 0]} scale={0.85} expr="shocked" armR={-2.8} armL={-2.8} walk={t * 14} t={t} /></group></> }; });
  // 17 último soco / parou
  const caido = (ex: any, o: any = {}) => <Giant pos={[0 + (o.tr ?? 0), -9.6, -15]} scale={6} expr={ex} idle={t} t={t} {...o} />;
  add(L[17], (lt) => { const k = smooth(lt, 0, 0.75); return { glow: "rgba(255,200,60,0.18)", cam: glide(lt, 1.2, [10, 6, 6], [8, 8.5, 2], [0, 7, -9], [0, 9.4, -10], 58), node: <><City t={t} on={0} tree={false} />{luz([0, 0, -10], 30, 1.7)}{caido("worried")}<Hero pos={[0, 0.5 + 6.6 * k, 0 - 6.6 * k]} rotY={PI} hood={false} armR={-1.7} idle={t} t={t} aura={1.2} walk={0} /><pointLight position={[0, 12, -6]} intensity={250} distance={24} color="#c8ecff" /></> }; });
  add(W(17, "ela"), (lt) => ({ cam: cu(lt, 1.0, [0, 7, -6.6], 0.1, 1.0, 3.3, 34), node: <><City t={t} on={0} tree={false} />{luz([0, 7, -6], 14, 1.7)}<Hero pos={[0, 7, -6.6]} hood={false} expr={lt > 0.25 ? "worried" : "angry"} armR={-1.7 + 1.0 * smooth(lt, 0.3, 0.8)} idle={t} t={t} aura={0.5} walk={0} /><pointLight position={[1, 11, -3]} intensity={40} distance={10} color="#ffe0c0" /></> }));
  // 18 tremendo / de frio
  const tr = Math.sin(t * 55) * 0.09;
  add(L[18], (lt) => ({ cam: glide(lt, 1.2, [1.5, 3, 12], [1, 3.6, 10], [0, 6.4, -14], [0, 6.8, -14], 62), node: <><City t={t} on={0} tree={false} />{luz([0, 0, -12], 30, 1.7)}{caido("worried", { tr, armR: -0.9, armL: -0.9 })}<Hero pos={[-3.0, 0, -3]} rotY={2.7} hood={false} idle={t} t={t} />{teo([2.8, 0, -3], "shocked", { rotY: PI + 0.4 })}<pointLight position={[0, 13, -6]} intensity={260} distance={26} color="#c8ecff" /></> }));
  add(W(18, "de"), (lt) => ({ cam: glide(lt, 1.0, [1.5, 10.6, 0.5], [1.0, 10.6, -1.5], [0, 10.4, -13], [0, 10.4, -13], 38), node: <><City t={t} on={0} tree={false} />{luz([0, 8, -13], 20, 1.8)}{caido("cry", { tr: tr * 0.8, armR: -1.2, armL: -1.2 })}<pointLight position={[2, 13, -6]} intensity={160} distance={18} color="#c8ecff" /></> }));
  // 19 fala do gigante
  add(L[19], (lt) => ({ cam: glide(lt, 2.0, [-1.4, 10.4, -1.2], [-0.6, 10.4, -3.0], [0, 10.4, -13], [0, 10.4, -13], 38), node: <><City t={t} on={0} tree={false} />{luz([0, 8, -13], 20, 1.8)}{caido("worried", { mouth: say(19), armR: -0.5, armL: -0.5 })}<pointLight position={[-2, 13, -6]} intensity={160} distance={18} color="#ffe8d0" /></> }));
  // 20 suspirou / sentou
  add(L[20], (lt) => ({ cam: cu(lt, 0.9, [-1, 0, -3], 0.1, 1.05, 3.3, 34), node: <><City t={t} on={0} tree={false} />{luz()}<Hero pos={[-1, 0, -3]} hood={false} expr={lt > 0.35 ? "smile" : "neutral"} idle={t} t={t} /><pointLight position={[0.5, 4.5, 1]} intensity={45} distance={11} color="#ffe0b0" /></> }));
  add(W(20, "sentou"), (lt) => ({ cam: glide(lt, 0.9, [4, 3, 8], [3.4, 3, 7], [0, 5, -10], [0, 5, -10], 62), node: <><City t={t} on={0} tree={false} />{luz([0, 0, -10], 30, 1.7)}{caido("worried")}<Hero pos={[-1, -1.25 * smooth(lt, 0.05, 0.4), -1]} hood={false} walk={0} expr="smile" armR={-1.3} armL={-1.3} t={t} /><pointLight position={[0, 6, 3]} intensity={70} distance={16} color="#ffe0b0" /></> }));
  // 21 tricô / touca do tamanho de um prédio
  add(L[21], (lt) => ({ glow: "rgba(255,200,60,0.2)", cam: { ...cu(lt, 1.4, [0, -1.2, -1], 0.2, 1.2, 3.2, 40), roll: Math.sin(t * 40) * 0.006 }, node: <><City t={t} on={0} tree={false} snow={false} />{luz()}<Hero pos={[0, -1.2, -1]} hood={false} walk={0} expr="determined" armR={-1.35 + Math.sin(t * 60) * 0.16} armL={-1.35 - Math.sin(t * 60) * 0.16} t={t} aura={1.1} />{[-1, 1].map((k) => <Needle key={k} p={[k * 0.45, 1.75 + Math.sin(t * 60 + k) * 0.12, 0.9]} s={0.13} r={[0.3, 0, k * 0.7 + PI]} />)}<Touca p={[0, 1.0, 1.0]} s={0.7} k={0.3 + ((t * 2.4) % 1) * 0.7} /></> }));
  add(W(21, "tricotar"), (lt) => ({ glow: "rgba(255,200,60,0.15)", cam: glide(lt, 1.9, [2, 2.4, 14], [3, 4.6, 20], [0, 3.6, -5], [0, 6.4, -5], 58), node: <><City t={t} on={0} tree={false} />{luz([0, 0, -5], 30, 1.7)}<Touca p={[0.6, 0, -8]} s={7} k={0.15 + 0.85 * smooth(lt, 0, 1.3)} /><Hero pos={[-3.0, 0, 2]} rotY={0.7} hood={false} expr="happy" armR={-1.5 + Math.sin(t * 60) * 0.3} armL={-1.5 - Math.sin(t * 60) * 0.3} idle={t} t={t} aura={1} />{teo([3.6, 0, 2], "happy", { rotY: -0.5, armR: -2.7 })}<pointLight position={[0, 8, 6]} intensity={200} distance={26} color="#ffe0b0" /></> }));
  // 22 chorou / luzes
  add(L[22], (lt) => ({ cam: glide(lt, 1.4, [1.2, 10.8, 1.5], [0.6, 11, -0.5], [0, 10.9, -13], [0, 11.1, -13], 42), node: <><City t={t} on={0} tree={false} />{luz([0, 8, -13], 20, 1.9)}{caido("cry", { hat: true, tears: 1 })}<pointLight position={[1, 14, -5]} intensity={240} distance={20} color="#ffe8d0" /></> }));
  const AC = W(22, "cada");
  add(AC, (lt) => ({ cam: glide(lt, 2.6, [0, 7, 22], [0, 10, 26], [0, 6, -12], [0, 8, -12], 60), node: <><City t={t} on={(i) => smooth(lt, 0.05 + ((i * 5) % 14) * 0.07, 0.25 + ((i * 5) % 14) * 0.07)} falta={0} tower />{luz([0, 0, -10], 34, 1.3)}<pointLight position={[-4, 20, -14]} intensity={700} distance={34} color="#ffe8d0" /><Giant pos={[-6.5, 0, -30]} scale={5.6} hat tears={1} expr="happy" armR={-2.8 + Math.sin(t * 6) * 0.25} idle={t} t={t} />{povo(4, "happy", 9, null, -8, 2)}{lt < 1.8 && Array.from({ length: 14 }, (_, i) => { const u = lt * 1.5 - i * 0.12; return u > 0 && u < 1 ? <group key={i} position={[-8.5 + (((i * 5) % 14) / 14 * 24 - 4) * u, 19 * (1 - u * u), -26 + 20 * u]}><mesh><sphereGeometry args={[0.3, 8, 6]} /><meshBasicMaterial color="#c8f4ff" toneMapped={false} /></mesh><Glow p={[0, 0, 0]} s={2.4} c="#8ae0ff" o={0.9} /></group> : null; })}</> }));
  // 23 a força acabou / nem consegue
  add(L[23], (lt) => ({ sky: "#0e1840", fog: [40, 200], cam: glide(lt, 1.8, [2.0, 3.6, 7.6], [1.0, 3.4, 6.6], [-0.4, 2.7, -1], [-0.7, 2.7, -1], 46), node: <><Room t={t} />{poltrona("smile", false)}{teo([1.5, 0, -0.8], "smile", { rotY: -0.7 })}<Needle p={[-1.0, 2.55, 0.95]} s={0.16} r={[0, 0, 0.1]} /></> }));
  add(W(23, "ela"), (lt) => ({ sky: "#0e1840", fog: [40, 200], cam: cu(lt, 1.2, [-1.4, -0.35, -0.75], 0.12, 0.95, 3.3, 36), node: <><Room t={t} />{poltrona("worried", false)}</> }));
  add(W(23, "passar"), (lt) => { const f = lt * 3, h = Math.abs(((f % 2) + 2) % 2 - 1); return { sky: WARM, fog: [30, 90], cam: glide(lt, 1.4, [0, 0, 9.5], [0, 0.1, 8.4], [0, 0, 0], [0, 0.2, 0], 40), node: macro(-0.75 + h * 1.5, 0.5 + (Math.floor(f / 2) % 2 ? 1.2 : -1.25), lt) }; });
  // 24 dedo gigante pela janela
  const cara = (ex: any) => <><Giant pos={[1.3, 3.2 - 3.35 * 2.7, -8.2]} scale={2.7} expr={ex} hat idle={t} t={t} /><pointLight position={[1.6, 4, -4.4]} intensity={26} distance={8} color="#ffe0b0" /><SnowFall t={t} c={[1.6, -4, -10]} box={[16, 16, 8]} n={120} /></>;
  const dedo = (k: number) => <group position={[4.3 - 2.9 * k, 1.95 + 0.25 * k, -5.6 + 3.6 * k]} rotation={[0, -0.68, 0]}><mesh rotation={[PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.4, 5, 10, 20]} /><meshStandardMaterial color="#8ad0f8" roughness={0.45} emissive="#2a80c0" emissiveIntensity={0.25} /></mesh><mesh position={[0, 0.27, 2.62]} rotation={[-0.5, 0, 0]}><boxGeometry args={[0.44, 0.1, 0.5]} /><meshStandardMaterial color="#f0fbff" /></mesh></group>;
  add(L[24], (lt) => ({ sky: "#0e1840", fog: [40, 200], cam: glide(lt, 1.7, [0.3, 3.6, 10.4], [0.5, 3.4, 8.2], [0.2, 2.9, -2], [0.4, 2.9, -2.6], 48), node: <><Room t={t} />{cara("smile")}{dedo(smooth(lt, 0.2, 1.3))}{poltrona(lt > 0.6 ? "shocked" : "worried", false)}{teo([2.85, 0, -1.9], "shocked", { rotY: -0.8 })}</> }));
  // 25 acerta de primeira + final
  add(L[25], (lt) => { const k = smooth(lt, 0.1, 0.55); return { sky: WARM, fog: [30, 90], flash: lt > 0.5 && lt < 0.62 ? 0.35 : 0, cam: glide(lt, 1.0, [0, 0, 9.2], [0, 0.2, 8.2], [0, 0.2, 0], [0, 0.4, 0], 40), node: <>{macro(1.0 - 3.6 * k, 0.5, lt)}<mesh position={[4.6 - 2.3 * k, -0.35, 0.1]} rotation={[0, 0, PI / 2 - 0.12]}><capsuleGeometry args={[0.8, 4, 10, 24]} /><meshStandardMaterial color="#7ac8f4" roughness={0.5} /></mesh>{lt > 0.5 && <Glow p={[-0.7, 0.5, 0.6]} s={7 * (1 - smooth(lt, 0.5, 1.2))} c="#ffe890" o={0.9} />}</> }; });
  add(L[25] + 1.0, (lt) => ({ sky: "#0e1840", fog: [40, 200], cam: glide(lt, 1.6, [0.5, 3.4, 8.4], [0.3, 3.5, 10.6], [0.3, 3.0, -2], [0.2, 3.0, -2], 48), node: <><Room t={t} />{cara("happy")}{poltrona("happy", false, { armR: -2.5, armL: -2.5 })}{teo([2.85, 0, -1.9], "happy", { rotY: -0.5, armR: -2.8 + Math.sin(t * 9) * 0.2, bob: Math.abs(Math.sin(t * 8)) * 0.2 })}</> }));
  list.sort((a, b) => a[0] - b[0]);
  let cur = list[0]; for (const s of list) if (t >= s[0]) cur = s;
  return cur[1](t - cur[0]);
}

const HOT = /heroína|forte|força|noite|natal|lua|mão|linha|agulha|gigante|gelo|polícia|céu|pé|meia-noite|chinelo|rua|máscara|avó|tricô|sino|dedão|voltas|soco|festa|neve|touca|prédio|luz|lágrima|dedo|janela|primeira|minuto/i;
const DANGER = /apagou|gigante|frio|chorou|nenhuma|espirrou|tremendo/i;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1; for (let i = 0; i < WORDS.length; i++) if (t >= WORDS[i].s) idx = i;
  if (idx < 0) return null;
  const w = WORDS[idx], nx = WORDS[idx + 1], lineEnd = (L[w.line + 1] ?? TOTAL - 0.5) - 0.05;
  if (t >= (nx && nx.line === w.line ? nx.s : Math.min(lineEnd, w.s + 0.9))) return null;
  const txt = w.w.replace(/[,.:;!?…]+$/, ""), pop = 1 + 0.2 * (1 - smooth(t, w.s, w.s + 0.1));
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 600 }}><div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: txt.length > 11 ? 112 : 138, color: DANGER.test(txt) ? "#ff3b30" : HOT.test(txt) ? "#ffd400" : "white", WebkitTextStroke: "20px #000", paintOrder: "stroke fill", textTransform: "uppercase", transform: `scale(${pop})` }}>{txt}</div></AbsoluteFill>;
};
// barra de FORÇA: a piada visual que volta (100% / 0%)
const HUDS: { a: number; b: number; txt: string; f?: number }[] = [
  { a: L[1] + 0.2, b: L[2], txt: "FORÇA", f: 1 }, { a: L[2] + 0.25, b: W(2, "passar"), txt: "FORÇA", f: 0.02 },
  { a: W(6, "espirrou"), b: L[7], txt: "ATCHIM!!!" }, { a: L[14], b: W(14, "segurando"), txt: "FORÇA", f: 0.02 },
  { a: W(15, "meia-noite"), b: L[16] + 0.6, txt: "FORÇA", f: 1 }, { a: W(16, "três"), b: L[17], txt: "VOLTAS" }, { a: L[23] + 0.2, b: W(23, "passar"), txt: "FORÇA", f: 0.02 },
];
const Hud: React.FC<{ t: number }> = ({ t }) => {
  const h = HUDS.find((x) => t >= x.a && t < x.b); const s = h ? t - h.a : 0;
  const box: React.CSSProperties = { marginTop: 190, fontFamily: "Montserrat", fontWeight: 900, color: "#fff", background: "rgba(10,12,30,0.82)", border: "7px solid #fff", borderRadius: 26, padding: "14px 34px", fontSize: 62, transform: `scale(${1 + 0.3 * (1 - smooth(s, 0, 0.14))})`, textAlign: "center" };
  if (h?.f !== undefined) { const k = h.f > 0.5 ? smooth(s, 0, 0.5) : 1 - (1 - h.f) * smooth(s, 0, 0.6); const col = h.f > 0.5 ? "#ffd23a" : "#ff3b30"; return <AbsoluteFill style={{ alignItems: "center" }}><div style={{ ...box, borderColor: col }}>FORÇA {Math.round(k * 100) < 3 ? 0 : Math.round(k * 100)}%<div style={{ width: 560, height: 34, background: "#2a2e4a", borderRadius: 17, marginTop: 10, overflow: "hidden" }}><div style={{ width: `${k * 100}%`, height: "100%", background: col }} /></div></div></AbsoluteFill>; }
  if (h) { const n = h.txt === "VOLTAS" ? `VOLTA ${Math.min(3, 1 + Math.floor((s / Math.max(0.1, h.b - h.a - 0.1)) * 3))}` : h.txt; return <AbsoluteFill style={{ alignItems: "center" }}><div style={{ ...box, fontSize: 92, color: "#ffd23a", borderColor: "#ffd23a" }}>{n}</div></AbsoluteFill>; }
  if (t > L[8] && t < L[13]) { const f = Math.max(1, Math.ceil(12 * (1 - (t - L[8]) / (L[15] - L[8])))); return <AbsoluteFill style={{ alignItems: "center" }}><div style={{ ...box, transform: "none", borderColor: "#7ad0ff", fontSize: 72 }}>23:59:{60 - f}</div></AbsoluteFill>; }
  return null;
};
export const Natal: React.FC = () => {
  const frame = useCurrentFrame(); const { width, height } = useVideoConfig(); const t = frame / 30;
  const s = shotAt(t, (amp as number[])[frame] ?? 0);
  let p = 0, h = 0, sh = 0;
  for (const [b, g] of (edit as any).beats as [number, number][]) if (t >= b - 0.01 && t < b + 0.4) p = Math.max(p, g * Math.exp(-(t - b) / 0.09));
  for (const b of (edit as any).hits as number[]) if (t >= b - 0.01 && t < b + 0.6) { h = Math.max(h, Math.exp(-(t - b) / 0.07)); sh = Math.exp(-(t - b) / 0.16); }
  return (
    <AbsoluteFill style={{ background: "black", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 95) * 9 * sh}px, ${Math.cos(t * 83) * 9 * sh}px) scale(${1 + 0.03 * p + 0.08 * h + 0.02 * sh})` }}>
        <ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}><Sky c={s.sky} fog={s.fog} /><CamRig cam={s.cam} />{s.node}</ThreeCanvas>
        {s.glow && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 40%, ${s.glow} 100%)` }} />}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(4,6,30,0.35) 100%)" }} />
      </AbsoluteFill>
      <Hud t={t} /><Caption t={t} />
      {(s.flash ?? 0) + (t > 0.2 ? h * 0.35 : 0) > 0.02 && <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, (s.flash ?? 0) + (t > 0.2 ? h * 0.35 : 0))})` }} />}
    </AbsoluteFill>
  );
};
export const NatalCapa: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
      <Sky c={NIGHT} fog={[60, 400]} /><CamRig cam={{ pos: [1.0, 2.2, 5.6], look: [0, 4.6, -4], fov: 62 }} /><City t={1} tree={false} moon={false} />
      <Sun at={[0, 0, -5]} c="#cfdcff" i={1.5} hemi={["#a8c0ff", "#6a78b0", 1.35]} span={24} /><Hero pos={[0, 0, -2.6]} rotY={0.1} expr="smug" armR={-3.05} idle={1} t={1} aura={0.9} /><BigMoon p={[-0.6, 9.4, -4]} s={4.4} r={0.6} /><pointLight position={[1, 5, 2]} intensity={90} distance={20} color="#ffe6a8" />
    </ThreeCanvas>
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}><div style={{ fontFamily: "Montserrat", fontWeight: 900, textAlign: "center", WebkitTextStroke: "20px #000", paintOrder: "stroke fill", lineHeight: 1 }}><div style={{ fontSize: 108, color: "#fff" }}>A HEROÍNA DE</div><div style={{ fontSize: 158, color: "#ffd23a" }}>UMA NOITE</div></div></AbsoluteFill>
  </AbsoluteFill>
);
