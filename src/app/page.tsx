"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import dynamic from "next/dynamic"
import { ThemeToggle } from "@/components/ThemeToggle"
import { useLottery } from "@/hooks/useLottery"
import { ConfigurationScreen } from "@/components/lottery/ConfigurationScreen"
import { DrawingScreen } from "@/components/lottery/DrawingScreen"
import { ToastProvider } from "@/components/ui/toast"
import { ACTIVE_BACKGROUND_IMAGE } from "@/lib/constants"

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

  return (
    <div className="min-h-screen flex flex-col items-center relative overflow-hidden p-4 sm:p-6 md:p-8">
      {/* Dynamic Background Image - optimized using Next.js Image */}
      <Image
        src={ACTIVE_BACKGROUND_IMAGE}
        alt="Fundo Temático do Evento"
        fill
        sizes="100vw"
        priority
        quality={80}
        className="object-cover -z-20 filter blur-[4px] scale-[1.03] select-none pointer-events-none"
      />
      
      {/* Dark overlay to ensure contrast and premium glassmorphism visibility */}
      <div className="absolute inset-0 bg-slate-950/45 dark:bg-slate-950/65 -z-10 pointer-events-none" />

      {/* Theme toggle positioned at the top right */}
      <div className="absolute top-4 right-4 z-30">
        <ThemeToggle />
      </div>
      
      {/* Confetti effect when lottery completes */}
      {lottery.showConfetti && <ConfettiEffect />}

      {/* Header / Logo bar */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mt-6 mb-8 md:mb-12 w-full max-w-md"
      >
        <div className="p-4 rounded-2xl shadow-xl flex justify-center bg-card backdrop-blur-md border border-border/80">
          <Image
            src="/logo.png"
            alt="OAB CAAAM Amazonas"
            width={280}
            height={90}
            className="h-auto w-full max-w-[280px] object-contain dark:brightness-110"
            priority
          />
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="w-full flex justify-center items-center flex-1 max-w-5xl">
        <AnimatePresence mode="wait">
          {!lottery.isConfigured ? (
            <ConfigurationScreen
              key="config"
              config={lottery.config}
              setConfig={(newConfig) => lottery.setConfig(newConfig)}
              onStart={lottery.startDraw}
            />
          ) : (
            <DrawingScreen key="drawing" lottery={lottery} />
          )}
        </AnimatePresence>
      </div>

      {/* Footer copyright */}
      <footer className="mt-12 text-center text-xs text-white/50 dark:text-muted-foreground select-none">
        <p>© {new Date().getFullYear()} OAB CAAAM Amazonas. Todos os direitos reservados.</p>
      </footer>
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
