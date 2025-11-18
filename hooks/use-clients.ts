"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { Client } from "@/types/Client"
import { api, fetcher } from "@/lib/swr-config"
import { useCallback, useEffect } from "react"

// Cache key factory for consistency
const CACHE_KEYS = {
  clients: "/clients",
  client: (id: string) => `/clients/${id}`,
  clientsByStatus: (status: string) => `/clients?status=${status}`,
  clientsByCategory: (category: string) => `/clients?category=${category}`,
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

// Main hook for fetching all clients
export function useClients(options?: {
  status?: string
  category?: string
  prefetch?: boolean
  refreshInterval?: number
}) {
  const { status, category, prefetch = true, refreshInterval = 30000 } = options || {}
  const { cache } = useSWRConfig()

  let cacheKey: string = CACHE_KEYS.clients
  if (status) cacheKey = CACHE_KEYS.clientsByStatus(status)
  if (category) cacheKey = CACHE_KEYS.clientsByCategory(category)

  const { data, error, isLoading, isValidating, mutate } = useSWR<Client[]>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      // Normalise response: some endpoints return { data: Client[] } (paginated) while others return Client[]
      // `data` can be Client[] or { data: Client[] } depending on the fetcher
      const items: Client[] = Array.isArray(data) ? (data as Client[]) : (data && (data as any).data ? (data as any).data : [])
      if (prefetch && items.length > 0) {
        items.slice(0, 5).forEach((client) => {
          if (client._id) {
            globalMutate(CACHE_KEYS.client(client._id), client, false)
          }
        })
      }
    },
  })

  // Prefetch related data
  useEffect(() => {
    if (prefetch && data && data.length > 0) {
      // Normalise SWR response shape before using array methods
      const items: Client[] = Array.isArray(data) ? (data as Client[]) : (data && (data as any).data ? (data as any).data : [])
      const prefetchClients = async () => {
        const clientsToPrefetch = items.slice(0, 3)
        await Promise.all(
          clientsToPrefetch.map((client) =>
            client._id ? api.get(CACHE_KEYS.client(client._id)).catch(() => {}) : Promise.resolve(null),
          ),
        )
      }
      prefetchClients()
    }
  }, [data, prefetch])

  const createClient = useCallback(
    async (clientData: Omit<Client, "id">) => {
      const tempId = `temp-${Date.now()}`
      const optimisticClient = { ...clientData, id: tempId } as Client

      return optimisticUpdate(
        [CACHE_KEYS.clients, ...(status ? [CACHE_KEYS.clientsByStatus(status)] : [])],
        async () => {
          const response = await api.post("/clients", clientData)
          return response.data
        },
        (currentData: Client[] = []) => [...currentData, optimisticClient],
      )
    },
    [status],
  )

  const updateClient = useCallback(async (id: string, updates: Partial<Client>) => {
    return optimisticUpdate(
      [CACHE_KEYS.clients, CACHE_KEYS.client(id)],
      async () => {
        const response = await api.put(`/clients/${id}`, updates)
        return response.data
      },
      (currentData: Client[] = []) =>
        currentData.map((client) => (client._id === id ? { ...client, ...updates } : client)),
    )
  }, [])

  const deleteClient = useCallback(async (id: string) => {
    return optimisticUpdate(
      [CACHE_KEYS.clients, CACHE_KEYS.client(id)],
      async () => {
        const response = await api.delete(`/clients/${id}`)
        return response.data
      },
      (currentData: Client[] = []) => currentData.filter((client) => client._id !== id),
    )
  }, [])

  const getClientById = useCallback(async (id: string) => {
      if (!id) return null
      return data?.find((client) => client._id === id) || null
    },
    [data]
  )

  return {
  clients: Array.isArray(data) ? (data as Client[]) : data && (data as any).data ? (data as any).data : [],
  isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createClient,
    getClientById,
    updateClient,
    deleteClient,

    refresh: () => mutate(),
    clear: () => mutate([], false),
  }
}

// Hook for fetching a single client
export function useClient(
  id: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
  },
) {
  const { revalidateOnMount = true, suspense = false } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<Client>(id ? CACHE_KEYS.client(id) : null, fetcher, {
    revalidateOnMount,
    suspense,
    // Share data from clients list if available
    fallbackData: id ? cache.get(CACHE_KEYS.clients)?.data?.find((client: Client) => client._id === id) : undefined,
  })

  const updateClient = useCallback(
    async (updates: Partial<Client>) => {
      if (!id) throw new Error("Client ID is required")

      return optimisticUpdate(
        [CACHE_KEYS.client(id), CACHE_KEYS.clients],
        async () => {
          const response = await api.put(`/clients/${id}`, updates)
          return response.data
        },
        data ? { ...data, ...updates } : undefined,
      )
    },
    [id, data],
  )

  const deleteClient = useCallback(async () => {
    if (!id) throw new Error("Client ID is required")

    return optimisticUpdate([CACHE_KEYS.client(id), CACHE_KEYS.clients], async () => {
      const response = await api.delete(`/clients/${id}`)
      // Invalidate the single client cache
      globalMutate(CACHE_KEYS.client(id), undefined, false)
      return response.data
    })
  }, [id])

  return {
    client: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateClient,
    deleteClient,
    refresh: () => mutate(),
  }
}

// Utility hook for prefetching
export function usePrefetchClient() {
  const prefetch = useCallback((id: string) => {
    // This will add the data to SWR's cache
    globalMutate(
      CACHE_KEYS.client(id),
      api.get(`/clients/${id}`).then((res) => res.data.data),
      false,
    )
  }, [])

  return prefetch
}

// Hook for batch operations
export function useBatchClientOperations() {
  const batchUpdate = useCallback(async (updates: Array<{ id: string; data: Partial<Client> }>) => {
    const keys = [CACHE_KEYS.clients, ...updates.map(({ id }) => CACHE_KEYS.client(id))]

    return optimisticUpdate(keys, async () => {
      const response = await api.post("/clients/batch-update", { updates })
      return response.data
    })
  }, [])

  const batchDelete = useCallback(async (ids: string[]) => {
    const keys = [CACHE_KEYS.clients, ...ids.map((id) => CACHE_KEYS.client(id))]

    return optimisticUpdate(keys, async () => {
      const response = await api.post("/clients/batch-delete", { ids })
      // Clear individual caches
      ids.forEach((id) => globalMutate(CACHE_KEYS.client(id), undefined, false))
      return response.data
    })
  }, [])

  return { batchUpdate, batchDelete }
}

// Global cache management utilities
export const clientsCache = {
  // Clear all clients-related cache
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && key.includes("/clients")) {
        globalMutate(key, undefined, false)
      }
    })
  },

  // Revalidate all clients data
  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const clientKeys = keys.filter((key) => typeof key === "string" && key.includes("/clients"))
    await Promise.all(clientKeys.map((key) => globalMutate(key)))
  },

  // Prefetch multiple clients
  prefetchMany: async (ids: string[]) => {
    await Promise.all(
      ids.map((id) =>
        globalMutate(
          CACHE_KEYS.client(id),
          api.get(`/clients/${id}`).then((res) => res.data.data),
          false,
        ),
      ),
    )
  },
}
