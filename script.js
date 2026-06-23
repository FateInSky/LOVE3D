const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 400;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const FOTO_URLS = [
  "https://i.ibb.co.com/jPg8VLyZ/IMG-20260619-WA0175.jpg",
  "https://i.ibb.co.com/8LtmGBD5/IMG-20260619-WA0174.jpg",
  "https://i.ibb.co.com/yc3VfVhH/IMG-20260619-WA0179.jpg",
  "https://i.ibb.co.com/WW55KcBm/IMG-20260621-WA0000.jpg",
  "https://i.ibb.co.com/r2kpFjWW/IMG-20260619-WA0164.jpg",
  "https://i.ibb.co.com/zVCKPS5P/IMG-20260619-WA0167.jpg",
  "https://i.ibb.co.com/Gy6sGq3/IMG-20260619-WA0169.jpg",
  "https://i.ibb.co.com/1Ytnw7Hv/IMG-20260619-WA0177.jpg",
  "https://i.ibb.co.com/Q79N6tjL/IMG-20260621-WA0036.jpg",
  "https://i.ibb.co.com/1fgX4B79/IMG-20260619-WA0170.jpg"
];
const NAMA = "Bunga Nur Charlisa";
const KATA_ASLI = [
  "Sayang", "Cantik", "My Lovely", "The Star", "Pretty",
  "Sun", "Moon", "Angel", "Galaxy", "World"
];

const FONT5X7 = {
  'i': [[0,1],[0,2],[0,3],[1,2],[2,2],[3,2],[4,1],[4,2],[4,3]],
  ' ': [],
  'l': [[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[4,2],[4,3],[4,4],[4,5],[4,6]],
  'o': [[0,1],[0,2],[0,3],[0,4],[0,5],[1,0],[2,0],[3,0],[4,1],[4,2],[4,3],[4,4],[4,5],[3,6],[2,6],[1,6]],
  'v': [[0,0],[0,1],[0,2],[0,3],[1,4],[2,5],[2,6],[3,4],[4,0],[4,1],[4,2],[4,3]],
  'e': [[0,0],[1,0],[2,0],[3,0],[4,0],[0,1],[0,2],[0,3],[1,3],[2,3],[3,3],[0,4],[0,5],[0,6],[1,6],[2,6],[3,6],[4,6]],
  'u': [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[1,6],[2,6],[3,6],[4,0],[4,1],[4,2],[4,3],[4,4],[4,5]],
  '-': [[0,3],[1,3],[2,3],[3,3],[4,3]],
  'm': [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,1],[2,2],[3,1],[4,0],[4,1],[4,2],[4,3],[4,4],[4,5],[4,6]],
};

function stringKePoints(str) {
  const pts = [];
  const CW = 8, CH = 8; 
  str.split('').forEach((ch, ci) => {
    const pixels = FONT5X7[ch] || [];
    pixels.forEach(([row, col]) => {
      pts.push({ x: ci * CW + col, y: -row });
    });
  });
  return pts;
}

function posisiTulisan(jumlah) {
  const baris1 = stringKePoints('i love u');
  const baris2 = stringKePoints('ilmi');

  const maxX1 = Math.max(...baris1.map(p => p.x));
  const maxX2 = Math.max(...baris2.map(p => p.x));
  const offsetX2 = (maxX1 - maxX2) / 2;

  const allPts = [
    ...baris1.map(p => ({ x: p.x, y: p.y })),
    ...baris2.map(p => ({ x: p.x + offsetX2, y: p.y - 10 }))
  ];

  const xs = allPts.map(p => p.x), ys = allPts.map(p => p.y);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;

  const SCALE = 5;
  const hasil = [];
  for (let i = 0; i < jumlah; i++) {
    const p = allPts[i % allPts.length];
    hasil.push(new THREE.Vector3(
      (p.x - cx) * SCALE,
      (p.y - cy) * SCALE,
      (Math.random() - 0.5) * 10
    ));
  }
  return hasil;
}

const _testPts = posisiTulisan(999);
const baris1raw = stringKePoints('i love u');
const baris2raw = stringKePoints('ilmi');
const JUMLAH_TITIK = baris1raw.length + baris2raw.length;
const JUMLAH_KARTU = Math.max(JUMLAH_TITIK, 10); 

const KATA = Array.from({ length: JUMLAH_KARTU }, (_, i) => KATA_ASLI[i % KATA_ASLI.length]);

function buatTextureTeks(kata) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1a0030';
  ctx.beginPath(); ctx.roundRect(0, 0, 256, 256, 20); ctx.fill();
  ctx.strokeStyle = '#ff69b4'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(4, 4, 248, 248, 18); ctx.stroke();
  ctx.fillStyle = '#ff69b4';
  ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('\u2661', 128, 80);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(kata, 128, 155);
  ctx.fillStyle = '#ff69b4';
  ctx.font = '18px sans-serif';
  ctx.fillText(NAMA, 128, 210);
  return new THREE.CanvasTexture(c);
}

function buatTextureFoto(kata, fotoImg) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1a0030';
  ctx.beginPath(); ctx.roundRect(0, 0, 256, 256, 20); ctx.fill();
  ctx.strokeStyle = '#ff69b4'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(4, 4, 248, 248, 18); ctx.stroke();
  if (fotoImg) {
    ctx.save();
    ctx.beginPath(); ctx.arc(128, 100, 70, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(fotoImg, 58, 30, 140, 140);
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(kata, 128, 215);
  return new THREE.CanvasTexture(c);
}

function posisiBaris(jumlah) {
  const cols = 10, gap = 28, hasil = [];
  for (let i = 0; i < jumlah; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    hasil.push(new THREE.Vector3(
      (col - cols / 2 + 0.5) * gap,
      (-row + Math.floor(jumlah / cols) / 2) * gap,
      0
    ));
  }
  return hasil;
}

function posisiHati(jumlah) {
  const hasil = [];
  for (let i = 0; i < jumlah; i++) {
    const t = (i / jumlah) * Math.PI * 2, scale = 90;
    hasil.push(new THREE.Vector3(
      scale * 16 * Math.pow(Math.sin(t), 3) / 16,
      scale * (13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t)) / 16,
      (Math.random() - 0.5) * 20
    ));
  }
  return hasil;
}

const cards    = [];
const texTeks  = [];
const texFoto  = [];
const floatOff = [];
const group    = new THREE.Group();
scene.add(group);

let loadedImgs = [], loadedCount = 0;

FOTO_URLS.forEach((url, i) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  img.onload = img.onerror = function () {
    loadedImgs[i] = (img.complete && img.naturalWidth) ? img : null;
    if (++loadedCount === FOTO_URLS.length) buatSemuaKartu();
  };
});

function buatSemuaKartu() {
  for (let i = 0; i < JUMLAH_KARTU; i++) {
    const kata = KATA[i];
    const foto = loadedImgs[i % FOTO_URLS.length];
    texTeks.push(buatTextureTeks(kata));
    texFoto.push(buatTextureFoto(kata, foto));
    floatOff.push(Math.random() * Math.PI * 2);

    const geo = new THREE.PlaneGeometry(22, 22);
    const mat = new THREE.MeshBasicMaterial({
      map: texFoto[i], side: THREE.DoubleSide, transparent: true
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);
    cards.push(mesh);
  }
  setLayout('heart');
}

let currentMode = 'heart';

function scaleKartu(mode) {
  const s = (mode === 'tulisan') ? 0.35 : 1.0;
  cards.forEach(card => { card.userData.targetScale = s; });
}

function setLayout(mode) {
  currentMode = mode;
  let targetPos;
  if      (mode === 'heart')  targetPos = posisiHati(cards.length);
  else if (mode === 'baris')  targetPos = posisiBaris(cards.length);
  else                        targetPos = posisiTulisan(cards.length);

  scaleKartu(mode);

if (mode === 'tulisan') {
  group.rotation.x = 0;
  group.rotation.y = 0;
  velX = 0;
  velY = 0;
}
  
  cards.forEach((card, i) => {
    card.material.map = (mode === 'heart') ? texFoto[i] : texTeks[i];
    card.material.needsUpdate = true;
    card.userData.target = targetPos[i];
  });
}

let isDragging = false, prevX = 0, prevY = 0, velX = 0, velY = 0, lastPinchDist = 0;

renderer.domElement.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    lastPinchDist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    return;
  }
  isDragging = true;
  prevX = e.touches[0].clientX; prevY = e.touches[0].clientY;
  velX = velY = 0;
});

window.addEventListener('touchmove', e => {
  if (e.touches.length === 2) {
    const dist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    camera.position.z = Math.max(100, Math.min(800, camera.position.z + (lastPinchDist - dist) * 0.5));
    lastPinchDist = dist;
    return;
  }
  if (!isDragging) return;
  velX = (e.touches[0].clientX - prevX) * 0.008;
  velY = (e.touches[0].clientY - prevY) * 0.008;
  prevX = e.touches[0].clientX; prevY = e.touches[0].clientY;
});

window.addEventListener('touchend', () => { isDragging = false; });

function animate() {
  requestAnimationFrame(animate);
  const t = performance.now() * 0.001;

if (!isDragging) {
  velX *= 0.95; velY *= 0.95;
  if (currentMode !== 'tulisan') {
    group.rotation.y += 0.004;
  } else {
    group.rotation.x += (0 - group.rotation.x) * 0.05;
    group.rotation.y += (0 - group.rotation.y) * 0.05;
  }
}
group.rotation.y += velX;
group.rotation.x += velY;

  cards.forEach((card, i) => {
    if (card.userData.target) card.position.lerp(card.userData.target, 0.05);
    if (card.userData.targetScale !== undefined) {
      const ts = card.userData.targetScale;
      card.scale.x += (ts - card.scale.x) * 0.05;
      card.scale.y += (ts - card.scale.y) * 0.05;
    }
    if (currentMode === 'tulisan') {
      card.position.y += Math.sin(t * 0.6 + floatOff[i]) * 0.04;
    }
  });

  renderer.render(scene, camera);
}
animate();

const btnWrap = document.createElement('div');
Object.assign(btnWrap.style, {
  position: 'fixed', bottom: '24px', left: '50%',
  transform: 'translateX(-50%)', display: 'flex', gap: '10px', zIndex: '9999'
});
document.body.appendChild(btnWrap);

[
  { label: '\u2661 Heart',      mode: 'heart'   },
  { label: '\u229e Grid',       mode: 'baris'   },
  { label: '\u2736 i love you', mode: 'tulisan' },
].forEach(({ label, mode }) => {
  const btn = document.createElement('button');
  btn.textContent = label;
  Object.assign(btn.style, {
    background: 'rgba(255,105,180,0.15)', border: '1px solid rgba(255,105,180,0.5)',
    color: '#ff9ecc', fontFamily: 'sans-serif', fontSize: '13px',
    padding: '8px 16px', borderRadius: '20px', cursor: 'pointer',
    backdropFilter: 'blur(6px)', WebkitTapHighlightColor: 'transparent'
  });
  btn.addEventListener('pointerover', () => btn.style.background = 'rgba(255,105,180,0.35)');
  btn.addEventListener('pointerout',  () => btn.style.background = 'rgba(255,105,180,0.15)');
  btn.addEventListener('click', () => setLayout(mode));
  btnWrap.appendChild(btn);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});