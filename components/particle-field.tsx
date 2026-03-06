'use client'

import { useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Particle({ position, speed, offset }: { 
  position: [number, number, number]; 
  speed: number; 
  offset: number 
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime() * speed + offset
      meshRef.current.position.y = position[1] + Math.sin(t) * 0.5
      meshRef.current.position.x = position[0] + Math.cos(t * 0.5) * 0.2
    }
  })
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.03, 6, 6]} />
      <meshBasicMaterial color="#2dd4bf" transparent opacity={0.6} />
    </mesh>
  )
}

function ParticleCloud() {
  // Generate particles once
  const particles = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    position: [
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 10
    ] as [number, number, number],
    speed: 0.2 + Math.random() * 0.5,
    offset: Math.random() * Math.PI * 2
  }))
  
  return (
    <group>
      {particles.map((p) => (
        <Particle key={p.id} position={p.position} speed={p.speed} offset={p.offset} />
      ))}
    </group>
  )
}

function FloatingCube({ position, size, speed }: { 
  position: [number, number, number]; 
  size: number; 
  speed: number 
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.getElapsedTime() * speed
      meshRef.current.rotation.y = state.clock.getElapsedTime() * speed * 0.5
    }
  })
  
  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[size, size, size]} />
      <meshBasicMaterial color="#2dd4bf" wireframe transparent opacity={0.3} />
    </mesh>
  )
}

function FloatingCubes() {
  const cubes = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    position: [
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8
    ] as [number, number, number],
    size: 0.2 + Math.random() * 0.3,
    speed: 0.2 + Math.random() * 0.3
  }))
  
  return (
    <group>
      {cubes.map((cube) => (
        <FloatingCube key={cube.id} position={cube.position} size={cube.size} speed={cube.speed} />
      ))}
    </group>
  )
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null)
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.02
    }
  })
  
  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.2} />
      <ParticleCloud />
      <FloatingCubes />
    </group>
  )
}

export default function ParticleField({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  )
}
