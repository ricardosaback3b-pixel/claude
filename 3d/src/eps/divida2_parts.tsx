// Peças novas da SÉRIE ESPECIAL "Cidade dividida" — PARTE 2/3 (16/12/2026). MODELO 2.
// Reaproveita a cidade da P1 (divida_parts.tsx) e acrescenta o que a P2 pede: robô de entrega, escadas, banco FALIU,
// maleta, jornal, urna, fila do pão, sapatos marrons, carros velhos, carro preto, loja SÓ CONSELHO, fábrica, muro.
import React from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, Cyl, Label, Glow, canvasTex } from "./trem_parts";
import { PAI, JORGE, CHEFE, IG1, multiTex } from "./divida_parts";

// ================= elenco novo (registrado em estado3d.json > elenco) =================
export const PAI20: R6Look = { ...PAI, top: "#2a2f45", tie: "#e85d3a", hair: "#6a6a70" }; // pai 20 anos depois: terno com o avental por cima
export const JORGE20: R6Look = { ...JORGE, beard: "#d8d8d8" };
export const FILHO: R6Look = { skin: "#e0a880", top: "#2f6db3", pants: "#2f6db3", suit: true, straps: "#1f3f7a", pockets: true, hair: "#3a2416", hairStyle: "spiky", boots: "#2a2a2a", tag: "JR" };
export const MOCA: R6Look = { skin: "#8d5a3b", top: "#3fa0a0", pants: "#2b3a67", apron: "#f4f0e6", hair: "#1a1010", hairStyle: "bun", lash: true, boots: "#2a2a2a" };
export const RICO: R6Look = { skin: "#f0c8a8", top: "#151520", pants: "#151520", tie: "#c8a020", hair: "#c8c8c8", hairStyle: "short", boots: "#0a0a0a", mustache: true };
export const PREF: R6Look = { skin: "#c98a5c", top: "#3a4a6a", pants: "#2a2a3a", tie: "#2a6ab8", hair: "#2a2a2a", hairStyle: "short", boots: "#151515", belt: "#1a1a1a" };
export const CHEFE_SEM: R6Look = { ...CHEFE, glasses: undefined };
export const VIZIG: R6Look = { ...IG1, cap: "#5a5446", skin: "#d9a07a", hair: "#2a2a2a" }; // vizinho da Bia que reclamou (boné)

// ================= texturas =================
const blockTex = () =>
  canvasTex("muro-bloco", 256, 128, (g) => {
    g.fillStyle = "#8a8a88"; g.fillRect(0, 0, 256, 128);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.09)"; g.fillRect(r() * 256, r() * 128, 3, 3); }
    g.fillStyle = "#4a4a4a"; g.fillRect(0, 0, 256, 5); g.fillRect(0, 0, 5, 128); g.fillRect(128, 0, 4, 128);
  });
export const jornalTex = (key: string, title: string[], bg = "#f4efe2", fg = "#111") =>
  canvasTex("jor" + key, 512, 640, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 640);
    g.fillStyle = fg; g.font = "900 46px Georgia, serif"; g.textAlign = "center"; g.fillText(key === "otimo" ? "O ÚNICO JORNAL" : "JORNAL DA CIDADE", 256, 60);
    g.fillRect(20, 80, 472, 6);
    let y = 160;
    title.forEach((t) => { let sz = 92; g.font = `900 ${sz}px Montserrat, sans-serif`; while (g.measureText(t).width > 470 && sz > 30) { sz -= 4; g.font = `900 ${sz}px Montserrat, sans-serif`; } g.fillText(t, 256, y); y += sz + 8; });
    g.fillStyle = "rgba(0,0,0,0.35)"; for (let k = 0; k < 9; k++) { g.fillRect(30, y + 20 + k * 26, 210, 10); g.fillRect(272, y + 20 + k * 26, 210, 10); }
  });

// ================= peças =================
// robô de entrega (Lado Livre)
export const Robo: React.FC<{ p: [number, number, number]; rotY?: number; t: number }> = ({ p, rotY = 0, t }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[0.9, 0.7, 1.2]} p={[0, 0.65, 0]} c="#f4f4f4" />
    <B s={[0.92, 0.1, 1.22]} p={[0, 1.02, 0]} c="#e85d3a" />
    <Cyl p={[0, 1.45, 0]} r={0.025} h={0.8} c="#e85d3a" />
    <mesh position={[0, 1.9, 0]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#ff4040" emissive="#ff2020" emissiveIntensity={(Math.sin(t * 8) + 1) * 1.2} /></mesh>
    <B s={[0.6, 0.3, 0.02]} p={[0, 0.72, 0.61]} c="#111" e="#3af0ff" ei={0.3} />
    <B s={[0.08, 0.08, 0.02]} p={[-0.13, 0.75, 0.625]} c="#3af0ff" e="#3af0ff" ei={2} />
    <B s={[0.08, 0.08, 0.02]} p={[0.13, 0.75, 0.625]} c="#3af0ff" e="#3af0ff" ei={2} />
    {[-0.4, 0.4].map((z) => [-0.48, 0.48].map((x) => <Cyl key={x + "" + z} p={[x, 0.18, z]} r={0.18} h={0.1} rot={[0, 0, Math.PI / 2]} c="#222" />))}
  </group>
);
// carro novo do Lado Livre / carro velho do Lado Igual / carro preto do Chefe
export const Carro: React.FC<{ p: [number, number, number]; rotY?: number; c: string; old?: boolean; shine?: boolean }> = ({ p, rotY = 0, c, old = false, shine = false }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[1.9, 0.7, 4.2]} p={[0, 0.65, 0]} c={c} metal={shine ? 0.9 : old ? 0 : 0.5} rough={shine ? 0.15 : old ? 1 : 0.4} />
    <B s={[1.7, 0.65, old ? 2.4 : 2.0]} p={[0, 1.3, old ? 0 : -0.3]} c={old ? c : "#1a1e28"} metal={shine ? 0.9 : 0.3} rough={shine ? 0.1 : 0.6} />
    <B s={[1.72, 0.45, 0.05]} p={[0, 1.32, (old ? 1.2 : 0.72)]} c="#8ab0d0" rough={0.2} metal={0.3} />
    {[-1.4, 1.4].map((z) => [-0.95, 0.95].map((x) => <Cyl key={x + "" + z} p={[x, 0.35, z]} r={0.35} h={0.25} rot={[0, 0, Math.PI / 2]} c="#151515" />))}
    <B s={[0.4, 0.18, 0.05]} p={[-0.6, 0.75, 2.11]} c="#fff8d0" e="#fff0a0" ei={old ? 0 : 1.2} />
    <B s={[0.4, 0.18, 0.05]} p={[0.6, 0.75, 2.11]} c="#fff8d0" e="#fff0a0" ei={old ? 0 : 1.2} />
    {old && <B s={[1.95, 0.05, 4.25]} p={[0, 1.01, 0]} c="#9a8a6a" rough={1} />}
    {shine && <Glow p={[0.4, 1.8, 0.5]} s={1.8} c="#ffffff" o={0.5} />}
  </group>
);
// duas escadas lado a lado: a da esquerda com degraus iguais; a da direita com os de baixo enormes
export const ESC = [-40, 0, 26] as [number, number, number];
export const Escadas: React.FC = () => {
  const ok = [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45];
  const dura = [1.9, 1.5, 0.9, 0.45, 0.45, 0.45, 0.45, 0.45];
  const step = (hs: number[], x: number, col: string, key: string) => {
    let y = 0;
    return hs.map((h, i) => { y += h; return <B key={key + i} s={[2.2, y, 0.9]} p={[x, y / 2, -i * 0.9]} c={i % 2 ? col : "#e0a818"} metal={0.3} rough={0.5} />; });
  };
  return (
    <group position={ESC}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -3]} receiveShadow><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#2a2c34" /></mesh>
      <B s={[20, 12, 0.3]} p={[0, 6, -8.5]} c="#1a2a4a" />
      {step(ok, -1.6, "#f2c230", "a")}
      {step(dura, 1.6, "#f2c230", "b")}
      <Label p={[-1.6, 0.4, 0.5]} txt="NASCEU EM CIMA" bg="#3fa34d" fg="#fff" s={[2.2, 0.4]} size={80} />
      <Label p={[1.6, 0.4, 0.5]} txt="NASCEU EMBAIXO" bg="#d8201a" fg="#fff" s={[2.2, 0.4]} size={80} />
      <Glow p={[0, 5.5, -7.5]} s={8} c="#ffe08a" o={0.35} />
    </group>
  );
};
export const escY = (side: 0 | 1, i: number) => {
  const hs = side ? [1.9, 1.5, 0.9, 0.45, 0.45, 0.45, 0.45, 0.45] : [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45];
  return hs.slice(0, i + 1).reduce((a, b) => a + b, 0);
};
// banco que faliu (fachada no Lado Livre, x = -13.9)
export const BANCO_Z = -26;
export const Banco: React.FC = () => (
  <group>
    <B s={[0.6, 7, 7.5]} p={[-13.7, 3.5, BANCO_Z]} c="#d8d4c8" />
    {[-2.6, -0.9, 0.9, 2.6].map((dz) => <Cyl key={dz} p={[-13.1, 2.6, BANCO_Z + dz]} r={0.28} h={5.2} c="#ecebe4" />)}
    <B s={[0.9, 0.6, 7.8]} p={[-13.3, 5.5, BANCO_Z]} c="#c8c4b8" />
    <Label p={[-12.84, 5.5, BANCO_Z]} rotY={Math.PI / 2} txt="BANCO DA CIDADE" bg="#c8c4b8" fg="#2a2a3a" s={[6.6, 0.55]} size={100} />
    <B s={[0.1, 2.6, 2.2]} p={[-13.38, 1.3, BANCO_Z]} c="#5a5a60" metal={0.5} />
    <group rotation={[0, 0, 0]}><Label p={[-12.6, 1.8, BANCO_Z]} rot={[0, Math.PI / 2, 0.12]} txt="FALIU" bg="#d8201a" fg="#fff" s={[2.6, 0.9]} size={150} /></group>
  </group>
);
// caixa de papelão nas mãos
export const Caixote: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}><B s={[0.8, 0.55, 0.55]} p={[0, 0, 0]} c="#b08a5a" /><B s={[0.82, 0.04, 0.2]} p={[0, 0.28, 0]} c="#c8a878" /></group>
);
// maleta
export const Maleta: React.FC<{ p: [number, number, number]; open?: number }> = ({ p, open = 0 }) => (
  <group position={p}>
    <B s={[0.75, 0.55, 0.18]} p={[0, 0, 0]} c="#3a2414" rough={0.4} />
    <B s={[0.25, 0.08, 0.05]} p={[0, 0.32, 0]} c="#c8a020" metal={0.8} />
    {open > 0 && <><B s={[0.6, 0.06, 0.12]} p={[0, 0.3, 0.05]} c="#3fa34d" /><Glow p={[0, 0.4, 0.1]} s={0.9} c="#9aff9a" o={0.5 * open} /></>}
  </group>
);
// cartola em cima da cabeça
export const Cartola: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}><Cyl p={[0, 0.05, 0]} r={0.55} h={0.08} c="#0a0a0a" /><Cyl p={[0, 0.45, 0]} r={0.36} h={0.8} c="#0a0a0a" /><Cyl p={[0, 0.2, 0]} r={0.37} h={0.12} c="#7a1a1a" /></group>
);
// banca de jornal com o jornal em pé
export const Jornal: React.FC<{ p: [number, number, number]; rotY?: number; tex: THREE.Texture; pile?: number; s?: number }> = ({ p, rotY = 0, tex, pile = 6, s = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <B s={[1.6, 1.1, 1.0]} p={[0, 0.55, 0]} c="#5a4a3a" />
    {Array.from({ length: pile }, (_, i) => <B key={i} s={[0.95, 0.06, 0.75]} p={[-0.3 + (i % 2) * 0.05, 1.13 + i * 0.065, 0]} c="#efe8d8" />)}
    <mesh position={[0.35, 1.95, 0.05]} rotation={[-0.12, 0, 0]}><planeGeometry args={[1.25, 1.56]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
  </group>
);
// urna de votação
export const Urna: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <B s={[1.4, 1.1, 1.0]} p={[0, 0.55, 0]} c="#5a5a64" />
    <B s={[1.0, 0.7, 0.8]} p={[0, 1.45, 0]} c="#f4f4f4" />
    <B s={[0.5, 0.04, 0.1]} p={[0, 1.81, 0]} c="#111" />
    <Label p={[0, 1.45, 0.41]} txt="VOTO" bg="#2a6ab8" fg="#fff" s={[0.9, 0.35]} size={110} />
  </group>
);
// loja SÓ CONSELHO (Lado Igual, fachada em x = 13.9)
export const LOJA_Z = -30;
export const LojaConselho: React.FC = () => (
  <group>
    <B s={[0.3, 3.4, 6]} p={[13.75, 1.7, LOJA_Z]} c="#1a1a22" />
    <B s={[0.05, 2.2, 4.4]} p={[13.58, 1.5, LOJA_Z]} c="#fff4c0" e="#ffe08a" ei={1.1} />
    {[0, 1, 2].map((r) => [-1.6, -0.8, 0, 0.8, 1.6].map((dz, i) => <B key={r + "" + i} s={[0.3, 0.35, 0.45]} p={[13.45, 0.75 + r * 0.6, LOJA_Z + dz]} c={["#e85d3a", "#2f8ad8", "#f2c230", "#3fb06a", "#d84a8a"][(i + r) % 5]} />))}
    <Label p={[13.55, 3.0, LOJA_Z]} rotY={-Math.PI / 2} txt="SÓ CONSELHO" bg="#111" fg="#ffd400" s={[4.6, 0.7]} size={120} glow />
    <Glow p={[13.2, 1.6, LOJA_Z]} s={5} c="#ffe08a" o={0.35} />
  </group>
);
export const Sacola: React.FC<{ p: [number, number, number]; c?: string }> = ({ p, c = "#d84a8a" }) => (
  <group position={p}><B s={[0.45, 0.55, 0.25]} p={[0, 0, 0]} c={c} /><B s={[0.2, 0.25, 0.04]} p={[0, 0.35, 0]} c="#111" /></group>
);
// sapato marrom
export const Sapato: React.FC<{ p: [number, number, number]; r?: number }> = ({ p, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <B s={[0.32, 0.22, 0.62]} p={[0, 0, 0]} c="#6a3e1e" rough={0.5} />
    <B s={[0.3, 0.2, 0.28]} p={[0, 0.16, -0.14]} c="#5a3418" rough={0.5} />
    <B s={[0.34, 0.06, 0.64]} p={[0, -0.12, 0]} c="#2a1a10" />
  </group>
);
// fábrica do Lado Igual (estúdio longe da cidade)
export const FAB = [70, 0, 0] as [number, number, number];
export const Fabrica: React.FC = () => (
  <group position={FAB}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><meshStandardMaterial color="#4a4a48" roughness={1} /></mesh>
    <B s={[30, 9, 0.4]} p={[0, 4.5, -4]} c="#7a7668" />
    {[-6, 0, 6].map((x) => <B key={x} s={[3, 1.5, 0.1]} p={[x, 6.2, -3.75]} c="#9ab0c0" e="#c8d8e8" ei={0.4} />)}
    <B s={[18, 1.1, 1.2]} p={[0, 0.55, -1.0]} c="#5a6a6a" metal={0.4} />
    {Array.from({ length: 7 }, (_, i) => <group key={i} position={[-7.2 + i * 2.4, 0, i === 3 ? 0.4 : -3.3]}><B s={[0.7, 0.08, 0.7]} p={[0, 0.85, 0]} c="#8a5a3a" /><Cyl p={[0, 0.42, 0]} r={0.06} h={0.84} c="#333" /></group>)}
    <Label p={[0, 7.8, -3.75]} txt="FÁBRICA Nº 1 · META CUMPRIDA" bg="#2a3a6a" fg="#fff" s={[10, 0.9]} size={100} />
  </group>
);
// caixote de discurso
export const Palco: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}><B s={[1.3, 0.7, 1.3]} p={[0, 0.35, 0]} c="#8a6a3a" /><B s={[1.35, 0.06, 0.2]} p={[0, 0.5, 0.66]} c="#5a4020" /></group>
);
// seta grande no chão apontando para o Lado Livre (-x)
export const SetaLivre: React.FC<{ z: number; o?: number }> = ({ z, o = 1 }) => (
  <group position={[2.5, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
    <mesh position={[0.6, 0, 0]}><planeGeometry args={[3.2, 1.0]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.9 * o} toneMapped={false} /></mesh>
    <mesh position={[-1.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}><circleGeometry args={[1.3, 3]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.9 * o} toneMapped={false} /></mesh>
    <mesh position={[0.6, 0, 0.01]}><planeGeometry args={[3.0, 0.8]} /><meshBasicMaterial map={multiTex("setalivre", ["LIVRE"], "#ffffff", "#2f9e4f", 512, 140, "#ffffff")} transparent opacity={o} toneMapped={false} /></mesh>
  </group>
);
// caminhão de concreto
export const Betoneira: React.FC<{ p: [number, number, number]; rotY?: number; t: number }> = ({ p, rotY = 0, t }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <B s={[2.2, 1.6, 2.0]} p={[0, 1.4, 2.6]} c="#d8a020" />
    <B s={[2.0, 0.6, 0.05]} p={[0, 1.8, 3.61]} c="#8ab0d0" />
    <B s={[2.3, 0.5, 6.4]} p={[0, 0.75, 0.4]} c="#3a3a40" />
    <group position={[0, 2.2, -0.6]} rotation={[0.25, 0, 0]}><group rotation={[0, 0, t * 2]}><mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[1.0, 1.3, 3.6, 12]} /><meshStandardMaterial color="#a8a8a0" roughness={0.7} /></mesh><B s={[0.12, 2.7, 0.3]} p={[0, 0, 1.0]} c="#d8a020" /></group></group>
    {[-2.0, 0.2, 2.6].map((z) => [-1.1, 1.1].map((x) => <Cyl key={x + "" + z} p={[x, 0.45, z]} r={0.45} h={0.3} rot={[0, 0, Math.PI / 2]} c="#151515" />))}
  </group>
);
// O MURO: blocos de concreto subindo em cima da linha amarela (h = altura atual em metros)
export const Muro: React.FC<{ h: number; z0?: number; z1?: number }> = ({ h, z0 = -70, z1 = 70 }) => {
  if (h <= 0.01) return null;
  const tex = blockTex();
  const rows = Math.ceil(h / 0.5);
  const len = z1 - z0;
  return (
    <group>
      {Array.from({ length: rows }, (_, r) => {
        const top = Math.min(h, (r + 1) * 0.5);
        const hh = top - r * 0.5;
        const m = tex.clone(); m.needsUpdate = true; m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(len / 2.4, hh / 0.5); m.offset.set(r % 2 ? 0.5 / (len / 2.4) * 0 + 0.25 : 0, 0);
        return (
          <mesh key={r} position={[0, r * 0.5 + hh / 2, (z0 + z1) / 2]} castShadow receiveShadow>
            <boxGeometry args={[0.7, hh, len]} />
            <meshStandardMaterial map={m} color="#c8c8c4" roughness={0.95} />
          </mesh>
        );
      })}
    </group>
  );
};
// bloco pendurado descendo (guindaste)
export const BlocoDescendo: React.FC<{ p: [number, number, number]; k: number }> = ({ p, k }) => (
  <group position={[p[0], p[1] + 3 * (1 - k), p[2]]}>
    <B s={[0.7, 0.5, 2.4]} p={[0, 0, 0]} c="#9a9a96" />
    <Cyl p={[0, 4, 0]} r={0.03} h={7.5} c="#222" />
  </group>
);
// mesinha de estudo à noite (filho do Jorge)
export const ESTUDO = [-60, 0, -10] as [number, number, number];
export const Estudo: React.FC = () => (
  <group position={ESTUDO}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#3a2a20" /></mesh>
    <B s={[14, 7, 0.3]} p={[0, 3.5, -2.5]} c="#24283a" />
    <B s={[1.8, 0.5, 0.05]} p={[2.6, 4.2, -2.3]} c="#0a1020" e="#1a2a5a" ei={0.6} />
    <Label p={[2.6, 4.2, -2.27]} txt="23:40" bg="#0a1020" fg="#9ad0ff" s={[1.7, 0.45]} size={120} glow />
    <B s={[2.4, 0.12, 1.2]} p={[0, 1.3, -0.6]} c="#6a4a2a" />
    {[-1, 1].map((x) => <B key={x} s={[0.1, 1.3, 1.0]} p={[x * 1.1, 0.65, -0.6]} c="#4a3020" />)}
    {[0, 1, 2, 3].map((i) => <B key={i} s={[0.7, 0.12, 0.5]} p={[-0.7, 1.42 + i * 0.12, -0.7]} r={[0, i * 0.2, 0]} c={["#c8282a", "#2f6db3", "#3fa34d", "#f2c230"][i]} />)}
    <B s={[0.8, 0.03, 0.55]} p={[0.3, 1.38, -0.4]} c="#f4f0e6" />
    <Cyl p={[0.9, 1.65, -0.9]} r={0.03} h={0.6} c="#222" />
    <B s={[0.4, 0.2, 0.3]} p={[0.9, 1.95, -0.8]} c="#e8c020" e="#ffe08a" ei={1.5} />
    <pointLight position={[0.7, 1.9, -0.3]} intensity={6} distance={6} color="#ffd890" />
    <Glow p={[0.9, 1.85, -0.7]} s={1.4} c="#ffe0a0" o={0.6} />
  </group>
);
