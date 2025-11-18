"use client"
import useSWR from "swr"
import { agreement_api as api, agreement_fetcher as fetcher } from "@/lib/swr-config"

// Define the annual report data structure based on the API response
export interface AnnualReportRecord {
  customerName: string
  agreementId: string
  projectName: string
  lots: string
  year: number
  jannary: number
  february: number
  march: number
  april: number
  may: number
  june: number
  july: number
  august: number
  september: number
  october: number
  november: number
  december: number
  total: number
}

export interface AnnualReportResponse {
  success: boolean
  data: {
    finalRecoards: AnnualReportRecord[]
  }
}

// Define the filter data structure
export interface FilterData {
  sites: string[]
  lots: string[]
  buyers: string[]
}

export interface FilterResponse {
  success: boolean
  data: FilterData
}

// Cache keys
const CACHE_KEYS = {
  annualReport: "/agreements/annual-report",
  filters: "/agreements/get-filters"
} as const

// Custom hook for annual report with filters
export const useAnnualReport = () => {
  // Fetch annual report data
  const {
    data: reportData,
    error: reportError,
    isLoading: reportLoading,
    mutate: mutateReport,
  } = useSWR(
    CACHE_KEYS.annualReport,
    async (url: string) => {
      try {
        console.log('Fetching annual report from:', url)
        const response = await api.get(url)
        console.log('Annual report response:', response.data)
        return response.data
      } catch (err) {
        console.error('Error fetching annual report:', err)
        throw err
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 300000, // 5 minutes
      onError: (error) => {
        console.error('SWR error for annual report:', error)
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
    CACHE_KEYS.filters,
    async (url: string) => {
      try {
        console.log('Fetching filters from:', url)
        const response = await api.get(url)
        console.log('Filters response:', response.data)
        return response.data
      } catch (err) {
        console.error('Error fetching filters:', err)
        throw err
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 600000, // 10 minutes
    }
  )

  return {
    // Annual report data
    data: reportData?.data?.finalRecoards || [],
    error: reportError,
    isLoading: reportLoading,
    mutate: mutateReport,
    isError: !!reportError,
    
    // Filter data
    filterData: filterData?.data || { sites: [], lots: [], buyers: [] },
    filterError,
    filtersLoading: filterLoading,
    mutateFilters,
    isFilterError: !!filterError,
  }
}