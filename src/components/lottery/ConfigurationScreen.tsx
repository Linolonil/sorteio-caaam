"use client"

import React from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowRight, Trophy, Users, Ban } from "lucide-react"
import { LotteryConfig } from "@/hooks/useLottery"
import { useToast } from "@/components/ui/toast"

interface ConfigurationScreenProps {
  config: LotteryConfig
  setConfig: (config: LotteryConfig) => void
  onStart: () => { success: boolean; error?: string }
}

export function ConfigurationScreen({ config, setConfig, onStart }: ConfigurationScreenProps) {
  const { error } = useToast()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target

    if (id === "excludedNumbersRaw") {
      setConfig({ ...config, [id]: value })
      return
    }

    const numericValue = value === "" ? "" : parseInt(value, 10)

    if (isNaN(numericValue as number)) {
      return
    }

    setConfig({
      ...config,
      [id]: numericValue,
    })
  }

  const handleStart = () => {
    const result = onStart()
    if (!result.success && result.error) {
      error(result.error, "Configuração Inválida")
    }
  }

  return (
    <motion.div
      key="config"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-md px-4"
    >
      <Card className="glass-panel border-border/80 shadow-2xl relative overflow-hidden">
        {/* Decorative gold gradient accent top line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-navy via-brand-gold to-brand-navy" />
        
        <CardHeader className="pb-4 pt-8">
          <CardTitle className="text-2xl font-bold text-center bg-gradient-to-r from-foreground via-brand-gold to-foreground bg-clip-text text-transparent">
            Painel de Configuração
          </CardTitle>
          <CardDescription className="text-center text-muted-foreground text-sm font-medium">
            Defina os parâmetros para o sorteio OAB/CAAAM
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="numberOfPrizes" className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Trophy className="h-4 w-4 text-brand-gold" />
              Quantidade de Prêmios
            </Label>
            <div className="relative">
              <Input
                id="numberOfPrizes"
                type="number"
                min="1"
                value={config.numberOfPrizes}
                onChange={handleChange}
                className="text-base h-12 pl-4 pr-4 border-border focus:border-brand-gold transition-colors font-mono"
              />
            </div>
            <p className="text-xs text-muted-foreground">Número de itens ou prêmios a serem distribuídos.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="numberOfParticipants" className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Users className="h-4 w-4 text-brand-gold" />
              Número de Participantes
            </Label>
            <div className="relative">
              <Input
                id="numberOfParticipants"
                type="number"
                min="1"
                value={config.numberOfParticipants}
                onChange={handleChange}
                className="text-base h-12 pl-4 pr-4 border-border focus:border-brand-gold transition-colors font-mono"
              />
            </div>
            <p className="text-xs text-muted-foreground">Total de participantes habilitados no sorteio.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="excludedNumbersRaw" className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Ban className="h-4 w-4 text-rose-500/80" />
              Excluir Números
            </Label>
            <div className="relative">
              <Input
                id="excludedNumbersRaw"
                type="text"
                placeholder="Ex: 5, 10, 15"
                value={config.excludedNumbersRaw}
                onChange={handleChange}
                className="text-base h-12 pl-4 pr-4 border-border focus:border-brand-gold transition-colors placeholder:text-muted-foreground/60"
              />
            </div>
            <p className="text-xs text-muted-foreground">Digite os números separados por vírgula para desativá-los.</p>
          </div>
        </CardContent>

        <CardFooter className="pt-2 pb-8">
          <Button 
            className="w-full h-12 text-base font-semibold bg-gradient-to-r from-[#0d2a4a] to-[#164170] hover:from-[#11355c] hover:to-[#1d5087] dark:from-[#d4af37] dark:to-[#f3e5ab] dark:hover:from-[#c5a02e] dark:hover:to-[#ebdca2] text-white dark:text-[#0A2240] rounded-xl border border-brand-gold/20 shadow-md transition-all duration-300 hover:scale-[1.01] cursor-pointer"
            onClick={handleStart}
          >
            Iniciar Sorteio
            <ArrowRight className="ml-2 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
