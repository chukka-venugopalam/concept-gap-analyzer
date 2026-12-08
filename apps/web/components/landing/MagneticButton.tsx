'use client'

import React from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { cn } from '@/lib/utils'

interface MagneticButtonProps {
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

/** Primary Signal CTA that leans toward the cursor (max 6px). */
export function MagneticButton({ children, onClick, className }: MagneticButtonProps) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 220, damping: 18 })
  const y = useSpring(my, { stiffness: 220, damping: 18 })

  const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    mx.set(Math.max(-6, Math.min(6, dx * 0.12)))
    my.set(Math.max(-6, Math.min(6, dy * 0.2)))
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x, y }}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      className={cn(
        'bg-accent text-on-accent font-display font-semibold text-base px-8 py-4 rounded-full',
        'shadow-accent cursor-pointer transition-shadow hover:shadow-[0_0_44px_rgba(198,244,50,0.35)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        className
      )}
    >
      {children}
    </motion.button>
  )
}
