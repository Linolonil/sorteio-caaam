
"use client"

import { useEffect, useState } from "react"
import {
  motion,
  useReducedMotion,
} from "framer-motion"

import { AnimatedRings } from "./AnimatedRings"
import { WinnerReveal } from "./WinnerReveal"

import { secureRandomInt } from "@/lib/lottery/random"
import { LOTTERY_ANIMATION } from "@/lib/lottery/constants"

interface LotteryBallProps {
  isDrawing: boolean
  winningNumber: number | null
  lastWinner: number | null
  participants: number
  eligibleNumbers: readonly number[]
  duration: number
}

export function LotteryBall({
  isDrawing,
  winningNumber,
  lastWinner,
  participants,
  eligibleNumbers,
  duration,
}: LotteryBallProps) {
  const reducedMotion = useReducedMotion()

  const [rollingNumber, setRollingNumber] =
    useState<number | null>(null)

  const [progress, setProgress] = useState(0)

  const digits = Math.max(
    3,
    String(participants).length
  )

  const hasWinner =
    !isDrawing && lastWinner !== null

  useEffect(() => {
    if (!isDrawing || winningNumber === null) {
      setProgress(0)
      setRollingNumber(null)
      return
    }

    if (reducedMotion) {
      setRollingNumber(null)
      return
    }

    let frameId = 0
    let lastUpdate = -Infinity

    const startedAt = performance.now()

    setProgress(0)

    function update(now: number) {
      const elapsed = now - startedAt

      const ratio = Math.min(
        elapsed / duration,
        1
      )

      setProgress(ratio)

      const interval =
        LOTTERY_ANIMATION.initialInterval +
        (
          LOTTERY_ANIMATION.finalInterval -
          LOTTERY_ANIMATION.initialInterval
        ) * Math.pow(ratio, 4)

      if (
        elapsed - lastUpdate >= interval &&
        eligibleNumbers.length > 0
      ) {
        const index = secureRandomInt(
          eligibleNumbers.length
        )

        setRollingNumber(
          eligibleNumbers[index]
        )

        lastUpdate = elapsed
      }

      if (ratio < 1) {
        frameId = requestAnimationFrame(update)
      }
    }

    frameId = requestAnimationFrame(update)

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [
    isDrawing,
    winningNumber,
    eligibleNumbers,
    reducedMotion,
    duration,
  ])

  const displayedNumber =
    rollingNumber === null
      ? "-".repeat(digits)
      : String(rollingNumber).padStart(digits, "0")

  return (
    <div
      className="
        relative w-full h-full
        flex items-center justify-center
        min-h-0 overflow-hidden
        select-none
        [container-type:size]
      "
    >
      <div
        className="
          relative
          w-[min(90cqw,90cqh)]
          h-[min(90cqw,90cqh)]
          max-w-[650px]
          max-h-[650px]
          aspect-square
          [container-type:inline-size]
        "
      >
        <AnimatedRings
          active={isDrawing}
          winner={hasWinner}
        />

        {hasWinner ? (
          <WinnerReveal
            key={lastWinner}
            number={lastWinner}
            digits={digits}
          />
        ) : (
          <motion.div
            className="
              absolute inset-[15%]
              rounded-full
              flex flex-col
              items-center justify-center
              border border-brand-gold/40
              bg-[radial-gradient(circle_at_35%_25%,#28496d,#10243a_65%,#081321)]
              shadow-[inset_0_0_40px_rgba(0,0,0,0.3)]
            "
            animate={{
              scale:
                isDrawing && !reducedMotion
                  ? [1, 1.025, 1]
                  : 1,
            }}
            transition={{
              duration: 1.5,
              repeat:
                isDrawing && !reducedMotion
                  ? Infinity
                  : 0,
            }}
          >
            <span
              aria-hidden="true"
              className="
                font-mono font-black
                text-white leading-none
                tabular-nums
                drop-shadow-lg
              "
              style={{
                fontSize: `clamp(1.5rem, ${85 / digits}cqw, 10rem)`,
              }}
            >
              {isDrawing
                ? displayedNumber
                : "-".repeat(digits)}
            </span>

            <span
              className="
                mt-3
                uppercase
                tracking-[0.15em]
                font-medium
                text-brand-gold
                text-[clamp(0.5rem,2cqw,1rem)]
              "
            >
              {!isDrawing
                ? "Boa sorte"
                : progress > 0.7
                  ? "Revelando..."
                  : "Sorteando"}
            </span>

            {isDrawing && !reducedMotion && (
              <div
                className="
                  absolute bottom-[15%]
                  w-[45%] h-1
                  rounded-full
                  bg-white/10
                  overflow-hidden
                "
              >
                <div
                  className="
                    h-full
                    rounded-full
                    bg-gradient-to-r
                    from-[#a17a37]
                    to-[#f3e5ab]
                  "
                  style={{
                    width: `${progress * 100}%`,
                  }}
                />
              </div>
            )}
          </motion.div>
        )}
      </div>

      <span
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        {isDrawing
          ? "Sorteio em andamento."
          : lastWinner !== null
            ? `Número contemplado: ${lastWinner}`
            : "Aguardando sorteio."}
      </span>
    </div>
  )
}
