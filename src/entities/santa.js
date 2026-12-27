/** Santa in two forms: the jolly gunner on the sleigh and the buffed tree-swinger. Both face -z. */
import * as THREE from 'three';
import { sculpt, box, sph, cyl, cone, ring, capsule, tube, halo } from '../core/toolkit.js';

const RED = 0xc8202b, FUR = 0xf6f1e6, SKIN = 0xf0b28c, LEATHER = 0x6b4128, DARK = 0x3a2820, GOLD = 0xe8b440, STEEL = 0x7d8290;

function headParts(y, angry) {
  const parts = [
    { g: sph(0.42), c: SKIN, p: [0, y, 0] },
    { g: sph(0.12, 8, 6), c: 0xe2886a, p: [0, y - 0.02, -0.42] },
    { g: sph(0.4), c: FUR, p: [0, y - 0.32, -0.17], s: [1, 1.15, 0.8] },
    { g: sph(0.43), c: FUR, p: [0, y - 0.03, 0.08], s: [1.02, 0.95, 0.9] },
    { g: capsule(0.07, 0.2), c: FUR, p: [-0.16, y - 0.12, -0.42], r: [0, 0, 1.2] },
    { g: capsule(0.07, 0.2), c: FUR, p: [0.16, y - 0.12, -0.42], r: [0, 0, -1.2] },
    { g: ring(0.4, 0.12), c: FUR, p: [0, y + 0.2, 0], r: [Math.PI / 2 - 0.15, 0, 0] },
    { g: cone(0.4, 0.62, 14), c: RED, p: [0, y + 0.48, 0.03], r: [0.25, 0, 0] },
    { g: tube([[0, y + 0.68, 0.1], [0.1, y + 0.8, 0.3], [0.2, y + 0.55, 0.52], [0.25, y + 0.2, 0.56]], 0.13), c: RED },
    { g: sph(0.15, 10, 8), c: FUR, p: [0.25, y + 0.12, 0.57] },
  ];
  for (const x of [-0.15, 0.15]) {
    parts.push({ g: sph(0.055, 8, 6), c: 0x1b1a22, p: [x, y + 0.06, -0.39] });
    parts.push({ g: capsule(0.045, 0.12), c: FUR, p: [x, y + 0.16, -0.4], r: [0, 0, Math.PI / 2 + (angry ? -Math.sign(x) * 0.5 : Math.sign(x) * 0.2)] });
  }
  return parts;
}

export function createSanta() {
  const root = new THREE.Group();
  root.add(sculpt('santa-legs', () => [
    { g: capsule(0.24, 0.5), c: RED, p: [-0.28, 0.6, 0] }, { g: capsule(0.24, 0.5), c: RED, p: [0.28, 0.6, 0] },
    { g: cyl(0.27, 0.24, 0.5), c: DARK, p: [-0.28, 0.25, 0] }, { g: cyl(0.27, 0.24, 0.5), c: DARK, p: [0.28, 0.25, 0] },
  ]));

  const torso = new THREE.Group();
  torso.position.y = 0.85;
  torso.add(sculpt('santa-torso', () => [
    { g: sph(0.72), c: RED, p: [0, 0.45, 0], s: [1, 1.05, 0.88] },
    { g: cyl(0.66, 0.84, 0.5, 18), c: RED, p: [0, -0.05, 0] },
    { g: ring(0.8, 0.13), c: FUR, p: [0, -0.28, 0], r: [Math.PI / 2, 0, 0] },
    { g: cyl(0.735, 0.76, 0.2, 18), c: LEATHER, p: [0, 0.16, 0] },
    { g: box(0.34, 0.28, 0.08), c: GOLD, p: [0, 0.16, -0.75] },
    { g: box(0.14, 1, 0.08), c: LEATHER, p: [-0.3, 0.62, 0.55], r: [-0.28, 0, 0.12] },
    { g: box(0.14, 1, 0.08), c: LEATHER, p: [0.3, 0.62, 0.55], r: [-0.28, 0, -0.12] },
    { g: box(0.2, 0.2, 0.06), c: GOLD, p: [-0.31, 0.72, 0.62], r: [-0.28, 0, 0] },
    { g: box(0.2, 0.2, 0.06), c: GOLD, p: [0.31, 0.72, 0.62], r: [-0.28, 0, 0] },
    { g: ring(0.36, 0.13), c: FUR, p: [0, 1.05, 0], r: [Math.PI / 2, 0, 0] },
    ...headParts(1.42, false),
  ]));

  // Both arms brace the gift blaster.
  const gun = new THREE.Group();
  gun.position.set(0.12, 0.62, -0.35);
  gun.add(sculpt('gift-blaster', () => {
    const parts = [
      { g: capsule(0.2, 0.55), c: RED, p: [0.52, 0.06, 0.12], r: [1.0, 0, 0.4] },
      { g: capsule(0.2, 0.55), c: RED, p: [-0.62, 0.02, 0.02], r: [1.1, 0, -0.6] },
      { g: cyl(0.23, 0.23, 0.16), c: FUR, p: [0.4, -0.12, -0.2], r: [1.0, 0, 0.4] },
      { g: cyl(0.23, 0.23, 0.16), c: FUR, p: [-0.38, -0.1, -0.35], r: [1.1, 0, -0.6] },
      { g: sph(0.17, 10, 8), c: DARK, p: [0.32, -0.16, -0.32] }, { g: sph(0.17, 10, 8), c: DARK, p: [-0.22, -0.14, -0.52] },
      { g: cyl(0.36, 0.22, 0.45, 14), c: GOLD, p: [0, 0.05, -1.4], r: [-Math.PI / 2, 0, 0] },
      { g: sph(0.3, 12, 10), c: 0x2f8f56, p: [0, 0.1, 0.05] },
      { g: ring(0.3, 0.05), c: GOLD, p: [0, 0.1, 0.05] },
      { g: cyl(0.27, 0.27, 0.04, 12), c: 0x241a1f, p: [0, 0.05, -1.62], r: [Math.PI / 2, 0, 0] },
    ];
    for (let i = 0; i < 6; i++) {
      parts.push({ g: cyl(0.2, 0.2, 0.18, 14), c: i % 2 ? 0xd8323a : FUR, p: [0, 0.05, -0.2 - i * 0.18], r: [Math.PI / 2, 0, 0] });
    }
    return parts;
  }));
  torso.add(gun);
  root.add(torso);
  root.userData = { torso, gun };
  return root;
}

export function createBuffSanta() {
  const root = new THREE.Group();
  root.add(sculpt('buff-body', () => {
    const parts = [
      { g: sph(0.85), c: RED, p: [0, 2.35, 0], s: [1.25, 1, 0.8] },
      { g: cyl(0.85, 0.62, 0.9, 14), c: RED, p: [0, 1.75, 0] },
      { g: cyl(0.68, 0.7, 0.26, 14), c: LEATHER, p: [0, 1.4, 0] },
      { g: box(0.42, 0.36, 0.1), c: GOLD, p: [0, 1.4, -0.7] },
      { g: ring(0.72, 0.17), c: FUR, p: [0, 1.15, 0], r: [Math.PI / 2, 0, 0] },
      { g: ring(0.8, 0.24), c: FUR, p: [0, 2.95, 0.05], r: [Math.PI / 2, 0, 0], s: [1.15, 0.85, 1] },
      // Cape, the main thing seen from the chase camera
      { g: new THREE.CylinderGeometry(0.95, 1.55, 2.6, 14, 1, true, -1.25, 2.5), c: 0x9d1622, p: [0, 1.55, 0.15] },
      { g: new THREE.TorusGeometry(1.55, 0.16, 6, 14, 2.5), c: FUR, p: [0, 0.26, 0.15], r: [Math.PI / 2, 0, 0.32] },
      { g: box(0.2, 1.7, 0.1), c: LEATHER, p: [0, 2.25, -0.72], r: [0, 0, 0.75] },
      { g: capsule(0.13, 0.4), c: FUR, p: [-0.24, 2.5, -0.62] }, { g: capsule(0.16, 0.6), c: FUR, p: [0, 2.4, -0.68] },
      { g: capsule(0.13, 0.4), c: FUR, p: [0.24, 2.5, -0.62] },
      { g: cyl(0.18, 0.18, 0.12), c: GOLD, p: [0, 2.3, -0.68] },
      ...headParts(3.42, true),
    ];
    for (const x of [-0.48, 0.48]) {
      parts.push({ g: capsule(0.36, 0.45), c: RED, p: [x, 0.95, 0] }, { g: ring(0.34, 0.14), c: FUR, p: [x, 0.62, 0], r: [Math.PI / 2, 0, 0] },
        { g: cyl(0.32, 0.3, 0.6), c: DARK, p: [x, 0.3, 0] }, { g: box(0.52, 0.26, 0.8), c: STEEL, p: [x, 0.13, -0.15] });
    }
    return parts;
  }));

  const arms = new THREE.Group();   // pivots at the shoulders; rotate x to swing the tree
  arms.position.y = 2.75;
  arms.add(sculpt('buff-arms', () => {
    const parts = [];
    for (const x of [-1, 1]) {
      parts.push(
        { g: sph(0.46), c: SKIN, p: [x * 1.08, 0, 0] },
        { g: capsule(0.35, 0.5), c: SKIN, p: [x * 0.95, 0.1, -0.55], r: [Math.PI / 2, 0, x * 0.25] },
        { g: capsule(0.27, 0.45), c: SKIN, p: [x * 0.52, 0.15, -1.15], r: [Math.PI / 2, 0, x * 0.8] },
        { g: cyl(0.34, 0.31, 0.45), c: LEATHER, p: [x * 0.55, 0.15, -1.1], r: [Math.PI / 2, 0, x * 0.8] },
        { g: ring(0.34, 0.1), c: FUR, p: [x * 0.74, 0.14, -0.9], r: [0, x * -0.8, 0] },
        { g: sph(0.26, 10, 8), c: SKIN, p: [x * 0.16, 0.2, -1.45] },
        { g: cone(0.08, 0.25, 6), c: GOLD, p: [x * 0.72, 0.5, -1.15] });
    }
    return parts;
  }));
  const tree = createTreeHammer();
  tree.position.set(0, 0.2, -1.45);
  arms.add(tree);
  root.add(arms);
  root.userData = { arms };
  return root;
}

function createTreeHammer() {
  const tree = sculpt('tree-hammer', () => {
    const parts = [
      { g: cyl(0.14, 0.17, 2.4, 8), c: 0x7a5232, p: [0, 0.3, 0] },
      { g: cyl(0.17, 0.17, 0.5, 8), c: 0xb8976a, p: [0, 0.1, 0] },
      { g: cyl(1.28, 1.32, 0.22, 16), c: STEEL, p: [0, 2.25, 0] },
    ];
    const lights = [0xff5148, 0x54d46a, 0x4aa8ff, 0xffd257];
    for (let i = 0; i < 4; i++) {
      parts.push({ g: cone(1.6 - i * 0.33, 1.25, 11), c: i % 2 ? 0x2c7a45 : 0x226a3b, p: [0, 1.9 + i * 0.75, 0], flat: true });
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9 + i;
        const r = 1.35 - i * 0.31;
        parts.push({ g: sph(0.11, 8, 6), c: lights[(k + i) % 4], p: [Math.cos(a) * r, 1.6 + i * 0.75, Math.sin(a) * r], lit: false });
      }
    }
    const star = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.26 : 0.62;
      star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    parts.push({ g: new THREE.ExtrudeGeometry(star, { depth: 0.18, bevelEnabled: false }), c: 0xffdf6b, p: [0, 5.05, -0.09], lit: false });
    return parts;
  });
  const shine = halo(0xffc64d, 5, 0.8);
  shine.position.y = 5;
  tree.add(shine);
  return tree;
}
