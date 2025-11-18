import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { ProjectFeasibilityResults } from '@/hooks/use-project-estimation-calculations'
import { formatCurrency } from '@/lib/utils'
import React from 'react'
interface ResultsDisplaySpecificProps {
    results : ProjectFeasibilityResults
    type: 'Feasibility' | 'Estimation'
}
const ResultsDisplaySpecific = ({ results, type }: ResultsDisplaySpecificProps) => {
  return (
    <div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Cost Breakdown - {type} Calculation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {/** Use label/value rows with fixed label width for neat alignment */}
                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Cost of Purchase</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.costOfPurchaseAmount)} <span className="text-sm text-muted-foreground">({results.costOfPurchasePercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Development Cost</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.developmentCostAmount)} <span className="text-sm text-muted-foreground">({results.developmentCostPercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Approval & Survey Cost</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.approvalSurveyCostAmount)} <span className="text-sm text-muted-foreground">({results.approvalSurveyCostPercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Utilities Cost</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.utilitiesCostAmount)} <span className="text-sm text-muted-foreground">({results.utilitiesCostPercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Travelling Cost</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.travellingCostAmount)} <span className="text-sm text-muted-foreground">({results.travellingCostPercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Sales & Advertising</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.salesAdvertisingCostAmount)} <span className="text-sm text-muted-foreground">({results.salesAdvertisingCostPercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Admin Cost</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.adminCostAmount)} <span className="text-sm text-muted-foreground">({results.adminCostPercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Government Tax & Levy</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.governmentTaxLevyCostAmount)} <span className="text-sm text-muted-foreground">({results.governmentTaxLevyCostPercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-muted rounded flex items-center gap-4">
                        <div className="w-48 text-sm text-muted-foreground">Total Land Purchasing Price</div>
                        <div className="flex-1 text-right font-medium">{formatCurrency(results.totalLandPurchasingPrice)} <span className="text-sm text-muted-foreground">({results.totalLandPurchasingPricePercentage.toFixed(2)}%)</span></div>
                    </div>

                    <div className="p-2 bg-primary/10 rounded font-semibold border-2 border-primary/20 mt-4 flex items-center gap-4">
                        <div className="w-48" />
                        <div className="flex-1 text-right">Total Development Cost of Project: {formatCurrency(results.totalLandDevelopmentExpenses)}</div>
                    </div>

                    <div className="p-2 bg-primary/10 rounded font-semibold border-2 border-primary/20 mt-4 flex items-center gap-4">
                        <div className="w-48" />
                        <div className="flex-1 text-right">Total Cost of Project: {formatCurrency(results.totalProjectCost)} <span className="text-sm text-muted-foreground">(100%)</span></div>
                    </div>
                </CardContent>
            </Card>

                             <Card className='mt-5'>
                                <CardHeader>
                                    <CardTitle className="text-lg">Financial Analysis - {type} Calculation</CardTitle>
                                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-blue-50 rounded-lg flex flex-col gap-1 items-start">
                            <p className="text-sm text-muted-foreground">Selling Price Total</p>
                            <p className="text-xl font-bold text-blue-700">{formatCurrency(results.totalSellingPrice)}</p>
                        </div>
                        <div className="p-4 bg-indigo-50 rounded-lg flex flex-col gap-1 items-start">
                            <p className="text-sm text-muted-foreground">After Discount Sale Income</p>
                            <p className="text-xl font-bold text-indigo-700">{formatCurrency(results.afterDiscountSaleIncome)}</p>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg flex flex-col gap-1 items-start">
                            <p className="text-sm text-muted-foreground">Total Net Profit</p>
                            <p className="text-xl font-bold text-green-700">{formatCurrency(results.totalNetProfit)}</p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg flex flex-col gap-1 items-start">
                            <p className="text-sm text-muted-foreground">Return on Investment (ROI)</p>
                            <p className="text-xl font-bold text-purple-700">{results.returnOnInvestment.toFixed(2)}%</p>
                        </div>
                        <div className="p-4 bg-orange-50 rounded-lg flex flex-col gap-1 items-start">
                            <p className="text-sm text-muted-foreground">Profit Margin</p>
                            <p className="text-xl font-bold text-orange-700">{results.profitMargin.toFixed(2)}%</p>
                        </div>
                        <div className="p-4 bg-teal-50 rounded-lg flex flex-col gap-1 items-start">
                            <p className="text-sm text-muted-foreground">Cost per Perch Developed</p>
                            <p className="text-xl font-bold text-teal-700">{formatCurrency(results.costPerPerchDeveloped)}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
    </div>
  )
}

export default ResultsDisplaySpecific