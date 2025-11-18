"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { Site, AdvancedSite } from "@/types/Site"
import type { Lot } from "@/types/Lot"
import { site_api as api, site_fetcher as fetcher } from "@/lib/swr-config"
import { useCallback, useEffect } from "react"

// Cache key factory for consistency
const CACHE_KEYS = {
  sites: "/sites",
  site: (id: string) => `/sites/${id}`,
  sitesByStatus: (status: string) => `/sites?status=${status}`,
  sitesByUser: (userId: string) => `/sites?userId=${userId}`,
} as const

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

// Main hook for fetching all sites
export function useSites(options?: {
  status?: string
  userId?: string
  prefetch?: boolean
  refreshInterval?: number
}) {
  const { status, userId, prefetch = true, refreshInterval = 30000 } = options || {}
  const { cache } = useSWRConfig()

  let cacheKey: string = CACHE_KEYS.sites
  if (status) cacheKey = CACHE_KEYS.sitesByStatus(status)
  if (userId) cacheKey = CACHE_KEYS.sitesByUser(userId)

  const { data, error, isLoading, isValidating, mutate } = useSWR<Site[]>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      if (prefetch && data.length > 0) {
        data.slice(0, 5).forEach((site) => {
          globalMutate(CACHE_KEYS.site(site.id), site, false)
        })
      }
    },
  })

  // Prefetch related data
  useEffect(() => {
    if (prefetch && data && data.length > 0) {
      const prefetchSites = async () => {
        const sitesToPrefetch = data.slice(0, 3)
        await Promise.all(sitesToPrefetch.map((site) => api.get(CACHE_KEYS.site(site.id)).catch(() => {})))
      }
      prefetchSites()
    }
  }, [data, prefetch])

  const createSite = useCallback(
    async (siteData: Omit<Site, "id"> & { lots?: Lot[] }) => {
      const tempId = `temp-${Date.now()}`;
      
      // Prepare optimistic data
      const optimisticSite = {
        ...siteData,
        id: tempId,
        totalLots: siteData.lots?.length || 0,
        availableLots: siteData.lots?.filter(lot => lot.status === 'Available').length || 0
      };

      return optimisticUpdate(
        [CACHE_KEYS.sites],
        async () => {
          // Send complete data including lots in one request
          const response = await api.post("/sites", {
            ...siteData,
            // Convert lots to the format backend expects
            lots: siteData.lots?.map(lot => ({
              lotNumber: lot.lotNumber,
              size: lot.size,
              listingPrice: lot.listingPrice,
              status: lot.status
            }))
          });

          return response.data;
        },
        (currentData: Site[] = []) => [...currentData, optimisticSite]
      );
    },
    []
  );

  const updateSite = useCallback(async (id: string, updates: Partial<Site>) => {
    return optimisticUpdate(
      [CACHE_KEYS.sites, CACHE_KEYS.site(id)],
      async () => {
        const response = await api.put(`/sites/${id}`, updates)
        return response.data
      },
      (currentData: Site[] = []) => currentData.map((site) => (site.id === id ? { ...site, ...updates } : site)),
    )
  }, [])

  const deleteSite = useCallback(async (id: string) => {
    return optimisticUpdate(
      [CACHE_KEYS.sites, CACHE_KEYS.site(id)],
      async () => {
        const response = await api.delete(`/sites/${id}`)
        return response.data
      },
      (currentData: Site[] = []) => currentData.filter((site) => site.id !== id),
    )
  }, [])

  const getSiteById = useCallback(
      async (id: string) => {
        if (!id) throw new Error("Site ID is required")

        const cachedSite = cache.get(CACHE_KEYS.site(id))
        if (cachedSite) return cachedSite

        const response = await api.get(`/sites/${id}`)
        return response.data
      }
    , [cache]
  )

  return {
    sites: data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createSite,
    updateSite,
    getSiteById,
    deleteSite,
    // Utility functions
    refresh: () => mutate(),
    clear: () => mutate([], false),
  }
}

// Hook for fetching a single site
export function useSite(
  id: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
  },
) {
  const { revalidateOnMount = true, suspense = false } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<AdvancedSite>(id ? CACHE_KEYS.site(id) : null, fetcher, {
    revalidateOnMount,
    suspense,
    // Share data from sites list if available
    fallbackData: id ? cache.get(CACHE_KEYS.sites)?.data?.find((site: AdvancedSite) => site.id === id) : undefined,
  })

  const updateSite = useCallback(
    async (id: string, updates: Partial<AdvancedSite>) => {
      if (!id) throw new Error("Site ID is required")

      return optimisticUpdate(
        [CACHE_KEYS.site(id), CACHE_KEYS.sites],
        async () => {
          const response = await api.put(`/sites/${id}`, updates)
          return response.data
        },
        data ? { ...data, ...updates } : undefined,
      )
    },
    [id, data],
  )

  const deleteSite = useCallback(async () => {
    if (!id) throw new Error("Site ID is required")

    return optimisticUpdate([CACHE_KEYS.site(id), CACHE_KEYS.sites], async () => {
      const response = await api.delete(`/sites/${id}`)
      // Invalidate the single site cache
      globalMutate(CACHE_KEYS.site(id), undefined, false)
      return response.data
    })
  }, [id])

  return {
    site: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateSite,
    deleteSite,
    refresh: () => mutate(),
  }
}

// Utility hook for prefetching
export function usePrefetchSite() {
  const prefetch = useCallback((id: string) => {
    // This will add the data to SWR's cache
    globalMutate(
      CACHE_KEYS.site(id),
      api.get(`/sites/${id}`).then((res) => res.data.data),
      false,
    )
  }, [])

  return prefetch
}

// Hook for batch operations
export function useBatchSiteOperations() {
  const batchUpdate = useCallback(async (updates: Array<{ id: string; data: Partial<Site> }>) => {
    const keys = [CACHE_KEYS.sites, ...updates.map(({ id }) => CACHE_KEYS.site(id))]

    return optimisticUpdate(keys, async () => {
      const response = await api.post("/sites/batch-update", { updates })
      return response.data
    })
  }, [])

  const batchDelete = useCallback(async (ids: string[]) => {
    const keys = [CACHE_KEYS.sites, ...ids.map((id) => CACHE_KEYS.site(id))]

    return optimisticUpdate(keys, async () => {
      const response = await api.post("/sites/batch-delete", { ids })
      // Clear individual caches
      ids.forEach((id) => globalMutate(CACHE_KEYS.site(id), undefined, false))
      return response.data
    })
  }, [])

  return { batchUpdate, batchDelete }
}

// Global cache management utilities
export const sitesCache = {
  // Clear all sites-related cache
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && key.includes("/sites")) {
        globalMutate(key, undefined, false)
      }
    })
  },

  // Revalidate all sites data
  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const siteKeys = keys.filter((key) => typeof key === "string" && key.includes("/sites"))
    await Promise.all(siteKeys.map((key) => globalMutate(key)))
  },

  // Prefetch multiple sites
  prefetchMany: async (ids: string[]) => {
    await Promise.all(
      ids.map((id) =>
        globalMutate(
          CACHE_KEYS.site(id),
          api.get(`/sites/${id}`).then((res) => res.data.data),
          false,
        ),
      ),
    )
  },
}
