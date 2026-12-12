import React, { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

const { sin, cos, PI } = Math;
const V = (...args) => new THREE.Vector3(...args);
const smooth = (u) => {
  const p = Math.max(0, Math.min(1, u));
  return p * p * (3 - 2 * p);
};
function setup(canvas, kind) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(1536, 864, false);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(31, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 12);
  const group = new THREE.Group();
  scene.add(group);
  const key = new THREE.DirectionalLight(0xffdfac, 3.3);
  key.position.set(-6, 6, 4);
  const rim = new THREE.DirectionalLight(0x8aefff, 4);
  rim.position.set(1, 2, -4);
  scene.add(key, rim, new THREE.HemisphereLight(0xffefde, 0x497aa6, 1.15));
  const mat = (color, roughness = 0.34, metalness = 0.07) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const amber = mat(0xffb041, 0.28, 0.36),
    rose = mat(0xc34750),
    aqua = mat(0x1e9998),
    ivory = mat(0xef9b80);
  const sphere = new THREE.SphereGeometry(1, 32, 20);
  function mesh(geo, m, parent = group) {
    const obj = new THREE.Mesh(geo, m);
    parent.add(obj);
    return obj;
  }
  function ball(parent, x, y, z, size, m) {
    const obj = mesh(sphere, m, parent);
    obj.position.set(x, y, z);
    obj.scale.setScalar(size);
    return obj;
  }
  function tube(parent, pts, r, m) {
    const curve = new THREE.CatmullRomCurve3(pts);
    return mesh(new THREE.TubeGeometry(curve, Math.max(10, pts.length * 2), r, 9, false), m, parent);
  }
  function molecule(parent, r) {
    const pair = new THREE.Group();
    parent.add(pair);
    for (const s of [-1, 1]) ball(pair, s * r * 0.66, 0, 0, r, amber);
    return pair;
  }
  let animate;
  if (kind === 'cup') {
    const glaze = mat(0x145557, 0.23, 0.22);
    const shape = [
      [0, 0],
      [0.8, 0],
      [0.85, 0.04],
      [0.88, 0.12],
      [0.99, 1.8],
      [0.985, 1.87],
      [0.95, 1.89],
      [0.91, 1.87],
      [0.89, 1.78],
      [0.8, 0.15],
      [0, 0.15],
    ];
    mesh(
      new THREE.LatheGeometry(
        shape.map(([x, y]) => new THREE.Vector2(x, y)),
        96,
      ),
      glaze,
    );
    tube(
      group,
      [V(0.94, 1.55, 0), V(1.47, 1.55, 0), V(1.6, 1.13, 0), V(1.35, 0.67, 0), V(0.87, 0.44, 0)],
      0.107,
      glaze,
    );
    const tea = mesh(new THREE.CylinderGeometry(0.915, 0.914, 0.02, 80), mat(0x4b1d0a, 0.13));
    tea.position.y = 1.72;
    for (const y of [1.865, 1.79, 0.1]) {
      const b = mesh(
        new THREE.TorusGeometry(y < 1 ? 0.872 : 0.978, y === 1.865 ? 0.029 : 0.013, 10, 100),
        amber,
      );
      b.position.y = y;
      b.rotation.x = PI / 2;
    }
    group.position.set(-1.85, -1.19, 0);
    group.rotation.x = 0.163;
    group.rotation.y = 0.17;
    rim.color.setHex(0xffbd6a);
    rim.position.set(-5, 4, -3);
    animate = (t) => {
      key.intensity = 3.05 + 0.36 * sin(t * PI);
    };
  } else if (kind === 'atom') {
    const o = molecule(group, 0.81);
    group.position.set(-1.66, 0.1, 0);
    for (let i = 0; i < 3; i++) {
      const band = mesh(new THREE.TorusGeometry(2.09 + i * 0.21, 0.008, 6, 128), mat(0x4f9da4));
      band.rotation.set(0.7 + i * 0.37, i * 0.51, i);
    }
    animate = (t) => {
      group.rotation.y = 1.25 * t;
      group.rotation.z = 0.42 * t;
      o.rotation.z = -0.55 + 1.42 * t;
      o.position.x = smooth((t - 0.74) / 0.26) * 1.4;
    };
  } else if (kind === 'tree') {
    const branches = [];
    function branch(a, angle, len, depth, z) {
      const b = a.clone().add(V(len * sin(angle), -len * cos(angle), z));
      const mid = a.clone().lerp(b, 0.46);
      mid.x -= 0.08;
      const obj = tube(group, [a, mid, b], 0.195 * 0.735 ** depth, depth < 3 ? ivory : aqua);
      branches.push({ obj, depth, count: obj.geometry.index.count });
      if (depth < 6)
        for (const s of [-1, 1])
          branch(
            b,
            angle * 0.62 + s * (depth === 0 ? 0.96 : 0.66),
            len * 0.748,
            depth + 1,
            0.24 * sin(3.3 * angle + s * depth),
          );
    }
    branch(V(0, 2.72, 0), 0, 1.51, 0, 0);
    animate = (t) => {
      group.rotation.y = -0.28 + t * 0.53;
      for (const { obj, depth, count } of branches) {
        obj.geometry.setDrawRange(0, Math.floor((count * smooth((t - depth * 0.116) / 0.21)) / 3) * 3);
      }
    };
  } else if (kind === 'sacs') {
    tube(group, [V(-3.8, 3, -0.3), V(-2, 1.7, 0), V(-0.44, 0.6, 0)], 0.33, ivory);
    const cluster = new THREE.Group();
    group.add(cluster);
    for (let i = 0; i < 19; i++) {
      const y = 1 - (2 * (i + 0.5)) / 19,
        a = 2.4 * i,
        r = Math.sqrt(1 - y * y);
      const center = V(r * cos(a), y, r * sin(a)).multiplyScalar(1.27);
      const sac = ball(cluster, ...center.toArray(), 0.73, ivory);
      sac.scale.y *= 1.1;
      for (let k = 0; k < 3; k++) {
        const points = [];
        for (let j = 0; j <= 24; j++) {
          const b = (2 * PI * j) / 24,
            phi = (k * PI) / 3 + 0.21 * sin(3 * b + i);
          points.push(V(0.739 * cos(b) * cos(phi), 0.817 * sin(b), 0.739 * cos(b) * sin(phi)).add(center));
        }
        tube(cluster, points, 0.024, k === 0 ? aqua : rose);
      }
    }
    group.position.set(-0.93, -0.15, 0);
    animate = (t) => {
      cluster.rotation.y = t * 1.14;
      cluster.rotation.z = 0.28 * t;
      cluster.scale.setScalar(0.76 + 0.27 * smooth(t));
    };
  } else if (kind === 'protein') {
    const units = new THREE.Group();
    group.add(units);
    for (let i = 0; i < 4; i++) {
      const unit = new THREE.Group();
      units.add(unit);
      unit.position.set(i % 2 ? 0.8 : -0.8, i < 2 ? 0.78 : -0.78, i % 3 ? 0.18 : -0.18);
      unit.rotation.z = i * 1.57;
      const pts = [];
      for (let n = 0; n < 155; n++) {
        const a = n * 0.056,
          b = n * 0.66;
        pts.push(
          V(
            (0.58 + 0.17 * cos(b)) * cos(a),
            (0.65 + 0.18 * cos(b)) * sin(a),
            0.46 * sin(a * 2) + 0.17 * sin(b),
          ),
        );
      }
      tube(unit, pts, 0.09, i % 3 ? rose : aqua);
      ball(unit, 0, 0, 0.52, 0.19, amber);
    }
    const o = molecule(group, 0.18);
    group.position.x = -1.1;
    animate = (t) => {
      units.rotation.y = -1.65 * (1 - smooth(t * 1.5));
      o.position.set(4.1 - 3.3 * smooth((t - 0.12) / 0.65), 1.34 - 0.56 * smooth(t), 0.85);
      o.rotation.z = 1.35 * t;
      group.rotation.z = 0.24 - 0.34 * t;
    };
  } else {
    const bundle = new THREE.Group();
    group.add(bundle);

    for (let i = 0; i < 13; i++) {
      const y = 1.48 * cos(i * 2.4) * Math.sqrt(i / 13),
        z = 1.48 * sin(i * 2.4) * Math.sqrt(i / 13);
      const fiber = mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 7.8, 28),
        i % 2 ? rose : mat(0xe58b77),
        bundle,
      );
      fiber.rotation.z = PI / 2;
      fiber.position.set(0, y, z);
      for (let j = -7; j <= 7; j++) {
        const band = mesh(
          new THREE.CylinderGeometry(0.326, 0.326, 0.075, 18),
          j % 2 ? ivory : mat(0x882439),
          bundle,
        );
        band.rotation.z = PI / 2;
        band.position.set(j * 0.49, y, z);
      }
    }
    bundle.rotation.set(0.15, -0.38, 0.19);
    animate = (t) => {
      const p = smooth((t - 0.12) / 0.79);
      bundle.scale.set(1 - 0.29 * p, 1 + 0.17 * p, 1 + 0.17 * p);
      bundle.rotation.x = 0.12 + t * 0.4;
    };
  }
  return {
    paint(t) {
      animate(t);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o.isMesh) {
          o.material.dispose();
          o.geometry.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
export function ThreeStage({ kind, t }) {
  const ref = useRef(null),
    app = useRef(null);
  useLayoutEffect(() => {
    app.current = setup(ref.current, kind);
    return () => app.current.dispose();
  }, [kind]);
  useLayoutEffect(() => app.current.paint(t), [t, kind]);
  return (
    <canvas
      ref={ref}
      style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%' }}
    />
  );
}
