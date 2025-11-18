"use client"

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { LandDevelopmentInputs } from "@/hooks/use-land-development-calculations"

interface LandDevelopmentFormProps {
  inputs: LandDevelopmentInputs
  onInputChange: (field: keyof LandDevelopmentInputs, value: string | number) => void
  onCalculate: () => void
}

export const LandDevelopmentForm: React.FC<LandDevelopmentFormProps> = ({
  inputs,
  onInputChange,
  onCalculate
}) => {
  const handleInputChange = (field: keyof LandDevelopmentInputs, value: string) => {
    if (field === 'projectLocation') {
      onInputChange(field, value)
    } else {
      const numericValue = value === '' ? 0 : parseFloat(value) || 0
      onInputChange(field, numericValue)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Land Development Calculator</CardTitle>
        <CardDescription>
          Enter the project details to calculate land development metrics
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Project Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Project Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="projectLocation">Project Location</Label>
              <Input
                id="projectLocation"
                type="text"
                value={inputs.projectLocation}
                onChange={(e) => handleInputChange('projectLocation', e.target.value)}
                placeholder="Enter project location"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="landExtent">Land Extent (Perch)</Label>
              <Input
                id="landExtent"
                type="number"
                value={inputs.landExtent || ''}
                onChange={(e) => handleInputChange('landExtent', e.target.value)}
                placeholder="Enter land extent in perches"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nonSaleablePercentage">Non-Saleable (%)</Label>
              <Input
                id="nonSaleablePercentage"
                type="number"
                value={inputs.nonSaleablePercentage || ''}
                onChange={(e) => handleInputChange('nonSaleablePercentage', e.target.value)}
                placeholder="Enter percentage"
                min="0"
                max="100"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ownershipOfCompany">Ownership of Company (%)</Label>
              <Input
                id="ownershipOfCompany"
                type="number"
                value={inputs.ownershipOfCompany || ''}
                onChange={(e) => handleInputChange('ownershipOfCompany', e.target.value)}
                placeholder="Enter percentage"
                min="0"
                max="100"
                step="0.01"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Financial Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Financial Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="totalLandPurchasingValue">Total Land Purchasing Value</Label>
              <Input
                id="totalLandPurchasingValue"
                type="number"
                value={inputs.totalLandPurchasingValue || ''}
                onChange={(e) => handleInputChange('totalLandPurchasingValue', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="averageSalePricePerPerch">Average Sale Price Per Perch</Label>
              <Input
                id="averageSalePricePerPerch"
                type="number"
                value={inputs.averageSalePricePerPerch || ''}
                onChange={(e) => handleInputChange('averageSalePricePerPerch', e.target.value)}
                placeholder="Enter price per perch"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discountPercentage">Discount Percentage (%)</Label>
              <Input
                id="discountPercentage"
                type="number"
                value={inputs.discountPercentage || ''}
                onChange={(e) => handleInputChange('discountPercentage', e.target.value)}
                placeholder="Enter discount percentage"
                min="0"
                max="100"
                step="0.01"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Development Costs */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Total Development Cost</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="constructionDevelopment">Construction Development</Label>
              <Input
                id="constructionDevelopment"
                type="number"
                value={inputs.constructionDevelopment || ''}
                onChange={(e) => handleInputChange('constructionDevelopment', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="utilitiesPayments">Utilities Payments</Label>
              <Input
                id="utilitiesPayments"
                type="number"
                value={inputs.utilitiesPayments || ''}
                onChange={(e) => handleInputChange('utilitiesPayments', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salesMarketingCost">Sales & Marketing Cost</Label>
              <Input
                id="salesMarketingCost"
                type="number"
                value={inputs.salesMarketingCost || ''}
                onChange={(e) => handleInputChange('salesMarketingCost', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planningApprovalsCost">Planning & Approvals Cost</Label>
              <Input
                id="planningApprovalsCost"
                type="number"
                value={inputs.planningApprovalsCost || ''}
                onChange={(e) => handleInputChange('planningApprovalsCost', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="adminOperational">Admin & Operational</Label>
              <Input
                id="adminOperational"
                type="number"
                value={inputs.adminOperational || ''}
                onChange={(e) => handleInputChange('adminOperational', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="commonAreaDevelopment">Common Area Development</Label>
              <Input
                id="commonAreaDevelopment"
                type="number"
                value={inputs.commonAreaDevelopment || ''}
                onChange={(e) => handleInputChange('commonAreaDevelopment', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="governmentTaxLevy">Government Tax & Levy</Label>
              <Input
                id="governmentTaxLevy"
                type="number"
                value={inputs.governmentTaxLevy || ''}
                onChange={(e) => handleInputChange('governmentTaxLevy', e.target.value)}
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={onCalculate} className="w-full md:w-auto">
            Calculate Results
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}