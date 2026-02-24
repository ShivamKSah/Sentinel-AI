import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const ParticleTorso = () => {
  const ref = useRef<THREE.Points>(null);

  // Generate points in a shape roughly resembling a torso/head using math functions
  const count = 3000;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Simple cylindrical/spherical distribution to mimic a bust
      const theta = Math.random() * Math.PI * 2;
      const h = Math.random() * 4 - 2; // Height from -2 to 2
      
      let radius = 1;
      // Taper for neck/head
      if (h > 1) radius = 0.6; 
      // Shoulders
      if (h < 0.5 && h > -0.5) radius = 1.5; 
      // Chest
      if (h < -0.5) radius = 1.2;

      // Add noise
      radius += (Math.random() - 0.5) * 0.1;

      const x = radius * Math.cos(theta);
      const z = radius * Math.sin(theta);
      const y = h;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.1;
      // Breathing effect
      const scale = 1 + Math.sin(state.clock.getElapsedTime()) * 0.02;
      ref.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#06B6D4"
        size={0.015}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.6}
      />
    </Points>
  );
};

const NeuralConnectors = () => {
   const ref = useRef<THREE.Group>(null);
   
   useFrame((state) => {
       if (ref.current) {
           ref.current.rotation.y = -state.clock.getElapsedTime() * 0.05;
       }
   });

   return (
       <group ref={ref}>
           {/* Abstract lines representing neural paths */}
           {[...Array(5)].map((_, i) => (
               <mesh key={i} position={[0, (i - 2) * 0.8, 0]} rotation={[Math.random(), Math.random(), 0]}>
                   <torusGeometry args={[1.8 + i * 0.2, 0.005, 16, 100]} />
                   <meshBasicMaterial color="#10B981" transparent opacity={0.2} />
               </mesh>
           ))}
       </group>
   )
}

export const Hero3D = () => {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <fog attach="fog" args={['#050A14', 3, 10]} />
        <ambientLight intensity={0.5} />
        <ParticleTorso />
        <NeuralConnectors />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-t from-[#050A14] via-transparent to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050A14] via-transparent to-transparent z-10 pointer-events-none opacity-80" />
    </div>
  );
};