"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Badge } from "./badge";
import { builderAPI, Product } from "@/lib/api";
import Link from "next/link";
import Image from "next/image";

interface SearchComponentProps {
  siteId?: string;
  subdomain?: string;
  placeholder?: string;
  className?: string;
  onSearch?: (results: Product[]) => void;
  showFilters?: boolean;
  showResults?: boolean;
  maxResults?: number;
}

interface SearchFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sortBy?: "relevance" | "price_asc" | "price_desc" | "newest" | "oldest";
}

export function SearchComponent({
  siteId,
  subdomain,
  placeholder = "Search products...",
  className = "",
  onSearch,
  showFilters = false,
  showResults = true,
  maxResults = 5,
}: SearchComponentProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [availableCategories, setAvailableCategories] = useState<
    Array<{ name: string; count: number }>
  >([]);
  const searchRef = useRef<HTMLDivElement>(null);

  // Cache for search results
  const searchCache = useRef<Map<string, Product[]>>(new Map());

  // Abort controller for cancelling requests
  const abortControllerRef = useRef<AbortController | null>(null);

  // Debounce timer
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Clear any pending timers
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      // Cancel any pending requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Load available categories
  const loadCategories = useCallback(async () => {
    try {
      const searchResults = await builderAPI.searchProducts({
        siteId,
        subdomain,
        limit: 1, // Just to get the filter data
      });
      setAvailableCategories(searchResults.filters.categories);
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  }, [siteId, subdomain]);

  useEffect(() => {
    if (showFilters) {
      loadCategories();
    }
  }, [showFilters, loadCategories]);

  const performSearch = useCallback(
    async (searchQuery: string, searchFilters: SearchFilters = {}) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setShowDropdown(false);
        return;
      }

      // Check cache first
      const cacheKey = `${searchQuery}-${JSON.stringify(searchFilters)}-${
        siteId || ""
      }-${subdomain || ""}`;
      const cachedResults = searchCache.current.get(cacheKey);

      if (cachedResults) {
        setResults(cachedResults);
        setShowDropdown(true);
        if (onSearch) {
          onSearch(cachedResults);
        }
        return;
      }

      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      setLoading(true);
      try {
        const searchResults = await builderAPI.searchProducts({
          query: searchQuery,
          siteId,
          subdomain,
          limit: maxResults,
          ...searchFilters,
        });

        // Cache the results
        searchCache.current.set(cacheKey, searchResults.products);

        // Limit cache size to prevent memory issues
        if (searchCache.current.size > 50) {
          const firstKey = searchCache.current.keys().next().value;
          if (firstKey) {
            searchCache.current.delete(firstKey);
          }
        }

        setResults(searchResults.products);
        setShowDropdown(true);

        if (onSearch) {
          onSearch(searchResults.products);
        }
      } catch (error: unknown) {
        if (
          error &&
          typeof error === "object" &&
          "name" in error &&
          error.name === "AbortError"
        ) {
          // Request was cancelled, ignore
          return;
        }
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [siteId, subdomain, maxResults, onSearch]
  );

  const handleInputChange = (value: string) => {
    setQuery(value);

    // Clear previous debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (value.trim()) {
      // Debounce search requests - only search after 300ms of no typing
      debounceTimerRef.current = setTimeout(() => {
        performSearch(value, filters);
      }, 300);
    } else {
      setResults([]);
      setShowDropdown(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && query.trim()) {
      e.preventDefault();
      window.location.href = getSearchUrl(query);
    }
  };

  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    if (query.trim()) {
      performSearch(query, updatedFilters);
    }
  };

  const formatPrice = (priceInCents: number) => {
    return `$${(priceInCents / 100).toFixed(2)}`;
  };

  const getProductUrl = (product: Product) => {
    if (subdomain) {
      return `/products/${product.slug}`;
    }
    return `/products/${product.slug}`;
  };

  const getSearchUrl = (searchQuery: string) => {
    if (subdomain) {
      return `/sites/${subdomain}/search?q=${encodeURIComponent(searchQuery)}`;
    }
    return `/search?q=${encodeURIComponent(searchQuery)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.location.href = getSearchUrl(query);
    }
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <form onSubmit={handleSubmit} className="relative">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="pl-10 pr-8"
        />
        <div className="absolute right-1 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
          {query && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => {
                setQuery("");
                setResults([]);
                setShowDropdown(false);
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            disabled={!query.trim()}
          >
            <SearchIcon className="h-3 w-3" />
          </Button>
        </div>
      </form>

      {/* Filters */}
      {showFilters && (
        <div className="mt-2 flex flex-wrap gap-2">
          {/* Category Filter */}
          <select
            value={filters.category || ""}
            onChange={(e) =>
              handleFilterChange({ category: e.target.value || undefined })
            }
            className="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name} ({cat.count})
              </option>
            ))}
          </select>

          {/* Price Range */}
          <div className="flex items-center gap-1 text-xs">
            <input
              type="number"
              placeholder="Min $"
              value={filters.minPrice || ""}
              onChange={(e) =>
                handleFilterChange({
                  minPrice: e.target.value
                    ? parseInt(e.target.value) * 100
                    : undefined,
                })
              }
              className="w-16 border border-gray-300 rounded px-1 py-1"
            />
            <span>-</span>
            <input
              type="number"
              placeholder="Max $"
              value={filters.maxPrice || ""}
              onChange={(e) =>
                handleFilterChange({
                  maxPrice: e.target.value
                    ? parseInt(e.target.value) * 100
                    : undefined,
                })
              }
              className="w-16 border border-gray-300 rounded px-1 py-1"
            />
          </div>

          {/* Featured Filter */}
          <label className="flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={filters.featured || false}
              onChange={(e) =>
                handleFilterChange({ featured: e.target.checked })
              }
              className="h-3 w-3"
            />
            Featured
          </label>

          {/* Sort By */}
          <select
            value={filters.sortBy || "relevance"}
            onChange={(e) =>
              handleFilterChange({
                sortBy: e.target.value as SearchFilters["sortBy"],
              })
            }
            className="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="relevance">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      )}

      {/* Search Results Dropdown */}
      {showResults && showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-sm text-gray-500">
              Searching...
            </div>
          ) : results.length > 0 ? (
            <div className="py-2">
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={getProductUrl(product)}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors"
                  onClick={() => setShowDropdown(false)}
                >
                  {/* Product Image */}
                  <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                    {product.images && product.images[0] ? (
                      <Image
                        src={product.images[0].src}
                        alt={product.images[0].alt || product.title}
                        width={48}
                        height={48}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {product.title}
                    </h4>
                    <p className="text-xs text-gray-500 truncate">
                      {product.shortDescription || product.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-semibold text-gray-900">
                        {formatPrice(product.basePrice)}
                      </span>
                      {product.featured && (
                        <Badge variant="secondary" className="text-xs">
                          Featured
                        </Badge>
                      )}
                    </div>
                  </div>
                </Link>
              ))}

              {/* View All Results */}
              {results.length >= maxResults && (
                <div className="border-t border-gray-200 p-3">
                  <Link
                    href={getSearchUrl(query)}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    onClick={() => setShowDropdown(false)}
                  >
                    View all {results.length}+ results
                  </Link>
                </div>
              )}
            </div>
          ) : query.trim() ? (
            <div className="p-4 text-center text-sm text-gray-500">
              No products found for "{query}"
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
