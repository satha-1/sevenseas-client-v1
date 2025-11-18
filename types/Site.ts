import { Lot } from "./Lot";

export interface PriceRange {
  min: number;
  max: number;
}

export type SiteStatus = 'active' | 'almost-sold' | 'new' | 'sold-out';


export interface Site {
  id: string;
  name: string;
  address: string;
  description: string;
  size: number;
  priceRange: PriceRange;
  deedNumber: string;
  totalLots: number;
  lawyerName: string;
  availableLots: number;
  imageUrl?: string;
  city: string;
  deedDate: string;
  reservedLots?: number
  planNumber: string;
  amenities: string[];
  teamId?: string;
  teamName?: string;
  status: SiteStatus;
  surveyorName?: string;
  manager?: string;
  planDate: string;
  createdAt: string; 
  updatedAt: string;
  lots: Lot[];
   landExtent?: number
  nonSaleable?: number
  totalLandPurchasingValue?: number
  ownership?: number
  avgSalePricePerPerch?: number
  discountPercentage?: number
  developmentCost?: {
    category: string 
    type: string
    amount: number
  }[]
}

export type Cost = {
  type: string
  amount: number
}

export interface AdvancedSite {
  id: string;
  name: string;
  address: string;
  description: string;
  size: number;
  priceRange: PriceRange;
  deedNumber: string;
  totalLots: number;
  lawyerName: string;
  availableLots: number;
  imageUrl?: string;
  city: string;
  deedDate: string;
  reservedLots?: number
  planNumber: string;
  amenities: string[];
  teamId?: string;
  teamName?: string;
  status: SiteStatus;
  surveyorName?: string;
  manager?: string;
  planDate: string;
  createdAt: string; 
  updatedAt: string;
  lots: Lot[];
  landExtent: number,
  nonSaleable: number,
  totalLandPurchasingValue: number,
  ownership: number,
  developmentCost: Cost [],
  avgSalePricePerPerch: number,
  discountPercentage: number,
}
