export interface SiteCost {
  _id: string
  siteId: {
    _id: string
    name: string
    address?: string
  }
  costCategory: string
  costType: string
  method: string
  amount: number
  description?: string
  createdAt: string
  updatedAt: string
}

export interface SiteCostListResponse {
  data: SiteCost[]
}

export interface SiteCostResponse {
  data: SiteCost
}

export interface SiteCostCreateData {
  siteId: string
  costCategory: string
  costType: string
  method: string
  amount: number
  description?: string
}

export interface SiteCostUpdateData extends Partial<SiteCostCreateData> {}