// User types
export type UserTitle = "Mr" | "Mrs" | "Miss" | "Ms" | "Dr"

export interface User {
  id: string
  title: UserTitle
  initials: string
  lastName: string
  fullName: string
  email: string
  mobile: string
  address: string
  residentialAddress: string
  createdAt?: string
  updatedAt?: string
}

// Agreement types
export type AgreementStatus = "signed" | "pending" | "expired" | "cancelled" | "draft"

export interface Agreement {
  id: string
  userId: string
  reference: string
  type: string
  status: AgreementStatus
  signedDate?: string
  expiryDate?: string
  value: number
  projectName: string
  lotNumbers: string[]
  createdAt: string
  updatedAt: string
}
