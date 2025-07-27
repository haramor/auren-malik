import { useState, useCallback } from 'react';
import { builderAPI, Product } from '@/lib/api';

interface SearchOptions {
  siteId?: string;
  subdomain?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  available?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'newest' | 'oldest';
  tags?: string[];
}

interface SearchResult {
  products: Product[];
  pagination: {
    total: number;
    totalPages: number;
    currentPage: number;
    limit: number;
    offset: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: {
    categories: Array<{ name: string; count: number }>;
    priceRange: { min: number; max: number };
  };
  query: string;
  searchParams: {
    siteId?: string;
    subdomain?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
    available?: boolean;
    sortBy?: string;
    tags?: string[];
  };
}

export function useSearch() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResult | null>(null);

  const search = useCallback(async (query: string, options: SearchOptions = {}) => {
    if (!query.trim()) {
      setResults(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const searchResults = await builderAPI.searchProducts({
        query,
        ...options
      });

      setResults(searchResults);
    } catch (err: unknown) {
      setError('Failed to search products');
      console.error('Search error:', err);
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults(null);
    setError(null);
  }, []);

  return {
    search,
    clearResults,
    loading,
    error,
    results
  };
} 