import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { HideLabels, useCamera } from './finish';

// Glowing 3D sketches of the stages of the embryo, built in code with Three.js (no model files).
// Simplified teaching shapes: sizes, colours and timing are not to scale.
export const wombStages = ['nutfa', 'alaqa', 'mudgha', 'izam', 'lahm'] as const;
export type WombStage = (typeof wombStages)[number];
export const wombTitles: Record<WombStage, string> = {
  nutfa: 'نطفة',
  alaqa: 'علقة',
  mudgha: 'مضغة',
  izam: 'عظام',
  lahm: 'لحم يكسو العظام',
};
export type ThreeScene = {
  three: WombStage;
  from: number;
  to: number;
  label?: string | false;
  look?: never;
};

const { sin, cos, PI } = Math;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const smooth = (u: number) => {
  const p = Math.max(0, Math.min(1, u));
  return p * p * (3 - 2 * p);
};

// The embryo's curved back (C shape) used by the later stages.
const spine = (n: number, curl: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = -PI * 0.15 + (i / (n - 1)) * PI * curl;
    return V(1.55 * cos(a) - 0.4, 1.55 * sin(a), 0);
  });

function setup(canvas: HTMLCanvasElement, stage: WombStage) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(1920, 1080, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x2a0d1c, 0.045);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 11);
  const group = new THREE.Group();
  scene.add(group);
  const key = new THREE.PointLight(0xffd2a0, 60, 30);
  key.position.set(-4, 4, 6);
  const rim = new THREE.DirectionalLight(0xff7a9a, 3);
  rim.position.set(3, 1, -5);
  scene.add(key, rim, new THREE.HemisphereLight(0xffe3cf, 0x45122c, 1.1));

  const glow = (color: number, opacity = 1, emissive = 0.35) =>
    new THREE.MeshPhysicalMaterial({
      color,
      emissive: color,
      emissiveIntensity: emissive,
      roughness: 0.32,
      transmission: opacity < 1 ? 0.4 : 0,
      transparent: opacity < 1,
      opacity,
      clearcoat: 0.6,
    });
  const ball = (r: number, m: THREE.Material, parent: THREE.Object3D = group) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m);
    parent.add(o);
    return o;
  };
  const tube = (
    pts: THREE.Vector3[],
    r: number,
    m: THREE.Material,
    parent: THREE.Object3D = group,
  ) => {
    const o = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, r, 24, false),
      m,
    );
    parent.add(o);
    return o;
  };

  // Floating specks in warm fluid, shared by every stage.
  const specks = new THREE.BufferGeometry();
  const pos = new Float32Array(600 * 3);
  for (let i = 0; i < pos.length; i++)
    pos[i] = ((Math.abs(sin(i * 12.9898) * 43758.5453) % 1) - 0.5) * 16;
  specks.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    specks,
    new THREE.PointsMaterial({ color: 0xffc9a8, size: 0.035, transparent: true, opacity: 0.55 }),
  );
  scene.add(dust);

  let animate: (t: number) => void = () => {};
  if (stage === 'nutfa') {
    // One glowing drop that divides: 1 → 2 → 4 → 8 cells inside a clear shell.
    const shell = ball(1.6, glow(0xffe0c4, 0.22, 0.15));
    const T: [number, number, number][] = [
      [-1, 1, -1],
      [-1, -1, 1],
      [1, 1, 1],
      [1, -1, -1],
    ];
    const layouts = [
      [V(0, 0, 0)],
      [V(-0.45, 0, 0), V(0.45, 0, 0)],
      T.map(([x, y, z]) => V(x, y, z).multiplyScalar(0.4)),
      T.flatMap(([x, y, z]) => [V(x, y, z), V(x, y, -z)]).map((v) => v.multiplyScalar(0.42)),
    ];
    const radii = [1.0, 0.8, 0.64, 0.52];
    const cells = Array.from({ length: 8 }, () => ball(1, glow(0xffb37a, 1, 0.45)));
    animate = (t) => {
      const stepF = Math.min(3, smooth(t * 1.1) * 3.2);
      const level = Math.min(2, Math.floor(stepF));
      const part = stepF >= 3 ? 1 : smooth((stepF - level) * 1.4);
      const next = level + 1;
      cells.forEach((c, i) => {
        c.visible = i < 2 ** next;
        if (!c.visible) return;
        const parent = layouts[level][Math.floor(i / 2)];
        c.position.copy(parent).lerp(layouts[next][i], part);
        c.scale.setScalar(radii[level] + (radii[next] - radii[level]) * part);
      });
      group.rotation.set(0.3 + 0.2 * t, t * 1.4, 0);
      shell.scale.setScalar(1 + 0.03 * sin(t * PI * 4));
    };
  } else if (stage === 'alaqa') {
    // A small curved body hanging from the wall by a stalk, like a leech clinging.
    const wall = new THREE.Mesh(new THREE.SphereGeometry(6, 64, 48), glow(0x8a2848, 1, 0.12));
    wall.material.side = THREE.BackSide;
    wall.position.set(0, 4.6, -2);
    group.add(wall);
    const body = spine(22, 0.95);
    const segments = new THREE.Group();
    group.add(segments);
    body.forEach((p, i) => {
      const r = 0.34 + 0.14 * sin((i / 21) * PI);
      const s = ball(r, glow(i % 2 ? 0xd9566f : 0xe77385, 1, 0.3), segments);
      s.position.copy(p);
    });
    tube([V(0.9, 1.3, 0), V(1.3, 2.2, -0.3), V(1.5, 3.1, -0.8)], 0.12, glow(0xf08ca0, 1, 0.35));
    animate = (t) => {
      segments.rotation.z = 0.08 * sin(t * PI * 2);
      group.rotation.y = -0.5 + 0.9 * t;
      group.position.y = -0.3 + 0.1 * sin(t * PI * 2);
    };
  } else {
    // Mudgha, bones, flesh: the same C-shaped embryo at three later moments.
    const bumps = new THREE.Group();
    group.add(bumps);
    const back = spine(30, 1.1);
    const core = tube(
      back,
      0.5,
      glow(
        stage === 'mudgha' ? 0xd86a6a : 0xf0a090,
        stage === 'lahm' ? 0.95 : stage === 'izam' ? 0.25 : 1,
        0.25,
      ),
    );
    const head = ball(0.85, core.material as THREE.Material);
    head.position.copy(back[back.length - 1]).add(V(0.35, -0.25, 0));
    // Somites: the "bite marks" along the back.
    back.forEach((p, i) => {
      if (i < 3 || i > 26) return;
      const n = p
        .clone()
        .sub(V(-0.4, 0, 0))
        .normalize();
      const s = ball(0.2, glow(0xf3a0a0, 1, 0.3), bumps);
      s.position.copy(p).addScaledVector(n, 0.55);
    });
    const bones = new THREE.Group();
    group.add(bones);
    const ivory = glow(0xfff1d6, 1, 0.7);
    back.forEach((p, i) => {
      if (i % 2) return;
      const v = ball(0.17, ivory, bones);
      v.position.copy(p);
    });
    const skull = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 32, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfff1d6,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      }),
    );
    skull.position.copy(head.position);
    bones.add(skull);
    const limbs = [
      [V(0.9, 0.6, 0.5), V(1.6, 0.1, 0.9), V(1.9, -0.5, 0.8)],
      [V(0.9, -0.9, 0.5), V(1.5, -1.5, 0.9), V(1.4, -2.2, 0.6)],
    ].map((pts) => tube(pts, 0.09, ivory, bones));
    const fleshLimbs = [
      [V(0.9, 0.6, 0.5), V(1.6, 0.1, 0.9), V(1.9, -0.5, 0.8)],
      [V(0.9, -0.9, 0.5), V(1.5, -1.5, 0.9), V(1.4, -2.2, 0.6)],
    ].map((pts) => tube(pts, 0.3, glow(0xf2a38f, 0.9, 0.25)));
    animate = (t) => {
      group.rotation.y = -0.6 + 1.0 * t;
      group.rotation.x = 0.1 * sin(t * PI);
      bumps.visible = stage === 'mudgha';
      bones.visible = stage !== 'mudgha';
      fleshLimbs.forEach((l) => (l.visible = stage === 'lahm'));
      if (stage === 'izam') {
        // Bones appear from the tail to the head.
        bones.children.forEach((b, i) =>
          b.scale.setScalar(smooth(t * 1.6 - (i / bones.children.length) * 0.7) || 0.0001),
        );
        limbs.forEach((l, i) => l.scale.setScalar(smooth(t * 1.6 - 0.6 - i * 0.1) || 0.0001));
      }
      if (stage === 'lahm') {
        // Flesh grows over the bones.
        const cover = smooth(t * 1.4);
        const m = core.material as THREE.MeshPhysicalMaterial;
        m.opacity = 0.15 + 0.8 * cover;
        fleshLimbs.forEach((l) => {
          (l.material as THREE.MeshPhysicalMaterial).opacity = 0.1 + 0.85 * cover;
          l.scale.setScalar(0.6 + 0.4 * cover);
        });
      }
      if (stage === 'mudgha') group.scale.setScalar(0.92 + 0.08 * smooth(t));
    };
  }
  group.position.x += 0.2;
  return {
    paint(t: number) {
      animate(t);
      dust.rotation.y = t * 0.3;
      camera.position.set(0.8 * sin(t * 0.6), 0.2, 11 - 1.2 * smooth(t));
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          (o.material as THREE.Material).dispose();
          o.geometry.dispose();
        }
      });
      renderer.dispose();
    },
  };
}

export function WombCanvas({ stage, t }: { stage: WombStage; t: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const app = useRef<ReturnType<typeof setup> | null>(null);
  useLayoutEffect(() => {
    app.current = setup(ref.current!, stage);
    return () => app.current?.dispose();
  }, [stage]);
  useLayoutEffect(() => app.current?.paint(t), [t, stage]);
  return (
    <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
  );
}

export const wombLabel = (scene: ThreeScene) =>
  scene.label === false ? null : (scene.label ?? 'تصوير توضيحي · ' + wombTitles[scene.three]);

// One womb shot on the episode timeline. Fades in over `lead` frames.
export function WombShot({
  scene,
  frames,
  lead,
}: {
  scene: ThreeScene;
  frames: number;
  lead: number;
}) {
  const f = useCurrentFrame();
  const t = Math.max(0, Math.min(1, (f - lead) / Math.max(1, frames - 1)));
  const cam = useCamera();
  const label = React.useContext(HideLabels) ? null : wombLabel(scene);
  return (
    <AbsoluteFill
      style={{
        opacity: lead ? Math.min(1, f / lead) : 1,
        background: 'radial-gradient(ellipse at 50% 45%, #7a2440 0%, #3a0f22 45%, #12040b 100%)',
      }}
    >
      <AbsoluteFill style={cam}>
        <WombCanvas stage={scene.three} t={t} />
      </AbsoluteFill>
      {label && (
        <div
          style={{
            position: 'absolute',
            left: 65,
            top: 105,
            fontSize: 25,
            color: '#fff7e2',
            background: '#091424bf',
            padding: '7px 18px',
            borderRight: '4px solid #ffcb71',
          }}
        >
          {label}
        </div>
      )}
    </AbsoluteFill>
  );
}
