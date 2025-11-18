"use client"
import useSWR from "swr"
import { agreement_api as api } from "@/lib/swr-config"

// Define the monthly report data structure based on the API response
export interface MonthlyReportRecord {
  purchaseDate: string
  customerName: string
  agreementId: string
  nic: string
  projectName: string
  lots: string
  totalPayment: number
  numberOfPerchases: number
  pricePerPerch: number
    receivedAmmount: number
    pendingAmmount: number
}

export interface MonthlyReportData {
  totalSalesOfTheMonth: number
  receivedPaymentsOfTheMonth: number
  pendingPaymentsOfTheMonth: number
  NoOfBuyersOfTheMonth: number
  SoldBlocksOfTheMonth: number
  reservedBlocksOfTheMonth: number
  reservedPerchasesOfTheMonth: number
  allLotscount: number
  newLotsOfMonth: number
  availableLotsCount: number
  allPerchases: number
  perchasesSoldOfTheMonth: number
  AvgSellingPricePerPerchase: number
  AvgSellingPricePerLot: number
  records: MonthlyReportRecord[]
}

export interface MonthlyReportResponse {
  success: boolean
  data: MonthlyReportData
}

// Define the filter data structure for monthly report
export interface MonthlyFilterData {
  projects: string[]
  lots: string[]
  customers: string[]
}

export interface MonthlyFilterResponse {
  success: boolean
  data: MonthlyFilterData
}

// Cache keys
const CACHE_KEYS = {
  monthlyReport: "/agreements/monthly-report",
  monthlyFilters: "/agreements/monthly-report-filters"
} as const

// Custom hook for monthly report with filters
export const useMonthlyReport = () => {
  // Fetch monthly report data
  const {
    data: reportData,
    error: reportError,
    isLoading: reportLoading,
    mutate: mutateReport,
  } = useSWR(
    CACHE_KEYS.monthlyReport,
    async (url: string) => {
      try {
        console.log('Fetching monthly report from:', url)
        const response = await api.get(url)
        console.log('Monthly report response:', response.data)
        return response.data
      } catch (err) {
        console.error('Error fetching monthly report:', err)
        throw err
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 60000, // 1 minute
      onError: (error) => {
        console.error('SWR error for monthly report:', error)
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
    // Monthly report data
    data: reportData?.data || null,
    records: reportData?.data?.records || [],
    error: reportError,
    isLoading: reportLoading,
    mutate: mutateReport,
    isError: !!reportError,
    
    // Filter data
    filterData: filterData?.data || { projects: [], lots: [], customers: [] },
    filterError,
    filtersLoading: filterLoading,
    mutateFilters,
    isFilterError: !!filterError,
  }
}