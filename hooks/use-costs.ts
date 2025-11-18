// "use client"

// import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
// import { api, fetcher } from "@/lib/swr-config"
// import { useCallback, useState } from "react"
// import { SiteCost, SiteCostListResponse, SiteCostResponse, SiteCostCreateData, SiteCostUpdateData } from "@/types/Cost";

// const CACHE_KEYS = {
//   siteCosts: (params?: string) => `/site-costs${params ? `?${params}` : ""}`,
//   siteCost: (id: string) => `/site-costs/${id}`,
//   siteCostsBySite: (siteId: string) => `/site-costs?siteId=${siteId}`,
// } as const

// const optimisticUpdate = async <T,>(key: string | string[], updateFn: () => Promise<T>, optimisticData?: any) => {
//   const keys = Array.isArray(key) ? key : [key]

//   try {
//     if (optimisticData !== undefined) {
//       keys.forEach((k) => {
//         globalMutate(k, optimisticData, false)
//       })
//     }
//     const result = await updateFn()
//     await Promise.all(keys.map((k) => globalMutate(k)))

//     return result
//   } catch (error) {
//     await Promise.all(keys.map((k) => globalMutate(k)))
//     throw error
//   }
// }

// export function useSiteCosts(options?: {
//   siteId?: string
//   costCategory?: string
//   costType?: string
//   method?: string
//   minAmount?: number
//   maxAmount?: number
//   sort?: string
//   page?: number
//   limit?: number
//   prefetch?: boolean
//   refreshInterval?: number
// }) {
//   const {
//     siteId,
//     costCategory,
//     costType,
//     method,
//     minAmount,
//     maxAmount,
//     sort,
//     page,
//     limit,
//     prefetch = true,
//     refreshInterval = 30000,
//   } = options || {}

//   const query = new URLSearchParams()
//   if (siteId) query.append("siteId", siteId)
//   if (costCategory) query.append("costCategory", costCategory)
//   if (costType) query.append("costType", costType)
//   if (method) query.append("method", method)
//   if (minAmount) query.append("minAmount", minAmount.toString())
//   if (maxAmount) query.append("maxAmount", maxAmount.toString())
//   if (sort) query.append("sort", sort)
//   if (page) query.append("page", page.toString())
//   if (limit) query.append("limit", limit.toString())

//   const cacheKey = CACHE_KEYS.siteCosts(query.toString())

//   const { data, error, isLoading, isValidating, mutate } = useSWR<SiteCostListResponse>(cacheKey, fetcher, {
//     refreshInterval,
//     revalidateIfStale: true,
//     revalidateOnMount: true,
//     onSuccess: (data) => {
//       if (prefetch && data?.data?.length > 0) {
//         data.data.slice(0, 5).forEach((cost) => {
//           if (cost._id) {
//             globalMutate(CACHE_KEYS.siteCost(cost._id), cost, false)
//           }
//         })
//       }
//     },
//   })

//   return {
//     costs: data?.data || [],
//     isLoading: !error && !data,
//     isValidating,
//     isError: !!error,
//     error,
//     mutate,
//     refresh: () => mutate(),
//     clear: () => mutate(undefined, false),
//   }
// }

// export function useSiteCost(
//   id: string | null,
//   options?: {
//     revalidateOnMount?: boolean
//     suspense?: boolean
//   },
// ) {
//   const { revalidateOnMount = true, suspense = false } = options || {}
//   const { cache } = useSWRConfig()

//   const { data, error, isLoading, isValidating, mutate } = useSWR<SiteCostResponse>(
//     id ? CACHE_KEYS.siteCost(id) : null,
//     fetcher,
//     {
//       revalidateOnMount,
//       suspense,
//     },
//   )

//   const updateSiteCost = useCallback(
//     async (updates: SiteCostUpdateData) => {
//       if (!id) throw new Error("Site cost ID is required for update")
//       if (!data) throw new Error("Site cost data not available for optimistic update")

//       return optimisticUpdate(
//         [CACHE_KEYS.siteCost(id), CACHE_KEYS.siteCosts()],
//         async () => {
//           const response = await api.put(`/site-costs/${id}`, updates)
//           return response.data
//         },
//         { data: { ...data.data, ...updates } },
//       )
//     },
//     [id, data],
//   )

//   const deleteSiteCost = useCallback(async () => {
//     console.log(">>>>>>>>>>>>>>", id)

//     if (!id) throw new Error("Site cost ID is required for deletion")
//     if (!data) throw new Error("Site cost data not available for optimistic deletion")

//     return optimisticUpdate([CACHE_KEYS.siteCost(id), CACHE_KEYS.siteCosts()], async () => {
//       const response = await api.delete(`/site-costs/${id}`)
//       globalMutate(CACHE_KEYS.siteCost(id), undefined, false)
//       return response.data
//     })
//   }, [id, data])

//   return {
//     cost: data?.data || null,
//     isLoading: !error && !data,
//     isValidating,
//     isError: !!error,
//     error,
//     mutate,
//     updateSiteCost,
//     deleteSiteCost,
//     refresh: () => mutate(),
//   }
// }

// export function useSiteCostsBySiteId(siteId: string | null) {
//   const { data, error, isLoading, isValidating, mutate } = useSWR<SiteCostListResponse>(
//     siteId ? CACHE_KEYS.siteCostsBySite(siteId) : null,
//     fetcher,
//     {
//       revalidateOnFocus: false,
//       revalidateOnReconnect: true,
//     },
//   )

//   return {
//     costs: data || [],
//     isLoading: !error && !data,
//     isValidating,
//     isError: !!error,
//     error,
//     mutate,
//     refresh: () => mutate(),
//   }
// }

// export function useCreateSiteCost() {
//   const { cache } = useSWRConfig()
//   const [isMutating, setIsMutating] = useState(false)

//   const createSiteCost = useCallback(async (costData: SiteCostCreateData) => {
//     setIsMutating(true)
//     try {
//       const result = await optimisticUpdate(
//         [CACHE_KEYS.siteCosts()],
//         async () => {
//           const response = await api.post("/site-costs", costData)
//           return response.data
//         },
//         undefined,
//       )
//       return result
//     } finally {
//       setIsMutating(false)
//     }
//   }, [])

//   return { createSiteCost, isMutating }
// }

// export const siteCostsCache = {
//   clearAll: () => {
//     const { cache } = useSWRConfig()
//     const keys = Array.from(cache.keys())
//     keys.forEach((key) => {
//       if (typeof key === "string" && key.includes("/site-costs")) {
//         globalMutate(key, undefined, false)
//       }
//     })
//   },

//   revalidateAll: async () => {
//     const { cache } = useSWRConfig()
//     const keys = Array.from(cache.keys())
//     const costKeys = keys.filter((key) => typeof key === "string" && key.includes("/site-costs"))
//     await Promise.all(costKeys.map((key) => globalMutate(key)))
//   },

//   prefetchSiteCost: async (id: string) => {
//     await globalMutate(
//       CACHE_KEYS.siteCost(id),
//       api.get(`/site-costs/${id}`).then((res) => res.data.data),
//       false,
//     )
//   },
// }

"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import { api, fetcher } from "@/lib/swr-config"
import { useCallback, useState } from "react"
import type { SiteCostListResponse, SiteCostResponse, SiteCostCreateData, SiteCostUpdateData } from "@/types/Cost"

const CACHE_KEYS = {
  siteCosts: (params?: string) => `/site-costs${params ? `?${params}` : ""}`,
  siteCost: (id: string) => `/site-costs/${id}`,
  siteCostsBySite: (siteId: string) => `/site-costs?siteId=${siteId}`,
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

export function useSiteCosts(options?: {
  siteId?: string
  costCategory?: string
  costType?: string
  method?: string
  minAmount?: number
  maxAmount?: number
  sort?: string
  page?: number
  limit?: number
  prefetch?: boolean
  refreshInterval?: number
}) {
  const {
    siteId,
    costCategory,
    costType,
    method,
    minAmount,
    maxAmount,
    sort,
    page,
    limit,
    prefetch = true,
    refreshInterval = 30000,
  } = options || {}

  const query = new URLSearchParams()
  if (siteId) query.append("siteId", siteId)
  if (costCategory) query.append("costCategory", costCategory)
  if (costType) query.append("costType", costType)
  if (method) query.append("method", method)
  if (minAmount) query.append("minAmount", minAmount.toString())
  if (maxAmount) query.append("maxAmount", maxAmount.toString())
  if (sort) query.append("sort", sort)
  if (page) query.append("page", page.toString())
  if (limit) query.append("limit", limit.toString())

  const cacheKey = CACHE_KEYS.siteCosts(query.toString())

  const { data, error, isLoading, isValidating, mutate } = useSWR<SiteCostListResponse>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      if (prefetch && data?.data?.length > 0) {
        data.data.slice(0, 5).forEach((cost) => {
          if (cost._id) {
            globalMutate(CACHE_KEYS.siteCost(cost._id), cost, false)
          }
        })
      }
    },
  })

  return {
    costs: data?.data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    refresh: () => mutate(),
    clear: () => mutate(undefined, false),
  }
}

export function useSiteCost(
  id: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
  },
) {
  const { revalidateOnMount = true, suspense = false } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<SiteCostResponse>(
    id ? CACHE_KEYS.siteCost(id) : null,
    fetcher,
    {
      revalidateOnMount,
      suspense,
    },
  )

  const updateSiteCost = useCallback(
    async (updates: SiteCostUpdateData) => {
      if (!id) throw new Error("Site cost ID is required for update")
      if (!data) throw new Error("Site cost data not available for optimistic update")

      return optimisticUpdate(
        [CACHE_KEYS.siteCost(id), CACHE_KEYS.siteCosts()],
        async () => {
          const response = await api.put(`/site-costs/${id}`, updates)
          return response.data
        },
        { data: { ...data.data, ...updates } },
      )
    },
    [id, data],
  )

  return {
    cost: data?.data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateSiteCost,
    refresh: () => mutate(),
  }
}

export function useSiteCostsBySiteId(siteId: string | null) {
  const { data, error, isLoading, isValidating, mutate } = useSWR<SiteCostListResponse>(
    siteId ? CACHE_KEYS.siteCostsBySite(siteId) : null,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
    },
  )

  return {
    costs: data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    refresh: () => mutate(),
  }
}

export function useCreateSiteCost() {
  const { cache } = useSWRConfig()
  const [isMutating, setIsMutating] = useState(false)

  const createSiteCost = useCallback(async (costData: SiteCostCreateData) => {
    setIsMutating(true)
    try {
      const result = await optimisticUpdate(
        [CACHE_KEYS.siteCosts()],
        async () => {
          const response = await api.post("/site-costs", costData)
          return response.data
        },
        undefined,
      )
      return result
    } finally {
      setIsMutating(false)
    }
  }, [])

  return { createSiteCost, isMutating }
}

export function useDeleteSiteCost() {
  const [isMutating, setIsMutating] = useState(false)

  const deleteSiteCost = useCallback(async (id: string) => {
    if (!id) throw new Error("Site cost ID is required for deletion")

    setIsMutating(true)
    try {
      return await optimisticUpdate([CACHE_KEYS.siteCost(id), CACHE_KEYS.siteCosts()], async () => {
        const response = await api.delete(`/site-costs/${id}`)
        globalMutate(CACHE_KEYS.siteCost(id), undefined, false)
        return response.data
      })
    } finally {
      setIsMutating(false)
    }
  }, [])

  return { deleteSiteCost, isMutating }
}

export const siteCostsCache = {
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && key.includes("/site-costs")) {
        globalMutate(key, undefined, false)
      }
    })
  },

  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const costKeys = keys.filter((key) => typeof key === "string" && key.includes("/site-costs"))
    await Promise.all(costKeys.map((key) => globalMutate(key)))
  },

  prefetchSiteCost: async (id: string) => {
    await globalMutate(
      CACHE_KEYS.siteCost(id),
      api.get(`/site-costs/${id}`).then((res) => res.data.data),
      false,
    )
  },
}
