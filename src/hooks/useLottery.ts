
"use client"

import {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from "react"

import {
  LOTTERY_ANIMATION,
  LOTTERY_LIMITS,
} from "@/lib/lottery/constants"

import {
  shuffleNumbers,
} from "@/lib/lottery/random"

export interface LotteryConfig {
  numberOfPrizes: number
  numberOfParticipants: number
  excludedNumbersRaw: string
}

export type UseLotteryReturn =
  ReturnType<typeof useLottery>

type LotteryResult = {
  success: boolean
  error?: string
}

type Timer = ReturnType<typeof setTimeout>

export function useLottery(
  initialConfig: LotteryConfig
) {
  const [config, setConfig] =
    useState<LotteryConfig>(initialConfig)

  const [isConfigured, setIsConfigured] =
    useState(false)

  const [drawnNumbers, setDrawnNumbers] =
    useState<number[]>([])

  const [pool, setPool] =
    useState<number[]>([])

  const [poolIndex, setPoolIndex] =
    useState(0)

  const [isDrawing, setIsDrawing] =
    useState(false)

  const [nextWinningNumber, setNextWinningNumber] =
    useState<number | null>(null)

  const [lastWinner, setLastWinner] =
    useState<number | null>(null)

  const [currentPrize, setCurrentPrize] =
    useState(1)

  const [showConfetti, setShowConfetti] =
    useState(false)

  const [redrawingIndex, setRedrawingIndex] =
    useState<number | null>(null)

  const [animationDuration, setAnimationDuration] =
    useState<number>(LOTTERY_ANIMATION.duration)

  const busyRef = useRef(false)
  const configuredRef = useRef(false)

  const poolRef = useRef<number[]>([])
  const poolIndexRef = useRef(0)

  const drawTimerRef = useRef<Timer | null>(null)
  const confettiTimerRef = useRef<Timer | null>(null)

  const clearTimers = useCallback(() => {
    if (drawTimerRef.current !== null) {
      clearTimeout(drawTimerRef.current)
      drawTimerRef.current = null
    }

    if (confettiTimerRef.current !== null) {
      clearTimeout(confettiTimerRef.current)
      confettiTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      clearTimers()
    }
  }, [clearTimers])

  const exclusionValidation = useMemo(() => {
    const numbers = new Set<number>()
    const invalid: string[] = []

    if (!config.excludedNumbersRaw.trim()) {
      return { numbers, invalid }
    }

    const tokens =
      config.excludedNumbersRaw.split(",")

    for (const token of tokens) {
      const value = token.trim()
      const number = Number(value)

      if (
        !/^\d+$/.test(value) ||
        !Number.isSafeInteger(number) ||
        number < 1 ||
        number > config.numberOfParticipants
      ) {
        invalid.push(value)
        continue
      }

      numbers.add(number)
    }

    return { numbers, invalid }
  }, [
    config.excludedNumbersRaw,
    config.numberOfParticipants,
  ])

  const excludedNumbers =
    exclusionValidation.numbers

  const availableNumbersCount =
    config.numberOfParticipants -
    excludedNumbers.size

  const eligibleNumbers = useMemo(() => {
    const startIndex = isDrawing
      ? Math.max(0, poolIndex - 1)
      : poolIndex

    return pool.slice(startIndex)
  }, [pool, poolIndex, isDrawing])

  const validateConfiguration =
    useCallback((): LotteryResult => {
      if (
        !Number.isSafeInteger(config.numberOfPrizes) ||
        !Number.isSafeInteger(config.numberOfParticipants) ||
        config.numberOfPrizes <= 0 ||
        config.numberOfParticipants <= 0
      ) {
        return {
          success: false,
          error:
            "Informe valores inteiros e positivos.",
        }
      }

      if (
        config.numberOfParticipants >
        LOTTERY_LIMITS.maxParticipants
      ) {
        return {
          success: false,
          error:
            `O limite é de ${LOTTERY_LIMITS.maxParticipants} participantes.`,
        }
      }

      if (exclusionValidation.invalid.length > 0) {
        return {
          success: false,
          error:
            "Existem números excluídos inválidos.",
        }
      }

      if (
        config.numberOfPrizes >
        availableNumbersCount
      ) {
        return {
          success: false,
          error:
            "Os prêmios superam os participantes elegíveis.",
        }
      }

      return { success: true }
    }, [
      config,
      availableNumbersCount,
      exclusionValidation,
    ])

  const startDraw = useCallback((): LotteryResult => {
    if (configuredRef.current || busyRef.current) {
      return {
        success: false,
        error: "Já existe um sorteio iniciado.",
      }
    }

    const validation = validateConfiguration()

    if (!validation.success) {
      return validation
    }

    clearTimers()

    const available: number[] = []

    for (
      let i = 1;
      i <= config.numberOfParticipants;
      i++
    ) {
      if (!excludedNumbers.has(i)) {
        available.push(i)
      }
    }

    const shuffled = shuffleNumbers(available)

    poolRef.current = shuffled
    poolIndexRef.current = 0
    configuredRef.current = true

    setPool(shuffled)
    setPoolIndex(0)
    setDrawnNumbers([])
    setLastWinner(null)
    setCurrentPrize(1)
    setIsConfigured(true)

    return { success: true }
  }, [
    config.numberOfParticipants,
    excludedNumbers,
    validateConfiguration,
    clearTimers,
  ])

  const celebrate = useCallback(() => {
    if (confettiTimerRef.current !== null) {
      clearTimeout(confettiTimerRef.current)
    }

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      setShowConfetti(false)
      return
    }

    setShowConfetti(true)

    confettiTimerRef.current = setTimeout(() => {
      setShowConfetti(false)
      confettiTimerRef.current = null
    }, LOTTERY_ANIMATION.celebrationDuration)
  }, [])

  const executeDraw = useCallback(
    (redrawIndex: number | null): LotteryResult => {
      if (!configuredRef.current) {
        return {
          success: false,
          error: "Configure o sorteio primeiro.",
        }
      }

      if (busyRef.current) {
        return {
          success: false,
          error: "Sorteio em andamento. Aguarde.",
        }
      }

      if (
        redrawIndex === null &&
        currentPrize > config.numberOfPrizes
      ) {
        return {
          success: false,
          error: "Todos os prêmios foram sorteados.",
        }
      }

      if (
        redrawIndex !== null &&
        (
          !Number.isSafeInteger(redrawIndex) ||
          redrawIndex < 0 ||
          redrawIndex >= drawnNumbers.length
        )
      ) {
        return {
          success: false,
          error: "Prêmio inválido.",
        }
      }

      if (
        poolIndexRef.current >= poolRef.current.length
      ) {
        return {
          success: false,
          error:
            "Não há mais participantes disponíveis.",
        }
      }

      busyRef.current = true

      const newNumber =
        poolRef.current[poolIndexRef.current]

      poolIndexRef.current += 1

      setPoolIndex(poolIndexRef.current)
      setNextWinningNumber(newNumber)
      setRedrawingIndex(redrawIndex)
      setIsDrawing(true)
      setShowConfetti(false)

      if (confettiTimerRef.current !== null) {
        clearTimeout(confettiTimerRef.current)
        confettiTimerRef.current = null
      }

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches

      const duration = reducedMotion
        ? LOTTERY_ANIMATION.reducedMotionDuration
        : LOTTERY_ANIMATION.duration

      setAnimationDuration(duration)

      drawTimerRef.current = setTimeout(() => {
        if (redrawIndex !== null) {
          setDrawnNumbers(previous => {
            const updated = [...previous]
            updated[redrawIndex] = newNumber
            return updated
          })
        } else {
          setDrawnNumbers(previous => [
            ...previous,
            newNumber,
          ])

          setCurrentPrize(previous => previous + 1)
        }

        setLastWinner(newNumber)
        setNextWinningNumber(null)
        setRedrawingIndex(null)
        setIsDrawing(false)

        drawTimerRef.current = null
        busyRef.current = false

        celebrate()
      }, duration)

      return { success: true }
    },
    [
      currentPrize,
      config.numberOfPrizes,
      drawnNumbers.length,
      celebrate,
    ]
  )

  const drawNextNumber = useCallback(() => {
    return executeDraw(null)
  }, [executeDraw])

  const redrawNumber = useCallback(
    (index: number) => {
      return executeDraw(index)
    },
    [executeDraw]
  )

  const resetDraw = useCallback(() => {
    clearTimers()

    busyRef.current = false
    configuredRef.current = false

    poolRef.current = []
    poolIndexRef.current = 0

    setDrawnNumbers([])
    setPool([])
    setPoolIndex(0)
    setNextWinningNumber(null)
    setLastWinner(null)
    setCurrentPrize(1)
    setShowConfetti(false)
    setIsDrawing(false)
    setRedrawingIndex(null)
    setIsConfigured(false)
  }, [clearTimers])

  const addMorePrizes = useCallback(
    (additionalPrizes: number): LotteryResult => {
      if (!configuredRef.current || busyRef.current) {
        return {
          success: false,
          error: "Operação indisponível no momento.",
        }
      }

      if (
        !Number.isSafeInteger(additionalPrizes) ||
        additionalPrizes <= 0
      ) {
        return {
          success: false,
          error:
            "Informe uma quantidade inteira e positiva.",
        }
      }

      const remainingParticipants =
        poolRef.current.length -
        poolIndexRef.current

      const pendingPrizes =
        config.numberOfPrizes -
        drawnNumbers.length

      if (
        pendingPrizes + additionalPrizes >
        remainingParticipants
      ) {
        return {
          success: false,
          error:
            "Não há participantes suficientes para os prêmios adicionais.",
        }
      }

      setConfig(previous => ({
        ...previous,
        numberOfPrizes:
          previous.numberOfPrizes +
          additionalPrizes,
      }))

      return { success: true }
    },
    [
      config.numberOfPrizes,
      drawnNumbers.length,
    ]
  )

  return {
    config,
    isConfigured,
    drawnNumbers,
    isDrawing,
    nextWinningNumber,
    lastWinner,
    currentPrize,
    showConfetti,
    redrawingIndex,
    eligibleNumbers,
    animationDuration,
    availableNumbersCount,
    setConfig,
    startDraw,
    drawNextNumber,
    redrawNumber,
    resetDraw,
    addMorePrizes,
  }
}
