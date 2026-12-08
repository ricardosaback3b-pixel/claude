import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Char, TEO } from "../Scene";
import { CharR6, TEO_R6, R6Look } from "../CharR6";
const Cam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0, 3.4, 14.5);
  camera.lookAt(0, 2.7, 0);
  return null;
};
const MAE: R6Look = { skin: "#c98a5c", top: "#7a58a8", pants: "#56407a", hair: "#3a2416", hairStyle: "bun", lash: true, apron: "#f08a24", boots: "#3a2a20" };
const MINER1: R6Look = { skin: "#e8c4a0", top: "#b88a3a", pants: "#b88a3a", suit: true, straps: "#ff6a1f", belt: "#2a2a2a", zip: true, helmet: "#d9a62a", hair: "#5a4030", boots: "#3a2a20" };
const MINER2: R6Look = { skin: "#7a4a2c", top: "#2f4f8f", pants: "#2f4f8f", suit: true, straps: "#1a1a22", belt: "#1a1a22", zip: true, pockets: true, helmet: "#2a5ad8", beard: "#1a1010", hairStyle: "none", boots: "#2a2a2a" };
const MINA: R6Look = { skin: "#f0d2b8", top: "#c8507a", pants: "#c8507a", suit: true, straps: "#2a2a2a", belt: "#2a2a2a", zip: true, helmet: "#f07a20", hair: "#6a4a30", hairStyle: "bob", lash: true, boots: "#3a2a20" };
const CAIO: R6Look = { skin: "#a8693f", top: "#2f6fb0", pants: "#2b3a67", stripes: "#f2a23a", cap: "#1f8f5a", hair: "#222", boots: "#4a3020", tag: "CAIO" };
export const TesteR6: React.FC = () => (
  <AbsoluteFill style={{ background: "#120c08" }}>
    <ThreeCanvas shadows width={1920} height={1080} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, position: [0, 3, 16] }}>
      <Cam />
      <color attach="background" args={["#1c140e"]} />
      <hemisphereLight args={["#ffe6c8", "#2a1c12", 0.6]} />
      <directionalLight position={[7, 8, 6]} intensity={2.4} color="#fff0e0" /><directionalLight position={[-6, 4, 5]} intensity={0.5} color="#9ab8ff" />
      <pointLight position={[-4, 6, 4]} intensity={40} color="#ffb060" distance={16} />
      <mesh position={[0, 4, -3]} receiveShadow><planeGeometry args={[40, 14]} /><meshStandardMaterial color="#5a4030" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 14]} /><meshStandardMaterial color="#7a6a58" roughness={0.85} /></mesh>
      <CharR6 look={TEO_R6} pos={[-4.6, 0, 0]} expr="happy" />
      <CharR6 look={{ skin: "#f2d6c0", top: "#2f8f6a", pants: "#2b3a67", stripes: "#f2e8d0", hair: "#c4502a", hairStyle: "braids", lash: true }} pos={[-1.55, 0, 0]} expr="smile" />
      <CharR6 look={{ ...MINA, hair: "#a8a8b4", helmet: "#c8282a", top: "#5a5a62", pants: "#5a5a62", straps: undefined }} pos={[1.55, 0, 0]} expr="worried" />
      <CharR6 look={MINA} pos={[4.6, 0, 0]} expr="determined" />
    </ThreeCanvas>
    {[["TÉO", 330], ["RUIVA", 760], ["GRISALHA", 1160], ["CASTANHA", 1590]].map(([t, x]) => (
      <div key={t as string} style={{ position: "absolute", top: 40, left: (x as number) - 150, width: 300, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 34, color: t === "TÉO ATUAL" ? "#fff" : "#ffd400", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>{t}</div>
    ))}
  </AbsoluteFill>
);
