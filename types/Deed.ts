export type DeedStatus = "Pending" | "Started" | "Processing" | "Completed" | "Cancelled"
export type DeedProcessStage = "Sign Process" | "Land Registry Submission" | "Customer Handover Process"

export interface DeedDateEntry {
  stage: DeedProcessStage
  date: string
}

export interface Deed {
  _id: string
  agreementId:
    | string
    | {
        _id: string
        siteId: string
        downPayment: number
        discountPercentage: number
        discountAmount: number
        advancedPayment: number
        totalBeforeDiscount: number
        totalPayment: number
        installments: Array<{
          date: string
          amount: number
          type: string
          paid: boolean
          _id: string
          id: string
        }>
        lotIds: string[]
        buyerId: string
        teamId: string
        nextPaymentDate: string
        createdBy: string
        status: string
        createdAt: string
        __v: number
        id: string
      } 
  status: DeedStatus
  stage: DeedProcessStage
  deedNumber?: string
  lawyerName?: string
  deedDate?: string 
  planNumber?: string
  surveyorName?: string
  planDate?: string 
  notes?: string
  dates?: DeedDateEntry[]
  createdBy?: {
    teamId: string | null
    assignedSite: string | null
    _id: string
    name: string
    email: string
    role: string
    avatar: string
    contactNumber: string
    joinDate: string
    lastActive: string
    createdAt: string
    __v: number
    address: string
    bio: string
    nic: string
    birthdate: string
    id: string
  }
  createdAt?: string
  updatedAt?: string
  __v?: number
}

export type DeedListResponse = {
  data: Deed[]
  count: number
  total: number
  totalPages: number
  currentPage: number
}

export type DeedResponse = {
  _id: string
  agreementId:
    | string
    | {
        _id: string
        siteId: string
        downPayment: number
        discountPercentage: number
        discountAmount: number
        advancedPayment: number
        totalBeforeDiscount: number
        totalPayment: number
        installments: Array<{
          date: string
          amount: number
          type: string
          paid: boolean
          _id: string
          id: string
        }>
        lotIds: string[]
        buyerId: string
        teamId: string
        nextPaymentDate: string
        createdBy: string
        status: string
        createdAt: string
        __v: number
        id: string
      } 
  status: DeedStatus
  stage: DeedProcessStage
  deedNumber?: string
  lawyerName?: string
  deedDate?: string 
  planNumber?: string
  surveyorName?: string
  planDate?: string 
  notes?: string
  dates?: DeedDateEntry[]
  createdBy?: {
    teamId: string | null
    assignedSite: string | null
    _id: string
    name: string
    email: string
    role: string
    avatar: string
    contactNumber: string
    joinDate: string
    lastActive: string
    createdAt: string
    __v: number
    address: string
    bio: string
    nic: string
    birthdate: string
    id: string
  }
  createdAt?: string
  updatedAt?: string
  __v?: number
}

export type DeedUpdateData = {
  agreementId: string
  status?: DeedStatus
  stage?: DeedProcessStage
  deedNumber?: string
  lawyerName?: string
  deedDate?: string
  planNumber?: string
  surveyorName?: string
  planDate?: string
  notes?: string
  dates?: DeedDateEntry[]
}
