// Personagem no formato de bloco clássico (pedido do dono 8/12/2026, referência @poderirvem):
// cabeça arredondada menor que o tronco, tronco 2x2x1, braços e pernas 1x2x1 retos,
// roupa com detalhes desenhados na superfície (alças, zíper, cinto, bolsos, botas com cadarço), plástico liso sem contorno.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { faceTex, logoTex, Expr } from "./tex";

export type R6Look = {
  skin: string;
  top: string;            // cor do tronco/braços
  pants: string;
  hair?: string;
  hairStyle?: "short" | "bob" | "spiky" | "bun" | "braids" | "none";
  kind?: "teo" | "npc";
  suit?: boolean;          // macacão: tronco e pernas da mesma peça
  straps?: string;         // alças (suspensório)
  belt?: string;
  zip?: boolean;
  pockets?: boolean;
  stripes?: string;
  apron?: string;
  helmet?: string;         // capacete com lanterna
  cap?: string;
  bandana?: string;
  beard?: string;
  lash?: boolean;
  boots?: string;
  tag?: string;
  glasses?: string;       // óculos escuros (Cidade dividida, 15/12)
  mustache?: boolean;     // bigode desenhado no rosto
  plaid?: string;         // camisa xadrez
  tie?: string;           // gravata (terno)
  crown?: string;         // coroa (Rei do Cristal, 16/12)
  cape?: string;          // capa (Rei do Cristal, 16/12)
};
const U = 0.72; // unidade: tronco 2U, braço/perna 1U de largura
const geo = new Map<string, THREE.BufferGeometry>();
const rb = (w: number, h: number, d: number, r: number) => {
  const k = [w, h, d, r].join();
  if (!geo.has(k)) geo.set(k, new RoundedBoxGeometry(w, h, d, 3, r));
  return geo.get(k)!;
};
const mats = new Map<string, THREE.Material>();
const plast = (c: string, rough = 0.55) => {
  const k = c + rough;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 }));
  return mats.get(k)!;
};
let _glow: THREE.SpriteMaterial | null = null;
const glowMat = () => {
  if (_glow) return _glow;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,250,220,0.7)"); gr.addColorStop(0.25, "rgba(255,235,170,0.25)"); gr.addColorStop(1, "rgba(255,220,140,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _glow = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  return _glow;
};
const flatM = new Map<string, THREE.Material>();
const flatSkinMat = (c: string) => { if (!flatM.has(c)) flatM.set(c, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); return flatM.get(c)!; };
const dk = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
// ---------- texturas da roupa (frente) ----------
const texCache = new Map<string, THREE.CanvasTexture>();
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(key, t);
  return t;
};
const stitch = (g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, c = "rgba(255,255,255,0.35)") => {
  g.save(); g.strokeStyle = c; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
};
const grain = (g: CanvasRenderingContext2D, w: number, h: number) => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (w * h) / 40; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  // trama do tecido
  g.strokeStyle = "rgba(0,0,0,0.04)"; g.lineWidth = 1;
  for (let x = 0; x < w; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
};
const wrinkle = (g: CanvasRenderingContext2D, x: number, y: number, len: number, ang: number) => {
  g.save(); g.translate(x, y); g.rotate(ang);
  const gr = g.createLinearGradient(0, -8, 0, 8); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(0.5, "rgba(0,0,0,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, len, 7, 0, 0, Math.PI * 2); g.fill(); g.restore();
};
const fold = (g: CanvasRenderingContext2D, w: number, h: number) => {
  grain(g, w, h);
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(255,255,255,0.08)"); v.addColorStop(1, "rgba(0,0,0,0.12)");
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  // vinco/sombra de tecido nas bordas
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, "rgba(0,0,0,0.22)"); gr.addColorStop(0.12, "rgba(0,0,0,0)"); gr.addColorStop(0.88, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.22)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
};
const torsoTex = (L: R6Look) =>
  tex("t" + JSON.stringify(L), 512, 512, (g) => {
    g.fillStyle = L.top; g.fillRect(0, 0, 512, 512);
    if (L.stripes) { g.fillStyle = L.stripes; for (let y = 150; y < 480; y += 90) g.fillRect(0, y, 512, 34); }
    if (L.plaid) { g.globalAlpha = 0.45; g.fillStyle = L.plaid; for (let k = 0; k < 512; k += 80) { g.fillRect(k, 0, 26, 512); g.fillRect(0, k, 512, 26); } g.globalAlpha = 1; }
    // gola em V
    g.fillStyle = dk(L.top, 0.7); g.beginPath(); g.moveTo(170, 0); g.lineTo(256, 95); g.lineTo(342, 0); g.closePath(); g.fill();
    g.fillStyle = L.skin; g.beginPath(); g.moveTo(195, 0); g.lineTo(256, 70); g.lineTo(317, 0); g.closePath(); g.fill();
    if (L.zip) { g.fillStyle = dk(L.top, 0.7); g.fillRect(244, 80, 24, 370); g.fillStyle = "#e8e8e8"; for (let y = 84; y < 448; y += 10) g.fillRect(250, y, 12, 5); g.fillStyle = "#cfcfcf"; g.fillRect(242, 86, 28, 34); g.strokeStyle = "#9a9a9a"; g.lineWidth = 5; g.beginPath(); g.arc(256, 136, 12, 0, 7); g.stroke(); stitch(g, 236, 80, 236, 450); stitch(g, 276, 80, 276, 450); }
    if (L.pockets) for (const x of [70, 330]) { g.fillStyle = dk(L.top, 0.82); g.fillRect(x, 120, 112, 100); g.fillStyle = dk(L.top, 0.65); g.fillRect(x - 4, 116, 120, 30); g.fillStyle = "#222"; g.beginPath(); g.arc(x + 56, 140, 7, 0, 7); g.fill(); stitch(g, x + 6, 150, x + 6, 214); stitch(g, x + 106, 150, x + 106, 214); stitch(g, x + 6, 214, x + 106, 214); }
    if (L.tag) { g.fillStyle = "#f4f0e6"; g.fillRect(320, 250, 140, 50); g.fillStyle = "#222"; g.font = "bold 34px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText(L.tag, 390, 288); }
    if (L.apron) { g.fillStyle = L.apron; g.fillRect(120, 200, 272, 312); g.fillStyle = dk(L.apron, 0.8); g.fillRect(190, 330, 132, 80); }
    if (L.straps) { g.fillStyle = L.straps; g.fillRect(105, 0, 40, 450); g.fillRect(367, 0, 40, 450); g.fillStyle = "#d8b04a"; g.fillRect(100, 400, 50, 30); g.fillRect(362, 400, 50, 30); }
    if (L.tie) { g.fillStyle = "#f4f0e6"; g.beginPath(); g.moveTo(200, 0); g.lineTo(256, 90); g.lineTo(312, 0); g.closePath(); g.fill(); g.fillStyle = L.tie; g.beginPath(); g.moveTo(240, 20); g.lineTo(272, 20); g.lineTo(282, 300); g.lineTo(256, 340); g.lineTo(230, 300); g.closePath(); g.fill(); g.fillStyle = dk(L.top, 0.75); g.fillRect(150, 0, 30, 512); g.fillRect(332, 0, 30, 512); }
    if (L.belt) { g.fillStyle = L.belt; g.fillRect(0, 440, 512, 48); g.fillStyle = "#e8c24a"; g.fillRect(226, 436, 60, 56); g.fillStyle = L.belt; g.fillRect(240, 450, 32, 28); }
    wrinkle(g, 150, 405, 70, 0.15); wrinkle(g, 360, 405, 70, -0.15); wrinkle(g, 256, 300, 40, 1.4);
    stitch(g, 0, 8, 512, 8, "rgba(0,0,0,0.25)");
    if (L.kind === "teo") { g.fillStyle = "#e09d1e"; g.fillRect(146, 330, 220, 110); g.strokeStyle = "#f4f0e6"; g.lineWidth = 8; g.beginPath(); g.moveTo(215, 40); g.lineTo(215, 170); g.moveTo(297, 40); g.lineTo(297, 170); g.stroke(); }
    fold(g, 512, 512);
  });
const legTex = (L: R6Look, side: number) =>
  tex("l" + side + JSON.stringify(L), 256, 512, (g) => {
    g.fillStyle = L.pants; g.fillRect(0, 0, 256, 512);
    g.fillStyle = dk(L.pants, 0.8); g.fillRect(side > 0 ? 0 : 244, 0, 12, 400); // costura interna
    g.fillStyle = dk(L.pants, 0.88); g.fillRect(40, 230, 176, 14); // joelho
    wrinkle(g, 128, 210, 60, 0.1); wrinkle(g, 128, 255, 55, -0.1); wrinkle(g, 128, 60, 50, side * 0.5);
    stitch(g, side > 0 ? 20 : 236, 0, side > 0 ? 20 : 236, 400, "rgba(0,0,0,0.22)");
    if (L.pockets || L.suit) { g.fillStyle = dk(L.pants, 0.82); g.fillRect(70, 260, 116, 90); g.fillStyle = dk(L.pants, 0.7); g.fillRect(66, 256, 124, 22); stitch(g, 76, 282, 76, 344); stitch(g, 180, 282, 180, 344); }
    const b = L.boots ?? "#3a2a20";
    g.fillStyle = b; g.fillRect(0, 400, 256, 112);
    g.fillStyle = dk(b, 0.5); g.fillRect(0, 488, 256, 24);
    g.strokeStyle = "#f2e8d0"; g.lineWidth = 7;
    for (const y of [420, 452]) { g.beginPath(); g.moveTo(90, y); g.lineTo(166, y + 24); g.moveTo(166, y); g.lineTo(90, y + 24); g.stroke(); }
    fold(g, 256, 512);
  });
const armTex = (L: R6Look) =>
  tex("a" + JSON.stringify(L), 256, 512, (g) => {
    g.fillStyle = L.top; g.fillRect(0, 0, 256, 512);
    if (L.stripes) { g.fillStyle = L.stripes; for (let y = 150; y < 330; y += 90) g.fillRect(0, y, 256, 34); }
    wrinkle(g, 128, 180, 70, 0.2); wrinkle(g, 128, 215, 60, -0.15);
    g.fillStyle = L.kind === "teo" ? "#2f8cff" : dk(L.top, 0.72); g.fillRect(0, 330, 256, 40); // punho
    stitch(g, 0, 334, 256, 334, "rgba(0,0,0,0.25)");
    g.fillStyle = L.skin; g.fillRect(0, 370, 256, 142); // mão
    fold(g, 256, 512);
  });
const upperTex = (L: R6Look) =>
  tex("au" + JSON.stringify(L), 256, 256, (g) => {
    g.fillStyle = L.top; g.fillRect(0, 0, 256, 256);
    if (L.stripes) { g.fillStyle = L.stripes; g.fillRect(0, 120, 256, 40); }
    wrinkle(g, 128, 200, 70, 0.2);
    stitch(g, 0, 12, 256, 12, "rgba(0,0,0,0.25)");
    fold(g, 256, 256);
  });
const lowerTex = (L: R6Look) =>
  tex("al" + JSON.stringify(L), 256, 200, (g) => {
    g.fillStyle = L.top; g.fillRect(0, 0, 256, 200);
    if (L.stripes) { g.fillStyle = L.stripes; g.fillRect(0, 50, 256, 36); }
    wrinkle(g, 128, 40, 60, -0.15);
    g.fillStyle = L.kind === "teo" ? "#2f8cff" : dk(L.top, 0.72); g.fillRect(0, 150, 256, 50);
    stitch(g, 0, 154, 256, 154, "rgba(0,0,0,0.25)");
    fold(g, 256, 200);
  });
const Box: React.FC<{ s: [number, number, number]; c: string; p?: [number, number, number]; front?: THREE.Texture; r?: number }> = ({ s, c, p, front, r = 0.06 }) => (
  <group position={p}>
    <mesh geometry={rb(s[0], s[1], s[2], r)} material={plast(c)} />
    {front && (
      <>
        <mesh position={[0, 0, s[2] / 2 + 0.003]}><planeGeometry args={[s[0] - 0.02, s[1] - 0.02]} /><meshStandardMaterial map={front} roughness={0.6} /></mesh>
        <mesh position={[0, 0, -s[2] / 2 - 0.003]} rotation={[0, Math.PI, 0]}><planeGeometry args={[s[0] - 0.02, s[1] - 0.02]} /><meshStandardMaterial map={front} roughness={0.6} /></mesh>
      </>
    )}
  </group>
);
// cabelo esculpido em mechas, com 3 tons (base, sombra e reflexo) — dono 8/12: "olhe como os cabelos são detalhados e de cores diferentes"
const tone = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const Lock: React.FC<{ c: string; s: [number, number, number]; p: [number, number, number]; r?: [number, number, number] }> = ({ c, s, p, r }) => (
  <mesh geometry={rb(s[0], s[1], s[2], Math.min(0.06, s[0] / 3, s[1] / 3, s[2] / 3))} material={plast(c, 0.62)} position={p} rotation={r} castShadow />
);
const Hair: React.FC<{ L: R6Look; under?: boolean }> = ({ L, under }) => {
  const h = L.hair ?? "#2b1a12";
  const st = L.hairStyle ?? (L.kind === "teo" ? "spiky" : "short");
  const H = 1.25 * U;
  if (st === "none") return null;
  const C = [h, tone(h, 0.72), tone(h, 1.3), tone(h, 0.88)];
  const locks: React.ReactElement[] = [];
  // nuca e laterais em mechas verticais (não um bloco só)
  for (let i = 0; i < 6; i++) {
    const x = -H / 2 + 0.06 + (i * (H - 0.12)) / 5;
    locks.push(<Lock key={"n" + i} c={C[i % 4]} s={[0.2, H * (0.62 + (i % 2) * 0.1), 0.16]} p={[x, H * 0.08 - (i % 2) * 0.05, -H / 2 - 0.04]} r={[0.08, 0, (i - 2.5) * 0.03]} />);
  }
  for (const sd of [-1, 1])
    for (let k = 0; k < 3; k++)
      locks.push(<Lock key={"l" + sd + k} c={C[(k + (sd > 0 ? 1 : 0)) % 4]} s={[0.14, H * (st === "bob" || st === "braids" ? 0.75 : 0.45) - k * 0.05, 0.26]} p={[sd * (H / 2 + 0.05), (st === "bob" ? -0.06 : 0.1) + k * 0.02, -0.28 + k * 0.24]} r={[0, 0, sd * 0.05]} />);
  if (!under) {
    // topo em camadas
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++)
        locks.push(<Lock key={"t" + i + j} c={C[(i + j) % 4]} s={[0.26, 0.16 + ((i * j) % 3) * 0.04, 0.36]} p={[-H / 2 + 0.12 + i * ((H - 0.24) / 4), H / 2 + 0.06 + ((i + j) % 2) * 0.04, -H / 2 + 0.2 + j * 0.34]} r={[0.25 - j * 0.15, 0, (i - 2) * 0.08]} />);
    // franja
    for (let i = 0; i < 5; i++)
      locks.push(<Lock key={"f" + i} c={C[i % 4]} s={[0.24, st === "spiky" ? 0.22 : 0.3 + (i % 2) * 0.06, 0.14]} p={[-H / 2 + 0.14 + i * ((H - 0.28) / 4), H / 2 - 0.12 - (i % 2) * 0.05, H / 2 + 0.02]} r={[0.35, 0, (i - 2) * 0.12]} />);
    if (st === "spiky") [-0.3, -0.1, 0.1, 0.3].forEach((x, i) => locks.push(<Lock key={"s" + i} c={C[(i + 2) % 4]} s={[0.22, 0.3, 0.32]} p={[x, H / 2 + 0.2 + (i % 2) * 0.06, 0.08]} r={[0.45, 0, (i - 1.5) * 0.25]} />));
    if (st === "bun") locks.push(<Lock key="bun" c={C[0]} s={[0.44, 0.38, 0.4]} p={[0, H / 2 + 0.26, -0.22]} />, <Lock key="bun2" c={C[2]} s={[0.2, 0.12, 0.42]} p={[0.06, H / 2 + 0.42, -0.22]} r={[0, 0, 0.3]} />);
    if (st === "braids") [-1, 1].forEach((sd) => [0, 1, 2].forEach((k) => locks.push(<Lock key={"b" + sd + k} c={C[k % 4]} s={[0.2, 0.26, 0.2]} p={[sd * (H / 2 + 0.06), -0.3 - k * 0.24, 0.05]} r={[0, 0, (k % 2 ? 0.2 : -0.2)]} />)));
  } else {
    // franja aparecendo por baixo do capacete
    for (let i = 0; i < 5; i++)
      locks.push(<Lock key={"fu" + i} c={C[i % 4]} s={[0.24, 0.2 + (i % 2) * 0.06, 0.12]} p={[-H / 2 + 0.14 + i * ((H - 0.28) / 4), H / 2 - 0.2 - (i % 2) * 0.04, H / 2 + 0.03]} r={[0.3, 0, (i - 2) * 0.1]} />);
  }
  return <group>{locks}</group>;
};
// lanterna do capacete: luz de verdade (spot) que ilumina o cenário e faz sombra, + feixe visível
const HeadLamp: React.FC<{ y: number; z: number; on: boolean; beam?: boolean }> = ({ y, z, on, beam = true }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  if (!on) return null;
  return (
    <group position={[0, y, z]}>
      <primitive object={tgt} position={[0, -1.2, 6]} />
      <spotLight ref={ref} color="#fff1c8" intensity={22} distance={12} angle={0.38} penumbra={0.8} decay={1.8} castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-bias={-0.002} />
      {beam && (
        <mesh position={[0, -0.5, 2.5]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
          <coneGeometry args={[0.9, 5, 32, 1, true]} />
          <meshBasicMaterial color="#fff3cf" transparent opacity={0.015} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};
// passo "bater coxa" (31/12/2026): perna em 2 peças; a = abertura (rad). Coxa abre para o lado, canela fica reta no chão, a = 0 junta e bate.
const meia = new Map<string, THREE.Texture>();
const legHalf = (L: R6Look, sd: number, top: boolean) => {
  const k = sd + (top ? "t" : "b") + JSON.stringify(L);
  if (!meia.has(k)) { const t = legTex(L, sd).clone(); t.repeat.set(1, 0.5); t.offset.set(0, top ? 0.5 : 0); t.needsUpdate = true; meia.set(k, t); }
  return meia.get(k)!;
};
const PernaCoxa: React.FC<{ L: R6Look; sd: number; a: number }> = ({ L, sd, a }) => (
  <group position={[sd * (U / 2 + 0.01), 2 * U, 0]} rotation={[0, 0, sd * a]}>
    <Box s={[U - 0.02, U + 0.1, U]} c={L.pants} p={[0, -U / 2, 0]} front={legHalf(L, sd, true)} r={0.04} />
    <group position={[0, -U, 0]} rotation={[0, 0, -sd * a]}>
      <Box s={[U - 0.03, U, U - 0.01]} c={L.pants} p={[0, -U / 2, 0]} front={legHalf(L, sd, false)} r={0.04} />
    </group>
  </group>
);
export const CharR6: React.FC<{ look: R6Look; pos: [number, number, number]; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; scale?: number; bob?: number; lamp?: boolean; idle?: number; beam?: boolean; sit?: number; headTilt?: number; flatSkin?: boolean; noFace?: boolean; headKids?: React.ReactNode; armOut?: number; coxa?: number; vira?: number }> = ({ look: L, pos, rotY = 0, expr = "neutral", mouth = 0, armR = 0, armL = 0, walk = null, scale = 1, bob = 0, lamp = true, idle = 0, beam = true, sit = 0, headTilt = 0, flatSkin = false, noFace = false, headKids, armOut = 0, coxa, vira = 0 }) => {
  // flatSkin (29/12/2026, lição do Espirro): pele com cor fixa da ficha em qualquer luz
  const skinM = flatSkin ? flatSkinMat(L.skin) : plast(L.skin, 0.45);
  // movimento fluido: pernas em seno, braços com atraso de fase e "ease" (mais tempo nas pontas), corpo sobe/desce e balança
  const sw = walk === null ? 0 : Math.sin(walk) * 0.55;
  const ease = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.8);
  const swA = walk === null ? Math.sin(idle * 1.6) * 0.04 : ease(Math.sin(walk - 0.25)) * 0.6;
  const yb = walk === null ? Math.sin(idle * 2) * 0.015 : Math.abs(Math.cos(walk)) * 0.07;
  const sway = walk === null ? 0 : Math.sin(walk) * 0.035;
  const H = 1.25 * U;
  const q = (v: number) => Math.round(v * 4) / 4;
  const face = faceTex((L.kind ?? "npc") + (L.lash ? "L" : ""), expr, { lash: L.lash, mouthOpen: q(mouth), ...(L.mustache ? { mustache: true } : {}) });
  const tt = torsoTex(L);
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => { root.current?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent) { m.castShadow = true; m.receiveShadow = true; } }); });
  return (
    <group ref={root} position={[pos[0], pos[1] + bob + yb - (coxa ? U * (1 - Math.cos(coxa)) * scale : 0), pos[2]]} rotation={[0, rotY + vira, sway]} scale={scale}>
      {/* pernas 1x2x1 (fenda entre elas) */}
      {[-1, 1].map((sd) => coxa !== undefined ? <PernaCoxa key={sd} L={L} sd={sd} a={coxa} /> : (
        <group key={sd} position={[sd * (U / 2 + 0.01), 2 * U, 0]} rotation={[sd * sw - sit * Math.PI / 2, 0, 0]}>
          <Box s={[U - 0.02, 2 * U, U]} c={L.pants} p={[0, -U, 0]} front={legTex(L, sd)} r={0.04} />
        </group>
      ))}
      {/* tronco 2x2x1 */}
      <Box s={[2 * U, 2 * U, U]} c={L.top} p={[0, 3 * U, 0]} front={tt} r={0.05} />
      {L.kind === "teo" && (
        <>
          <mesh position={[0, 3.35 * U, U / 2 + 0.008]}><circleGeometry args={[0.24, 32]} /><meshBasicMaterial map={logoTex()} toneMapped={false} /></mesh>
          <mesh geometry={rb(1.5 * U, 0.38, 0.5, 0.12)} material={plast("#e09d1e")} position={[0, 4 * U + 0.02, -U / 2 + 0.05]} />
        </>
      )}
      {/* braços em 3 peças, COLADOS no tronco (dono 8/12): braço de cima 1U, antebraço 0,62U (com punho), mão 0,44U, mesma largura do braço */}
      {[-1, 1].map((sd) => {
        const shoulder = -sd * swA + (sd > 0 ? armR : armL);
        const fwd = Math.max(0, -shoulder);
        const bend = -(0.1 + 0.6 * Math.min(1, fwd / 0.6) + (walk === null ? 0.03 * Math.sin(idle * 1.6 + sd) : 0));
        const AW = U - 0.005, UP = 1.0 * U, LO = 0.62 * U, HD = 0.44 * U, GAP = 0.018;
        return (
          <group key={sd} position={[sd * (1.5 * U + 0.004), 4 * U - 0.02, 0]} rotation={[shoulder, 0, sd * armOut]}>
            <Box s={[AW, UP, U]} c={L.top} p={[0, -UP / 2 + 0.02, 0]} front={upperTex(L)} r={0.04} />
            <group position={[0, -UP + 0.02 - GAP, 0]} rotation={[bend, 0, 0]}>
              <mesh geometry={rb(AW - 0.04, GAP * 2, U - 0.04, 0.008)} material={plast(dk(L.top, 0.45), 0.9)} position={[0, GAP, 0]} />
              <Box s={[AW, LO, U]} c={L.top} p={[0, -LO / 2, 0]} front={lowerTex(L)} r={0.04} />
              <group position={[0, -LO - GAP, 0]} rotation={[bend * 0.2, 0, 0]}>
                <mesh geometry={rb(AW - 0.06, GAP * 2, U - 0.06, 0.008)} material={plast(dk(L.skin, 0.5), 0.9)} position={[0, GAP, 0]} />
                <mesh geometry={rb(AW - 0.01, HD, U - 0.01, 0.07)} material={skinM} position={[0, -HD / 2, 0]} />
              </group>
            </group>
          </group>
        );
      })}
      {L.cape && <mesh geometry={rb(2 * U + 0.1, 3.3 * U, 0.08, 0.03)} material={plast(L.cape, 0.7)} position={[0, 2.45 * U, -U / 2 - 0.07]} rotation={[0.06 + (walk === null ? 0 : Math.abs(Math.sin(walk)) * 0.12), 0, 0]} />}
      {/* cabeça arredondada */}
      <group position={[0, 4 * U + H / 2 + 0.02, 0]} rotation={[headTilt, 0, -sway * 1.4]}>
        <mesh geometry={rb(H, H, H, 0.26)} material={skinM} />
        {headKids}
        {!noFace && <mesh position={[0, -0.02, H / 2 + 0.004]}><planeGeometry args={[H * 0.9, H * 0.9]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh>}
        {L.beard && <mesh geometry={rb(H * 0.7, H * 0.32, 0.12, 0.05)} material={plast(L.beard, 0.8)} position={[0, -H * 0.3, H / 2 + 0.03]} />}
        {L.glasses && [-1, 1].map((sd) => <mesh key={sd} geometry={rb(H * 0.27, H * 0.17, 0.06, 0.03)} material={plast(L.glasses!, 0.15)} position={[sd * H * 0.15, H * 0.034, H / 2 + 0.035]} />)}
        {L.glasses && <mesh geometry={rb(H * 0.1, 0.03, 0.04, 0.01)} material={plast(L.glasses, 0.15)} position={[0, H * 0.06, H / 2 + 0.035]} />}
        {!L.helmet && !L.cap && <Hair L={L} />}
        {(L.helmet || L.cap) && L.hair && L.hairStyle !== "none" && <Hair L={L} under />}
        {L.helmet && (
          <group position={[0, H / 2 - 0.12, 0]}>
            <mesh material={plast(L.helmet, 0.6)}><sphereGeometry args={[H * 0.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            <mesh material={plast(dk(L.helmet, 0.8), 0.6)}><cylinderGeometry args={[H * 0.74, H * 0.74, 0.05, 32]} /></mesh>
            <mesh position={[0, 0.3, H * 0.55]} rotation={[Math.PI / 2, 0, 0]} material={plast("#cfcfcf", 0.25)}><cylinderGeometry args={[0.1, 0.12, 0.12, 20]} /></mesh>
            <mesh position={[0, 0.3, H * 0.55 + 0.065]}><circleGeometry args={[0.085, 20]} /><meshBasicMaterial color="#f4ecc8" /></mesh>
            <sprite position={[0, 0.3, H * 0.55 + 0.12]} scale={[0.32, 0.32, 1]} material={glowMat()} />
            <HeadLamp y={0.3} z={H * 0.55 + 0.1} on={lamp} beam={beam} />
          </group>
        )}
        {L.cap && (
          <group position={[0, H / 2 - 0.05, 0]}>
            <mesh geometry={rb(H + 0.06, 0.3, H + 0.04, 0.1)} material={plast(L.cap)} position={[0, 0.06, 0]} />
            <mesh geometry={rb(H * 0.9, 0.06, 0.4, 0.03)} material={plast(dk(L.cap, 0.85))} position={[0, -0.06, H / 2 + 0.16]} />
          </group>
        )}
        {L.crown && (
          <group position={[0, H / 2 + 0.3, 0]}>
            <mesh material={plast(L.crown, 0.25)}><cylinderGeometry args={[H * 0.5, H * 0.48, 0.24, 8, 1, true]} /></mesh>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <mesh key={k} position={[Math.sin(k * Math.PI / 4) * H * 0.49, 0.22, Math.cos(k * Math.PI / 4) * H * 0.49]} material={plast(L.crown!, 0.25)}><coneGeometry args={[0.08, 0.24, 4]} /></mesh>)}
            <mesh position={[0, 0.02, H * 0.5]}><sphereGeometry args={[0.065, 12, 8]} /><meshStandardMaterial color="#2bff7a" emissive="#1aff6a" emissiveIntensity={1.4} /></mesh>
          </group>
        )}
        {L.bandana && <mesh geometry={rb(H + 0.04, 0.2, H + 0.04, 0.06)} material={plast(L.bandana)} position={[0, H * 0.28, 0]} />}
      </group>
    </group>
  );
};
// elenco no formato novo (cores travadas iguais ao elenco atual)
export const TEO_R6: R6Look = { kind: "teo", skin: "#b9774f", top: "#f2b632", pants: "#2f4f8f", hair: "#2b1a12", hairStyle: "spiky", boots: "#2a2a30" };
