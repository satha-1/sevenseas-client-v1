"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"
import type { Lot } from "@/types/Lot"
import type { ClientTitle } from "@/types/Client"
import type { InstallmentWithError as Installment } from "@/types/Agreement"

// Quotation data structure
export interface QuotationData {
  // Customer Information
  customerName?: string
  selectedUser?: {
    _id: string
    fullName: string
    title: ClientTitle
    firstName: string
    lastName: string
    initials: string
    email: string
    mobile: string
    birthdate?: string
  } | null
  saveUserDetails?: boolean
  userFormData?: {
    title: ClientTitle
    firstName: string
    lastName: string
    initials: string
    email: string
    mobile: string
    birthdate: string
  }
  
  // Payment Information
  advancePayment?: number
  downPayment?: number
  extraDiscount?: number
  paymentType?: "full" | "plan" | "custom"
  
  // Down Payment Installments
  showDownPaymentInstallments?: boolean
  downPaymentInstallments?: Installment[]
  
  // Payment Plan Configuration
  planStartDate?: Date | string
  planMonths?: number
  
  // Custom Payment Configuration
  customPaymentPeriods?: {
    amount: number
    months: number
    id: string
  }[]
  remainderMonths?: number
  
  // Pre-calculated installments
  installments?: Installment[]
  
  // Metadata
  lastUpdated: string
  siteId: string
}

// Context interface
interface QuotationContextType {
  // Get quotation data for specific lot combination
  getQuotationData: (lotIds: string[], siteId: string) => QuotationData | null
  
  // Save/update quotation data for specific lot combination
  saveQuotationData: (lotIds: string[], siteId: string, data: Partial<QuotationData>) => void
  
  // Clear quotation data for specific lot combination
  clearQuotationData: (lotIds: string[], siteId: string) => void
  
  // Clear all quotation data
  clearAllQuotations: () => void
  
  // Get all stored quotation keys
  getAllQuotationKeys: () => string[]
  
  // Check if quotation exists for lot combination
  hasQuotation: (lotIds: string[], siteId: string) => boolean
}

const QuotationContext = createContext<QuotationContextType | undefined>(undefined)

// Helper function to generate unique key for lot combination
function generateLotKey(lotIds: string[], siteId: string): string {
  const sortedLotIds = [...lotIds].sort()
  return `${siteId}:${sortedLotIds.join(',')}`
}

// Helper function to get storage key
function getStorageKey(): string {
  return 'sevenseas-quotations'
}

// Helper functions for localStorage
function loadQuotationsFromStorage(): Record<string, QuotationData> {
  try {
    const stored = localStorage.getItem(getStorageKey())
    if (!stored) return {}
    
    const parsed = JSON.parse(stored)
    // Clean up old quotations (older than 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const cleanedQuotations: Record<string, QuotationData> = {}
    
    Object.entries(parsed).forEach(([key, quotation]) => {
      if (quotation && typeof quotation === 'object' && 'lastUpdated' in quotation) {
        if ((quotation as QuotationData).lastUpdated > sevenDaysAgo) {
          cleanedQuotations[key] = quotation as QuotationData
        }
      }
    })
    
    return cleanedQuotations
  } catch (error) {
    console.warn('Failed to load quotations from localStorage:', error)
    return {}
  }
}

function saveQuotationsToStorage(quotations: Record<string, QuotationData>): void {
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(quotations))
  } catch (error) {
    console.warn('Failed to save quotations to localStorage:', error)
  }
}

export function QuotationProvider({ children }: { children: React.ReactNode }) {
  const [quotations, setQuotations] = useState<Record<string, QuotationData>>({})
  
  // Load quotations from localStorage on mount
  useEffect(() => {
    const stored = loadQuotationsFromStorage()
    setQuotations(stored)
  }, [])
  
  // Save to localStorage whenever quotations change
  useEffect(() => {
    if (Object.keys(quotations).length > 0) {
      saveQuotationsToStorage(quotations)
    }
  }, [quotations])
  
  const getQuotationData = useCallback((lotIds: string[], siteId: string): QuotationData | null => {
    const key = generateLotKey(lotIds, siteId)
    return quotations[key] || null
  }, [quotations])
  
  const saveQuotationData = useCallback((
    lotIds: string[], 
    siteId: string, 
    data: Partial<QuotationData>
  ): void => {
    const key = generateLotKey(lotIds, siteId)
    
    setQuotations(prev => {
      const existing = prev[key] || { siteId, lastUpdated: new Date().toISOString() }
      const updated = {
        ...existing,
        ...data,
        siteId, // Ensure siteId is always set
        lastUpdated: new Date().toISOString()
      }
      
      return {
        ...prev,
        [key]: updated
      }
    })
  }, [])
  
  const clearQuotationData = useCallback((lotIds: string[], siteId: string): void => {
    const key = generateLotKey(lotIds, siteId)
    
    setQuotations(prev => {
      const updated = { ...prev }
      delete updated[key]
      
      // Also update localStorage immediately
      saveQuotationsToStorage(updated)
      
      return updated
    })
  }, [])
  
  const clearAllQuotations = useCallback((): void => {
    setQuotations({})
    try {
      localStorage.removeItem(getStorageKey())
    } catch (error) {
      console.warn('Failed to clear quotations from localStorage:', error)
    }
  }, [])
  
  const getAllQuotationKeys = useCallback((): string[] => {
    return Object.keys(quotations)
  }, [quotations])
  
  const hasQuotation = useCallback((lotIds: string[], siteId: string): boolean => {
    const key = generateLotKey(lotIds, siteId)
    return key in quotations
  }, [quotations])
  
  const contextValue: QuotationContextType = {
    getQuotationData,
    saveQuotationData,
    clearQuotationData,
    clearAllQuotations,
    getAllQuotationKeys,
    hasQuotation
  }
  
  return (
    <QuotationContext.Provider value={contextValue}>
      {children}
    </QuotationContext.Provider>
  )
}

export function useQuotation(): QuotationContextType {
  const context = useContext(QuotationContext)
  if (context === undefined) {
    throw new Error('useQuotation must be used within a QuotationProvider')
  }
  return context
}

// Helper hook for working with specific lot combination
export function useQuotationForLots(lots: Lot[], siteId: string) {
  const quotationContext = useQuotation()
  const lotIds = lots.map(lot => lot.id).filter(Boolean) as string[]
  
  const quotationData = quotationContext.getQuotationData(lotIds, siteId)
  const hasQuotation = quotationContext.hasQuotation(lotIds, siteId)
  
  const saveData = useCallback((data: Partial<QuotationData>) => {
    quotationContext.saveQuotationData(lotIds, siteId, data)
  }, [quotationContext, lotIds, siteId])
  
  const clearData = useCallback(() => {
    quotationContext.clearQuotationData(lotIds, siteId)
  }, [quotationContext, lotIds, siteId])
  
  return {
    quotationData,
    hasQuotation,
    saveData,
    clearData
  }
}