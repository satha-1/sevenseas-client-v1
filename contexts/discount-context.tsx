"use client"

import { createContext, useContext, useMemo } from "react"
import { useDiscounts, usePrefetchDiscount, discountsCache } from "@/hooks/use-discounts"
import type { ReactNode } from "react"

type DiscountContextType = ReturnType<typeof useDiscounts> & {
  prefetchDiscount: (id: string) => void
  cache: typeof discountsCache
}

const DiscountsContext = createContext<DiscountContextType | null>(null)

export function DiscountsProvider({
  children,
  initialOptions,
}: {
  children: ReactNode
  initialOptions?: Parameters<typeof useDiscounts>[0]
}) {
  const discounts = useDiscounts(initialOptions)
  const prefetchDiscount = usePrefetchDiscount()

  const value = useMemo(
    () => ({
      ...discounts,
      prefetchDiscount,
      cache: discountsCache,
    }),
    [discounts, prefetchDiscount],
  )

  return <DiscountsContext.Provider value={value}>{children}</DiscountsContext.Provider>
}

export function useDiscountsContext() {
  const context = useContext(DiscountsContext)
  if (!context) {
    throw new Error("useDiscountsContext must be used within a DiscountsProvider")
  }
  return context
}
