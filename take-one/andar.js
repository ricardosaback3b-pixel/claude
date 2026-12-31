// Andar e olhar em primeira pessoa. Serve para qualquer lugar: quem chama diz onde fica o chão e o que barra o corpo.
const { PI, hypot, min, max, abs } = Math, macio = k => k * k * (3 - 2 * k);
export const limitar = (v, a, b) => min(b, max(a, v));
export const rumo = (de, para) => ({ giro: Math.atan2(-(para[0] - de[0]), -(para[2] - de[2])), alt: Math.atan2(para[1] - de[1], hypot(para[0] - de[0], para[2] - de[2])) });
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches, OLHO = 1.6;

// caixas: [x0,z0,x1,z1] · redondos: [x,z,raio] · limites: [x0,z0,x1,z1]
export function barrador(limites, caixas, redondos, corpo = .24) {
  const [lx, lz, mx, mz] = limites;
  return eu => {
    eu.x = limitar(eu.x, lx + corpo, mx - corpo); eu.z = limitar(eu.z, lz + corpo, mz - corpo);
    for (const [a, b, c, d] of caixas) { const x = limitar(eu.x, a, c), z = limitar(eu.z, b, d), dx = eu.x - x, dz = eu.z - z, q = hypot(dx, dz); if (q >= corpo) continue; if (q > 1e-4) { eu.x = x + dx / q * corpo; eu.z = z + dz / q * corpo; } else { const s = [[a - corpo - eu.x, 0], [c + corpo - eu.x, 0], [0, b - corpo - eu.z], [0, d + corpo - eu.z]].sort((m, n) => hypot(...m) - hypot(...n))[0]; eu.x += s[0]; eu.z += s[1]; } }
    for (const [a, b, c] of redondos) { const dx = eu.x - a, dz = eu.z - b, q = hypot(dx, dz) || 1, m = c + corpo; if (q < m) { eu.x = a + dx / q * m; eu.z = b + dz / q * m; } }
  };
}

export function criarAndar({ barrar, chao = () => 0, passada = 1.7, x, z, olha }) {
  const eu = { x, z, y: chao(x, z) + OLHO, vx: 0, vz: 0, ...rumo([x, chao(x, z) + OLHO, z], olha) }, quer = { x: 0, z: 0 }, tecla = {}; let viagem, passos = 0, girado = 0, alvoGiro = eu.giro, alvoAlt = eu.alt, livre = false, sentado = null, alto = OLHO;
  return {
    eu, quer, tecla, rumo, firme: 0, /* 0: andar normal · 1: câmera estabilizada, sem balanço de passo */ get sentado() { return sentado; }, sentar(a) { sentado = a; if (a?.olha) { const q = rumo([a.x, 1, a.z], [a.olha[0], 1, a.olha[1]]); alvoGiro = eu.giro + ((q.giro - eu.giro + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; alvoAlt = -.05; } }, get girado() { return girado; }, get andando() { return !!viagem; },
    olhar(dx, dy) { if (viagem || !livre) return; alvoGiro -= dx; alvoAlt = limitar(alvoAlt - dy, -1.2, 1.1); girado += abs(dx) + abs(dy); },
    soltar(sim) { livre = sim; if (!sim) { quer.x = quer.z = eu.vx = eu.vz = 0; for (const k in tecla) tecla[k] = false; } },
    por(x, z, olha) { Object.assign(eu, { x, z, y: chao(x, z) + OLHO }); const q = rumo([x, eu.y, z], olha); alvoGiro = eu.giro = q.giro; alvoAlt = eu.alt = q.alt; girado = 0; },
    ir(para, alvo, t = 1.15) { return new Promise(fim => { const b = { x: para[0], y: para[1], z: para[2], ...rumo(para, alvo) }; b.giro = eu.giro + ((b.giro - eu.giro + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; viagem = { k: 0, t: parado ? .01 : t, a: { ...eu }, b, fim }; }); },
    passo(dt, cam) {
      if (viagem) {
        viagem.k = min(1, viagem.k + dt / viagem.t); const e = macio(viagem.k), a = viagem.a, b = viagem.b;
        for (const c of ['x', 'y', 'z', 'giro', 'alt']) eu[c] = a[c] + (b[c] - a[c]) * e; alvoGiro = eu.giro; alvoAlt = eu.alt; if (viagem.k === 1) { const f = viagem.fim; viagem = null; f(); }
      } else if (livre) {
        const mx = (tecla.d || tecla.arrowright ? 1 : 0) - (tecla.a || tecla.arrowleft ? 1 : 0) + quer.x, mz = (tecla.s || tecla.arrowdown ? 1 : 0) - (tecla.w || tecla.arrowup ? 1 : 0) + quer.z, q = max(1, hypot(mx, mz)), s = Math.sin(eu.giro), c = Math.cos(eu.giro), f = 1 - Math.exp(-dt * (this.firme ? 6 : 11)); if (sentado && hypot(mx, mz) > .2 && eu.sentou > .6) sentado = null; eu.sentou = sentado ? (eu.sentou ?? 0) + dt : 0; alto += ((sentado ? sentado.olho ?? 1.16 : OLHO) - alto) * min(1, dt * 5); if (sentado) { eu.x += (sentado.x - eu.x) * min(1, dt * 5); eu.z += (sentado.z - eu.z) * min(1, dt * 5); eu.vx = eu.vz = 0; } else {
        eu.vx += ((mx * c + mz * s) / q * passada - eu.vx) * f; eu.vz += ((-mx * s + mz * c) / q * passada - eu.vz) * f; eu.x += eu.vx * dt; eu.z += eu.vz * dt; barrar(eu); }
        const vel = hypot(eu.vx, eu.vz); passos += vel * dt; eu.y += (chao(eu.x, eu.z) + alto + (parado ? 0 : Math.sin(passos * 8.2) * .011 * (1 - this.firme * .93) * min(1, vel)) - eu.y) * f;
        const h = 1 - Math.exp(-dt * (22 - this.firme * 11)); eu.giro += (alvoGiro - eu.giro) * h; eu.alt += (alvoAlt - eu.alt) * h;
      }
      cam.rotation.order = 'YXZ'; cam.position.set(eu.x, eu.y, eu.z); cam.rotation.set(eu.alt, eu.giro, 0); cam.updateMatrixWorld();
    }
  };
}
