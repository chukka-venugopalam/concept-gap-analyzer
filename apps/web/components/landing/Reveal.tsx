'use client'

import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type Dir = 'up' | 'left' | 'right' | 'none'

interface RevealProps {
  children: React.ReactNode
  dir?: Dir
  delay?: number
  className?: string
}

const OFFSET: Record<Dir, { x: number; y: number }> = {
  up: { x: 0, y: 24 },
  left: { x: -48, y: 0 },
  right: { x: 48, y: 0 },
  none: { x: 0, y: 0 },
}

/** Slide/fade in once when scrolled into view. Transform + opacity only. */
export function Reveal({ children, dir = 'up', delay = 0, className }: RevealProps) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  const o = OFFSET[dir]
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: o.x, y: o.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
