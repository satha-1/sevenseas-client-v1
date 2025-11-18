import useSWR from 'swr';
import { commission_fetcher as fetcher } from '@/lib/swr-config';
import type { Commission } from '@/types/Commission';
import { safeLocalStorage } from '@/lib/safeLocalStorage';

interface CommissionSummaryResponse {
  success: boolean;
  count: number;
  total: number;
  totalAmount: number;
  totalPages: number;
  currentPage: number;
  data: Commission[];
}

interface UseCommissionOptions {
  page?: number;
  limit?: number;
  sort?: string;
  agreementId?: string;
  userId?: string;
  fromDate?: string;
  toDate?: string;
  refreshInterval?: number;
}

const storedUser = safeLocalStorage.getItem("sevenseas_user")
const user = storedUser ? JSON.parse(storedUser) : null
const storedUserId = user?.id || null

export function useCommission({
  page = 1,
  limit = 10,
  sort = '-createdAt',
  agreementId,
  userId = storedUserId,
  fromDate,
  toDate,
  refreshInterval = 0,
}: UseCommissionOptions = {}) {
  const queryParams = new URLSearchParams();

  if (page) queryParams.append('page', page.toString());
  if (limit) queryParams.append('limit', limit.toString());
  if (sort) queryParams.append('sort', sort);
  if (agreementId) queryParams.append('agreementId', agreementId);
  if (userId) queryParams.append('user', userId);
  if (fromDate) queryParams.append('fromDate', fromDate);
  if (toDate) queryParams.append('toDate', toDate);

  const { data, error, isLoading, isValidating, mutate } = useSWR<CommissionSummaryResponse>(
    `/commission-summery?${queryParams.toString()}`,
    fetcher,
    {
      refreshInterval,
      revalidateOnFocus: false,
      keepPreviousData: true,
    }
  );

  console.log(data)

  return {
    commissions: data || [],
    pagination: {
      count: data?.count || 0,
      total: data?.total || 0,
      totalAmount: data?.totalAmount || 0,
      totalPages: data?.totalPages || 0,
      currentPage: data?.currentPage || 0,
    },
    isLoading: !error && !data,
    isValidating,
    isError: !!error,
    error,
    mutate,
  };
}