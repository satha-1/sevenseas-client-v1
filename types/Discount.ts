export type Discount = {
  _id: string;
  percentage: number;
  minValue?: number;  
  maxValue?: number;  
  siteId?: string;
  type: string;
  createdAt?: Date;   
  updatedAt?: Date;  
};

export type DiscountsResponse = {
  success: boolean;
  count: number;
  total: number;
  page: number;
  totalPages: number;
  data: Discount[];
};

export type CreateDiscountPayload = Omit<Discount, '_id'> & {
  _id?: string; 
};

export type UpdateDiscountPayload = Partial<Omit<Discount, '_id'>> & {
  _id: string; 
};

export type DiscountQueryParams = {
  page?: number;
  limit?: number;
  sort?: string;
  type?: string;
  siteId?: string;
};