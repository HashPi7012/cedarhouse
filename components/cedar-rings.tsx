"use client"

import { useEffect, useRef } from "react"

const RING_COUNT = 8
const POINTS_PER_RING = 72
const CENTER = 500
const MAX_LEAN_PX = 18
const LEAN_EASING = 0.04

function seeded(index: number, salt: number) {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

function ringPath(index: number) {
  const radius = 500 * (0.9 + seeded(index, 1) * 0.1)
  const phaseA = seeded(index, 2) * Math.PI * 2
  const phaseB = seeded(index, 3) * Math.PI * 2

  const points = Array.from({ length: POINTS_PER_RING }, (_, i) => {
    const theta = (i / POINTS_PER_RING) * Math.PI * 2
    const r = radius * (1 + 0.018 * Math.sin(3 * theta + phaseA) + 0.011 * Math.sin(7 * theta + phaseB))
    return [CENTER + r * Math.cos(theta), CENTER + r * Math.sin(theta)] as const
  })

  const f = (n: number) => n.toFixed(1)
  const at = (i: number) => points[(i + POINTS_PER_RING) % POINTS_PER_RING]

  let d = `M${f(points[0][0])} ${f(points[0][1])}`
  for (let i = 0; i < POINTS_PER_RING; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += `C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`
  }
  return `${d}Z`
}

const STATIC_SCALES = [0.18, 0.34, 0.52, 0.72, 0.94]
const STATIC_OPACITIES = [0.8, 0.7, 0.55, 0.4, 0.25]

const RINGS = Array.from({ length: RING_COUNT }, (_, index) => ({
  index,
  d: ringPath(index),
  staticScale: STATIC_SCALES[index] ?? 1,
  staticOpacity: STATIC_OPACITIES[index] ?? 0,
}))

export function CedarRings() {
  const layerRef = useRef<HTMLDivElement>(null)
  const leanRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    const lean = leanRef.current
    if (!layer || !lean) return

    let inView = true
    let frame = 0
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }

    const canLean =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const tick = () => {
      current.x += (target.x - current.x) * LEAN_EASING
      current.y += (target.y - current.y) * LEAN_EASING
      lean.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`
      frame = inView ? requestAnimationFrame(tick) : 0
    }

    const onPointerMove = (event: PointerEvent) => {
      target.x = ((event.clientX / window.innerWidth) * 2 - 1) * MAX_LEAN_PX
      target.y = ((event.clientY / window.innerHeight) * 2 - 1) * MAX_LEAN_PX
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      layer.toggleAttribute("data-paused", !inView)
      if (canLean && inView && !frame) frame = requestAnimationFrame(tick)
    })
    observer.observe(layer)

    if (canLean) {
      window.addEventListener("pointermove", onPointerMove, { passive: true })
      frame = requestAnimationFrame(tick)
    }

    return () => {
      observer.disconnect()
      window.removeEventListener("pointermove", onPointerMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="cedar-layer pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(150vh,72rem)] overflow-hidden"
    >
      <div className="absolute top-[16%] left-1/2 aspect-square w-[56rem] -translate-x-1/2 -translate-y-1/2 md:w-[72rem] lg:top-[42%] lg:left-[65%] lg:w-[84rem]">
        <div ref={leanRef} className="cedar-edge size-full will-change-transform">
          <svg viewBox="0 0 1000 1000" className="size-full overflow-visible" fill="none">
            <defs>
              <radialGradient id="cedar-seed-wash">
                <stop offset="0%" stopColor="var(--sage)" stopOpacity="0.06" />
                <stop offset="100%" stopColor="var(--sage)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="cedar-breath">
              <circle className="cedar-seed" cx={CENTER} cy={CENTER} r={260} fill="url(#cedar-seed-wash)" />
              {RINGS.map((ring) => (
                <g
                  key={ring.index}
                  className="cedar-ring"
                  style={
                    {
                      animationDelay: `${-ring.index * 3}s`,
                      "--static-scale": ring.staticScale,
                      "--static-opacity": ring.staticOpacity,
                    } as React.CSSProperties
                  }
                >
                  <path
                    d={ring.d}
                    stroke="var(--sage)"
                    strokeOpacity={0.16}
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}
