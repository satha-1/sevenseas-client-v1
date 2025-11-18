import type { SWRConfiguration } from "swr"
import axios, { type AxiosError } from "axios"
import { safeLocalStorage } from "./safeLocalStorage"

// Global SWR configuration
export const swrConfig: SWRConfiguration = {
  // Revalidate on focus after 30 seconds of inactivity
  revalidateOnFocus: true,
  focusThrottleInterval: 30000,

  // Disable revalidation on reconnect if data is fresh (< 5 minutes old)
  revalidateOnReconnect: true,

  // Dedupe requests within 2 seconds
  dedupingInterval: 2000,

  // Keep previous data while revalidating
  keepPreviousData: true,

  // Error retry configuration
  errorRetryCount: 3,
  errorRetryInterval: 5000,
  shouldRetryOnError: (error: AxiosError) => {
    // Don't retry on 4xx errors except 429 (rate limit)
    if (error.response?.status && error.response.status >= 400 && error.response.status < 500) {
      return error.response.status === 429
    }
    return true
  },

  // Global error handler
  onError: (error, key) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        safeLocalStorage.removeItem("sevenseas_token")
        window.location.href = "/login"
      }
    }
  },

  // Loading timeout
  loadingTimeout: 3000,
  onLoadingSlow: (key, config) => {
    console.warn(`Slow request detected for ${key}`)
  },
}

// axios instance with interceptors for all the endpoints
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
})

export const payment_api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_PAYMENT_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
})

export const agreement_api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_AGREEMENT_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
})

export const site_api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
})

export const commission_api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_COMMISSION_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
})

export const deed_api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_DEED_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
})



// Request interceptor for auth for all the endpoints
api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? safeLocalStorage.getItem("sevenseas_token") : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

payment_api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? safeLocalStorage.getItem("sevenseas_token") : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

agreement_api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? safeLocalStorage.getItem("sevenseas_token") : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

site_api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? safeLocalStorage.getItem("sevenseas_token") : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

commission_api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? safeLocalStorage.getItem("sevenseas_token") : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

deed_api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? safeLocalStorage.getItem("sevenseas_token") : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})


// Response interceptor for error handling for all 
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.config) {
      error.requestUrl = error.config.url
      error.requestMethod = error.config.method
    }
    return Promise.reject(error)
  },
)

payment_api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.config) {
      error.requestUrl = error.config.url
      error.requestMethod = error.config.method
    }
    return Promise.reject(error)
  },
)

agreement_api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.config) {
      error.requestUrl = error.config.url
      error.requestMethod = error.config.method
    }
    return Promise.reject(error)
  },
)

site_api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.config) {
      error.requestUrl = error.config.url
      error.requestMethod = error.config.method
    }
    return Promise.reject(error)
  },
)

deed_api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.config) {
      error.requestUrl = error.config.url
      error.requestMethod = error.config.method
    }
    return Promise.reject(error)
  },
)



// Global fetcher with error handling
export const fetcher = async (url: string) => {
  try {
    const response = await api.get(url)
    return response.data.data || response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const enhancedError = new Error(error.response?.data?.message || error.message || "An error occurred")
      enhancedError.name = "FetchError"
      ;(enhancedError as any).status = error.response?.status
      ;(enhancedError as any).info = error.response?.data
      throw enhancedError
    }
    throw error
  }
}

export const payment_fetcher = async (url: string) => {
  try {
    const response = await payment_api.get(url)
    return response.data.data || response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const enhancedError = new Error(error.response?.data?.message || error.message || "An error occurred")
      enhancedError.name = "FetchError"
      ;(enhancedError as any).status = error.response?.status
      ;(enhancedError as any).info = error.response?.data
      throw enhancedError
    }
    throw error
  }
}

export const agreement_fetcher = async (url: string) => {
  try {
    const response = await agreement_api.get(url)
    return response.data.data || response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const enhancedError = new Error(error.response?.data?.message || error.message || "An error occurred")
      enhancedError.name = "FetchError"
      ;(enhancedError as any).status = error.response?.status
      ;(enhancedError as any).info = error.response?.data
      throw enhancedError
    }
    throw error
  }
}

export const site_fetcher = async (url: string) => {
  try {
    const response = await site_api.get(url)
    return response.data.data || response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const enhancedError = new Error(error.response?.data?.message || error.message || "An error occurred")
      enhancedError.name = "FetchError"
      ;(enhancedError as any).status = error.response?.status
      ;(enhancedError as any).info = error.response?.data
      throw enhancedError
    }
    throw error
  }
}

export const commission_fetcher = async (url: string) => {
  try {
    const response = await commission_api.get(url)
    return response.data.data || response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const enhancedError = new Error(error.response?.data?.message || error.message || "An error occurred")
      enhancedError.name = "FetchError"
      ;(enhancedError as any).status = error.response?.status
      ;(enhancedError as any).info = error.response?.data
      throw enhancedError
    }
    throw error
  }
}

export const deed_fetcher = async (url: string) => {
  try {
    const response = await deed_api.get(url)
    return response.data.data || response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const enhancedError = new Error(error.response?.data?.message || error.message || "An error occurred")
      enhancedError.name = "FetchError"
      ;(enhancedError as any).status = error.response?.status
      ;(enhancedError as any).info = error.response?.data
      throw enhancedError
    }
    throw error
  }
}
