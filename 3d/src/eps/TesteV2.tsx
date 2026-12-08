// Teste de visual de personagem (dono 8/12: "olhe o formato dos personagens e as divisórias e os detalhes deles")
// ATUAL (Char com contorno) x NOVO (peças de plástico separadas por fendas, sem contorno, com detalhes de roupa)
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Char, TEO, Look } from "../Scene";
import { faceTex, logoTex } from "../tex";

const geo = new Map<string, THREE.BufferGeometry>();
const rb = (w: number, h: number, d: number, r: number) => {
  const k = [w, h, d, r].join();
  if (!geo.has(k)) geo.set(k, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)));
  return geo.get(k)!;
};
const mats = new Map<string, THREE.Material>();
const plast = (c: string, rough = 0.5) => {
  const k = c + rough;
  if (!mats.has(k)) mats.set(k, new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4 }));
  return mats.get(k)!;
};
const dark = (c: string, k = 0.55) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const P: React.FC<{ s: [number, number, number]; c: string; p?: [number, number, number]; rot?: [number, number, number]; r?: number; rough?: number }> = ({ s, c, p, rot, r = 0.1, rough }) => (
  <mesh geometry={rb(s[0], s[1], s[2], r)} material={plast(c, rough)} position={p} rotation={rot} />
);
// fenda/divisória: uma faixa escura e fina entre peças
const Seam: React.FC<{ s: [number, number, number]; c: string; p: [number, number, number] }> = ({ s, c, p }) => <P s={s} c={dark(c, 0.35)} p={p} r={0.02} rough={0.9} />;

type V2 = Look & { pockets?: boolean; buttons?: boolean; zip?: boolean; stripes?: string; tag?: string; helmet?: string; boots?: string; bandana?: string; overall?: string; freckles?: boolean };
const CharV2: React.FC<{ look: V2; pos: [number, number, number]; rotY?: number; armR?: number }> = ({ look, pos, rotY = 0, armR = 0 }) => {
  const boot = look.boots ?? "#3a2a20";
  const face = faceTex(look.kind + (look.lash ? "L" : ""), "happy", { lash: look.lash });
  const pantsTop = look.overall ?? look.pants;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* pernas separadas (fenda no meio) */}
      {[-0.29, 0.29].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <P s={[0.54, 1.02, 0.6]} c={look.pants} p={[0, 0.82, 0]} r={0.1} />
          <P s={[0.58, 0.36, 0.7]} c={boot} p={[0, 0.18, 0.05]} r={0.1} rough={0.7} />
          <P s={[0.6, 0.08, 0.72]} c={dark(boot, 0.5)} p={[0, 0.03, 0.05]} r={0.03} />
          {[0.12, 0.24].map((y) => (
            <group key={y} position={[0, y + 0.05, 0.41]}>
              <mesh rotation={[0, 0, 0.6]} material={plast("#f2e8d0")}><boxGeometry args={[0.24, 0.03, 0.02]} /></mesh>
              <mesh rotation={[0, 0, -0.6]} material={plast("#f2e8d0")}><boxGeometry args={[0.24, 0.03, 0.02]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      <Seam s={[0.04, 1.0, 0.5]} c={look.pants} p={[0, 0.82, 0]} />
      {/* quadril (peça própria) + divisória com o tronco */}
      <P s={[1.2, 0.34, 0.64]} c={pantsTop} p={[0, 1.42, 0]} r={0.1} />
      <Seam s={[1.16, 0.04, 0.6]} c={pantsTop} p={[0, 1.6, 0]} />
      {/* tronco */}
      <P s={[1.2, 1.1, 0.64]} c={look.shirt} p={[0, 2.18, 0]} r={0.14} />
      {look.stripes && [1.85, 2.1, 2.35].map((y) => <P key={y} s={[1.22, 0.1, 0.66]} c={look.stripes!} p={[0, y, 0]} r={0.03} />)}
      {look.overall && (
        <>
          <P s={[0.8, 0.62, 0.06]} c={look.overall} p={[0, 2.0, 0.33]} r={0.04} />
          {[-0.32, 0.32].map((x) => <P key={x} s={[0.14, 0.9, 0.06]} c={look.overall!} p={[x, 2.25, 0.34]} r={0.03} />)}
          {[-0.32, 0.32].map((x) => <mesh key={"b" + x} position={[x, 2.25, 0.38]} rotation={[Math.PI / 2, 0, 0]} material={plast("#d8b04a", 0.3)}><cylinderGeometry args={[0.05, 0.05, 0.03, 16]} /></mesh>)}
          <P s={[0.36, 0.26, 0.05]} c={dark(look.overall, 0.8)} p={[0, 1.95, 0.37]} r={0.03} />
        </>
      )}
      {look.zip && (
        <>
          <P s={[0.04, 1.04, 0.02]} c="#c8c8c8" p={[0, 2.18, 0.33]} r={0.01} rough={0.2} />
          <P s={[0.08, 0.12, 0.03]} c="#c8c8c8" p={[0, 2.62, 0.34]} r={0.01} rough={0.2} />
        </>
      )}
      {look.pockets &&
        [-0.3, 0.3].map((x) => (
          <group key={x} position={[x, 2.25, 0.33]}>
            <P s={[0.34, 0.3, 0.04]} c={dark(look.shirt, 0.88)} r={0.03} />
            <P s={[0.36, 0.1, 0.05]} c={dark(look.shirt, 0.75)} p={[0, 0.14, 0.01]} r={0.03} />
            <mesh position={[0, 0.12, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={plast("#2a2a2a", 0.3)}><cylinderGeometry args={[0.03, 0.03, 0.02, 12]} /></mesh>
          </group>
        ))}
      {look.buttons && [1.85, 2.1, 2.35].map((y) => <mesh key={y} position={[0.02, y, 0.34]} rotation={[Math.PI / 2, 0, 0]} material={plast("#f2f2f2", 0.25)}><cylinderGeometry args={[0.045, 0.045, 0.02, 14]} /></mesh>)}
      {look.tag && (
        <group position={[0.3, 2.48, 0.35]}>
          <P s={[0.3, 0.14, 0.02]} c="#f4f0e6" r={0.02} />
        </group>
      )}
      {look.kind === "teo" && (
        <>
          <P s={[0.72, 0.3, 0.06]} c="#e09d1e" p={[0, 1.86, 0.33]} r={0.04} />
          <mesh position={[0, 2.3, 0.335]}><circleGeometry args={[0.24, 32]} /><meshBasicMaterial map={logoTex()} toneMapped={false} /></mesh>
          <P s={[0.92, 0.3, 0.52]} c="#e09d1e" p={[0, 2.78, -0.18]} r={0.12} />
          {[-0.18, 0.18].map((x) => <P key={x} s={[0.04, 0.34, 0.04]} c="#f4f0e6" p={[x, 2.55, 0.34]} r={0.02} />)}
        </>
      )}
      {/* gola */}
      <P s={[0.74, 0.1, 0.5]} c={dark(look.shirt, 0.8)} p={[0, 2.76, 0.02]} r={0.04} />
      {/* braços: ombro separado por fenda, manga com punho, mão em bloco */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.86, 2.62, 0]} rotation={[sd > 0 ? armR : 0, 0, sd * -0.05]}>
          <Seam s={[0.05, 0.5, 0.46]} c={look.shirt} p={[-sd * 0.25, -0.2, 0]} />
          <P s={[0.46, 1.0, 0.52]} c={look.shirt} p={[0, -0.48, 0]} r={0.12} />
          {look.stripes && <P s={[0.48, 0.09, 0.54]} c={look.stripes} p={[0, -0.4, 0]} r={0.03} />}
          <P s={[0.48, 0.12, 0.54]} c={look.kind === "teo" ? "#2f8cff" : dark(look.shirt, 0.78)} p={[0, -0.98, 0]} r={0.04} />
          <P s={[0.42, 0.34, 0.46]} c={look.skin} p={[0, -1.2, 0.02]} r={0.1} />
        </group>
      ))}
      {/* cabeça arredondada de plástico, pescoço curto */}
      <P s={[0.42, 0.14, 0.42]} c={dark(look.skin, 0.8)} p={[0, 2.82, 0]} r={0.05} />
      <group position={[0, 3.36, 0]}>
        <P s={[1.08, 1.02, 1.02]} c={look.skin} r={0.3} rough={0.42} />
        <mesh position={[0, -0.02, 0.515]}>
          <planeGeometry args={[0.92, 0.92]} />
          <meshBasicMaterial map={face} transparent toneMapped={false} />
        </mesh>
        {look.freckles && [-0.3, -0.22, -0.26, 0.22, 0.3, 0.26].map((x, i) => <mesh key={i} position={[x, -0.1 - (i % 3) * 0.05, 0.52]}><circleGeometry args={[0.018, 8]} /><meshBasicMaterial color="#8a4a2a" /></mesh>)}
        {look.kind === "teo" && (
          <>
            <P s={[1.14, 0.3, 1.1]} c={look.hair} p={[0, 0.52, -0.02]} r={0.12} rough={0.6} />
            <P s={[1.14, 0.66, 0.3]} c={look.hair} p={[0, 0.22, -0.44]} r={0.12} rough={0.6} />
            {[-0.38, -0.12, 0.14, 0.38].map((x, i) => <P key={x} s={[0.26, 0.2, 0.34]} c={look.hair} p={[x, 0.66 + (i % 2) * 0.05, 0.22 - i * 0.04]} rot={[0.3, 0, (i - 1.5) * 0.15]} r={0.08} rough={0.6} />)}
            <P s={[0.34, 0.22, 0.3]} c={look.hair} p={[-0.32, 0.36, 0.44]} r={0.09} rough={0.6} />
          </>
        )}
        {look.tag && (
          <>
            {[-0.56, 0.56].map((x) => <P key={x} s={[0.14, 0.5, 0.7]} c={look.hair} p={[x, 0.05, -0.12]} r={0.06} rough={0.7} />)}
            <P s={[1.1, 0.46, 0.24]} c={look.hair} p={[0, 0.05, -0.44]} r={0.08} rough={0.7} />
            <P s={[0.5, 0.1, 0.06]} c={dark(look.hair, 0.6)} p={[0, -0.18, 0.54]} r={0.03} />
          </>
        )}
        {look.helmet && (
          <>
            <mesh position={[0, 0.42, 0]} material={plast(look.helmet, 0.35)}><sphereGeometry args={[0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            <mesh position={[0, 0.42, 0]} rotation={[0, 0, 0]} material={plast(dark(look.helmet, 0.8), 0.35)}><cylinderGeometry args={[0.78, 0.78, 0.06, 32]} /></mesh>
            <mesh position={[0, 0.72, 0.56]} rotation={[Math.PI / 2, 0, 0]} material={plast("#cfcfcf", 0.2)}><cylinderGeometry args={[0.12, 0.14, 0.14, 20]} /></mesh>
            <mesh position={[0, 0.72, 0.64]}><circleGeometry args={[0.1, 20]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>
            <pointLight position={[0, 0.72, 0.9]} color="#fff2c0" intensity={4} distance={3} />
          </>
        )}
        {look.bandana && (
          <>
            <P s={[1.12, 0.26, 1.06]} c={look.bandana} p={[0, 0.36, 0]} r={0.08} />
            {[-0.36, -0.12, 0.12, 0.36].map((x) => <mesh key={x} position={[x, 0.37, 0.535]}><circleGeometry args={[0.04, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
            <P s={[1.0, 0.24, 0.3]} c={look.hair} p={[0, 0.58, -0.36]} r={0.1} rough={0.6} />
          </>
        )}
      </group>
    </group>
  );
};

const Cam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0, 2.4, 17);
  camera.lookAt(0, 2.0, 0);
  (camera as THREE.PerspectiveCamera).fov = 30;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};
const TEO_V2: V2 = { ...TEO, zip: false };
const CAIO_V2: V2 = { skin: "#a8693f", shirt: "#2f6fb0", pants: "#2b3a67", hair: "#222", kind: "npc", stripes: "#f2a23a", helmet: "#f2b632", boots: "#4a3020", freckles: true };
const MAE_V2: V2 = { skin: "#c98a5c", shirt: "#3f8f6a", pants: "#56407a", hair: "#3a2416", kind: "npc", lash: true, overall: "#7a58a8", bandana: "#d8403a", buttons: true };
const OSMAR_V2: V2 = { skin: "#e0ae86", shirt: "#d8562c", pants: "#3a3a44", hair: "#9a9aa6", kind: "npc", pockets: true, zip: true, tag: "OSMAR", boots: "#2a2a2a" };
export const TesteV2: React.FC = () => (
  <AbsoluteFill style={{ background: "#1a120c" }}>
    <ThreeCanvas width={1920} height={1080} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 3, 12] }}>
      <Cam />
      <color attach="background" args={["#2a1c12"]} />
      <fog attach="fog" args={["#2a1c12", 14, 30]} />
      <hemisphereLight args={["#ffe2b8", "#3a2a1c", 0.9]} />
      <directionalLight position={[4, 8, 6]} intensity={1.6} color="#fff0d8" />
      <pointLight position={[-3, 6, 3]} intensity={30} color="#ffb060" distance={14} />
      <mesh position={[0, 4, -2.5]}><planeGeometry args={[30, 12]} /><meshStandardMaterial color="#6a4a30" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 12]} /><meshStandardMaterial color="#4a3426" roughness={0.8} /></mesh>
      <Char look={TEO} pos={[-6, 0, 0]} expr="happy" />
      <CharV2 look={TEO_V2} pos={[-3, 0, 0]} />
      <CharV2 look={CAIO_V2} pos={[0, 0, 0]} armR={-0.4} />
      <CharV2 look={MAE_V2} pos={[3, 0, 0]} />
      <CharV2 look={OSMAR_V2} pos={[6, 0, 0]} />
    </ThreeCanvas>
    {[
      ["TÉO ATUAL", 285],
      ["TÉO NOVO", 620],
      ["MORADOR NOVO", 960],
      ["MÃE NOVA", 1300],
      ["OSMAR NOVO", 1635],
    ].map(([t, x]) => (
      <div key={t as string} style={{ position: "absolute", top: 40, left: (x as number) - 160, width: 320, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 34, color: t === "TÉO ATUAL" ? "#ffffff" : "#ffd400", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>{t}</div>
    ))}
  </AbsoluteFill>
);
