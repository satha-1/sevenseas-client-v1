import { useMemo } from 'react'

export interface LandDevelopmentInputs {
  projectLocation: string
  landExtent: number // in perches
  nonSaleablePercentage: number // percentage
  totalLandPurchasingValue: number
  ownershipOfCompany: number // percentage
  constructionDevelopment: number
  utilitiesPayments: number
  salesMarketingCost: number
  planningApprovalsCost: number
  adminOperational: number
  commonAreaDevelopment: number
  governmentTaxLevy: number
  averageSalePricePerPerch: number
  discountPercentage: number // percentage
}

export interface LandDevelopmentResults {
  commonReserveArea: number
  nonSaleableExtent: number
  sellableExtent: number
  totalLandDevelopmentExpenses: number
  totalLandCost: number
  sellingPriceTotal: number
  afterDiscountSaleIncome: number
  totalNetProfit: number
  returnOnInvestment: number // percentage
  profitMargin: number // percentage
  costPerPerchDeveloped: number
}

export const useLandDevelopmentCalculations = (
  inputs: LandDevelopmentInputs
): LandDevelopmentResults => {
  return useMemo(() => {
    const commonReserveArea = inputs.landExtent > 160 ? inputs.landExtent * 0.1 : 0
    const nonSaleableExtent = inputs.landExtent * (inputs.nonSaleablePercentage / 100)
    const sellableExtent = inputs.landExtent - (nonSaleableExtent + commonReserveArea)
    const totalLandDevelopmentExpenses =
      inputs.constructionDevelopment +
      inputs.utilitiesPayments +
      inputs.salesMarketingCost +
      inputs.planningApprovalsCost +
      inputs.adminOperational +
      inputs.commonAreaDevelopment +
      inputs.governmentTaxLevy
    const totalLandCost = totalLandDevelopmentExpenses + inputs.totalLandPurchasingValue
    const sellingPriceTotal = sellableExtent * inputs.averageSalePricePerPerch
    const afterDiscountSaleIncome =
      sellingPriceTotal - (sellingPriceTotal * (inputs.discountPercentage / 100))
    const totalNetProfit =
      afterDiscountSaleIncome - (inputs.totalLandPurchasingValue + totalLandDevelopmentExpenses)
    const totalInvestment = inputs.totalLandPurchasingValue + totalLandDevelopmentExpenses
    const returnOnInvestment = totalInvestment > 0 ? (totalNetProfit / totalInvestment) * 100 : 0
    const profitMargin = afterDiscountSaleIncome > 0 ? (totalNetProfit / afterDiscountSaleIncome) * 100 : 0
    const costPerPerchDeveloped = sellableExtent > 0 ? totalLandCost / sellableExtent : 0

    return {
      commonReserveArea,
      nonSaleableExtent,
      sellableExtent,
      totalLandDevelopmentExpenses,
      totalLandCost,
      sellingPriceTotal,
      afterDiscountSaleIncome,
      totalNetProfit,
      returnOnInvestment,
      profitMargin,
      costPerPerchDeveloped,
    }
  }, [inputs])
}