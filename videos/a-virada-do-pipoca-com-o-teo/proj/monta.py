# junta: engine/texturas/bichos do vídeo original + cena nova (cena.js)
import json,re
o=open('../../a-virada-do-pipoca/proj/cena.html',encoding='utf8').read()
def r(a,b,n=1):
    global o
    assert o.count(a)>=1,a[:50]; o=o.replace(a,b)
o=o[:o.index('// ---------- overlays\nconst $')]
r("for (let k = 0; k < 30; k++) px(g, rnd() * 16 | 0, rnd() * 44 | 0, col(0xfff6d8, .6 + rnd() * .4)); });","});")
# estrelas pequenas e fracas (antes pareciam confete e brigavam com os fogos)
r("const WIN = [];","""{ const n=260,p=new Float32Array(n*3); for(let i=0;i<n;i++){const a=rnd()*6.283,h=rnd(); p[i*3]=Math.cos(a)*62;p[i*3+1]=9+h*48;p[i*3+2]=Math.sin(a)*62;} const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); window.STARS=new THREE.Points(g,new THREE.PointsMaterial({color:0xaab4d8,size:1.6,sizeAttenuation:false,fog:false})); scene.add(window.STARS); }
const WIN = [];""")
# casa do Caio: laje no lugar da varanda
a=o.index("// balcony on Caio's house"); b=o.index("// street lamps + clock"); o=o[:a]+"/*LAJE*/\n"+o[b:]
r("house(x, -1, two ? 5.4 : 5.2 + rnd() * 0.8, two ? 5.2 : 2.7 + rnd() * 0.6, two ? 0xf2e6c8 : WALLS[hi % 8], 'n' + hi)","house(x, -1, two ? 5.4 : 5.2 + rnd() * 0.8, two ? 3.0 : 2.5 + rnd() * 0.4, two ? 0xf2e6c8 : WALLS[hi % 8], 'n' + hi, two)")
r("for (const x of HX) { house(x + 3, 1,","const CASAS = []; for (const x of HX) { CASAS.push(house(x + 3, 1,")
r("WALLS[(hi + 3) % 8], 's' + hi);","WALLS[(hi + 3) % 8], 's' + hi));")
r("function house(x, side, w, h, wc, idx) {","function house(x, side, w, h, wc, idx, laje) {")
r("r.scale.z = 6 / w; g.add(r);","r.scale.z = 6 / w; if (!laje) g.add(r);")
r("DOORS[idx] = new","g.userData.wall = wall; DOORS[idx] = new")
r("car(HIDE.x, HIDE.z, carCols[1]);","const carH = car(HIDE.x, HIDE.z, carCols[1]); carH.children.forEach(m => { if (m.geometry.type === 'BoxGeometry') m.position.y += 0.12; });")
# pescoço: cabeça encostada no corpo
r("head.position.y = 0.48; body.add(head);\n  box(head, 0.26","head.position.y = 0.425; body.add(head);\n  box(head, 0.26")
# fogos: tirar as listas do vídeo antigo e clarear menos as paredes
a=o.index("// hook (era B"); b=o.index("function updBursts"); o=o[:a]+"/*FOGOS*/\n"+o[b:]
r("fwL.intensity = Math.min(li, 1.6) * 30;","fwL.color.lerp(new THREE.Color(0xffffff), 0.55); fwL.intensity = Math.min(li, 1.6) * 9;")
r("const NBX = [-4.6, -3.2, 3.6, 5.0];","const NBX = [-2.0, -0.95, 0.95, 2.0];")
r("p.position.set(NBX[i], 0.16, -3.9 + (i % 2) * 0.3);","p.position.set(NBX[i], 0.16, -3.9);")
r("SPEC = __SPEC__","SPEC = "+json.dumps({'L':json.load(open('linhas_tempo.json')),'W':json.load(open('words.json')),'boca':json.load(open('boca.json'))},ensure_ascii=False))
r("__DURATION__",str(round(json.load(open('linhas_tempo.json'))[-1]['e']+1.6,2)))
r(".lab{font-size:54px","#band{display:none}.lab{font-size:60px")
r("— Caio e Pipoca","— Caio, Téo e Pipoca")
o=o.replace("./vendor/three/three.module.js","/kit/node_modules/three/build/three.module.js").replace("fonts/inter","/kit/fonts/inter")
kit=open('../../../fabrica/kits/teo_blocos.js',encoding='utf8').read()
kit=kit[kit.index('function canvasTex'):kit.index('// poses por tempo')]
kit=kit.replace("teo.position.set(TEO_X, TEO_G, TEO_Z);","").replace("const S = 1.3;","const S = 0.78;")
kit=kit.replace("new THREE.MeshLambertMaterial(","lam(")
kit=kit.replace("map ? { map } : { color: c }","map ? { map, flatShading: true } : { color: c }")
teo="const TEO = (() => {\n"+kit+"\nreturn { g: teo, body, head, armL, armR, legL, legR, mFace, FACES };\n})();\n"
n=open('cena.js',encoding='utf8').read()
laje,fogos,resto=re.split(r'//@@\w+\n',n)[1:]
o=o.replace('/*LAJE*/',laje).replace('/*FOGOS*/',fogos)+teo+resto+"\n</script></div></body></html>"
open('cena.html','w',encoding='utf8').write(o)
