// Peças da SÉRIE ESPECIAL "Cidade dividida" (dono, 15/12/2026) — MODELO 2 (CharR6, luz de cinema, sombras).
// A cidade: praça cortada ao meio pela LINHA AMARELA (x = 0). Lado Livre em x < 0 (cores fortes, cada loja de um jeito);
// Lado Igual em x > 0 (prédios iguais cinza-bege, uma placa só por rua, faixas do Conselho).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, Cyl, Label, Glow, canvasTex, mix } from "./trem_parts";

export const V3 = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];

// ================= elenco (registrado em estado3d.json > elenco) =================
export const PAI: R6Look = { skin: "#9a5f3a", top: "#f4f0e6", pants: "#2b3a67", apron: "#e85d3a", mustache: true, hair: "#1a1010", hairStyle: "short", boots: "#2a2a2a" };
export const JORGE: R6Look = { skin: "#e3b48f", top: "#b8282a", plaid: "#1f2a5a", pants: "#3a3a44", hairStyle: "none", boots: "#3a2a20", pockets: true };
export const ROSA: R6Look = { skin: "#7a4a2e", top: "#f6f6f2", pants: "#5a6a8a", pockets: true, tag: "DRA", hair: "#1a1010", hairStyle: "bun", lash: true, boots: "#2a2a2a" };
export const CHEFE: R6Look = { skin: "#e8c0a0", top: "#6a6a72", pants: "#55555c", tie: "#7a1a1a", glasses: "#0e0e12", hair: "#9a9aa0", hairStyle: "short", boots: "#151515" };
export const GUARDA: R6Look = { skin: "#c98a5c", top: "#3a4a3a", pants: "#3a4a3a", cap: "#26332a", belt: "#1a1a1a", pockets: true, boots: "#151515" };
// moradores do Lado Igual: a mesma roupa bege para todo mundo
export const IG1: R6Look = { skin: "#e8c0a0", top: "#b8ad94", pants: "#7a7466", hair: "#3a2416", hairStyle: "short", boots: "#3a3a3a" };
export const IG2: R6Look = { skin: "#a8693f", top: "#b8ad94", pants: "#7a7466", hair: "#1a1010", hairStyle: "bun", lash: true, boots: "#3a3a3a" };
export const IG3: R6Look = { skin: "#d9a07a", top: "#b8ad94", pants: "#7a7466", hair: "#8a6a4a", hairStyle: "bob", lash: true, boots: "#3a3a3a" };
export const FUNC: R6Look = { skin: "#f0c8a8", top: "#5a6a8a", pants: "#3a4258", cap: "#3a4258", tag: "CONS", hair: "#222", hairStyle: "short", boots: "#151515" };

// ================= texturas =================
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
export const multiTex = (key: string, lines: string[], bg: string, fg: string, w = 512, h = 256, border = "#111", accent?: string) =>
  canvasTex("mt" + key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = border; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.textAlign = "center"; g.textBaseline = "middle";
    const n = lines.length, lh = (h - 30) / n;
    lines.forEach((t, i) => {
      let sz = Math.min(lh * 0.8, 120);
      g.font = `900 ${sz}px Montserrat, sans-serif`;
      while (g.measureText(t).width > w - 40 && sz > 16) { sz -= 3; g.font = `900 ${sz}px Montserrat, sans-serif`; }
      g.fillStyle = accent && i === n - 1 ? accent : fg;
      g.fillText(t, w / 2, 15 + lh * (i + 0.5) + 4);
    });
  });
const livreFacade = (c: string, seed: number) =>
  canvasTex("lf" + c + seed, 256, 512, (g) => {
    const r = rnd(seed + 3);
    g.fillStyle = c; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 256, r() * 512, 3, 3); }
    const cols = 2 + Math.floor(r() * 2);
    for (let y = 40; y < 380; y += 80) for (let k = 0; k < cols; k++) {
      const ww = 200 / cols - 18, x = 28 + k * (200 / cols);
      g.fillStyle = "#1a1a22"; g.fillRect(x - 4, y - 4, ww + 8, 58);
      g.fillStyle = r() > 0.45 ? "#ffd890" : "#7a9ac0"; g.fillRect(x, y, ww, 50);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x + ww / 2 - 2, y, 4, 50);
    }
    g.fillStyle = "#2a2a30"; g.fillRect(20, 410, 216, 102);
    g.fillStyle = "#ffe0a0"; g.fillRect(30, 420, 196, 92);
  });
const igualFacade = () =>
  canvasTex("igf", 256, 512, (g) => {
    const r = rnd(11);
    g.fillStyle = "#bfb49c"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 256, r() * 512, 3, 3); }
    for (let y = 30; y < 420; y += 64) for (let x = 24; x < 240; x += 56) {
      g.fillStyle = "#5a5648"; g.fillRect(x - 3, y - 3, 38, 44);
      g.fillStyle = "#8a96a0"; g.fillRect(x, y, 32, 38);
    }
    g.fillStyle = "rgba(0,0,0,0.12)"; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 256, 3);
    g.fillStyle = "#4a463c"; g.fillRect(98, 430, 60, 82);
  });
const awningTex = (a: string, b: string) =>
  canvasTex("aw" + a + b, 256, 64, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? a : b; g.fillRect(x, 0, 32, 64); } });
const pavTex = (base: string, line: string, key: string) =>
  canvasTex("pav" + key, 512, 512, (g) => {
    const r = rnd(9);
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 512, r() * 512, 3, 3); }
    g.strokeStyle = line; g.lineWidth = 3;
    for (let k = 0; k <= 512; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
  });
export const stairsTex = () =>
  canvasTex("stairs", 768, 384, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#2a6ad8"); gr.addColorStop(1, "#8ad0ff");
    g.fillStyle = gr; g.fillRect(0, 0, 768, 384);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f2c230" : "#e0a818"; g.fillRect(360 + i * 60, 330 - i * 50, 420, 50); }
    g.fillStyle = "#fff"; g.font = "900 70px Montserrat, sans-serif"; g.textAlign = "left";
    g.strokeStyle = "#111"; g.lineWidth = 12;
    g.strokeText("QUEM", 30, 110); g.fillText("QUEM", 30, 110);
    g.strokeText("TRABALHA,", 30, 200); g.fillText("TRABALHA,", 30, 200);
    g.fillStyle = "#ffd400"; g.strokeText("SOBE", 30, 290); g.fillText("SOBE", 30, 290);
    g.strokeStyle = "#111"; g.lineWidth = 10; g.strokeRect(5, 5, 758, 374);
  });
export const caderTex = (stamp: boolean) =>
  canvasTex("cad" + stamp, 512, 384, (g) => {
    g.fillStyle = "#f8f4e8"; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "#9ab0d8"; g.lineWidth = 2; for (let y = 50; y < 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    g.strokeStyle = "#2a3a8a"; g.lineWidth = 5;
    g.strokeRect(130, 150, 250, 120); g.beginPath(); g.moveTo(120, 150); g.lineTo(255, 80); g.lineTo(390, 150); g.stroke();
    g.fillStyle = "#2a3a8a"; g.font = "900 40px Poppins, sans-serif"; g.textAlign = "center"; g.fillText("PASTEL DA BIA", 256, 220);
    g.font = "700 30px Poppins, sans-serif"; g.fillText("pedido nº 1", 256, 330);
    if (stamp) {
      g.save(); g.translate(256, 200); g.rotate(-0.25);
      g.strokeStyle = "#d8201a"; g.lineWidth = 12; g.strokeRect(-200, -60, 400, 120);
      g.fillStyle = "#d8201a"; g.font = "900 96px Montserrat, sans-serif"; g.textBaseline = "middle"; g.fillText("NEGADO", 0, 6);
      g.restore();
    }
  });

// ================= peças =================
export const Paper: React.FC<{ p: [number, number, number]; r?: [number, number, number]; tex: THREE.Texture; s?: [number, number] }> = ({ p, r = [0, 0, 0], tex, s = [0.9, 0.68] }) => (
  <mesh position={p} rotation={r}><planeGeometry args={s} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
);
export const Sun: React.FC<{ at: [number, number, number]; c?: string; i?: number; hemi?: [string, string, number]; span?: number }> = ({ at, c = "#ffe0b0", i = 2.6, hemi = ["#bcd4ff", "#5a4a3a", 1.1], span = 30 }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  return (
    <>
      <primitive object={tgt} position={at} />
      <directionalLight ref={ref} position={[at[0] - 30, at[1] + 45, at[2] + 25]} intensity={i} color={c} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-span} shadow-camera-right={span} shadow-camera-top={span} shadow-camera-bottom={-span} shadow-camera-near={1} shadow-camera-far={160} shadow-bias={-0.0006} />
      <hemisphereLight args={hemi} />
      <directionalLight position={[at[0] + 20, at[1] + 10, at[2] - 30]} intensity={0.7} color="#7a9cff" />
    </>
  );
};

const Bld: React.FC<{ x: number; z: number; w: number; d: number; h: number; map: THREE.Texture; c?: string }> = ({ x, z, w, d, h, map, c = "#fff" }) => (
  <mesh position={[x, h / 2, z]} castShadow receiveShadow>
    <boxGeometry args={[d, h, w]} />
    <meshStandardMaterial map={map} color={c} roughness={0.85} />
  </mesh>
);
const Lamp: React.FC<{ p: [number, number, number]; on?: number }> = ({ p, on = 0 }) => (
  <group position={p}>
    <Cyl p={[0, 2.6, 0]} r={0.08} h={5.2} c="#2a2a30" metal={0.6} />
    <B s={[0.5, 0.25, 0.5]} p={[0, 5.3, 0]} c="#2a2a30" e="#ffd890" ei={on * 2} />
    {on > 0 && <Glow p={[0, 5.1, 0]} s={2.4} c="#ffd890" o={on * 0.8} />}
  </group>
);
const Tree: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B s={[0.4, 2.2, 0.4]} p={[0, 1.1, 0]} c="#5a3a22" />
    <B s={[2.2, 1.8, 2.2]} p={[0, 3.0, 0]} c="#3f8a3a" />
    <B s={[1.5, 1.2, 1.5]} p={[0.2, 4.2, 0.1]} c="#4fa045" />
  </group>
);

// ---- banca de pastel
export const BANCAS = [2, 8, 14, 20];
export const BX = -8;
const BCOL = [["#e85d3a", "#f4f0e6"], ["#2f6db3", "#f4f0e6"], ["#3fa34d", "#f4e6a0"], ["#8a4ab8", "#f8e0ea"]];
export const Banca: React.FC<{ z: number; k: number; preco?: string; pop?: number; brig?: boolean }> = ({ z, k, preco = "R$5", pop = 1, brig = false }) => {
  const [a, b] = BCOL[k];
  const nome = ["PASTEL DO PAI", "PASTEL TOP", "MEGA PASTEL", "PASTELZÃO"][k];
  return (
    <group position={[BX, 0, z]} scale={[1, Math.max(0.001, pop), 1]}>
      <B s={[1.6, 1.3, 3.2]} p={[0, 0.65, 0]} c={a} />
      <B s={[1.7, 0.08, 3.3]} p={[0, 1.34, 0]} c="#d8d0c0" />
      {[-1.5, 1.5].map((dz) => <Cyl key={dz} p={[-0.7, 2.6, dz]} r={0.06} h={3.2} c="#888" metal={0.5} />)}
      {[-1.5, 1.5].map((dz) => <Cyl key={"f" + dz} p={[0.7, 2.6, dz]} r={0.06} h={3.2} c="#888" metal={0.5} />)}
      <mesh position={[0, 4.25, 0]} rotation={[0, 0, -0.18]} castShadow><boxGeometry args={[2.0, 0.1, 3.5]} /><meshStandardMaterial map={awningTex(a, b)} /></mesh>
      <Label p={[0.84, 0.75, 0]} rotY={Math.PI / 2} txt={nome} bg={b} fg={a} s={[2.8, 0.6]} size={100} />
      {/* fritadeira e pastéis */}
      <B s={[0.9, 0.3, 0.9]} p={[-0.2, 1.5, -0.9]} c="#3a3a40" metal={0.6} />
      <B s={[0.8, 0.02, 0.8]} p={[-0.2, 1.66, -0.9]} c="#c88a20" e="#c87a10" ei={0.4} />
      {[0, 1, 2, 3].map((i) => <B key={i} s={[0.5, 0.1, 0.32]} p={[0.2, 1.43, 0.2 + i * 0.36]} r={[0, 0.3 * i, 0]} c={brig && i % 2 ? "#5a3018" : "#e0a850"} />)}
      {/* plaquinha de preço */}
      <group position={[0.95, 1.9, -1.2]}>
        <Cyl p={[0, -0.4, 0]} r={0.03} h={0.8} c="#555" />
        <Label p={[0, 0.15, 0]} rotY={Math.PI / 2} txt={preco} bg="#fffbe8" fg="#d8201a" s={[0.9, 0.5]} size={120} />
      </group>
    </group>
  );
};
// ---- caixa igual entregue em cada porta (Lado Igual)
export const Caixa: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <B s={[0.7, 0.55, 0.7]} p={[0, 0.28, 0]} c="#b08a5a" />
    <B s={[0.72, 0.06, 0.18]} p={[0, 0.56, 0]} c="#d8c8a0" />
  </group>
);
// ---- palanque do Conselho
export const PAL = V3(7, 0, -12);
export const Palanque: React.FC<{ cold?: number }> = ({ cold = 0 }) => (
  <group position={PAL}>
    <B s={[4, 1.2, 7]} p={[0, 0.6, 0]} c={mix("#4a5a7a", "#2a3448", cold)} />
    <B s={[4.2, 0.12, 7.2]} p={[0, 1.24, 0]} c="#2a3040" />
    <B s={[0.9, 1.4, 1.2]} p={[-1.2, 1.95, 0]} c="#3a4660" />
    {[-3.2, 3.2].map((z) => <Cyl key={z} p={[1.4, 3.5, z]} r={0.08} h={4.6} c="#888" metal={0.5} />)}
    <mesh position={[1.4, 4.9, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[6.4, 1.4]} /><meshStandardMaterial map={multiTex("tpt", ["TUDO PARA TODOS"], "#2a3a6a", "#fff", 1024, 224)} side={THREE.DoubleSide} /></mesh>
  </group>
);
// ---- outdoor QUEM TRABALHA, SOBE (Lado Livre)
export const OUT = V3(-11, 0, -16);
export const Outdoor: React.FC = () => (
  <group position={OUT} rotation={[0, Math.PI / 2 - 0.35, 0]}>
    {[-2.6, 2.6].map((x) => <Cyl key={x} p={[x, 3, -0.1]} r={0.14} h={6} c="#3a3a40" metal={0.5} />)}
    <mesh position={[0, 7.4, 0]} castShadow><planeGeometry args={[8, 4]} /><meshStandardMaterial map={stairsTex()} /></mesh>
    <B s={[8.2, 4.2, 0.15]} p={[0, 7.4, -0.1]} c="#222" />
  </group>
);
// ---- placas dos lados, cravadas perto da linha
export const SideSigns: React.FC<{ rL?: number; rI?: number }> = ({ rL = 1, rI = 1 }) => (
  <>
    <group position={[-2.4, -3.2 * (1 - rL), -5]}>
      <Cyl p={[0, 1.6, 0]} r={0.08} h={3.2} c="#555" metal={0.5} />
      <Label p={[0, 3.3, 0.06]} txt="LADO LIVRE" bg="#2f9e4f" fg="#fff" s={[2.6, 0.8]} size={110} />
    </group>
    <group position={[2.4, -3.2 * (1 - rI), -5]}>
      <Cyl p={[0, 1.6, 0]} r={0.08} h={3.2} c="#555" metal={0.5} />
      <Label p={[0, 3.3, 0.06]} txt="LADO IGUAL" bg="#5a6a8a" fg="#fff" s={[2.6, 0.8]} size={110} />
    </group>
  </>
);
// ---- placa de permissão na linha
export const PERM = V3(0, 0, 5);
export const PermSign: React.FC<{ up?: number }> = ({ up = 1 }) => (
  <group position={[PERM[0], -3.4 * (1 - up), PERM[2]]}>
    <Cyl p={[0, 1.6, 0]} r={0.09} h={3.2} c="#555" metal={0.5} />
    {[1, -1].map((sd) => <mesh key={sd} position={[sd * 0.03, 3.3, 0]} rotation={[0, sd * Math.PI / 2, 0]}><planeGeometry args={[2.6, 1.2]} /><meshStandardMaterial map={multiTex("perm", ["ATRAVESSAR:", "SÓ COM PERMISSÃO"], "#d8201a", "#fff", 512, 236)} side={THREE.FrontSide} /></mesh>)}
  </group>
);

// Lado Igual: prédios e lugares (frente em x = 14, virada para -x)
export const IG_SPOTS = { clinica: 4, escola: 13, padaria: 22, guiche: -22 };
const igSignP = (z: number, y = 3.6): [number, number, number] => [13.94, y, z];

// ================= cidade inteira =================
export type CityP = { t: number; paint?: number; cold?: number; night?: number; signs?: [number, number]; perm?: number; bancas?: number[]; preco?: string; brig?: boolean; jorge?: "aberta" | "fechada"; mega?: number; caixas?: number; wall?: number };
export const City: React.FC<CityP> = ({ t, paint = 1, cold = 0, night = 0, signs = [1, 1], perm = 0, bancas = [1, 1, 1, 1], preco = "R$5", brig = false, jorge = "fechada", mega = 1, caixas = 1 }) => {
  const LCOL = ["#e8603a", "#2f8ad8", "#f2c230", "#3fb06a", "#d84a8a", "#8a5ad8", "#ff8a30", "#2ab0b0", "#e84a4a", "#6ac04a"];
  const livre = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const r = rnd(40 + i); const z = -40 + i * 7 + r();
    return { z, w: 6, d: 6 + r() * 3, h: 7 + r() * 9, c: LCOL[i % LCOL.length], seed: i };
  }), []);
  const zEnd = -110 + 220 * paint;
  return (
    <group>
      {/* chão: asfalto + praça */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color={mix("#4a4a50", "#2a2c34", night)} roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7, 0.005, 0]} receiveShadow><planeGeometry args={[14, 90]} /><meshStandardMaterial map={pavTex("#c8b8a0", "rgba(0,0,0,0.18)", "L")} color={mix("#ffffff", "#8a8a9a", night)} roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7, 0.005, 0]} receiveShadow><planeGeometry args={[14, 90]} /><meshStandardMaterial map={pavTex("#a8a498", "rgba(0,0,0,0.22)", "I")} color={mix("#ffffff", "#7a8090", Math.max(night, cold * 0.6))} roughness={0.95} /></mesh>
      {/* A LINHA AMARELA */}
      {paint > 0 && <mesh position={[0, 0.03, (zEnd - 110) / 2]} receiveShadow><boxGeometry args={[0.7, 0.03, Math.max(0.01, zEnd + 110)]} /><meshStandardMaterial color="#ffd21f" emissive="#ffb800" emissiveIntensity={0.18 + night * 0.4} roughness={0.6} /></mesh>}
      {paint < 1 && (
        <group position={[0, 0, zEnd]}>
          <mesh position={[0, 0.55, 0.3]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.55, 0.55, 1.4, 20]} /><meshStandardMaterial color="#ffd21f" roughness={0.5} /></mesh>
          <B s={[0.12, 0.12, 4]} p={[0, 1.6, -1.6]} r={[0.5, 0, 0]} c="#7a5a3a" />
          <B s={[1.6, 0.12, 0.12]} p={[0, 0.55, 0.3]} c="#888" metal={0.6} />
        </group>
      )}
      {/* Lado Livre: prédios coloridos, toldos, placas e árvores */}
      {livre.map((b, i) => (
        <group key={i}>
          <Bld x={-14 - b.d / 2} z={b.z} w={b.w} d={b.d} h={b.h} map={livreFacade(b.c, b.seed)} c={mix("#ffffff", "#9aa0c0", night)} />
          <mesh position={[-13.4, 3.0, b.z]} rotation={[0, 0, 0.35]} castShadow><boxGeometry args={[1.3, 0.08, 5.2]} /><meshStandardMaterial map={awningTex(LCOL[(i + 3) % 10], "#f4f0e6")} /></mesh>
          <Label p={[-13.9, 4.0 + (i % 3) * 0.3, b.z]} rotY={Math.PI / 2} txt={["MODA", "CELULAR", "PADARIA", "CAFÉ", "LIVROS", "PIZZA", "BRINQUEDOS", "SORVETE", "SAPATOS", "MERCADO", "FLORES", "JOGOS"][i]} bg={["#111", "#fff", "#ffd400", "#e8603a"][i % 4]} fg={["#ffd400", "#d8201a", "#111", "#fff"][i % 4]} s={[3.4, 0.7]} size={100} glow={night > 0.3} />
          {i % 2 === 0 && <Tree p={[-11.5, 0, b.z + 3.5]} s={0.9} />}
        </group>
      ))}
      {/* oficina do Seu Jorge (pequena) e a mega oficina do lado */}
      <group>
        <Bld x={-17} z={-46} w={5} d={6} h={5} map={livreFacade("#8a8a7a", 77)} />
        <B s={[0.1, 2.6, 3.4]} p={[-13.96, 1.3, -46]} c={jorge === "fechada" ? "#7a7a80" : "#3a3a40"} metal={0.4} />
        {jorge === "fechada" ? <Label p={[-13.9, 1.6, -46]} rotY={Math.PI / 2} txt="FECHADO" bg="#d8201a" fg="#fff" s={[2.2, 0.6]} size={110} /> : null}
        <Label p={[-13.9, 3.4, -46]} rotY={Math.PI / 2} txt="OFICINA DO JORGE" bg="#f4f0e6" fg="#2a2a5a" s={[3.6, 0.55]} size={90} />
        <group scale={[1, Math.max(0.001, mega), 1]}>
          <Bld x={-19} z={-56} w={12} d={10} h={11} map={livreFacade("#1a1e2a", 78)} />
          <Label p={[-13.9, 8.5, -56]} rotY={Math.PI / 2} txt="MEGA OFICINA" bg="#0a0a14" fg="#3af0ff" s={[9, 1.6]} size={120} glow />
          <B s={[0.1, 4, 8]} p={[-13.96, 2, -56]} c="#5a6070" metal={0.6} />
        </group>
      </group>
      {/* Lado Igual: prédios iguais em fileira */}
      {Array.from({ length: 14 }, (_, i) => -46 + i * 7).map((z, i) => (
        <group key={i}>
          <Bld x={18} z={z} w={6.6} d={8} h={12} map={igualFacade()} c={mix("#ffffff", "#9098b0", Math.max(night, cold * 0.5))} />
          <Bld x={32} z={z + 3.5} w={6.6} d={8} h={16} map={igualFacade()} c={mix("#e8e8e8", "#8088a0", Math.max(night, cold * 0.5))} />
          {caixas > 0 && <Caixa p={[13.3, 0, z + 0.4]} s={caixas} />}
        </group>
      ))}
      {/* faixa NINGUÉM PASSA NECESSIDADE */}
      <mesh position={[13.9, 7.6, -6]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[11, 3]} /><meshStandardMaterial map={multiTex("npn", ["NINGUÉM PASSA", "NECESSIDADE"], "#2a3a6a", "#fff", 1024, 280)} /></mesh>
      {/* lugares do Lado Igual: posto de saúde, escola, padaria nº 3, guichê do Conselho */}
      <Label p={igSignP(IG_SPOTS.clinica)} rotY={-Math.PI / 2} txt="POSTO DE SAÚDE" bg="#f4f4f4" fg="#2a6ab8" s={[4.2, 0.7]} size={100} />
      <Label p={igSignP(IG_SPOTS.clinica, 2.6)} rotY={-Math.PI / 2} txt="CONSULTA: GRÁTIS" bg="#3fa34d" fg="#fff" s={[3.6, 0.6]} size={100} glow={night > 0.3} />
      <Label p={igSignP(IG_SPOTS.escola)} rotY={-Math.PI / 2} txt="ESCOLA Nº 1" bg="#f4f0e6" fg="#2a3a6a" s={[3.6, 0.7]} size={100} />
      <Label p={igSignP(IG_SPOTS.padaria)} rotY={-Math.PI / 2} txt="PADARIA Nº 3" bg="#f4f0e6" fg="#5a4a2a" s={[3.6, 0.7]} size={100} />
      <group position={[13.6, 0, IG_SPOTS.padaria + 1.6]}>
        <B s={[0.8, 1.1, 2.4]} p={[0, 0.55, 0]} c="#8a7a5a" />
        <B s={[0.7, 0.35, 0.5]} p={[0, 1.28, 0]} r={[0, 0, 0]} c="#c8903a" />
      </group>
      <Label p={igSignP(IG_SPOTS.guiche, 4.2)} rotY={-Math.PI / 2} txt="CONSELHO · LICENÇAS" bg="#2a3a6a" fg="#fff" s={[5, 0.7]} size={100} />
      <Palanque cold={cold} />
      <Outdoor />
      <SideSigns rL={signs[0]} rI={signs[1]} />
      {perm > 0 && <PermSign up={perm} />}
      {BANCAS.map((z, k) => <Banca key={k} z={z} k={k} pop={bancas[k]} preco={k === 0 ? preco : k === 1 ? "R$5" : k === 2 ? "R$5" : "R$6"} brig={k === 0 && brig} />)}
      {[-30, -18, -6, 6, 18, 30].map((z) => <Lamp key={"a" + z} p={[-12, 0, z + 2]} on={night} />)}
      {[-30, -18, -6, 6, 18, 30].map((z) => <Lamp key={"b" + z} p={[12, 0, z + 2]} on={night * 0.6} />)}
      {/* bancos de praça */}
      {[-24, 26].map((z) => <group key={z}><B s={[0.8, 0.5, 2.6]} p={[-4.5, 0.25, z]} c="#7a5a3a" /><B s={[0.8, 0.5, 2.6]} p={[4.5, 0.25, z]} c="#8a8478" /></group>)}
    </group>
  );
};
