"use client"
import useSWR from "swr"
import { agreement_api as api } from "@/lib/swr-config"

// Define the total summary data structure based on the API response
export interface TotalSummaryData {
  totalProjects: number
  totalLots: number
  totalPurchases: number
  totalSales: number
  allProjectNames: string[]
  agreements: Agreement[]
}

export interface Agreement {
  value: string
  label: string

}

export interface TotalSummaryResponse {
  success: boolean
  data: TotalSummaryData
}

// Define payment data structure
export interface PaymentInfo {
  installmentId: string
  date: string
  amount: number
  type: string
  description: string
}

export interface PaymentCategory {
  payments: PaymentInfo[]
  totalAmount: number
  count: number
}

export interface PaymentsOfAgreementData {
  agreementInfo: {
    agreementId: string
    projectName: string
    customerName: string
    lots: string
  }
  filterDate: string
  toReceiveBefore: PaymentCategory
  toReceiveAfter: PaymentCategory
  summary: {
    totalUnpaidAmount: number
    totalUnpaidCount: number
  }
}

export interface PaymentsOfAgreementResponse {
  success: boolean
  data: PaymentsOfAgreementData
}

// Cache key
const CACHE_KEY = "/agreements/total-summary"

// Custom hook for total summary
export const useTotalSummary = () => {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR(
    CACHE_KEY,
    async (url: string) => {
      try {
        console.log('Fetching total summary from:', url)
        const response = await api.get(url)
        console.log('Total summary response:', response.data)
        return response.data
      } catch (err) {
        console.error('Error fetching total summary:', err)
        throw err
      }
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 300000, // 5 minutes
      onError: (error) => {
        console.error('SWR error for total summary:', error)
      }
    }
  )

  return {
    data: data?.data || null,
    totalProjects: data?.data?.totalProjects || 0,
    totalLots: data?.data?.totalLots || 0,
    totalPurchases: data?.data?.totalPurchases || 0,
    totalSales: data?.data?.totalSales || 0,
    projectNames: data?.data?.allProjectNames || [],
    agreements: data?.data?.agreements || [],
    error,
    isLoading,
    mutate,
    isError: !!error,
  }
}

// Function to fetch payments for a specific agreement and date
export const fetchPaymentsByDate = async (agreementId: string, date: string): Promise<PaymentsOfAgreementResponse> => {
  try {
    console.log('Fetching payments for agreement:', agreementId, 'date:', date)
    const response = await api.post('/agreements/payments-by-date', {
      agreementId,
      date
    })
    console.log('Payments response:', response.data)
    return response.data
  } catch (err) {
    console.error('Error fetching payments by date:', err)
    throw err
  }
}