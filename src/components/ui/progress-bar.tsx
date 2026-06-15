"use client"

import React from "react"
import { motion } from "framer-motion"

interface ProgressBarProps {
  value: number // current step
  max: number // total steps
  label?: string
}

export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center text-sm">
        {label && <span className="text-muted-foreground font-medium">{label}</span>}
        <span className="text-brand-gold font-semibold font-mono">
          {value} / {max} ({Math.round(percentage)}%)
        </span>
      </div>
      <div className="h-3 w-full bg-muted rounded-full overflow-hidden border border-border/30 relative">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-navy-light to-brand-gold relative"
          style={{
            background: "linear-gradient(90deg, var(--brand-navy) 0%, oklch(0.35 0.08 245) 50%, var(--brand-gold) 100%)"
          }}
        >
          {/* Subtle light pulse effect */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.15)_50%,transparent_100%)] animate-[pulse_2s_infinite]" />
        </motion.div>
      </div>
    </div>
  )
}
