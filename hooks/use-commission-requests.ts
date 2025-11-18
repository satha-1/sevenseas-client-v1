"use client"

import useSWR, { mutate as globalMutate, useSWRConfig } from "swr"
import type { CommissionRequest } from "@/types/CommissionRequest"
import { commission_api as api, commission_fetcher as fetcher } from "@/lib/swr-config"
import { useCallback } from "react"
import { safeLocalStorage } from "@/lib/safeLocalStorage"

const getUserId = (): string | null => {
  if (typeof window !== "undefined") {
    const userData = safeLocalStorage.getItem("sevenseas_user")
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData)
        return parsedUser?.id || null
      } catch (e) {
        console.error("Failed to parse user data from local storage", e)
        return null
      }
    }
  }
  return null
}

const CACHE_KEYS = {
  commissionRequests: "/commission",
  commissionRequest: (id: string) => `/commission/${id}`,
  byAgreement: (agreementId: string) => `/commission?agreementId=${agreementId}`,
  byUser: (userId: string) => `/commission?user=${userId}`,
  byCreator: (createdBy: string) => `/commission?createdBy=${createdBy}`,
  myRequests: () => {
    const userId = getUserId()
    return userId ? `/commission?createdBy=${userId}` : null
  },
  myCommissions: () => {
    const userId = getUserId()
    return userId ? `/commission?user=${userId}` : null
  },
} as const

const optimisticUpdate = async <T,>(
  key: string | string[],
  updateFn: () => Promise<T>,
  optimisticData?: any
) => {
  const keys = Array.isArray(key) ? key : [key]

  try {
    if (optimisticData !== undefined) {
      keys.forEach((k) => {
        if (k) globalMutate(k, optimisticData, false)
      })
    }

    const result = await updateFn()
    await Promise.all(keys.map(k => k ? globalMutate(k) : Promise.resolve()))
    return result
  } catch (error) {
    await Promise.all(keys.map(k => k ? globalMutate(k) : Promise.resolve()))
    throw error
  }
}

export function useCommissionRequests(options?: {
  agreementId?: string
  user?: string | boolean 
  createdBy?: string | boolean 
  page?: number
  limit?: number
  sort?: string
  refreshInterval?: number
}) {
  const {
    agreementId,
    user,
    createdBy,
    page = 1,
    limit = 10,
    sort = '-createdAt',
    refreshInterval = 30000
  } = options || {}

  const currentUserId = getUserId()
  const { cache } = useSWRConfig()

  const queryParams = new URLSearchParams()
  if (agreementId) queryParams.append('agreementId', agreementId)

  if (user) {
    const userId = user === true ? currentUserId : user
    if (userId) queryParams.append('user', userId)
  }
  
  if (createdBy) {
    const creatorId = createdBy === true ? currentUserId : createdBy
    if (creatorId) queryParams.append('createdBy', creatorId)
  }
  
  queryParams.append('page', page.toString())
  queryParams.append('limit', limit.toString())
  queryParams.append('sort', sort)

  const cacheKey = `/commission?${queryParams.toString()}`

  const { data, error, isLoading, isValidating, mutate } = useSWR<{
    success: boolean
    count: number
    total: number
    totalPages: number
    currentPage: number
    data: CommissionRequest[]
  }>(cacheKey, fetcher, {
    refreshInterval,
    revalidateIfStale: true,
    revalidateOnMount: true,
  })

  const createCommissionRequest = useCallback(
    async (requestData: {
      agreementId: string
      commission: Array<{
        user: string
        commissionPercentage: number
      }>
    }) => {
      if (!currentUserId) {
        throw new Error("User ID not found in local storage")
      }

      const totalCommission = requestData.commission.reduce(
        (sum, entry) => sum + entry.commissionPercentage, 0
      )
      
      if (totalCommission > 1.25) {
        throw new Error(
          `Total commission percentage cannot exceed 1.25%. Current total: ${totalCommission.toFixed(4)}%`,
        )
      }

      if (totalCommission <= 0) {
        throw new Error("Commission percentage must be greater than 0")
      }

      for (const entry of requestData.commission) {
        if (!entry.user || entry.commissionPercentage <= 0) {
          throw new Error("Each commission entry must have a valid user and commission percentage greater than 0")
        }
      }

      return optimisticUpdate(
        [cacheKey, CACHE_KEYS.commissionRequests, CACHE_KEYS.myRequests()].filter((key): key is string => key !== null),
        async () => {
          const response = await api.post("/commission", {
            ...requestData,
            createdBy: currentUserId
          })
          return response.data
        },
        data && Array.isArray(data.data) ? {
          ...data,
          data: [...data.data, {
            ...requestData,
            _id: `temp-${Date.now()}`,
            createdBy: { _id: currentUserId },
            createdAt: new Date()
          }],
          count: data.count + 1
        } : undefined
      )
    },
    [cacheKey, data, currentUserId]
  )

  const updateCommissionRequest = useCallback(
    async (
      id: string,
      updateData: {
        status: 'approved' | 'rejected' | 'approvedManager' | 'approvedAdmin'
        agreementAmount?: number
      }
    ) => {
      if (!id) {
        throw new Error("Commission request ID is required")
      }

      if (!updateData.status || !['approved', 'rejected', 'approvedManager', 'approvedAdmin'].includes(updateData.status)) {
        throw new Error('Status must be "approved", "rejected", "approvedManager", or "approvedAdmin"')
      }

      if (updateData.status === 'approvedAdmin' && !updateData.agreementAmount) {
        throw new Error('Agreement amount is required when admin approves a commission request')
      }

      const affectedCacheKeys = [
        cacheKey,
        CACHE_KEYS.commissionRequests,
        CACHE_KEYS.commissionRequest(id),
        CACHE_KEYS.myRequests(),
        CACHE_KEYS.myCommissions()
      ].filter((key): key is string => key !== null)

      return optimisticUpdate(
        affectedCacheKeys,
        async () => {
          const response = await api.put(`/commission/${id}`, updateData)
          return response.data
        },
        data && Array.isArray(data.data) ? {
          ...data,
          data: data.data.map(request => 
            request._id === id 
              ? { ...request, status: updateData.status }
              : request
          )
        } : undefined
      )
    },
    [cacheKey, data, currentUserId]
  )

  const getCommissionRequestById = useCallback(
    async (id: string) => {
      const response = await api.get(`/commission/${id}`)
      return response.data
    },
    []
  )

  return {
    requests: data || [],
    pagination: data ? {
      count: data.count,
      total: data.total,
      totalPages: data.totalPages,
      currentPage: data.currentPage
    } : null,
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
    createCommissionRequest,
    updateCommissionRequest,
    getCommissionRequestById,
  }
}

export function useMyCommissionRequests(options?: Omit<
  Parameters<typeof useCommissionRequests>[0],
  'createdBy'
>) {
  return useCommissionRequests({
    ...options,
    createdBy: true
  })
}

export function useCommissionsForMe(options?: Omit<
  Parameters<typeof useCommissionRequests>[0],
  'user'
>) {
  return useCommissionRequests({
    ...options,
    user: true
  })
}