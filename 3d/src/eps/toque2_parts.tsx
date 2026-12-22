// Peças da PARTE 2/3 de "Toque de Silêncio" (dono, 18/12/2026) — MODELO 2.
// DENTRO DO CAMINHÃO (x = -200): baú de metal escuro, dois bancos compridos, luz roxa fraca, porta traseira com fresta,
// janelinha preta da cabine, plaquinha "SÓ ABRE NA CHEGADA", confete no chão.
// O GALPÃO (x = 400): prédio de chapa no fim da estrada, porta de aço que sobe, luz colorida piscando lá no fundo.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { R6Look } from "../CharR6";
import { B, Cyl, Label, Glow, canvasTex, mix, VIZ1, VIZ2 } from "./trem_parts";
import { PANT1, PANT2, PANT3, PANT4, V3, signTex } from "./toque_parts";

export const IN = V3(-200, 0, 0);
export const IW = 3.1, IL = 6.2, IH = 4.8; // meia-largura, meia-comprimento, altura do baú
// os seis vizinhos de pantufa (VIZ1/VIZ2 ganham pantufas)
export const PANT5: R6Look = { ...VIZ1, boots: "#a0f4c8" };
export const PANT6: R6Look = { ...VIZ2, boots: "#f4c8a0" };
export const SEATS: { look: R6Look; p: [number, number, number]; rotY: number; ph: number }[] = [
  { look: PANT1, p: V3(-200 - 2.55, -0.08, -3.2), rotY: Math.PI / 2, ph: 0 },
  { look: PANT2, p: V3(-200 - 2.55, -0.08, -0.2), rotY: Math.PI / 2, ph: 0 },
  { look: PANT3, p: V3(-200 - 2.55, -0.08, 2.8), rotY: Math.PI / 2, ph: 0 },
  { look: PANT4, p: V3(-200 + 2.55, -0.08, -2.4), rotY: -Math.PI / 2, ph: 0 },
  { look: PANT5, p: V3(-200 + 2.55, -0.08, 0.6), rotY: -Math.PI / 2, ph: 0 },
  { look: PANT6, p: V3(-200 + 2.55, -0.08, 3.6), rotY: -Math.PI / 2, ph: 0 },
];
const HEAD_Y = 4 * 0.72 + 0.45 + 0.02;

// fone de ouvido (segue a cabeça: mesma rotação do personagem e o mesmo "balançar")
export const Fone: React.FC<{ p: [number, number, number]; rotY: number; tilt?: number; lift?: number; c?: string; on?: number }> = ({ p, rotY, tilt = 0, lift = 0, c = "#22242c", on = 1 }) => (
  <group position={[p[0], p[1] + HEAD_Y, p[2]]} rotation={[0, rotY, 0]}>
    <group rotation={[tilt, 0, 0]} position={[0, lift, 0]}>
      <B s={[1.08, 0.12, 0.22]} p={[0, 0.52, 0]} c={c} rough={0.5} cast={false} />
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <B s={[0.1, 0.4, 0.2]} p={[sd * 0.5, 0.32, 0]} c={c} rough={0.5} cast={false} />
          <B s={[0.18, 0.42, 0.42]} p={[sd * 0.53, 0.0, 0]} c={c} rough={0.4} cast={false} />
          <B s={[0.04, 0.1, 0.1]} p={[sd * 0.63, 0.0, 0]} c="#3aff7a" e="#3aff7a" ei={2.5 * on} cast={false} />
        </group>
      ))}
      {on > 0 && <Glow p={[0.66, 0, 0]} s={0.5} c="#3aff7a" o={0.6 * on} />}
    </group>
  </group>
);

// confete espalhado num retângulo do chão
export const ConfettiFloor: React.FC<{ c: [number, number, number]; w: number; l: number; n?: number; t: number; seed?: number }> = ({ c, w, l, n = 60, t, seed = 5 }) => {
  const items = useMemo(() => { let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); return Array.from({ length: n }, () => [r(), r(), r(), Math.floor(r() * 6)]); }, [n, seed]);
  const cols = ["#ff3b6a", "#ffd400", "#3af0ff", "#7aff5a", "#ff8a20", "#c86aff"];
  return <>{items.map(([a, b, k, ci], i) => <B key={i} s={[0.14, 0.02, 0.14]} p={[c[0] + (a - 0.5) * w, c[1] + 0.02, c[2] + (b - 0.5) * l]} r={[0, k * 6, 0]} c={cols[ci]} e={cols[ci]} ei={0.5 + 0.5 * Math.max(0, Math.sin(t * 5 + i))} cast={false} />)}</>;
};

const metalTex = () =>
  canvasTex("mtl2", 256, 256, (g) => {
    g.fillStyle = "#2a2a32"; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 32) { g.fillStyle = "#3a3a44"; g.fillRect(x, 0, 6, 256); g.fillStyle = "#1a1a20"; g.fillRect(x + 6, 0, 3, 256); }
    for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.1)"; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  });
export const tagTex = () =>
  canvasTex("tag38", 512, 256, (g) => {
    g.fillStyle = "#f6f0dc"; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#c8201a"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 236);
    g.fillStyle = "#1a1a2a"; g.textAlign = "center"; g.font = "900 70px Montserrat, sans-serif"; g.fillText("CONVIDADO", 256, 96);
    g.fillStyle = "#c8201a"; g.font = "900 120px Montserrat, sans-serif"; g.fillText("Nº 38", 256, 216);
    g.fillStyle = "#888"; g.beginPath(); g.arc(40, 128, 14, 0, Math.PI * 2); g.fill();
  });

// ================= DENTRO DO CAMINHÃO =================
export const Inside: React.FC<{ t: number; street?: number; doorOpen?: number; dark?: number }> = ({ t, street = 1, doorOpen = 0, dark = 0 }) => {
  const X = IN[0];
  const pass = street * Math.pow(Math.max(0, Math.sin(t * 3.1)), 6); // postes passando pela fresta
  const mt = metalTex();
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const ref = useRef<THREE.SpotLight>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.target = tgt; });
  return (
    <group>
      {/* chão de chapa, paredes, teto */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[X, 0, 0]} receiveShadow><planeGeometry args={[IW * 2, IL * 2]} /><meshStandardMaterial map={mt} color="#8a8a96" roughness={0.6} metalness={0.4} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[X + sd * IW, IH / 2, 0]} rotation={[0, -sd * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[IL * 2, IH]} /><meshStandardMaterial map={mt} color="#6a6478" roughness={0.7} metalness={0.3} /></mesh>)}
      <mesh position={[X, IH, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[IW * 2, IL * 2]} /><meshStandardMaterial color="#141418" roughness={0.9} /></mesh>
      {/* parede da frente com a janelinha PRETA da cabine */}
      <mesh position={[X, IH / 2, -IL]} receiveShadow><planeGeometry args={[IW * 2, IH]} /><meshStandardMaterial map={mt} color="#5a5468" roughness={0.7} metalness={0.3} /></mesh>
      <B s={[1.5, 0.8, 0.1]} p={[X, 3.7, -IL + 0.05]} c="#02030a" rough={0.05} metal={0.9} />
      <B s={[1.7, 0.1, 0.14]} p={[X, 4.15, -IL + 0.06]} c="#888" metal={0.7} /><B s={[1.7, 0.1, 0.14]} p={[X, 3.25, -IL + 0.06]} c="#888" metal={0.7} />
      {/* faixa de luz roxa no teto */}
      {[-3.6, 0, 3.6].map((z) => <group key={z}><B s={[0.3, 0.08, 1.6]} p={[X, IH - 0.05, z]} c="#2a1640" e="#a050ff" ei={1.6} cast={false} /><Glow p={[X, IH - 0.3, z]} s={2.4} c="#9a50ff" o={0.35} /></group>)}
      <pointLight position={[X, IH - 0.5, -2.5]} intensity={16} distance={10} decay={1.4} color="#a868ff" />
      <pointLight position={[X, IH - 0.5, 2.5]} intensity={16} distance={9} decay={1.4} color="#a868ff" />
      <primitive object={tgt} position={[X, 0, 0]} />
      <spotLight ref={ref} position={[X + 0.6, IH - 0.3, 1]} angle={1.0} penumbra={0.9} intensity={60 * (1 - dark * 0.5)} distance={14} decay={1.3} color="#c8a0ff" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />
      <hemisphereLight args={["#8a7ab8", "#2a2030", 1.7 * (1 - dark * 0.4)]} />
      {/* corrimão no teto */}
      {[-1.2, 1.2].map((x) => <Cyl key={x} p={[X + x, IH - 0.55, 0]} r={0.05} h={IL * 1.8} rot={[Math.PI / 2, 0, 0]} c="#9a9aa8" metal={0.8} />)}
      {/* bancos compridos */}
      {[-1, 1].map((sd) => <group key={"b" + sd}>
        <B s={[1.3, 0.16, IL * 1.7]} p={[X + sd * (IW - 0.7), 1.0, -0.2]} c="#4a3a2e" />
        <B s={[0.16, 1.3, IL * 1.7]} p={[X + sd * (IW - 0.1), 1.75, -0.2]} c="#3a2e24" />
        {[-4.5, 0, 4.2].map((z) => <B key={z} s={[1.1, 1.0, 0.14]} p={[X + sd * (IW - 0.75), 0.5, z]} c="#22222a" metal={0.6} />)}
      </group>)}
      {/* porta traseira por dentro (z = +IL), duas folhas, fresta de luz da rua no meio */}
      {[-1, 1].map((sd) => <group key={"d" + sd} position={[X + sd * IW, IH / 2, IL]} rotation={[0, sd * doorOpen * 1.7, 0]}>
        <B s={[IW - 0.03, IH, 0.12]} p={[-sd * (IW / 2), 0, 0]} c="#3a3a46" rough={0.4} metal={0.5} />
        <B s={[0.12, 1.2, 0.12]} p={[-sd * (IW - 0.25), -0.3, -0.12]} c="#a8a8b4" metal={0.8} />
      </group>)}
      <B s={[0.04, IH - 0.2, 0.05]} p={[X, IH / 2, IL - 0.02]} c="#fff4d8" e="#ffe0a0" ei={0.2 + 1.6 * pass} cast={false} />
      <pointLight position={[X, 2.4, IL - 0.6]} intensity={2 + 26 * pass} distance={10} decay={1.4} color="#ffd8a0" />
      {/* barra da maçaneta e a plaquinha */}
      <B s={[1.0, 0.14, 0.14]} p={[X, 2.1, IL - 0.18]} c="#c8c8d0" metal={0.8} />
      <mesh position={[X - 1.4, 3.3, IL - 0.08]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.5, 0.75]} /><meshStandardMaterial map={signTex(["SÓ ABRE", "NA CHEGADA"], "#f4d020", "#111", 512, 256)} roughness={0.6} /></mesh>
      {doorOpen > 0 && <><B s={[IW * 2 - 0.2, IH - 0.2, 0.05]} p={[X, IH / 2, IL + 2.5]} c="#05050a" cast={false} /><Glow p={[X, 2.4, IL + 2.4]} s={4} c={["#ff3b9a", "#3af0ff", "#ffd400"][Math.floor(t * 2.5) % 3]} o={0.6 * doorOpen} /></>}
    </group>
  );
};

// ================= O GALPÃO (x = 400) =================
export const GAL = V3(400, 0, 0);
export const GZ = -6; // frente do galpão
const lightCol = (t: number) => ["#ff3b9a", "#3af0ff", "#ffd400", "#7aff5a"][Math.floor(t * 2.5) % 4];
export const Galpao: React.FC<{ t: number; door?: number; sil?: number }> = ({ t, door = 0, sil = 0 }) => {
  const X = GAL[0];
  const lc = lightCol(t);
  const pulse = 0.55 + 0.45 * Math.max(0, Math.sin(t * 7.5));
  const wall = "#5a6068";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[X, -0.01, 0]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#1e2026" roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[X, 0.005, 30]} receiveShadow><planeGeometry args={[10, 70]} /><meshStandardMaterial color="#2c2e36" roughness={0.9} /></mesh>
      {/* paredes de chapa */}
      <B s={[9, 11, 0.4]} p={[X - 8.5, 5.5, GZ]} c={wall} rough={0.5} metal={0.4} />
      <B s={[9, 11, 0.4]} p={[X + 8.5, 5.5, GZ]} c={wall} rough={0.5} metal={0.4} />
      <B s={[8, 4.6, 0.4]} p={[X, 8.7, GZ]} c={wall} rough={0.5} metal={0.4} />
      {[-1, 1].map((sd) => <B key={sd} s={[0.4, 11, 26]} p={[X + sd * 13, 5.5, GZ - 13]} c={wall} rough={0.5} metal={0.4} />)}
      <B s={[26.4, 0.4, 26]} p={[X, 11.2, GZ - 13]} c="#3a3e46" />
      <B s={[26, 11, 0.4]} p={[X, 5.5, GZ - 26]} c="#0c0c10" />
      {/* nervuras da chapa */}
      {Array.from({ length: 12 }, (_, i) => { const x = i < 6 ? X - 12.4 + i * 1.5 : X + 4.9 + (i - 6) * 1.5; return <B key={i} s={[0.12, 11, 0.1]} p={[x, 5.5, GZ + 0.22]} c="#6a7078" cast={false} />; })}
      {/* chão escuro de dentro */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[X, 0.01, GZ - 13]}><planeGeometry args={[26, 26]} /><meshStandardMaterial color="#0a0a0e" roughness={0.8} /></mesh>
      {/* porta de aço que sobe (door 0 fechada → 1 aberta) */}
      <group position={[X, 3.2 + door * 5.6, GZ + 0.15]}>
        <B s={[8, 6.4, 0.16]} p={[0, 0, 0]} c="#7a8088" rough={0.4} metal={0.6} />
        {Array.from({ length: 9 }, (_, i) => <B key={i} s={[8.02, 0.06, 0.2]} p={[0, -3 + i * 0.75, 0]} c="#4a5058" cast={false} />)}
      </group>
      <Label p={[X, 10.0, GZ + 0.25]} txt="GALPÃO 7" bg="#d8b020" fg="#111" s={[3.6, 1.0]} size={110} />
      <Label p={[X + 6.0, 4.0, GZ + 0.25]} txt="22h – 6h" bg="#111" fg="#ff3b30" s={[2.4, 0.8]} size={100} />
      {/* lâmpada de cima da porta */}
      <B s={[0.8, 0.3, 0.5]} p={[X, 11.4 - 0.6, GZ + 0.5]} c="#22222a" e="#ffd890" ei={2} />
      <pointLight position={[X, 10.4, GZ + 2.5]} intensity={90} distance={22} color="#ffcf80" />
      <pointLight position={[X + 9, 6, GZ + 8]} intensity={40} distance={24} color="#8aa0ff" />
      {/* lá no fundo: a luz colorida que pisca */}
      <Glow p={[X, 3.2, GZ - 24]} s={9} c={lc} o={pulse * Math.min(1, door * 1.5 + 0.15)} />
      <B s={[2.2, 1.2, 0.3]} p={[X, 3.2, GZ - 25.5]} c="#111" e={lc} ei={3 * pulse} cast={false} />
      <pointLight position={[X, 3.5, GZ - 21]} intensity={35 * pulse * door} distance={26} decay={1.2} color={lc} />
      {/* pipoca no chão da entrada (pista) */}
      {Array.from({ length: 16 }, (_, i) => <mesh key={"p" + i} position={[X - 2.5 + (i * 0.73) % 5, 0.12, GZ + 0.8 + ((i * 1.37) % 2.4)]}><icosahedronGeometry args={[0.12, 0]} /><meshStandardMaterial color="#fff4d0" roughness={0.9} /></mesh>)}
      {/* silhueta de tranças contra a luz */}
      {sil > 0 && <Silhouette p={[X, 0, GZ - 14 + sil * 5]} />}
    </group>
  );
};
// recorte preto (só a forma: tranças, corpo, pernas), sem rosto
export const Silhouette: React.FC<{ p: [number, number, number] }> = ({ p }) => {
  const k = "#030305";
  return (
    <group position={p}>
      {[-0.37, 0.37].map((x) => <B key={x} s={[0.7, 1.44, 0.7]} p={[x, 0.72, 0]} c={k} rough={1} />)}
      <B s={[1.44, 1.44, 0.72]} p={[0, 2.16, 0]} c={k} rough={1} />
      {[-1, 1].map((sd) => <B key={sd} s={[0.7, 1.5, 0.7]} p={[sd * 1.08, 2.1, 0]} r={[0, 0, sd * 0.06]} c={k} rough={1} />)}
      <B s={[0.9, 0.9, 0.9]} p={[0, 3.35, 0]} c={k} rough={1} />
      {[-1, 1].map((sd) => <group key={"t" + sd}><B s={[0.18, 1.2, 0.18]} p={[sd * 0.55, 2.95, -0.1]} r={[0, 0, sd * 0.12]} c={k} rough={1} /><B s={[0.24, 0.24, 0.24]} p={[sd * 0.62, 2.35, -0.1]} c={k} rough={1} /></group>)}
    </group>
  );
};
export { lightCol, mix };
