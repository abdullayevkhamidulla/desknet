'use client'

import { useEffect, useState, useRef } from 'react'

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 })
  const [delayedPosition, setDelayedPosition] = useState({ x: -100, y: -100 })
  const [isHovering, setIsHovering] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isClicking, setIsClicking] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [isMounted, setIsMounted] = useState(false)
  const animationFrameRef = useRef<number>()

  // Smooth follow animation + rotation
  useEffect(() => {
    const animate = () => {
      setDelayedPosition(prev => ({
        x: prev.x + (position.x - prev.x) * 0.12,
        y: prev.y + (position.y - prev.y) * 0.12,
      }))
      setRotation(prev => prev + (isHovering ? 3 : 1))
      animationFrameRef.current = requestAnimationFrame(animate)
    }
    animationFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [position, isHovering])

  useEffect(() => {
    setIsMounted(true)
    
    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })
      setIsVisible(true)
    }

    const handleMouseEnter = () => setIsVisible(true)
    const handleMouseLeave = () => setIsVisible(false)
    const handleMouseDown = () => setIsClicking(true)
    const handleMouseUp = () => setIsClicking(false)

    const handleHoverStart = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.closest('a') ||
        target.closest('button') ||
        target.closest('[role="button"]') ||
        target.closest('select') ||
        target.classList.contains('cursor-pointer') ||
        target.closest('.cursor-pointer') ||
        target.closest('input') ||
        target.closest('textarea')
      ) {
        setIsHovering(true)
      } else {
        setIsHovering(false)
      }
    }

    window.addEventListener('mousemove', updatePosition)
    window.addEventListener('mousemove', handleHoverStart)
    document.addEventListener('mouseenter', handleMouseEnter)
    document.addEventListener('mouseleave', handleMouseLeave)
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', updatePosition)
      window.removeEventListener('mousemove', handleHoverStart)
      document.removeEventListener('mouseenter', handleMouseEnter)
      document.removeEventListener('mouseleave', handleMouseLeave)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  if (!isMounted) return null
  if (typeof window !== 'undefined' && 'ontouchstart' in window) return null

  const size = isHovering ? 32 : isClicking ? 20 : 26
  const innerSize = isHovering ? 5 : isClicking ? 8 : 4

  return (
    <>
      {/* Tech Crosshair / Targeting System */}
      <div
        className="fixed pointer-events-none z-[9999]"
        style={{
          left: delayedPosition.x,
          top: delayedPosition.y,
          transform: 'translate(-50%, -50%)',
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 0.3s ease',
        }}
      >
        {/* Outer rotating hexagon frame */}
        <svg
          width={size + 18}
          height={size + 18}
          viewBox="0 0 100 100"
          className="absolute"
          style={{
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
            transition: 'width 0.3s ease, height 0.3s ease',
          }}
        >
          {/* Hexagon outline */}
          <polygon
            points="50,5 90,27.5 90,72.5 50,95 10,72.5 10,27.5"
            fill="none"
            stroke={isHovering ? '#2dd4bf' : 'rgba(255,255,255,0.4)'}
            strokeWidth="1"
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Corner brackets */}
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <g key={angle} transform={`rotate(${angle}, 50, 50)`}>
              <line
                x1="50" y1="8" x2="50" y2="15"
                stroke={isHovering ? '#2dd4bf' : 'rgba(255,255,255,0.6)'}
                strokeWidth="2"
                style={{ transition: 'stroke 0.3s ease' }}
              />
            </g>
          ))}
        </svg>

        {/* Inner rotating ring with data points */}
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="absolute"
          style={{
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${-rotation * 1.5}deg)`,
            transition: 'width 0.3s ease, height 0.3s ease',
          }}
        >
          {/* Dashed circle */}
          <circle
            cx="50"
            cy="50"
            r="35"
            fill="none"
            stroke={isHovering ? '#2dd4bf' : 'rgba(255,255,255,0.3)'}
            strokeWidth="1"
            strokeDasharray="8 4"
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Data nodes */}
          {[0, 90, 180, 270].map((angle) => (
            <circle
              key={angle}
              cx={50 + 35 * Math.cos((angle * Math.PI) / 180)}
              cy={50 + 35 * Math.sin((angle * Math.PI) / 180)}
              r={isHovering ? 4 : 2}
              fill={isHovering ? '#2dd4bf' : 'white'}
              style={{ transition: 'all 0.3s ease' }}
            />
          ))}
        </svg>

        {/* Scanning line effect on hover */}
        {isHovering && (
          <div
            className="absolute"
            style={{
              left: '50%',
              top: '50%',
              width: size - 10,
              height: 2,
              background: 'linear-gradient(90deg, transparent, #2dd4bf, transparent)',
              transform: 'translate(-50%, -50%)',
              animation: 'scanLine 1.5s ease-in-out infinite',
            }}
          />
        )}

        {/* Corner targeting brackets */}
        <svg
          width={size + 12}
          height={size + 12}
          viewBox="0 0 100 100"
          className="absolute"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          {/* Top-left bracket */}
          <path
            d="M 15 30 L 15 15 L 30 15"
            fill="none"
            stroke={isHovering ? '#2dd4bf' : 'rgba(255,255,255,0.7)'}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Top-right bracket */}
          <path
            d="M 70 15 L 85 15 L 85 30"
            fill="none"
            stroke={isHovering ? '#2dd4bf' : 'rgba(255,255,255,0.7)'}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Bottom-right bracket */}
          <path
            d="M 85 70 L 85 85 L 70 85"
            fill="none"
            stroke={isHovering ? '#2dd4bf' : 'rgba(255,255,255,0.7)'}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Bottom-left bracket */}
          <path
            d="M 30 85 L 15 85 L 15 70"
            fill="none"
            stroke={isHovering ? '#2dd4bf' : 'rgba(255,255,255,0.7)'}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ transition: 'stroke 0.3s ease' }}
          />
        </svg>

        {/* Glow effect */}
        <div
          className="absolute rounded-full"
          style={{
            width: size + 24,
            height: size + 24,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            background: isHovering 
              ? 'radial-gradient(circle, rgba(45, 212, 191, 0.2) 0%, transparent 60%)'
              : 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 60%)',
            transition: 'all 0.3s ease',
            filter: 'blur(4px)',
          }}
        />
      </div>
      
      {/* Center targeting dot */}
      <div
        className="fixed pointer-events-none z-[10000]"
        style={{
          left: position.x,
          top: position.y,
          transform: 'translate(-50%, -50%)',
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 0.2s ease',
        }}
      >
        {/* Crosshair lines */}
        <div
          className="absolute"
          style={{
            width: isHovering ? 14 : 8,
            height: 1,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            background: isHovering 
              ? 'linear-gradient(90deg, transparent, #2dd4bf, transparent)'
              : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)',
            transition: 'all 0.2s ease',
          }}
        />
        <div
          className="absolute"
          style={{
            width: 1,
            height: isHovering ? 14 : 8,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            background: isHovering 
              ? 'linear-gradient(180deg, transparent, #2dd4bf, transparent)'
              : 'linear-gradient(180deg, transparent, rgba(255,255,255,0.8), transparent)',
            transition: 'all 0.2s ease',
          }}
        />
        {/* Center dot */}
        <div
          className="rounded-full"
          style={{
            width: innerSize,
            height: innerSize,
            background: isHovering 
              ? '#2dd4bf'
              : 'white',
            transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            boxShadow: isHovering
              ? '0 0 10px #2dd4bf, 0 0 20px rgba(45, 212, 191, 0.5)'
              : '0 0 6px rgba(255, 255, 255, 0.8)',
          }}
        />
        {/* Click pulse effect */}
        {isClicking && (
          <>
            <div
              className="absolute rounded-full"
              style={{
                width: 28,
                height: 28,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                border: '1.5px solid #2dd4bf',
                animation: 'clickPulse 0.4s ease-out forwards',
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                width: 18,
                height: 18,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                border: '1px solid #2dd4bf',
                animation: 'clickPulse 0.4s ease-out 0.1s forwards',
              }}
            />
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes scanLine {
          0%, 100% { transform: translate(-50%, -50%) translateY(-10px); opacity: 0; }
          50% { transform: translate(-50%, -50%) translateY(10px); opacity: 1; }
        }
        @keyframes clickPulse {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
        }
      `}</style>
    </>
  )
}
