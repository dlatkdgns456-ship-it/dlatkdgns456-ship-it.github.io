// LSH 3D 로고 (사용자 로고를 직접 3D로 만든 것)
// 마우스 방향을 따라 기울고, 스크롤하면 한 바퀴 돌아감. 휴대폰은 천천히 흔들리고 손가락으로 돌릴 수 있음
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.querySelector('[data-logo3d]');
const section = document.getElementById('logo3d');
const coarse = matchMedia('(pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (coarse) { const h = document.querySelector('[data-logo-hint]'); h.dataset.i18n = 'logo.hint.touch'; h.textContent = '손가락으로 돌리거나 스크롤해 보세요'; window.__i18nRefresh && window.__i18nRefresh(); }

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

// 조명: 흰 키 라이트 + 뒤쪽 파란 빛
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 5, 6); scene.add(key);
const blues = [[-6.4, -2.6, -1.2], [5.8, 2.6, -1.2], [-1.5, -3.2, -1.0], [6.2, -2.8, -1.0], [-0.5, 3.0, -1.2]].map(([x, y, z]) => {
  const l = new THREE.PointLight(0x2f7bff, 30, 6, 1.6); l.position.set(x, y, z); scene.add(l); return l;
});

// 브러시드 메탈 결 (가로 줄무늬)
function brushed() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'); g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const y = Math.random() * 512, v = 100 + Math.random() * 90;
    g.fillStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * 0.3})`;
    g.fillRect(Math.random() * 512 - 100, y, 80 + Math.random() * 400, 0.6 + Math.random() * 1.2);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.35, 0.35); return t;
}
const rough = brushed();
const mat = new THREE.MeshPhysicalMaterial({ color: 0xdfe3ea, metalness: 1, roughness: 0.34, roughnessMap: rough, anisotropy: 0.9, clearcoat: 0.4, clearcoatRoughness: 0.2 });

// 파란 후광 (뒤에 깔리는 부드러운 빛)
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(60,130,255,.55)'); r.addColorStop(.45, 'rgba(40,100,255,.18)'); r.addColorStop(1, 'rgba(20,60,200,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}

const group = new THREE.Group(); scene.add(group);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
glow.position.z = -1.6; group.add(glow);

fetch(new URL('./vendor/lsh-shape.json', import.meta.url)).then(r => r.json()).then(data => {
  const S = 1 / 100, cx = 650, cy = 667;              // 이미지 좌표 → 3D 좌표 (가운데 정렬, y 뒤집기)
  const toShape = pts => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - cx) * S, -(y - cy) * S)));
  const opt = { depth: 1.0, steps: 1, curveSegments: 4, bevelEnabled: true, bevelThickness: 0.13, bevelSize: 0.1, bevelSegments: 1 }; // 깎인 모서리
  const ls = new THREE.Mesh(new THREE.ExtrudeGeometry(toShape(data.LS), opt), mat);
  const h = new THREE.Mesh(new THREE.ExtrudeGeometry(toShape(data.H), opt), mat);
  ls.position.z = -0.5; h.position.z = -0.85;           // H가 S 뒤로 살짝 물러남
  group.add(ls, h);
  resize(); loop();
});

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const fitW = 13.5 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
  camera.position.set(0, 0, Math.max(18, fitW * 1.45));
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

let mx = 0, my = 0, drag = 0, dragV = 0, lastX = null;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });
canvas.addEventListener('pointerdown', e => { lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (lastX !== null) { dragV = (e.clientX - lastX) * 0.01; drag += dragV; lastX = e.clientX; } });
const up = () => { lastX = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

const progress = () => { const r = section.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(section);

const rot = { x: 0, y: 0 }, clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  if (!visible) return;
  const t = clock.getElapsedTime(), p = progress();
  if (lastX === null) { dragV *= 0.94; drag += dragV; }
  const idle = coarse || reduce ? Math.sin(t * 0.6) * 0.3 : 0;
  const ty = mx * 0.55 + p * Math.PI * 2 + drag + idle;   // 좌우: 마우스 + 스크롤 한 바퀴(들어올 때·나갈 때 정면) + 손가락
  const tx = my * 0.35 + Math.sin(p * Math.PI) * 0.15 + (coarse ? Math.sin(t * 0.8) * 0.1 : 0);
  rot.x += (tx - rot.x) * 0.08; rot.y += (ty - rot.y) * 0.08;
  group.rotation.set(rot.x, rot.y, 0);
  group.position.y = Math.sin(t * 1.1) * 0.08;
  key.position.x = 2 + mx * 5; key.position.y = 5 - my * 3;
  blues.forEach((l, i) => { l.intensity = 26 + Math.sin(t * 1.3 + i) * 6; });
  renderer.render(scene, camera);
}
