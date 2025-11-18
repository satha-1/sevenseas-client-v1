import { Card, CardContent, CardHeader, CardTitle  } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { useSiteCosts } from '@/hooks/use-site-costs'
import { formatCurrency } from '@/lib/utils'
import { ProjectFeasibilityInputs } from '@/types/ProjectFeasibility'
import { Site } from '@/types/Site'
import React from 'react'

interface ProjectInformationDisplayProps {
    site: Site
    inputs: ProjectFeasibilityInputs
    mode: 'feasibility' | 'estimation' | 'comparison'
}
const ProjectInformationDisplay: React.FC<ProjectInformationDisplayProps> = ({ site, inputs , mode }) => {

    const { costs, loading: costsLoading } = useSiteCosts(site.id);
    return (
        <div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Project Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-muted-foreground/10">
                            {/* Use label/value rows for consistent alignment */}
                            <div className="flex items-center gap-4 py-2">
                                <div className="w-44 text-sm text-muted-foreground">Project Name</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded text-right truncate">{inputs.projectName || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 py-2">
                                <div className="w-44 text-sm text-muted-foreground">Initialized Date</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded text-right">{inputs.implementedDate || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 py-2">
                                <div className="w-44 text-sm text-muted-foreground">Project Location</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded truncate text-right">{inputs.projectLocation || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 py-2">
                                <div className="w-44 text-sm text-muted-foreground">Land Extent (Perch)</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded text-right">{inputs.landExtent ?? 0}</p>
                                </div>
                            </div>

                        <div className="flex items-center gap-4 py-2">
                            <div className="w-44 text-sm text-muted-foreground">Non-Saleable (%)</div>
                            <div className="flex-1">
                                <p className="text-sm font-medium p-2 bg-muted rounded text-right">{inputs.nonSaleable ?? 0}</p>
                            </div>
                        </div>

                            <div className="flex items-center gap-4 py-2">
                                <div className="w-44 text-sm text-muted-foreground">Ownership (%)</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded text-right">{inputs.ownershipOfCompany ?? 0}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 sm:col-span-2 py-2">
                                <div className="w-44 text-sm text-muted-foreground">Total Land Purchasing Value</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded text-right">{formatCurrency(inputs.totalLandPurchasingValue || 0)}</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>


                <Card className="mt-4">
                    <CardHeader>
                        <CardTitle className="text-lg">Sale Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-40 text-sm text-muted-foreground">Average Sale Price / Perch</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded text-right">{formatCurrency(inputs.averageSalePricePerPerch || 0)}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-40 text-sm text-muted-foreground">Discount (%)</div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium p-2 bg-muted rounded text-right">{inputs.discountPercentage ?? 0}%</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>



                    {/* Cost Breakdown */}
                    {(mode === "feasibility" || mode === "comparison") && <div className='mt-5' >
                        {costsLoading ? (
                            <p>Loading cost breakdown...</p>
                        ) : (
                            <div className="space-y-4 mt-5">
                                <h3 className="text-lg font-semibold">Cost Breakdown - Actual Land Development Costs</h3>
                                {costs.length > 0 ? (
                                    costs.map((cost, index) => (
                                        <Card key={index} className="border border-muted-foreground/10">
                                            <CardHeader>
                                                <CardTitle className="text-base">{cost.costCategory} - {cost.costType}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-1">
                                                <div className="flex gap-x-2">
                                                    <span className="font-medium">Amount:</span>
                                                    <span>{formatCurrency(cost.amount)}</span>
                                                </div>

                                            </CardContent>
                                        </Card>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground">No costs available for this site.</p>
                                )}
                            </div>
                        )}
                    </div>}

                      {(mode === "estimation" || mode === "comparison") && <div className='my-5'>
                                            <h3 className="text-lg font-semibold">Cost Breakdown - Land Development Estimation Costs </h3>
                    
                                            {/* Ensure developmentCost is always an array for type safety */}
                                            {site.developmentCost && site.developmentCost.length > 0 ? (
                                                <div className="space-y-4 mt-5">
                                                    {site.developmentCost.map((cost, index) => (
                                                        <Card key={index} className="border border-muted-foreground/10">
                                                            <CardHeader>
                                                                <CardTitle className="text-base">{cost.category} - {cost.type}</CardTitle>
                                                            </CardHeader>
                                                            <CardContent className="space-y-1">
                                                                <div className="flex gap-x-2">
                                                                    <span className="font-medium">Amount:</span>
                                                                    <span>{formatCurrency(cost.amount)}</span>
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-muted-foreground">No costs available for this site.</p>
                                            )}
                                        </div>}
                    

    </div>
  )
}

export default ProjectInformationDisplay