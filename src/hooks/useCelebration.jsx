import React, { createContext, useContext, useState, useCallback } from 'react'
import Confetti from '../components/Confetti'
import FlyByGif from '../components/FlyByGif'

const CelebrationContext = createContext({ celebrate: () => {} })

// Canonical giphy CDN URL — the signed "v1.Y2lkPT…" form from search results
// often 403s when hotlinked; the clean /media/<id>/giphy.gif path is stable.
const FLYBY_GIF = 'https://media.giphy.com/media/ReaBkv2sLr9SQWrvii/giphy.gif'

export const CelebrationProvider = ({ children }) => {
  const [confettiTrigger, setConfettiTrigger] = useState(0)
  const [flybyTrigger, setFlybyTrigger] = useState(0)

  const celebrate = useCallback((opts = {}) => {
    const { confetti = true, flyby = true } = opts
    if (confetti) setConfettiTrigger(t => t + 1)
    if (flyby) setFlybyTrigger(t => t + 1)
  }, [])

  return (
    <CelebrationContext.Provider value={{ celebrate }}>
      {children}
      <Confetti trigger={confettiTrigger} />
      <FlyByGif trigger={flybyTrigger} src={FLYBY_GIF} alt="celebration" />
    </CelebrationContext.Provider>
  )
}

export const useCelebration = () => useContext(CelebrationContext)
