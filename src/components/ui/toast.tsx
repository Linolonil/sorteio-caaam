"use client"

import React, { createContext, useContext, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react"

export type ToastType = "success" | "error" | "warning" | "info"

export interface ToastMessage {
  id: string
  title?: string
  message: string
  type: ToastType
  duration?: number
}

interface ToastContextType {
  toast: (message: string, type?: ToastType, title?: string, duration?: number) => void
  success: (message: string, title?: string, duration?: number) => void
  error: (message: string, title?: string, duration?: number) => void
  warning: (message: string, title?: string, duration?: number) => void
  info: (message: string, title?: string, duration?: number) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (message: string, type: ToastType = "info", title?: string, duration = 4000) => {
      const id = Math.random().toString(36).substring(2, 9)
      setToasts((prev) => [...prev, { id, title, message, type, duration }])
      
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id)
        }, duration)
      }
    },
    [removeToast]
  )

  const success = useCallback((msg: string, title?: string, dur?: number) => toast(msg, "success", title, dur), [toast])
  const error = useCallback((msg: string, title?: string, dur?: number) => toast(msg, "error", title, dur), [toast])
  const warning = useCallback((msg: string, title?: string, dur?: number) => toast(msg, "warning", title, dur), [toast])
  const info = useCallback((msg: string, title?: string, dur?: number) => toast(msg, "info", title, dur), [toast])

  const getIcon = (type: ToastType) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
      case "error":
        return <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
      case "info":
      default:
        return <Info className="h-5 w-5 text-sky-500 shrink-0" />
    }
  }

  const getBorderColor = (type: ToastType) => {
    switch (type) {
      case "success":
        return "border-emerald-500/30"
      case "error":
        return "border-rose-500/30"
      case "warning":
        return "border-amber-500/30"
      case "info":
      default:
        return "border-sky-500/30"
    }
  }

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info }}>
      {children}
      <div 
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none"
        aria-live="assertive"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-xl glass-panel border ${getBorderColor(
                t.type
              )}`}
            >
              {getIcon(t.type)}
              <div className="flex-1 space-y-1">
                {t.title && (
                  <h4 className="font-semibold text-sm text-foreground">{t.title}</h4>
                )}
                <p className="text-sm text-muted-foreground leading-relaxed">{t.message}</p>
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-lg hover:bg-muted/80 cursor-pointer"
                aria-label="Fechar notificação"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
