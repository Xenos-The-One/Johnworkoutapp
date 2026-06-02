import React, { useEffect, useState } from 'react'

// Flies a gif across the screen on trigger. Re-mounts on trigger change
// so the CSS animation plays fresh each time.
//
// Preloads the image on mount so the CDN has cached it by the time the user
// triggers a celebration — otherwise the gif pops in mid-flight or not at all.
export default function FlyByGif({ trigger = 0, src, alt = '' }) {
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)

  // Warm the cache as soon as the provider mounts.
  useEffect(() => {
    if (!src) return
    const pre = new Image()
    pre.src = src
  }, [src])

  useEffect(() => {
    if (!trigger) return
    setFailed(false)
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 3400)
    return () => clearTimeout(t)
  }, [trigger])

  if (!visible) return null

  // Fallback: if the gif URL 403s, render a big amber burst so the user still
  // sees *something* celebratory fly across the screen.
  if (failed) {
    return (
      <div
        key={`fallback-${trigger}`}
        aria-hidden="true"
        className="flyby-gif flex items-center justify-center"
        style={{
          width: 160,
          height: 160,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #d4a853 0%, rgba(212,168,83,0.2) 60%, transparent 80%)',
          fontSize: 80,
        }}
      >
        🎉
      </div>
    )
  }

  return (
    <img
      key={trigger}
      src={src}
      alt={alt}
      aria-hidden="true"
      className="flyby-gif"
      onError={() => setFailed(true)}
      referrerPolicy="no-referrer"
    />
  )
}
