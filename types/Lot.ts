export interface Lot {
  id?: string
  siteId?: string
  lotNumber: string
  size: number
  listingPrice: number
  pricePerPerch: number
  status: 'Available' | 'Sold' | 'Reserved'
  createdAt?: string
  updatedAt?: string
}

export interface BulkLotUpdate {
  id: string
  data: Partial<Lot>
}

export interface BulkLotDelete {
  ids: string[]
}