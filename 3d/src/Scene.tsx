import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Expr, faceTex, clockTex, stoneTex, logoTex } from "./tex";

// ---------- toon materials ----------
let grad: THREE.DataTexture | null = null;
export const gradient = () => {
  if (grad) return grad;
  const d = new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]);
  grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  return grad;
};
const matCache = new Map<string, THREE.Material>();
export const toon = (color: string, emissive = "#000000") => {
  const k = color + emissive;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshToonMaterial({ color, gradientMap: gradient(), emissive }));
  return matCache.get(k)!;
};
const flatCache = new Map<string, THREE.Material>();
const flat = (color: string) => {
  if (!flatCache.has(color)) flatCache.set(color, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  return flatCache.get(color)!;
};
const inkMat = new THREE.MeshBasicMaterial({ color: "#120a10", side: THREE.BackSide });
const geoCache = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.08) => {
  const k = [w, h, d, r].join();
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)));
  return geoCache.get(k)!;
};

// Block with ink outline (inverted hull)
export const IBox: React.FC<{
  size: [number, number, number];
  color: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  r?: number;
  ink?: number;
  emissive?: string;
  mat?: THREE.Material;
}> = ({ size, color, position, rotation, r = 0.08, ink = 0.045, emissive, mat }) => {
  const g = rbox(size[0], size[1], size[2], r);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={g} material={mat ?? toon(color, emissive)} />
      {ink > 0 && (
        <mesh
          geometry={g}
          material={inkMat}
          scale={[1 + (ink * 2) / size[0], 1 + (ink * 2) / size[1], 1 + (ink * 2) / size[2]]}
        />
      )}
    </group>
  );
};

// ---------- characters ----------
const NpcHair: React.FC<{ look: Look }> = ({ look }) => {
  const h = look.hair;
  const st = look.style ?? "short";
  return (
    <>
      {st !== "bald" && st !== "cap" && st !== "chef" && <IBox size={[1.14, 0.3, 1.1]} color={h} position={[0, 0.5, -0.02]} r={0.1} />}
      {(st === "short" || st === "curly") && <IBox size={[1.14, 0.6, 0.3]} color={h} position={[0, 0.22, -0.44]} r={0.1} />}
      {st === "curly" && [-0.4, 0, 0.4].map((x) => <IBox key={x} size={[0.36, 0.3, 0.36]} color={h} position={[x, 0.66, 0.1]} r={0.15} />)}
      {(st === "long" || st === "braids" || st === "bun") && <IBox size={[1.16, 0.95, 0.3]} color={h} position={[0, 0.05, -0.44]} r={0.1} />}
      {st === "long" && (
        <>
          <IBox size={[0.18, 1.1, 0.8]} color={h} position={[-0.6, -0.1, -0.1]} r={0.06} />
          <IBox size={[0.18, 1.1, 0.8]} color={h} position={[0.6, -0.1, -0.1]} r={0.06} />
        </>
      )}
      {st === "bun" && <IBox size={[0.55, 0.45, 0.5]} color={h} position={[0, 0.78, -0.25]} r={0.2} />}
      {st === "braids" && (
        <>
          <IBox size={[0.24, 1.1, 0.24]} color={h} position={[-0.66, -0.35, 0.05]} r={0.1} />
          <IBox size={[0.24, 1.1, 0.24]} color={h} position={[0.66, -0.35, 0.05]} r={0.1} />
          <IBox size={[0.3, 0.14, 0.3]} color="#e0457b" position={[-0.66, -0.88, 0.05]} r={0.05} />
          <IBox size={[0.3, 0.14, 0.3]} color="#e0457b" position={[0.66, -0.88, 0.05]} r={0.05} />
        </>
      )}
      {st === "cap" && (
        <>
          <IBox size={[1.16, 0.36, 1.12]} color={look.cap ?? "#c0392b"} position={[0, 0.58, 0]} r={0.1} />
          <IBox size={[1.0, 0.08, 0.5]} color={look.cap ?? "#c0392b"} position={[0, 0.42, 0.7]} r={0.03} />
        </>
      )}
      {st === "chef" && <IBox size={[1.0, 0.7, 1.0]} color="#ffffff" position={[0, 0.85, 0]} r={0.25} />}
    </>
  );
};
export type Look = {
  skin: string;
  shirt: string;
  pants: string;
  hair: string;
  kind: "teo" | "bento" | "guard" | "npc";
  style?: "bun" | "braids" | "short" | "long" | "cap" | "bald" | "chef" | "curly";
  apron?: string;
  mustache?: boolean;
  cap?: string;
  lash?: boolean;
  glasses?: boolean;
  shoes?: string;
  skirt?: string;
  scarf?: string;
  redNose?: string;
  flatSkin?: boolean;
};
export const TEO: Look = { skin: "#b9774f", shirt: "#f2b632", pants: "#2f4f8f", hair: "#2b1a12", kind: "teo" };
export const BENTO: Look = { skin: "#e0ae86", shirt: "#7a4b2a", pants: "#4b4b55", hair: "#d9d9d9", kind: "bento" };
export const GUARD: Look = { skin: "#9c6646", shirt: "#23335e", pants: "#1b2440", hair: "#1b1b1b", kind: "guard" };

export const Char: React.FC<{
  look: Look;
  pos: [number, number, number];
  rotY?: number;
  expr?: Expr;
  mouth?: number;
  sweat?: boolean;
  walk?: number | null;
  armR?: number;
  armL?: number;
  silhouette?: boolean;
  bob?: number;
  blank?: boolean;
  erase?: number;
  tears?: boolean;
  badge?: string;
  scale?: number;
  sit?: number;
  nose?: number;
  noseWob?: number;
}> = ({ look, pos, rotY = 0, expr = "neutral", mouth = 0, sweat, walk = null, armR = 0, armL = 0, silhouette, bob = 0, blank, erase = 0, tears, badge, scale = 1, sit = 0, nose = 0, noseWob = 0 }) => {
  const sw = walk === null ? 0 : Math.sin(walk) * 0.6;
  const yb = (walk === null ? 0 : Math.abs(Math.sin(walk)) * 0.06) + bob;
  const m = (c: string) => (silhouette ? toon("#05060a") : undefined) ?? (look.flatSkin && c === look.skin ? flat(c) : toon(c));
  const q = (v: number) => Math.round(v * 4) / 4;
  const face = faceTex(look.kind + (look.lash ? "L" : ""), expr, { mustache: look.kind === "bento" || look.mustache, sweat, mouthOpen: q(mouth), old: look.kind === "bento", tears, lash: look.lash });
  const B = (p: Omit<React.ComponentProps<typeof IBox>, "mat"> & { c: string }) => <IBox {...p} color={p.c} mat={m(p.c)} />;
  return (
    <group position={[pos[0], pos[1] + yb, pos[2]]} rotation={[0, rotY, 0]} scale={scale}>
      {/* legs */}
      <group position={[-0.28, 1.2, 0]} rotation={[sw - sit * Math.PI / 2, 0, 0]}>
        <B size={[0.52, 1.2, 0.58]} c={look.pants} position={[0, -0.6, 0]} />
        <B size={[0.56, 0.22, 0.68]} c={look.shoes ?? "#1d1d22"} position={[0, -1.1, 0.06]} />
      </group>
      <group position={[0.28, 1.2, 0]} rotation={[-sw - sit * Math.PI / 2, 0, 0]}>
        <B size={[0.52, 1.2, 0.58]} c={look.pants} position={[0, -0.6, 0]} />
        <B size={[0.56, 0.22, 0.68]} c={look.shoes ?? "#1d1d22"} position={[0, -1.1, 0.06]} />
      </group>
      {look.skirt && <B size={[1.7, 0.34, 1.2]} c={look.skirt} position={[0, 1.22, 0]} r={0.15} ink={0.03} />}
      {look.scarf && <B size={[1.24, 0.3, 0.74]} c={look.scarf} position={[0, 2.46, 0.02]} r={0.12} ink={0.03} />}
      {/* torso */}
      <B size={[1.18, 1.28, 0.62]} c={look.shirt} position={[0, 1.84, 0]} r={0.12} />
      {look.kind === "bento" && <B size={[0.5, 1.0, 0.05]} c="#efe4cf" position={[0, 1.95, 0.31]} ink={0.02} />}
      {look.apron && (
        <>
          <B size={[0.9, 1.5, 0.05]} c={look.apron} position={[0, 1.55, 0.33]} ink={0.02} />
          <B size={[0.5, 0.35, 0.05]} c={look.apron} position={[0, 2.35, 0.33]} ink={0.02} />
        </>
      )}
      {look.kind === "guard" && (
        <>
          <B size={[1.22, 0.16, 0.66]} c="#111" position={[0, 1.3, 0]} ink={0.02} />
          <B size={[0.22, 0.26, 0.05]} c="#f2c94c" position={[-0.3, 2.15, 0.33]} ink={0.02} emissive="#3a2a00" />
        </>
      )}
      {look.kind === "teo" && (
        <>
          <B size={[0.7, 0.32, 0.05]} c="#e09d1e" position={[0, 1.45, 0.32]} ink={0.02} />
          {!silhouette && (
            <mesh position={[0, 2.05, 0.325]}>
              <circleGeometry args={[0.26, 32]} />
              <meshBasicMaterial map={logoTex()} toneMapped={false} />
            </mesh>
          )}
          <B size={[0.9, 0.28, 0.5]} c="#e09d1e" position={[0, 2.5, -0.18]} r={0.1} ink={0.03} />
        </>
      )}
      {/* arms */}
      <group position={[-0.84, 2.42, 0]} rotation={[-sw * 0.9 + armL, 0, 0.06]}>
        <B size={[0.44, 1.18, 0.5]} c={look.shirt} position={[0, -0.55, 0]} />
        <B size={[0.4, 0.3, 0.44]} c={look.skin} position={[0, -1.2, 0]} />
        {look.kind === "teo" && <B size={[0.48, 0.14, 0.52]} c="#2f8cff" position={[0, -1.02, 0]} r={0.04} ink={0.025} emissive="#0a2a55" />}
      </group>
      <group position={[0.84, 2.42, 0]} rotation={[sw * 0.9 + armR, 0, -0.06]}>
        <B size={[0.44, 1.18, 0.5]} c={look.shirt} position={[0, -0.55, 0]} />
        <B size={[0.4, 0.3, 0.44]} c={look.skin} position={[0, -1.2, 0]} />
      </group>
      {/* head */}
      <group position={[0, 3.03, 0]}>
        <B size={[1.08, 1.08, 1.04]} c={look.skin} r={0.2} />
        {!silhouette && !blank && (
          <mesh position={[0, -0.02, 0.528]}>
            <planeGeometry args={[0.98, 0.98]} />
            <meshBasicMaterial map={face} transparent toneMapped={false} />
          </mesh>
        )}
        {!silhouette && !blank && erase > 0 && (
          <mesh position={[0, -0.51 + (Math.min(1, erase) * 1.02) / 2, 0.532]}>
            <planeGeometry args={[1.0, Math.min(1, erase) * 1.02]} />
            <meshToonMaterial color={look.skin} gradientMap={gradient()} />
          </mesh>
        )}
        {(nose > 0 || look.redNose) && !blank && !silhouette && (
          <B size={[0.2 * Math.max(1, nose), 0.15 * Math.max(1, nose), 0.12 + 0.08 * Math.max(0, nose - 1)]} c={look.redNose ?? "#d9785f"} position={[noseWob, -0.1, 0.56 + 0.04 * Math.max(0, nose - 1)]} r={0.05} ink={0.02} />
        )}
        {look.glasses && !blank && (
          <group position={[0, 0.07, 0.56]}>
            <B size={[0.34, 0.26, 0.04]} c="#1a1016" position={[-0.22, 0, 0]} r={0.04} ink={0} />
            <B size={[0.34, 0.26, 0.04]} c="#1a1016" position={[0.22, 0, 0]} r={0.04} ink={0} />
          </group>
        )}
        {look.kind === "npc" && <NpcHair look={look} />}
        {look.kind === "teo" && (
          <>
            <B size={[1.16, 0.34, 1.12]} c={look.hair} position={[0, 0.5, -0.02]} r={0.1} />
            <B size={[1.16, 0.7, 0.3]} c={look.hair} position={[0, 0.2, -0.45]} r={0.1} />
            <B size={[0.34, 0.24, 0.3]} c={look.hair} position={[-0.34, 0.33, 0.45]} r={0.08} ink={0.03} />
          </>
        )}
        {look.kind === "bento" && (
          <>
            <B size={[0.22, 0.5, 0.7]} c={look.hair} position={[-0.6, 0.05, -0.1]} r={0.08} />
            <B size={[0.22, 0.5, 0.7]} c={look.hair} position={[0.6, 0.05, -0.1]} r={0.08} />
            <B size={[1.2, 0.5, 0.28]} c={look.hair} position={[0, 0.05, -0.5]} r={0.08} />
          </>
        )}
        {look.kind === "guard" && (
          <>
            <B size={[1.2, 0.36, 1.16]} c="#23335e" position={[0, 0.58, 0]} r={0.08} />
            <B size={[1.2, 0.08, 0.5]} c="#111" position={[0, 0.42, 0.68]} r={0.03} ink={0.025} />
            <B size={[0.26, 0.22, 0.05]} c="#f2c94c" position={[0, 0.6, 0.6]} ink={0.02} emissive="#3a2a00" />
          </>
        )}
      </group>
      {badge !== undefined && <Badge text={badge} />}
    </group>
  );
};

const badgeCache = new Map<string, THREE.CanvasTexture>();
const Badge: React.FC<{ text: string }> = ({ text }) => {
  let t = badgeCache.get(text);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d")!;
    g.font = "900 190px Montserrat, Poppins, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 26; g.strokeStyle = "#000"; g.strokeText(text, 128, 138);
    g.fillStyle = "#ffffff"; g.fillText(text, 128, 138);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; badgeCache.set(text, t);
  }
  return (
    <mesh position={[0, 4.6, 0]}>
      <planeGeometry args={[1.3, 1.3]} />
      <meshBasicMaterial map={t} transparent toneMapped={false} depthTest={false} />
    </mesh>
  );
};

export const Robot: React.FC<{ pos: [number, number, number]; on: number; t: number }> = ({ pos, on, t }) => {
  const eye = toon("#0c1a22", on > 0.5 ? "#33e1ff" : "#06212a");
  return (
    <group position={pos} rotation={[0, 0.25, 0]}>
      <IBox size={[0.9, 0.7, 0.7]} color="#9aa7b4" position={[0, 0.35, 0]} r={0.12} />
      <IBox size={[1.0, 0.78, 0.8]} color="#c9d3dd" position={[0, 1.12, 0]} r={0.16} />
      <IBox size={[0.78, 0.48, 0.05]} color="#0c1a22" position={[0, 1.12, 0.41]} r={0.04} ink={0.02} />
      <IBox size={[0.14, 0.2, 0.04]} color="#0c1a22" position={[-0.18, 1.14 + (on > 0.5 ? Math.sin(t * 9) * 0.01 : 0), 0.44]} r={0.03} ink={0} mat={eye} />
      <IBox size={[0.14, 0.2, 0.04]} color="#0c1a22" position={[0.18, 1.14, 0.44]} r={0.03} ink={0} mat={eye} />
      <IBox size={[0.06, 0.4, 0.06]} color="#7d8a96" position={[0, 1.7, 0]} r={0.02} />
      <mesh position={[0, 1.94, 0]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color={on > 0.5 ? "#ff3b3b" : "#552222"} toneMapped={false} />
      </mesh>
      {on > 0.5 && <pointLight position={[0, 1.2, 0.9]} color="#33e1ff" intensity={6} distance={4} />}
    </group>
  );
};

const Pigeon: React.FC<{ p: [number, number, number]; r: number; wing: number }> = ({ p, r, wing }) => (
  <group position={p} rotation={[0, r, 0]}>
    <IBox size={[0.36, 0.34, 0.6]} color="#8c93a3" r={0.1} ink={0.025} />
    <IBox size={[0.26, 0.26, 0.26]} color="#6e7688" position={[0, 0.22, 0.32]} r={0.08} ink={0.025} />
    <IBox size={[0.1, 0.06, 0.14]} color="#e0a43a" position={[0, 0.2, 0.5]} r={0.02} ink={0.015} />
    <IBox size={[0.6, 0.04, 0.34]} color="#a9b0bf" position={[-0.4, 0.06, 0]} rotation={[0, 0, wing]} r={0.02} ink={0.02} />
    <IBox size={[0.6, 0.04, 0.34]} color="#a9b0bf" position={[0.4, 0.06, 0]} rotation={[0, 0, -wing]} r={0.02} ink={0.02} />
  </group>
);

// ---------- sets ----------
const Plaza: React.FC = () => {
  const wallMat = useMemo(() => new THREE.MeshToonMaterial({ map: stoneTex("#8d7f72", "#4a4038", 4, 10, [2, 6]), gradientMap: gradient() }), []);
  const ground = useMemo(() => stoneTex("#4b4f63", "#26283a", 6, 8, [30, 30]), []);
  const wall = useMemo(() => stoneTex("#8d7f72", "#4a4038", 4, 10, [2, 6]), []);
  const houses = useMemo(() => {
    const cols = ["#b65d4a", "#d8c08f", "#6d8b74", "#c98b4e", "#8b6fa8", "#d38f8f"];
    const out: { p: [number, number, number]; s: [number, number, number]; c: string }[] = [];
    let i = 0;
    for (const side of [-1, 1])
      for (let z = -14; z <= 18; z += 8) {
        const h = 6 + ((i * 7) % 5);
        out.push({ p: [side * (15 + (i % 2) * 2), h / 2, z], s: [7, h, 7], c: cols[i % cols.length] });
        i++;
      }
    for (let x = -16; x <= 16; x += 8) {
      const h = 7 + ((i * 5) % 4);
      out.push({ p: [x, h / 2, -16], s: [7.5, h, 6], c: cols[i % cols.length] });
      i++;
    }
    return out;
  }, []);
  const stars = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const a: number[] = [];
    let s = 3;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 400; i++) a.push((r() - 0.5) * 300, 30 + r() * 80, -80 - r() * 40);
    g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
    return g;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[220, 220]} />
        <meshToonMaterial map={ground} gradientMap={gradient()} />
      </mesh>
      {/* tower */}
      <IBox size={[5, 16, 5]} color="#9a8a7c" position={[0, 8, 0]} r={0.1} ink={0.08} mat={wallMat} />
      <IBox size={[5.8, 0.6, 5.8]} color="#5c4b3e" position={[0, 16.2, 0]} ink={0.07} />
      <mesh position={[0, 18.6, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[4.3, 4.5, 4]} />
        <meshToonMaterial color="#7b2f2f" gradientMap={gradient()} />
      </mesh>
      <mesh position={[0, 12.5, 2.52]}>
        <planeGeometry args={[3.8, 3.8]} />
        <meshBasicMaterial map={clockTex()} toneMapped={false} color="#fff3cf" />
      </mesh>
      <pointLight position={[0, 12.5, 5]} color="#ffd68a" intensity={25} distance={9} />
      <IBox size={[1.8, 2.9, 0.2]} color="#3b2618" position={[0, 1.45, 2.55]} r={0.05} ink={0.05} />
      <IBox size={[0.18, 0.18, 0.1]} color="#e8c35a" position={[0.5, 1.4, 2.7]} r={0.04} ink={0.02} />
      {houses.map((h, i) => (
        <group key={i}>
          <IBox size={h.s} color={h.c} position={h.p} r={0.1} ink={0.07} />
          <IBox size={[h.s[0] + 0.6, 0.5, h.s[2] + 0.6]} color="#3e2e2a" position={[h.p[0], h.s[1] + 0.25, h.p[2]]} ink={0.06} />
          {[0, 1].map((k) =>
            [-1.6, 1.6].map((dx) => (
              <IBox
                key={k + "" + dx}
                size={[1.1, 1.3, 0.12]}
                color="#ffd36b"
                emissive={(i + k) % 3 === 0 ? "#2a2112" : "#d99a2b"}
                position={[h.p[0] + (h.p[0] < -10 ? 3.52 : h.p[0] > 10 ? -3.52 : dx) * (Math.abs(h.p[0]) > 10 ? 1 : 1), 2.2 + k * 2.6, h.p[2] + (Math.abs(h.p[0]) > 10 ? dx : h.s[2] / 2 + 0.02)]}
                rotation={[0, Math.abs(h.p[0]) > 10 ? Math.PI / 2 : 0, 0]}
                r={0.03}
                ink={0.04}
              />
            )),
          )}
        </group>
      ))}
      {[-5, 5].map((x) => (
        <group key={x} position={[x, 0, 7]}>
          <IBox size={[0.25, 5, 0.25]} color="#2b2b33" position={[0, 2.5, 0]} r={0.05} ink={0.04} />
          <IBox size={[0.7, 0.8, 0.7]} color="#fff1b8" emissive="#ffcf5a" position={[0, 5.3, 0]} r={0.1} ink={0.04} />
          <pointLight position={[0, 5, 0.5]} color="#ffbf66" intensity={60} distance={16} decay={1.6} />
        </group>
      ))}
      <mesh position={[-40, 45, -90]}>
        <sphereGeometry args={[6, 24, 24]} />
        <meshBasicMaterial color="#fff6d8" toneMapped={false} />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial color="#ffffff" size={0.5} sizeAttenuation />
      </points>
      {/* oil footprints */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(i % 2 ? 0.35 : -0.35) + i * 0.05, 0.015, 15 - i * 1.05]}>
          <circleGeometry args={[0.36, 16]} />
          <meshBasicMaterial color="#050507" />
        </mesh>
      ))}
    </group>
  );
};

const Jail: React.FC<{ slam: number }> = ({ slam }) => {
  const wall = useMemo(() => stoneTex("#6f7787", "#3a3f4b", 3, 8, [4, 3]), []);
  return (
    <group position={[60, 0, 0]}>
      <mesh position={[0, 6, -3]}>
        <planeGeometry args={[30, 14]} />
        <meshToonMaterial map={wall} gradientMap={gradient()} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshToonMaterial color="#3a3a44" gradientMap={gradient()} />
      </mesh>
      <group position={[0, 0, 1.6 + slam]}>
        {Array.from({ length: 13 }).map((_, i) => (
          <IBox key={i} size={[0.16, 8, 0.16]} color="#444b57" position={[-3.6 + i * 0.6, 4, 0]} r={0.05} ink={0.035} />
        ))}
        <IBox size={[8, 0.3, 0.25]} color="#444b57" position={[0, 6.6, 0]} r={0.05} ink={0.04} />
        <IBox size={[8, 0.3, 0.25]} color="#444b57" position={[0, 0.8, 0]} r={0.05} ink={0.04} />
      </group>
      <IBox size={[1.2, 1.0, 0.15]} color="#20252e" position={[2.4, 5.5, -2.9]} ink={0.03} />
      <pointLight position={[0, 7, 3]} color="#cfe0ff" intensity={60} distance={18} decay={1.5} />
    </group>
  );
};

const Room: React.FC<{ robotOn: number; t: number }> = ({ robotOn, t }) => {
  const wall = useMemo(() => stoneTex("#8d7f72", "#4a4038", 4, 10, [4, 4]), []);
  const floor = useMemo(() => stoneTex("#7a5634", "#3b2817", 1, 8, [4, 4]), []);
  return (
    <group position={[-60, 0, 0]}>
      <mesh position={[0, 7, -4]}>
        <planeGeometry args={[30, 14]} />
        <meshToonMaterial map={wall} gradientMap={gradient()} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshToonMaterial map={floor} gradientMap={gradient()} />
      </mesh>
      {/* big clock gears on wall */}
      {[[-4, 7, 0.9], [-1.6, 9.5, 1.3], [4.5, 8, 1.6]].map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, -3.9]} rotation={[0, 0, t * (i % 2 ? 0 : 0)]}>
          <cylinderGeometry args={[r, r, 0.2, 12]} />
          <meshToonMaterial color="#b58a3c" gradientMap={gradient()} />
        </mesh>
      ))}
      <group rotation={[Math.PI / 2, 0, 0]} />
      {/* table */}
      <IBox size={[3.2, 0.2, 1.6]} color="#6b4423" position={[1.8, 1.7, 1.2]} ink={0.05} />
      <IBox size={[0.2, 1.7, 0.2]} color="#4d3019" position={[0.4, 0.85, 0.6]} ink={0.04} />
      <IBox size={[0.2, 1.7, 0.2]} color="#4d3019" position={[3.2, 0.85, 0.6]} ink={0.04} />
      <IBox size={[0.2, 1.7, 0.2]} color="#4d3019" position={[0.4, 0.85, 1.8]} ink={0.04} />
      <IBox size={[0.2, 1.7, 0.2]} color="#4d3019" position={[3.2, 0.85, 1.8]} ink={0.04} />
      <Robot pos={[2.3, 1.8, 1.3]} on={robotOn} t={t} />
      <pointLight position={[-2, 8, 4]} color="#ffcf8a" intensity={45} distance={18} decay={1.4} />
    </group>
  );
};

const Stairs: React.FC<{ t: number }> = ({ t }) => {
  // stairs going down away from camera, a dark figure climbs toward it
  const climb = Math.min(1, t / 2.2);
  const z = -27 + climb * 5;
  const y = (z + 27) * 0.55;
  return (
    <group position={[-60, 0, 0]}>
      {Array.from({ length: 14 }).map((_, i) => (
        <IBox key={i} size={[3.6, 0.55, 1]} color="#4a3a2e" position={[0, -0.3 + i * 0.55, -28 + i * 1]} ink={0.05} r={0.04} />
      ))}
      <mesh position={[-1.9, 4, -20]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshToonMaterial color="#6a5a70" gradientMap={gradient()} />
      </mesh>
      <mesh position={[1.9, 4, -20]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshToonMaterial color="#6a5a70" gradientMap={gradient()} />
      </mesh>
      <Char look={GUARD} pos={[0, y + 0.0, z]} walk={t * 9} silhouette />
      <pointLight position={[0, 3, -31]} color="#4d7dff" intensity={140} distance={22} decay={1.3} />
      <pointLight position={[0, 9, -14]} color="#ffb070" intensity={40} distance={14} decay={1.4} />
    </group>
  );
};

// ---------- camera ----------
export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };
const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam.pos);
  c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
  c.lookAt(new THREE.Vector3(...cam.look));
  if (c.fov !== cam.fov) {
    c.fov = cam.fov;
  }
  c.near = 0.1;
  c.far = 400;
  c.updateProjectionMatrix();
  return null;
};

export type SceneState = {
  cam: Cam;
  set: "plaza" | "jail" | "room" | "stairs" | "studio";
  t: number;
  teo?: Partial<React.ComponentProps<typeof Char>>;
  bento?: Partial<React.ComponentProps<typeof Char>>;
  guard?: Partial<React.ComponentProps<typeof Char>>;
  pigeons?: boolean;
  robotOn?: number;
  slam?: number;
  key?: [number, number, number];
};

export const World: React.FC<{ s: SceneState }> = ({ s }) => {
  const { scene } = useThree();
  const bg = s.set === "studio" ? "#ffe9b8" : s.set === "plaza" ? "#1c2a5c" : s.set === "jail" ? "#11151d" : s.set === "stairs" ? "#141a30" : "#2a1d16";
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.Fog(bg, s.set === "plaza" ? 35 : 12, s.set === "plaza" ? 130 : 40);
  return (
    <>
      <CamRig cam={s.cam} />
      <hemisphereLight args={[s.set === "plaza" ? "#8fa8ff" : "#ffe2c0", "#2a2440", s.set === "stairs" ? 0.9 : 1.5]} />
      <directionalLight position={[-12, 22, 14]} intensity={s.set === "stairs" ? 0.5 : 1.4} color={s.set === "plaza" ? "#c3d0ff" : "#ffe7c8"} />
      <directionalLight position={[6, 6, 20]} intensity={s.set === "stairs" ? 0 : 0.9} color="#ffd2a0" />
      {s.set === "plaza" && <Plaza />}
      {s.set === "jail" && <Jail slam={s.slam ?? 0} />}
      {s.set === "room" && <Room robotOn={s.robotOn ?? 0} t={s.t} />}
      {s.set === "stairs" && <Stairs t={s.t} />}
      {s.teo && <Char look={TEO} pos={[0, 0, 0]} {...s.teo} />}
      {s.bento && <Char look={BENTO} pos={[0, 0, 0]} {...s.bento} />}
      {s.guard && <Char look={GUARD} pos={[0, 0, 0]} {...s.guard} />}
      {s.key && (
        <group position={s.key} rotation={[0, 0, 0.5]}>
          <IBox size={[0.12, 0.7, 0.08]} color="#f2c94c" emissive="#4a3500" r={0.03} ink={0.025} />
          <IBox size={[0.34, 0.34, 0.08]} color="#f2c94c" emissive="#4a3500" position={[0, 0.45, 0]} r={0.1} ink={0.025} />
          <IBox size={[0.2, 0.08, 0.08]} color="#f2c94c" emissive="#4a3500" position={[0.12, -0.25, 0]} r={0.02} ink={0.02} />
        </group>
      )}
      {s.pigeons &&
        (
          [
            [2.2, 5.2, 8.5, 0.3, 0.5],
            [4.2, 6.1, 7.4, -0.6, -0.3],
            [3.0, 4.3, 6.6, 1.2, 0.8],
            [5.2, 4.9, 9.2, 2.0, 0.1],
            [1.4, 6.6, 7.2, -1.8, 0.6],
          ] as const
        ).map(([x, y, z, r, w], i) => <Pigeon key={i} p={[x, y, z]} r={r} wing={w} />)}
    </>
  );
};
