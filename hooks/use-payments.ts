"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { Payment } from "@/types/Payment"
import { payment_api as api, payment_fetcher as fetcher } from "@/lib/swr-config"
import { useCallback, useEffect } from "react"

const CACHE_KEYS = {
  payments: "/payments",
  payment: (id: string) => `/payments/${id}`,
  paymentsByType: (type: string) => `/payments?paymentType=${type}`,
} as const

const optimisticUpdate = async <T,>(key: string | string[], updateFn: () => Promise<T>, optimisticData?: any) => {
  const keys = Array.isArray(key) ? key : [key]

  try {
    if (optimisticData !== undefined) {
      keys.forEach((k) => globalMutate(k, optimisticData, false))
    }

    const result = await updateFn()

    await Promise.all(keys.map((k) => globalMutate(k)))

    return result
  } catch (error) {
    await Promise.all(keys.map((k) => globalMutate(k)))
    throw error
  }
}

// Fetch all payments hook
export function usePayments(options?: { paymentType?: string; prefetch?: boolean; refreshInterval?: number }) {
  const { paymentType, prefetch = true, refreshInterval = 30000 } = options || {}
  const { cache } = useSWRConfig()

  let cacheKey: string = CACHE_KEYS.payments
  if (paymentType) cacheKey = CACHE_KEYS.paymentsByType(paymentType)

  const { data, error, isLoading, isValidating, mutate } = useSWR<{ payments: Payment[] }>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (response) => {
      const payments = response?.payments || []
      if (prefetch && Array.isArray(payments) && payments.length > 0) {
        payments.slice(0, 5).forEach((payment) => {
          if (payment._id) globalMutate(CACHE_KEYS.payment(payment._id), payment, false)
        })
      }
    },
  })

  useEffect(() => {
    const payments = data?.payments || []
    if (prefetch && Array.isArray(payments) && payments.length > 0) {
      const prefetchPayments = async () => {
        const paymentsToPrefetch = payments.slice(0, 3)
        // Ensure paymentsToPrefetch is an array and has valid payment objects
        if (Array.isArray(paymentsToPrefetch) && paymentsToPrefetch.length > 0) {
          await Promise.all(
            paymentsToPrefetch
              .filter((payment) => payment && payment._id) // Filter out invalid payments
              .map((payment) => api.get(CACHE_KEYS.payment(payment._id)).catch(() => {})),
          )
        }
      }
      prefetchPayments()
    }
  }, [data, prefetch])

  // Create payment (formData because of optional file)
  const createPayment = useCallback(
    async (formData: FormData) => {
      console.log("=== CREATE PAYMENT HOOK ===")
      console.log("FormData entries:")
      for (const [key, value] of formData.entries()) {
        console.log(`  ${key}:`, value)
      }
      
      return optimisticUpdate(
        [CACHE_KEYS.payments, ...(paymentType ? [CACHE_KEYS.paymentsByType(paymentType)] : [])],
        async () => {
          console.log("Making API request to POST /payments")
          console.log("Request headers: multipart/form-data")
          const response = await api.post("/payments", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          })
          console.log("API Response:", response.data)
          return response.data
        },
      )
    },
    [paymentType],
  )

  // Update payment status
  const updatePayment = useCallback(
    async (paymentId: string, updates: Partial<Payment>) => {
      return optimisticUpdate(
        [CACHE_KEYS.payments, CACHE_KEYS.payment(paymentId), ...(paymentType ? [CACHE_KEYS.paymentsByType(paymentType)] : [])],
        async () => {
          const response = await api.put(`/payments/${paymentId}`, updates )
          return response.data
        },
        // Optimistic update
        {
          payments: (data?.payments || []).map((payment) => 
            payment._id === paymentId ? { ...payment, ...updates } : payment
          ),
        }
      )
    },
    [paymentType, data?.payments],
  )

  return {
    payments: data?.payments || [], // Extract payments from response object
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createPayment,
    updatePayment,
    refresh: () => mutate(),
    clear: () => mutate({ payments: [] }, false), // Updated clear function
  }
}
