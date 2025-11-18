"use client"

import { createContext, useContext, type ReactNode } from "react"
import {
  useAgreement,
  useAgreements as useApiAgreements,
  useUpcomingPayments,
  useAgreementStats,
  agreementsCache,
} from "@/hooks/use-agreements"
import type { Agreement, AgreementStatus } from "@/types/Agreement"
import { safeLocalStorage } from "@/lib/safeLocalStorage"

interface AgreementContextType {
  // Data and loading states
  agreements: Agreement[]
  isLoading: boolean
  isValidating: boolean
  isError: boolean
  error: any

  // CRUD operations
  createAgreement: (agreementData: Omit<Agreement, "id" | "createdAt" | "updatedAt">) => Promise<Agreement>
  updateAgreement: (id: string, updates: Partial<Agreement>) => Promise<Agreement>
  deleteAgreement: (id: string) => Promise<void>
  markInstallmentPaid: (agreementId: string, installmentIndex: number) => Promise<Agreement>

  // Filtering methods
  getAgreementsByStatus: (status: AgreementStatus) => Agreement[]
  getAgreementsByBuyer: (buyerId: string) => Agreement[]
  getSignedAgreementsByCurrentUser: () => Agreement[]

  // Cache management
  refresh: () => void
  clearCache: () => void
  revalidateCache: () => Promise<void>
}

const AgreementContext = createContext<AgreementContextType | undefined>(undefined)

interface AgreementProviderProps {
  children: ReactNode
  options?: {
    status?: AgreementStatus
    buyerId?: string
    prefetch?: boolean
    refreshInterval?: number
    revalidateOnFocus?: boolean
  }
}

export function AgreementProvider({ children, options = {} }: AgreementProviderProps) {
  const {
    agreements = [],
    isLoading,
    isValidating,
    isError,
    error,
    createAgreement,
    updateAgreement,
    deleteAgreement,
    refresh,
  } = useApiAgreements(options)

  const { markInstallmentPaid } = useAgreement(null)
  const { refresh: refreshUpcoming } = useUpcomingPayments()
  const { refresh: refreshStats } = useAgreementStats()

  const getAgreementsByStatus = (status: AgreementStatus) => agreements.filter((a: Agreement) => a.status === status)

  const getAgreementsByBuyer = (buyerId: string) => agreements.filter((a: Agreement) => a.buyerId._id === buyerId)

  const getSignedAgreementsByCurrentUser = () => {
    const storedUser = safeLocalStorage.getItem("sevenseas_user")
    const user = storedUser ? JSON.parse(storedUser) : null
    const userId = user?.id

    console.log(`agreement userId in context: ${userId}`)

    if (!userId) return []

    return agreements.filter((a: Agreement) => a.status === "Signed" && a.createdBy === userId)
  }

  const handleMarkInstallmentPaid = async (agreementId: string, installmentIndex: number) => {
    return markInstallmentPaid(installmentIndex)
  }

  const getUpcomingPayments = async () => {
    await refreshUpcoming()
    return []
  }

  const getAgreementStats = async () => {
    await refreshStats()
    return []
  }

  const value = {
    agreements,
    isLoading,
    isValidating,
    isError,
    error,
    createAgreement,
    updateAgreement,
    deleteAgreement,
    markInstallmentPaid: handleMarkInstallmentPaid,
    getAgreementsByStatus,
    getAgreementsByBuyer,
    getSignedAgreementsByCurrentUser,
    getUpcomingPayments,
    getAgreementStats,
    refresh,
    clearCache: agreementsCache.clearAll,
    revalidateCache: agreementsCache.revalidateAll,
  }

  return <AgreementContext.Provider value={value}>{children}</AgreementContext.Provider>
}

export function useAgreements() {
  const context = useContext(AgreementContext)
  if (context === undefined) {
    throw new Error("useAgreements must be used within an AgreementProvider")
  }
  return context
}

// Re-export individual hooks for direct usage when needed
export {
  useAgreement,
  useUpcomingPayments,
  useAgreementStats,
  useSignedAgreementsByCurrentUser,
} from "@/hooks/use-agreements"
