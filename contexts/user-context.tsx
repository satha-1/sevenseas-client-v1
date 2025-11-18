"use client"

import type React from "react"

import { createContext, useContext, useCallback, useMemo } from "react"
import { useClients } from "@/hooks/use-clients"
import type { Client } from "@/types/Client"

interface UserContextType {
  users: Client[]
  addUser: (user: Omit<Client, "id" | "fullName" | "createdAt" | "updatedAt">) => Promise<Client>
  updateUser: (id: string, user: Partial<Client>) => Promise<void>
  deleteUser: (id: string) => Promise<void>
  searchUsers: (query: string) => Client[]
  getUsersByName: (name: string) => Client[]
  isLoading: boolean
  isValidating: boolean
  isError: boolean
  error: any
  refresh: () => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: React.ReactNode }) {
  const {
    clients: users,
    isLoading,
    isValidating,
    isError,
    error,
    createClient,
    updateClient,
    deleteClient,
    refresh,
  } = useClients({
    refreshInterval: 60000, // Refresh every minute
  })

  // Add a new user with optimistic updates
  const addUser = useCallback(
    async (user: Omit<Client, "fullName" | "createdAt" | "updatedAt">) => {
      try {
        const fullName = `${user.title} ${user.initials} ${user.lastName}`
        const newUser = {
          ...user,
          fullName,
          agreements: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        const createdClient = await createClient(newUser)
        return createdClient.data
      } catch (err) {
        console.error("Failed to create user:", err)
        throw err
      }
    },
    [createClient],
  )

  // Update an existing user with optimistic updates
  const updateUser = useCallback(
    async (id: string, user: Partial<Client>) => {
      try {
        if (!id) {
          throw new Error("User ID is required to update user")
        }
  
        // If we're updating name-related fields, recalculate fullName
        const updates: Partial<Client> = { ...user }
  
        if (user.title || user.initials || user.lastName) {
          // Find the current user to get existing values
          const currentUser = users.find((u: Client) => u._id === id)
          if (currentUser) {
            const title = user.title || currentUser.title
            const initials = user.initials || currentUser.initials
            const lastName = user.lastName || currentUser.lastName
            updates.fullName = `${title} ${initials} ${lastName}`
          }
        }
  
        await updateClient(id, updates)
      } catch (err: unknown) {
        if (err instanceof Error) {
          console.error("Failed to update user:", err.message)
        } else {
          console.error("Failed to update user:", err)
        }
        throw err
      }
    },
    [updateClient, users],
  )  

  // Delete a user with optimistic updates
  const deleteUser = useCallback(
    async (id: string) => {
      try {
        if (!id) {
          throw new Error("User ID is required to delete user")
        }
        await deleteClient(id)
      } catch (err) {
        console.error("Failed to delete user:", err)
        throw err
      }
    },
    [deleteClient],
  )

  // Search users - memoized for performance
 // Search users - memoized for performance
const searchUsers = useCallback(
  (query: string) => {
    if (!query.trim()) return users

    const lowercaseQuery = query.toLowerCase()
    return users.filter(
      (u: Client) =>
        u.fullName?.toLowerCase().includes(lowercaseQuery) ||
        false ||
        u.email?.toLowerCase().includes(lowercaseQuery) ||
        false ||
        u.mobile?.includes(query) ||
        false ||
        u.address?.toLowerCase().includes(lowercaseQuery) ||
        false,
    )
  },
  [users],
)

// Get users by name - memoized for performance
const getUsersByName = useCallback(
  (name: string): Client[] => {
    if (!name.trim()) return users

    const lowercaseName = name.toLowerCase()
    return users.filter((u: Client) => u.fullName?.toLowerCase().includes(lowercaseName) || false)
  },
  [users],
)

  // const getUsersByName = useCallback(
  //   (name: string): { id: string; fullName: string }[] => {
  //     if (!name.trim()) {
  //       return users.map(user => ({
  //         id: user._id,
  //         fullName: user.fullName,
  //       }))
  //     }

  //     const lowercaseName = name.toLowerCase()

  //     return users
  //       .filter(user =>
  //         user.fullName?.toLowerCase().includes(lowercaseName)
  //       )
  //       .map(user => ({
  //         id: user._id,
  //         fullName: user.fullName,
  //       }))
  //   },
  //   [users]
  // )


  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(
    () => ({
      users,
      addUser,
      updateUser,
      deleteUser,
      searchUsers,
      getUsersByName,
      isLoading,
      isValidating,
      isError,
      error,
      refresh,
    }),
    [
      users,
      addUser,
      updateUser,
      deleteUser,
      searchUsers,
      getUsersByName,
      isLoading,
      isValidating,
      isError,
      error,
      refresh,
    ],
  )

  return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>
}

export function useUsers() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUsers must be used within a UserProvider")
  }
  return context
}
