"use client"

import React from "react"
import { motion } from "framer-motion"
import Image from "next/image"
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full min-h-screen flex flex-col lg:flex-row"
    >
      {/* ─── LEFT PANEL: Institutional Branding ─── */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
        className="
          relative flex flex-col items-center justify-center
          px-8 py-12
          lg:w-[45%] lg:min-h-screen lg:py-0
          bg-secondary dark:bg-[oklch(0.08_0.015_250)]
          overflow-hidden
        "
      >
        {/* Subtle geometric pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(30deg, var(--brand-gold) 12%, transparent 12.5%, transparent 87%, var(--brand-gold) 87.5%, var(--brand-gold)),
              linear-gradient(150deg, var(--brand-gold) 12%, transparent 12.5%, transparent 87%, var(--brand-gold) 87.5%, var(--brand-gold)),
              linear-gradient(30deg, var(--brand-gold) 12%, transparent 12.5%, transparent 87%, var(--brand-gold) 87.5%, var(--brand-gold)),
              linear-gradient(150deg, var(--brand-gold) 12%, transparent 12.5%, transparent 87%, var(--brand-gold) 87.5%, var(--brand-gold)),
              linear-gradient(60deg, var(--brand-navy) 25%, transparent 25.5%, transparent 75%, var(--brand-navy) 75%, var(--brand-navy)),
              linear-gradient(60deg, var(--brand-navy) 25%, transparent 25.5%, transparent 75%, var(--brand-navy) 75%, var(--brand-navy))
            `,
            backgroundSize: "80px 140px",
            backgroundPosition: "0 0, 0 0, 40px 70px, 40px 70px, 0 0, 40px 70px",
          }}
        />

        {/* Top decorative gold line */}

        {/* Bottom decorative gold line (desktop) */}
        <div className="hidden lg:block absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-gold/30 to-transparent" />

        {/* Right edge gold accent (desktop) */}
        <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-px bg-gradient-to-b from-transparent via-brand-gold/20 to-transparent" />

        {/* Logo — large and prominent */}
        <div className="relative z-10 flex flex-col items-center gap-8 max-w-sm">
          <Image
            src="/logo.png"
            alt="Logo OAB CAAAM"
            width={260}
            height={104}
            className="h-36 w-auto object-contain drop-shadow-md dark:brightness-110"
            priority
          />

          {/* Thin gold divider */}
          <div className="w-16 h-px bg-brand-gold/50" />

          {/* Institution name */}
          <div className="text-center space-y-3">
            <p className="text-sm tracking-[0.2em] uppercase text-brand-gold font-medium">
              Caixa de Assistência dos Advogados
            </p>
            <p className="text-xs tracking-[0.15em] uppercase text-muted-foreground">
              Seccional Amazonas
            </p>
          </div>

          {/* Generic system badge */}
          <div className="mt-2 px-5 py-2.5 rounded-full border border-brand-gold/15 bg-brand-gold/[0.04]">
            <p className="text-xs tracking-[0.12em] uppercase text-brand-gold/70 font-medium text-center">
              Sistema Oficial de Sorteio
            </p>
          </div>
        </div>

        {/* Footer copyright (desktop only) */}
        <p className="hidden lg:block absolute bottom-6 text-[11px] text-muted-foreground/60 select-none">
          © {new Date().getFullYear()} OAB CAAAM Amazonas
        </p>
      </motion.div>

      {/* ─── RIGHT PANEL: Configuration Form ─── */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        className="
          flex-1 flex flex-col items-center justify-center
          px-6 py-10 sm:px-10 md:px-14 lg:px-16 xl:px-24
          lg:min-h-screen
        "
      >
        <div className="w-full max-w-md space-y-10">
          {/* Form header */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground via-brand-gold to-foreground bg-clip-text text-transparent">
              Painel de Configuração
            </h1>
            <p className="text-sm text-muted-foreground font-medium">
              Defina os parâmetros para o sorteio OAB/CAAAM
            </p>
            <div className="pt-1">
              <div className="h-0.5 w-12 bg-brand-gold/40 rounded-full" />
            </div>
          </div>

          {/* Form fields */}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="numberOfPrizes" className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Trophy className="h-4 w-4 text-brand-gold" />
                Quantidade de Prêmios
              </Label>
              <Input
                id="numberOfPrizes"
                type="number"
                min="1"
                value={config.numberOfPrizes}
                onChange={handleChange}
                className="text-base h-12 pl-4 pr-4 border-border focus:border-brand-gold transition-colors font-mono bg-secondary/50 dark:bg-input/50"
              />
              <p className="text-xs text-muted-foreground">Número de itens ou prêmios a serem distribuídos.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numberOfParticipants" className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Users className="h-4 w-4 text-brand-gold" />
                Número de Participantes
              </Label>
              <Input
                id="numberOfParticipants"
                type="number"
                min="1"
                value={config.numberOfParticipants}
                onChange={handleChange}
                className="text-base h-12 pl-4 pr-4 border-border focus:border-brand-gold transition-colors font-mono bg-secondary/50 dark:bg-input/50"
              />
              <p className="text-xs text-muted-foreground">Total de participantes habilitados no sorteio.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="excludedNumbersRaw" className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Ban className="h-4 w-4 text-rose-500/80" />
                Excluir Números
              </Label>
              <Input
                id="excludedNumbersRaw"
                type="text"
                placeholder="Ex: 5, 10, 15"
                value={config.excludedNumbersRaw}
                onChange={handleChange}
                className="text-base h-12 pl-4 pr-4 border-border focus:border-brand-gold transition-colors placeholder:text-muted-foreground/60 bg-secondary/50 dark:bg-input/50"
              />
              <p className="text-xs text-muted-foreground">Digite os números separados por vírgula para desativá-los.</p>
            </div>
          </div>

          {/* Submit button */}
          <div className="pt-2">
            <Button
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-[#0d2a4a] to-[#164170] hover:from-[#11355c] hover:to-[#1d5087] dark:from-[#d4af37] dark:to-[#f3e5ab] dark:hover:from-[#c5a02e] dark:hover:to-[#ebdca2] text-white dark:text-[#0A2240] rounded-xl border border-brand-gold/20 shadow-md transition-all duration-300 hover:scale-[1.01] cursor-pointer"
              onClick={handleStart}
            >
              Iniciar Sorteio
              <ArrowRight className="ml-2 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
        </div>

        {/* Mobile-only footer */}
        <p className="lg:hidden mt-12 text-[11px] text-muted-foreground/60 select-none text-center">
          © {new Date().getFullYear()} OAB CAAAM Amazonas. Todos os direitos reservados.
        </p>
      </motion.div>
    </motion.div>
  )
}
