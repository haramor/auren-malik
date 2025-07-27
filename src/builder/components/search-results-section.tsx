"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { builderAPI, Product } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Filter, ChevronLeft, ChevronRight, Grid, List } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { SearchComponent } from "@/components/ui/search";

interface SearchResultsSectionProps {
  title?: string;
  description?: string;
  query?: string;
  showFilters?: boolean;
  showPagination?: boolean;
  gridCols?: 1 | 2 | 3 | 4 | 5 | 6;
  maxProducts?: number;
  isPreview?: boolean;
  siteId?: string;
  site?: { subdomain: string };
  primaryColor?: string;
  secondaryColor?: string;
}

interface SearchFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sortBy?: "relevance" | "price_asc" | "price_desc" | "newest" | "oldest";
}

export function SearchResultsSection({
  title = "Search Results",
  description = "Find the best products",
  query = "",
  showFilters = true,
  showPagination = true,
  gridCols = 4,
  maxProducts = 20,
  isPreview = false,
  siteId,
  site,
  primaryColor,
}: // secondaryColor,
SearchResultsSectionProps) {
  const searchParams = useSearchParams();
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    limit: maxProducts,
    offset: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [filters, setFilters] = useState<SearchFilters>({});
  const [availableCategories, setAvailableCategories] = useState<
    Array<{ name: string; count: number }>
  >([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  // Cache for search results
  const searchCache = useRef<
    Map<
      string,
      {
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
      }
    >
  >(new Map());

  // Get query from URL params or props
  const searchQuery = query || searchParams.get("q") || "";

  const performSearch = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Check cache first
    const cacheKey = `${searchQuery}-${JSON.stringify(filters)}-${
      pagination.currentPage
    }-${pagination.limit}-${siteId}-${site?.subdomain}`;
    const cachedResults = searchCache.current.get(cacheKey);

    if (cachedResults) {
      setResults(cachedResults.products);
      setPagination(cachedResults.pagination);
      setAvailableCategories(cachedResults.filters.categories);
      setLoading(false);
      return;
    }

    try {
      const searchResults = await builderAPI.searchProducts({
        query: searchQuery,
        siteId,
        subdomain: site?.subdomain,
        limit: pagination.limit,
        offset: (pagination.currentPage - 1) * pagination.limit,
        ...filters,
      });

      // Cache the results
      searchCache.current.set(cacheKey, searchResults);

      // Limit cache size to prevent memory issues
      if (searchCache.current.size > 20) {
        const firstKey = searchCache.current.keys().next().value;
        if (firstKey) {
          searchCache.current.delete(firstKey);
        }
      }

      setResults(searchResults.products);
      setPagination(searchResults.pagination);
      setAvailableCategories(searchResults.filters.categories);
    } catch (err) {
      setError("Failed to search products");
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  }, [
    searchQuery,
    filters,
    pagination.currentPage,
    pagination.limit,
    siteId,
    site?.subdomain,
  ]);

  useEffect(() => {
    if (searchQuery && !isPreview) {
      performSearch();
    }
  }, [searchQuery, filters, pagination.currentPage, isPreview, performSearch]);

  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    setPagination((prev) => ({ ...prev, currentPage: 1, offset: 0 }));
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      currentPage: page,
      offset: (page - 1) * prev.limit,
    }));
  };

  const formatPrice = (priceInCents: number) => {
    return `$${(priceInCents / 100).toFixed(2)}`;
  };

  const getProductUrl = (product: Product) => {
    return `/products/${product.slug}`;
  };

  const clearFilters = () => {
    setFilters({});
    setPagination((prev) => ({ ...prev, currentPage: 1, offset: 0 }));
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== undefined && value !== false
  );

  // If no query, show search interface
  if (!searchQuery) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1
              className="text-3xl font-bold mb-4"
              style={{ color: primaryColor || "#1f2937" }}
            >
              {title}
            </h1>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              {description}
            </p>
            <SearchComponent
              siteId={siteId}
              subdomain={site?.subdomain}
              placeholder="Enter your search query..."
              className="max-w-2xl mx-auto"
              showFilters={showFilters}
              showResults={false}
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1
                className="text-3xl font-bold"
                style={{ color: primaryColor || "#1f2937" }}
              >
                {title}
              </h1>
              <p className="text-gray-600 mt-2">
                {pagination.total} product{pagination.total !== 1 ? "s" : ""}{" "}
                found for "{searchQuery}"
              </p>
            </div>
            <div className="flex items-center gap-4">
              {showFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFiltersPanel(!showFiltersPanel)}
                  className="flex items-center gap-2"
                  style={{
                    borderColor: primaryColor || "#d1d5db",
                    color: primaryColor || "#374151",
                  }}
                >
                  <Filter className="h-4 w-4" />
                  Filters
                </Button>
              )}
              <div className="flex items-center border border-gray-300 rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                  style={
                    viewMode === "grid" && primaryColor
                      ? {
                          backgroundColor: primaryColor,
                          borderColor: primaryColor,
                        }
                      : {}
                  }
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                  style={
                    viewMode === "list" && primaryColor
                      ? {
                          backgroundColor: primaryColor,
                          borderColor: primaryColor,
                        }
                      : {}
                  }
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          {showFilters && showFiltersPanel && (
            <div className="w-64 flex-shrink-0">
              <div className="bg-gray-50 rounded-lg p-6 sticky top-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Filters</h3>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-sm"
                      style={{ color: primaryColor || "#374151" }}
                    >
                      Clear All
                    </Button>
                  )}
                </div>

                {/* Category Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    Category
                  </h4>
                  <select
                    value={filters.category || ""}
                    onChange={(e) =>
                      handleFilterChange({
                        category: e.target.value || undefined,
                      })
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                  >
                    <option value="">All Categories</option>
                    {availableCategories.map((cat) => (
                      <option key={cat.name} value={cat.name}>
                        {cat.name} ({cat.count})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    Price Range
                  </h4>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={
                        filters.minPrice
                          ? Math.floor(filters.minPrice / 100)
                          : ""
                      }
                      onChange={(e) =>
                        handleFilterChange({
                          minPrice: e.target.value
                            ? parseInt(e.target.value) * 100
                            : undefined,
                        })
                      }
                      className="text-sm"
                    />
                    <span className="text-gray-500">-</span>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={
                        filters.maxPrice
                          ? Math.floor(filters.maxPrice / 100)
                          : ""
                      }
                      onChange={(e) =>
                        handleFilterChange({
                          maxPrice: e.target.value
                            ? parseInt(e.target.value) * 100
                            : undefined,
                        })
                      }
                      className="text-sm"
                    />
                  </div>
                </div>

                {/* Featured Filter */}
                <div className="mb-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.featured || false}
                      onChange={(e) =>
                        handleFilterChange({ featured: e.target.checked })
                      }
                      className="rounded"
                    />
                    <span className="text-sm text-gray-900">Featured Only</span>
                  </label>
                </div>

                {/* Sort By */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    Sort By
                  </h4>
                  <select
                    value={filters.sortBy || "relevance"}
                    onChange={(e) =>
                      handleFilterChange({
                        sortBy: e.target.value as SearchFilters["sortBy"],
                      })
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          <div className="flex-1">
            {/* Loading State */}
            {loading && (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-4 text-gray-600">Searching products...</p>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-center py-12">
                <p className="text-red-600">{error}</p>
                <Button onClick={performSearch} className="mt-4">
                  Try Again
                </Button>
              </div>
            )}

            {/* Results Grid/List */}
            {!loading && !error && (
              <>
                {results.length > 0 ? (
                  <div
                    className={
                      viewMode === "grid"
                        ? `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${gridCols} gap-6`
                        : "space-y-4"
                    }
                  >
                    {results.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        viewMode={viewMode}
                        getProductUrl={getProductUrl}
                        formatPrice={formatPrice}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-600">
                      No products found for "{searchQuery}"
                    </p>
                    <p className="text-gray-500 mt-2">
                      Try adjusting your search terms or filters
                    </p>
                  </div>
                )}

                {/* Pagination */}
                {showPagination && pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center mt-8">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handlePageChange(pagination.currentPage - 1)
                        }
                        disabled={!pagination.hasPrev}
                        style={{
                          borderColor: primaryColor || "#d1d5db",
                          color: primaryColor || "#374151",
                        }}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Button>

                      <div className="flex items-center gap-1">
                        {Array.from(
                          { length: Math.min(5, pagination.totalPages) },
                          (_, i) => {
                            const page = i + 1;
                            return (
                              <Button
                                key={page}
                                variant={
                                  page === pagination.currentPage
                                    ? "default"
                                    : "outline"
                                }
                                size="sm"
                                onClick={() => handlePageChange(page)}
                                className="w-8 h-8 p-0"
                                style={
                                  page === pagination.currentPage &&
                                  primaryColor
                                    ? {
                                        backgroundColor: primaryColor,
                                        borderColor: primaryColor,
                                      }
                                    : page !== pagination.currentPage
                                    ? {
                                        borderColor: primaryColor || "#d1d5db",
                                        color: primaryColor || "#374151",
                                      }
                                    : {}
                                }
                              >
                                {page}
                              </Button>
                            );
                          }
                        )}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handlePageChange(pagination.currentPage + 1)
                        }
                        disabled={!pagination.hasNext}
                        style={{
                          borderColor: primaryColor || "#d1d5db",
                          color: primaryColor || "#374151",
                        }}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// Product Card Component
function ProductCard({
  product,
  viewMode,
  getProductUrl,
  formatPrice,
}: {
  product: Product;
  viewMode: "grid" | "list";
  getProductUrl: (product: Product) => string;
  formatPrice: (price: number) => string;
}) {
  if (viewMode === "list") {
    return (
      <Link
        href={getProductUrl(product)}
        className="block bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
      >
        <div className="flex p-4">
          <div className="w-24 h-24 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
            {product.images && product.images[0] ? (
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt || product.title}
                width={96}
                height={96}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                No Image
              </div>
            )}
          </div>

          <div className="ml-4 flex-1">
            <h3 className="text-lg font-medium text-gray-900">
              {product.title}
            </h3>
            <p className="text-gray-600 mt-1 line-clamp-2">
              {product.shortDescription || product.description}
            </p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xl font-bold text-gray-900">
                {formatPrice(product.basePrice)}
              </span>
              <div className="flex items-center gap-2">
                {product.featured && (
                  <Badge variant="secondary">Featured</Badge>
                )}
                <Badge variant="outline">{product.category}</Badge>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={getProductUrl(product)}
      className="block bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
    >
      <div className="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
        {product.images && product.images[0] ? (
          <Image
            src={product.images[0].src}
            alt={product.images[0].alt || product.title}
            width={300}
            height={300}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
          {product.title}
        </h3>
        <p className="text-gray-600 text-xs mt-1 line-clamp-2">
          {product.shortDescription || product.description}
        </p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(product.basePrice)}
          </span>
          <div className="flex items-center gap-1">
            {product.featured && (
              <Badge variant="secondary" className="text-xs">
                Featured
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
