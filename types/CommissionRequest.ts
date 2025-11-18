import { User } from "./User"
import { Agreement } from "./Agreement"

export interface CommissionEntry {
  user: string | User
  commissionPercentage: number
}

export interface CommissionRequest {
  _id: string
  agreementId: string | Agreement
  commission: CommissionEntry[]
  createdBy: string | User
  isApproved?: boolean
  commissionTotalPercentageInRequest: number
  status: string
  message?: string
  createdAt?: string
  updatedAt?: string
}