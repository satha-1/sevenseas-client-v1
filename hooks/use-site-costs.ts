import { useState, useEffect } from 'react';
import { site_api } from '@/lib/swr-config';

export interface SiteCost {
  _id: string;
  siteId: string;
  costCategory: string;
  costType: string;
  method: string;
  amount: number;
  description?: string;
}

export interface SiteCostData {
  success: boolean;
  data: SiteCost[];
}

export const useSiteCosts = (siteId: string | null) => {
  const [costs, setCosts] = useState<SiteCost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!siteId) {
      setCosts([]);
      return;
    }

    const fetchSiteCosts = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await site_api.get(`/sites/costs/${siteId}`);
        const data: SiteCostData = response.data;
        
        if (data.success) {
          setCosts(data.data);
        } else {
          setCosts([]);
        }
      } catch (err) {
        console.error('Failed to fetch site costs:', err);
        setError('Failed to fetch site costs');
        setCosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSiteCosts();
  }, [siteId]);

  return { costs, loading, error };
};