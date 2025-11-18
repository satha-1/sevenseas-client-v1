"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { Team } from "@/types/Team"
import { api, fetcher } from "@/lib/swr-config"
import { useCallback, useEffect } from "react"

// Cache key factory for consistency
const CACHE_KEYS = {
  teams: "/teams",
  team: (id: string) => `/teams/${id}`,
  teamsByRegion: (region: string) => `/teams?region=${region}`,
  teamsByMember: (memberId: string) => `/teams?memberId=${memberId}`,
  teamsBySite: (siteId: string) => `/teams?siteId=${siteId}`,
} as const

const optimisticUpdate = async <T,>(key: string | string[], updateFn: () => Promise<T>, optimisticData?: any) => {
  const keys = Array.isArray(key) ? key : [key]

  try {
    if (optimisticData !== undefined) {
      keys.forEach((k) => {
        const current = globalMutate(k)
        const newData = typeof optimisticData === 'function' 
          ? optimisticData(current?.data)
          : optimisticData
        globalMutate(k, newData, false)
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

// Main hook for fetching all teams
export function useTeams(options?: {
  region?: string
  memberId?: string
  siteId?: string
  prefetch?: boolean
  refreshInterval?: number
}) {
  const { region, memberId, siteId, prefetch = true, refreshInterval = 30000 } = options || {}
  const { cache } = useSWRConfig()

  let cacheKey: string = CACHE_KEYS.teams
  if (region) cacheKey = CACHE_KEYS.teamsByRegion(region)
  if (memberId) cacheKey = CACHE_KEYS.teamsByMember(memberId)
  if (siteId) cacheKey = CACHE_KEYS.teamsBySite(siteId)

  const { data, error, isLoading, isValidating, mutate } = useSWR<Team[]>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
    onSuccess: (data) => {
      if (prefetch && data.length > 0) {
        data.slice(0, 5).forEach((team) => {
          if (team._id) {
            globalMutate(CACHE_KEYS.team(team._id), team, false)
          }
        })
      }
    },
  })

  // Prefetch related data
  useEffect(() => {
    if (prefetch && data && data.length > 0) {
      const prefetchTeams = async () => {
        const teamsToPrefetch = data.slice(0, 3)
        await Promise.all(teamsToPrefetch.map((team) => team._id && api.get(CACHE_KEYS.team(team._id)).catch(() => {})))
      }
      prefetchTeams()
    }
  }, [data, prefetch])

  const createTeam = useCallback(
    async (teamData: Omit<Team, "_id">) => {
      const tempId = `temp-${Date.now()}`
      const optimisticTeam = { ...teamData, _id: tempId } as Team

      return optimisticUpdate(
        [
          CACHE_KEYS.teams,
          ...(region ? [CACHE_KEYS.teamsByRegion(region)] : []),
          ...(memberId ? [CACHE_KEYS.teamsByMember(memberId)] : []),
          ...(siteId ? [CACHE_KEYS.teamsBySite(siteId)] : []),
        ],
        async () => {
          const response = await api.post("/teams", teamData)
          return response.data
        },
        (currentData: Team[] | undefined) => [...(currentData || []), optimisticTeam],
      )
    },
    [region, memberId, siteId],
  )

  const updateTeam = useCallback(async (id: string, updates: Partial<Team>) => {
    return optimisticUpdate(
      [CACHE_KEYS.teams, CACHE_KEYS.team(id)],
      async () => {
        const response = await api.put(`/teams/${id}`, updates)
        return response.data
      },
      (currentData: Team[] | undefined) => 
        (currentData || []).map((team) => (team._id === id ? { ...team, ...updates } : team)),
    )
  }, [])

  const deleteTeam = useCallback(async (id: string) => {
    return optimisticUpdate(
      [CACHE_KEYS.teams, CACHE_KEYS.team(id)],
      async () => {
        const response = await api.delete(`/teams/${id}`)
        return response.data
      },
      (currentData: Team[] | undefined) => 
        (currentData || []).filter((team) => team._id !== id),
    )
  }, [])

  const getTeamById = useCallback(
    async (id: string) => {
      if (!id) throw new Error("Team ID is required")

      const cachedTeam = cache.get(CACHE_KEYS.team(id))
      if (cachedTeam) return cachedTeam

      const response = await api.get(`/teams/${id}`)
      return response.data
    },
    [cache],
  )

  return {
    teams: data || [],
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createTeam,
    updateTeam,
    deleteTeam,
    getTeamById,
    refresh: () => mutate(),
    clear: () => mutate([], false),
  }
}

// Hook for fetching a single team
export function useTeam(
  id: string | null,
  options?: {
    revalidateOnMount?: boolean
    suspense?: boolean
  },
) {
  const { revalidateOnMount = true, suspense = false } = options || {}
  const { cache } = useSWRConfig()

  const { data, error, isLoading, isValidating, mutate } = useSWR<Team>(id ? CACHE_KEYS.team(id) : null, fetcher, {
    revalidateOnMount,
    suspense,
    fallbackData: id ? cache.get(CACHE_KEYS.teams)?.data?.find((team: Team) => team._id === id) : undefined,
  })

  const updateTeam = useCallback(
    async (updates: Partial<Team>) => {
      if (!id) throw new Error("Team ID is required")

      return optimisticUpdate(
        [CACHE_KEYS.team(id), CACHE_KEYS.teams],
        async () => {
          const response = await api.put(`/teams/${id}`, updates)
          return response.data
        },
        data ? { ...data, ...updates } : undefined,
      )
    },
    [id, data],
  )

  const deleteTeam = useCallback(async () => {
    if (!id) throw new Error("Team ID is required")

    return optimisticUpdate([CACHE_KEYS.team(id), CACHE_KEYS.teams], async () => {
      const response = await api.delete(`/teams/${id}`)
      globalMutate(CACHE_KEYS.team(id), undefined, false)
      return response.data
    })
  }, [id])

  return {
    team: data || null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    updateTeam,
    deleteTeam,
    refresh: () => mutate(),
  }
}

// Utility hook for prefetching
export function usePrefetchTeam() {
  const prefetch = useCallback((id: string) => {
    globalMutate(
      CACHE_KEYS.team(id),
      api.get(`/teams/${id}`).then((res) => res.data.data),
      false,
    )
  }, [])

  return prefetch
}

// Hook for batch operations
export function useBatchTeamOperations() {
  const batchUpdate = useCallback(async (updates: Array<{ id: string; data: Partial<Team> }>) => {
    const keys = [CACHE_KEYS.teams, ...updates.map(({ id }) => CACHE_KEYS.team(id))]

    return optimisticUpdate(keys, async () => {
      const response = await api.post("/teams/batch-update", { updates })
      return response.data
    })
  }, [])

  const batchDelete = useCallback(async (ids: string[]) => {
    const keys = [CACHE_KEYS.teams, ...ids.map((id) => CACHE_KEYS.team(id))]

    return optimisticUpdate(keys, async () => {
      const response = await api.post("/teams/batch-delete", { ids })
      ids.forEach((id) => globalMutate(CACHE_KEYS.team(id), undefined, false))
      return response.data
    })
  }, [])

  return { batchUpdate, batchDelete }
}

// Global cache management utilities
export const teamsCache = {
  clearAll: () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    keys.forEach((key) => {
      if (typeof key === "string" && key.includes("/teams")) {
        globalMutate(key, undefined, false)
      }
    })
  },

  revalidateAll: async () => {
    const { cache } = useSWRConfig()
    const keys = Array.from(cache.keys())
    const teamKeys = keys.filter((key) => typeof key === "string" && key.includes("/teams"))
    await Promise.all(teamKeys.map((key) => globalMutate(key)))
  },

  prefetchMany: async (ids: string[]) => {
    await Promise.all(
      ids.map((id) =>
        globalMutate(
          CACHE_KEYS.team(id),
          api.get(`/teams/${id}`).then((res) => res.data.data),
          false,
        ),
      ),
    )
  },
}