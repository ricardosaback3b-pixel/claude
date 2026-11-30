import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { World, SceneState, Cam } from "./Scene";
import { faceDataURL } from "./tex";
import timing from "./timing.json";
import amp from "./amp.json";

const S = timing.starts; // line start times (s)
const smooth = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lv = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];
const glide = (t: number, a: number, b: number, p0: number[], p1: number[], l0: number[], l1: number[], fov: number, roll = 0): Cam => {
  const k = smooth(t, a, b);
  return { pos: lv(p0, p1, k), look: lv(l0, l1, k), fov, roll };
};
const KICKS = [22.75, 50.05, 51.3, 4.87];
const kick = (t: number) => {
  let v = 0;
  for (const k of KICKS) {
    const f = (t - k) * 30;
    if (f >= 0 && f < 8) v += (f % 2 ? -1 : 1) * (1 - f / 8);
  }
  return v;
};

type Shot = { kind: "3d"; s: SceneState } | { kind: "screen"; screen: string; t: number };

function shotAt(t: number, mouth: number): Shot {
  const kk = kick(t) * 0.06;
  const sh = (c: Cam): Cam => ({ ...c, pos: [c.pos[0] + kk, c.pos[1] + kk * 0.6, c.pos[2]], roll: (c.roll ?? 0) + kk * 0.3 });
  // 0 hook: Téo CU, clock behind
  if (t < S[1] - 0.05)
    return { kind: "3d", s: { set: "plaza", t, cam: sh(glide(t, 0, 3, [0.9, 2.2, 14.6], [0.6, 2.4, 13.6], [0, 4.6, 8], [0, 4.5, 8], 52, 0.05)), teo: { pos: [0, 0, 10], expr: "determined", mouth } } };
  // 1 wide plaza at midnight
  if (t < S[2]) {
    const lt = t - S[1];
    return { kind: "3d", s: { set: "plaza", t, cam: glide(lt, 0, 1.9, [16, 11, 34], [8, 6, 24], [0, 8, 0], [0, 7, 2], 50, -0.04), teo: { pos: [1, 0, 17 - lt * 1.4], rotY: Math.PI, walk: lt * 8 } } };
  }
  // 2 clock CU
  if (t < S[3]) {
    const lt = t - S[2];
    return { kind: "3d", s: { set: "plaza", t, cam: glide(lt, 0, 3.6, [0.4, 12.4, 9.2], [0, 12.5, 6.4], [0, 12.5, 2.5], [0, 12.5, 2.5], 42, 0.07) } };
  }
  // 3 footprints, tilt up to the door/tower
  if (t < S[4]) {
    const lt = t - S[3];
    return { kind: "3d", s: { set: "plaza", t, cam: glide(lt, 0.2, 2.7, [1.8, 0.7, 18.5], [1.4, 1.6, 8.5], [0.3, 0, 11], [0, 6, 2], 55, -0.05) } };
  }
  // 4 frozen pigeons orbit
  if (t < S[5]) {
    const lt = t - S[4];
    const a = lerp(-0.5, 0.7, smooth(lt, 0, 3.1));
    const c = [3.2, 5.4, 8];
    return { kind: "3d", s: { set: "plaza", t, pigeons: true, cam: { pos: [c[0] + Math.sin(a) * 4.6, 5.0, c[2] + Math.cos(a) * 4.6], look: c as [number, number, number], fov: 48, roll: 0.06 } } };
  }
  // 5 Téo CU smug + comment card
  if (t < S[6]) {
    const lt = t - S[5];
    return { kind: "3d", s: { set: "plaza", t, cam: glide(lt, 0, 4, [1.3, 3.25, 14.6], [1.0, 3.2, 13.7], [0, 3.1, 10], [0, 3.05, 10], 36, -0.04), teo: { pos: [0, 0, 10], expr: lt > 2.2 ? "smug" : "talk", mouth } } };
  }
  // 6 Bento with the key
  if (t < S[7]) {
    const lt = t - S[6];
    return { kind: "3d", s: { set: "plaza", t, key: [-7.35, 2.05, 10.95], cam: glide(lt, 0, 1.8, [-8.6, 3.0, 14.6], [-8.4, 3.0, 13.8], [-8, 3.0, 10], [-7.9, 3.0, 10], 38, 0.05), bento: { pos: [-8, 0, 10], expr: "smile", armR: -1.1 } } };
  }
  // 7 guard takes Bento, then bars slam
  if (t < 22.72) {
    const lt = t - S[7];
    const x = -12 + lt * 2.1;
    return { kind: "3d", s: { set: "plaza", t, cam: glide(lt, 0, 2.3, [-8, 2.8, 20], [-6.5, 2.6, 18], [-10, 2.3, 10], [-8, 2.3, 10], 46), guard: { pos: [x - 1.6, 0, 10.7], rotY: Math.PI / 2, walk: lt * 8, expr: "angry" }, bento: { pos: [x, 0, 10], rotY: Math.PI / 2, walk: lt * 8 + 1, expr: "worried", sweat: true } } };
  }
  if (t < S[8]) {
    const lt = t - 22.72;
    return { kind: "3d", s: { set: "jail", t, slam: Math.max(0, 0.9 - lt * 9), cam: sh(glide(lt, 0, 1.1, [60.5, 3.2, 8], [60.3, 3.1, 7.2], [60, 2.8, 0], [60, 2.9, 0], 44)), bento: { pos: [60, 0, -0.3], expr: "shocked" } } };
  }
  // 8 Bento CU behind bars, "inocente"
  if (t < S[9]) {
    const lt = t - S[8];
    return { kind: "3d", s: { set: "jail", t, cam: glide(lt, 0, 2.5, [60.2, 3.15, 5.4], [60.1, 3.1, 4.6], [60, 3.05, 0], [60, 3.05, 0], 36, -0.05), bento: { pos: [60, 0, -0.3], expr: lt > 1.1 ? "angry" : "worried", mouth: lt > 1.1 ? mouth : 0 } } };
  }
  // 9 room: Téo calls Tico
  if (t < 28.9) {
    const lt = t - S[9];
    return { kind: "3d", s: { set: "room", t, robotOn: lt > 1.6 ? 1 : 0, cam: glide(lt, 0, 2.6, [-58.4, 3.8, 11.5], [-58.8, 3.4, 9.6], [-59.4, 2.4, 1.6], [-59.3, 2.4, 1.6], 50, 0.04), teo: { pos: [-60.8, 0, 2.4], rotY: 0.45, expr: "determined", mouth } } };
  }
  if (t < S[10]) return { kind: "screen", screen: "modo", t: t - 28.9 };
  if (t < S[11]) return { kind: "screen", screen: "chat", t: t - S[10] };
  if (t < S[12]) return { kind: "screen", screen: "p10", t: t - S[11] };
  // 12 stairs
  if (t < S[13]) {
    const lt = t - S[12];
    return { kind: "3d", s: { set: "stairs", t: lt, cam: glide(lt, 0, 2, [-60.3, 11.5, -10.5], [-60.1, 10.8, -12], [-60, 2.2, -24], [-60, 3.2, -23], 48, 0.08) } };
  }
  if (t < 38.45) return { kind: "screen", screen: "p50", t: t - S[13] };
  if (t < S[14]) {
    const lt = t - 38.45;
    return { kind: "3d", s: { set: "room", t, robotOn: 1, cam: glide(lt, 0, 2.5, [-60.1, 3.2, 6.4], [-60.3, 3.1, 5.6], [-60.8, 3.05, 2.4], [-60.8, 3.05, 2.4], 36, -0.06), teo: { pos: [-60.8, 0, 2.4], rotY: 0.15, expr: "worried", sweat: true, mouth } } };
  }
  if (t < S[15]) return { kind: "screen", screen: "p99", t: t - S[14] };
  // 15 extreme CU silence
  if (t < S[16]) {
    const lt = t - S[15];
    return { kind: "3d", s: { set: "room", t, robotOn: 1, cam: glide(lt, 0, 2.3, [-60.7, 3.05, 5.0], [-60.75, 3.05, 4.3], [-60.8, 3.0, 2.4], [-60.8, 3.0, 2.4], 34, 0.03), teo: { pos: [-60.8, 0, 2.4], rotY: 0.05, expr: "worried", sweat: true, mouth } } };
  }
  if (t < S[17]) return { kind: "screen", screen: "culpado", t: t - S[16] };
  if (t < S[18]) return { kind: "screen", screen: "foto", t: t - S[17] };
  // 18 Téo shocked
  const lt = t - S[18];
  return { kind: "3d", s: { set: "room", t, robotOn: 1, cam: sh(glide(lt, 0, 0.5, [-60.5, 3.05, 6.6], [-60.7, 3.05, 5.5], [-60.8, 3.05, 2.4], [-60.8, 3.05, 2.4], 36, 0)), teo: { pos: [-60.8, 0, 2.4], rotY: 0.05, expr: "shocked", sweat: true, mouth } } };
}

// ---------- screen UI ----------
const mono = "'DejaVu Sans Mono', monospace";
const Screen: React.FC<{ screen: string; t: number; teoPhoto: string }> = ({ screen, t, teoPhoto }) => {
  const frame = useCurrentFrame();
  const header = (
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Poppins", fontWeight: 700, fontSize: 48, color: "#33e1ff" }}>
      <span style={{ color: "#ff5f57" }}>●</span>
      <span style={{ color: "#febc2e" }}>●</span>
      <span style={{ color: "#28c840" }}>●</span>
      <span style={{ marginLeft: 16 }}>🤖 TICO</span>
    </div>
  );
  const pct = screen === "p10" ? Math.round(lerp(0, 10, smooth(t, 0, 0.6))) : screen === "p50" ? Math.round(lerp(30, 50, smooth(t, 0, 0.8))) : 99;
  const bar = (p: number, red: boolean) => (
    <div style={{ width: 760, height: 46, border: "5px solid #33e1ff", borderRadius: 14, marginTop: 30, overflow: "hidden" }}>
      <div style={{ width: `${p}%`, height: "100%", background: red ? "#ff2d2d" : "#33e1ff" }} />
    </div>
  );
  let body: React.ReactNode = null;
  if (screen === "modo")
    body = (
      <div style={{ textAlign: "center", marginTop: 300 }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 60, color: "#e8f7ff" }}>MODO</div>
        <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 118, color: "#ffb02e", transform: `scale(${1 + 0.25 * (1 - smooth(t, 0, 0.25))})`, textShadow: "0 0 30px #ff7b00" }}>DETETIVE</div>
        <div style={{ fontFamily: mono, fontSize: 44, color: "#9fdcff", marginTop: 20, opacity: t > 1.2 ? 1 : 0 }}>FORÇA MÁXIMA ▮▮▮▮▮</div>
      </div>
    );
  if (screen === "chat")
    body = (
      <div style={{ marginTop: 280, display: "flex", flexDirection: "column", gap: 40 }}>
        <div style={{ alignSelf: "flex-end", background: "#2f6bff", color: "white", fontFamily: "Poppins", fontWeight: 700, fontSize: 48, padding: "22px 34px", borderRadius: 30 }}>acha o culpado</div>
        <div style={{ alignSelf: "flex-start", background: "#1d2b38", color: "#e8f7ff", fontFamily: "Poppins", fontWeight: 900, fontSize: 64, padding: "22px 34px", borderRadius: 30, opacity: t > 0.15 ? 1 : 0 }}>blz tung tung tung</div>
        <div style={{ fontFamily: mono, color: "#9fdcff", fontSize: 44, opacity: t > 1.3 ? 1 : 0 }}>carregando{".".repeat(1 + (Math.floor(frame / 6) % 3))}</div>
      </div>
    );
  if (screen.startsWith("p"))
    body = (
      <div style={{ marginTop: 290, textAlign: "center" }}>
        <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 52, color: "#e8f7ff" }}>PROCURANDO O CULPADO</div>
        <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 200, color: screen === "p99" ? "#ff2d2d" : "#ffb02e", lineHeight: 1.1, transform: screen === "p99" ? `translateX(${t > 0.9 ? Math.sin(frame * 3) * 6 : 0}px)` : undefined }}>{pct}%</div>
        <div style={{ display: "flex", justifyContent: "center" }}>{bar(pct, screen === "p99")}</div>
        {screen === "p99" && <div style={{ fontFamily: mono, fontSize: 46, color: "#ff8a8a", marginTop: 34, opacity: t > 0.9 ? 1 : 0 }}>travou...</div>}
      </div>
    );
  if (screen === "culpado") {
    const l1 = "CULPADO ENCONTRADO.";
    const l2 = "COMPATIBILIDADE: 100%";
    const n1 = Math.floor(Math.max(0, t - 0.1) * 16);
    const n2 = Math.floor(Math.max(0, t - 1.5) * 16);
    const cur = frame % 16 < 8 ? "▌" : " ";
    body = (
      <div style={{ marginTop: 340, fontFamily: mono, fontSize: 62, color: "#ff3b3b", lineHeight: 1.6 }}>
        <div>{l1.slice(0, n1)}{n1 < l1.length ? cur : ""}</div>
        <div style={{ color: "#ffffff" }}>{n2 > 0 ? l2.slice(0, n2) : ""}{n1 >= l1.length ? cur : ""}</div>
      </div>
    );
  }
  if (screen === "foto") {
    const show = t > 0.75;
    body = (
      <div style={{ marginTop: 140, textAlign: "center" }}>
        <div style={{ fontFamily: mono, fontSize: 48, color: "#ff3b3b" }}>SUSPEITO #1</div>
        <div style={{ margin: "34px auto 0", width: 560, height: 560, border: "10px solid #ff2d2d", borderRadius: 20, overflow: "hidden", background: "#0b1d2e", transform: `scale(${show ? 1 + 0.12 * (1 - smooth(t, 0.75, 1.0)) : 1})` }}>
          {show ? <img src={teoPhoto} style={{ width: "100%", height: "100%" }} /> : <div style={{ fontFamily: mono, color: "#33e1ff", fontSize: 44, paddingTop: 240 }}>carregando foto...</div>}
        </div>
        <div style={{ fontFamily: "Poppins", fontWeight: 900, fontSize: 70, color: "#ff2d2d", marginTop: 30, opacity: show ? 1 : 0 }}>MATCH 100%</div>
      </div>
    );
  }
  const k = kick(frame / 30) * 14;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #16222c 0%, #05080b 75%)", justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 940, height: 1280, background: "#071017", border: "18px solid #1a1d22", borderRadius: 40, padding: 50, boxShadow: "0 0 120px rgba(51,225,255,0.25)", transform: `translate(${k}px, ${-k * 0.5}px)` }}>
        {header}
        {body}
      </div>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 3px, transparent 3px 6px)" }} />
    </AbsoluteFill>
  );
};

// ---------- overlays ----------
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const ws = timing.words;
  let cur = -1;
  for (let i = 0; i < ws.length; i++) if (ws[i].s <= t) cur = i;
  if (cur < 0) return null;
  const w = ws[cur];
  const lineEnd = (timing.starts[w.line + 1] ?? timing.total) - 0.05;
  if (t > lineEnd) return null;
  const pop = 1 + 0.18 * (1 - smooth(t, w.s, w.s + 0.12));
  const hot = /culpado|xilindró|foto|travou|inocente|óleo|pombos|tung|detetive|99|cem/i.test(w.w);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 720 }}>
      <div
        style={{
          fontFamily: "Montserrat",
          fontWeight: 900,
          fontSize: 104,
          color: hot ? "#ffd400" : "white",
          WebkitTextStroke: "14px #000",
          paintOrder: "stroke fill",
          transform: `scale(${pop})`,
          textShadow: "0 8px 0 rgba(0,0,0,0.5)",
        }}
      >
        {w.w}
      </div>
    </AbsoluteFill>
  );
};

const CommentCard: React.FC<{ t: number }> = ({ t }) => {
  const a = smooth(t, S[5] + 0.3, S[5] + 0.6) * (1 - smooth(t, S[6] - 0.25, S[6]));
  if (a <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div style={{ opacity: a, transform: `translateY(${(1 - a) * 80}px)`, width: 860, background: "white", borderRadius: 34, padding: "30px 36px", display: "flex", gap: 26, boxShadow: "0 18px 50px rgba(0,0,0,0.45)" }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "linear-gradient(135deg,#ff9a3c,#c13584)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontFamily: "Poppins", fontWeight: 700, fontSize: 48 }}>L</div>
        <div style={{ fontFamily: "Poppins", flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 36, color: "#222" }}>@leitor_curioso</div>
          <div style={{ fontSize: 44, color: "#111", lineHeight: 1.25 }}>foi alguém de dentro da torre 👀</div>
        </div>
        <div style={{ fontSize: 44, color: "#ed4956", alignSelf: "center" }}>♥</div>
      </div>
    </AbsoluteFill>
  );
};

const TopBar: React.FC<{ t: number }> = ({ t }) => {
  const hook = t < S[1];
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
      <div style={{ fontFamily: "Poppins", fontWeight: 700, fontSize: 38, color: "white", background: "rgba(0,0,0,0.55)", padding: "10px 28px", borderRadius: 40 }}>PARTE 1 · O RELÓGIO DA PRAÇA</div>
      {hook && (
        <div style={{ marginTop: 34, fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, lineHeight: 1.0, textAlign: "center", color: "#ffd400", WebkitTextStroke: "14px #000", paintOrder: "stroke fill", transform: `scale(${1 + 0.15 * (1 - smooth(t, 0, 0.2))}) rotate(-2deg)` }}>
          QUEM PAROU
          <br />O RELÓGIO?
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Relogio: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 30;
  const mouth = (amp as number[])[frame] ?? 0;
  const shot = shotAt(t, mouth);
  const teoPhoto = useMemo(() => faceDataURL("neutral", "#b9774f"), []);
  const flash = Math.max(0, 1 - Math.abs(t - S[2]) * 10) + (t > 50.0 && t < 50.2 ? 0.6 : 0);
  const red = t > S[18] ? 0.08 + 0.06 * Math.sin(t * 12) : 0;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {shot.kind === "3d" ? (
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, position: [0, 3, 10] }}>
          <World s={shot.s} />
        </ThreeCanvas>
      ) : (
        <Screen screen={shot.screen} t={shot.t} teoPhoto={teoPhoto} />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
      {red > 0 && <AbsoluteFill style={{ background: `rgba(255,0,0,${red})`, mixBlendMode: "multiply" }} />}
      <TopBar t={t} />
      <CommentCard t={t} />
      <Caption t={t} />
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(1, flash)})` }} />}
    </AbsoluteFill>
  );
};
