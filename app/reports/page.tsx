"use client"

import type React from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import { Download, Search, FileText, BarChart3, DollarSign, TrendingUp, MapPin, Activity, PieChart, Building2, Calculator, RefreshCw, Users, Edit3, Save, X } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "react-hot-toast"
import { useMediaQuery } from "@/hooks/use-media-query"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"

import { useSites } from "@/hooks/use-sites"
import { useSiteCosts } from "@/hooks/use-costs"
import type { AdvancedSite, Cost } from "@/types/Site"
import type { SiteCost } from "@/types/Cost"
import html2pdf from "html2pdf.js"
import { Area } from "recharts"
import { RoleGuard } from "@/components/role-guard"

interface EditableSiteData {
  landExtent: number
  nonSaleable: number
  totalLandPurchasingValue: number
  ownership: number
  avgSalePricePerPerch: number
  discountPercentage: number
}

interface CalculatedValues {
  commonReserveArea: number
  nonSaleableExtent: number
  sellableExtent: number
  totalLandPurchasingValue: number
  totalLandDevelopmentExpenses: number
  totalLandCost: number
  sellingPriceTotal: number
  afterDiscountSaleIncome: number
  totalNetProfit: number
  returnOnInvestment: number
  profitMargin: number
  costPerPerchDeveloped: number
}

// sellable extent should be fixed
const calculateProjectValues = (site: AdvancedSite): CalculatedValues => {
  // Common Reserve Area = (Land Extent > 160perch)? Yes=If Yes(Land Extent * 100%)=If No (No Need to Common Area Reserve)
  const commonReserveArea = site.landExtent > 160 ? site.landExtent : 0

  // Non-Saleable Extent =Land Extent – (Land Extent * Non-Saleable Percentage)
  // const nonSaleableExtent = site.landExtent - site.landExtent * (site.nonSaleable / 100)
  const nonSaleableExtent = site.nonSaleable

  // Sellable Extent =Land Extent – (Non-Saleable Extent + Common ReserveArea)
  // const sellableExtent = site.landExtent - (nonSaleableExtent + commonReserveArea)
  const sellableExtent = site.landExtent - nonSaleableExtent

  // Total Land Purchasing Value (from site data)
  const totalLandPurchasingValue = site.totalLandPurchasingValue

  // Total Land Development Expenses = Construction Development+Utilities Payments+Sales & Marketing Cost+ Planning & Approvals Cost + Admin & Operational + Common Area Development + Government Tax & Levy)
  // Assuming developmentCost array contains all these types.
  const totalLandDevelopmentExpenses = site.developmentCost.reduce((sum, cost: Cost) => sum + cost.amount, 0)

  // Total Land Cost = Total Land Development Expenses + Total Land Purchasing Value
  const totalLandCost = totalLandDevelopmentExpenses + totalLandPurchasingValue

  // Selling Price Total = Sellable Extent * Average Sale Price Per Perch
  const sellingPriceTotal = sellableExtent * site.avgSalePricePerPerch 

  // After Discount Sale Income = Selling Price Total – (Selling Price Total * Discount Percentage)
  const afterDiscountSaleIncome = sellingPriceTotal - sellingPriceTotal * (site.discountPercentage / 100)

  // Total Net Profit = After Discount Sale Income –(Total Land Purchasing Value + Total Land Development Expenses)
  const totalNetProfit = afterDiscountSaleIncome - (totalLandPurchasingValue + totalLandDevelopmentExpenses)

  // Return on Investment (ROI) = (Total Net Profit /( Total Land Purchasing Value + Total Land Development Expenses) * 100%
  const returnOnInvestment = (totalNetProfit / (totalLandPurchasingValue + totalLandDevelopmentExpenses)) * 100

  // Profit Margin = (Total Net Profit / After Discount Sale Income) * 100%
  const profitMargin = (totalNetProfit / afterDiscountSaleIncome) * 100

  // Cost per Perch Developed = Total Land Cost / Sellable Extent
  const costPerPerchDeveloped = totalLandCost / sellableExtent

  return {
    commonReserveArea,
    nonSaleableExtent,
    sellableExtent,
    totalLandPurchasingValue,
    totalLandDevelopmentExpenses,
    totalLandCost,
    sellingPriceTotal,
    afterDiscountSaleIncome,
    totalNetProfit,
    returnOnInvestment,
    profitMargin,
    costPerPerchDeveloped,
  }
}

const calculateProjectValuesWithDynamicCosts = (siteData: EditableSiteData, developmentCosts: SiteCost[]): CalculatedValues => {
  // Common Reserve Area = (Land Extent > 160perch)? Yes=If Yes(Land Extent * 100%)=If No (No Need to Common Area Reserve)
  const commonReserveArea = siteData.landExtent > 160 ? siteData.landExtent : 0

  // Non-Saleable Extent =Land Extent – (Land Extent * Non-Saleable Percentage)
  // const nonSaleableExtent = siteData.landExtent - siteData.landExtent * (siteData.nonSaleable / 100)
  const nonSaleableExtent = siteData.nonSaleable

  // Sellable Extent =Land Extent – (Non-Saleable Extent + Common ReserveArea)
  // const sellableExtent = siteData.landExtent - (nonSaleableExtent + commonReserveArea)
  const sellableExtent = siteData.landExtent - nonSaleableExtent

  // Total Land Purchasing Value (from site data)
  const totalLandPurchasingValue = siteData.totalLandPurchasingValue

  // Total Land Development Expenses = Sum of all costs from database
  const totalLandDevelopmentExpenses = developmentCosts.reduce((sum, cost) => sum + cost.amount, 0)

  // Total Land Cost = Total Land Development Expenses + Total Land Purchasing Value
  const totalLandCost = totalLandDevelopmentExpenses + totalLandPurchasingValue

  // Selling Price Total = Sellable Extent * Average Sale Price Per Perch
  const sellingPriceTotal = sellableExtent * siteData.avgSalePricePerPerch

  // After Discount Sale Income = Selling Price Total – (Selling Price Total * Discount Percentage)
  const afterDiscountSaleIncome = sellingPriceTotal - sellingPriceTotal * (siteData.discountPercentage / 100)

  // Total Net Profit = After Discount Sale Income –(Total Land Purchasing Value + Total Land Development Expenses)
  const totalNetProfit = afterDiscountSaleIncome - (totalLandPurchasingValue + totalLandDevelopmentExpenses)

  // Return on Investment (ROI) = (Total Net Profit /( Total Land Purchasing Value + Total Land Development Expenses) * 100%
  const returnOnInvestment = (totalNetProfit / (totalLandPurchasingValue + totalLandDevelopmentExpenses)) * 100

  // Profit Margin = (Total Net Profit / After Discount Sale Income) * 100%
  const profitMargin = (totalNetProfit / afterDiscountSaleIncome) * 100

  // Cost per Perch Developed = Total Land Cost / Sellable Extent
  const costPerPerchDeveloped = totalLandCost / sellableExtent

  return {
    commonReserveArea,
    nonSaleableExtent,
    sellableExtent,
    totalLandPurchasingValue,
    totalLandDevelopmentExpenses,
    totalLandCost,
    sellingPriceTotal,
    afterDiscountSaleIncome,
    totalNetProfit,
    returnOnInvestment,
    profitMargin,
    costPerPerchDeveloped,
  }
}

const MetricCard = ({
  title,
  value,
  icon,
  format = "currency",
  description,
}: {
  title: string
  value: number
  icon: React.ReactNode
  format?: "currency" | "percentage" | "number" | "perch"
  description?: string
}) => {
  const formatValue = (val: number) => {
    if (isNaN(val) || !isFinite(val)) return "N/A"

    switch (format) {
      case "currency":
        return `LKR ${val.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      case "percentage":
        return `${val.toFixed(2)}%`
      case "perch":
        return `${val.toFixed(2)} perch`
      case "number":
        return val.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      default:
        return val.toString()
    }
  }

  return (
    
    <Card className="overflow-hidden border-l-4" style={{ borderLeftColor: "var(--primary)" }}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatValue(value)}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  )
}

const EditableField = ({
  label,
  value,
  onChange,
  type = "number",
  suffix,
  disabled = false,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  type?: "number"
  suffix?: string
  disabled?: boolean
}) => {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="relative">
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          disabled={disabled}
          className="pr-12"
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

const SiteDetailsCard = ({ site }: { site: AdvancedSite }) => {
  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{site.name}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {site.city}
            </CardDescription>
          </div>
          <Badge variant={site.status === "active" ? "default" : "secondary"} className="capitalize">
            {site.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Land Extent:</span>
              <span className="font-medium">{site.landExtent} perch</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Lots:</span>
              <span className="font-medium">{site.totalLots}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Available Lots:</span>
              <span className="font-medium">{site.availableLots}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Avg Price/Perch:</span>
              <span className="font-medium">LKR {site.avgSalePricePerPerch?.toLocaleString() ?? "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discount:</span>
              <span className="font-medium">{site.discountPercentage}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Non-Saleable:</span>
              <span className="font-medium">{site.nonSaleable}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Manager:</span>
              <span className="font-medium">{site.manager}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Deed Number:</span>
              <span className="font-medium">{site.deedNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Plan Number:</span>
              <span className="font-medium">{site.planNumber}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const EditableSiteDetailsCard = ({ 
  site, 
  editableData, 
  onDataChange, 
  isEditing, 
  onToggleEdit, 
  onSave, 
  onCancel,
  isSaving 
}: { 
  site: AdvancedSite
  editableData: EditableSiteData
  onDataChange: (data: EditableSiteData) => void
  isEditing: boolean
  onToggleEdit: () => void
  onSave: () => void
  onCancel: () => void
  isSaving: boolean
}) => {
  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{site.name}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {site.city}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={site.status === "active" ? "default" : "secondary"} className="capitalize">
              {site.status}
            </Badge>
            {isEditing ? (
              <div className="flex gap-1">
                <Button size="sm" onClick={onSave} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={onCancel} disabled={isSaving}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={onToggleEdit}>
                <Edit3 className="h-4 w-4 mr-1" />
                Edit
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-4">
            <EditableField
              label="Land Extent"
              value={editableData.landExtent}
              onChange={(value) => onDataChange({ ...editableData, landExtent: value })}
              suffix="perch"
              disabled={!isEditing}
            />
            <EditableField
              label="Non-Saleable"
              value={editableData.nonSaleable}
              onChange={(value) => onDataChange({ ...editableData, nonSaleable: value })}
              suffix="%"
              disabled={!isEditing}
            />
          </div>
          <div className="space-y-4">
            <EditableField
              label="Total Land Purchasing Value"
              value={editableData.totalLandPurchasingValue}
              onChange={(value) => onDataChange({ ...editableData, totalLandPurchasingValue: value })}
              suffix="LKR"
              disabled={!isEditing}
            />
            <EditableField
              label="Avg Price/Perch"
              value={editableData.avgSalePricePerPerch}
              onChange={(value) => onDataChange({ ...editableData, avgSalePricePerPerch: value })}
              suffix="LKR"
              disabled={!isEditing}
            />
          </div>
          <div className="space-y-4">
            <EditableField
              label="Ownership"
              value={editableData.ownership}
              onChange={(value) => onDataChange({ ...editableData, ownership: value })}
              suffix="%"
              disabled={!isEditing}
            />
            <EditableField
              label="Discount"
              value={editableData.discountPercentage}
              onChange={(value) => onDataChange({ ...editableData, discountPercentage: value })}
              suffix="%"
              disabled={!isEditing}
            />
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Lots:</span>
                <span className="font-medium">{site.totalLots}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Available Lots:</span>
                <span className="font-medium">{site.availableLots}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Manager:</span>
                <span className="font-medium">{site.manager}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Deed Number:</span>
                <span className="font-medium">{site.deedNumber}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan Number:</span>
                <span className="font-medium">{site.planNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan Date:</span>
                <span className="font-medium">{new Date(site.planDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const ProjectInitializationReport = ({ site }: { site: AdvancedSite }) => {
  const calculations = useMemo(() => {
    if (!site) return null // Ensure site is not null
    return calculateProjectValues(site)
  }, [site])

  if (!calculations) {
    return (
      <Card className="h-[400px] flex items-center justify-center">
        <CardContent className="text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Site Data</h3>
          <p className="text-muted-foreground">Please select a site to view its project initialization report.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <SiteDetailsCard site={site} />

      {/* Land Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Activity className="h-5 w-5 mr-2 text-primary" />
          Land Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Common Reserve Area"
            value={calculations.commonReserveArea}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="perch"
            description={site.landExtent > 160 ? "Required for large sites" : "No common area reserve needed"}
          />
          <MetricCard
            title="Non-Saleable Extent"
            value={calculations.nonSaleableExtent}
            icon={<BarChart3 className="h-4 w-4 text-primary" />}
            format="perch"
            description={`${site.nonSaleable} perch from the total land`}
          />
          <MetricCard
            title="Sellable Extent"
            value={calculations.sellableExtent}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="perch"
            description="Available for development"
          />
        </div>
      </div>

      {/* Financial Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <DollarSign className="h-5 w-5 mr-2 text-primary" />
          Financial Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Total Land Purchasing Value"
            value={calculations.totalLandPurchasingValue}
            icon={<Building2 className="h-4 w-4 text-primary" />}
            format="currency"
            description="Initial land acquisition cost"
          />
          <MetricCard
            title="Total Land Development Expenses"
            value={calculations.totalLandDevelopmentExpenses}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="All development costs combined"
          />
          <MetricCard
            title="Total Land Cost"
            value={calculations.totalLandCost}
            icon={<FileText className="h-4 w-4 text-primary" />}
            format="currency"
            description="Purchase + Development costs"
          />
        </div>
      </div>

      {/* Revenue Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-primary" />
          Revenue Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Selling Price Total"
            value={calculations.sellingPriceTotal}
            icon={<DollarSign className="h-4 w-4 text-primary" />}
            format="currency"
            description="Before discount"
          />
          <MetricCard
            title="After Discount Sale Income"
            value={calculations.afterDiscountSaleIncome}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description={`After ${site.discountPercentage}% discount`}
          />
          <MetricCard
            title="Total Net Profit"
            value={calculations.totalNetProfit}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="currency"
            description="Final profit after all costs"
          />
        </div>
      </div>

      {/* Performance Metrics Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-primary" />
          Performance Metrics
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Return on Investment (ROI)"
            value={calculations.returnOnInvestment}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="percentage"
            description="ROI on total investment"
          />
          <MetricCard
            title="Profit Margin"
            value={calculations.profitMargin}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="percentage"
            description="Profit as % of revenue"
          />
          <MetricCard
            title="Cost per Perch Developed"
            value={calculations.costPerPerchDeveloped}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="Development cost per sellable perch"
          />
        </div>
      </div>

      {/* Development Cost Breakdown */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2 text-primary" />
          Development Cost Breakdown
        </h3>
        {/* <Card>
          <CardContent className="pt-6">         
            <div className="space-y-3">
              <ScrollArea className="h-[400px]">
              {site.developmentCost.map((cost: Cost, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <span className="font-bold">{cost.category}</span>
                  <span className="font-medium">{cost.type}</span>
                  <span className="text-lg font-semibold">
                    LKR {cost.amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
              </ScrollArea>
              <Separator />
              <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                <span className="font-bold">Total Development Cost</span>
                <span className="text-lg font-bold text-primary">
                  LKR{" "}
                  {calculations.totalLandDevelopmentExpenses.toLocaleString("en-LK", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card> */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <ScrollArea className="h-[400px]">
                {Object.entries(
                  site.developmentCost.reduce((acc: any, cost: Cost) => {
                    if (!acc[cost.type]) acc[cost.type] = []
                    acc[cost.type].push(cost)
                    return acc
                  }, {})
                ).map(([category, costs]) => (
                  <div key={category} className="mb-4">
                    <h3 className="font-bold text-base mb-2">{category}</h3>
                    <div className="space-y-2">
                      {(costs as Cost[]).map((cost, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-muted/30 rounded-lg"
                        >
                          <span className="font-medium">{cost.type}</span>
                          <span className="text-lg font-semibold">
                            LKR{" "}
                            {cost.amount.toLocaleString("en-LK", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </ScrollArea>

              <Separator />

              <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                <span className="font-bold">Total Development Cost</span>
                <span className="text-lg font-bold text-primary">
                  LKR{" "}
                  {calculations.totalLandDevelopmentExpenses.toLocaleString("en-LK", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

const ProjectFeasibilityReport = ({ 
  site, 
  costs, 
  isLoadingCosts 
}: { 
  site: AdvancedSite
  costs: SiteCost[]
  isLoadingCosts: boolean
}) => {
  const { updateSite } = useSites()
  
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editableData, setEditableData] = useState<EditableSiteData>({
    landExtent: site.landExtent || 0,
    nonSaleable: site.nonSaleable || 0,
    totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
    ownership: site.ownership || 100,
    avgSalePricePerPerch: site.avgSalePricePerPerch || 0,
    discountPercentage: site.discountPercentage || 0,
  })

  const calculations = useMemo(() => {
    if (!editableData || isLoadingCosts) return null
    return calculateProjectValuesWithDynamicCosts(editableData, costs)
  }, [editableData, costs, isLoadingCosts])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await updateSite(site.id, {
        landExtent: editableData.landExtent,
        nonSaleable: editableData.nonSaleable,
        totalLandPurchasingValue: editableData.totalLandPurchasingValue,
        ownership: editableData.ownership,
        avgSalePricePerPerch: editableData.avgSalePricePerPerch,
        discountPercentage: editableData.discountPercentage,
      })
      
      setIsEditing(false)
      toast.success("Site data updated successfully.")
    } catch (error) {
      toast.error("Failed to update site data. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditableData({
      landExtent: site.landExtent || 0,
      nonSaleable: site.nonSaleable || 0,
      totalLandPurchasingValue: site.totalLandPurchasingValue || 0,
      ownership: site.ownership || 100,
      avgSalePricePerPerch: site.avgSalePricePerPerch || 0,
      discountPercentage: site.discountPercentage || 0,
    })
    setIsEditing(false)
  }

  if (!calculations) {
    return (
      <Card className="h-[400px] flex items-center justify-center">
        <CardContent className="text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            {isLoadingCosts ? "Loading..." : "No Data Available"}
          </h3>
          <p className="text-muted-foreground">
            {isLoadingCosts ? "Loading site costs..." : "Please ensure site data is complete."}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <EditableSiteDetailsCard 
        site={site}
        editableData={editableData}
        onDataChange={setEditableData}
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing(true)}
        onSave={handleSave}
        onCancel={handleCancel}
        isSaving={isSaving}
      />

      {/* Land Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Activity className="h-5 w-5 mr-2 text-primary" />
          Land Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Common Reserve Area"
            value={calculations.commonReserveArea}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="perch"
            description={editableData.landExtent > 160 ? "Required for large sites" : "No common area reserve needed"}
          />
          <MetricCard
            title="Non-Saleable Extent"
            value={calculations.nonSaleableExtent}
            icon={<BarChart3 className="h-4 w-4 text-primary" />}
            format="perch"
            description={`${editableData.nonSaleable} perch from the total land`}
          />
          <MetricCard
            title="Sellable Extent"
            value={calculations.sellableExtent}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="perch"
            description="Available for development"
          />
        </div>
      </div>

      {/* Financial Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <DollarSign className="h-5 w-5 mr-2 text-primary" />
          Financial Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Total Land Purchasing Value"
            value={calculations.totalLandPurchasingValue}
            icon={<Building2 className="h-4 w-4 text-primary" />}
            format="currency"
            description="Initial land acquisition cost"
          />
          <MetricCard
            title="Total Land Development Expenses"
            value={calculations.totalLandDevelopmentExpenses}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="All development costs from database"
          />
          <MetricCard
            title="Total Land Cost"
            value={calculations.totalLandCost}
            icon={<FileText className="h-4 w-4 text-primary" />}
            format="currency"
            description="Purchase + Development costs"
          />
        </div>
      </div>

      {/* Revenue Analysis Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-primary" />
          Revenue Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Selling Price Total"
            value={calculations.sellingPriceTotal}
            icon={<DollarSign className="h-4 w-4 text-primary" />}
            format="currency"
            description="Before discount"
          />
          <MetricCard
            title="After Discount Sale Income"
            value={calculations.afterDiscountSaleIncome}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description={`After ${editableData.discountPercentage}% discount`}
          />
          <MetricCard
            title="Total Net Profit"
            value={calculations.totalNetProfit}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="currency"
            description="Final profit after all costs"
          />
        </div>
      </div>
      {/* Performance Metrics Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2 text-primary" />
          Performance Metrics
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Return on Investment (ROI)"
            value={calculations.returnOnInvestment}
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            format="percentage"
            description="ROI on total investment"
          />
          <MetricCard
            title="Profit Margin"
            value={calculations.profitMargin}
            icon={<PieChart className="h-4 w-4 text-primary" />}
            format="percentage"
            description="Profit as % of revenue"
          />
          <MetricCard
            title="Cost per Perch Developed"
            value={calculations.costPerPerchDeveloped}
            icon={<Calculator className="h-4 w-4 text-primary" />}
            format="currency"
            description="Development cost per sellable perch"
          />
        </div>
      </div>

      {/* Development Cost Breakdown */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2 text-primary" />
          Development Cost Breakdown
        </h3>
        <Card>
          <CardContent className="pt-6">
            {isLoadingCosts ? (
              <div className="text-center py-8">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Loading costs...</p>
              </div>
            ) : costs.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No costs found for this site</p>
              </div>
            ) : (
              <div className="space-y-3">
                {costs.map((cost) => (
                  <div key={cost._id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <span className="font-medium">{cost.costType}</span>
                      <p className="text-sm text-muted-foreground">{cost.costCategory}</p>
                      {cost.description && (
                        <p className="text-xs text-muted-foreground mt-1">{cost.description}</p>
                      )}
                    </div>
                    <span className="text-lg font-semibold">
                      LKR {cost.amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                  <span className="font-bold">Total Development Cost</span>
                  <span className="text-lg font-bold text-primary">
                    LKR{" "}
                    {calculations.totalLandDevelopmentExpenses.toLocaleString("en-LK", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const { sites, isLoading, isError, error, refresh } = useSites()
  
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSite, setSelectedSite] = useState<AdvancedSite | null>(null)
  const [selectedFeasibilitySite, setSelectedFeasibilitySite] = useState<AdvancedSite | null>(null)
  const [filteredSites, setFilteredSites] = useState<AdvancedSite[]>([])
  const [activeTab, setActiveTab] = useState<"initialization" | "feasibility">("initialization");

  // Fetch costs for the selected feasibility site
  const { costs, isLoading: isLoadingCosts } = useSiteCosts({
    siteId: selectedFeasibilitySite?.id,
  })

  useEffect(() => {
    if (!sites) {
      setFilteredSites([])
      return
    }

    let result: AdvancedSite[] = [...sites] as AdvancedSite[] // Cast to AdvancedSite[]

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(
        (site) =>
          site.name.toLowerCase().includes(term) ||
          site.city.toLowerCase().includes(term),
          // site.address.toLowerCase().includes(term),
      )
    }

    // Only update if the filtered results actually changed
    setFilteredSites((prevFiltered: AdvancedSite[]) => {
      if (prevFiltered.length !== result.length) return result
      const hasChanged = result.some((site, index) => site.id !== prevFiltered[index]?.id)
      return hasChanged ? result : prevFiltered
    })
  }, [sites, searchTerm])

  const handleSiteSelect = useCallback(
    (siteId: string) => {
      const site = sites?.find((s) => s.id === siteId) as AdvancedSite | undefined // Cast to AdvancedSite
      if (site && site.id !== selectedSite?.id) {
        setSelectedSite(site)
      }
    },
    [sites, selectedSite?.id],
  )

  const handleFeasibilitySiteSelect = useCallback(
    (siteId: string) => {
      const site = sites?.find((s) => s.id === siteId) as AdvancedSite | undefined
      if (site && site.id !== selectedFeasibilitySite?.id) {
        setSelectedFeasibilitySite(site)
      }
    },
    [sites, selectedFeasibilitySite?.id],
  )

  const buildCostData = (site: any) => {
  const costData: Record<string, number> = {};
  const categoryTotals: Record<string, number> = {};

  site.developmentCost?.forEach((item: any) => {
    // Map each type to a placeholder
    switch(item.type) {
      // COST OF PURCHASE & LEGAL
      case "Deed Fee":
        costData.DeedFee = item.amount;
        break;
      case "Stamps Fee":
        costData.Stamps = item.amount;
        break;
      case "Title Insurance":
        costData.TitleInsurance = item.amount;
        break;
      case "Introducers Commission Fee":
        costData.IntroducerCommission = item.amount;
        break;

      // DEVELOPMENT COST
      case "Construction of Culvert / Drains / Walls / Structures Cost":
        costData.DevCulvert = item.amount;
        break;
      case "Construction of Roadways Cost":
        costData.DevRoad = item.amount;
        break;
      case "Construction of a Hut / Site Utility Items":
        costData.DevHut = item.amount;
        break;
      case "Boundary Stones & Demarcation Poles / Fencing Cost":
        costData.DevBoundary = item.amount;
        break;
      case "Project Maintenance, Piling Lowlands / Labor Cost":
        costData.DevMaintenance = item.amount;
        break;
      case "Grass Planting Cost":
        costData.DevGrass = item.amount;
        break;
      case "Survey Charges Fee":
        costData.DevSurvey = item.amount;
        break;
      case "Project Board and Lot Board Installation Cost":
        costData.DevBoardInstallation = item.amount;
        break;

      // UTILITIES
      case "Providing Water Cost":
        costData.UtilWater = item.amount;
        break;
      case "Providing Electricity":
        costData.UtilElectricity = item.amount;
        break;
      case "Utility Maintenance":
        costData.UtilMaintenance = item.amount;
        break;

      // TRAVELLING
      case "Head / AGM R/E / Manager Travelling Cost":
      case "Entertainment / Sundry Exp Cost":
        costData.Travelling = (costData.Travelling || 0) + item.amount;
        break;

      // COST OF SALES / ADVERTISING
      case "Banners Cost":
        costData.AdsBanners = item.amount;
        break;
      case "Banners Approval Cost":
        costData.AdsBannersApproval = item.amount;
        break;
      case "Hand Bills / Distributions Costs":
        costData.AdsHandBills = item.amount;
        break;
      case "Sales Opening Day Costs":
        costData.AdsOpeningDay = item.amount;
        break;
      case "Lot Boards Costs":
        costData.AdsLotBoards = item.amount;
        break;
      case "Entertainment & Promotion Cost":
        costData.AdsPromotion = item.amount;
        break;
      case "Hoardings Cost":
        costData.AdsHoardings = item.amount;
        break;
      case "Facebook / Ikman / Newspaper / TV Advertising Cost":
        costData.AdsAdvertising = item.amount;
        break;
      case "Mobile Unit / Approvals Cost":
        costData.AdsMobile = item.amount;
        break;

      // COST OF ADMIN
      case "Office Rent Cost":
        costData.AdminOfficeRent = item.amount;
        break;
      case "Sales Commissions Cost":
        costData.AdminSales = item.amount;
        break;
      case "Sales Manager Commissions":
        costData.AdminManagerCommissions = item.amount;
        break;
      case "Office Staff Cost":
        costData.AdminSalary = item.amount;
        break;

      // APPROVAL AND SURVEY COST
      case "Incidental Cost / Donation / Compensation":
        costData.ApprovalIncidental = item.amount;
        break;

      // TAXES (if any)
      case "L/A Tax":
        costData.TaxLA = item.amount;
        break;
      case "VAT":
        costData.VAT = item.amount;
        break;
      case "SSCL":
        costData.SSCL = item.amount;
        break;

      default:
        break;
    }

    // Sum totals by category
    if (!categoryTotals[item.category]) categoryTotals[item.category] = 0;
    categoryTotals[item.category] += item.amount || 0;
  });

  // Add totals for subtotal rows
  costData.LandCostTotal = categoryTotals["COST OF PURCHASE"] || 0;
  costData.DevTotal = categoryTotals["DEVELOPMENT COST"] || 0;
  costData.UtilTotal = categoryTotals["UTILITIES"] || 0;
  costData.TravellingTotal = categoryTotals["TRAVELLING"] || 0;
  costData.AdsTotal = categoryTotals["COST OF SALES / ADVERTISING"] || 0;
  costData.AdminTotal = categoryTotals["COST OF ADMIN"] || 0;
  costData.GrandTotal = categoryTotals["TAXES (if any)"]

  return costData;
  };

  const handleExportReport = () => {
  const siteToExport = activeTab === "initialization" ? selectedSite : selectedFeasibilitySite;
  
  if (!siteToExport) {
    toast.success("Please select a site to export the report.");
    return;
  }

  const fullSiteData = sites.find((s) => s.id === siteToExport.id);
  //const costData = buildCostData(fullSiteData);

  if (!fullSiteData) {
    toast.error("Failed to retrieve full site data.");
    return;
  }
  
  const costData = buildCostData(fullSiteData);

  // Timestamp in YYYYMMDD_HHMM format
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\..+/, ""); // e.g., 20250929T115932 -> 20250929T115932

  // Dynamic filename
  const reportType = activeTab === "initialization" ? "Initialization Report" : "Feasibility Report";
  const filename = `${siteToExport.name} ${reportType} ${timestamp}.pdf`;

  const data = {
    ReportTitle: activeTab === "initialization" ? "Project Initialization" : "Project Feasibility",
    ProjectName: siteToExport.name,
    ProjectLocation: siteToExport.city,
    ProjectCategory: siteToExport.id || "Residential",
    TotalLandExtent: siteToExport.landExtent || 0,
    NonSalableArea: calculateProjectValues(siteToExport).nonSaleableExtent,
    Reservations: calculateProjectValues(siteToExport).commonReserveArea,
    SalableArea: calculateProjectValues(siteToExport).sellableExtent,
    ProjectPeriod: "12 months", // Placeholder, replace with actual data if available
    PurchasePrice: siteToExport.totalLandPurchasingValue || 0,
    DeedFee: buildCostData(fullSiteData).DeedFee || 0,
    Stamps: buildCostData(fullSiteData).Stamps || 0,
    IntroducerCommission: buildCostData(fullSiteData).IntroducerCommission || 0,
    DevCulvert: buildCostData(fullSiteData).DevCulvert || 0,
    DevGrass: buildCostData(fullSiteData).DevGrass || 0,
    DevSurvey: buildCostData(fullSiteData).DevSurvey || 0,
    UtilWater: buildCostData(fullSiteData).UtilWater || 0,
    UtilElectricity: buildCostData(fullSiteData).UtilElectricity || 0,
    Travelling: buildCostData(fullSiteData).Travelling || 0,
    AdsBanners: buildCostData(fullSiteData).AdsBanners || 0,
    AdsHoardings: buildCostData(fullSiteData).AdsHoardings || 0,
    AdminSales: buildCostData(fullSiteData).AdminSalesComm || 0,
    AdminSalary: buildCostData(fullSiteData).AdminSalaries || 0,
    TaxLA: buildCostData(fullSiteData).TaxLAT || 0,
    VAT: buildCostData(fullSiteData).VAT || 0,
    SSCL: buildCostData(fullSiteData).SSCL || 0,

    //Totals 
    LandCostTotal: costData.LandCostTotal,
    DevTotal: costData.DevTotal,
    UtilTotal: costData.UtilTotal,
    TravellingTotal: costData.TravellingTotal,
    AdsTotal: costData.AdsTotal,
    AdminTotal: costData.AdminTotal,
    GrandTotal: costData.GrandTotal,

    //Sales and Profitability
    TotalSaleValue: calculateProjectValues(siteToExport).sellingPriceTotal,
    Discount: siteToExport.discountPercentage || 0,
    TotalSales: calculateProjectValues(siteToExport).afterDiscountSaleIncome,
    NetProfit: calculateProjectValues(siteToExport).totalNetProfit,
    GPRatio: calculateProjectValues(siteToExport).profitMargin,
    NPRatio: calculateProjectValues(siteToExport).returnOnInvestment,

    //Footer
    ReportDate: new Date().toLocaleDateString(),
    //ReportID: `REP-${Math.floor(100000 + Math.random() * 900000)}`, // Random 6-digit ID
    //ReportID: `REP-${siteToExport.id}-${timestamp}-${Math.floor(Math.random() * 1000)}`,
    ReportID: `REP-${siteToExport.id.toString().slice(0, 4)}-${new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\..+/, "")}-${Math.floor(Math.random() * 1000)}`,
    // Dynamic note
    ImportantNote: activeTab === "initialization"
    ? "Note: This initialization report is prepared for internal use only."
    : "Note: This feasibility report is prepared for internal use only."
  };

  const htmlContent = generateReportHTML(reportTemplate, data);

  const element = document.createElement("div");
  element.innerHTML = htmlContent;
  document.body.appendChild(element);

  html2pdf()
    .set({
      margin: 0.5,
      filename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    })
    .from(element)
    .save()
    .finally(() => document.body.removeChild(element));
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search sites..."
                  className="w-full pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button size="sm" onClick={handleExportReport} disabled={!selectedSite && !selectedFeasibilitySite}>
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Project Reports</h2>
                <p className="text-muted-foreground">Analyze project initialization and feasibility metrics</p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={refresh} disabled={isLoading}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>
            </div>

            <Tabs 
             value={activeTab}
              onValueChange={(val) => setActiveTab(val as "initialization" | "feasibility")}
              defaultValue="initialization"
              className="mb-6"
            >
              <TabsList>
                <TabsTrigger value="initialization">Project Initialization</TabsTrigger>
                <TabsTrigger value="feasibility">Project Feasibility</TabsTrigger>
              </TabsList>

              <TabsContent value="initialization" className="mt-6">
                <div className="grid gap-6 lg:grid-cols-4">
                  {/* Site Selection Sidebar */}
                  <div className="lg:col-span-1">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Select Site</CardTitle>
                        <CardDescription>Choose a site to analyze</CardDescription>
                      </CardHeader>
                      <CardContent className="p-0">
                        <ScrollArea className="h-[400px]">
                          {isLoading ? (
                            <div className="p-4 text-center text-muted-foreground">Loading sites...</div>
                          ) : isError ? (
                            <div className="p-4 text-center">
                              <p className="text-destructive mb-2">Failed to load sites</p>
                              <Button variant="outline" size="sm" onClick={refresh}>
                                Try again
                              </Button>
                            </div>
                          ) : filteredSites.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground">No sites found</div>
                          ) : (
                            <div className="space-y-1 p-2">
                              {filteredSites.map((site) => (
                                <button
                                  key={site.id}
                                  onClick={() => handleSiteSelect(site.id)}
                                  className={`w-full text-left p-3 rounded-lg transition-colors hover:bg-muted/50 ${
                                    selectedSite?.id === site.id ? "bg-primary/10 border border-primary/20" : ""
                                  }`}
                                >
                                  <div className="font-medium text-sm">{site.name}</div>
                                  <div className="text-xs text-muted-foreground">{site.city}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {site.landExtent} perch • {site.totalLots} lots
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Report Content */}
                  <div className="lg:col-span-3">
                    {selectedSite ? (
                      <RoleGuard requiredPermission={[
                        { module: "analytics_reporting", submodule: "Reports", action: "view" }
                      ]}
                    >
                      <ProjectInitializationReport site={selectedSite} />
                      </RoleGuard>
                    ) : (
                      <Card className="h-[400px] flex items-center justify-center">
                        <CardContent className="text-center">
                          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">Select a Site</h3>
                          <p className="text-muted-foreground">
                            Choose a site from the list to view its project initialization report
                          </p>
                        </CardContent>
                      </Card>)
                    }
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="feasibility" className="mt-6">
                <div className="grid gap-6 lg:grid-cols-4">
                  {/* Site Selection Sidebar */}
                  <div className="lg:col-span-1">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Select Site</CardTitle>
                        <CardDescription>Choose a site to analyze feasibility</CardDescription>
                      </CardHeader>
                      <CardContent className="p-0">
                        <ScrollArea className="h-[400px]">
                          {isLoading ? (
                            <div className="p-4 text-center text-muted-foreground">Loading sites...</div>
                          ) : isError ? (
                            <div className="p-4 text-center">
                              <p className="text-destructive mb-2">Failed to load sites</p>
                              <Button variant="outline" size="sm" onClick={refresh}>
                                Try again
                              </Button>
                            </div>
                          ) : filteredSites.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground">No sites found</div>
                          ) : (
                            <div className="space-y-1 p-2">
                              {filteredSites.map((site) => (
                                <button
                                  key={site.id}
                                  onClick={() => handleFeasibilitySiteSelect(site.id)}
                                  className={`w-full text-left p-3 rounded-lg transition-colors hover:bg-muted/50 ${
                                    selectedFeasibilitySite?.id === site.id ? "bg-primary/10 border border-primary/20" : ""
                                  }`}
                                >
                                  <div className="font-medium text-sm">{site.name}</div>
                                  <div className="text-xs text-muted-foreground">{site.city}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {site.landExtent || 0} perch • {site.totalLots} lots
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Report Content */}
                  <div className="lg:col-span-3">
                    {selectedFeasibilitySite ? (
                      <RoleGuard requiredPermission={[
                        { module: "analytics_reporting", submodule: "Reports", action: "view" }
                      ]}
                      >
                      <ProjectFeasibilityReport 
                        site={selectedFeasibilitySite} 
                        costs={costs}
                        isLoadingCosts={isLoadingCosts}
                      />
                      </RoleGuard>
                    ) : (
                      <Card className="h-[400px] flex items-center justify-center">
                        <CardContent className="text-center">
                          <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">Select a Site</h3>
                          <p className="text-muted-foreground">
                            Choose a site from the list to view and edit its project feasibility analysis
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          {/* Hidden div for PDF export */}
            <div style={{ display: "none" }}>
            <div id="report-init">Hello World</div>
            <div id="report-feasibility">Hello Sri Lanka</div>
            </div>
        </main>
      </div>
    </div>
  )
}

const reportTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Report - Sevenseas Real Estate</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      color: #000;
      margin: 0;
      padding: 0;
      background-color: #fff;
    }

    .quotation-container {
      width: 800px;
      margin: 20px auto;
      border: 1px solid #d4af37; /* gold border */
      box-shadow: 0 0 6px rgba(0,0,0,0.1);
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: #fff; /* white background */
      border-bottom: 2px solid #d4af37; /* gold border */
      padding: 10px;
    }
    .header img {
      height: 60px;
    }

    /* Title Bar */
    .title-bar {
      text-align: center;
      background-color: #d4af37; /* gold */
      color: #000; /* black text */
      font-weight: bold;
      font-size: 18px;
      padding: 8px;
    }

    /* Section Headers */
    .section-header {
      background-color: #fff3d1; /* light gold */
      color: #000; /* black text */
      font-weight: bold;
      padding: 6px 10px;
      border: 1px solid #d4af37;
      margin-top: 10px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      margin-bottom: 10px;
    }

    table, th, td {
      border: 1px solid #000; /* black borders */
    }

    th {
      background-color: #fff8e1; /* light gold */
      text-align: center;
      font-weight: bold;
      color: #000; /* black text */
    }

    td {
      padding: 6px;
      color: #000; /* black text */
    }

    .num {
      text-align: right;
      font-family: "Consolas", monospace;
      color: #000; /* black text */
    }

    .footer {
      background-color: #d4af37; /* gold */
      color: #000; /* black text */
      padding: 10px;
      text-align: center;
      font-size: 12px;
    }

    .footer a {
      color: #000; /* black links */
      text-decoration: none;
    }

    .disclaimer {
      text-align: center;
      font-size: 11px;
      margin: 5px 0;
      color: #000;
    }

    .date-line {
      text-align: right;
      font-size: 12px;
      margin: 10px;
      color: #000;
    }
  </style>
</head>
<body>

  <div class="quotation-container">
    <!-- Header -->
    <div class="header">
      <img src="sevenses_residence_logo.png" alt="Sevenseas Residence Logo">
      <img src="sevenses_real_estate_logo.png" alt="Sevenseas Real Estate Logo">
    </div>

    <!-- Title -->
    <div class="title-bar">
      Project: {{ProjectName}} – Feasibility Report
    </div>

    <!-- Project Details -->
    <div class="section-header">Project Details</div>
    <table>
      <tr><td><strong>Project Name</strong></td><td>{{ProjectName}}</td></tr>
      <tr><td><strong>Location</strong></td><td>{{ProjectLocation}}</td></tr>
      <tr><td><strong>Category</strong></td><td>{{ProjectCategory}}</td></tr>
      <tr><td><strong>Total Land Extent</strong></td><td>{{TotalLandExtent}}</td></tr>
      <tr><td><strong>Non-Salable Area</strong></td><td>{{NonSalableArea}}</td></tr>
      <tr><td><strong>Salable Area</strong></td><td>{{SalableArea}}</td></tr>
      <tr><td><strong>Project Duration</strong></td><td>{{ProjectPeriod}}</td></tr>
    </table>

    <!-- Cost Breakdown -->
    <div class="section-header">Feasibility Cost Breakdown</div>
    <table>
      <thead>
        <tr>
          <th>Category / Item</th>
          <th>Amount (LKR)</th>
          <th>% of Total</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Land Purchase & Legal</td><td class="num">{{LandCostTotal}}</td><td class="num">65%</td></tr>
        <tr><td>Development Cost</td><td class="num">{{DevTotal}}</td><td class="num">17%</td></tr>
        <tr><td>Utilities</td><td class="num">{{UtilTotal}}</td><td class="num">9%</td></tr>
        <tr><td>Travelling</td><td class="num">{{Travelling}}</td><td class="num">2.7%</td></tr>
        <tr><td>Advertising</td><td class="num">{{AdsTotal}}</td><td class="num">3.5%</td></tr>
        <tr><td>Administration</td><td class="num">{{AdminTotal}}</td><td class="num">2.8%</td></tr>
        <tr><td><strong>Total Project Cost</strong></td><td class="num"><strong>{{GrandTotal}}</strong></td><td class="num">100%</td></tr>
      </tbody>
    </table>

    <!-- Sales & Profitability -->
    <div class="section-header">Sales & Profitability</div>
    <table>
      <tr><td>Total Sale Value</td><td class="num">{{TotalSaleValue}}</td></tr>
      <tr><td>Discount</td><td class="num">{{Discount}}</td></tr>
      <tr><td>Total Sales Proceeds</td><td class="num">{{TotalSales}}</td></tr>
      <tr><td>Net Profit</td><td class="num">{{NetProfit}}</td></tr>
      <tr><td>Gross Profit Ratio</td><td class="num">{{GPRatio}}</td></tr>
      <tr><td>Net Profit Ratio</td><td class="num">{{NPRatio}}</td></tr>
    </table>

    <!-- Date -->
    <div class="date-line">
      <strong>Date:</strong> {{ReportDate}}
    </div>

    <!-- Footer -->
    <div class="footer">
      No 387, Athurugiriya Road, Hokandara North, Hokandara, Malabe<br>
      Contact: 070 3777 000 | 070 3777 666 | 0117 655 566<br>
      Email: info@sevenseasislands.lk | Web: sevenseasislands.lk<br>
      <a href="https://sevenseasresidence/facebook.lk">facebook.lk/sevenseasresidence</a>
    </div>

    <div class="disclaimer">
      This is a computer-generated feasibility report and does not require a signature.
    </div>
  </div>

</body>
</html>
`;

function generateReportHTML(template: string, data: Record<string, string | number>) {
  let html = template;
  for (const key in data) {
    const regex = new RegExp(`{{${key}}}`, "g");
    html = html.replace(regex, `${data[key]}`);
  }
  return html;
}

// function generateReportHTML(template: string, data: Record<string, any>) {
//   let html = template;

//   // Replace all placeholders with actual values
//   Object.entries(data).forEach(([key, value]) => {
//     const regex = new RegExp(`{{${key}}}`, "g");

//     if (value === null || value === undefined || value === "") {
//       // If value is empty, remove the entire <tr> that contains this placeholder
//       html = html.replace(
//         new RegExp(`<tr[^>]*>.*?{{${key}}}.*?</tr>`, "gs"),
//         ""
//       );
//     } else {
//       html = html.replace(regex, value);
//     }
//   });

//   return html;
//   }

