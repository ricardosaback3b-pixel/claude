// Teste animado do formato de bloco: andar fluido, roupas detalhadas, luz de cinema (dono 8/12)
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharR6, TEO_R6, R6Look } from "../CharR6";
const Cam: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  camera.position.set(0.2 - t * 0.2, 3.2 - t * 0.05, 9.5 - t * 0.3);
  camera.lookAt(-0.2, 2.4, -1);
  return null;
};
const MINER1: R6Look = { skin: "#e8c4a0", top: "#b88a3a", pants: "#b88a3a", suit: true, straps: "#ff6a1f", belt: "#2a2a2a", zip: true, pockets: true, helmet: "#d9a62a", hair: "#5a4030", boots: "#3a2a20" };
const MINER2: R6Look = { skin: "#7a4a2c", top: "#2f4f8f", pants: "#2f4f8f", suit: true, straps: "#1a1a22", belt: "#1a1a22", zip: true, pockets: true, helmet: "#2a5ad8", beard: "#1a1010", hairStyle: "none", boots: "#2a2a2a" };
const MINER3: R6Look = { skin: "#f0c8a8", top: "#5a5a62", pants: "#5a5a62", suit: true, zip: true, pockets: true, belt: "#2a2a2a", helmet: "#c8282a", hair: "#9a9aa6", hairStyle: "bob", lash: true, boots: "#2a2a2a" };
const MINA: R6Look = { skin: "#f0d2b8", top: "#c8507a", pants: "#c8507a", suit: true, straps: "#2a2a2a", belt: "#2a2a2a", zip: true, helmet: "#f07a20", hair: "#6a4a30", hairStyle: "bob", lash: true, boots: "#3a2a20" };
const Planks: React.FC = () => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!;
    for (let i = 0; i < 8; i++) { g.fillStyle = ["#6a5440", "#5e4a38", "#725a44"][i % 3]; g.fillRect(0, i * 64, 512, 62); g.fillStyle = "#2a2018"; g.fillRect(0, i * 64 + 62, 512, 2); for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(Math.random() * 512, i * 64 + Math.random() * 60, 60, 2); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 6); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[0, -0.3 + i * 0.45, -4 - i * 1.3]}><boxGeometry args={[12, 0.6, 1.3]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]}><planeGeometry args={[12, 16]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
    </>
  );
};
export const TesteR6Anim: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const W = (ph: number) => t * 5.2 + ph;
  const z = (z0: number) => z0 - 2.5 + t * 0.75;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, position: [0, 3, 11] }}>
        <Cam t={t} />
        <color attach="background" args={["#05070d"]} />
        <fog attach="fog" args={["#05070d", 10, 26]} />
        <hemisphereLight args={["#6a7aa0", "#2a1c12", 0.9]} />
        {/* luz azul de recorte vindo de trás (como a referência) */}
        <directionalLight position={[2, 9, -12]} intensity={3.2} color="#6a8cff" />
        {/* luz quente principal, de lado */}
        <spotLight position={[5, 9, 10]} angle={0.6} penumbra={0.7} intensity={700} distance={40} color="#ffd8a8" /><directionalLight position={[-4, 5, 8]} intensity={0.9} color="#ffe8d0" />
        <pointLight position={[-3, 5, 2]} intensity={18} color="#ff9a50" distance={10} />
        <mesh position={[-3, 5.2, 2]}><sphereGeometry args={[0.14, 16, 12]} /><meshBasicMaterial color="#ffe0a0" toneMapped={false} /></mesh>
        <mesh position={[-3, 6.2, 2]}><cylinderGeometry args={[0.015, 0.015, 2, 6]} /><meshBasicMaterial color="#222" /></mesh>
        <Planks />
        <CharR6 look={MINER1} pos={[-2.6, 0, z(-5.6)]} walk={W(0.8)} expr="neutral" />
        <CharR6 look={MINER2} pos={[0.0, 0, z(-7.2)]} walk={W(2.3)} expr="neutral" />
        <CharR6 look={MINER3} pos={[2.8, 0, z(-4.2)]} walk={W(1.4)} expr="worried" />
        <CharR6 look={MINA} pos={[1.0, 0, z(-2.0)]} walk={W(0)} expr="determined" />
        <CharR6 look={TEO_R6} pos={[-1.8, 0, z(-0.4)]} walk={W(3.1)} expr="smile" lamp={false} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
