'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface SuccessConfettiProps {
  isVisible: boolean
  particleCount?: number
}

const colors = [
  '#10B981', // emerald
  '#3B82F6', // blue
  '#8B5CF6', // violet
  '#F59E0B', // amber
  '#EC4899', // pink
  '#06B6D4', // cyan
]

interface Particle {
  id: number
  x: number
  delay: number
  color: string
  size: number
  rotation: number
  duration: number
}

export function SuccessConfetti({ isVisible, particleCount = 50 }: SuccessConfettiProps) {
  const [particles, setParticles] = useState<Particle[]>([])
  
  useEffect(() => {
    if (isVisible) {
      const newParticles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        duration: Math.random() * 2 + 2,
      }))
      setParticles(newParticles)
      
      // Clear after animation
      const timeout = setTimeout(() => {
        setParticles([])
      }, 4000)
      
      return () => clearTimeout(timeout)
    } else {
      setParticles([])
    }
  }, [isVisible, particleCount])
  
  if (particles.length === 0) return null
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute"
          style={{
            left: `${particle.x}%`,
            top: -20,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '0%',
          }}
          initial={{
            y: -20,
            rotate: 0,
            opacity: 1,
          }}
          animate={{
            y: window.innerHeight + 100,
            rotate: particle.rotation + 720,
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

// Simpler sparkle effect for lower risk results
export function SuccessSparkle({ isVisible }: { isVisible: boolean }) {
  if (!isVisible) return null
  
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
    >
      <motion.div
        className="relative"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      >
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-2 w-2 rounded-full bg-emerald-400"
            style={{
              transformOrigin: 'center',
              left: '50%',
              top: '50%',
            }}
            initial={{ scale: 0, x: 0, y: 0 }}
            animate={{
              scale: [0, 1, 0],
              x: Math.cos((i * 45 * Math.PI) / 180) * 100,
              y: Math.sin((i * 45 * Math.PI) / 180) * 100,
            }}
            transition={{
              duration: 1.5,
              delay: i * 0.1,
              ease: 'easeOut',
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  )
}
