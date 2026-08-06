import { useState, useMemo, useCallback } from "react"

export interface LotteryConfig {
  numberOfPrizes: number
  numberOfParticipants: number
  excludedNumbersRaw: string
}

export type UseLotteryReturn = ReturnType<typeof useLottery>

// Fisher-Yates shuffle algorithm for O(N) random array generation
function shuffle(array: number[]): number[] {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy
}

export function useLottery(initialConfig: LotteryConfig) {
  const [config, setConfig] = useState<LotteryConfig>(initialConfig)
  const [isConfigured, setIsConfigured] = useState<boolean>(false)
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([])
  const [pool, setPool] = useState<number[]>([])
  const [poolIndex, setPoolIndex] = useState<number>(0)
  const [isDrawing, setIsDrawing] = useState<boolean>(false)
  const [nextWinningNumber, setNextWinningNumber] = useState<number | null>(null)
  const [currentPrize, setCurrentPrize] = useState<number>(1)
  const [showConfetti, setShowConfetti] = useState<boolean>(false)
  const [redrawingIndex, setRedrawingIndex] = useState<number | null>(null)

  const excludedNumbers = useMemo((): Set<number> => {
    if (!config.excludedNumbersRaw.trim()) return new Set()
    const numbers = config.excludedNumbersRaw
      .split(",")
      .map(n => parseInt(n.trim(), 10))
      .filter(n => !isNaN(n) && n > 0 && n <= config.numberOfParticipants)
    return new Set(numbers)
  }, [config.excludedNumbersRaw, config.numberOfParticipants])

  const availableNumbersCount = config.numberOfParticipants - excludedNumbers.size

  const validateConfiguration = useCallback((): { success: boolean; error?: string } => {
    if (config.numberOfPrizes <= 0 || config.numberOfParticipants <= 0) {
      return {
        success: false,
        error: "Por favor, insira valores válidos para os prêmios e participantes.",
      }
    }
    if (config.numberOfPrizes > availableNumbersCount) {
      return {
        success: false,
        error: "O número de prêmios não pode ser maior que o número de participantes válidos.",
      }
    }
    return { success: true }
  }, [config, availableNumbersCount])

  const startDraw = useCallback(() => {
    const validation = validateConfiguration()
    if (!validation.success) {
      return validation
    }

    // Generate pool of available numbers (excluding custom exclusions)
    const available: number[] = []
    for (let i = 1; i <= config.numberOfParticipants; i++) {
      if (!excludedNumbers.has(i)) {
        available.push(i)
      }
    }

    // Set pre-shuffled pool
    setPool(shuffle(available))
    setPoolIndex(0)
    setIsConfigured(true)
    return { success: true }
  }, [config.numberOfParticipants, excludedNumbers, validateConfiguration])

  const drawNextNumber = useCallback(() => {
    if (currentPrize > config.numberOfPrizes || isDrawing) return

    setIsDrawing(true)

    // Draw from pre-shuffled pool using the dedicated pointer
    if (poolIndex >= pool.length) {
      setIsDrawing(false)
      return
    }

    const newNumber = pool[poolIndex]
    setNextWinningNumber(newNumber)
    setPoolIndex(prev => prev + 1)

    // Suspense delay
    setTimeout(() => {
      setDrawnNumbers(prev => [...prev, newNumber])
      setNextWinningNumber(null)
      if (currentPrize === config.numberOfPrizes) {
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 5000)
      }
      setCurrentPrize(prev => prev + 1)
      setIsDrawing(false)
    }, 2500) // 2.5s delay for suspense and ball roll visual
  }, [currentPrize, config.numberOfPrizes, isDrawing, pool, poolIndex])

  const redrawNumber = useCallback((index: number) => {
    if (isDrawing || redrawingIndex !== null) {
      return { success: false, error: "Sorteio em andamento. Aguarde." }
    }

    // Draw the next undrawn number from the pool
    if (poolIndex >= pool.length) {
      return { success: false, error: "Não há mais participantes disponíveis no sorteio." }
    }

    setRedrawingIndex(index)
    const newNumber = pool[poolIndex]
    setNextWinningNumber(newNumber)
    setPoolIndex(prev => prev + 1)

    setTimeout(() => {
      setDrawnNumbers(prev => {
        const newNumbers = [...prev]
        newNumbers[index] = newNumber
        return newNumbers
      })
      setNextWinningNumber(null)
      setRedrawingIndex(null)
    }, 2500)

    return { success: true }
  }, [isDrawing, redrawingIndex, pool, poolIndex])

  const resetDraw = useCallback(() => {
    setDrawnNumbers([])
    setPool([])
    setPoolIndex(0)
    setNextWinningNumber(null)
    setCurrentPrize(1)
    setShowConfetti(false)
    setIsConfigured(false)
  }, [])

  const addMorePrizes = useCallback((additionalPrizes: number) => {
    if (additionalPrizes <= 0 || isNaN(additionalPrizes)) {
      return { success: false, error: "Por favor, insira um número válido de prêmios adicionais." }
    }
    const newTotalPrizes = config.numberOfPrizes + additionalPrizes
    if (newTotalPrizes > availableNumbersCount) {
      return { success: false, error: "O número total de prêmios não pode exceder os participantes restantes." }
    }
    setConfig(prev => ({ ...prev, numberOfPrizes: newTotalPrizes }))
    return { success: true }
  }, [config.numberOfPrizes, availableNumbersCount])

  return {
    config,
    isConfigured,
    drawnNumbers,
    isDrawing,
    nextWinningNumber,
    currentPrize,
    showConfetti,
    redrawingIndex,
    setConfig,
    startDraw,
    drawNextNumber,
    redrawNumber,
    resetDraw,
    addMorePrizes,
  }
}
