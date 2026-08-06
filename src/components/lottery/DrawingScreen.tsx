"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence, animate } from "framer-motion"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Ticket, RotateCcw, Trophy, Plus, X } from "lucide-react"
import { UseLotteryReturn } from "@/hooks/useLottery"
import { useToast } from "@/components/ui/toast"
import { ProgressBar } from "@/components/ui/progress-bar"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

interface DrawnNumbersListProps {
  drawnNumbers: number[]
  redrawingIndex: number | null
  onRedrawTrigger: (index: number) => void
  isDrawing: boolean
}

function DrawnNumbersList({
  drawnNumbers,
  redrawingIndex,
  onRedrawTrigger,
  isDrawing,
}: DrawnNumbersListProps) {
  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {drawnNumbers.map((number, index) => (
          <motion.div
            key={number}
            initial={{ opacity: 0, x: -15, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="flex items-center justify-between gap-3 p-3 bg-muted/40 hover:bg-muted/70 rounded-xl border border-border/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-navy dark:bg-brand-gold flex items-center justify-center font-bold text-white dark:text-brand-navy text-sm font-mono shadow-sm">
                {index + 1}º
              </div>
              <div className="text-xl font-bold font-mono text-brand-navy dark:text-brand-gold">
                {redrawingIndex === index ? (
                  <span className="inline-block animate-pulse">Sorteando...</span>
                ) : (
                  String(number).padStart(3, "0")
                )}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRedrawTrigger(index)}
              disabled={isDrawing || redrawingIndex !== null}
              className="h-8 w-8 p-0 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30 transition-colors cursor-pointer"
              title="Resortear este prêmio"
            >
              <RotateCcw className={`h-4 w-4 ${redrawingIndex === index ? "animate-spin text-rose-500" : ""}`} />
            </Button>
          </motion.div>
        ))}
      </AnimatePresence>
      {drawnNumbers.length === 0 && (
        <div className="text-center py-16 text-muted-foreground/60 italic text-sm">
          Os números sorteados aparecerão aqui
        </div>
      )}
    </div>
  )
}

export function DrawingScreen({ lottery }: { lottery: UseLotteryReturn }) {
  const {
    config,
    drawnNumbers,
    isDrawing,
    nextWinningNumber,
    currentPrize,
    redrawingIndex,
    drawNextNumber,
    resetDraw,
    redrawNumber,
    addMorePrizes,
  } = lottery

  const { success: toastSuccess, error: toastError } = useToast()

  const [showAddPrizeInput, setShowAddPrizeInput] = useState<boolean>(false)
  const [additionalPrizes, setAdditionalPrizes] = useState<number>(0)

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false)
  const [redrawIndexToConfirm, setRedrawIndexToConfirm] = useState<number | null>(null)

  const [rollingNumber, setRollingNumber] = useState<number>(1)

  useEffect(() => {
    if (!isDrawing || nextWinningNumber === null) return

    // Calculate a target that forces the counter to loop through the maximum multiple times
    const loops = 4
    const endValue = nextWinningNumber + (config.numberOfParticipants * loops)

    const controls = animate(1, endValue, {
      duration: 2.5, // Matches the timeout in useLottery
      ease: [0.15, 0.85, 0.35, 1], // Nice dramatic deceleration
      onUpdate: (latest) => {
        let val = Math.round(latest) % config.numberOfParticipants
        if (val === 0) val = config.numberOfParticipants
        setRollingNumber(val)
      }
    })

    return () => controls.stop()
  }, [isDrawing, nextWinningNumber, config.numberOfParticipants])

  const handleAddPrizes = () => {
    const result = addMorePrizes(additionalPrizes)
    if (result.success) {
      toastSuccess(`Adicionado ${additionalPrizes} novos prêmios!`, "Prêmios Atualizados")
      setAdditionalPrizes(0)
      setShowAddPrizeInput(false)
    } else if (result.error) {
      toastError(result.error, "Erro ao Adicionar")
    }
  }

  const handleRedrawTrigger = (index: number) => {
    setRedrawIndexToConfirm(index)
  }

  const confirmRedraw = () => {
    if (redrawIndexToConfirm === null) return
    const result = redrawNumber(redrawIndexToConfirm)
    if (result && !result.success && result.error) {
      toastError(result.error)
    } else {
      toastSuccess(`Prêmio ${redrawIndexToConfirm + 1} sorteado novamente!`, "Re-sorteio Iniciado")
    }
    setRedrawIndexToConfirm(null)
  }

  const isFinished = currentPrize > config.numberOfPrizes

  return (
    <motion.div
      key="drawing"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4 }}
      className="w-full flex flex-col lg:grid lg:grid-cols-[1fr_380px] gap-6 lg:items-stretch lg:h-full"
    >
      {/* ─── LEFT: Main Drawing Area ─── */}
      <div className="glass-panel border-border/80 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col min-h-[calc(100dvh-2rem)] lg:min-h-0 lg:h-full shrink-0">
        {/* Gold accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-gold to-transparent" />

        {/* Header with Logo */}
        <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-border/30 bg-muted/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center  gap-4">
              {/* OAB Logo */}
              <div className="hidden sm:block shrink-0  p-2 rounded-lg ">
                <Image
                  src="/logo.png"
                  alt="Logo OAB CAAAM"
                  width={220}
                  height={140}
                  className="h-20 w-auto object-contain drop-shadow-sm dark:brightness-110"
                  priority
                />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                  Sorteio em Andamento
                </h2>
                <p className="text-muted-foreground text-sm mt-0.5">
                  Acompanhe os resultados oficiais
                </p>
              </div>
            </div>

            {/* Add more prizes */}
            <div className="flex items-center mt-3 sm:mt-0">
              {!showAddPrizeInput ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddPrizeInput(true)}
                  className="bg-card hover:bg-muted/80 text-foreground border-border text-xs gap-1.5 h-9 px-3 rounded-lg cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Mais Prêmios
                </Button>
              ) : (
                <div className="flex items-center gap-1.5 bg-card border border-border p-1 rounded-lg">
                  <Input
                    type="number"
                    min="1"
                    value={additionalPrizes || ""}
                    onChange={(e) => setAdditionalPrizes(parseInt(e.target.value, 10))}
                    className="w-16 h-7 text-sm font-mono px-2 py-0 border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Qtd."
                  />
                  <Button
                    size="sm"
                    onClick={handleAddPrizes}
                    className="h-7 px-2.5 text-xs bg-brand-navy hover:bg-brand-navy/90 dark:bg-brand-gold dark:text-brand-navy dark:hover:bg-brand-gold/90 text-white font-semibold cursor-pointer"
                  >
                    Ok
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAddPrizeInput(false)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main ball + stats area */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 sm:px-8 py-4 min-h-0">
          {/* Stats row above the ball */}
          <div className="flex items-center justify-center gap-4 sm:gap-10 mb-2 text-center shrink-0 w-full">
            <div>
              <p className="text-3xl sm:text-4xl font-bold font-mono text-foreground">{drawnNumbers.length}</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Sorteados</p>
            </div>
            <div className="w-px h-10 bg-border/60" />
            <div>
              <p className="text-3xl sm:text-4xl font-bold font-mono text-brand-gold">{config.numberOfPrizes}</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Total</p>
            </div>
            <div className="w-px h-10 bg-border/60" />
            <div>
              <p className="text-3xl sm:text-4xl font-bold font-mono text-foreground">{Math.max(0, config.numberOfPrizes - drawnNumbers.length)}</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Restantes</p>
            </div>
          </div>

          {/* Big Lottery Ball */}
          <div className="relative select-none my-2 flex-1 flex items-center justify-center min-h-0 w-full overflow-hidden [container-type:size]">
            <AnimatePresence mode="wait">
              <motion.div
                key={isDrawing ? "rolling" : (drawnNumbers.length > 0 ? drawnNumbers[drawnNumbers.length - 1] : "initial")}
                initial={{ scale: 0.85, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.85, opacity: 0, rotate: 20 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={`
                  w-[min(90cqw,90cqh)] 
                  h-[min(90cqw,90cqh)] 
                  max-w-[650px]
                  max-h-[650px]
                  aspect-square 
                  rounded-full flex flex-col items-center justify-center font-bold font-mono shadow-xl relative
                  ${isDrawing
                    ? "lottery-ball-navy animate-spin duration-[500ms] border-2 border-brand-navy/50"
                    : "bg-[#CFB47C]"
                  }`}
              >
                <span
                  className={`drop-shadow-sm leading-none ${isDrawing ? 'text-white' : 'text-[#0A2240]'}`}
                  style={{ fontSize: "clamp(3rem, min(28cqw, 28cqh), 12rem)" }}
                >
                  {isDrawing
                    ? String(rollingNumber).padStart(3, "0")
                    : (drawnNumbers.length > 0
                      ? String(drawnNumbers[drawnNumbers.length - 1]).padStart(3, "0")
                      : "---"
                    )
                  }
                </span>
                {!isDrawing && drawnNumbers.length > 0 && (
                  <span
                    className="font-semibold tracking-widest text-[#0A2240]/70 uppercase mt-2"
                    style={{ fontSize: "clamp(0.6rem, min(4cqw, 4cqh), 1.5rem)" }}
                  >
                    Sorteado
                  </span>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Progress bar */}
          <div className="w-full max-w-2xl mt-auto shrink-0 pt-2 pb-2">
            <ProgressBar
              value={drawnNumbers.length}
              max={config.numberOfPrizes}
              label="Progresso do Sorteio"
            />
          </div>
        </div>

        {/* Action buttons footer */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center px-6 sm:px-8 py-6 border-t border-border/30 bg-muted/10 shrink-0">
          <Button
            className="w-full sm:w-auto px-10 h-12 text-base font-semibold bg-gradient-to-r from-[#0d2a4a] to-[#164170] hover:from-[#11355c] hover:to-[#1d5087] dark:from-[#d4af37] dark:to-[#f3e5ab] dark:hover:from-[#c5a02e] dark:hover:to-[#ebdca2] text-white dark:text-[#0A2240] rounded-xl shadow-md border border-brand-gold/10 transition-all cursor-pointer flex items-center justify-center"
            onClick={drawNextNumber}
            disabled={isDrawing || isFinished}
          >
            <Ticket className="mr-2 h-5 w-5 shrink-0" />
            {isDrawing ? "Sorteando..." : isFinished ? "Sorteio Concluído" : "Sortear Próximo"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsResetConfirmOpen(true)}
            disabled={isDrawing || drawnNumbers.length === 0}
            className="w-full sm:w-auto h-12 px-6 rounded-xl border-border text-foreground hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/20 cursor-pointer"
          >
            <RotateCcw className="mr-2 h-4 w-4 shrink-0" />
            Reiniciar
          </Button>
        </div>
      </div>

      {/* ─── RIGHT: Winners Sidebar ─── */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex flex-col lg:h-full lg:overflow-hidden min-h-[500px] shrink-0"
      >
        <div className="glass-panel border-border/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-full relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-gold to-transparent" />

          {/* Sidebar header */}
          <div className="drop-shadow-sm dark:brightness-110 p-5 pt-6 shrink-0 ">
            <div className="flex items-center justify-center gap-2 ">
              <Trophy className="h-5 w-5 text-brand-gold shrink-0" />
              <h3 className="text-lg font-bold text-foreground">
                Ganhadores
              </h3>
            </div>
            <p className="text-foreground/60 text-xs text-center mt-1">
              Histórico ordenado de prêmios sorteados
            </p>
          </div>

          {/* Scrollable winners list */}
          <div className="p-4 flex-1 overflow-y-auto min-h-0">
            <DrawnNumbersList
              drawnNumbers={drawnNumbers}
              redrawingIndex={redrawingIndex}
              onRedrawTrigger={handleRedrawTrigger}
              isDrawing={isDrawing}
            />
          </div>
        </div>
      </motion.div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        title="Reiniciar Sorteio?"
        description="Esta ação irá apagar todos os números já sorteados e a configuração atual. Você terá que configurar os parâmetros novamente. Deseja continuar?"
        confirmText="Sim, Reiniciar"
        cancelText="Voltar"
        onConfirm={() => {
          resetDraw()
          setIsResetConfirmOpen(false)
          toastSuccess("O sorteio foi reiniciado.", "Sucesso")
        }}
        onCancel={() => setIsResetConfirmOpen(false)}
      />

      <ConfirmDialog
        isOpen={redrawIndexToConfirm !== null}
        title="Resortear Prêmio?"
        description={`Você está prestes a descartar o número sorteado para o ${redrawIndexToConfirm !== null ? redrawIndexToConfirm + 1 : 0
          }º prêmio e realizar um novo sorteio para esta vaga. Esta ação é irreversível. Confirmar re-sorteio?`}
        confirmText="Sim, Resortear"
        cancelText="Cancelar"
        onConfirm={confirmRedraw}
        onCancel={() => setRedrawIndexToConfirm(null)}
      />
    </motion.div>
  )
}
export default DrawingScreen
