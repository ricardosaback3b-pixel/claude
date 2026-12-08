// Personagem no formato de bloco clássico (pedido do dono 8/12/2026, referência @poderirvem):
// cabeça arredondada menor que o tronco, tronco 2x2x1, braços e pernas 1x2x1 retos,
// roupa com detalhes desenhados na superfície (alças, zíper, cinto, bolsos, botas com cadarço), plástico liso sem contorno.
import React from "react";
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
  gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.25, "rgba(255,235,170,0.55)"); gr.addColorStop(1, "rgba(255,220,140,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _glow = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  return _glow;
};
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
    // gola em V
    g.fillStyle = dk(L.top, 0.7); g.beginPath(); g.moveTo(170, 0); g.lineTo(256, 95); g.lineTo(342, 0); g.closePath(); g.fill();
    g.fillStyle = L.skin; g.beginPath(); g.moveTo(195, 0); g.lineTo(256, 70); g.lineTo(317, 0); g.closePath(); g.fill();
    if (L.zip) { g.fillStyle = dk(L.top, 0.7); g.fillRect(244, 80, 24, 370); g.fillStyle = "#e8e8e8"; for (let y = 84; y < 448; y += 10) g.fillRect(250, y, 12, 5); g.fillStyle = "#cfcfcf"; g.fillRect(242, 86, 28, 34); g.strokeStyle = "#9a9a9a"; g.lineWidth = 5; g.beginPath(); g.arc(256, 136, 12, 0, 7); g.stroke(); stitch(g, 236, 80, 236, 450); stitch(g, 276, 80, 276, 450); }
    if (L.pockets) for (const x of [70, 330]) { g.fillStyle = dk(L.top, 0.82); g.fillRect(x, 120, 112, 100); g.fillStyle = dk(L.top, 0.65); g.fillRect(x - 4, 116, 120, 30); g.fillStyle = "#222"; g.beginPath(); g.arc(x + 56, 140, 7, 0, 7); g.fill(); stitch(g, x + 6, 150, x + 6, 214); stitch(g, x + 106, 150, x + 106, 214); stitch(g, x + 6, 214, x + 106, 214); }
    if (L.tag) { g.fillStyle = "#f4f0e6"; g.fillRect(320, 250, 140, 50); g.fillStyle = "#222"; g.font = "bold 34px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText(L.tag, 390, 288); }
    if (L.apron) { g.fillStyle = L.apron; g.fillRect(120, 200, 272, 312); g.fillStyle = dk(L.apron, 0.8); g.fillRect(190, 330, 132, 80); }
    if (L.straps) { g.fillStyle = L.straps; g.fillRect(105, 0, 40, 450); g.fillRect(367, 0, 40, 450); g.fillStyle = "#d8b04a"; g.fillRect(100, 400, 50, 30); g.fillRect(362, 400, 50, 30); }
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
const Hair: React.FC<{ L: R6Look; hidden?: boolean }> = ({ L }) => {
  const h = L.hair ?? "#2b1a12";
  const st = L.hairStyle ?? (L.kind === "teo" ? "spiky" : "short");
  const H = 1.25 * U;
  const P = (s: [number, number, number], p: [number, number, number], rot?: [number, number, number]) => (
    <mesh geometry={rb(s[0], s[1], s[2], Math.min(0.1, s[0] / 3, s[1] / 3))} material={plast(h, 0.7)} position={p} rotation={rot} />
  );
  if (st === "none") return null;
  return (
    <group>
      {P([H + 0.08, 0.22, H + 0.06], [0, H / 2 + 0.02, -0.02])}
      {P([H + 0.08, H * 0.7, 0.2], [0, H * 0.12, -H / 2 - 0.03])}
      {(st === "bob" || st === "braids" || st === "bun") && [-1, 1].map((sd) => <React.Fragment key={sd}>{P([0.16, H * 0.8, H * 0.9], [sd * (H / 2 + 0.05), 0, -0.05])}</React.Fragment>)}
      {st === "spiky" && [-0.3, -0.1, 0.1, 0.3].map((x, i) => <React.Fragment key={x}>{P([0.24, 0.24, 0.36], [x, H / 2 + 0.14 + (i % 2) * 0.05, 0.12], [0.35, 0, (i - 1.5) * 0.2])}</React.Fragment>)}
      {(st === "spiky" || st === "short") && P([0.36, 0.18, 0.2], [-0.22, H / 2 - 0.08, H / 2 + 0.02], [0.4, 0, 0.2])}
      {st === "bun" && P([0.4, 0.34, 0.36], [0, H / 2 + 0.24, -0.2])}
      {st === "braids" && [-1, 1].map((sd) => <React.Fragment key={"b" + sd}>{P([0.18, 0.8, 0.18], [sd * (H / 2 + 0.04), -0.5, 0.05])}</React.Fragment>)}
    </group>
  );
};
export const CharR6: React.FC<{ look: R6Look; pos: [number, number, number]; rotY?: number; expr?: Expr; mouth?: number; armR?: number; armL?: number; walk?: number | null; scale?: number; bob?: number; lamp?: boolean; idle?: number }> = ({ look: L, pos, rotY = 0, expr = "neutral", mouth = 0, armR = 0, armL = 0, walk = null, scale = 1, bob = 0, lamp = true, idle = 0 }) => {
  // movimento fluido: pernas em seno, braços com atraso de fase e "ease" (mais tempo nas pontas), corpo sobe/desce e balança
  const sw = walk === null ? 0 : Math.sin(walk) * 0.55;
  const ease = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.8);
  const swA = walk === null ? Math.sin(idle * 1.6) * 0.04 : ease(Math.sin(walk - 0.25)) * 0.6;
  const yb = walk === null ? Math.sin(idle * 2) * 0.015 : Math.abs(Math.cos(walk)) * 0.07;
  const sway = walk === null ? 0 : Math.sin(walk) * 0.035;
  const H = 1.25 * U;
  const q = (v: number) => Math.round(v * 4) / 4;
  const face = faceTex((L.kind ?? "npc") + (L.lash ? "L" : ""), expr, { lash: L.lash, mouthOpen: q(mouth) });
  const tt = torsoTex(L);
  return (
    <group position={[pos[0], pos[1] + bob + yb, pos[2]]} rotation={[0, rotY, sway]} scale={scale}>
      {/* pernas 1x2x1 (fenda entre elas) */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * (U / 2 + 0.01), 2 * U, 0]} rotation={[sd * sw, 0, 0]}>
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
      {/* braços em 3 peças com divisórias (dono 8/12): braço de cima → cotovelo → antebraço → punho → mão */}
      {[-1, 1].map((sd) => {
        const shoulder = -sd * swA + (sd > 0 ? armR : armL);
        const fwd = Math.max(0, -shoulder); // quanto o braço está indo pra frente
        const bend = -(0.28 + 0.55 * Math.min(1, fwd / 0.6) + (walk === null ? 0.05 * Math.sin(idle * 1.6 + sd) : 0));
        const UP = 0.95 * U, LO = 0.72 * U, HD = 0.42 * U;
        return (
          <group key={sd} position={[sd * (1.5 * U + 0.02), 4 * U - 0.1, 0]} rotation={[shoulder, 0, sd * (0.03 + Math.abs(swA) * 0.05)]}>
            <Box s={[U - 0.02, UP, U]} c={L.top} p={[0, -UP / 2 + 0.1, 0]} front={upperTex(L)} r={0.06} />
            {/* cotovelo: articulação escura + antebraço */}
            <group position={[0, -UP + 0.08, 0]} rotation={[bend, 0, 0]}>
              <mesh geometry={rb(U - 0.1, 0.06, U - 0.1, 0.02)} material={plast(dk(L.top, 0.4), 0.9)} />
              <Box s={[U - 0.04, LO, U - 0.03]} c={L.top} p={[0, -LO / 2 - 0.04, 0]} front={lowerTex(L)} r={0.06} />
              {/* punho + mão em bloco próprio */}
              <group position={[0, -LO - 0.08, 0]} rotation={[bend * 0.25, 0, 0]}>
                <mesh geometry={rb(U - 0.16, 0.05, U - 0.16, 0.02)} material={plast(dk(L.skin, 0.55), 0.9)} />
                <mesh geometry={rb(U * 0.86, HD, U * 0.82, 0.08)} material={plast(L.skin, 0.45)} position={[0, -HD / 2 - 0.03, 0.02]} />
              </group>
            </group>
          </group>
        );
      })}
      {/* cabeça arredondada */}
      <group position={[0, 4 * U + H / 2 + 0.02, 0]} rotation={[0, 0, -sway * 1.4]}>
        <mesh geometry={rb(H, H, H, 0.26)} material={plast(L.skin, 0.45)} />
        <mesh position={[0, -0.02, H / 2 + 0.004]}><planeGeometry args={[H * 0.9, H * 0.9]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh>
        {L.beard && <mesh geometry={rb(H * 0.7, H * 0.32, 0.12, 0.05)} material={plast(L.beard, 0.8)} position={[0, -H * 0.3, H / 2 + 0.03]} />}
        {!L.helmet && !L.cap && <Hair L={L} />}
        {(L.helmet || L.cap) && L.hair && L.hairStyle !== "none" && (
          <group>
            {[-1, 1].map((sd) => <mesh key={sd} geometry={rb(0.14, H * 0.55, H * 0.8, 0.05)} material={plast(L.hair!, 0.7)} position={[sd * (H / 2 + 0.04), -0.05, -0.06]} />)}
            <mesh geometry={rb(H + 0.06, H * 0.55, 0.16, 0.05)} material={plast(L.hair!, 0.7)} position={[0, -0.05, -H / 2 - 0.04]} />
          </group>
        )}
        {L.helmet && (
          <group position={[0, H / 2 - 0.12, 0]}>
            <mesh material={plast(L.helmet, 0.35)}><sphereGeometry args={[H * 0.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            <mesh material={plast(dk(L.helmet, 0.8), 0.35)}><cylinderGeometry args={[H * 0.74, H * 0.74, 0.05, 32]} /></mesh>
            <mesh position={[0, 0.3, H * 0.55]} rotation={[Math.PI / 2, 0, 0]} material={plast("#cfcfcf", 0.25)}><cylinderGeometry args={[0.1, 0.12, 0.12, 20]} /></mesh>
            <mesh position={[0, 0.3, H * 0.55 + 0.065]}><circleGeometry args={[0.085, 20]} /><meshBasicMaterial color="#fffbe0" toneMapped={false} /></mesh>
            <sprite position={[0, 0.3, H * 0.55 + 0.12]} scale={[0.55, 0.55, 1]} material={glowMat()} />
            {lamp && <pointLight position={[0, 0.3, H * 0.55 + 0.4]} color="#fff2c8" intensity={3} distance={4} />}
          </group>
        )}
        {L.cap && (
          <group position={[0, H / 2 - 0.05, 0]}>
            <mesh geometry={rb(H + 0.06, 0.3, H + 0.04, 0.1)} material={plast(L.cap)} position={[0, 0.06, 0]} />
            <mesh geometry={rb(H * 0.9, 0.06, 0.4, 0.03)} material={plast(dk(L.cap, 0.85))} position={[0, -0.06, H / 2 + 0.16]} />
          </group>
        )}
        {L.bandana && <mesh geometry={rb(H + 0.04, 0.2, H + 0.04, 0.06)} material={plast(L.bandana)} position={[0, H * 0.28, 0]} />}
      </group>
    </group>
  );
};
// elenco no formato novo (cores travadas iguais ao elenco atual)
export const TEO_R6: R6Look = { kind: "teo", skin: "#b9774f", top: "#f2b632", pants: "#2f4f8f", hair: "#2b1a12", hairStyle: "spiky", boots: "#2a2a30" };
