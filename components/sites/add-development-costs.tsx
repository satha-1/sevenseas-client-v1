'use client'

import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CATEGORY_TYPES_MAP, COST_CATEGORIES_LIST } from "@/lib/cost-categories"
import { Site } from "@/types/Site"


interface AddDevelopmentCostsProps {
  developmentCosts: any[];
  setDevelopmentCosts: (costs: any[]) => void;
  selectedSite: Site | null;
}

const AddDevelopmentCosts = ({ developmentCosts, setDevelopmentCosts, selectedSite }: AddDevelopmentCostsProps) => {



console.log(developmentCosts,"devcosts" , selectedSite);




  return (
    <div className="w-full h-auto ">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            {selectedSite ? <CardTitle className="mb-1">Development Costs - {selectedSite?.name}</CardTitle>:<CardTitle className="mb-1">Select a site to add development costs</CardTitle>}
            <CardDescription>
              Add cost ranges for specific cost types under each category.
            </CardDescription>
          </div>
          <Button
            type="button"
            disabled={!selectedSite}
            onClick={() => {
              const newCost = { category: "", type: "", amount: 0 }
              const updatedCosts = [...(developmentCosts || []), newCost]
              setDevelopmentCosts(updatedCosts)
            }}
            className="w-full sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Cost Range
          </Button>
        </CardHeader>
        <CardContent className="overflow-y-auto max-h-[calc(100vh-350px)] sm:max-h-[calc(100vh-290px)]">
          <div className="space-y-4">
            {developmentCosts && developmentCosts.length > 0 ? (
              developmentCosts.map((cost, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-4 items-end border rounded-lg p-4">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`costCategory-${index}`}>Cost Category</Label>
                    <select
                      id={`costCategory-${index}`}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={cost.category || ""}
                      onChange={(e) => {
                        const updatedCosts = [...(developmentCosts || [])]
                        updatedCosts[index] = { ...cost, category: e.target.value, type: "" }
                        setDevelopmentCosts(updatedCosts)
                      }}
                    >
                      <option value="">Select category</option>
                      {COST_CATEGORIES_LIST.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`costType-${index}`}>Cost Type</Label>
                    <Input
                      id={`costType-${index}`}
                      placeholder={
                        cost.category
                          ? "Enter custom type or select from suggestions"
                          : "Select category first"
                      }
                      value={cost.type || ""}
                      disabled={!cost.category}
                      onChange={(e) => {
                        const updatedCosts = [...(developmentCosts || [])]
                        updatedCosts[index] = { ...cost, type: e.target.value }
                        setDevelopmentCosts(updatedCosts)
                      }}
                      list={`costTypeOptions-${index}`}
                    />
                    <datalist id={`costTypeOptions-${index}`}>
                      {cost.category &&
                        CATEGORY_TYPES_MAP[cost.category as keyof typeof CATEGORY_TYPES_MAP]?.map(
                          (costType) => <option key={costType} value={costType} />,
                        )}
                    </datalist>
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`costMaxAmount-${index}`}>Max Amount (LKR)</Label>
                    <Input
                      id={`costMaxAmount-${index}`}
                      placeholder="Enter max amount"
                      value={
                        cost.amount
                          ? cost.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                          : ""
                      }
                      onChange={(e) => {
                        const value = e.target.value.replace(/,/g, "")
                        if (value === "" || /^\d+$/.test(value)) {
                          const updatedCosts = [...(developmentCosts || [])]
                          updatedCosts[index] = {
                            ...cost,
                            amount: value === "" ? 0 : Number.parseInt(value),
                          }
                          setDevelopmentCosts(updatedCosts)
                        }
                      }}
                    />
                  </div>
                  <div className="flex justify-center sm:justify-start">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const updatedCosts = developmentCosts?.filter((_, i) => i !== index) || []
                        setDevelopmentCosts(updatedCosts)
                      }}
                      className="h-10 w-10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No development cost ranges added yet. Click "Add Cost Range" to get started.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  )
}

export default AddDevelopmentCosts