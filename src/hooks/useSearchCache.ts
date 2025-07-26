import { useRef, useCallback } from 'react';
import { Product } from '@/lib/api';

interface SearchPagination {
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  offset: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface SearchFilters {
  categories: Array<{ name: string; count: number }>;
  priceRange: { min: number; max: number };
}

interface SearchCacheEntry {
  products: Product[];
  pagination: SearchPagination;
  filters: SearchFilters;
  timestamp: number;
}

export function useSearchCache() {
  const cache = useRef<Map<string, SearchCacheEntry>>(new Map());
  
  const getCachedResults = useCallback((key: string) => {
    const entry = cache.current.get(key);
    if (!entry) return null;
    
    // Cache expires after 5 minutes
    const isExpired = Date.now() - entry.timestamp > 5 * 60 * 1000;
    if (isExpired) {
      cache.current.delete(key);
      return null;
    }
    
    return entry;
  }, []);
  
  const setCachedResults = useCallback((key: string, data: { products: Product[]; pagination: SearchPagination; filters: SearchFilters }) => {
    cache.current.set(key, {
      ...data,
      timestamp: Date.now()
    });
    
    // Limit cache size to prevent memory issues
    if (cache.current.size > 100) {
      const firstKey = cache.current.keys().next().value;
      if (firstKey) {
        cache.current.delete(firstKey);
      }
    }
  }, []);
  
  const clearCache = useCallback(() => {
    cache.current.clear();
  }, []);
  
  return {
    getCachedResults,
    setCachedResults,
    clearCache
  };
} 