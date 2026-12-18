
"use client"

import { motion, useReducedMotion } from "framer-motion"

interface AnimatedRingsProps {
  active: boolean
  winner: boolean
}

export function AnimatedRings({
  active,
  winner,
}: AnimatedRingsProps) {
  const reducedMotion = useReducedMotion()
  const spinning = active && !reducedMotion

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
    >
      {/* Anel externo */}
      <motion.div
        className="absolute inset-0 rounded-full border border-brand-gold/30"
        animate={{
          opacity: winner ? 1 : 0.6,
          scale: winner && !reducedMotion
            ? [1, 1.04, 1]
            : 1,
        }}
        transition={{ duration: 0.8 }}
      />

      {/* Primeiro anel giratório */}
      <motion.div
        className="absolute inset-[3%] rounded-full border-[3px] border-transparent border-t-brand-gold border-b-brand-gold"
        animate={{
          rotate: spinning ? 360 : 0,
        }}
        transition={
          spinning
            ? {
                duration: 1.2,
                repeat: Infinity,
                ease: "linear",
              }
            : { duration: 0.4 }
        }
      />

      {/* Anel tracejado */}
      <motion.div
        className="absolute inset-[7%] rounded-full border-2 border-dashed border-brand-gold/30"
        animate={{
          rotate: spinning ? -360 : 0,
        }}
        transition={
          spinning
            ? {
                duration: 5,
                repeat: Infinity,
                ease: "linear",
              }
            : { duration: 0.4 }
        }
      />

      {/* Anel interno */}
      <motion.div
        className="absolute inset-[11%] rounded-full border-[3px] border-transparent border-l-brand-gold/80 border-r-brand-gold/80"
        animate={{
          rotate: spinning ? 360 : 0,
        }}
        transition={
          spinning
            ? {
                duration: 2.2,
                repeat: Infinity,
                ease: "linear",
              }
            : { duration: 0.4 }
        }
      />

      {/* Iluminação externa */}
      <motion.div
        className="absolute inset-[8%] rounded-full"
        animate={{
          boxShadow: winner
            ? "0 0 65px rgba(212,175,55,0.45)"
            : active
              ? "0 0 45px rgba(59,130,246,0.25)"
              : "0 0 0px rgba(0,0,0,0)",
        }}
        transition={{ duration: 0.6 }}
      />
    </div>
  )
}
