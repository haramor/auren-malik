# Upstash Redis Cache Setup

This project uses Upstash Redis (via Vercel Marketplace) for caching website data like products, sites, and dynamic content to improve performance.

## Environment Variables

You need to set up the following environment variables in your Vercel dashboard or `.env.local` file:

```bash
# Upstash Redis (automatically provided by Vercel when you install Upstash for Redis)
UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
```

## Setting up Upstash Redis

1. **In Vercel Dashboard:**

   - Go to your project dashboard
   - Navigate to "Marketplace" tab
   - Search for "Upstash for Redis"
   - Click "Install" on the Upstash for Redis integration
   - Follow the setup prompts and link it to your project
   - Choose your database name and region

2. **Environment Variables:**

   - Vercel will automatically populate the Upstash Redis environment variables
   - These are available in your project's "Settings" > "Environment Variables"

3. **Local Development:**
   - Copy the Upstash Redis environment variables to your `.env.local` file
   - Or use `vercel env pull` to sync environment variables

## Cache Implementation

### Cache Utilities (`src/lib/cache.ts`)

The cache system provides:

- **Generic caching functions** for any data type using `@upstash/redis`
- **Specific functions** for products, sites, and user data
- **TTL (Time To Live)** settings for different data types
- **Cache invalidation** when data changes
- **Namespacing** to avoid key conflicts
- **Automatic Redis connection** using `Redis.fromEnv()`

### Cache TTL Settings

```typescript
export const CACHE_TTL = {
  PRODUCT_DATA: 60 * 30, // 30 minutes
  SITE_CONTENT: 60 * 15, // 15 minutes
  USER_SITES: 60 * 10, // 10 minutes
  PRODUCT_LIST: 60 * 20, // 20 minutes
  SITE_STRUCTURE: 60 * 60, // 1 hour
  ORDERS: 60 * 5, // 5 minutes
};
```

### Cached Data Types

1. **Products** (`product:*`)

   - Individual product data
   - Product lists filtered by site/category
   - Cached for 20-30 minutes

2. **Sites** (`site:*`)

   - Site metadata and structure
   - Public site content by subdomain
   - Cached for 15 minutes

3. **User Sites** (`user_sites:*`)

   - User's site lists
   - Cached for 10 minutes

4. **Site Structure** (`site_structure:*`)
   - Page sections and layouts
   - Cached for 1 hour

## API Routes with Caching

### Products API (`/api/products`)

- **GET**: Caches product lists based on query parameters
- **POST/PUT/DELETE**: Invalidates product and site caches

### Sites API (`/api/builder`)

- **GET**: Caches public site content and user site lists
- **POST/PUT/DELETE**: Invalidates relevant caches

### Template API (`/api/template/hydrate`)

- **POST**: Caches new site structure after creation

## Cache Invalidation Strategy

### Automatic Invalidation

- **Product changes**: Invalidates product cache and related site caches
- **Site changes**: Invalidates site cache and user sites cache
- **Site creation**: Invalidates user sites cache
- **Site deletion**: Invalidates all related caches

### Manual Invalidation

Use the provided functions:

```typescript
import { invalidateSiteCache, invalidateProductCache } from "@/lib/cache";

// Invalidate specific caches
await invalidateSiteCache(siteId);
await invalidateProductCache(productId, siteId);
```

## Performance Benefits

1. **Faster Page Loads**: Public site content served from cache
2. **Reduced Database Load**: Fewer queries for frequently accessed data
3. **Better User Experience**: Faster product listings and site navigation
4. **Scalability**: Handle more concurrent users with cached data

## Monitoring

You can monitor cache performance by:

1. **Vercel Dashboard**: Check KV storage usage and metrics
2. **Console Logs**: Cache hits/misses are logged in development
3. **Response Times**: Compare API response times before/after caching

## Best Practices

1. **Cache Warm-up**: Popular content is cached on first access
2. **Graceful Degradation**: Cache failures don't break the application
3. **Appropriate TTLs**: Balance between performance and data freshness
4. **Cache Invalidation**: Ensure data consistency with proper invalidation

## Troubleshooting

### Cache Not Working

- Check KV environment variables are set correctly
- Verify Vercel KV database is created and accessible
- Check console logs for cache errors

### Stale Data

- Verify cache invalidation is working after data changes
- Check TTL settings are appropriate for your use case
- Manually clear cache if needed using Vercel dashboard

### Performance Issues

- Monitor cache hit rates
- Adjust TTL settings based on usage patterns
- Consider cache warming for critical data
