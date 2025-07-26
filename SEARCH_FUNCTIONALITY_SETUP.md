# Standardized Search Functionality Setup

This document explains the comprehensive search functionality that has been implemented across all sites in the platform.

## 🎯 Overview

The search system provides a standardized way to search for products across all sites with advanced filtering, pagination, and real-time results.

## 🏗️ Architecture

### 1. **Search API Route**

- **File**: `src/app/api/search/route.ts`
- **Endpoint**: `GET /api/search`
- **Features**:
  - Full-text search across product titles, descriptions, SKUs, and tags
  - Site-specific filtering (by siteId or subdomain)
  - Category filtering
  - Price range filtering
  - Featured product filtering
  - Tag-based filtering
  - Multiple sorting options
  - Pagination support
  - Real-time category counts and price ranges

### 2. **API Client Integration**

- **File**: `src/lib/api.ts`
- **Method**: `searchProducts(options)`
- **Features**:
  - Type-safe search parameters
  - Comprehensive result structure
  - Error handling

### 3. **Reusable Search Component**

- **File**: `src/components/ui/search.tsx`
- **Component**: `SearchComponent`
- **Features**:
  - Real-time search with dropdown results
  - Configurable filters
  - Product image thumbnails
  - Price formatting
  - Featured product badges
  - "View all results" link
  - Mobile-responsive design

### 4. **Search Results Page**

- **File**: `src/app/sites/[subdomain]/search/page.tsx`
- **Features**:
  - Full-page search results
  - Advanced filtering sidebar
  - Grid and list view modes
  - Pagination controls
  - Sort options
  - Price range sliders
  - Category filters with counts

### 5. **Search Hook**

- **File**: `src/hooks/useSearch.ts`
- **Hook**: `useSearch()`
- **Features**:
  - Easy integration for custom components
  - Loading and error states
  - Result management

## 🚀 Usage Examples

### Basic Search Component

```tsx
import { SearchComponent } from "@/components/ui/search";

<SearchComponent
  siteId="site-123"
  subdomain="mysite"
  placeholder="Search products..."
  showResults={true}
  maxResults={5}
/>;
```

### Advanced Search with Filters

```tsx
<SearchComponent
  siteId="site-123"
  subdomain="mysite"
  showFilters={true}
  showResults={true}
  maxResults={10}
  onSearch={(results) => console.log("Search results:", results)}
/>
```

### Using the Search Hook

```tsx
import { useSearch } from "@/hooks/useSearch";

function MyComponent() {
  const { search, loading, error, results } = useSearch();

  const handleSearch = async (query: string) => {
    await search(query, {
      siteId: "site-123",
      category: "electronics",
      minPrice: 1000, // $10.00
      maxPrice: 50000, // $500.00
      featured: true,
      sortBy: "price_asc",
    });
  };

  return <div>{/* Your search UI */}</div>;
}
```

### Direct API Usage

```tsx
import { builderAPI } from "@/lib/api";

const searchResults = await builderAPI.searchProducts({
  query: "wireless headphones",
  subdomain: "mysite",
  category: "electronics",
  minPrice: 2000, // $20.00
  maxPrice: 100000, // $1000.00
  featured: false,
  sortBy: "relevance",
  limit: 20,
  offset: 0,
});
```

## 📋 Search Parameters

### Query Parameters

- `q` - Search query string
- `siteId` - Site ID for filtering
- `subdomain` - Site subdomain for filtering
- `category` - Product category filter
- `minPrice` - Minimum price in cents
- `maxPrice` - Maximum price in cents
- `featured` - Featured products only (true/false)
- `available` - Available products only (true/false)
- `limit` - Number of results per page (default: 50)
- `offset` - Pagination offset (default: 0)
- `sortBy` - Sort order (relevance, price_asc, price_desc, newest, oldest)
- `tags` - Comma-separated list of tags

### Response Structure

```typescript
{
  products: Product[],
  pagination: {
    total: number,
    totalPages: number,
    currentPage: number,
    limit: number,
    offset: number,
    hasNext: boolean,
    hasPrev: boolean
  },
  filters: {
    categories: Array<{ name: string; count: number }>,
    priceRange: { min: number; max: number }
  },
  query: string,
  searchParams: any
}
```

## 🔧 Integration Points

### 1. **Header Components**

All header components now use the standardized `SearchComponent`:

- Main header (`src/builder/components/header.tsx`)
- Theme headers (drinks, fashion, etc.)
- Consistent search experience across all themes

### 2. **Search Results Page**

- Accessible at `/search?q=query` for any site
- Full-featured search interface
- SEO-friendly URLs
- Responsive design

### 3. **Product Selector**

- Enhanced product selection with search
- Real-time filtering
- Category-based browsing

## 🎨 Customization

### Styling the Search Component

```tsx
<SearchComponent
  className="custom-search-class"
  placeholder="Custom placeholder..."
  showResults={true}
  maxResults={8}
/>
```

### Custom Search Logic

```tsx
const { search, results } = useSearch();

// Custom search with specific filters
const searchElectronics = async (query: string) => {
  await search(query, {
    category: "electronics",
    sortBy: "price_asc",
    limit: 10,
  });
};
```

## 🔍 Search Features

### 1. **Full-Text Search**

- Searches across product titles, descriptions, short descriptions, SKUs, and tags
- Case-insensitive matching
- Partial word matching

### 2. **Advanced Filtering**

- Category filtering with real-time counts
- Price range filtering
- Featured product filtering
- Availability filtering
- Tag-based filtering

### 3. **Sorting Options**

- **Relevance** - Featured products first, then by creation date
- **Price: Low to High** - Ascending price order
- **Price: High to Low** - Descending price order
- **Newest** - Most recently created products
- **Oldest** - Oldest products first

### 4. **Pagination**

- Configurable page sizes
- Efficient database queries
- Total count tracking
- Navigation controls

### 5. **Real-Time Results**

- Instant search suggestions
- Dropdown results with product images
- Quick navigation to product pages
- "View all results" functionality

## 🛡️ Security & Performance

### 1. **Rate Limiting**

- Search API is included in rate limiting
- Prevents abuse and ensures performance

### 2. **Database Optimization**

- Efficient queries with proper indexing
- Pagination to limit result sets
- Caching for frequently searched terms

### 3. **Input Validation**

- Sanitized search queries
- Parameter validation
- SQL injection prevention

## 📱 Mobile Support

### 1. **Responsive Design**

- Mobile-optimized search interface
- Touch-friendly controls
- Adaptive layouts

### 2. **Performance**

- Optimized for mobile networks
- Efficient image loading
- Minimal JavaScript bundle

## 🔄 Future Enhancements

### 1. **Search Analytics**

- Track popular search terms
- Search performance metrics
- User behavior analysis

### 2. **Advanced Features**

- Search suggestions/autocomplete
- Search history
- Saved searches
- Search result highlighting

### 3. **Performance Improvements**

- Search result caching
- Elasticsearch integration
- Fuzzy matching
- Synonym support

## 🐛 Troubleshooting

### Common Issues

1. **Search not working**

   - Check if the search API route is accessible
   - Verify subdomain/siteId parameters
   - Check browser console for errors

2. **No results returned**

   - Verify products exist for the site
   - Check search query spelling
   - Ensure products are marked as available

3. **Performance issues**
   - Reduce result limit
   - Add proper database indexes
   - Implement caching

### Debug Mode

Enable debug logging by uncommenting console.log statements in the search API route.

## 📚 Related Files

- `src/app/api/search/route.ts` - Search API endpoint
- `src/components/ui/search.tsx` - Reusable search component
- `src/hooks/useSearch.ts` - Search hook
- `src/app/sites/[subdomain]/search/page.tsx` - Search results page
- `src/lib/api.ts` - API client with search methods
- `src/middleware.ts` - Search API route permissions
