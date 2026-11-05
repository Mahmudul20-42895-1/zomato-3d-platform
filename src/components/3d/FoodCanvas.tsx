'use client';

import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import ProceduralFood3D from './ProceduralFood3D';
import * as THREE from 'three';

interface FoodCanvasProps {
  modelKey: 'burger' | 'pizza' | 'ramen' | 'donut' | string;
  className?: string;
  enableControls?: boolean;
  autoRotate?: boolean;
}

// Floating spice particles
function SpiceParticles() {
  const count = 30;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const radius = 1.8 + Math.random() * 0.9;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 2;
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      const scale = 0.03 + Math.random() * 0.05;
      dummy.scale.set(scale, scale, scale);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial color="#FFB800" emissive="#FF5E1E" emissiveIntensity={0.6} />
    </instancedMesh>
  );
}

export default function FoodCanvas({
  modelKey,
  className = 'h-64 w-full',
  enableControls = true,
}: FoodCanvasProps) {
  const [hasWebGL, setHasWebGL] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);

  if (!mounted) {
    return (
      <div className={`${className} flex items-center justify-center bg-brand-surface/40 rounded-3xl animate-pulse`}>
        <div className="w-10 h-10 border-4 border-zomato-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Fallback for non-WebGL environments
  if (!hasWebGL) {
    return (
      <div className={`${className} relative flex items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-brand-surface to-brand-card p-4 border border-brand-border/40`}>
        <div className="text-center">
          <div className="text-6xl mb-2 animate-bounce">
            {modelKey === 'burger' ? '🍔' : modelKey === 'pizza' ? '🍕' : modelKey === 'ramen' ? '🍜' : '🍩'}
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-zomato-500/20 text-zomato-400 rounded-full border border-zomato-500/30">
            Interactive 3D Ready
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${className} relative cursor-grab active:cursor-grabbing select-none`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Canvas
        camera={{ position: [0, 1.2, 3.8], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 8, 5]} intensity={2.2} castShadow />
        <directionalLight position={[-5, -2, -3]} intensity={0.8} color="#FF5E1E" />
        <pointLight position={[0, 3, 2]} intensity={1.5} color="#FFB800" />

        <Suspense fallback={null}>
          <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
            <ProceduralFood3D modelKey={modelKey} isHovered={isHovered} />
            <SpiceParticles />
          </Float>
        </Suspense>

        {enableControls && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={!isHovered}
            autoRotateSpeed={1.5}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.8}
          />
        )}
      </Canvas>

      {/* Floating 360° Touch Pill */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 pointer-events-none flex items-center gap-1.5 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-medium text-white/80 shadow-lg">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
        360° Interactive 3D Model
      </div>
    </div>
  );
}
