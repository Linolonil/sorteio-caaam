"use client"

import { useEffect } from "react"
import confetti from "canvas-confetti"

export function ConfettiEffect() {
  useEffect(() => {
    const duration = 5 * 1000
    const animationEnd = Date.now() + duration
    
    // OAB Navy Deep, OAB Gold, Light Gold, and Pure White
    const colors = ["#0A2240", "#C5A880", "#D4AF37", "#FFFFFF", "#1E3B8B"]
    
    const defaults = { 
      startVelocity: 30, 
      spread: 360, 
      ticks: 60, 
      zIndex: 100, // Make sure it renders above other elements
      colors 
    }

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min
    }

    const interval: NodeJS.Timeout = setInterval(() => {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)

      // Emit confetti from left and right edges
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      })
    }, 250)

    return () => clearInterval(interval)
  }, [])

  return null
}
export default ConfettiEffect
