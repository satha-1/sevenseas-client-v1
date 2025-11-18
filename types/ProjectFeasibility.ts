export interface ProjectFeasibilityInputs {
  // Project Information
  projectName: string;
  projectLocation: string;
  implementedDate: string;
  category: string;
  developmentPeriod: number;
  salesPeriod: number;
  landExtent: number;
  nonSaleable: number;
  ownershipOfCompany: number;
  costOfCapital: number;

  // Cost Information
  feasibility: {
  costOfPurchase: number;
  developmentCost: number;
  approvalSurveyCost: number;
  utilitiesCost: number;
  travellingCost: number;
  salesAdvertisingCost: number;
  adminCost: number;
  governmentTaxLevy: number;

  };


  estimation:{
  costOfPurchase: number;
  developmentCost: number;
  approvalSurveyCost: number;
  utilitiesCost: number;
  travellingCost: number;
  salesAdvertisingCost: number;
  adminCost: number;
  governmentTaxLevy: number;

  };

    totalLandPurchasingValue: number;
  landPerchPurchasingPrice: number;
  // Sale Information
  averageSalePricePerPerch: number;
  discountPercentage: number;
}

export interface ProjectFeasibilityResults {
  // Area calculations
  commonReserveArea: number;
  nonSaleableExtent: number;
  sellableExtent: number;
  
  // Calculated values
  landPerchPurchasingPrice: number;
  
  // Land Development Expenses
  totalLandDevelopmentExpenses: number;

  // Cost calculations with percentages
  costOfPurchaseAmount: number;
  costOfPurchasePercentage: number;
  developmentCostAmount: number;
  developmentCostPercentage: number;
  approvalSurveyCostAmount: number;
  approvalSurveyCostPercentage: number;
  utilitiesCostAmount: number;
  utilitiesCostPercentage: number;
  travellingCostAmount: number;
  travellingCostPercentage: number;
  salesAdvertisingCostAmount: number;
  salesAdvertisingCostPercentage: number;
  adminCostAmount: number;
  adminCostPercentage: number;
  governmentTaxLevyCostAmount: number;
  governmentTaxLevyCostPercentage: number;
  totalLandPurchasingPrice: number;
  totalLandPurchasingPricePercentage: number;
  
  // Total costs
  totalLandCost: number;
  totalProjectCost: number;
  totalProjectCostPercentage: number;

  // Revenue calculations
  totalSellingPrice: number;
  afterDiscountSaleIncome: number;
  
  // Profit calculations
  totalNetProfit: number;
  returnOnInvestment: number;
  profitMargin: number;
  costPerPerchDeveloped: number;
}