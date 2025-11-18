"use client"

import useSWR, { mutate as globalMutate, useSWRConfig, KeyedMutator } from "swr"
import type { Discount } from "@/types/Discount"
import { api, fetcher } from "@/lib/swr-config"
import { useCallback, useEffect } from "react"

const CACHE_KEYS = {
  discounts: "/discounts",
  discount: (id: string) => `/discounts/${id}`,
  discountsByType: (type: string) => `/discounts?type=${type}`,
  discountsBySite: (siteId: string) => `/discounts?siteId=${siteId}`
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

type DiscountsResponse = {
  success: boolean;
  count: number;
  total: number;
  page: number;
  totalPages: number;
  data: Discount[];
};

export function useDiscounts(options?: {
  type?: string
  siteId?: string
  prefetch?: boolean
  refreshInterval?: number
  page?: number
  limit?: number
  sort?: string
}) {
  const { type, siteId, prefetch = true, refreshInterval = 30000, page = 1, limit = 10, sort = "createdAt" } = options || {}
  const { cache } = useSWRConfig()

  let cacheKey = `${CACHE_KEYS.discounts}?page=${page}&limit=${limit}&sort=${sort}`
  if (type) cacheKey += `&type=${type}`
  if (siteId) cacheKey += `&siteId=${siteId}`

  const { data, error, isLoading, isValidating, mutate } = useSWR<DiscountsResponse>(
    cacheKey,
    fetcher,
    {
      refreshInterval,
      revalidateIfStale: true,
      revalidateOnMount: true,
      onSuccess: (data) => {
        if (prefetch && data.total > 0) {
          data.data.slice(0, 5).forEach((discount) => {
            if (discount._id) {
              globalMutate(CACHE_KEYS.discount(discount._id), discount, false)
            }
          })
        }
      },
    }
  )

  useEffect(() => {
    if (prefetch && data?.data && data.total > 0) {
      const prefetchDiscounts = async () => {
        const discountsToPrefetch = data.data.slice(0, 3)
        await Promise.all(
          discountsToPrefetch.map((discount) => 
            api.get(CACHE_KEYS.discount(discount._id)).catch(() => {})
          )
        )
      }
      prefetchDiscounts()
    }
  }, [data, prefetch])

  const createDiscount = useCallback(
    async (discountData: Omit<Discount, "_id"> & { _id?: string }) => {
      const tempId = `temp-${Date.now()}`
      const optimisticDiscount = { ...discountData, _id: tempId } as Discount

      return optimisticUpdate(
        [cacheKey, ...(type ? [`${CACHE_KEYS.discounts}?type=${type}`] : [])],
        async () => {
          const response = await api.post("/discounts", discountData)
          return response.data
        },
        (currentData: DiscountsResponse | undefined) => {
          if (!currentData) {
            return {
              success: true,
              data: [optimisticDiscount],
              count: 1,
              total: 1,
              page: 1,
              totalPages: 1,
            }
          }
          
          return {
            ...currentData,
            data: [...currentData.data, optimisticDiscount],
            count: currentData.count + 1,
            total: currentData.total + 1,
          }
        }
      )
    },
    [type, cacheKey]
  )

  const updateDiscount = useCallback(async (id: string, updates: Partial<Discount>) => {
    return optimisticUpdate(
      [cacheKey, CACHE_KEYS.discount(id)],
      async () => {
        const response = await api.put(`/discounts/${id}`, updates)
        return response.data
      },
      (currentData: DiscountsResponse | undefined) => {
        if (!currentData) return undefined
        
        return {
          ...currentData,
          data: currentData.data.map((discount) => 
            discount._id === id ? { ...discount, ...updates } : discount
          ),
        }
      }
    )
  }, [cacheKey])

  const deleteDiscount = useCallback(async (id: string) => {
    return optimisticUpdate(
      [cacheKey, CACHE_KEYS.discount(id)],
      async () => {
        const response = await api.delete(`/discounts/${id}`)
        return response.data
      },
      (currentData: DiscountsResponse | undefined) => {
        if (!currentData) return undefined
        
        return {
          ...currentData,
          data: currentData.data.filter((discount) => discount._id !== id),
          count: currentData.count - 1,
          total: currentData.total - 1,
        }
      }
    )
  }, [cacheKey])

  const getDiscountById = useCallback(
    (id: string) => {
      if (!id) return null
      return data?.data.find((discount) => discount._id === id) || null
    },
    [data],
  )

  // Fixed clear function with proper structure
  const clear = useCallback(() => {
    mutate({
      success: true,
      data: [],
      count: 0,
      total: 0,
      page: 1,
      totalPages: 0
    }, false)
  }, [mutate])

  return {
    discounts: data || [],
    pagination: data
      ? {
          count: data.count,
          total: data.total,
          page: data.page,
          totalPages: data.totalPages,
        }
      : null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createDiscount,
    getDiscountById,
    updateDiscount,
    deleteDiscount,
    refresh: () => mutate(),
    clear,
  }
}

export function useDiscount(
  id: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
  },
) {
  const { revalidateOnMount = true, suspense = false } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<Discount>(
    id ? CACHE_KEYS.discount(id) : null,
    fetcher,
    {
      revalidateOnMount,
      suspense,
      fallbackData: id
        ? cache.get(CACHE_KEYS.discounts)?.data?.data?.find((discount: Discount) => discount._id === id)
        : undefined,
    },
  )

  const updateDiscount = useCallback(
    async (updates: Partial<Discount>) => {
      if (!id) throw new Error("Discount ID is required")

      return optimisticUpdate(
        [CACHE_KEYS.discount(id), CACHE_KEYS.discounts],
        async () => {
          const response = await api.put(`/discounts/${id}`, updates)
          return response.data
        },
        data ? { ...data, ...updates } : undefined,
      )
    },
    [id, data],
  )

  const deleteDiscount = useCallback(async () => {
    if (!id) throw new Error("Discount ID is required")

    return optimisticUpdate([CACHE_KEYS.discount(id), CACHE_KEYS.discounts], async () => {
      const response = await api.delete(`/discounts/${id}`)
      globalMutate(CACHE_KEYS.discount(id), undefined, false)
      return response.data
    })
  }, [id])

  return {
    discount: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateDiscount,
    deleteDiscount,
    refresh: () => mutate(),
  }
}

export function usePrefetchDiscount() {
  return useCallback((id: string) => {
    globalMutate(
      CACHE_KEYS.discount(id),
      api.get(`/discounts/${id}`).then((res) => res.data.data),
      false,
    )
  }, [])
}

export const discountsCache = {
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && key.includes("/discounts")) {
        globalMutate(key, undefined, false)
      }
    })
  },

  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const discountKeys = keys.filter((key) => typeof key === "string" && key.includes("/discounts"))
    await Promise.all(discountKeys.map((key) => globalMutate(key)))
  },

  prefetchMany: async (ids: string[]) => {
    await Promise.all(
      ids.map((id) =>
        globalMutate(
          CACHE_KEYS.discount(id),
          api.get(`/discounts/${id}`).then((res) => res.data.data),
          false,
        ),
      ),
    )
  },
}
