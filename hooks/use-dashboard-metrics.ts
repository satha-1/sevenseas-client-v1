"use client"

import { useState, useEffect } from "react"
import { useAgreements } from "@/contexts/agreement-context"
import { useSites } from "./use-sites"
import { useTeams } from "./use-teams"

// Define the metrics data structure
export interface DashboardMetrics {
  totalSites: {
    count: number
    change: number
    changeType: "increase" | "decrease" | "neutral"
    period: string
  }
  activeAgreements: {
    count: number
    change: number
    changeType: "increase" | "decrease" | "neutral"
    period: string
  }
  salesTeams: {
    count: number
    regions: number
  }
  revenue: {
    amount: number
    currency: string
    change: number
    changeType: "increase" | "decrease" | "neutral"
    period: string
  }
  isLoading: boolean
  error: string | null
  lastUpdated: Date | null
}

export function useDashboardMetrics(refreshInterval = 60000) {
  const { sites } = useSites()
  const { teams } = useTeams()
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalSites: { count: 0, change: 0, changeType: "neutral", period: "this month" },
    activeAgreements: { count: 0, change: 0, changeType: "neutral", period: "this month" },
    salesTeams: { count: 0, regions: 0 },
    revenue: { amount: 0, currency: "LKR", change: 0, changeType: "neutral", period: "from last month" },
    isLoading: true,
    error: null,
    lastUpdated: null,
  })

  // Get agreements data from context
  const { agreements } = useAgreements()

  // Function to calculate metrics
  const calculateMetrics = () => {
    try {
      const totalSitesCount = sites.length

      const currentDate = new Date()
      const currentMonth = currentDate.getMonth()
      const currentYear = currentDate.getFullYear()

      const currentMonthSites = sites.filter((site) => {
        const siteDate = new Date(site.createdAt || Date.now())
        return siteDate.getMonth() === currentMonth && siteDate.getFullYear() === currentYear
      })

      const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1
      const previousMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear

      const previousMonthSites = sites.filter((site) => {
        const siteDate = new Date(site.createdAt || Date.now())
        return siteDate.getMonth() === previousMonth && siteDate.getFullYear() === previousMonthYear
      })

      const siteChange = currentMonthSites.length - previousMonthSites.length
      const siteChangeType = siteChange > 0 ? "increase" : siteChange < 0 ? "decrease" : "neutral"

      // Calculate active agreements (signed or pending)
      const activeAgreementsCount = agreements.filter(
        (agreement) =>
          agreement.status === "Signed" || agreement.status === "Pending" || agreement.status === "Reserved",
      ).length

      // Calculate agreement change
      const currentMonthAgreements = agreements.filter((agreement) => {
        const agreementDate = new Date(agreement.createdAt || Date.now())
        return agreementDate.getMonth() === currentMonth && agreementDate.getFullYear() === currentYear
      })

      const previousMonthAgreements = agreements.filter((agreement) => {
        const agreementDate = new Date(agreement.createdAt || Date.now())
        return agreementDate.getMonth() === previousMonth && agreementDate.getFullYear() === previousMonthYear
      })

      const agreementChange = currentMonthAgreements.length - previousMonthAgreements.length
      const agreementChangeType = agreementChange > 0 ? "increase" : agreementChange < 0 ? "decrease" : "neutral"

      // Get sales teams info
      const salesTeamsCount = teams.length
      const uniqueRegions = new Set(
        teams.map((team) => {
          return team.region || "Unknown"
        }),
      )

      // Calculate revenue (sum of all PAID installments in the current month)
      let currentMonthRevenue = 0
      agreements.forEach((agreement) => {
        agreement.installments.forEach((installment) => {
          if (installment.paid) {
            const installmentDate = new Date(installment.date)
            if (installmentDate.getMonth() === currentMonth && installmentDate.getFullYear() === currentYear) {
              currentMonthRevenue += installment.amount
            }
          }
        })
      })

      // Calculate previous month revenue for comparison (sum of all PAID installments in the previous month)
      let previousMonthRevenue = 0
      agreements.forEach((agreement) => {
        agreement.installments.forEach((installment) => {
          if (installment.paid) {
            const installmentDate = new Date(installment.date)
            if (installmentDate.getMonth() === previousMonth && installmentDate.getFullYear() === previousMonthYear) {
              previousMonthRevenue += installment.amount
            }
          }
        })
      })

      // Calculate percentage change
      const revenueChange =
        previousMonthRevenue === 0 && currentMonthRevenue > 0
          ? 100 
          : previousMonthRevenue === 0 && currentMonthRevenue === 0
            ? 0 
            : Math.round(((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100)

      setMetrics({
        totalSites: {
          count: totalSitesCount,
          change: Math.abs(siteChange),
          changeType: siteChangeType,
          period: "this month",
        },
        activeAgreements: {
          count: activeAgreementsCount,
          change: Math.abs(agreementChange),
          changeType: agreementChangeType,
          period: "this month",
        },
        salesTeams: {
          count: salesTeamsCount,
          regions: uniqueRegions.size,
        },
        revenue: {
          amount: currentMonthRevenue / 1000000,
          currency: "LKR",
          change: Math.abs(revenueChange),
          changeType: revenueChange >= 0 ? "increase" : "decrease",
          period: "from last month",
        },
        isLoading: false,
        error: null,
        lastUpdated: new Date(),
      })
    } catch (error) {
      console.error("Error calculating dashboard metrics:", error)
      setMetrics((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to load dashboard metrics",
        lastUpdated: new Date(),
      }))
    }
  }

  // Initial calculation and periodic refresh
  useEffect(() => {
    calculateMetrics()

    const intervalId = setInterval(() => {
      calculateMetrics()
    }, refreshInterval)

    return () => clearInterval(intervalId)
  }, [agreements, sites, teams, refreshInterval])

  // Function to manually refresh metrics
  const refreshMetrics = () => {
    setMetrics((prev) => ({ ...prev, isLoading: true }))
    calculateMetrics()
  }

  return {
    ...metrics,
    refreshMetrics,
  }
}
