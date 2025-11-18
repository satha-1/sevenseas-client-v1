import { useMemo } from 'react';
import type { ProjectFeasibilityInputs, ProjectFeasibilityResults } from '@/types/ProjectFeasibility';

export const useProjectFeasibilityCalculations = (inputs: ProjectFeasibilityInputs): ProjectFeasibilityResults => {
  return useMemo(() => {


    
    // Area calculations according to specification
    const commonReserveArea = inputs.landExtent > 160 ? inputs.landExtent * 0.1 : 0; // If Yes(Land Extent * 100%)
    const nonSaleableExtent = inputs.landExtent * (inputs.nonSaleable / 100); // Land Extent – (Land Extent * Non-Saleable Percentage)
    const sellableExtent = inputs.landExtent - (nonSaleableExtent + commonReserveArea); // Land Extent – (Non-Saleable Extent + Common ReserveArea)

    // Calculate Land Perch Purchasing Price = Total Land Purchasing Value / Land Extent
    const landPerchPurchasingPrice = inputs.landExtent > 0 ? inputs.totalLandPurchasingValue / inputs.landExtent : 0;

    // Total Land Development Expenses calculation
    const totalLandDevelopmentExpenses = 
      inputs.feasibility.costOfPurchase +
      inputs.feasibility.developmentCost +
      inputs.feasibility.approvalSurveyCost +
      inputs.feasibility.utilitiesCost +
      inputs.feasibility.travellingCost +
      inputs.feasibility.salesAdvertisingCost +
      inputs.feasibility.adminCost +
      inputs.feasibility.governmentTaxLevy;

    // Total Land Cost = Total Land Development Expenses + Total Land Purchasing Value
    const totalLandCost = totalLandDevelopmentExpenses + inputs.totalLandPurchasingValue;

    // Calculate percentages for each cost component
    const costOfPurchaseAmount = inputs.feasibility.costOfPurchase;
    const costOfPurchasePercentage = totalLandCost > 0 ? (costOfPurchaseAmount / totalLandCost) * 100 : 0;

    const developmentCostAmount = inputs.feasibility.developmentCost;
    const developmentCostPercentage = totalLandCost > 0 ? (developmentCostAmount / totalLandCost) * 100 : 0;

    const approvalSurveyCostAmount = inputs.feasibility.approvalSurveyCost;
    const approvalSurveyCostPercentage = totalLandCost > 0 ? (approvalSurveyCostAmount / totalLandCost) * 100 : 0;

    const utilitiesCostAmount = inputs.feasibility.utilitiesCost;
    const utilitiesCostPercentage = totalLandCost > 0 ? (utilitiesCostAmount / totalLandCost) * 100 : 0;

    const travellingCostAmount = inputs.feasibility.travellingCost;
    const travellingCostPercentage = totalLandCost > 0 ? (travellingCostAmount / totalLandCost) * 100 : 0;

    const salesAdvertisingCostAmount = inputs.feasibility.salesAdvertisingCost;
    const salesAdvertisingCostPercentage = totalLandCost > 0 ? (salesAdvertisingCostAmount / totalLandCost) * 100 : 0;

    const adminCostAmount = inputs.feasibility.adminCost;
    const adminCostPercentage = totalLandCost > 0 ? (adminCostAmount / totalLandCost) * 100 : 0;

    const governmentTaxLevyCostAmount = inputs.feasibility.governmentTaxLevy;
    const governmentTaxLevyCostPercentage = totalLandCost > 0 ? (governmentTaxLevyCostAmount / totalLandCost) * 100 : 0;

    const totalLandPurchasingPrice = inputs.totalLandPurchasingValue;
    const totalLandPurchasingPricePercentage = totalLandCost > 0 ? (totalLandPurchasingPrice / totalLandCost) * 100 : 0;

    const totalProjectCost = totalLandCost;
    const totalProjectCostPercentage = 100; // Total is always 100%

    // Revenue calculations
    const totalSellingPrice = sellableExtent * inputs.averageSalePricePerPerch; // Sellable Extent * Average Sale Price Per Perch
    const afterDiscountSaleIncome = totalSellingPrice - (totalSellingPrice * (inputs.discountPercentage / 100)); // Selling Price Total – (Selling Price Total * Discount Percentage)

    // Profit calculations
    const totalNetProfit = afterDiscountSaleIncome - (inputs.totalLandPurchasingValue + totalLandDevelopmentExpenses); // After Discount Sale Income –(Total Land Purchasing Value + Total Land Development Expenses)
    const returnOnInvestment = (inputs.totalLandPurchasingValue + totalLandDevelopmentExpenses) > 0 ? 
      (totalNetProfit / (inputs.totalLandPurchasingValue + totalLandDevelopmentExpenses)) * 100 : 0; // (Total Net Profit /(Total Land Purchasing Value + Total Land Development Expenses) * 100%
    const profitMargin = afterDiscountSaleIncome > 0 ? (totalNetProfit / afterDiscountSaleIncome) * 100 : 0; // (Total Net Profit / After Discount Sale Income) * 100%
    const costPerPerchDeveloped = sellableExtent > 0 ? totalLandCost / sellableExtent : 0; // Total Land Cost / Sellable Extent

    return {
      commonReserveArea,
      nonSaleableExtent,
      sellableExtent,
      landPerchPurchasingPrice,
      totalLandDevelopmentExpenses,
      costOfPurchaseAmount,
      costOfPurchasePercentage,
      developmentCostAmount,
      developmentCostPercentage,
      approvalSurveyCostAmount,
      approvalSurveyCostPercentage,
      utilitiesCostAmount,
      utilitiesCostPercentage,
      travellingCostAmount,
      travellingCostPercentage,
      salesAdvertisingCostAmount,
      salesAdvertisingCostPercentage,
      adminCostAmount,
      adminCostPercentage,
      governmentTaxLevyCostAmount,
      governmentTaxLevyCostPercentage,
      totalLandCost,
      totalProjectCost,
      totalProjectCostPercentage,
      totalSellingPrice,
      afterDiscountSaleIncome,
      totalNetProfit,
      returnOnInvestment,
      profitMargin,
      costPerPerchDeveloped,
      totalLandPurchasingPrice,
      totalLandPurchasingPricePercentage,
    };
  }, [inputs]);
};

export type { ProjectFeasibilityInputs, ProjectFeasibilityResults };