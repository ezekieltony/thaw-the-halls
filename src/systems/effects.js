/** Sparkle particles, shock rings and screen shake. */
import * as THREE from 'three';
import { additive, rand } from '../core/toolkit.js';

const COUNT = 700;
const LUMPS = 140;

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.cursor = 0;
    this.particles = Array.from({ length: COUNT }, () => ({ life: 0 }));
    this.positions = new Float32Array(COUNT * 3).fill(-999);
    this.colors = new Float32Array(COUNT * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.lumps = Array.from({ length: LUMPS }, () => ({ life: 0 }));
    this.lumpCursor = 0;
    this.lumpMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 0), new THREE.MeshToonMaterial({ color: 0xffffff }), LUMPS);
    this.lumpMesh.frustumCulled = false;
    this.dummy = new THREE.Object3D();
    this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    for (let i = 0; i < LUMPS; i++) {
      this.lumpMesh.setMatrixAt(i, this.dummy.matrix);
      this.lumpMesh.setColorAt(i, new THREE.Color(0xffffff));
    }
    scene.add(this.lumpMesh);
    this.rings = [];
    this.shake = 0;
    this.color = new THREE.Color();
  }

  burst(x, y, z, colors, count = 14, power = 8) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.cursor];
      this.color.set(colors[i % colors.length]);
      const a = rand(0, Math.PI * 2), up = rand(0.1, 1);
      Object.assign(p, {
        x, y, z, vx: Math.cos(a) * power * rand(0.3, 1), vy: up * power, vz: Math.sin(a) * power * rand(0.3, 1),
        life: 1, fade: rand(1.2, 2.4), r: this.color.r, g: this.color.g, b: this.color.b,
      });
      this.cursor = (this.cursor + 1) % COUNT;
    }
  }

  /** Solid lumps of snow (or ice) that fly off, bounce and shrink. */
  chunks(x, y, z, count = 8, ice = false) {
    for (let i = 0; i < count; i++) {
      const index = this.lumpCursor;
      this.lumpCursor = (index + 1) % LUMPS;
      const a = rand(0, Math.PI * 2), out = rand(2, 9);
      this.lumps[index] = { life: rand(0.7, 1.1), size: rand(0.6, 1.5), x, y, z, vx: Math.cos(a) * out, vy: rand(5, 13), vz: Math.sin(a) * out, spin: rand(4, 12) };
      this.lumpMesh.setColorAt(index, this.color.set(ice ? 0x8fdcff : 0xf4f9ff));
    }
    this.lumpMesh.instanceColor.needsUpdate = true;
  }

  updateChunks(dt, speed) {
    this.lumps.forEach((l, i) => {
      if (l.life <= 0) return;
      l.life -= dt;
      l.vy -= 30 * dt;
      l.x += l.vx * dt; l.y += l.vy * dt; l.z += (l.vz + speed * 0.6) * dt;
      if (l.y < 0.2) { l.y = 0.2; l.vy *= -0.45; }
      this.dummy.position.set(l.x, l.y, l.z);
      this.dummy.rotation.set(l.life * l.spin, l.life * l.spin * 0.7, 0);
      this.dummy.scale.setScalar(l.life > 0 ? l.size * Math.min(1, l.life * 3) : 0);
      this.dummy.updateMatrix();
      this.lumpMesh.setMatrixAt(i, this.dummy.matrix);
    });
    this.lumpMesh.instanceMatrix.needsUpdate = true;
  }

  ring(x, z, color, size, time = 0.6) {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), additive(color));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.15, z);
    this.scene.add(mesh);
    this.rings.push({ mesh, size, time, age: 0 });
  }

  update(dt, speed) {
    this.updateChunks(dt, speed);
    this.shake = Math.max(0, this.shake - dt * 2.2);
    this.particles.forEach((p, i) => {
      if (p.life <= 0) return;
      p.life -= dt * p.fade;
      p.vy -= 16 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + speed * 0.5) * dt;
      const k = Math.max(0, p.life);
      this.positions.set(k ? [p.x, Math.max(0.1, p.y), p.z] : [0, -999, 0], i * 3);
      this.colors.set([p.r * k, p.g * k, p.b * k], i * 3);
    });
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
    this.rings = this.rings.filter((r) => {
      r.age += dt;
      const t = r.age / r.time;
      r.mesh.scale.setScalar(Math.max(0.01, r.size * (1 - (1 - t) ** 3)));
      r.mesh.material.opacity = Math.max(0, 1 - t);
      if (t < 1) return true;
      r.mesh.removeFromParent();
      r.mesh.geometry.dispose();
      r.mesh.material.dispose();
      return false;
    });
  }
}
