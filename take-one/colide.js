// O drone é uma bola: se encosta em prédio, parede, telhado, árvore ou gente, é empurrado para fora e perde a velocidade naquela direção.
const { abs, min, max, hypot, sin, cos } = Math, lim = (v, a, b) => min(b, max(a, v));
/** caixas: { x, z, a, hx, hz, y0, y1 } (giro em volta de y) · bolas: [x, y, z, raio] · troncos: [x, z, raio, topo] */
export function empurra(p, v, r, { caixas = [], bolas = [], troncos = [] }) {
  let bateu = false; const sai = (nx, ny, nz, q) => { p.x += nx * q; p.y += ny * q; p.z += nz * q; const d = v.x * nx + v.y * ny + v.z * nz; if (d < 0) { v.x -= nx * d; v.y -= ny * d; v.z -= nz * d; } bateu = true; };
  for (const c of caixas) {
    const dx = p.x - c.x, dz = p.z - c.z; if (p.y > c.y1 + r || p.y < c.y0 - r || abs(dx) + abs(dz) > (c.hx + c.hz + r) * 1.5) continue;
    const s = sin(c.a), k = cos(c.a), x = dx * k - dz * s, z = dx * s + dz * k, y = p.y, ex = x - lim(x, -c.hx, c.hx), ey = y - lim(y, c.y0, c.y1), ez = z - lim(z, -c.hz, c.hz), d = hypot(ex, ey, ez); if (d >= r) continue;
    let nx, ny, nz, q; if (d > 1e-5) { nx = ex / d; ny = ey / d; nz = ez / d; q = r - d; } else { // já está dentro: sai pelo lado mais perto
      const l = [[c.hx - x, 1, 0, 0], [c.hx + x, -1, 0, 0], [c.hz - z, 0, 0, 1], [c.hz + z, 0, 0, -1], [c.y1 - y, 0, 1, 0]].sort((a, b) => a[0] - b[0])[0]; [q, nx, ny, nz] = l; q += r; }
    sai(nx * k + nz * s, ny, -nx * s + nz * k, q);
  }
  for (const [x, y, z, R] of bolas) { const dx = p.x - x, dy = p.y - y, dz = p.z - z, d = hypot(dx, dy, dz) || 1, m = R + r; if (d < m) sai(dx / d, dy / d, dz / d, m - d); }
  for (const [x, z, R, topo] of troncos) { if (p.y > topo + r) continue; const dx = p.x - x, dz = p.z - z, d = hypot(dx, dz) || 1, m = R + r; if (d < m) sai(dx / d, 0, dz / d, m - d); }
  return bateu;
}
