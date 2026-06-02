// Canvas-rendered PNG share card. 1080×1350 (Instagram portrait friendly).
// Prefers navigator.share with a File when available; falls back to a
// browser download. Accent color follows the user's setting.

import { format, subDays, startOfDay } from 'date-fns'

const ACCENT_RGB = {
  amber:  [212, 168, 83],
  ocean:  [86,  170, 255],
  forest: [112, 200, 120],
  sunset: [255, 138, 92],
  rose:   [240, 120, 168],
  violet: [170, 120, 250],
}

const rgb = (arr, a = 1) => `rgba(${arr[0]},${arr[1]},${arr[2]},${a})`

export async function generateShareCard({ habits, streak, settings }) {
  const W = 1080
  const H = 1350

  const accent = ACCENT_RGB[settings?.accentColor || 'amber'] || ACCENT_RGB.amber

  // Compute last-7-days completion bars + 7-day average
  const today = startOfDay(new Date())
  const last7 = []
  for (let i = 6; i >= 0; i--) {
    const d = subDays(today, i)
    const key = format(d, 'yyyy-MM-dd')
    const pct = habits?.[key]?.completionPercent || 0
    last7.push({ key, pct, label: format(d, 'EEE')[0] })
  }
  const avg = Math.round(last7.reduce((s, d) => s + d.pct, 0) / last7.length)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // Background — radial gradient from accent-tinted dark to near-black
  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.3, 100, W / 2, H * 0.5, W)
  bgGrad.addColorStop(0, rgb(accent, 0.18))
  bgGrad.addColorStop(0.5, '#161616')
  bgGrad.addColorStop(1, '#0a0a0a')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, W, H)

  // Top eyebrow
  ctx.fillStyle = rgb(accent, 0.9)
  ctx.font = '600 28px "DM Sans", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('CPPS RECOVERY TRACKER', W / 2, 120)

  // Streak headline
  ctx.fillStyle = '#f5f5f5'
  ctx.font = '700 220px "Fraunces", Georgia, serif'
  ctx.fillText(String(streak), W / 2, 420)

  ctx.fillStyle = '#a3a3a3'
  ctx.font = '400 36px "DM Sans", system-ui, sans-serif'
  ctx.fillText(streak === 1 ? 'day streak' : 'day streak', W / 2, 480)

  // Divider
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(W * 0.25, 580)
  ctx.lineTo(W * 0.75, 580)
  ctx.stroke()

  // Week average sub-headline
  ctx.fillStyle = '#e5e5e5'
  ctx.font = '700 84px "Fraunces", Georgia, serif'
  ctx.fillText(`${avg}%`, W / 2, 700)
  ctx.fillStyle = '#737373'
  ctx.font = '400 28px "DM Sans", system-ui, sans-serif'
  ctx.fillText('7-day average completion', W / 2, 745)

  // Last 7 days bar chart
  const chartTop = 870
  const chartHeight = 280
  const barAreaWidth = W * 0.62
  const barAreaLeft = (W - barAreaWidth) / 2
  const barGap = 18
  const barWidth = (barAreaWidth - barGap * (last7.length - 1)) / last7.length

  last7.forEach((d, i) => {
    const x = barAreaLeft + i * (barWidth + barGap)
    const fullH = chartHeight
    const valH = Math.max(6, (d.pct / 100) * chartHeight)

    // bg bar
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    roundRect(ctx, x, chartTop, barWidth, fullH, 12)
    ctx.fill()

    // value bar
    const valGrad = ctx.createLinearGradient(0, chartTop + fullH - valH, 0, chartTop + fullH)
    valGrad.addColorStop(0, rgb(accent, 0.95))
    valGrad.addColorStop(1, rgb(accent, 0.55))
    ctx.fillStyle = valGrad
    roundRect(ctx, x, chartTop + fullH - valH, barWidth, valH, 12)
    ctx.fill()

    // day label
    ctx.fillStyle = '#737373'
    ctx.font = '500 26px "DM Sans", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(d.label, x + barWidth / 2, chartTop + fullH + 44)
  })

  // Footer
  ctx.fillStyle = '#525252'
  ctx.font = '400 24px "DM Sans", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('cpps-tracker.vercel.app', W / 2, H - 80)

  // Bottom-right accent pill
  ctx.fillStyle = rgb(accent, 0.18)
  roundRect(ctx, W - 220, H - 140, 180, 56, 28)
  ctx.fill()
  ctx.fillStyle = rgb(accent, 1)
  ctx.font = '600 22px "DM Sans", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('keep going', W - 130, H - 104)

  // → blob
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 0.95))
  if (!blob) throw new Error('Canvas toBlob returned null')

  const filename = `cpps-streak-${format(new Date(), 'yyyy-MM-dd')}.png`
  const file = new File([blob], filename, { type: 'image/png' })

  // Try native share first (mobile)
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'CPPS streak', text: `${streak}-day streak on CPPS Tracker` })
      return { shared: true }
    } catch (e) {
      // User cancelled or share failed — fall through to download
    }
  }

  // Fallback: trigger a download
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
  return { downloaded: true }
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

export default generateShareCard
