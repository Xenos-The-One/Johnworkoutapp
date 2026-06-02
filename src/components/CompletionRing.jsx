import React, { useEffect, useState } from 'react'

export default function CompletionRing({ percent, size }) {
  const [showCelebration, setShowCelebration] = useState(false)
  const [prevPercent, setPrevPercent] = useState(percent)
  const radius = size ? size / 2 : 54
  const stroke = size ? Math.max(3, size / 18) : 6
  const normalizedRadius = radius - stroke / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const strokeDashoffset = circumference - (percent / 100) * circumference
  const isComplete = percent >= 100

  useEffect(() => {
    if (percent >= 100 && prevPercent < 100) {
      setShowCelebration(true)
      setTimeout(() => setShowCelebration(false), 2000)
    }
    setPrevPercent(percent)
  }, [percent])

  return (
    <div className="relative flex items-center justify-center">
      <svg
        height={radius * 2}
        width={radius * 2}
        className={`transform -rotate-90 ${isComplete ? 'ring-pulse' : ''}`}
      >
        <circle
          stroke="#2e2e2e"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="rgb(var(--accent-rgb))"
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-out' }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`${size && size <= 48 ? 'text-xs' : 'text-2xl'} font-heading font-bold ${isComplete ? 'text-amber' : 'text-gray-200'}`}>
          {percent}%
        </span>
        {(!size || size > 48) && <span className="text-[10px] text-gray-500 uppercase tracking-widest">complete</span>}
      </div>
      {showCelebration && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-amber"
              style={{
                animation: 'celebrationBurst 0.8s ease-out forwards',
                animationDelay: `${i * 0.05}s`,
                transform: `rotate(${i * 45}deg) translateY(-30px)`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
