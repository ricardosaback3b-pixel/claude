// Teste: cabelos detalhados de várias cores + lanterna que ilumina o cenário e faz sombra (dono 8/12)
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharR6, TEO_R6, R6Look } from "../CharR6";
const Cam: React.FC<{ t: number }> = ({ t }) => {
  const { camera, gl } = useThree();
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  camera.position.set(3.4 - t * 0.15, 3.6, 12.5 - t * 0.25);
  camera.lookAt(-0.6, 1.8, -2.5);
  return null;
};
const GREY: R6Look = { skin: "#f0c8a8", top: "#5a5a62", pants: "#5a5a62", suit: true, zip: true, pockets: true, belt: "#2a2a2a", helmet: "#c8282a", hair: "#a8a8b4", hairStyle: "bob", lash: true, boots: "#2a2a2a" };
const MINA: R6Look = { skin: "#f0d2b8", top: "#c8507a", pants: "#c8507a", suit: true, straps: "#2a2a2a", belt: "#2a2a2a", zip: true, helmet: "#f07a20", hair: "#7a4a2a", hairStyle: "bob", lash: true, boots: "#3a2a20" };
const MINER1: R6Look = { skin: "#e8c4a0", top: "#b88a3a", pants: "#b88a3a", suit: true, straps: "#ff6a1f", belt: "#2a2a2a", zip: true, pockets: true, helmet: "#d9a62a", hair: "#3a2416", boots: "#3a2a20" };
const RUIVA: R6Look = { skin: "#f2d6c0", top: "#2f8f6a", pants: "#2b3a67", stripes: "#f2e8d0", hair: "#c4502a", hairStyle: "braids", lash: true, boots: "#4a3020" };
const Tunnel: React.FC = () => {
  const rock = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
    g.fillStyle = "#4a3e34"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const v = 40 + Math.random() * 50; g.fillStyle = `rgb(${v + 20},${v + 10},${v})`; g.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 8, 3 + Math.random() * 8); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const wood = "#6a4a2c";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 40]} /><meshStandardMaterial color="#5a4a3a" roughness={0.95} /></mesh>
      {[-4.5, 4.5].map((x) => <mesh key={x} position={[x, 3, -6]} receiveShadow><boxGeometry args={[0.5, 6, 40]} /><meshStandardMaterial map={rock} roughness={1} /></mesh>)}
      <mesh position={[0, 6.2, -6]} receiveShadow><boxGeometry args={[9.5, 0.4, 40]} /><meshStandardMaterial map={rock} roughness={1} /></mesh>
      {[-12, -6, 0, 6].map((z) => (
        <group key={z}>
          {[-3.9, 3.9].map((x) => <mesh key={x} position={[x, 2.9, z]} castShadow receiveShadow><boxGeometry args={[0.4, 5.8, 0.4]} /><meshStandardMaterial color={wood} roughness={0.9} /></mesh>)}
          <mesh position={[0, 5.8, z]} castShadow receiveShadow><boxGeometry args={[8.2, 0.4, 0.45]} /><meshStandardMaterial color={wood} roughness={0.9} /></mesh>
        </group>
      ))}
      {/* trilho e carrinho para pegar sombra */}
      {[-0.6, 0.6].map((x) => <mesh key={x} position={[x + 2.2, 0.05, -6]} receiveShadow castShadow><boxGeometry args={[0.1, 0.1, 40]} /><meshStandardMaterial color="#555" metalness={0.6} roughness={0.4} /></mesh>)}
      <mesh position={[2.9, 0.7, -10]} castShadow receiveShadow><boxGeometry args={[1.6, 1.0, 2.2]} /><meshStandardMaterial color="#3a3a40" metalness={0.4} roughness={0.6} /></mesh>
    </group>
  );
};
export const TesteLuz: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const W = (ph: number) => t * 5 + ph;
  const z = (z0: number) => z0 - 4 + t * 0.6;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas shadows width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 42, position: [5, 3.6, 8] }}>
        <Cam t={t} />
        <color attach="background" args={["#030407"]} />
        <fog attach="fog" args={["#030407", 8, 26]} />
        <hemisphereLight args={["#4a5678", "#140e0a", 0.6]} /><spotLight position={[3.5, 5.5, 9]} angle={0.55} penumbra={0.9} intensity={90} distance={30} decay={1.4} color="#ffd2a0" castShadow /><pointLight position={[-2.5, 5.2, -9]} intensity={25} color="#ffa860" distance={12} castShadow />
        <directionalLight position={[0, 6, -20]} intensity={0.9} color="#5a78ff" />
        <CharR6 look={GREY} pos={[0.2, 0, z(-3.0)]} walk={W(0.9)} expr="worried" />
        <CharR6 look={MINA} pos={[1.7, 0, z(-1.2)]} walk={W(0)} expr="determined" />
        <CharR6 look={MINER1} pos={[-1.2, 0, z(-6.0)]} walk={W(2.1)} expr="neutral" />
        <CharR6 look={RUIVA} pos={[2.6, 0, z(-5.0)]} walk={W(1.5)} expr="smile" lamp={false} />
        <CharR6 look={TEO_R6} pos={[-1.9, 0, z(-0.6)]} walk={W(3.0)} expr="smile" lamp={false} />
        <Tunnel />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};
