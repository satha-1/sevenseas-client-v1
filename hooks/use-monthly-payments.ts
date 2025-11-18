"use client"
import useSWR from "swr"
import { agreement_api as api } from "@/lib/swr-config"

// Define the monthly payment data structure based on the API response
export interface MonthlyPaymentRecord {
  projectName: string
  customerName: string
  agreementId: string
  Lots: string
  paymentType: string
  date: string
  amount: number
  status: string
}

export interface MonthlyPaymentData {
  monthlyPayments: MonthlyPaymentRecord[]
  total: number
  received: number
  toReceive: number
}

export interface MonthlyPaymentResponse {
  success: boolean
  data: MonthlyPaymentData
}

// Cache key

const CACHE_KEYS = {
  monthlyPayments: "/agreements/monthly-payments",
  monthlyFilters: "/agreements/monthly-payments-filters"
} as const

// Custom hook for monthly payments
export const useMonthlyPayments = () => {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR(
    CACHE_KEYS.monthlyPayments,
    async (url: string) => {
      try {
        console.log('Fetching monthly payments from:', url)
        const response = await api.get(url)
        console.log('Monthly payments response:', response.data)
        return response.data
      } catch (err) {
        console.error('Error fetching monthly payments:', err)
        throw err
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 60000, // 1 minute
      onError: (error) => {
        console.error('SWR error for monthly payments:', error)
      }
    }
  )

    // Fetch filter data
  const {
    data: filterData,
    error: filterError,
    isLoading: filterLoading,
    mutate: mutateFilters,
  } = useSWR(
    CACHE_KEYS.monthlyFilters,
    async (url: string) => {
      try {
        console.log('Fetching monthly filters from:', url)
        const response = await api.get(url)
        console.log('Monthly filters response:', response.data)
        return response.data
      } catch (err) {
        console.error('Error fetching monthly filters:', err)
        throw err
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 300000, // 5 minutes
    }
  )

  return {
    data: data?.data || null,
    payments: data?.data?.monthlyPayments || [],
    total: data?.data?.total || 0,
    received: data?.data?.received || 0,
    toReceive: data?.data?.toReceive || 0,
    error,
    isLoading,
    mutate,
    isError: !!error,

    // Filter data
    filterData: filterData?.data || { projects: [], lots: [], customers: [] },
    filterError,
    filtersLoading: filterLoading,
    mutateFilters,
    isFilterError: !!filterError,
  }
}