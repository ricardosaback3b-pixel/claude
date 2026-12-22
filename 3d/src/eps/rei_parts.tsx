// Peças do Téo 3D "O Rei do Cristal Verde" (dono, 16/12/2026) — MODELO 2 (CharR6, luz de cinema, sombras).
// Reino: ilha flutuante (topo em y=0) com castelo ao fundo (z<-14), praça na frente do portão, casas, trigo.
// Embaixo da ilha, o CRISTAL VERDE (y≈-30). Mundo dos heróis: cidade apagada, de cabeça pra baixo no céu (y≈+70).
import React from "react";
import * as THREE from "three";
import { R6Look, TEO_R6 } from "../CharR6";
import { B, Cyl, Glow, canvasTex } from "./trem_parts";

// ================= elenco =================
export const REI: R6Look = { ...TEO_R6, crown: "#f2c230", cape: "#2f8f5a" };
export const AVO: R6Look = { skin: "#c98a5c", top: "#9a6ab8", pants: "#5a4a6a", apron: "#f4f0e6", hair: "#e8e8ee", hairStyle: "bun", lash: true, glasses: undefined, boots: "#3a2a20" };
export const RELOGIO: R6Look = { skin: "#f0c8a8", top: "#4ab8e8", pants: "#1f3a6a", stripes: "#e8f6ff", hair: "#e8a030", hairStyle: "braids", lash: true, belt: "#1f3a6a", boots: "#1f3a6a" };
export const LAVA: R6Look = { skin: "#4a2a22", top: "#3a2420", pants: "#2a1a16", stripes: "#ff6a1a", hairStyle: "none", boots: "#1a0e0a" };
export const ESPELHO: R6Look = { skin: "#e0b090", top: "#a8b4c4", pants: "#5a6474", belt: "#3a4454", pockets: true, cap: "#7a8494", boots: "#2a2a30" };
export const VELOZ: R6Look = { skin: "#a8693f", top: "#7a3ad8", pants: "#2a1a4a", stripes: "#f4f0ff", hair: "#f4f4f4", hairStyle: "spiky", zip: true, boots: "#f4f4f4" };
export const POVO: R6Look[] = [
  { skin: "#f0c8a8", top: "#c8282a", pants: "#3a3a44", hair: "#3a2416", hairStyle: "short", belt: "#2a2a2a", boots: "#2a2a2a" },
  { skin: "#a8693f", top: "#d9a62a", pants: "#2b3a67", stripes: "#f4e6c0", hair: "#222", hairStyle: "spiky", boots: "#3a2a20" },
  { skin: "#e8c0a0", top: "#5a7a9a", pants: "#3a3a44", hair: "#c4502a", hairStyle: "bob", lash: true, boots: "#2a2a2a" },
  { skin: "#c98a5c", top: "#7a58a8", pants: "#56407a", hair: "#3a2416", hairStyle: "bun", lash: true, apron: "#f08a24", boots: "#3a2a20" },
  { skin: "#7a4a2e", top: "#2f8a7a", pants: "#4a4a5a", hair: "#1a1010", hairStyle: "braids", lash: true, boots: "#3a2a20" },
];
export const CRIANCA: R6Look[] = [
  { skin: "#e8c0a0", top: "#5a5a6a", pants: "#3a3a44", hair: "#5a3a20", hairStyle: "short", boots: "#2a2a2a" },
  { skin: "#8d5a3b", top: "#6a5a7a", pants: "#3a3a44", hair: "#1a1010", hairStyle: "braids", lash: true, boots: "#2a2a2a" },
  { skin: "#c98a5c", top: "#4a5a6a", pants: "#2a2a34", hair: "#3a2416", hairStyle: "bob", lash: true, boots: "#2a2a2a" },
];
export const ESTATUA: R6Look = { ...TEO_R6, kind: "npc", skin: "#9a9aa2", top: "#8a8a92", pants: "#7a7a82", hair: "#6a6a72", boots: "#6a6a72", crown: "#9a9aa2", cape: "#7a7a82" };

// ================= peças =================
export const Cone: React.FC<{ p: [number, number, number]; r: number; h: number; c: string; seg?: number; rot?: [number, number, number]; e?: string; ei?: number }> = ({ p, r, h, c, seg = 8, rot, e, ei = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <coneGeometry args={[r, h, seg]} />
    <meshStandardMaterial color={c} roughness={0.75} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const stoneTex = () => canvasTex("pedra_rei", 256, 256, (g) => {
  g.fillStyle = "#8a8478"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
    const ox = (y % 2) * 32;
    g.fillStyle = ["#948e82", "#7e786c", "#9a9488", "#86806e"][(x + y * 3) % 4];
    g.fillRect(x * 64 + ox + 2, y * 32 + 2, 60, 28);
  }
});
export const Tower: React.FC<{ p: [number, number, number]; r: number; h: number; roof?: string }> = ({ p, r, h, roof = "#2f8f5a" }) => (
  <group position={p}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 1.05, h, 16]} /><meshStandardMaterial map={stoneTex()} roughness={0.9} /></mesh>
    <Cone p={[0, h + r * 1.1, 0]} r={r * 1.25} h={r * 2.2} c={roof} seg={16} />
    {[0.35, 0.6].map((k) => <B key={k} s={[0.5, 0.8, 0.1]} p={[0, h * k, r + 0.02]} c="#ffd890" e="#ffb040" ei={1.2} cast={false} />)}
  </group>
);
export const House: React.FC<{ p: [number, number, number]; c: string; rotY?: number; lit?: number; s?: number }> = ({ p, c, rotY = 0, lit = 1, s = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <B s={[3, 2.6, 3]} p={[0, 1.3, 0]} c={c} />
    <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.5, 1.6, 4]} /><meshStandardMaterial color="#8a3a2a" roughness={0.8} /></mesh>
    <B s={[0.7, 0.7, 0.08]} p={[-0.7, 1.6, 1.52]} c="#ffd890" e="#ffa030" ei={1.4 * lit} cast={false} />
    <B s={[0.7, 0.7, 0.08]} p={[0.7, 1.6, 1.52]} c="#ffd890" e="#ffa030" ei={1.4 * lit} cast={false} />
    <B s={[0.7, 1.3, 0.08]} p={[0, 0.65, 1.52]} c="#5a3a20" />
    <B s={[0.4, 1.2, 0.4]} p={[0.9, 3.6, -0.6]} c="#6a6a6a" />
  </group>
);
export const Castle: React.FC<{ z?: number }> = ({ z = -22 }) => (
  <group position={[0, 0, z]}>
    <mesh position={[0, 4, 0]} castShadow receiveShadow><boxGeometry args={[22, 8, 6]} /><meshStandardMaterial map={stoneTex()} roughness={0.9} /></mesh>
    {Array.from({ length: 11 }, (_, i) => <B key={i} s={[1, 1, 6.2]} p={[-10 + i * 2, 8.5, 0]} c="#8a8478" />)}
    <B s={[4, 5.4, 0.3]} p={[0, 2.7, 3.05]} c="#3a2614" />
    <mesh position={[0, 5.4, 3.06]}><circleGeometry args={[2, 24, 0, Math.PI]} /><meshStandardMaterial color="#3a2614" /></mesh>
    <Tower p={[-11, 0, 0]} r={2.2} h={13} />
    <Tower p={[11, 0, 0]} r={2.2} h={13} />
    <Tower p={[0, 0, -6]} r={3} h={20} />
    <Tower p={[-6, 0, -5]} r={1.6} h={15} />
    <Tower p={[6, 0, -5]} r={1.6} h={15} />
    {[-6, 6].map((x) => <group key={x}><B s={[1.6, 4, 0.08]} p={[x, 5, 3.05]} c="#2f8f5a" /><B s={[0.6, 0.6, 0.1]} p={[x, 5.6, 3.1]} c="#2bff7a" e="#1aff6a" ei={1} cast={false} /></group>)}
  </group>
);
// Cristal verde (sob a ilha ou solto). glow 0..1
export const Crystal: React.FC<{ p: [number, number, number]; s?: number; glow?: number; t?: number }> = ({ p, s = 1, glow = 1, t = 0 }) => (
  <group position={p} scale={s} rotation={[0, t * 0.3, 0]}>
    <mesh><octahedronGeometry args={[3, 0]} /><meshStandardMaterial color="#2bd86a" emissive="#14ff6a" emissiveIntensity={0.6 + 1.4 * glow} roughness={0.15} metalness={0.1} transparent opacity={0.92} /></mesh>
    {[0, 1, 2, 3, 4].map((k) => (
      <mesh key={k} position={[Math.sin(k * 1.3) * 2.2, -0.6 + (k % 3) * 0.5, Math.cos(k * 1.3) * 2.2]} rotation={[0.4 * k, k, 0.3]}><octahedronGeometry args={[0.9, 0]} /><meshStandardMaterial color="#3ae07a" emissive="#14ff6a" emissiveIntensity={0.5 + glow} roughness={0.2} /></mesh>
    ))}
    <Glow p={[0, 0, 0]} s={14} c="#4aff8a" o={0.55 * glow} />
    <pointLight intensity={120 * glow} distance={40} color="#5aff9a" />
  </group>
);
// Ilha: topo de grama em y=0, rocha embaixo; cristal em y=-30
export const Island: React.FC<{ glow?: number; t?: number; crystal?: boolean }> = ({ glow = 1, t = 0, crystal = true }) => (
  <group>
    <mesh position={[0, -0.5, -10]} receiveShadow><cylinderGeometry args={[34, 30, 1, 40]} /><meshStandardMaterial color="#5a9a3a" roughness={0.95} /></mesh>
    <mesh position={[0, -14, -10]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[31, 26, 12]} /><meshStandardMaterial color="#6a5a4a" roughness={1} flatShading /></mesh>
    <mesh position={[0, -1.3, -10]}><cylinderGeometry args={[31, 31, 0.8, 12]} /><meshStandardMaterial color="#5a4a3a" roughness={1} /></mesh>
    {crystal && <Crystal p={[0, -31, -10]} s={1.8} glow={glow} t={t} />}
  </group>
);
// Praça + rua de pedra até o portão
export const Plaza: React.FC = () => (
  <group>
    <mesh position={[0, 0.01, -6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[11, 40]} /><meshStandardMaterial color="#b8ae98" roughness={0.95} /></mesh>
    <mesh position={[0, 0.012, -15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5, 12]} /><meshStandardMaterial color="#a89e88" roughness={0.95} /></mesh>
  </group>
);
export const Wheat: React.FC<{ p: [number, number, number]; t: number }> = ({ p, t }) => (
  <group position={p}>
    {Array.from({ length: 48 }, (_, i) => {
      const x = (i % 8) * 0.7 - 2.5, z = Math.floor(i / 8) * 0.7 - 2;
      return <B key={i} s={[0.12, 1.1, 0.12]} p={[x, 0.55, z]} r={[Math.sin(t * 2 + i) * 0.12, 0, 0.1]} c="#e8c050" cast={false} />;
    })}
  </group>
);
// Reino completo (exterior)
export const Kingdom: React.FC<{ t: number; glow?: number; lit?: number; snow?: boolean; crystal?: boolean }> = ({ t, glow = 1, lit = 1, snow = false, crystal = true }) => (
  <group>
    <Island glow={glow} t={t} crystal={crystal} />
    <Castle />
    <Plaza />
    {[[-14, -4, 0.6], [-17, 4, 0.9], [14, -3, -0.6], [17, 5, -0.9], [-9, 8, 0.3], [9, 9, -0.3], [-21, -12, 1.2], [21, -12, -1.2]].map(([x, z, r], i) => (
      <House key={i} p={[x, 0, z]} rotY={r} c={["#e8d8b8", "#d8b890", "#c8d8e8", "#e8c8b8"][i % 4]} lit={lit} />
    ))}
    <Wheat p={[-22, 0, 6]} t={t} />
    <Wheat p={[22, 0, 6]} t={t + 2} />
    {snow && Array.from({ length: 80 }, (_, i) => <B key={i} s={[0.08, 0.08, 0.08]} p={[((i * 37) % 40) - 20, ((i * 13 + 40 - t * 2.5 * (1 + (i % 3) * 0.3)) % 14), ((i * 23) % 30) - 15]} c="#fff" cast={false} />)}
  </group>
);
export const Moon: React.FC<{ p?: [number, number, number]; s?: number; c?: string }> = ({ p = [60, 70, -180], s = 12, c = "#d8ffe4" }) => (
  <group position={p}>
    <mesh><sphereGeometry args={[s, 32, 16]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
    <Glow p={[0, 0, 0]} s={s * 5} c="#7aff9a" o={0.45} />
  </group>
);
// Mundo dos heróis de cabeça pra baixo no céu (y=top, prédios pendurados pra baixo)
export const UpsideWorld: React.FC<{ y?: number; dark?: number; sun?: number }> = ({ y = 70, dark = 1, sun = 0 }) => (
  <group position={[0, y, -20]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[220, 220]} /><meshStandardMaterial color={sun > 0 ? "#5a7a4a" : "#2a2a34"} side={THREE.DoubleSide} roughness={1} /></mesh>
    {Array.from({ length: 30 }, (_, i) => {
      const x = ((i * 47) % 120) - 60, z = ((i * 31) % 100) - 60, h = 6 + ((i * 7) % 14);
      return <B key={i} s={[5, h, 5]} p={[x, -h / 2, z]} c={["#5a5a70", "#64607a", "#54546a"][i % 3]} cast={false} e="#20203a" ei={0.6} />;
    })}
    {sun > 0 && <group position={[10, -4, -30]}><mesh><sphereGeometry args={[5 * sun, 24, 12]} /><meshBasicMaterial color="#ffe89a" toneMapped={false} /></mesh><Glow p={[0, 0, 0]} s={40 * sun} c="#ffd870" o={0.8} /><pointLight intensity={400 * sun} distance={200} color="#ffe0a0" /></group>}
    <pointLight position={[0, -20, 0]} intensity={dark ? 400 : 0} distance={120} color="#8a8ad0" />
  </group>
);
// Rachadura no céu: linha em zigue-zague brilhante
export const Crack: React.FC<{ k: number; y?: number }> = ({ k, y = 48 }) => {
  const pts = [[-40, 0], [-28, 3], [-18, -2], [-8, 4], [0, -1], [9, 3], [20, -3], [31, 2], [42, -1]];
  const n = Math.max(1, Math.round(k * (pts.length - 1)));
  return (
    <group position={[0, y, -60]}>
      {pts.slice(0, n).map((p, i) => {
        const q = pts[i + 1]; const dx = q[0] - p[0], dy = q[1] - p[1];
        const len = Math.hypot(dx, dy);
        return <mesh key={i} position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx)]}><boxGeometry args={[len, 0.9 + 1.6 * k, 0.5]} /><meshBasicMaterial color="#e8f4ff" toneMapped={false} /></mesh>;
      })}
      <Glow p={[0, 0, 1]} s={110 * k} c="#a8c8ff" o={0.35} />
    </group>
  );
};
// Cidade apagada dos heróis (no chão, para closes)
export const DarkCity: React.FC<{ sun?: number }> = ({ sun = 0 }) => (
  <group>
    {sun === 0 && <directionalLight position={[10, 30, 20]} intensity={1.1} color="#8a9aff" />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial color={sun > 0 ? "#6a7a5a" : "#2a2a32"} roughness={1} /></mesh>
    {Array.from({ length: 22 }, (_, i) => {
      const x = ((i * 47) % 60) - 30, z = -12 - ((i * 31) % 40), h = 6 + ((i * 7) % 12);
      return <group key={i}><B s={[5, h, 5]} p={[x, h / 2, z]} c={["#6a6a80", "#74708a", "#646478"][i % 3]} />{[0, 1, 2].map((r) => <B key={r} s={[0.8, 0.8, 0.05]} p={[x - 1.2 + r * 1.2, h * 0.6, z + 2.53]} c={sun > 0 ? "#ffe8a0" : "#1a1a22"} e={sun > 0 ? "#ffb040" : "#000"} ei={sun > 0 ? 0.8 : 0} cast={false} />)}</group>;
    })}
  </group>
);
export const Candle: React.FC<{ p: [number, number, number]; t: number; on?: number }> = ({ p, t, on = 1 }) => (
  <group position={p}>
    <Cyl p={[0, 0.15, 0]} r={0.07} h={0.3} c="#f4f0e6" />
    {on > 0 && <><mesh position={[0, 0.36 + Math.sin(t * 20) * 0.01, 0]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#ffd060" toneMapped={false} /></mesh><Glow p={[0, 0.38, 0]} s={1.2} c="#ffb040" o={0.8 * on} /><pointLight position={[0, 0.5, 0]} intensity={6 * on} distance={4} color="#ffb060" /></>}
  </group>
);
// Salão do castelo: corredor com portas, tapete vermelho comprido, trono no fundo (z=-20)
export const Hall: React.FC<{ wet?: number }> = ({ wet = 0 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} receiveShadow><planeGeometry args={[12, 34]} /><meshStandardMaterial map={stoneTex()} roughness={0.8} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -8]} receiveShadow><planeGeometry args={[3, 32]} /><meshStandardMaterial color="#a81e2a" roughness={0.9 - 0.7 * wet} metalness={0.1 * wet} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 6, 4, -8]} rotation={[0, -sd * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[34, 8]} /><meshStandardMaterial map={stoneTex()} roughness={0.9} /></mesh>)}
    <mesh position={[0, 4, -25]} receiveShadow><planeGeometry args={[12, 8]} /><meshStandardMaterial map={stoneTex()} roughness={0.9} /></mesh>
    {[-1, 1].map((sd) => [6, 0, -6, -12, -18].map((z, i) => (
      <group key={sd + "" + i}>
        <B s={[0.15, 3.2, 1.8]} p={[sd * 5.92, 1.6, z]} c="#5a3a20" />
        <B s={[0.1, 2.4, 0.9]} p={[sd * 5.9, 4.8, z - 3]} c="#2f8f5a" />
        <mesh position={[sd * 5.6, 3.4, z - 3]}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#ffd060" toneMapped={false} /></mesh>
        <Glow p={[sd * 5.5, 3.4, z - 3]} s={1.6} c="#ffb040" o={0.7} />
        <pointLight position={[sd * 5.2, 3.4, z - 3]} intensity={10} distance={8} color="#ffb060" />
      </group>
    )))}
    {/* trono */}
    <group position={[0, 0, -22]}>
      <B s={[4, 0.6, 3]} p={[0, 0.3, 0]} c="#8a8478" />
      <B s={[2.2, 1.2, 1.6]} p={[0, 1.2, 0]} c="#2f8f5a" />
      <B s={[2.4, 4, 0.5]} p={[0, 2.6, -0.8]} c="#f2c230" metal={0.4} rough={0.4} />
      <B s={[0.5, 0.5, 0.1]} p={[0, 4.0, -0.5]} c="#2bff7a" e="#1aff6a" ei={1.2} cast={false} />
    </group>
  </group>
);
// Casa da avó por dentro: mesa, janela com o prato de sopa, lua lá fora
export const AvoRoom: React.FC<{ t: number; soup?: boolean; steam?: number; hole?: number }> = ({ t, soup = true, steam = 1, hole = 0 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><meshStandardMaterial color="#8a5a3a" roughness={0.8} /></mesh>
    <mesh position={[0, 2.5, -3]} receiveShadow><planeGeometry args={[10, 5]} /><meshStandardMaterial color="#e8d8b8" roughness={0.9} /></mesh>
    <mesh position={[-4, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[10, 5]} /><meshStandardMaterial color="#e0d0b0" roughness={0.9} /></mesh>
    {/* janela */}
    <B s={[2.4, 0.15, 0.5]} p={[1.5, 1.6, -2.8]} c="#6a4a2a" />
    <mesh position={[1.5, 2.6, -2.99]}><planeGeometry args={[2.2, 1.9]} /><meshBasicMaterial color="#1a2a4a" toneMapped={false} /></mesh>
    <mesh position={[1.9, 3.0, -2.98]}><circleGeometry args={[0.32, 24]} /><meshBasicMaterial color="#d8ffe4" toneMapped={false} /></mesh>
    <B s={[2.4, 0.1, 0.1]} p={[1.5, 2.6, -2.95]} c="#6a4a2a" /><B s={[0.1, 1.9, 0.1]} p={[1.5, 2.6, -2.95]} c="#6a4a2a" />
    {/* prato no parapeito */}
    {soup && <group position={[1.5, 1.7, -2.75]}>
      <mesh><cylinderGeometry args={[0.36, 0.22, 0.18, 24]} /><meshStandardMaterial color="#f4f0e6" roughness={0.4} /></mesh>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.31, 24]} /><meshStandardMaterial color="#e8a040" roughness={0.3} /></mesh>
      {steam > 0 && [0, 1, 2].map((k) => <Glow key={k} p={[Math.sin(t * 2 + k) * 0.08, 0.3 + ((t * 0.5 + k * 0.33) % 1) * 0.6, 0]} s={0.5} c="#ffffff" o={0.25 * steam} />)}
    </group>}
    {/* mesa */}
    <B s={[2.4, 0.12, 1.4]} p={[-1.4, 1.0, -0.6]} c="#7a4a2a" />
    {[[-2.4, -1.1], [-0.4, -1.1], [-2.4, -0.1], [-0.4, -0.1]].map(([x, z], i) => <B key={i} s={[0.12, 1, 0.12]} p={[x, 0.5, z]} c="#5a3a20" />)}
    {/* lâmpada */}
    <mesh position={[-1, 4.4, 0]}><sphereGeometry args={[0.18, 12, 8]} /><meshBasicMaterial color="#ffe0a0" toneMapped={false} /></mesh>
    <pointLight position={[-1, 4.2, 0]} intensity={30} distance={12} color="#ffd8a0" castShadow />
    <hemisphereLight args={["#ffe8c8", "#3a2a1a", 0.7]} />
    {/* telhado com buraco */}
    <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[10, 10]} /><meshStandardMaterial color="#6a4a2a" side={THREE.DoubleSide} /></mesh>
    {hole > 0 && <mesh position={[1.5, 4.99, -2.2]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.9 * hole, 7]} /><meshBasicMaterial color="#0e1630" side={THREE.DoubleSide} /></mesh>}
  </group>
);
// Nuvens de bloco
export const Clouds: React.FC<{ y?: number; t?: number; n?: number; c?: string }> = ({ y = 0, t = 0, n = 14, c = "#f4f4fa" }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const x = ((i * 37) % 40) - 20, z = ((i * 53) % 40) - 30, yy = y + ((i * 11) % 9) - 4;
      return <group key={i} position={[x + Math.sin(t * 0.3 + i) * 0.5, yy, z]}>{[0, 1, 2].map((k) => <B key={k} s={[3 + k, 1.4, 2.4]} p={[k * 1.6 - 1.6, (k % 2) * 0.4, 0]} c={c} cast={false} />)}</group>;
    })}
  </group>
);
// Escudo de espelho (hexagonal, não redondo)
export const Mirror: React.FC<{ p: [number, number, number]; rotY?: number; flash?: number }> = ({ p, rotY = 0, flash = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.95, 0.95, 0.12, 6]} /><meshStandardMaterial color="#e8f0ff" metalness={0.95} roughness={0.08} emissive="#a8d8ff" emissiveIntensity={0.25 + 2 * flash} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}><cylinderGeometry args={[1.05, 1.05, 0.08, 6]} /><meshStandardMaterial color="#5a6474" metalness={0.6} roughness={0.4} /></mesh>
    {flash > 0 && <Glow p={[0, 0, 0.3]} s={4 * flash} c="#c8f0ff" o={0.9} />}
  </group>
);
// Raio verde entre dois pontos
export const Beam: React.FC<{ a: [number, number, number]; b: [number, number, number]; w?: number; c?: string }> = ({ a, b, w = 0.18, c = "#3aff8a" }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return (
    <group position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[e.x, e.y, e.z]}>
      <mesh><cylinderGeometry args={[w, w, len, 10]} /><meshBasicMaterial color="#e8fff0" toneMapped={false} /></mesh>
      <mesh><cylinderGeometry args={[w * 2.6, w * 2.6, len, 10]} /><meshBasicMaterial color={c} transparent opacity={0.45} toneMapped={false} /></mesh>
    </group>
  );
};
// Relógio de bolso grande (da menina) e onda azul de tempo congelado
export const Watch: React.FC<{ p: [number, number, number]; t: number; s?: number; rotY?: number }> = ({ p, t, s = 1, rotY = 0 }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 0.12, 32]} /><meshStandardMaterial color="#f2c230" metalness={0.6} roughness={0.3} /></mesh>
    <mesh position={[0, 0, 0.065]}><circleGeometry args={[0.42, 32]} /><meshBasicMaterial color="#f4f8ff" /></mesh>
    <mesh position={[0, 0, 0.07]} rotation={[0, 0, -t * 3]}><planeGeometry args={[0.04, 0.36]} /><meshBasicMaterial color="#111" /></mesh>
    <Glow p={[0, 0, 0.2]} s={2.2} c="#7ad0ff" o={0.6} />
  </group>
);
export const Bucket: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.35, 0.28, 0.6, 16]} /><meshStandardMaterial color="#5a8ad8" roughness={0.5} /></mesh>
    <mesh position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.32, 16]} /><meshStandardMaterial color="#a8d8ff" roughness={0.1} /></mesh>
  </group>
);
export const Bowl: React.FC<{ p: [number, number, number]; t: number; steam?: number; s?: number }> = ({ p, t, steam = 1, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh><cylinderGeometry args={[0.36, 0.22, 0.18, 24]} /><meshStandardMaterial color="#f4f0e6" roughness={0.4} /></mesh>
    <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.31, 24]} /><meshStandardMaterial color="#e8a040" roughness={0.3} /></mesh>
    {steam > 0 && [0, 1, 2, 3].map((k) => <Glow key={k} p={[Math.sin(t * 2 + k) * 0.1, 0.3 + ((t * 0.6 + k * 0.25) % 1) * 0.8, 0]} s={0.6} c="#ffffff" o={0.3 * steam} />)}
  </group>
);
export const Lanterns: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2; const x = Math.cos(a) * 9, z = -6 + Math.sin(a) * 9;
      const c = ["#ff6a4a", "#ffd040", "#4aff8a", "#4ab8ff"][i % 4];
      return <group key={i} position={[x, 4.2 + Math.sin(t * 2 + i) * 0.08, z]}><mesh><boxGeometry args={[0.35, 0.45, 0.35]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh><Glow p={[0, 0, 0]} s={1.6} c={c} o={0.6} /></group>;
    })}
    <pointLight position={[0, 5, -6]} intensity={80} distance={30} color="#ffd8a0" />
  </group>
);
