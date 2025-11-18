"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { Deed, DeedListResponse, DeedResponse, DeedUpdateData } from "@/types/Deed"
import { deed_api as api, deed_fetcher as fetcher } from "@/lib/swr-config"
import { useCallback, useState } from "react"
import { safeLocalStorage } from "@/lib/safeLocalStorage"

// Cache key factory for consistency
const CACHE_KEYS = {
  deeds: (params?: string) => `/deeds${params ? `?${params}` : ""}`,
  deed: (id: string) => `/deeds/${id}`,
  deedByAgreement: (agreementId: string) => `/deeds/agreement/${agreementId}`,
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

export function useDeeds(options?: {
  agreementId?: string
  stage?: string
  status?: string
  assignedTo?: string
  sort?: string
  page?: number
  limit?: number
  prefetch?: boolean
  refreshInterval?: number
}) {
  const {
    agreementId,
    stage,
    status,
    assignedTo,
    sort,
    page,
    limit,
    prefetch = true,
    refreshInterval = 30000,
  } = options || {}

  const query = new URLSearchParams()
  if (agreementId) query.append("agreementId", agreementId)
  if (stage) query.append("stage", stage)
  if (status) query.append("status", status)
  if (assignedTo) query.append("assignedTo", assignedTo)
  if (sort) query.append("sort", sort)
  if (page) query.append("page", page.toString())
  if (limit) query.append("limit", limit.toString())

  const cacheKey = CACHE_KEYS.deeds(query.toString())

  const { data, error, isLoading, isValidating, mutate } = useSWR<DeedListResponse>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      if (prefetch && data?.data?.length > 0) {
        data.data.slice(0, 5).forEach((deed) => {
          if (deed._id) {
            globalMutate(CACHE_KEYS.deed(deed._id), deed, false)
          }
        })
      }
    },
  })

  // console.log("ahhhhhhhhhhhhhhhhhhhh",data)

  return {
    deeds: data || [],
    count: data?.count || 0,
    total: data?.total || 0,
    totalPages: data?.totalPages || 0,
    currentPage: data?.currentPage || 1,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    refresh: () => mutate(),
    clear: () => mutate(undefined, false),
  }
}

export function useDeed(
  id: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
  },
) {
  const { revalidateOnMount = true, suspense = false } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<DeedResponse>(
    id ? CACHE_KEYS.deed(id) : null,
    fetcher,
    {
      revalidateOnMount,
      suspense,
    },
  )

  const updateDeed = useCallback(
    async (updates: DeedUpdateData) => {
      if (!id) throw new Error("Deed ID is required for update")
      if (!data) throw new Error("Deed data not available for optimistic update")

      return optimisticUpdate(
        [CACHE_KEYS.deed(id), CACHE_KEYS.deeds()], 
        async () => {
          const response = await api.put(`/deeds/${id}`, updates)
          return response.data
        },
        { data: { ...data, ...updates } },
      )
    },
    [id, data],
  )

  const deleteDeed = useCallback(async () => {
    if (!id) throw new Error("Deed ID is required for deletion")
    if (!data) throw new Error("Deed data not available for optimistic deletion")

    return optimisticUpdate([CACHE_KEYS.deed(id), CACHE_KEYS.deeds()], async () => {
      const response = await api.delete(`/deeds/${id}`)
      globalMutate(CACHE_KEYS.deed(id), undefined, false) // Clear specific deed from cache
      return response.data
    })
  }, [id, data])

  return {
    deed: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateDeed,
    deleteDeed,
    refresh: () => mutate(),
  }
}

export function useDeedByAgreementId(agreementId: string | null) {
  // console.log("agreement id in hook",agreementId)

  const { data, error, isLoading, isValidating, mutate } = useSWR<DeedResponse>(
    agreementId ? CACHE_KEYS.deedByAgreement(agreementId) : null,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
    },
  )

  console.log("data in the hook", data)

  return {
    deed: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    refresh: () => mutate(),
  }
}

export function useCreateDeed() {
  const { cache } = useSWRConfig()
  const [isMutating, setIsMutating] = useState(false)

  const createDeed = useCallback(async (deedData: Partial<Deed>) => {
    const storedUser = safeLocalStorage.getItem("sevenseas_user")
    const user = storedUser ? JSON.parse(storedUser) : null
    const userId = user?.id || null

    setIsMutating(true)
    try {
      const result = await optimisticUpdate(
        [CACHE_KEYS.deeds()],
        async () => {
          const response = await api.post("/deeds", {
            ...deedData,
            createdBy: userId,
          })
          return response.data
        },
        undefined,
      )
      return result
    } finally {
      setIsMutating(false)
    }
  }, [])

  return { createDeed, isMutating }
}

export const deedsCache = {
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && key.includes("/deeds")) {
        globalMutate(key, undefined, false)
      }
    })
  },

  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const deedKeys = keys.filter((key) => typeof key === "string" && key.includes("/deeds"))
    await Promise.all(deedKeys.map((key) => globalMutate(key)))
  },

  prefetchDeed: async (id: string) => {
    await globalMutate(
      CACHE_KEYS.deed(id),
      api.get(`/deeds/${id}`).then((res) => res.data.data),
      false,
    )
  },
}
