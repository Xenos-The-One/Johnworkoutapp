// src/design/tokens.js
//
// Design-token source of truth. Maps semantic names → concrete values so
// existing Tailwind classes can be audited against a finite scale. The
// goal of the senior-designer pass: every spacing/radius/typography choice
// in the app should resolve to one of these tokens.
//
// Today this file documents the intended scale. Components that are still
// using raw Tailwind utilities are progressively being migrated.

export const spacing = {
  '0': '0px',
  '1': '4px',
  '2': '8px',
  '3': '12px',
  '4': '16px',
  '6': '24px',
  '8': '32px',
  '12': '48px',
  '16': '64px',
  '24': '96px',
  '32': '128px',
  '48': '192px',
  '64': '256px',
}

export const radius = {
  sm: '6px',
  md: '10px',
  lg: '14px',
  xl: '20px',
  '2xl': '28px',
  pill: '9999px',
}

export const typography = {
  display: { size: '36px', lineHeight: '40px', font: 'Fraunces, serif', weight: 600 },
  h1:      { size: '28px', lineHeight: '34px', font: 'Fraunces, serif', weight: 600 },
  h2:      { size: '22px', lineHeight: '28px', font: 'Fraunces, serif', weight: 600 },
  h3:      { size: '18px', lineHeight: '24px', font: 'DM Sans, sans-serif', weight: 600 },
  body:    { size: '15px', lineHeight: '22px', font: 'DM Sans, sans-serif', weight: 400 },
  label:   { size: '13px', lineHeight: '18px', font: 'DM Sans, sans-serif', weight: 500 },
  caption: { size: '11px', lineHeight: '15px', font: 'DM Sans, sans-serif', weight: 400 },
}

// Surfaces — 5-step ladder for the warm-dark theme. Replaces the ad-hoc
// charcoal-700/800/900 mix.
export const surfaces = {
  base:    '#0a0a0a',
  raised:  '#141414',
  raised2: '#1a1a1a',
  sunken:  '#050505',
  overlay: 'rgba(255,255,255,0.04)',
}

// Elevation — warm-tinted soft shadows that match the amber accent.
export const elevation = {
  flat:    'none',
  low:     '0 1px 2px rgba(0,0,0,0.4)',
  med:     '0 4px 12px rgba(0,0,0,0.35)',
  high:    '0 8px 24px rgba(0,0,0,0.45)',
  overlay: '0 16px 40px rgba(0,0,0,0.55)',
}

// Motion — 3 durations × 4 easings. Use `tap-press` for every interactive
// surface (scale 0.97 on active, 100ms).
export const motion = {
  easings: {
    out:    'cubic-bezier(0.22, 1, 0.36, 1)',
    inOut:  'cubic-bezier(0.65, 0, 0.35, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    linear: 'linear',
  },
  durations: {
    fast: '120ms',
    base: '220ms',
    slow: '400ms',
  },
  tapPress: 'transform 100ms cubic-bezier(0.22, 1, 0.36, 1)',
}

// Semantic accents — keep the existing amber as the primary hero color and
// add a small semantic set for status/feedback.
export const accents = {
  primary: '#d4a853', // amber
  success: '#22c55e',
  warning: '#f59e0b',
  danger:  '#ef4444',
  info:    '#6366f1',
}
