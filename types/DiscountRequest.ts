export type DiscountRequest = {
  _id: string;
  siteId: {
    _id: string;
    name: string;
    address: string;
    description: string;
    city: string;
    deedDate: string;
    deedNumber: string;
    lawyerName: string;
    planNumber: string;
    planDate: string;
    surveyorName: string;
    size: number;
    imageUrl: string;
    totalLots: number;
    availableLots: number;
    reservedLots: number;
    amenities: string[];
    status: string;
    manager: string;
    landExtent: number;
    nonSaleable: number;
    totalLandPurchasingValue: number;
    ownership: number;
    developmentCost: any[];
    avgSalePricePerPerch: number;
    discountPercentage: number;
    priceRange: {
      min: number;
      max: number;
    };
    createdAt: string;
    updatedAt: string;
    teamId: string;
    teamName: string;
  };
  agreementId: {
    _id: string;
    siteId: string;
    downPayment: number;
    discountPercentage: number;
    discountAmount: number;
    advancedPayment: number;
    totalBeforeDiscount: number;
    totalPayment: number;
    extraPayment: number;
    paymentType: string;
    installments: Array<{
      date: string;
      amount: number;
      type: string;
      paid: boolean;
      extraDiscount: number;
      _id: string;
    }>;
    lotIds: string[];
    buyerId: string;
    teamId: string;
    nextPaymentDate: string;
    createdBy: string;
    status: string;
    createdAt: string;
  };
  buyerId: {
    _id: string;
    title: string;
    initials: string;
    lastName: string;
    fullName: string;
    email: string;
    mobile: string;
    createdAt: string;
    updatedAt: string;
    birthdate: string;
  };
  status: 'Pending' | 'Approved' | 'Rejected';
  ammount: number;
  paymentType: string;
  createdAt: string;
  updatedAt: string;
};

export type DiscountRequestsResponse = {
  success: boolean;
  count: number;
  data: DiscountRequest[];
};

export type UpdateDiscountRequestPayload = {
  _id: string;
  status: 'Approved' | 'Rejected';
  maxDiscount?: number;
};