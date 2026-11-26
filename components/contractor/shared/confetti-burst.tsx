'use client'

import { useMemo } from 'react'

const COLORS = ['#5138d9', '#d6a64f', '#149b70', '#182343', '#f3dca8']

/** A one-shot CSS confetti burst from the top-centre of its parent. Purely decorative. */
export function ConfettiBurst({ pieces = 44 }: { pieces?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = (Math.PI * 2 * i) / pieces + (i % 3) * 0.2
        const dist = 120 + ((i * 37) % 140)
        return {
          dx: `${Math.round(Math.cos(angle) * dist)}px`,
          dy: `${Math.round(Math.sin(angle) * dist + 160)}px`,
          rot: `${(i * 67) % 720}deg`,
          delay: `${(i % 6) * 30}ms`,
          color: COLORS[i % COLORS.length],
          w: i % 2 ? 6 : 9,
          h: i % 2 ? 12 : 6,
        }
      }),
    [pieces],
  )

  return (
    <div className="pointer-events-none absolute inset-x-0 top-10 flex justify-center" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-[2px]"
          style={
            {
              width: b.w,
              height: b.h,
              background: b.color,
              '--dx': b.dx,
              '--dy': b.dy,
              '--rot': b.rot,
              animation: `rc-confetti 1400ms cubic-bezier(0.2, 0.7, 0.3, 1) ${b.delay} both`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
