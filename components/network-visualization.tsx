'use client'

import { useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function NetworkNode({ position, color, size, index }: { 
  position: [number, number, number]; 
  color: string; 
  size: number;
  index: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(state.clock.getElapsedTime() * 2 + index) * 0.2
      meshRef.current.scale.setScalar(scale)
    }
  })
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[size, 16, 16]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

function NetworkNodes() {
  const nodes = [
    { position: [2, 1, 0] as [number, number, number], color: '#2dd4bf', size: 0.15 },
    { position: [-2, 0.5, 1] as [number, number, number], color: '#10b981', size: 0.12 },
    { position: [1.5, -1, 1.5] as [number, number, number], color: '#2dd4bf', size: 0.18 },
    { position: [-1.5, 1.5, -1] as [number, number, number], color: '#34d399', size: 0.1 },
    { position: [0.5, -1.5, -1.5] as [number, number, number], color: '#2dd4bf', size: 0.14 },
    { position: [-0.5, 0, 2] as [number, number, number], color: '#10b981', size: 0.16 },
    { position: [2.5, -0.5, -0.5] as [number, number, number], color: '#34d399', size: 0.12 },
    { position: [-2.5, -1, 0.5] as [number, number, number], color: '#2dd4bf', size: 0.15 },
  ]
  
  return (
    <group>
      {nodes.map((node, i) => (
        <NetworkNode key={i} {...node} index={i} />
      ))}
    </group>
  )
}

function CentralHub() {
  const groupRef = useRef<THREE.Group>(null)
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.3
    }
  })
  
  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshBasicMaterial color="#2dd4bf" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshBasicMaterial color="#2dd4bf" transparent opacity={0.3} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshBasicMaterial color="#2dd4bf" transparent opacity={0.1} />
      </mesh>
    </group>
  )
}

function PulseRing({ radius, index }: { radius: number; index: number }) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(state.clock.getElapsedTime() * 2 - index * 0.5) * 0.15
      meshRef.current.scale.setScalar(scale)
    }
  })
  
  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.02, 16, 64]} />
      <meshBasicMaterial color="#2dd4bf" transparent opacity={0.15 - index * 0.02} />
    </mesh>
  )
}

function PulseRings() {
  return (
    <group>
      {[1.2, 1.8, 2.4, 3].map((radius, i) => (
        <PulseRing key={i} radius={radius} index={i} />
      ))}
    </group>
  )
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null)
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.1
    }
  })
  
  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#2dd4bf" />
      <CentralHub />
      <NetworkNodes />
      <PulseRings />
    </group>
  )
}

export default function NetworkVisualization({ className = "" }: { className?: string }) {
  return (
    <div className={`${className}`}>
      <Canvas
        camera={{ position: [0, 2, 6], fov: 50 }}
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
