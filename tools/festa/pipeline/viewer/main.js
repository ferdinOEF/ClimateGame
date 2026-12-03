import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const P = new URLSearchParams(location.search);
const VIEW = P.get('view') || 'overview';   // overview | fest | festday
const MODE = P.get('mode') || 'day';        // day | night
const FLOOD = parseFloat(P.get('flood') || '0'); // water level in metres above normal
const GRID = P.get('grid') === '1';
const EX = 1.6; // vertical exaggeration
const WIDTH = +(P.get('w') || 1920), HEIGHT = +(P.get('h') || 1200);

const data = await (await fetch('./public/scene.json')).json();
const hbuf = await (await fetch('./public/height.bin')).arrayBuffer();
const heights = new Float32Array(hbuf);
const { W, H, PX, PZ } = data;
const SX = W * PX, SZ = H * PZ;
const hAt = (x, z) => {
  const gx = Math.min(W - 1, Math.max(0, Math.round(x / PX))), gz = Math.min(H - 1, Math.max(0, Math.round(z / PZ)));
  return heights[gz * W + gx];
};
const GOLD = MODE === 'golden', SUNSET = MODE === 'sunset';
const DUSK = MODE === 'dusk' || SUNSET;
const night = MODE === 'night' || DUSK; // dusk lights the town like night, under a navy and amber sky
const FL = P.get('fl') || ''; // flood field: tide | tide_kept | flood2 | flood2_kept
const BUILDS = (P.get('b') || '').split(',').filter(Boolean); // mangrove, khazan, desilt
const SEL = P.get('sel') || ''; // highlight a tile: mangrove | khazan | desilt (the build's tile)

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(WIDTH, HEIGHT);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = GOLD ? 1.0 : SUNSET ? 1.3 : DUSK ? 1.25 : (night ? 0.9 : 0.92);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
// sky: a gradient dome (navy above, teal, a thin amber band at the horizon at dusk); it also lights the water's reflections
const SKY = GOLD ? ['#2f7fc4', '#74b2df', '#bfe1ee', '#f8e2b4'] : SUNSET ? ['#33468f', '#8a64ad', '#f0907c', '#ffc77e'] : DUSK ? ['#07112a', '#123456', '#2c6e7a', '#e7a66c'] : night ? ['#03070f', '#081428', '#0f2740', '#1a3b55'] : ['#4f8fb3', '#86b7cf', '#cfe0e6', '#ece6e0'];
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { a: { value: new THREE.Color(SKY[0]) }, b: { value: new THREE.Color(SKY[1]) }, c: { value: new THREE.Color(SKY[2]) }, d: { value: new THREE.Color(SKY[3]) }, e: { value: new THREE.Color(GOLD ? '#cfe6ee' : SUNSET ? '#e9b9a6' : '#0d1f33') } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 a,b,c,d,e; varying vec3 vP; void main(){ float y = vP.y; vec3 col = y > 0.35 ? mix(b, a, clamp((y-0.35)/0.5,0.,1.)) : y > 0.08 ? mix(c, b, (y-0.08)/0.27) : (y > 0.0 ? mix(d, c, clamp(y/0.08,0.,1.)) : mix(d, e, clamp(-y/0.06,0.,1.))); gl_FragColor = vec4(col,1.0); }' });
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(8500, 32, 16), skyMat);
const skyScene = new THREE.Scene(); skyScene.add(skyDome.clone());
const sky = new THREE.Color(GOLD ? '#cfe6ee' : SUNSET ? '#e9b9a6' : SKY[DUSK ? 2 : night ? 1 : 3]);
scene.background = sky;
scene.fog = new THREE.Fog(GOLD ? new THREE.Color('#b9d8e6') : SUNSET ? new THREE.Color('#9b7fa6') : DUSK ? new THREE.Color('#1d4058') : sky, (DUSK || GOLD) ? 2600 : (night ? 900 : 4200), (DUSK || GOLD) ? 9000 : (night ? 3200 : 9000));
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene((DUSK || GOLD) ? skyScene : new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = GOLD ? 0.7 : DUSK ? 0.55 : (night ? 0.08 : 0.55);

// lights
const hemi = GOLD ? new THREE.HemisphereLight('#d6ecff', '#6e5d3e', 1.25) : SUNSET ? new THREE.HemisphereLight('#d4b2e0', '#3e2c3c', 1.25) : DUSK ? new THREE.HemisphereLight('#7fa6cc', '#2a2a36', 1.35) : new THREE.HemisphereLight(night ? '#334070' : '#dfeaf5', night ? '#0a0a14' : '#5b5340', night ? 0.35 : 1.0);
scene.add(hemi);
const sun = GOLD ? new THREE.DirectionalLight('#ffe6b8', 3.2) : SUNSET ? new THREE.DirectionalLight('#ffa070', 2.9) : DUSK ? new THREE.DirectionalLight('#ffb98a', 2.8) : new THREE.DirectionalLight(night ? '#8fa2d8' : '#fff1d6', night ? 0.25 : 2.6);
sun.position.set(SX * 0.2 - 900, 1300, SZ * 0.9 + 600);
sun.target.position.set(SX / 2, 0, SZ / 2);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
const sc = sun.shadow.camera;
if (VIEW === 'overview') { sc.left = -1700; sc.right = 1700; sc.top = 1700; sc.bottom = -1700; }
else { sc.left = -260; sc.right = 260; sc.top = 260; sc.bottom = -260; sun.target.position.set(data.fest.centre[0], 0, data.fest.centre[1]); sun.position.set(data.fest.centre[0] - 500, 900, data.fest.centre[1] + 300); }
if (GOLD) { const t = sun.target.position; sun.position.set(t.x - (VIEW === 'overview' ? 2000 : 700), VIEW === 'overview' ? 2000 : 650, t.z - (VIEW === 'overview' ? 600 : 250)); }
else if (DUSK) { const t = sun.target.position; sun.position.set(t.x - (VIEW === 'overview' ? 2600 : 900), VIEW === 'overview' ? 1300 : 420, t.z - (VIEW === 'overview' ? 300 : 120)); }
sc.near = 10; sc.far = 6000; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
scene.add(sun, sun.target);

// ground
const geo = new THREE.PlaneGeometry(SX, SZ, W - 1, H - 1);
geo.rotateX(-Math.PI / 2);
geo.translate(SX / 2, 0, SZ / 2);
const pos = geo.attributes.position;
for (let i = 0; i < pos.count; i++) pos.setY(i, heights[i] * EX);
geo.computeVertexNormals();
const gtex = await new THREE.TextureLoader().loadAsync('./public/ground.jpg');
gtex.colorSpace = THREE.SRGBColorSpace; gtex.anisotropy = 8;
const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: gtex, roughness: 0.95 }));
ground.receiveShadow = true;
scene.add(ground);
// diorama skirt so the board edge looks solid
{
  const skirtM = new THREE.MeshStandardMaterial({ color: '#5a4636', roughness: 1 });
  const base = -12 * EX;
  const sides = [[0, 0, SX, 0], [SX, 0, SX, SZ], [SX, SZ, 0, SZ], [0, SZ, 0, 0]];
  for (const [x0, z0, x1, z1] of sides) {
    const n = 200, v = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      const top = Math.max(hAt(Math.min(SX - 1, x), Math.min(SZ - 1, z)), -0.05) * EX;
      v.push(x, top, z, x, base, z);
      if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, skirtM); m.material.side = THREE.DoubleSide; scene.add(m);
  }
}
// water
const ripple = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const img = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const nx = Math.sin(x * 0.11 + Math.sin(y * 0.05) * 2) * 0.5 + Math.sin((x + y) * 0.07) * 0.3 + (Math.random() - 0.5) * 0.25;
    const ny = Math.cos(y * 0.09 + Math.sin(x * 0.04) * 2) * 0.5 + Math.cos((x - y) * 0.06) * 0.3 + (Math.random() - 0.5) * 0.25;
    const i = (y * 512 + x) * 4; img.data[i] = 128 + nx * 50; img.data[i + 1] = 128 + ny * 50; img.data[i + 2] = 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(SX / 140, SZ / 140); return t;
})();
const water = new THREE.Mesh(new THREE.PlaneGeometry(SX, SZ), new THREE.MeshPhysicalMaterial({
  color: FLOOD > 0 ? '#6b6448' : (GOLD ? '#2c7891' : SUNSET ? '#3b5d8c' : DUSK ? '#15506a' : night ? '#0d2533' : '#1d4258'), roughness: (DUSK || GOLD) ? 0.06 : 0.18, metalness: 0.05, normalMap: ripple,
  normalScale: new THREE.Vector2((DUSK || GOLD) ? 0.32 : 0.12, (DUSK || GOLD) ? 0.32 : 0.12), transparent: true, opacity: FLOOD > 0 ? 0.88 : 0.96, envMapIntensity: (DUSK || GOLD) ? 1.6 : 1,
  clearcoat: (DUSK || GOLD) ? 0.6 : 0, clearcoatRoughness: 0.1,
}));
water.rotation.x = -Math.PI / 2;
water.position.set(SX / 2, (FLOOD > 0 ? FLOOD : -0.05) * EX, SZ / 2);
water.receiveShadow = true;
scene.add(water);
// flood water from the reach model: deeper is darker, the edge is a pale silty line
let floodDepth = null;
if (FL) {
  floodDepth = new Float32Array(await (await fetch('./public/flood_' + FL + '.bin')).arrayBuffer());
  const st = 2, nx = Math.floor((W - 1) / st) + 1, nz = Math.floor((H - 1) / st) + 1;
  const pos = new Float32Array(nx * nz * 3), colr = new Float32Array(nx * nz * 3), wet = new Uint8Array(nx * nz), lev = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const g = (j * st) * W + i * st, k = j * nx + i; const d = floodDepth[g]; wet[k] = d > 0.03 ? 1 : 0; lev[k] = heights[g] + d; }
  // a dry vertex takes the level of its wet neighbours, so the surface meets the ground in a clean shoreline
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (wet[k]) continue; let s = 0, n = 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; const kk = jj * nx + ii; if (wet[kk]) { s += lev[kk]; n++; } }
    lev[k] = n ? s / n - 0.05 : -5; }
  const deep = SUNSET ? new THREE.Color('#2a6fa8') : new THREE.Color('#2b6274'), mid = SUNSET ? new THREE.Color('#4fa8d6') : new THREE.Color('#6f9c8f'), silt = SUNSET ? new THREE.Color('#bfe6f5') : new THREE.Color('#d2c79a'), cc = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, g = (j * st) * W + i * st, d = floodDepth[g];
    pos[k * 3] = i * st * PX; pos[k * 3 + 1] = lev[k] * EX + 0.12; pos[k * 3 + 2] = j * st * PZ;
    if (d < 0.25) cc.copy(silt).lerp(mid, d / 0.25); else cc.copy(mid).lerp(deep, Math.min(1, (d - 0.25) / 1.2));
    colr[k * 3] = cc.r; colr[k * 3 + 1] = cc.g; colr[k * 3 + 2] = cc.b; }
  const idx = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (wet[a] + wet[b] + wet[c] + wet[d] > 0) idx.push(a, c, b, b, c, d); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); fg.setAttribute('color', new THREE.BufferAttribute(colr, 3));
  const uvs = new Float32Array(nx * nz * 2); for (let k = 0; k < nx * nz; k++) { uvs[k * 2] = pos[k * 3] / 140; uvs[k * 2 + 1] = pos[k * 3 + 2] / 140; } fg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  fg.setIndex(idx); fg.computeVertexNormals();
  const rp = ripple.clone(); rp.repeat.set(1, 1);
  const fm = new THREE.Mesh(fg, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.2, metalness: 0, normalMap: rp, normalScale: new THREE.Vector2(0.25, 0.25), transparent: true, opacity: 0.86, envMapIntensity: 1.8, clearcoat: 0.8, clearcoatRoughness: 0.05, emissive: SUNSET ? '#1d5f8a' : '#0d2a30', emissiveIntensity: SUNSET ? 0.45 : 0.25 }));
  fm.receiveShadow = true; scene.add(fm);
}
const wetAt = (x, z) => { if (!floodDepth) return 0; const gx = Math.min(W - 1, Math.max(0, Math.round(x / PX))), gz = Math.min(H - 1, Math.max(0, Math.round(z / PZ))); return floodDepth[gz * W + gx]; };

// ---------- instanced helpers
const dummy = new THREE.Object3D();
const col = new THREE.Color();
function inst(geometry, material, items, fn) {
  const m = new THREE.InstancedMesh(geometry, material, items.length);
  items.forEach((it, i) => { const c = fn(it, dummy); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (c) m.setColorAt(i, col.set(c)); });
  m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
}

// buildings: walls + roofs
const flat = data.buildings.filter(b => b[6] === 'flat');
const hip = data.buildings.filter(b => b[6] === 'hip');
// variety: a stable random number per building, so every render places the same mix
const HS = (b, k) => { const v = Math.sin(b[0] * 12.9898 + b[1] * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
const pick = (arr, r) => arr[Math.floor(r * arr.length) % arr.length];
const HOUSE_WALLS = ['#e9c46a', '#d9a441', '#6fa3c7', '#f2efe6', '#e07a5f', '#9cc5a1', '#c9b7e0', '#f4e3b2', '#5b8fc9', '#e8b4a0', '#b7d36b', '#f6f1e3', '#d98f6f', '#8fc1b5'];
const HOUSE_ROOFS = ['#9c4a32', '#b0582f', '#8e4029', '#c0673d', '#7d3a26', '#a85a3c', '#6f6a66', '#8a8178', '#b8734f'];
for (const b of hip) {
  const r = HS(b, 1), st = r < 0.2 ? 1 : r < 0.85 ? 2 : 3;               // storeys: mostly two, some one, a few three
  b[4] = st * 3.3 + 0.6 + HS(b, 2) * 0.8;
  b[2] *= 0.75 + HS(b, 3) * 0.6; b[3] *= 0.75 + HS(b, 4) * 0.6;
  b[7] = pick(HOUSE_WALLS, HS(b, 5)); b[8] = pick(HOUSE_ROOFS, HS(b, 6));
  const rr = HS(b, 7); b.roof = rr < 0.5 ? 'hip' : rr < 0.82 ? 'gable' : 'flat';
  b.annex = HS(b, 8) < 0.3;
}
const OFFICE_WALLS = ['#f2c38f', '#9fc6dd', '#a9d3b0', '#e9a99b', '#f3dd8a', '#f1e4c8', '#c7b8e0', '#e6e3dc', '#8fb9c9', '#f0b6a2', '#d9e3a0', '#f6f1e7'];
for (const b of flat) {
  const r = HS(b, 11);
  b[4] = r < 0.3 ? 7 + HS(b, 12) * 4 : r < 0.85 ? 12 + HS(b, 12) * 9 : 23 + HS(b, 12) * 10;   // low, mid and a few tall blocks
  if (b[10] !== 'glass') b[7] = pick(OFFICE_WALLS, HS(b, 13));
  if (b[10] === 'office') b[10] = pick(['office', 'strip', 'balc', 'band'], HS(b, 14));
  b.setback = b[10] !== 'glass' && b[10] !== 'podium' && b[4] > 11 && HS(b, 15) < 0.35;
}
const tex = (draw, rx = 2, ry = 2) => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const LIT = 0.5;
// office windows: a grid; ribbon windows; a glass grid
const winGrid = lit => tex(g => { g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64); for (let y = 4; y < 64; y += 16) for (let x = 4; x < 64; x += 12) { g.fillStyle = lit ? (Math.random() < LIT ? '#ffcf7a' : '#000') : '#4f5b66'; g.fillRect(x, y, 6, 8); } });
const winBand = lit => tex(g => { g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64); for (let y = 6; y < 64; y += 16) { g.fillStyle = lit ? (Math.random() < LIT ? '#ffd58a' : '#120d05') : '#3d5866'; g.fillRect(0, y, 64, 7); } }, 1, 2);
const winGlass = lit => tex(g => { g.fillStyle = lit ? '#1a1206' : '#2f6670'; g.fillRect(0, 0, 64, 64); g.fillStyle = lit ? '#000' : '#d8e4e6'; for (let x = 0; x < 64; x += 16) g.fillRect(x, 0, 2, 64); for (let y = 0; y < 64; y += 16) g.fillRect(0, y, 64, 2); if (lit) for (let y = 2; y < 64; y += 16) for (let x = 2; x < 64; x += 16) if (Math.random() < LIT) { g.fillStyle = '#ffcf80'; g.fillRect(x, y, 14, 14); } }, 2, 2);
const winStrip = lit => tex(g => { g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64); for (let x = 5; x < 64; x += 16) { g.fillStyle = lit ? (Math.random() < LIT ? '#ffd58a' : '#120d05') : '#46606c'; g.fillRect(x, 2, 7, 60); } }, 2, 1);
const winBalc = lit => tex(g => { g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64); for (let y = 4; y < 64; y += 16) { for (let x = 4; x < 64; x += 20) { g.fillStyle = lit ? (Math.random() < LIT ? '#ffcf7a' : '#000') : '#3f5560'; g.fillRect(x, y, 12, 9); } if (!lit) { g.fillStyle = '#c9c2b6'; g.fillRect(0, y + 10, 64, 3); } } });
// Fontainhas houses: tall windows in white frames with coloured shutters, a door
const winHouse = lit => tex(g => { g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64); for (const y of [8, 38]) for (const x of [8, 28, 48]) { if (lit) { g.fillStyle = Math.random() < 0.6 ? '#ffc36e' : '#000'; g.fillRect(x, y, 9, 16); continue; } g.fillStyle = '#ffffff'; g.fillRect(x - 2, y - 2, 13, 20); g.fillStyle = '#2b3a44'; g.fillRect(x, y, 9, 16); g.fillStyle = ['#2f7d6b', '#3c6ea0', '#8a3b2c'][(x + y) % 3]; g.fillRect(x - 4, y, 3, 16); g.fillRect(x + 10, y, 3, 16); } }, 1, 1);
const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
const wallMat = (t) => new THREE.MeshStandardMaterial({ roughness: 0.85, map: t(false), emissive: night ? '#ffffff' : '#000000', emissiveMap: night ? t(true) : null, emissiveIntensity: night ? (SUNSET ? 0.45 : DUSK ? 0.75 : 0.9) : 0 });
const S = k => flat.filter(b => b[10] === k);
const placeBox = (sxF, szF, hF, y0F = 0) => (b, d) => { d.position.set(b[0], b[9] * EX + y0F(b), b[1]); d.rotation.set(0, b[5], 0); d.scale.set(b[2] * sxF, hF(b), b[3] * szF); return b[7]; };
inst(box, wallMat(winHouse), hip, placeBox(1, 1, b => b[4], () => 0));
inst(box, wallMat(winGrid), S('office'), placeBox(1, 1, b => b[4], () => 0));
inst(box, wallMat(winBand), S('band'), placeBox(1, 1, b => b[4], () => 0));
inst(box, wallMat(winStrip), S('strip'), placeBox(1, 1, b => b[4], () => 0));
inst(box, wallMat(winBalc), S('balc'), placeBox(1, 1, b => b[4], () => 0));
// set back upper floors on some blocks
const setb = flat.filter(b => b.setback);
inst(box, wallMat(winGrid), setb, (b, d) => { d.position.set(b[0], b[9] * EX + b[4], b[1]); d.rotation.set(0, b[5], 0); d.scale.set(b[2] * 0.66, 6.6, b[3] * 0.66); return b[7]; });
const glassMat = new THREE.MeshPhysicalMaterial({ roughness: 0.15, metalness: 0.35, map: winGlass(false), emissive: night ? '#ffffff' : '#000', emissiveMap: night ? winGlass(true) : null, emissiveIntensity: night ? 0.7 : 0, envMapIntensity: 1.4 });
inst(box, glassMat, S('glass'), (b, d) => { d.position.set(b[0], b[9] * EX, b[1]); d.rotation.set(0, b[5], 0); d.scale.set(b[2], b[4], b[3]); });
// podium and tower
inst(box, wallMat(winBand), S('podium'), placeBox(1.12, 1.12, () => 7.5, () => 0));
inst(box, wallMat(winGrid), S('podium'), placeBox(0.72, 0.72, b => b[4] + 4, () => 7.5));
const roofGeo = new THREE.ConeGeometry(0.75, 1, 4, 1); roofGeo.rotateY(Math.PI / 4); roofGeo.translate(0, 0.5, 0);
const white = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.7 });
const local = (b, d, lx, ly, lz, sx, sy, sz, ry = 0) => { const c = Math.cos(b[5]), s_ = Math.sin(b[5]); d.position.set(b[0] + lx * c + lz * s_, b[9] * EX + ly, b[1] - lx * s_ + lz * c); d.rotation.set(0, b[5] + ry, 0); d.scale.set(sx, sy, sz); };
const roofMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
// hip roofs
inst(roofGeo, roofMat, hip.filter(b => b.roof === 'hip'), (b, d) => { local(b, d, 0, b[4], 0, b[2] * 1.02, Math.min(b[2], b[3]) * 0.36, b[3] * 1.02); return b[8]; });
// gable roofs: a prism with its ridge along the longer side
const gable = new THREE.BufferGeometry(); gable.setAttribute('position', new THREE.Float32BufferAttribute([-0.5,0,-0.5, 0.5,0,-0.5, 0,1,-0.5,  -0.5,0,0.5, 0,1,0.5, 0.5,0,0.5,  -0.5,0,-0.5, 0,1,-0.5, 0,1,0.5, -0.5,0,-0.5, 0,1,0.5, -0.5,0,0.5,  0.5,0,-0.5, 0.5,0,0.5, 0,1,0.5, 0.5,0,-0.5, 0,1,0.5, 0,1,-0.5], 3)); gable.computeVertexNormals();
inst(gable, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), hip.filter(b => b.roof === 'gable'), (b, d) => { const along = b[3] > b[2]; local(b, d, 0, b[4], 0, (along ? b[2] : b[3]) * 1.08, Math.min(b[2], b[3]) * 0.42, (along ? b[3] : b[2]) * 1.06, along ? 0 : Math.PI / 2); return b[8]; });
// flat terraces with a low parapet
const flatH = hip.filter(b => b.roof === 'flat');
inst(box, new THREE.MeshStandardMaterial({ color: '#d9cfbe', roughness: 0.9 }), flatH, (b, d) => local(b, d, 0, b[4], 0, b[2] * 1.03, 0.9, b[3] * 1.03));
// a lower annex on some houses, with its own roof
const ann = hip.filter(b => b.annex);
inst(box, wallMat(winHouse), ann, (b, d) => { local(b, d, b[2] * 0.62, 0, b[3] * 0.1, b[2] * 0.55, b[4] * 0.62, b[3] * 0.7); return pick(HOUSE_WALLS, HS(b, 9)); });
inst(roofGeo, roofMat, ann, (b, d) => { local(b, d, b[2] * 0.62, b[4] * 0.62, b[3] * 0.1, b[2] * 0.58, b[2] * 0.2, b[3] * 0.74); return b[8]; });
// white cornice under the roof, and the balcão: a balcony slab with a railing on the street face
inst(box, white, hip, (b, d) => local(b, d, 0, b[4] - 0.35, 0, b[2] * 1.05, 0.35, b[3] * 1.05));
const balc = hip.filter(b => b[4] > 6 && HS(b, 10) < 0.6);
inst(box, white, balc, (b, d) => local(b, d, 0, b[4] * 0.52, b[3] / 2 + 0.55, b[2] * 0.6, 0.22, 1.1));
inst(box, new THREE.MeshStandardMaterial({ color: '#2a2d30', roughness: 0.5, metalness: 0.4 }), balc, (b, d) => local(b, d, 0, b[4] * 0.52 + 0.22, b[3] / 2 + 1.08, b[2] * 0.6, 0.85, 0.06));
const roofCap = new THREE.BoxGeometry(1, 1, 1); roofCap.translate(0, 0.5, 0);
const tops = flat.map(b => b[10] === 'podium' ? [b[0], b[1], b[2] * 0.72, b[3] * 0.72, b[4] + 11.5, b[5], b[6], b[7], b[8], b[9], b[10]] : b.setback ? [b[0], b[1], b[2] * 0.66, b[3] * 0.66, b[4] + 6.6, b[5], b[6], b[7], b[8], b[9], b[10]] : b);
inst(roofCap, new THREE.MeshStandardMaterial({ roughness: 0.9 }), tops, (b, d) => { d.position.set(b[0], b[9] * EX + b[4], b[1]); d.rotation.set(0, b[5], 0); d.scale.set(b[2] * 0.94, 0.6, b[3] * 0.94); return b[8]; });
inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#cfd2d4', roughness: 0.7 }), tops, (b, d) => { d.position.set(b[0] + b[2] * 0.2, b[9] * EX + b[4] + 1.6, b[1] - b[3] * 0.15); d.rotation.set(0, b[5], 0); d.scale.set(4, 2.6, 4); });
// Patto landmarks: the State Central Library (glass behind white fins) and the State Museum, the former EDC complex
for (const L of data.landmarks || []) {
  const [x, z, w, dd, ht, rot, name, gh] = L; const grp = new THREE.Group(); grp.position.set(x, gh * EX, z); grp.rotation.y = rot;
  if (name === 'library') {
    const body = new THREE.Mesh(box, glassMat); body.scale.set(w, ht, dd); grp.add(body);
    const fin = new THREE.BoxGeometry(0.7, ht + 1.5, 1.2); fin.translate(0, (ht + 1.5) / 2, 0);
    const fins = new THREE.InstancedMesh(fin, white, Math.floor(w / 6) * 2); let k = 0; const dm = new THREE.Object3D();
    for (let i = 0; i < Math.floor(w / 6); i++) for (const sgn of [-1, 1]) { dm.position.set(-w / 2 + 3 + i * 6, 0, sgn * (dd / 2 + 0.6)); dm.updateMatrix(); fins.setMatrixAt(k++, dm.matrix); }
    fins.castShadow = true; grp.add(fins);
    const cap = new THREE.Mesh(box, white); cap.scale.set(w + 6, 1.4, dd + 6); cap.position.y = ht; grp.add(cap);
    const base = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: '#d9d2c3' })); base.scale.set(w + 10, 1.2, dd + 10); grp.add(base);
  } else {
    const m = wallMat(winBand); const a = new THREE.Mesh(box, m); a.scale.set(w, ht, dd * 0.42); a.position.z = -dd * 0.29; grp.add(a);
    const b = new THREE.Mesh(box, m); b.scale.set(w, ht, dd * 0.42); b.position.z = dd * 0.29; grp.add(b);
    const c = new THREE.Mesh(box, white); c.scale.set(w * 0.3, ht + 3, dd); grp.add(c);
    [a, b, c].forEach(o => { o.material = o.material.clone(); });
    a.material.color.set('#e6d8bf'); b.material.color.set('#e6d8bf');
  }
  grp.traverse(o => { o.castShadow = true; o.receiveShadow = true; }); scene.add(grp);
}

// mangroves: clumps of 3 blobs
const blob = new THREE.IcosahedronGeometry(1, 1);
const mangMat = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });
const MG = ['#23401f', '#2c4f26', '#1d3a1c', '#355a2b', '#2a4a22'];
inst(blob, mangMat, data.mangroves, (m, d) => { d.position.set(m[0], (hAt(m[0], m[1]) + m[2] * 0.7) * EX, m[1]); d.rotation.set(0, m[0], 0); d.scale.set(m[2] * 1.5, m[2] * 0.9, m[2] * 1.4); return MG[Math.floor(m[0] * 7 + m[1]) % MG.length]; });
inst(blob, mangMat, data.scrub, (m, d) => { d.position.set(m[0], (hAt(m[0], m[1]) + m[2] * 0.4) * EX, m[1]); d.scale.set(m[2], m[2] * 0.6, m[2]); return '#566b3a'; });
// trees: canopy trees and coconut palms
const canopy = data.trees.filter(t => t[3] === 0), palms = data.trees.filter(t => t[3] === 1);
const trunk = new THREE.CylinderGeometry(0.18, 0.28, 1, 5); trunk.translate(0, 0.5, 0);
inst(blob, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), canopy, (t, d) => { d.position.set(t[0], t[4] * EX + t[2] * 1.3, t[1]); d.scale.set(t[2], t[2] * 0.8, t[2]); return ['#3f6b2e', '#4d7a35', '#36602a', '#56823c'][Math.floor(t[0]) % 4]; });
inst(trunk, new THREE.MeshStandardMaterial({ color: '#7b6a55' }), palms, (t, d) => { d.position.set(t[0], t[4] * EX, t[1]); d.rotation.set(0.12 * Math.sin(t[0]), 0, 0.12 * Math.cos(t[1])); d.scale.set(1, t[2] * 3.2, 1); });
const frond = new THREE.ConeGeometry(1, 0.6, 7, 1, true); frond.rotateX(Math.PI); frond.translate(0, 0.2, 0);
inst(frond, new THREE.MeshStandardMaterial({ color: '#4f7d2f', side: THREE.DoubleSide, flatShading: true }), palms, (t, d) => { d.position.set(t[0], t[4] * EX + t[2] * 3.2, t[1]); d.scale.set(t[2] * 1.1, t[2] * 0.9, t[2] * 1.1); });

// cars (bus every so often)
const carGeo = mergeGeometries([new THREE.BoxGeometry(4.3, 1.0, 1.8).translate(0, 0.75, 0), new THREE.BoxGeometry(2.4, 0.7, 1.6).translate(-0.2, 1.55, 0)]);
const cars = data.cars.filter(c => !c[5]), buses = data.cars.filter(c => c[5]);
inst(carGeo, new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4 }), cars, (c, d) => { d.position.set(c[0], c[4] * EX, c[1]); d.rotation.set(0, -c[2], 0); d.scale.set(1, 1, 1); return c[3]; });
inst(new THREE.BoxGeometry(9, 3, 2.5).translate(0, 1.7, 0), new THREE.MeshStandardMaterial({ roughness: 0.5 }), buses, (c, d) => { d.position.set(c[0], c[4] * EX, c[1]); d.rotation.set(0, -c[2], 0); return ['#2f6fb5', '#e8e2d0', '#c8312a'][Math.floor(c[0]) % 3]; });
if (night) {
  inst(new THREE.SphereGeometry(0.35, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff3c4' }), cars, (c, d) => { d.position.set(c[0] + Math.cos(-c[2]) * 2.3, c[4] * EX + 0.8, c[1] + Math.sin(-c[2]) * 2.3); });
}

// ---------- the Festa
const F = data.fest, fy = F.h * EX;
const T0 = (() => { const c = F.centre; return F.tri.map(p => [c[0] + (p[0] - c[0]) * 1.25, c[1] + (p[1] - c[1]) * 1.25]); })();
const festWet = FL && wetAt(data.fest.centre[0], data.fest.centre[1]) > 0.05;
const people = festWet ? data.people.filter(p => wetAt(p[0], p[1]) < 0.05) : data.people; // a flooded Festa has no crowd
const SKIN = ['#5a3a28', '#3b2619', '#7a5236', '#8a6142', '#4a2f20'];
const PANTS = ['#1f2a44', '#2b2b2b', '#4a4a52', '#30405e', '#5b4a3a', '#ececec'];
const yOf = p => hAt(p[0], p[1]) * EX;
function partMatrix(p, dx, dy, dz, rx, rz, sx, sy, sz, d) {
  // place a body part relative to the person, with an optional dance sway
  const sway = p[4] ? 0.22 * Math.sin(p[2] * 7) : 0;
  d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); d.updateMatrix();
  const base = new THREE.Matrix4().compose(new THREE.Vector3(p[0], yOf(p), p[1]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p[2], sway)), new THREE.Vector3(p[5] / 1.75, p[5] / 1.75, p[5] / 1.75));
  const local = new THREE.Matrix4().compose(new THREE.Vector3(dx, dy, dz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(sx, sy, sz));
  d.matrix.multiplyMatrices(base, local);
}
function instParts(geometry, material, list, fn) {
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  list.forEach((it, i) => { const c = fn(it, dummy); mesh.setMatrixAt(i, dummy.matrix); if (c) mesh.setColorAt(i, col.set(c)); });
  mesh.castShadow = true; scene.add(mesh); return mesh;
}
const unitBox = new THREE.BoxGeometry(1, 1, 1); unitBox.translate(0, 0.5, 0);
const legGeo = new THREE.CylinderGeometry(0.07, 0.06, 1, 5); legGeo.translate(0, -0.5, 0);
const armGeo = new THREE.CylinderGeometry(0.05, 0.045, 1, 5); armGeo.translate(0, -0.5, 0);
const pmat = () => new THREE.MeshStandardMaterial({ roughness: 0.8 });
const L2 = people.flatMap(p => [[p, -1], [p, 1]]);
instParts(legGeo, pmat(), L2, ([p, s], d) => { const step = p[4] ? 0.35 * Math.sin(p[2] * 5 + s) : 0.08 * s; partMatrix(p, 0.1 * s, 0.86, 0, step, 0, 1, 0.86, 1, d); return PANTS[Math.floor(p[0] * 7) % PANTS.length]; });
instParts(unitBox, pmat(), people, (p, d) => { partMatrix(p, 0, 0.84, 0, 0, 0, 0.36, 0.56, 0.22, d); return p[3]; });
instParts(armGeo, pmat(), L2, ([p, s], d) => { const up = p[4] ? (2.6 + 0.3 * Math.sin(p[2] * 3)) : 0.12; partMatrix(p, 0.22 * s, 1.36, 0, 0, up * s, 1, 0.62, 1, d); return SKIN[Math.floor(p[0] * 13) % SKIN.length]; });
instParts(new THREE.SphereGeometry(0.12, 10, 8), pmat(), people, (p, d) => { partMatrix(p, 0, 1.56, 0, 0, 0, 1, 1.1, 1, d); return SKIN[Math.floor(p[0] * 13) % SKIN.length]; });
// stalls with striped awnings
const stallBody = new THREE.BoxGeometry(3.2, 2.2, 2.4); stallBody.translate(0, 1.1, 0);
inst(stallBody, new THREE.MeshStandardMaterial({ color: '#f4efe4', roughness: 0.9 }), data.stalls, (s, d) => { d.position.set(s[0], fy, s[1]); d.rotation.set(0, -s[2], 0); });
const stripe = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#bbbbbb'; g.fillRect(i * 8, 0, 8, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const awn = new THREE.BoxGeometry(3.8, 0.15, 3.0); awn.translate(0, 2.55, 0.2);
inst(awn, new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.6, emissive: night ? '#331a00' : '#000', emissiveIntensity: 0.5 }), data.stalls, (s, d) => { d.position.set(s[0], fy, s[1]); d.rotation.set(-0.12, -s[2], 0); return s[3]; });
// wavy stone paving of Patto Plaza under the Festa
{
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#9d9a94'; g.fillRect(0, 0, 1024, 1024);
  for (let y = -40; y < 1100; y += 26) { g.beginPath(); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, y + Math.sin(x * 0.02 + y * 0.05) * 14); g.lineWidth = 9; g.strokeStyle = y % 52 ? '#7d7a75' : '#b9b6af'; g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
  const shape = new THREE.Shape(T0.map(p => new THREE.Vector2(p[0] - F.centre[0], -(p[1] - F.centre[1]))));
  const pg = new THREE.ShapeGeometry(shape); pg.rotateX(-Math.PI / 2);
  const uv = pg.attributes.uv, pp = pg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 25, pp.getZ(i) / 25);
  const pm = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); pm.position.set(F.centre[0], fy + 0.08, F.centre[1]); pm.receiveShadow = true; scene.add(pm);
}
// stage
const st = F.stage;
const stage = new THREE.Group();
stage.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(12, 1.2, 7), new THREE.MeshStandardMaterial({ color: '#2a2433' })), { castShadow: true }));
stage.children[0].position.y = 0.6;
const truss = new THREE.MeshStandardMaterial({ color: '#9aa0a6', metalness: 0.6, roughness: 0.4 });
[[-5.8, -3.3], [5.8, -3.3], [-5.8, 3.3], [5.8, 3.3]].forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7, 0.35), truss); m.position.set(x, 3.5, z); stage.add(m); });
const roof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.4, 7.4), truss); roof.position.y = 7; stage.add(roof);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.2), new THREE.MeshBasicMaterial({ color: night ? '#ff4fa3' : '#334' })); screen.position.set(0, 4.6, -3.2); stage.add(screen);
stage.position.set(st[0], fy, st[1]);
stage.lookAt(F.centre[0], fy, F.centre[1]);
scene.add(stage);
// the red sculpture of Patto Plaza
const arc = new THREE.Mesh(new THREE.TorusGeometry(5, 0.35, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: '#c62a22', roughness: 0.4, metalness: 0.3 }));
arc.position.set(F.tri[0][0] - 8, fy, F.tri[0][1] + 6); arc.rotation.y = 0.6; arc.castShadow = true; scene.add(arc);
const arc2 = arc.clone(); arc2.scale.setScalar(0.7); arc2.rotation.y = 1.4; scene.add(arc2);
// skate bowl
const bowl = new THREE.Mesh(new THREE.CylinderGeometry(7, 5, 1.5, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#b8b5ad', side: THREE.DoubleSide, roughness: 0.6 }));
bowl.position.set(F.tri[2][0] + 10, fy - 0.6, F.tri[2][1] - 14); scene.add(bowl);
// bunting + string lights criss-crossing the triangle
const T = F.tri;
const strings = [];
for (let k = 0; k < 9; k++) {
  const a = T[k % 3], b = T[(k + 1) % 3], c = T[(k + 2) % 3];
  const t = (k + 1) / 10;
  strings.push([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [c[0] + (b[0] - c[0]) * (1 - t), c[1] + (b[1] - c[1]) * (1 - t)]]);
}
const flagGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.3, 0, 0, 0.3, 0, 0, 0, -0.55, 0], 3)); flagGeo.computeVertexNormals();
const flags = [], bulbs = [];
const FLAGC = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#3a86ff', '#ff70a6'];
strings.forEach(([a, b], si) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1);
  for (let i = 1; i < n; i++) {
    const t = i / n, sag = Math.sin(t * Math.PI) * 1.4;
    const p = [a[0] + (b[0] - a[0]) * t, fy + 7.5 - sag, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
    (si % 2 ? bulbs : flags).push(p);
    if (si % 2 === 0 && i % 2 === 0) bulbs.push([p[0], p[1] + 0.25, p[2], p[3]]);
  }
});
inst(flagGeo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), flags, (f, d) => { d.position.set(f[0], f[1], f[2]); d.rotation.set(0, -f[3], 0); return FLAGC[Math.floor(f[0] * 3) % 6]; });
const bulbMesh = inst(new THREE.SphereGeometry(0.16, 6, 4), new THREE.MeshBasicMaterial({ color: night ? '#ffd27a' : '#e8dcc0' }), bulbs, (b, d) => { d.position.set(b[0], b[1], b[2]); });
bulbMesh.castShadow = false;
// poles at the corners
inst(new THREE.CylinderGeometry(0.12, 0.12, 8, 5).translate(0, 4, 0), truss, T, (p, d) => { d.position.set(p[0], fy, p[1]); });
if (night) {
  const warm = [[F.centre[0], F.centre[1], 3.2, 60], [st[0], st[1], 5, 45], [T[0][0], T[0][1], 1.6, 35], [T[1][0], T[1][1], 1.6, 35], [T[2][0], T[2][1], 1.6, 35]];
  warm.forEach(([x, z, i, d], k) => { const l = new THREE.PointLight(k === 1 ? '#ff6fb5' : '#ffc46b', i * 120, d * 2, 1.6); l.position.set(x, fy + 6, z); scene.add(l); });
  // stage spots
  ['#4fc3ff', '#ff4fa3', '#ffe14f'].forEach((c, k) => { const s = new THREE.SpotLight(c, 1500, 70, 0.35, 0.6, 1.4); s.position.set(st[0] + (k - 1) * 4, fy + 9, st[1]); s.target.position.set(F.centre[0] + (k - 1) * 6, fy, F.centre[1]); scene.add(s, s.target); });
  // street lamps glow along the promenade
  data.tiles.filter(t => t[2] === 'plaza').forEach((t, k) => { if (k % 3) return; const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffe0a0' })); m.position.set(t[0], hAt(t[0], t[1]) * EX + 5, t[1]); scene.add(m); });
}
// poder on his cycle: wheels, frame, rider, bread basket
const poder = new THREE.Group();
const wheelM = new THREE.MeshStandardMaterial({ color: '#111' });
[-0.55, 0.55].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 16), wheelM); w.position.set(x, 0.36, 0); poder.add(w); });
const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: '#1b3d8f' })); frame.position.y = 0.62; poder.add(frame);
const rider = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.85, 6), new THREE.MeshStandardMaterial({ color: '#f2f2f2' })); rider.position.set(-0.1, 1.2, 0); poder.add(rider);
const rh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: '#4a3020' })); rh.position.set(-0.08, 1.75, 0); poder.add(rh);
const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.32, 10), new THREE.MeshStandardMaterial({ color: '#a8743e' })); basket.position.set(-0.85, 0.85, 0); poder.add(basket);
const bread = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d9a35a' })); bread.position.set(-0.85, 1.0, 0); poder.add(bread);
poder.traverse(o => { o.castShadow = true; });
const C0x = F.centre[0], C0z = F.centre[1];
// put the poder on the promenade edge facing the Festa so he is in the close-up
const px_ = C0x - 38, pz_ = C0z + 30; poder.position.set(px_, hAt(px_, pz_) * EX, pz_);
poder.rotation.y = 0.9; poder.scale.setScalar(1.5);
scene.add(poder);
data.poder.slice(1).forEach(q => { const c = poder.clone(); c.position.set(q[0], q[3] * EX, q[1]); c.rotation.y = -q[1]; scene.add(c); });

// ---------- Atal Setu (cable-stayed, two decks) and the Patto bridge over the creek
const deckM = new THREE.MeshStandardMaterial({ color: '#c9c6bf', roughness: 0.6 });
const land = [1350, 430], far = [1294, 0]; // ends at the board's north edge
for (const off of [-11, 11]) {
  const len = Math.hypot(far[0] - land[0], far[1] - land[1]);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 1.6, len), deckM);
  deck.position.set((land[0] + far[0]) / 2 + off, 24, (land[1] + far[1]) / 2);
  deck.rotation.y = Math.atan2(far[0] - land[0], far[1] - land[1]);
  deck.castShadow = true; scene.add(deck);
  for (let t = 0.05; t < 1; t += 0.07) { const pier = new THREE.Mesh(new THREE.BoxGeometry(3, 24, 3), deckM); pier.position.set(land[0] + (far[0] - land[0]) * t + off, 12, land[1] + (far[1] - land[1]) * t); scene.add(pier); }
}
[0.45, 0.85].forEach(t => {
  const x = land[0] + (far[0] - land[0]) * t, z = land[1] + (far[1] - land[1]) * t;
  const pyl = new THREE.Mesh(new THREE.BoxGeometry(4, 95, 4), new THREE.MeshStandardMaterial({ color: '#e9e6df' })); pyl.position.set(x, 47, z); pyl.castShadow = true; scene.add(pyl);
  const cableM = new THREE.LineBasicMaterial({ color: '#f4f2ee' });
  const pts = [];
  for (let k = -6; k <= 6; k++) { if (!k) continue; pts.push(new THREE.Vector3(x, 90, z), new THREE.Vector3(x + (far[0] - land[0]) / 900 * k * 9, 25, z + (far[1] - land[1]) / 900 * k * 9 * 1.0)); }
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), cableM));
});

// ---------- hex grid over the play zone
if (GRID) {
  const v = [];
  data.grid.forEach(s => v.push(s[0], Math.max(s[4], FLOOD) * EX + 0.6, s[1], s[2], Math.max(s[5], FLOOD) * EX + 0.6, s[3]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: GOLD ? '#ffffff' : DUSK ? '#8fe6d2' : '#ffffff', transparent: true, opacity: GOLD ? 0.3 : DUSK ? 0.22 : 0.32 })));
}

// ---------- the three builds, and a highlighted tile
const FC = data.fest.centre;
const near = (type, filt = () => true) => data.tiles.filter(t => t[2] === type && filt(t)).map(t => [t, Math.hypot(t[0] - FC[0], t[1] - FC[1])]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
const bankT = near('bank', t => t[0] > FC[0] - 160).slice(0, 4);           // bank tiles beside the plaza
const khazT = near('khazan', t => t[0] > FC[0] + 150).slice(0, 1);         // the nearest khazan field east of Patto
const creekT = near('creek').slice(0, 3);                                  // creek tiles below the plaza
const BUILT = { mangrove: bankT, khazan: khazT, desilt: creekT };
const hexShape = (r) => { const sh = new THREE.Shape(); for (let i = 0; i <= 6; i++) { const a = Math.PI / 180 * (60 * i - 30); const x = r * Math.cos(a), y = r * Math.sin(a); i ? sh.lineTo(x, y) : sh.moveTo(x, y); } return sh; };
const HR = 28 / Math.sqrt(3);
const rnd = (() => { let a = 12345; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
if (BUILDS.includes('mangrove')) {
  // restored mangrove bank: young plants in rows on the mud, with bamboo stakes
  const pts = []; bankT.forEach(t => { for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * HR * 0.85; pts.push([t[0] + Math.cos(a) * r, t[1] + Math.sin(a) * r, 0.9 + rnd() * 0.9]); } });
  inst(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), pts, (p, d) => { d.position.set(p[0], (hAt(p[0], p[1]) + p[2] * 0.9) * EX, p[1]); d.scale.set(p[2] * 0.9, p[2] * 0.7, p[2] * 0.9); return ['#5fae5a', '#4f9d4e', '#73bf63'][Math.floor(p[0]) % 3]; });
  inst(new THREE.CylinderGeometry(0.04, 0.05, 1, 4).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#c9b27a' }), pts.filter((_, i) => i % 2 === 0), (p, d) => { d.position.set(p[0] + 0.5, hAt(p[0], p[1]) * EX, p[1]); d.scale.set(1, 2.4, 1); });
}
if (BUILDS.includes('khazan')) {
  // khazan: an earth bund round the field, water held inside, and a mano (sluice gate) facing the creek
  khazT.forEach(t => {
    const gh = hAt(t[0], t[1]) * EX; const grp = new THREE.Group(); grp.position.set(t[0], gh, t[1]);
    const ring = new THREE.Shape(); hexShape(HR * 1.0).getPoints().forEach((p, i) => i ? ring.lineTo(p.x, p.y) : ring.moveTo(p.x, p.y)); ring.holes.push(new THREE.Path(hexShape(HR * 0.82).getPoints().reverse()));
    const bund = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 2.2, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.6, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: '#7c6a48', roughness: 1 }));
    bund.rotation.x = -Math.PI / 2; grp.add(bund);
    const pond = new THREE.Mesh(new THREE.ShapeGeometry(hexShape(HR * 0.84)), new THREE.MeshPhysicalMaterial({ color: '#2f6a6a', roughness: 0.08, envMapIntensity: 1.5, clearcoat: 0.5 }));
    pond.rotation.x = -Math.PI / 2; pond.position.y = 1.2; grp.add(pond);
    const gate = new THREE.Group(); const conc = new THREE.MeshStandardMaterial({ color: '#c8c3b8', roughness: 0.8 });
    [-1.4, 1.4].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.6, 1.6), conc); p.position.set(x, 1.8, 0); gate.add(p); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 1.6), conc); beam.position.y = 3.7; gate.add(beam);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.25), new THREE.MeshStandardMaterial({ color: '#5a3d2a', roughness: 0.9 })); panel.position.y = 1.4; gate.add(panel);
    const ang = Math.atan2(FC[0] - t[0], FC[1] - t[1]); gate.position.set(Math.sin(ang) * HR * 0.92, 0, Math.cos(ang) * HR * 0.92); gate.rotation.y = ang; gate.scale.setScalar(1.6); grp.add(gate);
    grp.traverse(o => { o.castShadow = true; o.receiveShadow = true; }); scene.add(grp);
  });
}
if (BUILDS.includes('desilt')) {
  // desilting: a small dredger on the creek, its grab over the water, and the silt piled on the far bank to dry
  const t = creekT[1] || creekT[0]; const y0 = 0;
  const grp = new THREE.Group(); grp.position.set(t[0], y0, t[1]);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 12), new THREE.MeshStandardMaterial({ color: '#2f5d73', roughness: 0.6 })); hull.position.y = 0.4; grp.add(hull);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 3), new THREE.MeshStandardMaterial({ color: '#e8b13a', roughness: 0.5 })); cab.position.set(0, 2.2, 2.5); grp.add(cab);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 9), new THREE.MeshStandardMaterial({ color: '#e8b13a' })); arm.position.set(0, 4.2, -3.5); arm.rotation.x = -0.35; grp.add(arm);
  const grab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), new THREE.MeshStandardMaterial({ color: '#3a3a3a', metalness: 0.5 })); grab.position.set(0, 1.4, -8); grp.add(grab);
  const ct = creekT[0], ct2 = creekT[2] || creekT[0]; const dir = Math.atan2(ct2[0] - ct[0], ct2[1] - ct[1]); grp.rotation.y = dir;
  grp.traverse(o => { o.castShadow = true; }); scene.add(grp);
  // the cleared stretch: deeper, darker water along the three creek tiles
  creekT.forEach(c => { const m = new THREE.Mesh(new THREE.ShapeGeometry(hexShape(HR * 0.9)), new THREE.MeshBasicMaterial({ color: '#06202c', transparent: true, opacity: 0.35, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(c[0], -0.02 * EX + 0.05, c[1]); scene.add(m); });
  // silt heaps on the west bank
  const side = [Math.cos(dir), -Math.sin(dir)];
  const heaps = [0, 1, 2].map(i => [t[0] - side[0] * 22 + Math.sin(dir) * (i - 1) * 6, t[1] - side[1] * 22 + Math.cos(dir) * (i - 1) * 6, 2.2 + i * 0.4]);
  inst(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#5b4a35', roughness: 1 }), heaps, (h, d) => { d.position.set(h[0], hAt(h[0], h[1]) * EX, h[1]); d.scale.set(h[2] * 1.6, h[2] * 0.6, h[2] * 1.3); });
}
if (SEL) {
  // the tile the player is about to build on: a jade outline and a soft glow
  const t = (BUILT[SEL] || [])[0]; if (t) {
    const y = Math.max(hAt(t[0], t[1]), 0) * EX + 0.5;
    const ringS = hexShape(HR * 1.02); ringS.holes.push(new THREE.Path(hexShape(HR * 0.9).getPoints().reverse()));
    const ring = new THREE.Mesh(new THREE.ShapeGeometry(ringS), new THREE.MeshBasicMaterial({ color: '#7ff0c8' })); ring.rotation.x = -Math.PI / 2; ring.position.set(t[0], y, t[1]); scene.add(ring);
    const fill = new THREE.Mesh(new THREE.ShapeGeometry(hexShape(HR * 0.9)), new THREE.MeshBasicMaterial({ color: '#3fd6a8', transparent: true, opacity: 0.22, depthWrite: false })); fill.rotation.x = -Math.PI / 2; fill.position.set(t[0], y - 0.05, t[1]); scene.add(fill);
  }
}
window.__built = BUILT;

// ---------- camera
let camera;
const C = F.centre;
if (VIEW === 'overview') {
  camera = new THREE.PerspectiveCamera(32, WIDTH / HEIGHT, 5, 9000);
  camera.position.set(SX * 0.42, 2300, SZ + 1450);
  camera.lookAt(SX * 0.52, 0, SZ * 0.47);
} else if (VIEW === 'mid') {
  camera = new THREE.PerspectiveCamera(34, WIDTH / HEIGHT, 2, 6000);
  camera.position.set(C[0] - 260, 420, C[1] + 620);
  camera.lookAt(C[0] + 40, 0, C[1] - 40);
} else if (VIEW === 'creek') {
  camera = new THREE.PerspectiveCamera(34, WIDTH / HEIGHT, 1, 6000);
  camera.position.set(C[0] - 230, 250, C[1] + 360);
  camera.lookAt(C[0] + 30, 0, C[1] - 70);
} else if (VIEW === 'game') {
  camera = new THREE.PerspectiveCamera(34, WIDTH / HEIGHT, 2, 9000);
  camera.position.set(C[0] - 520, 640, C[1] + 760);
  camera.lookAt(C[0] + 160, 0, C[1] - 60);
} else if (VIEW === 'slice') {
  camera = new THREE.PerspectiveCamera(30, WIDTH / HEIGHT, 1, 4000);
  camera.position.set(C[0] - 210, 190, C[1] + 210);
  camera.lookAt(C[0] - 30, 0, C[1] - 30);
} else if (['mangrove', 'khazan', 'desilt'].includes(VIEW)) {
  const t = (BUILT[VIEW] || [])[VIEW === 'desilt' ? 1 : 0] || [C[0], C[1]];
  const dist = VIEW === 'khazan' ? 130 : 95;
  camera = new THREE.PerspectiveCamera(34, WIDTH / HEIGHT, 0.5, 4000);
  camera.position.set(t[0] - dist * 0.8, Math.max(hAt(t[0], t[1]), 0) * EX + dist * 0.62, t[1] + dist * 0.75);
  camera.lookAt(t[0], Math.max(hAt(t[0], t[1]), 0) * EX, t[1]);
} else {
  camera = new THREE.PerspectiveCamera(36, WIDTH / HEIGHT, 0.5, 3000);
  camera.position.set(C[0] - 135, fy + 48, C[1] + 58);
  camera.lookAt(C[0] + 8, fy + 2, C[1] - 4);
}
skyDome.position.copy(camera.position); scene.add(skyDome);
renderer.render(scene, camera);
window.__done = true;
