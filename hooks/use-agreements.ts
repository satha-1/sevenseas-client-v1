"use client"
import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { Agreement } from "@/types/Agreement"
import { agreement_api as api, agreement_fetcher as fetcher } from "@/lib/swr-config"
import { useCallback, useEffect } from "react"
import { safeLocalStorage } from "@/lib/safeLocalStorage"

// Cache key factory for consistency
const CACHE_KEYS = {
  agreements: "/agreements",
  agreement: (id: string) => `/agreements/${id}`,
  agreementsByStatus: (status: string) => `/agreements?status=${status}`,
  agreementsByBuyer: (buyerId: string) => `/agreements/buyer/${buyerId}`,
  upcomingPayments: (days?: number) =>
    days ? `/agreements/upcoming-payments?days=${days}` : "/agreements/upcoming-payments",
  agreementStats: "/agreements/stats",
} as const

// Optimistic update helper
const optimisticUpdate = async <T,>(key: string | string[], updateFn: () => Promise<T>, optimisticData?: any) => {
  const keys = Array.isArray(key) ? key : [key]

  try {
    if (optimisticData !== undefined) {
      keys.forEach((k) => {
        globalMutate(k, optimisticData, false)
      })
    }
    const result = await updateFn()
    await Promise.all(keys.map((k) => globalMutate(k)))

    return result
  } catch (error) {
    await Promise.all(keys.map((k) => globalMutate(k)))
    throw error
  }
}

// Main hook for fetching all agreements
export function useAgreements(options?: {
  status?: string
  buyerId?: string
  prefetch?: boolean
  refreshInterval?: number
  revalidateOnFocus?: boolean
}) {
  const { status, buyerId, prefetch = true, refreshInterval = 60000, revalidateOnFocus = true } = options || {}
  const { cache } = useSWRConfig()

  // Build cache key based on filters
  let cacheKey: string = CACHE_KEYS.agreements
  if (status) cacheKey = CACHE_KEYS.agreementsByStatus(status)
  if (buyerId) cacheKey = CACHE_KEYS.agreementsByBuyer(buyerId)

  const { data, error, isLoading, isValidating, mutate } = useSWR<Agreement[]>(cacheKey, fetcher, {
    refreshInterval,
    revalidateOnFocus,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      const items: Agreement[] = Array.isArray(data) ? (data as Agreement[]) : (data && (data as any).data ? (data as any).data : [])
      if (prefetch && items.length > 0) {
        items.slice(0, 5).forEach((agreement) => {
          if (agreement?.id) globalMutate(CACHE_KEYS.agreement(agreement.id), agreement, false)
        })
      }
    },
  })

  useEffect(() => {
    if (prefetch && data) {
      const items: Agreement[] = Array.isArray(data) ? (data as Agreement[]) : (data && (data as any).data ? (data as any).data : [])
      if (items.length === 0) return

      const prefetchAgreements = async () => {
        const agreementsToPrefetch = items.slice(0, 3)
        await Promise.all(
          agreementsToPrefetch.map((agreement) =>
            agreement?.id ? api.get(CACHE_KEYS.agreement(agreement.id)).catch(() => {}) : Promise.resolve(null),
          ),
        )
      }
      prefetchAgreements()
    }
  }, [data, prefetch])

  const createAgreement = useCallback(
    async (agreementData: Omit<Agreement, "id">) => {
      const storedUser = safeLocalStorage.getItem("sevenseas_user")
      const user = storedUser ? JSON.parse(storedUser) : null
      const userId = user?.id || null
      agreementData.createdBy = user.id
      const tempId = `temp-${Date.now()}`
      const optimisticAgreement = { ...agreementData, id: tempId } as Agreement

      return optimisticUpdate(
        [
          CACHE_KEYS.agreements,
          ...(status ? [CACHE_KEYS.agreementsByStatus(status)] : []),
          ...(buyerId ? [CACHE_KEYS.agreementsByBuyer(buyerId)] : []),
        ],
        async () => {
          const response = await api.post("/agreements", agreementData)
          return response.data
        },
        (currentData: Agreement[] = []) => [...currentData, optimisticAgreement],
      )
    },
    [status, buyerId],
  )

  const updateAgreement = useCallback(
    async (id: string, updates: Partial<Agreement>) => {
      return optimisticUpdate(
        [
          CACHE_KEYS.agreements,
          CACHE_KEYS.agreement(id),
          ...(status ? [CACHE_KEYS.agreementsByStatus(status)] : []),
          ...(buyerId ? [CACHE_KEYS.agreementsByBuyer(buyerId)] : []),
        ],
        async () => {
          const response = await api.put(`/agreements/${id}`, updates)
          return response.data
        },
        (currentData: any) => {
          // Handle different data structures that might be in the cache
          if (Array.isArray(currentData)) {
            return currentData.map((agreement) => (agreement.id === id ? { ...agreement, ...updates } : agreement))
          } else if (currentData && currentData.data && Array.isArray(currentData.data)) {
            return {
              ...currentData,
              data: currentData.data.map((agreement: Agreement) => (agreement.id === id ? { ...agreement, ...updates } : agreement))
            }
          } else if (currentData && currentData.id === id) {
            // Single agreement object
            return { ...currentData, ...updates }
          } else {
            // Fallback: return currentData as is or empty array
            return currentData || []
          }
        },
      )
    },
    [status, buyerId],
  )

  const deleteAgreement = useCallback(
    async (id: string) => {
      return optimisticUpdate(
        [
          CACHE_KEYS.agreements,
          CACHE_KEYS.agreement(id),
          ...(status ? [CACHE_KEYS.agreementsByStatus(status)] : []),
          ...(buyerId ? [CACHE_KEYS.agreementsByBuyer(buyerId)] : []),
        ],
        async () => {
          const response = await api.delete(`/agreements/${id}`)
          return response.data
        },
        (currentData: Agreement[] = []) => currentData.filter((agreement) => agreement.id !== id),
      )
    },
    [status, buyerId],
  )

  return {
    agreements: Array.isArray(data) ? (data as Agreement[]) : data && (data as any).data ? (data as any).data : [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createAgreement,
    updateAgreement,
    deleteAgreement,
    refresh: () => mutate(),
    clear: () => mutate([], false),
  }
}

// Modified hook for fetching signed agreements by current user (client-side filtering)
export function useSignedAgreementsByCurrentUser() {
  const storedUser = safeLocalStorage.getItem("sevenseas_user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const userId = user?.id;

  const {
    agreements,
    isLoading,
    isValidating,
    isError,
    error,
    refresh,
  } = useAgreements();

const filteredAgreements = Array.isArray(agreements)
  ? agreements.filter(
      (agreement) =>
        agreement.status === "Signed" &&
        agreement.createdBy?._id === userId
    )
  : [];

  return {
    agreements: filteredAgreements,
    isLoading,
    isValidating,
    isError,
    error,
    refresh,
  };
}


// Hook for fetching a single agreement
export function useAgreement(
  id: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
    refreshInterval?: number
  },
) {
  const { revalidateOnMount = true, suspense = false, refreshInterval = 60000 } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<Agreement>(
    id ? CACHE_KEYS.agreement(id) : null,
    fetcher,
    {
      revalidateOnMount,
      suspense,
      refreshInterval,
      fallbackData: id
        ? cache.get(CACHE_KEYS.agreements)?.data?.find((agreement: Agreement) => agreement.id === id)
        : undefined,
    },
  )

  const updateAgreement = useCallback(
    async (updates: Partial<Agreement>) => {
      if (!id) throw new Error("Agreement ID is required")

      return optimisticUpdate(
        [CACHE_KEYS.agreement(id), CACHE_KEYS.agreements],
        async () => {
          const response = await api.put(`/agreements/${id}`, updates)
          return response.data
        },
        data ? { ...data, ...updates } : undefined,
      )
    },
    [id, data],
  )

  const deleteAgreement = useCallback(async () => {
    if (!id) throw new Error("Agreement ID is required")

    return optimisticUpdate([CACHE_KEYS.agreement(id), CACHE_KEYS.agreements], async () => {
      const response = await api.delete(`/agreements/${id}`)
      globalMutate(CACHE_KEYS.agreement(id), undefined, false)
      return response.data
    })
  }, [id])

  const markInstallmentPaid = useCallback(
    async (installmentIndex: number) => {
      if (!id) throw new Error("Agreement ID is required")

      return optimisticUpdate(
        [CACHE_KEYS.agreement(id), CACHE_KEYS.agreements],
        async () => {
          const response = await api.patch(`/agreements/${id}/installments/${installmentIndex}`)
          return response.data
        },
        data
          ? {
              ...data,
              installments: data.installments.map((installment, index) =>
                index === installmentIndex ? { ...installment, paid: true } : installment,
              ),
              status: data.installments.every((inst, idx) => (idx === installmentIndex ? true : inst.paid))
                ? "Completed"
                : data.status,
              nextPaymentDate:
                data.installments.find((inst, idx) => !inst.paid && idx !== installmentIndex)?.date || null,
            }
          : undefined,
      )
    },
    [id, data],
  )

  return {
    agreement: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateAgreement,
    deleteAgreement,
    markInstallmentPaid,
    refresh: () => mutate(),
  }
}

// Hook for upcoming payments
export function useUpcomingPayments(days?: number) {
  const cacheKey = CACHE_KEYS.upcomingPayments(days)

  const { data, error, isLoading, isValidating, mutate } = useSWR<Agreement[]>(cacheKey, fetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: true,
    revalidateOnMount: true,
  })

  return {
    upcomingPayments: data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    refresh: () => mutate(),
  }
}

// Hook for agreement statistics
export function useAgreementStats() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<
    {
      status: string
      count: number
      totalValue: number
      avgPayment: number
    }[]
  >(CACHE_KEYS.agreementStats, fetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: true,
    revalidateOnMount: true,
  })

  return {
    stats: data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    refresh: () => mutate(),
  }
}

// Utility hook for prefetching
export function usePrefetchAgreement() {
  const prefetch = useCallback((id: string) => {
    globalMutate(
      CACHE_KEYS.agreement(id),
      api.get(`/agreements/${id}`).then((res) => res.data.data),
      false,
    )
  }, [])

  return prefetch
}

// Global cache management utilities
export const agreementsCache = {
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && key.includes("/agreements")) {
        globalMutate(key, undefined, false)
      }
    })
  },

  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const agreementKeys = keys.filter((key) => typeof key === "string" && key.includes("/agreements"))
    await Promise.all(agreementKeys.map((key) => globalMutate(key)))
  },

  prefetchMany: async (ids: string[]) => {
    await Promise.all(
      ids.map((id) =>
        globalMutate(
          CACHE_KEYS.agreement(id),
          api.get(`/agreements/${id}`).then((res) => res.data.data),
          false,
        ),
      ),
    )
  },
}
