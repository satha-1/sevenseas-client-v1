"use client"

import { SWRConfig } from "swr"
import { swrConfig } from "@/lib/swr-config"
import type { ReactNode } from "react"

interface SWRProviderProps {
  children: ReactNode
  fallback?: Record<string, any>
}

export function SWRProvider({ children, fallback = {} }: SWRProviderProps) {
  return (
    <SWRConfig
      value={{
        ...swrConfig,
        fallback,
        provider: () => new Map(),
        revalidateOnFocus: true,
        revalidateOnReconnect: true,
      }}
    >
      {children}
    </SWRConfig>
  )
}
