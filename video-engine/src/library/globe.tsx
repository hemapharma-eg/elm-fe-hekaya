import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { countries } from '../mapdata';

// Spinning 3D globe (Three.js). The camera turns to each place as it is named; places light up and
// an optional route arcs between them. Country outlines: Natural Earth (public domain, see mapdata.ts).
export type GlobePoint = { lat: number; lon: number; name: string; at: number; home?: boolean };
export type GlobeScene = {
  globe: { points: GlobePoint[]; route?: boolean; highlight?: string[] }; // highlight: ISO3 codes, e.g. ['EGY']
  from: number;
  to: number;
  look?: never;
};

const { PI } = Math;
const D = PI / 180;
const GOLD = '#ffcd6e';
const smooth = (u: number) => {
  const p = Math.max(0, Math.min(1, u));
  return p * p * (3 - 2 * p);
};
const toVec = (lat: number, lon: number, r = 1) => {
  const phi = (90 - lat) * D,
    th = (lon + 180) * D;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(th),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(th),
  );
};
// Rotation that brings (lat, lon) to the front of the globe.
const facing = (lat: number, lon: number) => ({ y: PI / 2 - (lon + 180) * D, x: lat * D });

function texture(highlight: string[]) {
  const c = document.createElement('canvas');
  c.width = 4096;
  c.height = 2048;
  const g = c.getContext('2d')!;
  const sea = g.createLinearGradient(0, 0, 0, 2048);
  sea.addColorStop(0, '#0a2346');
  sea.addColorStop(0.5, '#0e3563');
  sea.addColorStop(1, '#0a2346');
  g.fillStyle = sea;
  g.fillRect(0, 0, 4096, 2048);
  g.translate(2048, 1024);
  g.scale(4096 / 3600, 2048 / 1800);
  for (const k of countries) {
    const p = new Path2D(k.d);
    const on = highlight.includes(k.id);
    g.fillStyle = on ? '#8a6a2a' : '#24506e';
    g.fill(p);
    g.lineWidth = on ? 2.2 : 0.9;
    g.strokeStyle = on ? GOLD : '#7fb3d9';
    g.globalAlpha = on ? 1 : 0.55;
    g.stroke(p);
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function camera() {
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
  cam.position.set(0, 0, 4.6);
  return cam;
}

// Where the globe points at time t (seconds since the scene start).
function pose(points: GlobePoint[], t: number, start: number) {
  const first = points[0];
  let a = first ? facing(first.lat, first.lon) : { x: 0.3, y: 0 };
  let zoom = 0;
  points.forEach((p, i) => {
    if (i === 0) return;
    const at = p.at - start;
    const k = smooth((t - (at - 1.2)) / 1.2);
    if (k <= 0) return;
    const b = facing(p.lat, p.lon);
    let dy = b.y - a.y;
    while (dy > PI) dy -= 2 * PI;
    while (dy < -PI) dy += 2 * PI;
    a = { x: a.x + (b.x - a.x) * k, y: a.y + dy * k };
  });
  if (first) zoom = smooth((t - (first.at - start) + 1) / 2);
  return { ...a, y: a.y + (points.length ? 0 : t * 0.15), zoom };
}

export function Globe({ scene, lead }: { scene: GlobeScene; lead: number }) {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = Math.max(0, (f - lead) / fps);
  const pts = scene.globe.points;
  const ref = useRef<HTMLCanvasElement>(null);
  const app = useRef<{ paint: (t: number) => void; dispose: () => void } | null>(null);
  const cam = useMemo(camera, []);
  const P = pose(pts, t, scene.from);

  useLayoutEffect(() => {
    const renderer = new THREE.WebGLRenderer({
      canvas: ref.current!,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(1920, 1080, false);
    const sc = new THREE.Scene();
    const group = new THREE.Group();
    sc.add(group);
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 128, 96),
      new THREE.MeshStandardMaterial({
        map: texture(scene.globe.highlight ?? ['EGY']),
        roughness: 0.85,
        metalness: 0.05,
      }),
    );
    group.add(earth);
    // Soft blue atmosphere.
    const atm = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 64, 48),
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        vertexShader:
          'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader:
          'varying vec3 n; void main(){ float i = pow(0.75 - dot(n, vec3(0,0,1.)), 3.); gl_FragColor = vec4(0.45,0.75,1.,1.) * i; }',
      }),
    );
    sc.add(atm);
    sc.add(new THREE.AmbientLight(0xffffff, 0.55));
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
    sun.position.set(-3, 2, 4);
    sc.add(sun);
    const pins = pts.map((p) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 16, 12),
        new THREE.MeshBasicMaterial({ color: p.home ? 0xffcd6e : 0xffffff }),
      );
      m.position.copy(toVec(p.lat, p.lon, 1.005));
      group.add(m);
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.03, 0.045, 40),
        new THREE.MeshBasicMaterial({ color: 0xffcd6e, transparent: true, side: THREE.DoubleSide }),
      );
      halo.position.copy(toVec(p.lat, p.lon, 1.006));
      halo.lookAt(toVec(p.lat, p.lon, 2));
      group.add(halo);
      return { m, halo };
    });
    const arcs = scene.globe.route
      ? pts.slice(1).map((p, i) => {
          const a = toVec(pts[i].lat, pts[i].lon),
            b = toVec(p.lat, p.lon);
          const mid = a
            .clone()
            .add(b)
            .normalize()
            .multiplyScalar(1 + 0.25 * a.distanceTo(b));
          const curve = new THREE.QuadraticBezierCurve3(
            a.multiplyScalar(1.005),
            mid,
            b.multiplyScalar(1.005),
          );
          const geo = new THREE.TubeGeometry(curve, 80, 0.006, 8, false);
          const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffcd6e }));
          group.add(m);
          return { m, count: geo.index!.count };
        })
      : [];
    app.current = {
      paint(tt: number) {
        const q = pose(pts, tt, scene.from);
        group.rotation.set(q.x, q.y, 0);
        cam.position.z = 4.6 - 1.0 * q.zoom;
        pins.forEach(({ m, halo }, i) => {
          const k = smooth((tt - (pts[i].at - scene.from)) / 0.4);
          m.scale.setScalar(0.001 + k);
          halo.scale.setScalar(0.001 + k * (1 + 0.4 * Math.sin(tt * 5)));
          (halo.material as THREE.MeshBasicMaterial).opacity = k * 0.8;
        });
        arcs.forEach(({ m, count }, i) => {
          const at = pts[i + 1].at - scene.from;
          const k = smooth((tt - (at - 1.2)) / 1.2);
          m.geometry.setDrawRange(0, Math.floor((count * k) / 3) * 3);
        });
        renderer.render(sc, cam);
      },
      dispose() {
        sc.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.geometry.dispose();
            const mat = o.material as THREE.MeshStandardMaterial;
            mat.map?.dispose();
            mat.dispose();
          }
        });
        renderer.dispose();
      },
    };
    return () => app.current?.dispose();
  }, []);
  useLayoutEffect(() => app.current?.paint(t), [t]);

  // Arabic labels drawn in HTML (correct letter shapes), placed where each pin is on screen.
  cam.position.z = 4.6 - 1.0 * P.zoom;
  cam.updateMatrixWorld();
  const rot = new THREE.Euler(P.x, P.y, 0);
  return (
    <AbsoluteFill
      style={{
        opacity: lead ? Math.min(1, f / lead) : 1,
        background: 'radial-gradient(ellipse at 50% 50%, #0d1b33 0%, #03060d 70%)',
      }}
    >
      <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      {pts.map((p, i) => {
        const k = smooth((t - (p.at - scene.from)) / 0.4);
        if (k <= 0) return null;
        const v = toVec(p.lat, p.lon, 1.01).applyEuler(rot);
        if (v.z < 0.15) return null; // behind the globe
        const s = v.clone().project(cam);
        const x = ((s.x + 1) / 2) * width,
          y = ((1 - s.y) / 2) * height;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y - 74,
              transform: `translateX(-50%) scale(${0.7 + 0.3 * k})`,
              opacity: k * Math.min(1, (v.z - 0.15) * 4),
              direction: 'rtl',
              fontSize: 40,
              fontWeight: 900,
              color: p.home ? GOLD : '#fff',
              background: '#05080fcc',
              border: `1.5px solid ${p.home ? GOLD : '#ffffff55'}`,
              borderRadius: 14,
              padding: '4px 20px 8px',
              whiteSpace: 'nowrap',
              textShadow: '0 2px 10px #000',
            }}
          >
            {p.name}
          </div>
        );
      })}
    </AbsoluteFill>
  );
}
