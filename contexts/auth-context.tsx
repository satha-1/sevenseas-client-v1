"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import axios from 'axios'
import { useRouter } from "next/navigation"
import { User, UserRole, PermissionAction } from "@/types/User"
import { safeLocalStorage } from "@/lib/safeLocalStorage"
import { useTheme } from "next-themes"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type AuthContextType = {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User }>
  logout: () => void
  hasPermission: (permission: PermissionAction) => boolean
  hasRole: (role: UserRole) => boolean
  getAllUsers: () => Promise<User[]>
  getUserById: (userId: string) => Promise<User | null>
  updateUser: (userData: Partial<User>) => Promise<void>
  refreshUser: () => void
  createUser: (userData: Partial<User>) => Promise<User | null>
  resetPassword: (email: string) => Promise<boolean>
  changePassword: (email: string, password: string) => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Role-based permissions
const ROLE_PERMISSIONS: Record<UserRole, PermissionAction[]> = {
  super_admin: ['view', 'update', 'delete', 'create', 'assign'],
  admin: ['view', 'update', 'delete', 'create', 'assign'],
  sales_manager: ['view', 'update', 'create', 'assign'],
  assistant_sales_manager: ['view', 'update', 'create'],
  sales_executive: ['view', 'create'],
  recovery_officer: ['view', 'update'],
  accountant: ['view', 'update'],
  customer: ['view'],
  legal_officer: ['view', 'update'],
  assistant_accountant: ['view', 'update'],
  development_officer: ['view', 'update'],
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [token, setToken] = useState<string | null>(null)
  const { setTheme } = useTheme()

// Initialize axios instance with auth token
  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
    },
  })

  // SWR fetcher using our axios instance
  const fetcher = (url: string) => api.get(url).then(res => res.data)

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = safeLocalStorage.getItem('sevenseas_token')
      const storedUser = safeLocalStorage.getItem('sevenseas_user')

      if (storedToken && storedUser) {
        try {
          setToken(storedToken)

          const response = await api.post('/auth/verify-token', {}, {
            headers: {
              Authorization: `Bearer ${storedToken}`
            }
          })

          const { user: freshUserData } = response.data
          setUser(freshUserData)
          safeLocalStorage.setItem('sevenseas_user', JSON.stringify(freshUserData))
          if (freshUserData.settings?.theme) {
            setTheme(freshUserData.settings.theme)
          }
        } catch (error) {
          console.error('Session validation failed:', error)
          logout()
          router.push('/login')
        }
      }
      setIsLoading(false)
    }

    initializeAuth()
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; user?: User }> => {
    setIsLoading(true)
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { email, password })

      if (response.data.token && response.data.user) {
        const { token, user } = response.data

        safeLocalStorage.setItem('sevenseas_token', token)
        safeLocalStorage.setItem('sevenseas_user', JSON.stringify(user))
        setToken(token)
        setUser(user)
        if (user.settings?.theme) {
          setTheme(user.settings.theme)
        }
        return { success: true, user }
      }
    } catch (error) {
      console.error('Login failed:', error)
    } finally {
      setIsLoading(false)
    }

    return { success: false }
  }


// Logout function
  const logout = () => {
    safeLocalStorage.removeItem('sevenseas_token')
    safeLocalStorage.removeItem('sevenseas_user')
    setToken(null)
    setUser(null)
    router.push('/login')
  }

// Update user function
  const updateUser = async (userData: Partial<User>) => {
    if (!user) return

    try {
      const response = await api.put(`/auth/update/${user.id}`, userData)
      const updatedUser = response.data

      setUser(updatedUser)
      safeLocalStorage.setItem('sevenseas_user', JSON.stringify(updatedUser))
      if (updatedUser.settings?.theme) {
        setTheme(updatedUser.settings.theme)
      }
    } catch (error) {
      console.error('Failed to update user:', error)
    }
  }

  const getAllUsers = async () => {
if (!user) return

    try {
      const response = await api.get('/auth/')
      const allUsers = response.data.data
return allUsers
    } catch (error) {
      console.error('Failed to fetch all users:', error)
          }
  }

  const getUserById = async (userId: string) => {
if (!user) return

    try {
      const response = await api.get(`/auth/${userId}`)
      const userData = response.data.data
return userData
    } catch (error) {
      console.error('Failed to fetch user by ID:', error)
          }
  }

  const refreshUser = async () => {
    if (!user) return

    try {
      const response = await api.get(`/users/${user.id}`)
      const updatedUser = response.data
      setUser(updatedUser)
      safeLocalStorage.setItem('sevenseas_user', JSON.stringify(updatedUser))
    } catch (error) {
      console.error('Failed to refresh user data:', error)
    }
  }

  const hasPermission = (permission: PermissionAction): boolean => {
    if (!user) return false
    return ROLE_PERMISSIONS[user.role]?.includes(permission) ?? false
  }


  // Check if user has a specific role or higher
  const hasRole = (requiredRole: UserRole): boolean => {
    if (!user) return false

    const roleHierarchy: Record<UserRole, number> = {
      super_admin: 5,
      admin: 4,
      sales_manager: 3,
      assistant_sales_manager: 2,
      sales_executive: 1,
      recovery_officer: 1,
      accountant: 1,
      customer: 0,
      legal_officer: 1,
      assistant_accountant: 1,
      development_officer: 1,
    }

    return roleHierarchy[user.role] >= roleHierarchy[requiredRole]
  }

  const createUser = async (userData: Partial<User>): Promise<User | null> => {
if (!user) return null

    try {
      const response = await api.post(`/auth/create`, userData)
      return response.data.data
    } catch (error) {
      console.error('Failed to create user:', error)
      return null
    }
  }

  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      await api.post("/auth/forgot-password", { email })
      return true
    } catch (error) {
      console.error("Password reset failed:", error)
      return false
    }
  }

  // PUT /auth/change-password (with JWT in headers)
  const changePassword = async (email: string, password: string): Promise<boolean> => {
  try {
    await api.put(`/auth/reset-password`, { email, password });
    return true;
  } catch (error) {
    console.error("Change password failed:", error);
    return false;
  }
};

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        hasPermission,
        hasRole,
        getAllUsers,
        getUserById,
        updateUser,
        refreshUser,
        createUser,
        resetPassword,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
