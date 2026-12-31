// "Esse ano eu vou dormir cedo" (1/1/2027, pedido do dono: meme da figurinha "RESENHA", o cachorro dançando). História original; a música mostra em imagem o que ela conta.
// Promessa de Ano-Novo → 3h, o cachorro liga → arranca o Téo de casa com cama e tudo → resenha na laje → "Cedinho, mãe. Seis da manhã."
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { TEO_R6, CharR6 } from "../CharR6";
import T from "./resenha_timing.json";
import { Cam, smooth, lerp, glide, B, Cyl, Glow, Sky, CamRig, Label } from "./trem_parts";
import { Sun } from "./divida_parts";
import { V3, h01, hr, shk, Txt, Puffs, Estrelas } from "./Grito";
import { pop } from "./Pneu";

const PI = Math.PI, { s: S, d: D, BT, PH, N0, TOCA, M1, M2, E } = T;
export const RESENHA_FRAMES = Math.round(T.total * 30);
type CP = Partial<React.ComponentProps<typeof CharR6>> & { pos: V3 };
const say = (t: number, k: keyof typeof S) => (t > S[k] && t < S[k] + D[k] ? 0.4 + 0.35 * Math.sin((t - S[k]) * 26) : 0);
const fr1 = (b: number) => ((b % 1) + 1) % 1, kick = (b: number) => Math.pow(1 - fr1(b / 2), 3);
const zoomB = (c: Cam, b: number, a = 1.6): Cam => ({ ...c, fov: c.fov - a * kick(b) });

// ================= personagens =================
/** touca de dormir + máscara (m = 1 nos olhos, 0 na testa). A roupa e o corpo do Téo não mudam. */
const Teo: React.FC<CP & { m?: number }> = ({ m = 0, ...o }) => <CharR6 look={TEO_R6} lamp={false} flatSkin {...o} headKids={<group>
  <B s={[1.22, 0.36, 1.24]} p={[0, 0.5, 0]} c="#f4f4ff" /><B s={[1.06, 0.36, 1.06]} p={[0, 0.8, 0]} c="#4a7af0" /><B s={[0.74, 0.34, 0.74]} p={[0.12, 1.08, 0]} c="#4a7af0" r={[0, 0, -0.25]} /><B s={[0.36, 0.5, 0.36]} p={[0.52, 1.1, 0]} c="#4a7af0" r={[0, 0, -1.0]} /><mesh position={[0.84, 0.9, 0]}><sphereGeometry args={[0.17, 14, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
  <B s={[0.94, 0.27, 0.14]} p={[0, lerp(0.42, 0.07, m), lerp(0.62, 0.49, m)]} c="#7a4ad8" />{[-1, 1].map((k) => <B key={k} s={[0.26, 0.05, 0.03]} p={[k * 0.21, lerp(0.41, 0.05, m), lerp(0.7, 0.57, m)]} c="#1a1030" />)}
</group>} />;

const CARA = { c: "#dc9a48", p: "#d08a3a", b: "#f6e2c0", o: "#a8642a" }, CAES = [{ c: "#3a2e2a", p: "#c98a48", b: "#dcb27a" }, { c: "#f4f0e8", p: "#c8b8a0", b: "#ffffff" }, { c: "#8a5a34", p: "#e8c898", b: "#d8a870" }, { c: "#8d95a8", p: "#e4e8f0", b: "#d0d6e0" }, { c: "#e8c878", p: "#fff0c8", b: "#fff0c8" }, { c: "#5a3a2a", p: "#c98a48", b: "#c98a48" }];
type Pel = { c: string; p: string; b: string; o?: string };
/** O caramelo de óculos escuros (cores, orelhas, óculos e língua da ficha Caramelo de Grito.tsx, que o público gostou no "Fala A"): em pé, rebolando, com as patas da frente cruzando na barriga. ph: "liga" = patinha no telefone; "volante" = dirigindo. */
const Dog: React.FC<{ p: V3; b: number; s?: number; rotY?: number; k?: Pel; danca?: boolean; pose?: "liga" | "volante"; fala?: number; coleira?: string; corte?: boolean }> = ({ p, b, s = 1, rotY = 0, k = CARA, danca = true, pose, fala = 0, coleira = "#e8302a", corte }) => {
  const w = danca ? Math.sin(PI * b) : 0, a = danca ? Math.abs(Math.sin(PI * b)) : 0, pe = danca ? Math.max(0, Math.sin(PI * b)) : 0, pd = danca ? Math.max(0, -Math.sin(PI * b)) : 0, y = 1.02 + 0.1 * a;
  return <group position={p} rotation={[0, rotY + w * 0.16, 0]} scale={s}>
    {!corte && [-1, 1].map((q) => { const up = q < 0 ? pe : pd; return <group key={q} position={[q * 0.34 + w * 0.12, y, 0]} rotation={[-0.75 * up, 0, q * 0.12 - w * 0.12]}><B s={[0.5, 0.62, 0.56]} p={[0, -0.25, 0]} c={k.c} /><group position={[0, -0.52, 0]} rotation={[1.0 * up, 0, 0]}><B s={[0.36, 0.5, 0.36]} p={[0, -0.2, 0]} c={k.p} /><B s={[0.42, 0.2, 0.66]} p={[0, -0.41, 0.14]} c={k.p} /></group></group>; })}
    <group position={[w * 0.16, y, 0]} rotation={[0, 0, -w * 0.1]}>
      <B s={[1.24, 0.75, 0.9]} p={[0, 0.3, 0]} c={k.c} /><B s={[1.1, 0.95, 0.82]} p={[-w * 0.08, 1.02, 0]} c={k.c} /><B s={[0.72, 1.35, 0.06]} p={[0, 0.72, 0.46]} c={k.b} />
      <group position={[0, 0.35, -0.45]} rotation={[-0.9, 0, danca ? Math.sin(PI * b * 2) * 0.7 : 0.2]}><B s={[0.2, 0.95, 0.2]} p={[0, 0.45, 0]} c={k.c} /></group>
      <B s={[0.98, 0.17, 0.88]} p={[0, 1.5, 0]} c={coleira} /><mesh position={[0, 1.4, 0.5]}><sphereGeometry args={[0.11, 12, 10]} /><meshStandardMaterial color="#ffd34a" metalness={0.5} roughness={0.3} /></mesh>
      {/* patas da frente */}
      {[-1, 1].map((q) => { const cr = danca ? 0.5 + 0.5 * Math.sin(PI * b + (q > 0 ? 0 : PI)) : 0;
        if (pose === "liga" && q > 0) return <group key={q}><B s={[0.34, 0.8, 0.36]} p={[0.86, 1.28, 0.3]} r={[0, 0, -0.75]} c={k.c} /><B s={[0.3, 0.8, 0.34]} p={[1.0, 1.72, 0.42]} r={[0, 0, 0.28]} c={k.p} /><B s={[0.14, 0.95, 0.46]} p={[0.8, 2.1, 0.42]} r={[0, 0, 0.08]} c="#15151d" /><B s={[0.34, 0.24, 0.4]} p={[0.95, 2.1, 0.42]} c={k.p} /></group>;
        if (pose === "volante") return <group key={q} position={[q * 0.5, 1.2, 0.35]} rotation={[-1.25, 0, -q * 0.25]}><B s={[0.3, 0.55, 0.34]} p={[0, -0.0, 0]} c={k.c} /><B s={[0.28, 0.6, 0.32]} p={[0, 0.5, 0]} c={k.p} /></group>;
        return <group key={q} position={[q * 0.58, 1.22, 0.32]} rotation={[-0.25, 0, -q * lerp(0.35, 1.3, cr)]}><B s={[0.32, 0.6, 0.36]} p={[0, -0.24, 0]} c={k.c} /><group position={[0, -0.5, 0.05]} rotation={[-0.25, 0, -q * (0.35 + 0.5 * cr)]}><B s={[0.28, 0.6, 0.32]} p={[0, -0.24, 0.02]} c={k.p} /><B s={[0.33, 0.22, 0.38]} p={[0, -0.56, 0.04]} c={k.p} /></group></group>; })}
      {/* cabeça */}
      <group position={[-w * 0.1, 2.02, 0.1]} rotation={[-0.08 + 0.08 * a, 0, w * 0.16]}><B s={[1.06, 0.9, 0.88]} p={[0, 0, 0]} c={k.c} />{k.o ? <>{[-1, 1].map((q) => <group key={q} position={[q * 0.54, 0.34, -0.08]} rotation={[0, 0, q * (0.16 + 0.55 * a)]}><B s={[0.2, 0.68, 0.36]} p={[q * 0.06, -0.3, 0]} c={k.o!} /></group>)}<B s={[1.0, 0.3, 0.1]} p={[0, 0.14, 0.48]} c="#111118" rough={0.1} metal={0.3} />{[-1, 1].map((q) => <group key={q}><B s={[0.06, 0.1, 0.8]} p={[q * 0.54, 0.18, 0.1]} c="#111118" rough={0.1} metal={0.3} /><B s={[0.2, 0.05, 0.02]} p={[q * 0.26 - 0.06, 0.2, 0.54]} r={[0, 0, 0.5]} c="#8a9ab8" /></group>)}</> : [-1, 1].map((q) => <group key={q}><B s={[0.3, 0.5, 0.16]} p={[q * 0.46, 0.52 - 0.05 * a, -0.05]} r={[0, 0, -q * (0.3 + 0.25 * a)]} c={k.c} /><mesh position={[q * 0.25, 0.12, 0.45]} scale={[1, 1.15, 0.35]}><sphereGeometry args={[0.15, 16, 12]} /><meshStandardMaterial color="#fff" /></mesh><mesh position={[q * 0.24, 0.12, 0.5]} scale={[1, 1.15, 0.35]}><sphereGeometry args={[0.1, 14, 10]} /><meshBasicMaterial color="#1a1016" /></mesh></group>)}
        <B s={[0.62, 0.32, 0.5]} p={[0, -0.13, 0.6]} c={k.b} /><B s={[0.24, 0.16, 0.12]} p={[0, 0.0, 0.87]} c="#120c0c" />{k.o && <B s={[0.24, 0.36, 0.06]} p={[0.08, -0.5, 0.84]} r={[0.35 + 0.25 * w, 0, 0]} c="#ee7a8a" />}
        <group position={[0, -0.28, 0.4]} rotation={[0.28 + fala * 0.5, 0, 0]}><B s={[0.56, 0.12, 0.44]} p={[0, -0.05, 0.2]} c={k.b} /><B s={[0.46, 0.04, 0.36]} p={[0, 0.02, 0.2]} c="#fff" /><B s={[0.28, 0.07, 0.42]} p={[0, 0.05, 0.27]} c="#f0788c" /></group></group>
    </group></group>;
};

// ================= quarto =================
const Cama: React.FC<{ children?: React.ReactNode; p?: V3; rotY?: number; r?: V3 }> = ({ children, p = [0, 0, 0], rotY = 0, r }) => <group position={p} rotation={r ?? [0, rotY, 0]}>
  <B s={[4.0, 0.5, 5.4]} p={[0, 0.55, 0]} c="#8a5228" /><B s={[4.2, 2.6, 0.3]} p={[0, 1.5, -2.75]} c="#a5652f" /><B s={[3.5, 1.7, 0.1]} p={[0, 1.7, -2.58]} c="#c07a3c" /><B s={[4.2, 1.1, 0.3]} p={[0, 0.85, 2.75]} c="#a5652f" />
  {[-1.8, 1.8].map((x) => [-2.5, 2.5].map((z) => <B key={x + "" + z} s={[0.3, 0.4, 0.3]} p={[x, 0.2, z]} c="#6a3c1c" />))}
  <B s={[3.7, 0.5, 5.1]} p={[0, 1.02, 0]} c="#fff" /><B s={[2.4, 0.9, 0.5]} p={[0, 1.7, -2.3]} c="#f4f8ff" r={[-0.2, 0, 0]} />
  <B s={[3.86, 0.62, 3.9]} p={[0, 1.42, 0.7]} c="#3f8ae0" /><B s={[3.9, 0.66, 0.5]} p={[0, 1.43, -1.15]} c="#e8f2ff" />{[-1.2, 0, 1.2].map((x) => [0.2, 1.7].map((z) => <mesh key={x + "" + z} position={[x, 1.74, z]} rotation={[-PI / 2, 0, h01(x * 3 + z) * 3]}><circleGeometry args={[0.24, 5]} /><meshStandardMaterial color="#ffd84a" /></mesh>))}
  {children}</group>;
const NaCama: React.FC<Partial<CP> & { m?: number }> = (o) => { const p = o.pos ?? [0, 0.3, -1.75]; return <><Teo sit={1} {...o} pos={p} /><B s={[1.9, 0.75, 1.9]} p={[p[0], p[1] + 1.52, p[2] + 1.42]} c="#3f8ae0" /><B s={[1.94, 0.78, 0.3]} p={[p[0], p[1] + 1.53, p[2] + 0.62]} c="#e8f2ff" /></>; };
const hora = (t: number) => (t < N0 ? "21:00" : t < N0 + 0.45 ? `${["22", "23", "00", "01", "02", "02"][Math.min(5, Math.floor((t - N0) / 0.075))]}:${["10", "35", "12", "40", "15", "50"][Math.min(5, Math.floor((t - N0) / 0.075))]}` : "03:00");
const Quarto: React.FC<{ noite?: boolean; txt: string; cor?: string; tel?: number; t: number; cama?: React.ReactNode; porta?: number; vento?: number }> = ({ noite, txt, cor = "#ff4a4a", tel = 0, t, cama, porta = 0, vento = 0 }) => <group>
  <B s={[13, 0.2, 13]} p={[0, -0.1, 1]} c="#b87a48" cast={false} />{Array.from({ length: 9 }, (_, i) => <B key={i} s={[0.05, 0.02, 13]} p={[-5.6 + i * 1.4, 0.01, 1]} c="#8a5630" cast={false} />)}
  <B s={[13, 9, 0.3]} p={[0, 4.5, -3.4]} c="#6fb4d8" cast={false} /><B s={[13, 0.5, 0.36]} p={[0, 0.25, -3.38]} c="#fff" cast={false} />{Array.from({ length: 9 }, (_, i) => <B key={i} s={[0.5, 9, 0.02]} p={[-6 + i * 1.5, 4.5, -3.24]} c="#7ec2e4" cast={false} />)}
  {[-1, 1].map((k) => <B key={k} s={[0.3, 9, 13]} p={[k * 6.4, 4.5, 1]} c="#5fa4ca" cast={false} />)}
  {/* janela */}
  <group position={[-3.7, 5.2, -3.2]}><B s={[2.9, 2.9, 0.12]} p={[0, 0, 0]} c="#fff" /><mesh position={[0, 0, 0.07]}><planeGeometry args={[2.5, 2.5]} /><meshBasicMaterial color={noite ? "#141c4a" : "#ffd9a0"} toneMapped={false} /></mesh>{noite ? <mesh position={[0.5, 0.5, 0.08]}><circleGeometry args={[0.36, 24]} /><meshBasicMaterial color="#fff2c0" toneMapped={false} /></mesh> : <mesh position={[-0.2, -0.6, 0.08]}><circleGeometry args={[0.55, 24]} /><meshBasicMaterial color="#fff6d0" toneMapped={false} /></mesh>}<B s={[0.12, 2.6, 0.1]} p={[0, 0, 0.1]} c="#fff" /><B s={[2.6, 0.12, 0.1]} p={[0, 0, 0.1]} c="#fff" />{[-1, 1].map((k) => <B key={k} s={[0.6, 3.2, 0.2]} p={[k * 1.65, -0.05, 0.2]} c="#ff8a4a" />)}</group>
  {/* cartaz da promessa */}
  <Label p={[0, 5.75, -3.2]} txt="DORMIR CEDO" bg="#fff6d8" fg="#e8302a" s={[3.0, 1.15]} rot={[0, 0, -0.03]} /><Label p={[0, 6.75, -3.2]} txt="META 2027" bg="#2f4f8f" fg="#fff" s={[2.4, 0.75]} rot={[0, 0, 0.02]} />
  {/* criado-mudo com relógio e celular */}
  <group position={[3.4, 0, -2.0]}><B s={[1.7, 1.9, 1.5]} p={[0, 0.95, 0]} c="#a5652f" /><B s={[1.3, 0.6, 0.06]} p={[0, 1.3, 0.77]} c="#c07a3c" /><mesh position={[0, 1.3, 0.85]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#ffd34a" /></mesh><B s={[1.66, 0.86, 0.5]} p={[0, 2.4, 0]} c="#1c1c26" /><Label p={[0, 2.4, 0.27]} txt={txt} bg="#120a10" fg={cor} s={[1.5, 0.68]} glow /></group>
  {/* porta */}
  <group position={[4.4, 0, -3.15]}>{porta > 0 && <><B s={[2.3, 5.2, 0.1]} p={[0, 2.6, 0]} c="#fff" /><mesh position={[0, 2.5, 0.07]}><planeGeometry args={[1.9, 4.8]} /><meshBasicMaterial color="#ffe2a8" toneMapped={false} /></mesh></>}</group>
  {cama}{vento > 0 && Array.from({ length: 16 }, (_, i) => { const q = (t * 1.3 + h01(i)) % 1, a = i * 2.4; return <B key={i} s={[0.4, 0.4, 0.4]} p={[Math.cos(a + t * 2) * (2 + q * 3), 1.6 + Math.sin(q * PI) * 4, Math.sin(a) * 2.4]} r={[t * 6 + i, t * 4, i]} c={["#fff", "#ffd84a", "#ff6a8a", "#3f8ae0"][i % 4]} />; })}
</group>;
const LuzDia = <Sun at={[0, 1, 0]} span={12} c="#fff0d0" i={2.3} hemi={["#fff4e4", "#a88868", 1.5]} />;
const LuzNoite: React.FC<{ tel?: number }> = ({ tel = 0 }) => <><Sun at={[0, 1, 0]} span={12} c="#9ab4ff" i={1.35} hemi={["#8ea4f0", "#4a4470", 1.25]} /><pointLight position={[2.6, 3.2, 1]} intensity={8 + 8 * tel} distance={9} color={tel ? "#dce8ff" : "#ff9a8a"} /><pointLight position={[0.6, 5.2, 6]} intensity={tel ? 45 : 12} distance={14} color="#e4ecff" /></>;
const Zzz: React.FC<{ t: number; p: V3 }> = ({ t, p }) => <>{[0, 1, 2].map((i) => { const q = (t * 0.9 + i / 3) % 1; return <group key={i} position={[p[0] + q * 1.0 + Math.sin(q * 9) * 0.15, p[1] + q * 1.7, p[2]]} scale={0.35 + q * 0.75}>{[[0, 0.3, 0], [0, -0.3, 0]].map((o, j) => <B key={j} s={[0.6, 0.15, 0.1]} p={o as V3} c="#fff" e="#fff" ei={0.7} />)}<B s={[0.7, 0.15, 0.1]} p={[0, 0, 0]} r={[0, 0, 0.8]} c="#fff" e="#fff" ei={0.7} /></group>; })}</>;

// ================= rua =================
const CEUN = "#1b2560";
const Lua: React.FC<{ p?: V3; r?: number }> = ({ p = [10, 34, -90], r = 7 }) => <><mesh position={p}><sphereGeometry args={[r, 28, 18]} /><meshBasicMaterial color="#fff0c0" fog={false} toneMapped={false} /></mesh><Glow p={[p[0], p[1], p[2] - 3]} s={r * 5.4} c="#ffe0a0" o={0.55} /></>;
const CS = ["#f0a050", "#e8705a", "#6ab8d8", "#f4d06a", "#8ac88a", "#c89ad8"];
const CasaR: React.FC<{ p: V3; c: string; i?: number; furo?: boolean }> = ({ p, c, i = 0, furo }) => <group position={p}><B s={[7.4, 6, 5]} p={[0, 3, 0]} c={c} /><mesh position={[0, 7.4, 0]} rotation={[0, PI / 4, 0]} castShadow><coneGeometry args={[5.9, 2.9, 4]} /><meshStandardMaterial color="#b8503a" /></mesh>
  {furo ? <><mesh position={[0, 2.5, 2.53]}><planeGeometry args={[5.0, 4.9]} /><meshBasicMaterial color="#141020" /></mesh>{Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * 2 * PI; return <B key={k} s={[0.8, 0.7, 0.5]} p={[Math.cos(a) * 2.6, Math.max(0.3, 2.5 + Math.sin(a) * 2.5), 2.5]} r={[0, 0, h01(k) * 2]} c={k % 3 ? c : "#c8643a"} />; })}</> : <><B s={[1.5, 3, 0.1]} p={[0, 1.5, 2.55]} c="#6a4426" />{[-2.3, 2.3].map((x) => <B key={x} s={[1.5, 1.5, 0.1]} p={[x, 3.4, 2.55]} c={h01(i, x) > 0.5 ? "#ffe08a" : "#2a3460"} e="#ffe08a" ei={h01(i, x) > 0.5 ? 0.9 : 0} />)}</>}</group>;
const Rua: React.FC<{ dz?: number; furo?: boolean; lua?: boolean }> = ({ dz = 0, furo, lua = true }) => <group><B s={[300, 0.2, 300]} p={[0, -0.1, -40]} c="#3f5a4a" cast={false} /><B s={[11, 0.06, 300]} p={[0, 0.02, -40]} c="#3a3c50" cast={false} />
  {Array.from({ length: 24 }, (_, i) => <B key={i} s={[0.35, 0.03, 2.6]} p={[0, 0.07, 40 - ((i * 7 + 700 - dz) % 168)]} c="#f4e8b0" cast={false} />)}
  {!furo && Array.from({ length: 16 }, (_, i) => { const L = Math.floor(i / 2), z = 34 - ((L * 13 + 1040 - dz) % 104), s = i % 2 ? 1 : -1; return <group key={i}><group position={[s * 12.5, 0, z]} rotation={[0, -s * PI / 2, 0]}><CasaR p={[0, 0, 0]} c={CS[(i * 5) % 6]} i={i} /></group><group position={[s * 6.6, 0, z + 6]}><Cyl p={[0, 2.6, 0]} r={0.12} h={5.2} c="#2a2c3a" /><B s={[1.0, 0.25, 0.5]} p={[-s * 0.4, 5.2, 0]} c="#fff2c0" e="#ffe08a" ei={1.5} /><Glow p={[-s * 0.4, 5.0, 0]} s={3.4} c="#ffd890" o={0.6} /></group></group>; })}
  {furo && [-2, -1, 0, 1, 2].map((i) => <CasaR key={i} p={[i * 10, 0, -9]} c={CS[i + 2]} i={i} furo={i === 0} />)}
  <Estrelas />{lua && <Lua />}</group>;
const LuzRua: React.FC<{ at?: V3; span?: number }> = ({ at = [0, 1, 0], span = 22 }) => <><Sun at={at} span={span} c="#cdd8ff" i={1.7} hemi={["#9ab0ff", "#50507a", 1.45]} /><pointLight position={[at[0] + 3, at[1] + 5, at[2] + 7]} intensity={70} distance={22} color="#ffc98a" /></>;
const CarroA: React.FC<{ p: V3; r?: V3; b: number; t: number }> = ({ p, r = [0, 0, 0], b, t }) => <group position={p} rotation={r}><group position={[0, 0.06 * Math.abs(Math.sin(PI * b)), 0]}>
  <B s={[4.2, 1.0, 7.4]} p={[0, 1.0, 0]} c="#e8302a" rough={0.35} metal={0.25} /><B s={[4.0, 0.5, 2.3]} p={[0, 1.6, 2.4]} c="#e8302a" rough={0.35} metal={0.25} /><B s={[4.0, 0.5, 1.4]} p={[0, 1.6, -2.9]} c="#e8302a" rough={0.35} metal={0.25} />{[-1, 1].map((k) => <B key={k} s={[0.22, 0.55, 3.4]} p={[k * 1.95, 1.6, -0.4]} c="#c8241e" />)}
  <B s={[3.5, 0.1, 3.4]} p={[0, 1.42, -0.5]} c="#2a1a1c" />{[-0.95, 0.95].map((x) => <B key={x} s={[1.5, 1.9, 0.4]} p={[x, 2.3, -1.9]} c="#f4ead8" />)}<B s={[4.0, 0.08, 0.12]} p={[0, 2.75, 1.25]} c="#dfe6f0" metal={0.6} rough={0.3} />{[-1, 1].map((k) => <B key={k} s={[0.1, 1.0, 0.12]} p={[k * 1.95, 2.3, 1.28]} c="#dfe6f0" metal={0.6} rough={0.3} />)}
  <mesh position={[-0.95, 2.05, 0.75]} rotation={[-0.45, 0, Math.sin(t * 9) * 0.3]}><torusGeometry args={[0.46, 0.08, 10, 26]} /><meshStandardMaterial color="#1a1a22" /></mesh>
  {[-1, 1].map((k) => <group key={k}><B s={[0.8, 0.42, 0.1]} p={[k * 1.45, 1.35, 3.74]} c="#fff8d0" e="#fff0a0" ei={1.6} /><Glow p={[k * 1.45, 1.35, 4.0]} s={2.6} c="#fff0b0" o={0.8} /></group>)}<B s={[1.7, 0.36, 0.1]} p={[0, 1.2, 3.74]} c="#1c1c26" /><Label p={[0, 0.75, 3.78]} txt="RESENHA" bg="#fff" fg="#1a1016" s={[1.6, 0.42]} />
  {[-2.3, 2.3].map((z) => [-2.05, 2.05].map((x) => <group key={x + "" + z}><Cyl p={[x, 0.62, z]} r={0.68} h={0.5} rot={[0, 0, PI / 2]} c="#17171d" /><Cyl p={[x * 1.01, 0.62, z]} r={0.36} h={0.52} rot={[0, 0, PI / 2]} c="#d8dce6" metal={0.5} /></group>))}
  <Dog p={[-0.95, 0.55, -0.75]} b={b} pose="volante" corte s={0.92} /><Teo pos={[0.95, 0.25, -1.0]} sit={1} idle={t} expr="shocked" armR={-2.6 + Math.sin(t * 20) * 0.2} armL={-2.6 - Math.sin(t * 20) * 0.2} />
</group></group>;

// ================= laje =================
const COR = ["#ffb02a", "#3ad8ff", "#ff5a6a", "#6aff9a", "#ffe45a"];
const Laje: React.FC<{ b: number }> = ({ b }) => { const ci = Math.floor(b / 2); return <group>
  <B s={[22, 1.2, 16]} p={[0, -0.6, -2]} c="#c8643a" cast={false} />{Array.from({ length: 48 }, (_, i) => { const x = i % 8, z = Math.floor(i / 8); return <B key={i} s={[2.6, 0.04, 2.5]} p={[-9.4 + x * 2.7, 0.01, -8.6 + z * 2.62]} c={(x + z) % 2 ? "#e8dcc4" : "#d0b898"} cast={false} />; })}
  <B s={[22, 1.5, 0.5]} p={[0, 0.75, -9.8]} c="#e8705a" />{[-1, 1].map((k) => <B key={k} s={[0.5, 1.5, 16]} p={[k * 10.8, 0.75, -2]} c="#e8705a" />)}
  {/* caixa d'água */}
  <group position={[-7.6, 0, -7]}>{[-1.2, 1.2].map((x) => <B key={x} s={[0.4, 2.6, 2.6]} p={[x, 1.3, 0]} c="#b85a34" />)}<group position={[0, 2.6, 0]} rotation={[0, 0, Math.sin(PI * b) * 0.05]}><mesh position={[0, 1.1, 0]} castShadow><cylinderGeometry args={[1.9, 1.6, 2.2, 28]} /><meshStandardMaterial color="#2f7ae0" /></mesh><mesh position={[0, 2.35, 0]}><cylinderGeometry args={[1.2, 2.0, 0.4, 28]} /><meshStandardMaterial color="#2566c4" /></mesh></group></group>
  {/* churrasqueira e caixa de som */}
  <group position={[7.4, 0, -7]}><B s={[2.8, 2.2, 1.8]} p={[0, 1.1, 0]} c="#a84a34" /><B s={[2.2, 0.9, 0.1]} p={[0, 1.4, 0.92]} c="#2a1410" e="#ff6a1a" ei={0.9 + 0.5 * kick(b)} /><B s={[1.4, 3.2, 1.2]} p={[0, 3.6, -0.2]} c="#a84a34" /><Puffs p={[0, 5.2, 0]} k={0.35 + 0.5 * fr1(b / 6)} n={7} r={1.6} s={0.45} c={["#8a8aa8", "#a8a8c0"]} /><pointLight position={[0, 2, 2]} intensity={18} distance={7} color="#ff8a3a" /></group>
  {[-3.9, 3.9].map((x) => <group key={x} position={[x, 0, -7.6]}><B s={[2.2, 4.0, 1.5]} p={[0, 2, 0]} c="#1c1c26" />{[1.1, 2.9].map((y) => <group key={y}><mesh position={[0, y, 0.72 + 0.12 * kick(b)]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.72 + 0.05 * kick(b), 0.45, 0.2, 26]} /><meshStandardMaterial color="#4a4a5c" /></mesh><mesh position={[0, y, 0.84 + 0.2 * kick(b)]}><sphereGeometry args={[0.25, 16, 12]} /><meshStandardMaterial color="#d8dce8" metalness={0.4} roughness={0.3} /></mesh></group>)}</group>)}
  <Label p={[0, 6.1, -8.4]} txt="RESENHA" bg="#ffb02a" fg="#1a1016" s={[7.2, 1.75]} glow /><B s={[7.6, 2.1, 0.12]} p={[0, 6.1, -8.5]} c="#fff" e="#fff" ei={0.4 + 0.5 * kick(b)} />{[-3.4, 3.4].map((x) => <Cyl key={x} p={[x, 3, -8.55]} r={0.1} h={6} c="#c8ccd8" />)}
  {[-6.5, 0.5].map((z, j) => Array.from({ length: 19 }, (_, i) => { const u = i / 18, y = 8.7 - Math.sin(PI * u) * 1.7 + j * 0.5; return <mesh key={j + "-" + i} position={[-10.5 + 21 * u, y, z]}><sphereGeometry args={[0.18, 10, 8]} /><meshBasicMaterial color={COR[(i + ci + 50) % 5]} toneMapped={false} /></mesh>; }))}
  {/* a cidade lá embaixo */}
  {Array.from({ length: 34 }, (_, i) => { const x = -60 + (i % 17) * 7.5, h = hr(i, 4, 7, 24), z = -34 - Math.floor(i / 17) * 12; return <group key={i} position={[x, -12, z]}><B s={[6.2, h + 6, 6]} p={[0, h / 2, 0]} c={["#34407a", "#3e4a8a", "#2c3668"][i % 3]} cast={false} />{Array.from({ length: 10 }, (_, k) => h01(i, k) > 0.45 ? <B key={k} s={[0.8, 0.9, 0.1]} p={[-1.8 + (k % 3) * 1.8, h - 1 - Math.floor(k / 3) * 2.2, 3.05]} c="#ffe08a" e="#ffd060" ei={1} cast={false} /> : null)}</group>; })}
  <Estrelas /><Lua p={[14, 30, -100]} r={9} /></group>; };
const LuzL: React.FC<{ b: number }> = ({ b }) => <><Sun at={[0, 0, -2]} span={24} c="#ffe6c8" i={1.9 + 0.5 * kick(b)} hemi={["#a8bcff", "#6a5a70", 1.45]} /><pointLight position={[-5, 6, 4]} intensity={50 + 60 * kick(b)} distance={18} color="#ffb02a" /><pointLight position={[5, 6, 4]} intensity={50 + 60 * kick(b)} distance={18} color="#3ad8ff" /></>;
const POSD: V3[] = [[-3.0, 0, -1.2], [3.0, 0, -1.2], [-5.4, 0, -2.6], [5.4, 0, -2.6], [-1.6, 0, -3.8], [1.6, 0, -3.8]];
const Turma: React.FC<{ b: number; n?: number }> = ({ b, n = 6 }) => <>{POSD.slice(0, n).map((p, i) => <Dog key={i} p={p} b={b} k={CAES[i]} s={0.95} coleira={COR[i % 5]} rotY={-p[0] * 0.03} />)}</>;
/** Téo entra na dança do cachorro: braços cruzam na barriga e o quadril vai de um lado para o outro. */
const TeoD: React.FC<CP & { b: number; f?: number }> = ({ b, f = 1, pos, rotY = 0, ...o }) => { const w = Math.sin(PI * b); return <Teo pos={[pos[0] + w * 0.22 * f, pos[1], pos[2]]} rotY={rotY + w * 0.3 * f} coxa={0.04 + 0.42 * f * Math.abs(w)} armR={-0.95 - 0.55 * w * f} armL={-0.95 + 0.55 * w * f} armOut={-0.42 * f} headTilt={0.05 + 0.1 * Math.abs(w)} idle={b} expr="happy" {...o} />; };

// ================= planos =================
type Shot = { sky: string; fog: [number, number]; cam: Cam; node: React.ReactNode; flash?: number };
const DIA = { sky: "#8fd0f4", fog: [60, 260] as [number, number] }, NO = { sky: CEUN, fog: [70, 230] as [number, number] };
const shotAt = (t: number): Shot => {
  // 1. a promessa
  if (t < N0) return { ...DIA, cam: glide(t, 1.9, [0.4, 4.3, 8.6], [0.1, 4.0, 6.0], [0, 3.5, -2], [0, 3.45, -2], 47), node: <>{LuzDia}<Quarto t={t} txt="21:00" noite cama={<Cama><NaCama idle={t} m={smooth(t, S.t1 + D.t1 - 0.25, N0 - 0.05)} expr={t > S.t1 + D.t1 * 0.8 ? "smug" : "talk"} mouth={say(t, "t1")} armR={-0.55} armL={-0.55} /></Cama>} /></> };
  // 2. relógio corre, o celular toca
  if (t < TOCA + 0.62) { const lt = t - N0, vb = t > TOCA; return { ...NO, cam: glide(lt, 1.1, [1.2, 4.4, 9.2], [1.7, 4.2, 7.8], [1.5, 3.3, -2], [1.9, 3.2, -2], 48), node: <><LuzNoite tel={vb ? 1 : 0} /><Quarto t={t} noite txt={hora(t)} cama={<Cama><NaCama idle={t} m={1} expr="smile" headTilt={0.16 + 0.05 * Math.sin(t * 3)} armR={-0.3} armL={-0.3} />{!vb && <Zzz t={t} p={[0.6, 4.4, -1.4]} />}</Cama>} /><group position={[3.4 + (vb ? Math.sin(t * 95) * 0.05 : 0), 2.92, -1.9]} rotation={[-0.1, -0.1, vb ? Math.sin(t * 70) * 0.05 : 0]} scale={1.35}><B s={[0.62, 0.06, 0.4]} p={[0, -0.08, 0]} c="#5a3418" /><B s={[1.0, 0.62, 0.08]} p={[0, 0.24, 0]} c="#15151d" /><Label p={[0, 0.24, 0.05]} txt={vb ? "CACHORRO" : " "} bg={vb ? "#1fa85a" : "#0c0c12"} fg="#fff" s={[0.92, 0.54]} size={130} glow /></group></> }; }
  // 3. "Alô?" / "Bora pra resenha?" / "Não. Eu prometi."
  const celOuv = <group position={[0.92, 3.5, -1.25]} rotation={[-0.1, 0.35, 0.12]}><B s={[0.12, 0.95, 0.5]} p={[0, 0, 0]} c="#15151d" /></group>;
  if (t < S.c1 - 0.08) { const lt = t - TOCA - 0.62; return { ...NO, cam: glide(lt, 0.6, [0.3, 4.1, 5.0], [0.2, 4.0, 4.3], [0, 3.55, -1.7], [0, 3.55, -1.7], 44), node: <><LuzNoite tel={1} /><Quarto t={t} noite txt="03:00" cama={<Cama><NaCama idle={t} m={0.45} expr="worried" mouth={say(t, "t2")} armR={-2.3} armL={-0.3} />{celOuv}</Cama>} /></> }; }
  if (t < S.t3 - 0.1) { const lt = t - S.c1, b = lt / BT; return { ...NO, cam: glide(lt, 1.2, [0.5, 2.7, 7.0], [0.2, 2.8, 5.6], [0, 2.6, 0], [0, 2.75, 0], 46), node: <><LuzRua /><Rua dz={5} /><Dog p={[0, 0, 0]} b={b} danca={false} pose="liga" fala={say(t, "c1")} rotY={-0.12} /></> }; }
  if (t < M1) { const lt = t - S.t3; return { ...NO, cam: glide(lt, 1.5, [-0.3, 4.0, 4.9], [-0.1, 3.9, 3.7], [0, 3.55, -1.7], [0, 3.55, -1.7], 44), node: <><LuzNoite tel={1} /><Quarto t={t} noite txt="03:00" cama={<Cama><NaCama idle={t} m={0.1} expr={lt > 0.95 ? "smug" : "determined"} mouth={say(t, "t3")} armR={-2.3} armL={-0.3} rotY={0.1 * Math.sin(lt * 9) * (lt < 0.7 ? 1 : 0)} />{celOuv}</Cama>} /></> }; }
  // 4. a música: ele aparece, dança em cima da cama e leva a cama embora
  if (t < M2) { const u = t - M1, b = (u - PH) / BT, fl = Math.max(0, 1 - u / 0.14) * 0.7;
    if (b < 4) return { ...NO, cam: zoomB(glide(u, 1.4, [0, 2.5, 6.4], [0.2, 2.7, 7.8], [0, 2.1, 0], [0, 2.2, 0], 50), b), node: <><LuzRua /><Rua dz={5} /><Dog p={[0, 0, 0]} b={b} /></>, flash: fl };
    if (b < 6) return { ...NO, cam: zoomB(glide(u - 4 * BT, 0.8, [0.2, 4.4, 8.6], [0.2, 4.4, 7.6], [0, 3.6, -1], [0, 3.6, -1], 50), b), node: <><LuzNoite tel={1} /><Quarto t={t} noite txt="03:01" cama={<Cama><NaCama idle={t} expr="shocked" armR={-0.5} armL={-0.5} pos={[-0.75, 0.3, -1.75]} /><Dog p={[1.05, 1.7, 0.5 - 0.6 * (1 - smooth(b, 4, 4.6))]} b={b} s={0.95 * pop(u, 4 * BT)} rotY={-0.15} /></Cama>} /></> };
    if (b < 10.4) { const pu = Math.abs(Math.sin(PI * b)) * 0.45, l = u - 6 * BT; return { ...NO, cam: shk(zoomB(glide(l, 1.5, [-2.6, 4.2, 9.4], [-1.2, 4.6, 8.4], [0, 3.8, -0.5], [0, 3.9, -0.5], 52, 0.03), b), t, 0.05), node: <><LuzNoite tel={1} /><Quarto t={t} noite txt="03:02" vento={1} cama={<Cama p={[0, pu * 0.35, 0]} r={[0, 0, Math.sin(PI * b) * 0.04]}><NaCama idle={t} expr="shocked" pos={[-0.85, 0.3 + pu, -1.75]} armR={-2.5} armL={-2.5} /><Dog p={[0.95, 1.7 + pu * 0.7, 0.4]} b={b} rotY={-0.1} /></Cama>} /></> }; }
    if (b < 15.4) { const l = u - 10.4 * BT, z = lerp(-9, 13, Math.min(1, Math.pow(l / 1.75, 0.8))); return { ...NO, cam: shk(glide(l, 1.75, [4.0, 3.6, 10.5], [3.0, 4.6, 22.5], [0, 3.2, -4], [0, 3.6, 11], 54, -0.03), t, 0.12 * Math.max(0, 1 - l * 1.6) + 0.02), node: <><LuzRua at={[0, 1, z]} /><Rua furo /><Puffs p={[0, 1, -5.5]} k={0.15 + l * 0.8} n={24} r={9} s={1.3} />{Array.from({ length: 22 }, (_, i) => { const q = l * (1 + h01(i)); return <B key={i} s={[0.7, 0.5, 0.5]} p={[hr(i, 1, -3, 3) * (1 + q * 1.6), Math.max(0.25, 2.5 + hr(i, 2, 2, 7) * q - 9 * q * q), -6 + hr(i, 3, 5, 14) * q]} r={[q * 6, q * 5, i]} c={i % 2 ? "#c8643a" : "#6ab8d8"} />; })}<Cama p={[0, 0.25 + Math.abs(Math.sin(l * 13)) * 0.18, z]} r={[Math.sin(l * 13) * 0.03, 0.12, 0]}><NaCama idle={t} expr="shocked" armR={-2.6 + Math.sin(t * 22) * 0.25} armL={-2.6 - Math.sin(t * 22) * 0.25} pos={[-0.7, 0.3, -1.75]} /><Dog p={[0.9, 1.7, 0.7]} b={b} /></Cama></>, flash: Math.max(0, 1 - l / 0.12) * 0.5 }; }
    if (b < 19.6) { const l = u - 15.4 * BT, dz = l * 42; return { ...NO, cam: shk(zoomB(glide(l, 1.45, [-3.4, 3.4, 10.6], [2.2, 3.6, 9.8], [0, 2.5, 0], [0, 2.6, 0], 52, 0.03), b), t, 0.03), node: <><LuzRua /><Rua dz={dz} /><CarroA p={[0, 0, 0]} b={b} t={t} /></> }; }
    const l = u - 19.6 * BT, k = l / (2.4 * BT); return { ...NO, cam: glide(l, 0.85, [0, 7, 27], [0, 8, 27], [0, 11, -5], [0, 12, -5], 56), node: <><LuzRua at={[0, 10, -2]} span={30} /><Rua lua={false} /><Lua p={[1, 34, -80]} r={19} /><group position={[lerp(-8, 6.5, k), 4 + 13 * k, -2]} rotation={[0, 0, 0.5]}><CarroA p={[0, 0, 0]} r={[0, PI / 2 - 0.35, 0]} b={b} t={t} /></group></> };
  }
  // 5. a resenha na laje
  if (t < E) { const u = t - M2, b = (u - PH) / BT, fl = Math.max(0, 1 - u / 0.15) * 0.8, base = <><LuzL b={b} /><Laje b={b} /></>;
    if (b < 4) return { ...NO, cam: zoomB(glide(u, 1.4, [0, 2.4, 7.4], [0, 2.7, 9.2], [0, 2.3, 1], [0, 2.6, 1], 52), b, 2.2), node: <>{base}<Turma b={b} n={4} /><Dog p={[0, 0, 1.2]} b={b} s={1.05} /></>, flash: fl };
    if (b < 8) { const l = u - 4 * BT; return { ...NO, cam: zoomB(glide(l, 1.4, [0.8, 3.1, 13.0], [0.3, 3.1, 11.8], [-0.1, 2.8, 0], [-0.1, 2.8, 0], 50), b), node: <>{base}<Turma b={b} /><Dog p={[1.35, 0, 1.6]} b={b} rotY={-0.35} /><Teo pos={[-1.35, 0, 1.6]} idle={t} expr={b < 6 ? "angry" : "worried"} armR={-1.25} armL={-1.25} armOut={-0.55} headTilt={0.02} coxa={b < 6 ? undefined : 0.04 + 0.12 * Math.abs(Math.sin(PI * b))} /></> }; }
    if (b < 14) { const l = u - 8 * BT; return { ...NO, cam: zoomB(glide(l, 2.0, [-1.6, 2.6, 12.4], [1.0, 2.8, 11.8], [0, 2.7, 1], [0, 2.7, 1], 50, -0.03), b, 2.0), node: <>{base}<Turma b={b} /><Dog p={[1.5, 0, 1.6]} b={b} rotY={-0.1} /><TeoD pos={[-1.4, 0, 1.6]} b={b} f={0.65 + 0.35 * smooth(b, 8, 10)} /></> }; }
    const l = u - 14 * BT; return { ...NO, cam: zoomB(glide(l, 2.7, [-6, 5.4, 12.5], [2.5, 8.2, 17], [0, 2.6, 0], [0, 3.6, -3], 54, 0.03), b, 2.0), node: <>{base}<Turma b={b} /><Dog p={[1.5, 0, 1.6]} b={b} /><TeoD pos={[-1.4, 0, 1.6]} b={b} /></> }; }
  // 6. seis da manhã
  const q = t - E, noite = false, cao = pop(t, S.c2 - 0.16), dj = smooth(cao, 0, 1);
  const cama = (o: Partial<CP> & { m?: number }) => <Cama><NaCama idle={t * 0.6} pos={[-0.75 * dj, 0.3, -1.75]} {...o} />{cao > 0 && <Dog p={[1.15, 1.35 - 1.6 * (1 - cao), -0.9]} b={t * 2} danca={false} fala={say(t, "c2")} rotY={-0.25} s={0.9} corte />}{cao === 0 && <B s={[1.35, 0.5, 1.5]} p={[1.0, 1.72, 0.1]} c="#3f8ae0" />}</Cama>;
  const amb = { sky: "#ffc98a", fog: [60, 260] as [number, number] }, luz = <Sun at={[0, 1, 0]} span={12} c="#ffd49a" i={2.2} hemi={["#ffe8d0", "#a88878", 1.45]} />;
  if (t < S.m1 - 0.1) return { ...amb, cam: glide(q, 0.8, [0.2, 4.2, 6.4], [0.1, 4.1, 5.6], [0.6, 3.3, -2], [0.6, 3.3, -2], 50), node: <>{luz}<Quarto t={t} noite={noite} txt="06:00" cama={cama({ expr: "worried", m: 0.35, headTilt: 0.12 })} /></> };
  if (t < S.t4 - 0.12) { const l = t - S.m1; return { ...amb, cam: glide(l, 1.4, [1.6, 4.3, 12.4], [1.9, 4.2, 11.4], [2.0, 3.2, -2], [2.1, 3.2, -2], 52), node: <>{luz}<Quarto t={t} noite={noite} porta={1} txt="06:00" cama={cama({ expr: "shocked", m: 0, rotY: 0.35 })} /><CharR6 look={MAE} lamp={false} flatSkin pos={[4.4, 0, -2.6]} rotY={-0.55} idle={t} expr="smile" mouth={say(t, "m1")} armR={-0.1} armL={-0.7} /></> }; }
  if (t < S.c2 - 0.18) { const l = t - S.t4; return { ...amb, cam: glide(l, 2.0, [0.2, 4.1, 5.4], [0.1, 3.95, 4.3], [0, 3.5, -1.7], [0, 3.5, -1.7], 45), node: <>{luz}<Quarto t={t} noite={noite} txt="06:00" cama={cama({ expr: l > D.t4 * 0.85 ? "smug" : "talk", mouth: say(t, "t4"), m: 0, armR: -0.4, armL: -0.4 })} /></> }; }
  const l = t - S.c2 + 0.18; return { ...amb, cam: glide(l, 1.4, [0.3, 4.2, 6.6], [0.2, 4.0, 5.4], [0.2, 3.5, -1.4], [0.2, 3.5, -1.4], 48), node: <>{luz}<Quarto t={t} noite={noite} txt="06:00" cama={cama({ expr: l > 0.3 ? "shocked" : "smug", m: 0, rotY: 0.4 * smooth(l, 0.2, 0.45), armR: -0.4, armL: -0.4 })} /></> };
};
const MAE = { skin: "#b9774f", top: "#e85a8a", pants: "#4a4a6a", hair: "#2b1a12", hairStyle: "bob" as const, lash: true, pockets: true, boots: "#f4d0dc" };

// ================= legenda =================
const HOT = /cedo|resenha|prometi|seis|cedinho|alô/i, FIMK: Record<string, number> = {};
(Object.keys(S) as (keyof typeof S)[]).forEach((k) => (FIMK[k] = S[k] + D[k] + 0.16));
const QT: Record<string, number[]> = { t1: [2, 2, 2], t2: [1], c1: [2, 1], t3: [1, 1, 1], m1: [2, 1, 1], t4: [1, 1, 1, 2], c2: [2, 1] };
const GR = (Object.keys(QT) as (keyof typeof S)[]).flatMap((k) => { const ws = T.words.filter((x) => x.k === k); let i = 0; return QT[k].map((n) => { const g = ws.slice(i, i + n); i += n; return { k, s: g[0].s, w: g.map((x) => x.w).join(" ") }; }); });
const Legenda: React.FC<{ t: number }> = ({ t }) => {
  if (t >= N0 + 0.45 && t < TOCA + 0.62) return <Txt c="#ffd400" s={150} y={560} sc={pop(t, N0 + 0.45)}>3 DA MANHÃ</Txt>;
  if (t >= M2 && t < E) { const b = (t - M2 - PH) / BT; return <Txt c={Math.floor(b / 2) % 2 ? "#fff" : "#ffd400"} s={190} y={620} sc={0.92 + 0.16 * kick(b)}>RESENHA</Txt>; }
  if (t >= E && t < S.m1 - 0.1) return <Txt c="#ffd400" s={150} y={560} sc={pop(t, E)}>6 DA MANHÃ</Txt>;
  const w = [...GR].reverse().find((x) => t >= x.s - 0.03 && t < FIMK[x.k]); if (!w) return null;
  return <Txt c={HOT.test(w.w) ? "#ffd400" : "#fff"} s={w.w.length > 10 ? 118 : 146} y={560} sc={1 + 0.16 * (1 - smooth(t, w.s, w.s + 0.1))}>{w.w.replace(/[.,]/g, "").toUpperCase()}</Txt>;
};
const Cena: React.FC<{ t: number }> = ({ t }) => {
  const { width, height } = useVideoConfig(), s = shotAt(t);
  return <><ThreeCanvas shadows width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}><Sky c={s.sky} fog={s.fog} /><CamRig cam={s.cam} />{s.node}</ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(10,0,40,0.3) 100%)" }} />
    {s.flash ? <AbsoluteFill style={{ background: `rgba(255,250,225,${Math.min(1, s.flash)})` }} /> : null}</>;
};
export const Resenha: React.FC = () => { const t = useCurrentFrame() / 30; return <AbsoluteFill style={{ background: "#000" }}><Cena t={t} /><Legenda t={t} /></AbsoluteFill>; };
export const ResenhaLimpo: React.FC = () => <AbsoluteFill style={{ background: "#000" }}><Cena t={useCurrentFrame() / 30} /></AbsoluteFill>;
