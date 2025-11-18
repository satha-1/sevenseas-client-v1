"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { Lot } from "@/types/Lot"
import { site_api as api, site_fetcher as fetcher } from "@/lib/swr-config"
import { useCallback, useEffect } from "react"

// Cache key factory for consistency
const CACHE_KEYS = {
  siteLots: (siteId: string) => `/lots/sites/${siteId}/lots`,
  lot: (lotId: string) => `/lots/${lotId}`,
  lotsByStatus: (siteId: string, status: string) => `/sites/${siteId}/lots?status=${status}`,
  lotsByType: (siteId: string, type: string) => `/sites/${siteId}/lots?type=${type}`,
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

export function useLots(options?: {
  status?: string
  type?: string
  prefetch?: boolean
  refreshInterval?: number
}) {
  const { status, type, prefetch = true, refreshInterval = 30000 } = options || {}
  const { cache } = useSWRConfig()

  // Build cache key based on filters
  let cacheKey: string = CACHE_KEYS.siteLots("all")
  if (status) cacheKey = CACHE_KEYS.lotsByStatus("all", status)
  if (type) cacheKey = CACHE_KEYS.lotsByType("all", type)

  const { data, error, isLoading, isValidating, mutate } = useSWR<Lot[]>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      if (prefetch && data?.length > 0) {
        data.slice(0, 5).forEach((lot) => {
          if (lot.id) {
            globalMutate(CACHE_KEYS.lot(lot.id), lot, false)
          }
        })
      }
    },
  })

  // Prefetch related data
  useEffect(() => {
    if (prefetch && data && data.length > 0) {
      const prefetchLots = async () => {
        const lotsToPrefetch = data.slice(0, 3)
        await Promise.all(lotsToPrefetch.map((lot) => api.get(CACHE_KEYS.lot(lot.id)).catch(() => {})))
      }
      prefetchLots()
    }
  }, [data, prefetch])

  return {
    lots: data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    refresh: () => mutate(),
    clear: () => mutate([], false),
  }
}

// Hook for fetching lots for a specific site
export function useSiteLots(
  siteId: string | null,
  options?: {
    status?: string
    type?: string
    prefetch?: boolean
    refreshInterval?: number
  },
) {
  const { status, type, prefetch = true, refreshInterval = 30000 } = options || {}
  const { cache } = useSWRConfig()

  const cacheKey = siteId
    ? status
      ? CACHE_KEYS.lotsByStatus(siteId, status)
      : type
        ? CACHE_KEYS.lotsByType(siteId, type)
        : CACHE_KEYS.siteLots(siteId)
    : null

  const { data, error, isLoading, isValidating, mutate } = useSWR<Lot[]>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      if (prefetch && data?.length > 0) {
        data.slice(0, 5).forEach((lot) => {
          globalMutate(CACHE_KEYS.lot(lot.id), lot, false)
        })
      }
    },
  })

  // Prefetch related data
  useEffect(() => {
    if (prefetch && data && data.length > 0) {
      const prefetchLots = async () => {
        const lotsToPrefetch = data.slice(0, 3)
        await Promise.all(lotsToPrefetch.map((lot) => api.get(CACHE_KEYS.lot(lot.id)).catch(() => {})))
      }
      prefetchLots()
    }
  }, [data, prefetch])

  const createLot = useCallback(
    async (lotData: Omit<Lot, "id">) => {
      const tempId = `temp-${Date.now()}`
      const optimisticLot = { ...lotData, id: tempId, siteId } as Lot
      if (!siteId) throw new Error("Site ID is required")
      return optimisticUpdate(
        [CACHE_KEYS.siteLots(siteId)],
        async () => {
          const response = await api.post('/lots', { ...lotData, siteId })
          return response.data
        },
        (currentData: Lot[] = []) => [...currentData, optimisticLot],
      )
    },
    [siteId],
  )

  const updateLot = useCallback(
    async (lotId: string, updates: Partial<Lot>) => {
      if (!siteId) throw new Error("Site ID is required")

      return optimisticUpdate(
        [CACHE_KEYS.siteLots(siteId), CACHE_KEYS.lot(lotId)],
        async () => {
          const response = await api.put(`/lots/${lotId}`, updates)
          return response.data
        },
        (currentData: Lot[] = []) => currentData.map((lot) => (lot.id === lotId ? { ...lot, ...updates } : lot)),
      )
    },
    [siteId],
  )

  const deleteLot = useCallback(
    async (lotId: string) => {
      if (!siteId) throw new Error("Site ID is required")
      return optimisticUpdate(
        [CACHE_KEYS.siteLots(siteId), CACHE_KEYS.lot(lotId)],
        async () => {
          const response = await api.delete(`/lots/${lotId}`)
          return response.data
        },
        (currentData: Lot[] = []) => currentData.filter((lot) => lot.id !== lotId),
      )
    },
    [siteId],
  )

  const getLotById = useCallback(
    async (lotId: string) => {
      if (!lotId) throw new Error("Lot ID is required")

      const cachedLot = cache.get(CACHE_KEYS.lot(lotId))
      if (cachedLot) return cachedLot as Lot

      const response = await api.get(`/lots/${lotId}`)
      return response.data
    }
    , [siteId, cache],
  )

  return {
    lots: data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createLot,
    updateLot,
    getLotById,
    deleteLot,
    // Utility functions
    refresh: () => mutate(),
    clear: () => mutate([], false),
  }
}

// Hook for fetching a single lot
export function useLot(
  lotId: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
  },
) {
  const { revalidateOnMount = true, suspense = false } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<Lot>(lotId ? CACHE_KEYS.lot(lotId) : null, fetcher, {
    revalidateOnMount,
    suspense,
  })

  const updateLot = useCallback(
    async (updates: Partial<Lot>) => {
      if (!lotId) throw new Error("Lot ID is required")
      if (!data) throw new Error("Lot data not available")

      const siteId = data.siteId

      return optimisticUpdate(
        [CACHE_KEYS.lot(lotId), CACHE_KEYS.siteLots(siteId)],
        async () => {
          const response = await api.put(`/lots/${lotId}`, updates)
          return response.data
        },
        { ...data, ...updates },
      )
    },
    [lotId, data],
  )

  const deleteLot = useCallback(async () => {
    if (!lotId) throw new Error("Lot ID is required")
    if (!data) throw new Error("Lot data not available")

    const siteId = data.siteId

    return optimisticUpdate([CACHE_KEYS.lot(lotId), CACHE_KEYS.siteLots(siteId)], async () => {
      const response = await api.delete(`/lots/${lotId}`)
      globalMutate(CACHE_KEYS.lot(lotId), undefined, false)
      return response.data
    })
  }, [lotId, data])

  return {
    lot: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateLot,
    deleteLot,
    refresh: () => mutate(),
  }
}

// Utility hook for prefetching
export function usePrefetchLot() {
  const prefetch = useCallback((lotId: string) => {
    // This will add the data to SWR's cache
    globalMutate(
      CACHE_KEYS.lot(lotId),
      api.get(`/lots/${lotId}`).then((res) => res.data.data),
      false,
    )
  }, [])

  return prefetch
}

// Hook for batch operations
export function useBatchLotOperations() {
  const batchUpdate = useCallback(async (updates: Array<{ id: string; data: Partial<Lot>; siteId: string }>) => {
    const lotsBySite = new Map<string, string[]>()

    console.log("batchUpdate " ,updates)

    updates.forEach(({ id, siteId }) => {
      if (!lotsBySite.has(siteId)) {
        lotsBySite.set(siteId, [])
      }
      lotsBySite.get(siteId)?.push(id)
    })

    const keys = [
      ...updates.map(({ id }) => CACHE_KEYS.lot(id)),
      ...Array.from(lotsBySite.keys()).map((siteId) => CACHE_KEYS.siteLots(siteId)),
    ]

    return optimisticUpdate(keys, async () => {
      const response = await api.put("/lots/bulk", {
        updates: updates
      })
      return response.data
    })
  }, [])

  const batchDelete = useCallback(async (lots: Array<{ id: string; siteId: string }>) => {
    const lotsBySite = new Map<string, string[]>()

    lots.forEach(({ id, siteId }) => {
      if (!lotsBySite.has(siteId)) {
        lotsBySite.set(siteId, [])
      }
      lotsBySite.get(siteId)?.push(id)
    })

    const lotIds = lots.map((lot) => lot.id)

    // Create a list of all cache keys to invalidate
    const keys = [
      ...lotIds.map((id) => CACHE_KEYS.lot(id)),
      ...Array.from(lotsBySite.keys()).map((siteId) => CACHE_KEYS.siteLots(siteId)),
    ]

    return optimisticUpdate(keys, async () => {
      const response = await api.post("/lots/bulk", { ids: lotIds })
      lotIds.forEach((id) => globalMutate(CACHE_KEYS.lot(id), undefined, false))
      return response.data
    })
  }, [])

  const bulkCreate = useCallback(async (lots: Omit<Lot, "id">[]) => {
    if (!lots || lots.length === 0) throw new Error("No lots provided for bulk create")

    const siteId = lots[0].siteId
    if (!siteId) throw new Error("All lots must belong to the same site")

    const tempLots = lots.map((lot, idx) => ({
      ...lot,
      id: `temp-${Date.now()}-${idx}`,
    })) as Lot[]

    return optimisticUpdate(
      [CACHE_KEYS.siteLots(siteId)],
      async () => {
        const response = await api.post("/lots/bulk", { lots })
        return response.data
      },
      (currentData: Lot[] = []) => [...currentData, ...tempLots],
    )
  }, [])

  return { batchUpdate, batchDelete, bulkCreate }
}

// Global cache management utilities
export const lotsCache = {
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && (key.includes("/lots") || key.includes("/sites"))) {
        globalMutate(key, undefined, false)
      }
    })
  },

  // Revalidate all lots data
  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const lotKeys = keys.filter((key) => typeof key === "string" && (key.includes("/lots") || key.includes("/sites")))
    await Promise.all(lotKeys.map((key) => globalMutate(key)))
  },

  // Clear lots for a specific site
  clearSiteLots: (siteId: string) => {
    globalMutate(CACHE_KEYS.siteLots(siteId), undefined, false)
  },

  // Revalidate lots for a specific site
  revalidateSiteLots: (siteId: string) => {
    globalMutate(CACHE_KEYS.siteLots(siteId))
  },

  // Prefetch multiple lots
  prefetchMany: async (lotIds: string[]) => {
    await Promise.all(
      lotIds.map((id) =>
        globalMutate(
          CACHE_KEYS.lot(id),
          api.get(`/lots/${id}`).then((res) => res.data.data),
          false,
        ),
      ),
    )
  },
}
