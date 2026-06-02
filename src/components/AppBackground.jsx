import React, { useMemo, useEffect, useState } from 'react'
import { getBiomeForStarter } from './GrowthTree'

// ─────────────────────────────────────────────────────────────
// AppBackground — biome-aware, parallax-layered atmospheric canvas
// Sits behind all content (z-index: -1) at fixed position. Reads the
// effective starter from props, resolves its biome via the existing
// `getBiomeForStarter` map, and renders 3 stacked layers:
//
//   L0  base mesh        — 3 blurred radial blobs in biome.ambient palette
//   L1  aurora drift     — 2 conic gradients tinted with biome.accentHex
//   L2  silhouette horizon — biome-specific SVG horizon at low opacity
//
// (L3 grain stays on body::before — kept as-is so the film grain still
//  reads on top of all content, separate from our background canvas.)
//
// Time-of-day modulates the base palette via a `data-tod` attribute that
// CSS hooks into for dawn/dusk/night tints. Starter swaps cross-fade
// via CSS transitions on the biome custom-property vars.
//
// Reduced-motion gate lives in index.css — all blob/aurora/silhouette
// animations are killed there so the canvas freezes gracefully.
// ─────────────────────────────────────────────────────────────

// Lighten a hex toward white by `amt` (0..1) — used in light mode so the
// same biome palettes still read on a cream background instead of muddying.
const lighten = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const mix = (c) => Math.round(c + (255 - c) * amt)
  const to2 = (c) => c.toString(16).padStart(2, '0')
  return `#${to2(mix(r))}${to2(mix(g))}${to2(mix(b))}`
}

const getTimeOfDay = () => {
  const h = new Date().getHours()
  if (h >= 5 && h < 8) return 'dawn'
  if (h >= 8 && h < 17) return 'day'
  if (h >= 17 && h < 20) return 'dusk'
  return 'night'
}

// Biome → silhouette horizon. Each is a low-opacity bottom-anchored shape
// that adds spatial depth (the Alto's / Sky: CotL parallax trick).
const SILHOUETTES = {
  emberfield: (
    // Jagged volcanic ridge
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="app-bg__silhouette-svg" aria-hidden="true">
      <path d="M0,320 L0,210 L100,135 L180,185 L280,110 L380,170 L500,90 L620,150 L740,100 L860,160 L980,115 L1100,180 L1220,105 L1340,170 L1440,140 L1440,320 Z" />
    </svg>
  ),
  tidepool: (
    // Soft tidal rocks
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="app-bg__silhouette-svg" aria-hidden="true">
      <path d="M0,320 L0,240 Q60,200 120,220 Q200,245 280,215 Q360,185 440,220 Q520,250 600,215 Q680,185 760,220 Q840,250 920,215 Q1000,185 1080,220 Q1160,250 1240,215 Q1320,185 1400,220 L1440,210 L1440,320 Z" />
    </svg>
  ),
  mossglade: (
    // Forest canopy — soft scalloped tree-top line
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="app-bg__silhouette-svg" aria-hidden="true">
      <path d="M0,320 L0,190 Q40,150 80,180 Q120,140 160,170 Q200,130 240,160 Q280,125 320,155 Q360,120 400,150 Q440,130 480,160 Q520,135 560,165 Q600,125 640,155 Q680,140 720,170 Q760,130 800,160 Q840,140 880,170 Q920,135 960,165 Q1000,125 1040,155 Q1080,140 1120,170 Q1160,130 1200,160 Q1240,140 1280,170 Q1320,150 1360,175 Q1400,160 1440,180 L1440,320 Z" />
    </svg>
  ),
  duneflight: (
    // Smooth dune crests
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="app-bg__silhouette-svg" aria-hidden="true">
      <path d="M0,320 L0,235 Q180,145 360,210 Q540,275 720,205 Q900,135 1080,205 Q1260,275 1440,210 L1440,320 Z" />
    </svg>
  ),
  aurorastratos: (
    // Floating cloud islands — multiple stacked bands
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="app-bg__silhouette-svg" aria-hidden="true">
      <path d="M0,320 L0,265 Q140,235 280,255 Q420,275 560,245 Q700,215 840,245 Q980,275 1120,245 Q1260,215 1400,250 L1440,245 L1440,320 Z M120,165 Q200,140 280,165 Q360,190 440,165 Q380,148 280,148 Q180,148 120,165 Z M880,145 Q960,120 1040,145 Q1120,170 1200,145 Q1140,128 1040,128 Q940,128 880,145 Z" />
    </svg>
  ),
}

export default function AppBackground({ starter = 'charmander', isLight = false }) {
  const biome = useMemo(() => getBiomeForStarter(starter), [starter])
  const [tod, setTod] = useState(getTimeOfDay)

  // Re-check time-of-day every 15 minutes. Pure CSS-variable swap on
  // `data-tod` — no React re-render storm, just an attribute change.
  useEffect(() => {
    const id = setInterval(() => setTod(getTimeOfDay()), 15 * 60 * 1000)
    return () => clearInterval(id)
  }, [])

  // Light-mode lifts the biome palette toward white so the same hue
  // identity reads on cream without going muddy.
  const palette = useMemo(() => {
    const { fromHex, midHex, toHex } = biome.ambient
    if (!isLight) return { from: fromHex, mid: midHex, to: toHex }
    return {
      from: lighten(fromHex, 0.55),
      mid: lighten(midHex, 0.42),
      to: lighten(toHex, 0.32),
    }
  }, [biome, isLight])

  const silhouette = SILHOUETTES[biome.id] || SILHOUETTES.mossglade

  return (
    <div
      aria-hidden="true"
      className="app-bg"
      data-tod={tod}
      data-biome={biome.id}
      data-light={isLight ? '1' : '0'}
      style={{
        '--bg-from': palette.from,
        '--bg-mid': palette.mid,
        '--bg-to': palette.to,
        '--bg-accent': biome.accentHex,
        '--bg-rim': biome.rimHex,
      }}
    >
      {/* L0 — base mesh: three large blurred radial blobs */}
      <div className="app-bg__base">
        <div className="app-bg__blob app-bg__blob--from" />
        <div className="app-bg__blob app-bg__blob--mid" />
        <div className="app-bg__blob app-bg__blob--to" />
      </div>

      {/* L1 — aurora drift: 2 slow conic gradients tinted with the biome accent */}
      <div className="app-bg__aurora">
        <div className="app-bg__aurora-layer app-bg__aurora-layer--a" />
        <div className="app-bg__aurora-layer app-bg__aurora-layer--b" />
      </div>

      {/* L2 — silhouette horizon */}
      <div className="app-bg__silhouette">
        {silhouette}
      </div>
    </div>
  )
}
