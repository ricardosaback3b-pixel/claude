import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World, Char, TEO } from "./Scene";
import { faceDataURL, Expr } from "./tex";

const Poses: React.FC = () => (
  <>
    <World s={{ set: "studio", t: 0, cam: { pos: [0, 2.4, 11.2], look: [0, 1.85, 0], fov: 32 } }} />
    <Char look={TEO} pos={[-4.2, 0, 0]} rotY={0.6} expr="smile" armR={-0.3} />
    <Char look={TEO} pos={[0, 0, 0.6]} rotY={0} expr="determined" armL={-0.5} />
    <Char look={TEO} pos={[4.2, 0, 0]} rotY={Math.PI - 0.3} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
      <circleGeometry args={[9, 48]} />
      <meshBasicMaterial color="#f2d58c" />
    </mesh>
  </>
);

export const Mascote: React.FC = () => {
  const faces = useMemo(() => (["smile", "determined", "shocked", "worried", "smug"] as Expr[]).map((e) => [e, faceDataURL(e, "#b9774f")] as const), []);
  const label: Record<string, string> = { smile: "feliz", determined: "decidido", shocked: "chocado", worried: "com medo", smug: "desconfiado" };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#ffe9b8,#ffd27a)", fontFamily: "Poppins" }}>
      <div style={{ position: "absolute", left: 0, top: 150, width: 1920, height: 760 }}>
        <ThreeCanvas width={1920} height={760} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 32, position: [0, 3, 17] }}>
          <Poses />
        </ThreeCanvas>
      </div>
      <div style={{ position: "absolute", right: 70, top: 60, width: 520, fontSize: 26, color: "#2a2a2a", lineHeight: 1.45 }}>
        <b>Marcas fixas:</b> moletom amarelo com o globo-livro do canal · topete preto · relógio de pulso azul · tênis preto
        <br />
        <b>Bordão:</b> "Nessa cidade... nada é normal."
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 40, width: 1920, display: "flex", justifyContent: "center", gap: 40 }}>
        {faces.map(([e, src]) => (
          <div key={e} style={{ textAlign: "center" }}>
            <img src={src} style={{ width: 150, height: 150, borderRadius: 24, border: "6px solid #1f2f6b" }} />
            <div style={{ fontWeight: 700, fontSize: 26, color: "#1f2f6b" }}>{label[e]}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 70, top: 50 }}>
        <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 120, color: "#1f2f6b", lineHeight: 1 }}>TÉO</div>
        <div style={{ fontWeight: 700, fontSize: 34, color: "#1f2f6b" }}>o rosto do @mundoemhistorias</div>
      </div>
    </AbsoluteFill>
  );
};
