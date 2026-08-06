"use client"

import React from "react"
import { AnimatePresence } from "framer-motion"
import dynamic from "next/dynamic"
import { ThemeToggle } from "@/components/ThemeToggle"
import { useLottery } from "@/hooks/useLottery"
import { ConfigurationScreen } from "@/components/lottery/ConfigurationScreen"
import { DrawingScreen } from "@/components/lottery/DrawingScreen"
import { ToastProvider } from "@/components/ui/toast"

// Dynamically import Confetti for bundle size optimization
const ConfettiEffect = dynamic(() => import("@/components/shared/ConfettiEffect"), {
  ssr: false
})

function HomePageContent() {
  const lottery = useLottery({
    numberOfPrizes: 10,
    numberOfParticipants: 100,
    excludedNumbersRaw: "",
  })

  // Configuration screen renders its own full-viewport split layout
  if (!lottery.isConfigured) {
    return (
      <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
        {/* Theme toggle */}
        <div className="absolute top-4 right-4 z-30">
          <ThemeToggle />
        </div>

        <AnimatePresence mode="wait">
          <ConfigurationScreen
            key="config"
            config={lottery.config}
            setConfig={(newConfig) => lottery.setConfig(newConfig)}
            onStart={lottery.startDraw}
          />
        </AnimatePresence>
      </div>
    )
  }

  // Drawing screen also renders its own full-viewport layout now
  return (
    <div className="relative min-h-[100dvh] w-full bg-background flex flex-col lg:h-screen lg:overflow-hidden overflow-x-hidden">
      {/* Theme toggle */}
      <div className="absolute top-4 right-4 z-30">
        <ThemeToggle />
      </div>

      {/* Confetti effect */}
      {lottery.showConfetti && <ConfettiEffect />}

      <AnimatePresence mode="wait">
        <div className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col lg:flex-row items-stretch justify-center w-full lg:h-full">
          <DrawingScreen key="drawing" lottery={lottery} />
        </div>
      </AnimatePresence>
    </div>
  )
}

export default function HomePage() {
  return (
    <ToastProvider>
      <HomePageContent />
    </ToastProvider>
  )
}
