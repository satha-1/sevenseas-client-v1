import { ProjectFeasibilityResults } from '@/types/ProjectFeasibility'
import React from 'react'

interface CalculationComparisonProps {
  feasibilityResults: ProjectFeasibilityResults
  estimationResults: ProjectFeasibilityResults
  title?: string
}

const currency = (v: number) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '-' 
  return v.toLocaleString(undefined, { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })
}

const percent = (v: number) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '-' 
  return `${v.toFixed(2)}%`
}

const fields: { key: keyof ProjectFeasibilityResults; label: string; format?: 'currency'|'percent'|'number' }[] = [
  { key: 'commonReserveArea', label: 'Common Reserve Area', format: 'number' },
  { key: 'nonSaleableExtent', label: 'Non-saleable Extent', format: 'number' },
  { key: 'sellableExtent', label: 'Sellable Extent', format: 'number' },
  { key: 'landPerchPurchasingPrice', label: 'Land Perch Purchasing Price', format: 'currency' },
  { key: 'totalLandDevelopmentExpenses', label: 'Total Land Development Expenses', format: 'currency' },
  { key: 'costOfPurchaseAmount', label: 'Cost of Purchase', format: 'currency' },
  { key: 'developmentCostAmount', label: 'Development Cost', format: 'currency' },
  { key: 'approvalSurveyCostAmount', label: 'Approval/Survey Cost', format: 'currency' },
  { key: 'utilitiesCostAmount', label: 'Utilities Cost', format: 'currency' },
  { key: 'travellingCostAmount', label: 'Travelling Cost', format: 'currency' },
  { key: 'salesAdvertisingCostAmount', label: 'Sales & Advertising', format: 'currency' },
  { key: 'adminCostAmount', label: 'Admin Cost', format: 'currency' },
  { key: 'governmentTaxLevyCostAmount', label: 'Government Tax / Levy', format: 'currency' },
  { key: 'totalLandPurchasingPrice', label: 'Total Land Purchasing Price', format: 'currency' },
  { key: 'totalLandCost', label: 'Total Land Cost', format: 'currency' },
  { key: 'totalProjectCost', label: 'Total Project Cost', format: 'currency' },
  { key: 'totalSellingPrice', label: 'Total Selling Price', format: 'currency' },
  { key: 'afterDiscountSaleIncome', label: 'After Discount Sale Income', format: 'currency' },
  { key: 'totalNetProfit', label: 'Total Net Profit', format: 'currency' },
  { key: 'returnOnInvestment', label: 'Return on Investment', format: 'percent' },
  { key: 'profitMargin', label: 'Profit Margin', format: 'percent' },
  { key: 'costPerPerchDeveloped', label: 'Cost Per Perch Developed', format: 'currency' },
]

const formatValue = (v: any, format?: typeof fields[number]['format']) => {
  if (v === null || v === undefined) return '-'
  if (format === 'currency') return currency(Number(v))
  if (format === 'percent') return percent(Number(v))
  if (typeof v === 'number') return v.toLocaleString()
  return String(v)
}

const CalculationComparison: React.FC<CalculationComparisonProps> = ({ feasibilityResults, estimationResults, title = 'Calculation comparison' }) => {
  // Calculate diff as feasibility - estimation and percent relative to estimation
  const getDiff = (feas: number, est: number) => {
    if (feas === null || feas === undefined || est === null || est === undefined) return { diff: null, pct: null }
    const diff = feas - est
    const pct = est === 0 ? null : (diff / Math.abs(est)) * 100
    return { diff, pct }
  }

  return (
    <section className="bg-white shadow-sm rounded-md overflow-hidden">
      <div className="px-4 py-3 border-b">
        <h3 className="text-lg font-medium">{title}</h3>
        <p className="text-sm text-gray-500">Compare estimation and feasibility results. Differences show feasibility minus estimation; percent is relative to estimation.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm table-auto">
          <thead className="bg-gray-50 text-gray-700">
            <tr>
              <th className="text-left px-3 py-2">Item</th>
              <th className="text-left px-3 py-2">Estimation</th>
              <th className="text-left px-3 py-2">Feasibility</th>
              <th className="text-left px-3 py-2">Diff</th>
              <th className="text-left px-3 py-2">% Change</th>
            </tr>
          </thead>
          <tbody>
            {fields.map(({ key, label, format }) => {
              const feas = feasibilityResults?.[key] as any
              const est = estimationResults?.[key] as any
              const { diff, pct } = getDiff(Number(feas ?? NaN), Number(est ?? NaN))

              return (
                <tr key={String(key)} className="odd:bg-white even:bg-gray-50">
                  <td className="px-3 py-2 align-top">{label}</td>
                  <td className="px-3 py-2 align-top font-medium">{formatValue(est, format)}</td>
                  <td className="px-3 py-2 align-top font-medium">{formatValue(feas, format)}</td>
                  <td className="px-3 py-2 align-top font-medium text-gray-700">
                    {diff === null || Number.isNaN(diff) ? '-' : format === 'percent' ? percent(diff) : currency(diff)}
                  </td>
                  <td className="px-3 py-2 align-top text-gray-700">
                    {pct === null || Number.isNaN(pct) ? '-' : `${pct.toFixed(2)}%`}
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot className="bg-gray-50">
            <tr>
              <td className="px-3 py-2 font-medium">Summary</td>
              <td className="px-3 py-2 font-medium">{currency(estimationResults.totalProjectCost ?? 0)}</td>
              <td className="px-3 py-2 font-medium">{currency(feasibilityResults.totalProjectCost ?? 0)}</td>
              <td className="px-3 py-2 font-medium">{(() => currency((feasibilityResults.totalProjectCost ?? 0) - (estimationResults.totalProjectCost ?? 0)))()}</td>
              <td className="px-3 py-2 font-medium">{(() => {
                const a = estimationResults.totalProjectCost ?? 0
                const b = feasibilityResults.totalProjectCost ?? 0
                if (a === 0) return '-'
                return `${(((b - a) / Math.abs(a)) * 100).toFixed(2)}%`
              })()}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}

export default CalculationComparison