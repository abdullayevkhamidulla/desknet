'use client'

import { useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function FloatingDot({ position, speed, offset }: { 
  position: [number, number, number]; 
  speed: number; 
  offset: number 
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime() * speed + offset
      meshRef.current.position.y = position[1] + Math.sin(t) * 0.3
      const scale = 1 + Math.sin(t * 2) * 0.2
      meshRef.current.scale.setScalar(scale)
    }
  })
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.03, 8, 8]} />
      <meshBasicMaterial color="#2dd4bf" transparent opacity={0.6} />
    </mesh>
  )
}

function FloatingDots() {
  const dots = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    position: [
      (Math.random() - 0.5) * 15,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 10
    ] as [number, number, number],
    speed: 0.3 + Math.random() * 0.5,
    offset: Math.random() * Math.PI * 2
  }))
  
  return (
    <group>
      {dots.map((dot) => (
        <FloatingDot key={dot.id} position={dot.position} speed={dot.speed} offset={dot.offset} />
      ))}
    </group>
  )
}

function OrbitRing({ radius, index }: { radius: number; index: number }) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = state.clock.getElapsedTime() * (0.05 + index * 0.02) * (index % 2 === 0 ? 1 : -1)
    }
  })
  
  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2 + index * 0.15, 0, 0]}>
      <torusGeometry args={[radius, 0.01, 8, 64]} />
      <meshBasicMaterial color="#2dd4bf" transparent opacity={0.1 - index * 0.015} />
    </mesh>
  )
}

function OrbitRings() {
  return (
    <group>
      {[2, 2.5, 3, 3.5].map((radius, i) => (
        <OrbitRing key={i} radius={radius} index={i} />
      ))}
    </group>
  )
}

function HexTile({ x, z, delay }: { x: number; z: number; delay: number }) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.5 + delay) * 0.1
    }
  })
  
  return (
    <mesh ref={meshRef} position={[x, 0, z]}>
      <cylinderGeometry args={[0.3, 0.3, 0.03, 6]} />
      <meshBasicMaterial color="#2dd4bf" wireframe transparent opacity={0.08} />
    </mesh>
  )
}

function HexGrid() {
  const hexes = Array.from({ length: 50 }, (_, i) => {
    const row = Math.floor(i / 10) - 2.5
    const col = (i % 10) - 5
    return {
      id: i,
      x: col * 1.2 + (row % 2 === 0 ? 0 : 0.6),
      z: row * 1.1,
      delay: Math.random() * Math.PI * 2
    }
  })
  
  return (
    <group rotation={[-Math.PI / 4, 0, 0]} position={[0, -3, 0]}>
      {hexes.map((hex) => (
        <HexTile key={hex.id} x={hex.x} z={hex.z} delay={hex.delay} />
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
      <ambientLight intensity={0.1} />
      <FloatingDots />
      <OrbitRings />
      <HexGrid />
    </group>
  )
}

export default function TechBackground3D({ className = "", opacity = 0.5 }: { className?: string; opacity?: number }) {
  return (
    <div className={`absolute inset-0 ${className}`} style={{ opacity }}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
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
