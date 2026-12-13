// ------------------------------------------------------------ clouds: flat blocky slabs drifting
const CLOUD = 7, CY = 54, cloudCells = [];
for (let a = -82; a <= 82; a++) for (let b = -82; b <= 82; b++) {
  const n = vnoise(a * .19, b * .19, 21) * .75 + hash2(a, b, 5) * .25;
  if (n > .63) cloudCells.push([a * CLOUD, CY, b * CLOUD]);
}
const cloudGeo = new THREE.BoxGeometry(CLOUD, 3, CLOUD);
{ const cols = []; const shade = [.95, .95, 1, .86, .97, .93]; for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) cols.push(shade[f], shade[f], shade[f]); cloudGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); }
const clouds = new THREE.InstancedMesh(cloudGeo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), cloudCells.length);
{
  const white = new THREE.Color(1, 1, 1), cc = new THREE.Color();
  cloudCells.forEach(([x, y, z], i) => {
    clouds.setMatrixAt(i, m4.makeTranslation(x, y, z));
    const f = smooth(260, 580, Math.hypot(x, z)) * .8;
    clouds.setColorAt(i, cc.copy(white).lerp(SKY_HOR, f));
  });
}
clouds.frustumCulled = false; scene.add(clouds);