import type { Agreement } from './Agreement';
import type { User } from './User';

export interface Commission {
  _id: string;
  user: User;
  agreementId: Agreement;
  amount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CommissionSummaryResponse {
  success: boolean;
  count: number;
  total: number;
  totalAmount: number;
  totalPages: number;
  currentPage: number;
  data: Commission[];
}