import React from 'react'
import { cn } from '@/lib/utils'

interface MarqueeProps {
  children: React.ReactNode
  reverse?: boolean
  duration?: number
  className?: string
}

/** Infinite horizontal strip. Content is rendered twice for a seamless loop. */
export function Marquee({ children, reverse, duration = 40, className }: MarqueeProps) {
  return (
    <div
      className={cn('marquee', reverse && 'marquee-reverse', className)}
      style={{ ['--marquee-duration' as string]: `${duration}s` }}
    >
      <div className="marquee-track">
        <div className="flex shrink-0 items-center gap-3 pr-3">{children}</div>
        <div className="flex shrink-0 items-center gap-3 pr-3" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}
