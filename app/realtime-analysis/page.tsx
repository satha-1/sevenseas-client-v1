'use client'

import React, { useState } from 'react'
import { LandDevelopmentForm } from '@/components/reports'
import { LandDevelopmentResultsDisplay } from '@/components/reports'
import { LandDevelopmentInputs, useLandDevelopmentCalculations } from '@/hooks/use-land-development-calculations'

const initialInputs: LandDevelopmentInputs = {
  projectLocation: '',
  landExtent: 0,
  nonSaleablePercentage: 0,
  totalLandPurchasingValue: 0,
  ownershipOfCompany: 0,
  constructionDevelopment: 0,
  utilitiesPayments: 0,
  salesMarketingCost: 0,
  planningApprovalsCost: 0,
  adminOperational: 0,
  commonAreaDevelopment: 0,
  governmentTaxLevy: 0,
  averageSalePricePerPerch: 0,
  discountPercentage: 0,
}

const Page = () => {
  const [inputs, setInputs] = useState(initialInputs)
  const [showResults, setShowResults] = useState(false)
  const results = useLandDevelopmentCalculations(inputs)

  const handleInputChange = (field: keyof LandDevelopmentInputs, value: string | number) => {
    setInputs((prev) => ({ ...prev, [field]: value }))
    if (showResults) setShowResults(false)
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-4">Land Development Calculator</h1>

      <LandDevelopmentForm
        inputs={inputs}
        onInputChange={handleInputChange}
        onCalculate={() => setShowResults(true)}
      />

      {showResults && (
        <LandDevelopmentResultsDisplay
          inputs={inputs}
          results={results}
          projectName={inputs.projectLocation || 'Untitled Project'}
          reportId={`REP-${Date.now()}`}
          mode="feasibility"
          titleMap={{
            feasibility: 'Feasibility Report',
            estimation: 'Estimation Report',
            comparison: 'Comparison Report',
          }}
          typeMap={{
            feasibility: 'Feasibility Analysis',
            estimation: 'Cost Estimation',
            comparison: 'Comparative Report',
          }}
        />
      )}
    </div>
  )
}

export default Page