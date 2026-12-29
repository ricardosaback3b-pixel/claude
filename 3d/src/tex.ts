import * as THREE from "three";

export type Expr = "neutral" | "determined" | "shocked" | "worried" | "smile" | "angry" | "talk" | "smug" | "happy" | "cry" | "whistle";

const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

// Draws a cartoon face on a transparent 512x512 canvas (front face of a block head)
export function drawFace(
  ctx: CanvasRenderingContext2D,
  expr: Expr,
  opts: { mustache?: boolean; sweat?: boolean; mouthOpen?: number; old?: boolean; tears?: boolean; lash?: boolean } = {},
) {
  const S = 512;
  ctx.clearRect(0, 0, S, S);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const ink = "#1a1016";
  const eyeY = 225;
  const ex = [170, 342];
  // eyes
  if (expr === "happy") {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 16;
    for (const x of ex) {
      ctx.beginPath();
      ctx.arc(x, eyeY + 20, 38, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  }
  for (const [i, x] of (expr === "happy" ? [] : ex).entries()) {
    const big = expr === "shocked" ? 1.45 : expr === "worried" || expr === "cry" ? 1.15 : 1;
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(x, eyeY, 40 * big, 52 * big, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // pupil
    ctx.fillStyle = ink;
    const pr = expr === "shocked" ? 14 : 22;
    const dx = expr === "smug" ? 10 : 0;
    ctx.beginPath();
    ctx.ellipse(x + dx, eyeY + 6, pr, pr * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
    // lids
    if (expr === "determined" || expr === "angry" || expr === "smug") {
      ctx.fillStyle = "rgba(0,0,0,0)";
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, eyeY, 44, 56, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = opts.old ? "#c99a74" : "#8d5a3b";
      const sgn = i === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x - 60, eyeY - 70);
      ctx.lineTo(x + 60, eyeY - 70);
      ctx.lineTo(x + 60, eyeY - 18 + (expr === "smug" ? 18 : 14 * sgn));
      ctx.lineTo(x - 60, eyeY - 18 - (expr === "smug" ? -18 : 14 * sgn));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(x, eyeY, 40, 52, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // brows
    ctx.strokeStyle = ink;
    ctx.lineWidth = 18;
    ctx.beginPath();
    const sgn = i === 0 ? 1 : -1;
    let tilt = 0;
    let by = eyeY - 85;
    if (expr === "determined" || expr === "angry") tilt = 22 * sgn;
    if (expr === "worried" || expr === "cry") tilt = -20 * sgn;
    if (expr === "shocked") by -= 25;
    if (expr === "smug") tilt = i === 0 ? 0 : -14;
    ctx.moveTo(x - 45, by - tilt);
    ctx.lineTo(x + 45, by + tilt);
    ctx.stroke();
  }
  // mouth
  const my = 370;
  const open = opts.mouthOpen ?? 0;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 14;
  ctx.fillStyle = "#4a1522";
  if (expr === "shocked") {
    ctx.beginPath();
    ctx.ellipse(256, my + 10, 46, 40 + open * 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === "happy") {
    ctx.beginPath();
    ctx.moveTo(170, my - 25);
    ctx.quadraticCurveTo(256, my + 90 + open * 20, 342, my - 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expr === "cry") {
    ctx.beginPath();
    ctx.moveTo(200, my + 20);
    ctx.bezierCurveTo(230, my - 25 - open * 10, 282, my - 25 - open * 10, 312, my + 20);
    ctx.stroke();
  } else if (expr === "smile" || expr === "smug") {
    ctx.beginPath();
    if (open > 0.2) {
      ctx.moveTo(180, my - 10);
      ctx.quadraticCurveTo(256, my + 60 + open * 30, 332, my - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.moveTo(185, my - 5);
      ctx.quadraticCurveTo(256, my + 50, expr === "smug" ? 320 : 327, my - 20);
      ctx.stroke();
    }
  } else if (expr === "worried" || expr === "angry") {
    // gritted teeth
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(180, my - 22, 152, 46 + open * 20, 16);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(182, my);
    ctx.lineTo(330, my);
    for (const x of [218, 256, 294]) {
      ctx.moveTo(x, my - 20);
      ctx.lineTo(x, my + 22 + open * 20);
    }
    ctx.stroke();
  } else if (expr === "whistle") {
    // biquinho de assobio (29/12/2026, vila-da-cerca)
    ctx.beginPath();
    ctx.ellipse(262, my + 6, 26, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(232, my + 6, 16, Math.PI * 0.6, Math.PI * 1.4);
    ctx.arc(292, my + 6, 16, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();
  } else {
    // neutral/determined/talk
    if (open > 0.15) {
      ctx.beginPath();
      ctx.ellipse(256, my + 4, 40, 10 + open * 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(205, my + (expr === "determined" ? 6 : 0));
      ctx.quadraticCurveTo(256, my + (expr === "determined" ? -6 : 14), 307, my + (expr === "determined" ? 6 : 0));
      ctx.stroke();
    }
  }
  if (opts.mustache) {
    ctx.fillStyle = "#eeeeee";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(256, my - 40);
    ctx.bezierCurveTo(200, my - 70, 150, my - 30, 140, my - 5);
    ctx.bezierCurveTo(190, my - 20, 230, my - 15, 256, my - 30);
    ctx.bezierCurveTo(282, my - 15, 322, my - 20, 372, my - 5);
    ctx.bezierCurveTo(362, my - 30, 312, my - 70, 256, my - 40);
    ctx.fill();
    ctx.stroke();
  }
  if (opts.lash) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    for (const x of ex) {
      for (const d of [-26, 0, 26]) {
        ctx.beginPath();
        ctx.moveTo(x + d * 1.2, eyeY - 52);
        ctx.lineTo(x + d * 1.6, eyeY - 74);
        ctx.stroke();
      }
    }
  }
  if (opts.tears) {
    ctx.fillStyle = "#58c8ff";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    for (const x of [ex[0] - 10, ex[1] + 10]) {
      ctx.beginPath();
      ctx.roundRect(x - 13, eyeY + 50, 26, 120, 13);
      ctx.fill();
      ctx.stroke();
    }
  }
  if (opts.sweat) {
    ctx.fillStyle = "#58c8ff";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(420, 110);
    ctx.quadraticCurveTo(455, 170, 440, 190);
    ctx.quadraticCurveTo(420, 205, 402, 185);
    ctx.quadraticCurveTo(395, 165, 420, 110);
    ctx.fill();
    ctx.stroke();
  }
}

const faceCache = new Map<string, THREE.CanvasTexture>();
export function faceTex(key: string, expr: Expr, opts: Parameters<typeof drawFace>[2] = {}) {
  const k = key + expr + JSON.stringify(opts);
  let t = faceCache.get(k);
  if (!t) {
    const c = mk(512, 512);
    drawFace(c.getContext("2d")!, expr, opts);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    faceCache.set(k, t);
  }
  return t;
}

export function faceDataURL(expr: Expr, skin: string) {
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  drawFace(g, expr, {});
  const o = mk(512, 512);
  const h = o.getContext("2d")!;
  h.fillStyle = "#0b1d2e";
  h.fillRect(0, 0, 512, 512);
  h.fillStyle = "#2b1a12";
  h.fillRect(96, 30, 320, 90);
  h.fillStyle = skin;
  h.fillRect(96, 96, 320, 330);
  h.fillStyle = "#f2b632";
  h.fillRect(60, 426, 392, 90);
  h.drawImage(c, 96, 96, 320, 330);
  return o.toDataURL();
}

let clockT: THREE.CanvasTexture | null = null;
export function clockTex() {
  if (clockT) return clockT;
  const c = mk(512, 512);
  const g = c.getContext("2d")!;
  g.fillStyle = "#6b4a2e";
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#fff6dc";
  g.strokeStyle = "#1a1016";
  g.lineWidth = 18;
  g.beginPath();
  g.arc(256, 256, 220, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#1a1016";
  g.font = "bold 54px Poppins";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const rom = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  rom.forEach((r, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    g.font = `bold ${r.length > 2 ? 36 : 44}px Poppins`;
    g.fillText(r, 256 + Math.cos(a) * 172, 256 + Math.sin(a) * 172);
  });
  const hand = (ang: number, len: number, w: number) => {
    const a = ang - Math.PI / 2;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(256, 256);
    g.lineTo(256 + Math.cos(a) * len, 256 + Math.sin(a) * len);
    g.stroke();
  };
  hand(((3 + 17 / 60) / 12) * Math.PI * 2, 110, 20);
  hand((17 / 60) * Math.PI * 2, 165, 12);
  g.fillStyle = "#c0392b";
  g.beginPath();
  g.arc(256, 256, 16, 0, Math.PI * 2);
  g.fill();
  clockT = new THREE.CanvasTexture(c);
  clockT.colorSpace = THREE.SRGBColorSpace;
  return clockT;
}

const texCache = new Map<string, THREE.CanvasTexture>();
export function stoneTex(base: string, line: string, cols: number, rows: number, rep: [number, number]) {
  const k = base + line + cols + rows + rep.join();
  if (texCache.has(k)) return texCache.get(k)!;
  const c = mk(256, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = line;
  g.fillRect(0, 0, 256, 256);
  const bw = 256 / cols;
  const bh = 256 / rows;
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let r = 0; r < rows; r++)
    for (let ci = -1; ci < cols; ci++) {
      const off = r % 2 ? bw / 2 : 0;
      const v = 0.88 + rnd() * 0.2;
      const col = new THREE.Color(base).multiplyScalar(v);
      g.fillStyle = "#" + col.getHexString();
      g.fillRect(ci * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(k, t);
  return t;
}

let logoT: THREE.CanvasTexture | null = null;
export function logoTex() {
  if (logoT) return logoT;
  const c = mk(256, 256);
  const g = c.getContext("2d")!;
  g.fillStyle = "#1f2f6b";
  g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#ffffff"; g.lineWidth = 12;
  g.beginPath(); g.arc(128, 128, 78, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(128, 128, 34, 78, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(50, 128); g.lineTo(206, 128); g.stroke();
  g.fillStyle = "#f2b632";
  g.beginPath(); g.moveTo(128, 150); g.lineTo(78, 132); g.lineTo(78, 196); g.lineTo(128, 214); g.lineTo(178, 196); g.lineTo(178, 132); g.closePath(); g.fill();
  g.strokeStyle = "#1f2f6b"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 150); g.lineTo(128, 214); g.stroke();
  logoT = new THREE.CanvasTexture(c); logoT.colorSpace = THREE.SRGBColorSpace;
  return logoT;
}
