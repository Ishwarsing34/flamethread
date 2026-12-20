"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 1400;

// A thread of points spiralling upward and fraying into embers.
function makeDot() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d");
  g.beginPath();
  g.arc(16, 16, 14, 0, Math.PI * 2);
  g.fillStyle = "#fff";
  g.fill();
  return new THREE.CanvasTexture(c);
}

function Thread({ pointer, x = 0, scale = 1, seed = 0 }) {
  const points = useRef();
  const dot = useMemo(() => makeDot(), []);
  const base = useMemo(() => {
    const arr = new Float32Array(COUNT * 4); // angle, height(0..1), radius jitter, speed
    for (let i = 0; i < COUNT; i++) {
      arr[i * 4] = Math.random() * Math.PI * 2;
      arr[i * 4 + 1] = Math.random();
      arr[i * 4 + 2] = Math.random();
      arr[i * 4 + 3] = 0.15 + Math.random() * 0.35;
    }
    return arr;
  }, []);
  const positions = useMemo(() => new Float32Array(COUNT * 3), []);
  const colors = useMemo(() => {
    const c = new Float32Array(COUNT * 3);
    const ink = new THREE.Color("#141414");
    const flame = new THREE.Color("#ff4b1f");
    const tmp = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      tmp.copy(ink).lerp(flame, Math.pow(Math.random(), 1.6));
      c.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    return c;
  }, []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    for (let i = 0; i < COUNT; i++) {
      base[i * 4 + 1] += dt * base[i * 4 + 3] * 0.18;
      if (base[i * 4 + 1] > 1) base[i * 4 + 1] -= 1;
      const h = base[i * 4 + 1];
      const a = base[i * 4] + (t + seed) * 0.35 + h * 5.5;
      // flame silhouette: wide belly low, narrowing to a tip
      const envelope = Math.sin(Math.PI * Math.pow(h, 0.7)) * (1 - h * 0.35);
      const r = (0.35 + base[i * 4 + 2] * 0.9) * envelope * 1.6;
      positions[i * 3] = Math.cos(a) * r + Math.sin(t * 0.8 + h * 6) * 0.08 * h;
      positions[i * 3 + 1] = h * 5 - 2.5;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    points.current.geometry.attributes.position.needsUpdate = true;
    // ease toward pointer
    const g = points.current;
    g.rotation.y += (pointer.current.x * 0.6 - g.rotation.y) * 0.04;
    g.rotation.x += (-pointer.current.y * 0.25 - g.rotation.x) * 0.04;
  });

  return (
    <points ref={points} position={[x, 0, 0]} scale={scale}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} map={dot} alphaTest={0.2} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} />
    </points>
  );
}

// One thread each side of the headline on wide screens, a faint centred one otherwise.
function Scene({ pointer }) {
  const { size } = useThree();
  const wide = size.width >= 1100;
  if (wide) {
    return (
      <>
        <Thread pointer={pointer} x={-3.7} scale={0.72} seed={0} />
        <Thread pointer={pointer} x={3.7} scale={0.72} seed={3} />
      </>
    );
  }
  return <Thread pointer={pointer} x={0} scale={0.8} seed={0} />;
}

export default function EmberField() {
  const pointer = useRef({ x: 0, y: 0 });
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const io = new IntersectionObserver(([en]) => setVisible(en.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    return () => {
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        frameloop={visible ? "always" : "never"}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      >
        <Scene pointer={pointer} />
      </Canvas>
    </div>
  );
}
