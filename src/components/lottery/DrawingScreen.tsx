"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Ticket, RotateCcw, Trophy, Plus } from "lucide-react"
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
    <div className="space-y-2.5">
      <AnimatePresence initial={false}>
        {drawnNumbers.map((number, index) => (
          <motion.div
            key={number} // Using the number itself as key triggers animation when value changes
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
        <div className="text-center py-12 text-muted-foreground/60 italic text-sm">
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
  
  // Confirmation Dialog States
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false)
  const [redrawIndexToConfirm, setRedrawIndexToConfirm] = useState<number | null>(null)

  // Animated rolling number state during draw
  const [rollingNumber, setRollingNumber] = useState<number>(1)

  useEffect(() => {
    if (!isDrawing) return

    const interval = setInterval(() => {
      setRollingNumber(Math.floor(Math.random() * config.numberOfParticipants) + 1)
    }, 60)

    return () => clearInterval(interval)
  }, [isDrawing, config.numberOfParticipants])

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
      className="w-full max-w-5xl px-4 flex flex-col md:flex-row gap-6 items-stretch"
    >
      {/* Main Drawing Area */}
      <div className="flex-1 flex">
        <Card className="glass-panel border-border/80 shadow-2xl relative overflow-hidden flex flex-col w-full">
          {/* Header Accent Band */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-navy via-brand-gold to-brand-navy" />
          
          <CardHeader className="pb-4 pt-8 border-b border-border/30 bg-muted/10 relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl sm:text-2xl font-bold text-foreground">
                  Sorteio em Andamento
                </CardTitle>
                <CardDescription className="text-muted-foreground text-sm mt-0.5">
                  Acompanhe os resultados oficiais
                </CardDescription>
              </div>
              
              {/* Add more prizes controller */}
              <div className="flex items-center">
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
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Canc.
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 min-h-[300px]">
            {/* Big Lottery Ball */}
            <div className="relative my-6 select-none">
              <AnimatePresence mode="wait">
                <motion.div
                  key={isDrawing ? "rolling" : (drawnNumbers.length > 0 ? drawnNumbers[drawnNumbers.length - 1] : "initial")}
                  initial={{ scale: 0.8, opacity: 0, rotate: -45 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.8, opacity: 0, rotate: 45 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className={`w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 rounded-full flex flex-col items-center justify-center font-bold text-5xl sm:text-6xl md:text-7xl font-mono shadow-2xl relative
                    ${isDrawing 
                      ? "lottery-ball-navy animate-spin duration-1000 border-4 border-muted/20" 
                      : "lottery-ball-gold border-4 border-brand-gold animate-gold-pulse"
                    }`}
                >
                  <span className="text-foreground dark:text-[#0A2240] drop-shadow-md">
                    {isDrawing 
                      ? String(rollingNumber).padStart(3, "0") 
                      : (drawnNumbers.length > 0 
                          ? String(drawnNumbers[drawnNumbers.length - 1]).padStart(3, "0") 
                          : "---"
                        )
                    }
                  </span>
                  {!isDrawing && drawnNumbers.length > 0 && (
                    <span className="text-xs font-semibold tracking-widest text-[#0A2240]/60 uppercase mt-1">
                      Sorteado
                    </span>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            
            {/* Progress Bar showing prizes drawn */}
            <div className="w-full max-w-md mt-6">
              <ProgressBar 
                value={drawnNumbers.length} 
                max={config.numberOfPrizes} 
                label="Progresso do Sorteio"
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col sm:flex-row gap-3 justify-center p-6 border-t border-border/30 bg-muted/10">
            <Button
              className="w-full sm:w-auto px-8 h-12 text-base font-semibold bg-gradient-to-r from-[#0d2a4a] to-[#164170] hover:from-[#11355c] hover:to-[#1d5087] dark:from-[#d4af37] dark:to-[#f3e5ab] dark:hover:from-[#c5a02e] dark:hover:to-[#ebdca2] text-white dark:text-[#0A2240] rounded-xl shadow-md border border-brand-gold/10 transition-all cursor-pointer flex items-center justify-center"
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
          </CardFooter>
        </Card>
      </div>

      {/* Drawn Numbers Sidebar */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="md:w-80 flex flex-col"
      >
        <Card className="glass-panel border-border/80 shadow-2xl overflow-hidden flex flex-col h-full min-h-[450px]">
          <CardHeader className="bg-gradient-to-r from-brand-navy to-brand-navy-light text-white p-5">
            <CardTitle className="flex items-center justify-center gap-2 text-lg font-bold">
              <Trophy className="h-5 w-5 text-brand-gold shrink-0" />
              Ganhadores
            </CardTitle>
            <CardDescription className="text-white/70 text-xs text-center">
              Histórico ordenado de prêmios sorteados
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 flex-1 overflow-y-auto max-h-[500px] scrollbar-thin">
            <DrawnNumbersList
              drawnNumbers={drawnNumbers}
              redrawingIndex={redrawingIndex}
              onRedrawTrigger={handleRedrawTrigger}
              isDrawing={isDrawing}
            />
          </CardContent>
        </Card>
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
        description={`Você está prestes a descartar o número sorteado para o ${
          redrawIndexToConfirm !== null ? redrawIndexToConfirm + 1 : 0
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
