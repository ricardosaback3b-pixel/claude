// Balões com física de verdade: quase sem peso, freados pelo ar, empurrados pelo vento, por quem passa e uns pelos outros. Os presos balançam no fio.
import * as T from 'three';
const { sin, cos, hypot, min, max, exp, PI } = Math, m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
/** soltos: [{ i, x, y, z, e }] · presos: [{ i, x, y, z, L, e, fio }] · redondos: [x, z, raio, altura] · area: [x0, z0, x1, z1] */
export function criarBaloes({ lote, soltos, presos, redondos, area, chao }) {
  for (const b of soltos) Object.assign(b, { vx: 0, vy: 0, vz: 0, r: .145 * b.e, a: b.i * 2.4, t: PI / 2 + sin(b.i * 3) * .5, w: 0 }); let t = 0;
  const poe = (b, x, y, z, rx, ry, rz) => lote.setMatrixAt(b.i, m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(b.e, b.e, b.e)));
  return { soltos, passo(dt, gente) { // gente: [x, z, vx, vz, altura]
    t += dt; const f = exp(-dt * 1.5), rajada = max(0, sin(t * .31) + sin(t * .83 + 1)) * .32, ang = sin(t * .11) * 1.4;
    for (const b of soltos) {
      b.vx += (cos(ang) * rajada + sin(t * 1.7 + b.i) * .1) * dt; b.vz += (sin(ang) * rajada + cos(t * 1.4 + b.i * 2) * .1) * dt; b.vy -= 1.15 * dt; b.vx *= f; b.vy *= f; b.vz *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      for (const [x, z, vx, vz, alt] of gente) { const dx = b.x - x, dz = b.z - z, d = hypot(dx, dz) || .01, R = b.r + .21; if (d < R && b.y - b.r < alt) { const v = hypot(vx, vz), k = .25 + v * 1.15; b.x += dx / d * (R - d); b.z += dz / d * (R - d); b.vx += dx / d * k + vx * .35; b.vz += dz / d * k + vz * .35; b.vy += .35 + v * .75 * (b.y < .6); b.w += k * 2; } }
      for (const [x, z, r, h = 1] of redondos) { const dx = b.x - x, dz = b.z - z, d = hypot(dx, dz) || .01, R = b.r + r; if (d < R && b.y < h) { b.x += dx / d * (R - d); b.z += dz / d * (R - d); const c = (b.vx * dx + b.vz * dz) / d; if (c < 0) { b.vx -= dx / d * c * 1.5; b.vz -= dz / d * c * 1.5; } } }
      for (const o of soltos) if (o.i > b.i) { const dx = o.x - b.x, dy = o.y - b.y, dz = o.z - b.z, d = hypot(dx, dy, dz) || .01, R = o.r + b.r; if (d < R) { const k = (R - d) / d / 2; b.x -= dx * k; b.y -= dy * k; b.z -= dz * k; o.x += dx * k; o.y += dy * k; o.z += dz * k; const c = ((o.vx - b.vx) * dx + (o.vy - b.vy) * dy + (o.vz - b.vz) * dz) / d; if (c < 0) { const j = c * .8 / d; b.vx += dx * j; b.vy += dy * j; b.vz += dz * j; o.vx -= dx * j; o.vy -= dy * j; o.vz -= dz * j; } } }
      const y0 = chao(b.z) + b.r; if (b.y < y0) { b.y = y0; if (b.vy < 0) b.vy *= -.55; b.vx *= 1 - dt * .8; b.vz *= 1 - dt * .8; }
      for (const [k, a, c] of [['x', area[0], area[2]], ['z', area[1], area[3]]]) if (b[k] < a + b.r || b[k] > c - b.r) { b[k] = min(c - b.r, max(a + b.r, b[k])); b['v' + k] *= -.5; }
      b.w *= exp(-dt); b.a += (b.vx + b.w * .3) * dt / b.r * .6; b.t += b.vz * dt / b.r * .6; poe(b, b.x, b.y, b.z, b.t, b.a, 0);
    }
    for (const b of presos) { const a = sin(t * 1.25 + b.i * 1.9) * .06 + cos(ang) * rajada * .5 + b.ax, c = cos(t * 1.05 + b.i * 2.7) * .06 + sin(ang) * rajada * .5 + b.az; poe(b, b.x + sin(a) * (b.L + .19 * b.e), b.y + cos(a) * cos(c) * (b.L + .19 * b.e), b.z + sin(c) * (b.L + .19 * b.e), c, b.i, -a); b.fio.rotation.set(c, 0, -a); }
    lote.instanceMatrix.needsUpdate = true;
  } };
}
