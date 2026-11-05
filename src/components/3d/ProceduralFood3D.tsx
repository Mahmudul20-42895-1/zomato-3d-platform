'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ModelProps {
  modelKey: 'burger' | 'pizza' | 'ramen' | 'donut' | string;
  isHovered?: boolean;
}

// ----------------------------------------
// 1. PROCEDURAL 3D BURGER
// ----------------------------------------
export function Burger3D({ isHovered }: { isHovered?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.6;
      const targetY = isHovered ? Math.sin(state.clock.elapsedTime * 3) * 0.15 + 0.1 : Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
  });

  return (
    <group ref={groupRef} scale={[1.1, 1.1, 1.1]} position={[0, -0.2, 0]}>
      {/* Top Brioche Bun */}
      <mesh position={[0, 0.65, 0]}>
        <sphereGeometry args={[1.2, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#D97706" roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Sesame Seeds */}
      {[...Array(16)].map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const radius = 0.5 + (i % 3) * 0.25;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = 0.65 + Math.sqrt(Math.max(0, 1.2 * 1.2 - radius * radius)) * 0.9;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[0.2, angle, 0.2]}>
            <boxGeometry args={[0.04, 0.02, 0.08]} />
            <meshStandardMaterial color="#FEF3C7" roughness={0.4} />
          </mesh>
        );
      })}

      {/* Lettuce Leaves */}
      <mesh position={[0, 0.5, 0]} rotation={[0.05, 0, 0]}>
        <cylinderGeometry args={[1.35, 1.3, 0.08, 16]} />
        <meshStandardMaterial color="#22C55E" roughness={0.8} />
      </mesh>

      {/* Ripe Tomato Slices */}
      <mesh position={[-0.35, 0.42, 0.15]}>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 20]} />
        <meshStandardMaterial color="#EF4444" roughness={0.3} />
      </mesh>
      <mesh position={[0.35, 0.42, -0.15]}>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 20]} />
        <meshStandardMaterial color="#EF4444" roughness={0.3} />
      </mesh>

      {/* Melted Cheddar Cheese Layer (draping) */}
      <mesh position={[0, 0.32, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[1.7, 0.06, 1.7]} />
        <meshStandardMaterial color="#FBBF24" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Juicy Prime Angus Beef Patty */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[1.25, 1.25, 0.32, 28]} />
        <meshStandardMaterial color="#451A03" roughness={0.9} />
      </mesh>

      {/* Bottom Brioche Bun */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[1.15, 1.1, 0.3, 28]} />
        <meshStandardMaterial color="#B45309" roughness={0.6} />
      </mesh>
    </group>
  );
}

// ----------------------------------------
// 2. PROCEDURAL 3D PIZZA
// ----------------------------------------
export function Pizza3D({ isHovered }: { isHovered?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
      const targetY = isHovered ? Math.sin(state.clock.elapsedTime * 2.5) * 0.15 : Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
  });

  return (
    <group ref={groupRef} scale={[1.1, 1.1, 1.1]} rotation={[0.4, 0, 0]} position={[0, -0.1, 0]}>
      {/* Charred Woodfired Crust Rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.35, 0.22, 16, 36]} />
        <meshStandardMaterial color="#B45309" roughness={0.7} />
      </mesh>

      {/* Tomato Sauce & Melted Mozzarella Base */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[1.35, 1.35, 0.1, 32]} />
        <meshStandardMaterial color="#FEF3C7" roughness={0.4} />
      </mesh>

      {/* Pepperoni Slices */}
      {[...Array(7)].map((_, i) => {
        const angle = (i / 7) * Math.PI * 2;
        const radius = 0.7 + (i % 2) * 0.35;
        return (
          <mesh key={i} position={[Math.cos(angle) * radius, 0.1, Math.sin(angle) * radius]} rotation={[0, angle, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.03, 16]} />
            <meshStandardMaterial color="#991B1B" roughness={0.5} />
          </mesh>
        );
      })}

      {/* Fresh Green Basil Leaves */}
      {[...Array(5)].map((_, i) => {
        const angle = (i / 5) * Math.PI * 2 + 0.4;
        const radius = 0.55;
        return (
          <mesh key={`b-${i}`} position={[Math.cos(angle) * radius, 0.11, Math.sin(angle) * radius]} rotation={[0.1, angle, 0.2]}>
            <boxGeometry args={[0.2, 0.02, 0.12]} />
            <meshStandardMaterial color="#16A34A" roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}

// ----------------------------------------
// 3. PROCEDURAL 3D RAMEN
// ----------------------------------------
export function Ramen3D({ isHovered }: { isHovered?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.55;
      const targetY = isHovered ? Math.sin(state.clock.elapsedTime * 2.5) * 0.15 : Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
  });

  return (
    <group ref={groupRef} scale={[1.1, 1.1, 1.1]} position={[0, -0.3, 0]}>
      {/* Ceramic Glazed Dark Bowl */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[1.4, 0.75, 0.95, 32, 1, true]} />
        <meshStandardMaterial color="#1E293B" roughness={0.2} metalness={0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* Bowl Base Foot */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.75, 0.8, 0.15, 32]} />
        <meshStandardMaterial color="#0F172A" roughness={0.3} metalness={0.3} />
      </mesh>

      {/* Tonkotsu Rich Amber Broth */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[1.32, 1.32, 0.05, 32]} />
        <meshStandardMaterial color="#D97706" roughness={0.1} metalness={0.2} transparent opacity={0.9} />
      </mesh>

      {/* Noodles Nest */}
      <mesh position={[-0.1, 0.65, 0]}>
        <torusGeometry args={[0.6, 0.15, 12, 24]} />
        <meshStandardMaterial color="#FDE047" roughness={0.5} />
      </mesh>

      {/* Chashu Pork Belly Slice */}
      <mesh position={[0.4, 0.68, -0.2]} rotation={[0.1, 0.4, 0]}>
        <boxGeometry args={[0.7, 0.08, 0.4]} />
        <meshStandardMaterial color="#FCA5A5" roughness={0.7} />
      </mesh>

      {/* Half Soft-Boiled Nitamago Egg */}
      <group position={[-0.4, 0.68, 0.2]} rotation={[0.2, -0.3, 0]}>
        {/* Egg White */}
        <mesh>
          <sphereGeometry args={[0.3, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
        </mesh>
        {/* Glowing Soft Yolk */}
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.18, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#EA580C" roughness={0.2} />
        </mesh>
      </group>

      {/* Green Scallion Bits */}
      {[...Array(8)].map((_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 0.8, 0.69, (Math.random() - 0.5) * 0.8]}>
          <cylinderGeometry args={[0.04, 0.04, 0.05, 8]} />
          <meshStandardMaterial color="#15803D" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// ----------------------------------------
// 4. PROCEDURAL 3D DONUT
// ----------------------------------------
export function Donut3D({ isHovered }: { isHovered?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.x += delta * 0.4;
      groupRef.current.rotation.y += delta * 0.6;
      const targetY = isHovered ? Math.sin(state.clock.elapsedTime * 2.5) * 0.15 : Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
  });

  return (
    <group ref={groupRef} scale={[1.2, 1.2, 1.2]}>
      {/* Golden Fried Dough Ring */}
      <mesh>
        <torusGeometry args={[1.0, 0.45, 24, 48]} />
        <meshStandardMaterial color="#D97706" roughness={0.6} />
      </mesh>

      {/* Holographic Galaxy Glaze */}
      <mesh scale={[1.01, 1.01, 1.05]}>
        <torusGeometry args={[1.0, 0.45, 24, 48, Math.PI * 1.5]} />
        <meshStandardMaterial
          color="#9333EA"
          roughness={0.15}
          metalness={0.6}
          emissive="#4C1D95"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Colorful Floating Candy Sprinkles */}
      {[...Array(18)].map((_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const colors = ['#F43F5E', '#38BDF8', '#FACC15', '#4ADE80', '#FFFFFF'];
        const col = colors[i % colors.length];
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 1.05, Math.sin(angle) * 1.05, 0.45 + (i % 2) * 0.05]}
            rotation={[Math.random(), Math.random(), angle]}
          >
            <cylinderGeometry args={[0.03, 0.03, 0.14, 8]} />
            <meshStandardMaterial color={col} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

// ----------------------------------------
// 5. MASTER FOOD 3D SWITCHER
// ----------------------------------------
export default function ProceduralFood3D({ modelKey, isHovered }: ModelProps) {
  switch (modelKey) {
    case 'burger':
      return <Burger3D isHovered={isHovered} />;
    case 'pizza':
      return <Pizza3D isHovered={isHovered} />;
    case 'ramen':
      return <Ramen3D isHovered={isHovered} />;
    case 'donut':
      return <Donut3D isHovered={isHovered} />;
    default:
      return <Burger3D isHovered={isHovered} />;
  }
}
