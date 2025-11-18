import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { ProjectFeasibilityInputs, ProjectFeasibilityResults } from '@/types/ProjectFeasibility'
import React from 'react'
interface ResultsDisplayProps {
  inputs: ProjectFeasibilityInputs
  results: ProjectFeasibilityResults
}
const CommonResultsDisplay = ({ inputs, results }: ResultsDisplayProps) => {
  return (
    <div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Project Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/** Use label/value rows with fixed label width for alignment */}
          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Name of the Project</div>
            <div className="flex-1 text-sm font-medium truncate">{inputs.projectName || 'N/A'}</div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Location of Land</div>
            <div className="flex-1 text-sm  text-right">{inputs.projectLocation || 'N/A'}</div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Category</div>
            <div className="flex-1 text-sm">{inputs.category || 'N/A'}</div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Land Perch Purchasing Price</div>
            <div className="flex-1 text-sm text-right font-medium">{formatCurrency(results.landPerchPurchasingPrice)}</div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Total Land Purchasing Value</div>
            <div className="flex-1 text-sm text-left font-medium">{formatCurrency(inputs.totalLandPurchasingValue)}</div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Total Land Extent</div>
            <div className="flex-1 text-sm text-right">{inputs.landExtent} perch</div>
          </div>
        </CardContent>
      </Card>

      {/* Area Analysis Results */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-lg">Area Analysis</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Non-Saleable Extent</div>
            <div className="flex-1 text-sm text-right font-medium">{results.nonSaleableExtent.toFixed(2)} perch</div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Common Reserve Area</div>
            <div className="flex-1 text-sm text-right font-medium">{results.commonReserveArea.toFixed(2)} perch</div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-44 text-sm text-muted-foreground">Sellable Extent</div>
            <div className="flex-1 text-sm text-right font-medium">{results.sellableExtent.toFixed(2)} perch</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CommonResultsDisplay