/** The three gifts a frozen heart can wish for. Each has its own colour and icon, so colour is never the only cue. */
import * as THREE from 'three';

export const WISHES = [
  { name: 'scarf', label: 'Scarf', color: 0xe0343f },
  { name: 'cocoa', label: 'Cocoa', color: 0xf0a31c },
  { name: 'toy', label: 'Teddy', color: 0x2f86e0 },
];

const DRAW = {
  scarf(x) {
    x.lineWidth = 17; x.lineCap = 'round';
    x.beginPath(); x.moveTo(14, 26); x.quadraticCurveTo(50, 56, 86, 26); x.stroke();   // wrap
    x.save(); x.translate(44, 44); x.rotate(0.22); x.fillRect(-9, 0, 18, 40); x.restore();
    x.save(); x.translate(58, 44); x.rotate(-0.3); x.fillRect(-9, 0, 18, 50); x.restore();
    x.strokeStyle = x.inner; x.lineWidth = 5; x.lineCap = 'butt';
    for (const [ax, ay, bx, by] of [[29, 66, 49, 71], [56, 76, 77, 69], [60, 87, 82, 80], [30, 27, 24, 45], [70, 27, 77, 45]]) { x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); }
  },
  cocoa(x) {
    x.beginPath(); x.roundRect(24, 42, 40, 40, [2, 2, 12, 12]); x.fill();
    x.lineWidth = 7; x.beginPath(); x.arc(66, 58, 11, -1.5, 1.5); x.stroke();
    x.lineWidth = 5; x.lineCap = 'round';
    for (const i of [34, 46, 58]) { x.beginPath(); x.moveTo(i, 35); x.quadraticCurveTo(i - 6, 27, i, 21); x.quadraticCurveTo(i + 5, 15, i, 11); x.stroke(); }
  },
  toy(x) {
    const dot = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
    dot(32, 27, 10); dot(68, 27, 10); dot(50, 38, 21); dot(50, 70, 18); dot(30, 64, 8); dot(70, 64, 8); dot(37, 86, 9); dot(63, 86, 9);
    x.fillStyle = x.inner;
    dot(43, 35, 3); dot(57, 35, 3); dot(50, 44, 5);
  },
};

/** Draw a wish badge on a 128px canvas. */
function badge(index) {
  const { name, color } = WISHES[index];
  const paint = `#${color.toString(16).padStart(6, '0')}`;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const x = canvas.getContext('2d');
  x.fillStyle = '#2a1a2c';
  x.beginPath(); x.arc(64, 58, 56, 0, 7); x.fill();
  x.beginPath(); x.moveTo(46, 104); x.lineTo(64, 127); x.lineTo(82, 104); x.fill();
  x.fillStyle = '#fffaf0';
  x.beginPath(); x.arc(64, 58, 50, 0, 7); x.fill();
  x.fillStyle = paint;
  x.beginPath(); x.arc(64, 58, 43, 0, 7); x.fill();
  x.translate(64 - 34, 58 - 34);
  x.scale(0.68, 0.68);
  x.fillStyle = x.strokeStyle = '#fffaf0';
  x.inner = paint;
  DRAW[name](x);
  return canvas;
}

let badges;
const all = () => (badges ??= WISHES.map((_, i) => badge(i)));

export const wishIcon = (index) => all()[index].toDataURL();

let materials;
/** A speech-bubble badge that floats over a character's head. Change it with `setWish`. */
export function createWishBubble(size = 1.7) {
  materials ??= all().map((canvas) => {
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map, transparent: true, fog: false, depthWrite: false });
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), materials[0]);
  mesh.renderOrder = 5;
  return mesh;
}
export const setWish = (bubble, index) => { bubble.material = materials[index]; };
