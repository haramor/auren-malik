import { Redis } from '@upstash/redis';
import type { Product } from '@/lib/api';
import type { Site, Section } from '@/types/builder';

// Initialize Redis
const redis = Redis.fromEnv();

// Database site type (matches Prisma schema)
export interface DatabaseSite {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  subdomain: string;
  template: string;
  title: string;
  description: string | null;
  logo: unknown; // JsonValue
  primaryColor: string;
  secondaryColor: string;
  isPublished: boolean;
  customDomain: string | null;
  productPageTemplate: unknown; // JsonValue
}

// Database product type (matches Prisma schema)
export interface DatabaseProduct {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  siteId: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  basePrice: number;
  images: unknown; // JsonValue
  category: string;
  sku: string | null;
  available: boolean;
  inventory: unknown; // JsonValue
  hasVariants: boolean;
  variantDimensions: unknown; // JsonValue
  variants: unknown; // JsonValue
  specifications: unknown; // JsonValue
  featured: boolean;
  tags: unknown; // JsonValue
  seoTitle: string | null;
  seoDescription: string | null;
}

// Cache TTL constants (in seconds)
export const CACHE_TTL = {
  PRODUCT_DATA: 60 * 30, // 30 minutes
  SITE_CONTENT: 60 * 15, // 15 minutes
  USER_SITES: 60 * 10, // 10 minutes
  PRODUCT_LIST: 60 * 20, // 20 minutes
  SITE_STRUCTURE: 60 * 60, // 1 hour
  ORDERS: 60 * 5, // 5 minutes
} as const;

// Cache key prefixes
export const CACHE_KEYS = {
  PRODUCT: 'product:',
  SITE: 'site:',
  USER_SITES: 'user_sites:',
  PRODUCT_LIST: 'product_list:',
  SITE_STRUCTURE: 'site_structure:',
  ORDERS: 'orders:',
} as const;

export interface CacheOptions {
  ttl?: number;
  namespace?: string;
}

/**
 * Generic cache get function
 */
export async function getCached<T>(
  key: string,
  options: CacheOptions = {}
): Promise<T | null> {
  try {
    const fullKey = options.namespace ? `${options.namespace}${key}` : key;
    // console.log('[Redis] GET', fullKey);
    const cached = await redis.get<T>(fullKey);
    if (cached !== null && cached !== undefined) {
      // console.log('[Redis] HIT', fullKey);
    } else {
      // console.log('[Redis] MISS', fullKey);
    }
    return cached;
  } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
}

/**
 * Generic cache set function
 */
export async function setCached<T>(
  key: string,
  value: T,
  options: CacheOptions = {}
): Promise<void> {
  try {
    const fullKey = options.namespace ? `${options.namespace}${key}` : key;
    const ttl = options.ttl || CACHE_TTL.SITE_CONTENT;
    // console.log('[Redis] SET', fullKey, 'TTL:', ttl);
    
    await redis.set(fullKey, value, { ex: ttl });
  } catch (error) {
    console.error('Cache set error:', error);
  }
}

/**
 * Delete cached item
 */
export async function deleteCached(
  key: string,
  options: CacheOptions = {}
): Promise<void> {
  try {
    const fullKey = options.namespace ? `${options.namespace}${key}` : key;
    // console.log('[Redis] DEL', fullKey);
    await redis.del(fullKey);
  } catch (error) {
    console.error('Cache delete error:', error);
  }
}

/**
 * Cache product data (supports both API Product and database Product types)
 */
export async function cacheProduct(productId: string, productData: Product | DatabaseProduct): Promise<void> {
  await setCached(
    productId,
    productData,
    {
      namespace: CACHE_KEYS.PRODUCT,
      ttl: CACHE_TTL.PRODUCT_DATA
    }
  );
}

/**
 * Get cached product data
 */
export async function getCachedProduct(productId: string): Promise<Product | DatabaseProduct | null> {
  return getCached<Product | DatabaseProduct>(productId, {
    namespace: CACHE_KEYS.PRODUCT
  });
}

/**
 * Cache site data (supports both builder Site and database Site types)
 */
export async function cacheSite(siteId: string, siteData: Site | DatabaseSite): Promise<void> {
  await setCached(
    siteId,
    siteData,
    {
      namespace: CACHE_KEYS.SITE,
      ttl: CACHE_TTL.SITE_CONTENT
    }
  );
}

/**
 * Get cached site data
 */
export async function getCachedSite(siteId: string): Promise<Site | DatabaseSite | null> {
  return getCached<Site | DatabaseSite>(siteId, {
    namespace: CACHE_KEYS.SITE
  });
}

/**
 * Cache user's sites list (supports both builder Site and database Site types)
 */
export async function cacheUserSites(userId: string, sitesData: Site[] | DatabaseSite[]): Promise<void> {
  await setCached(
    userId,
    sitesData,
    {
      namespace: CACHE_KEYS.USER_SITES,
      ttl: CACHE_TTL.USER_SITES
    }
  );
}

/**
 * Get cached user's sites list
 */
export async function getCachedUserSites(userId: string): Promise<Site[] | DatabaseSite[] | null> {
  return getCached<Site[] | DatabaseSite[]>(userId, {
    namespace: CACHE_KEYS.USER_SITES
  });
}

/**
 * Cache product list for a site
 */
export async function cacheProductList(siteId: string, products: Product[]): Promise<void> {
  await setCached(
    siteId,
    products,
    {
      namespace: CACHE_KEYS.PRODUCT_LIST,
      ttl: CACHE_TTL.PRODUCT_LIST
    }
  );
}

/**
 * Get cached product list for a site
 */
export async function getCachedProductList(siteId: string): Promise<Product[] | null> {
  return getCached<Product[]>(siteId, {
    namespace: CACHE_KEYS.PRODUCT_LIST
  });
}

/**
 * Cache site structure
 */
export async function cacheSiteStructure(siteId: string, structure: Section[]): Promise<void> {
  await setCached(
    siteId,
    structure,
    {
      namespace: CACHE_KEYS.SITE_STRUCTURE,
      ttl: CACHE_TTL.SITE_STRUCTURE
    }
  );
}

/**
 * Get cached site structure
 */
export async function getCachedSiteStructure(siteId: string): Promise<Section[] | null> {
  return getCached<Section[]>(siteId, {
    namespace: CACHE_KEYS.SITE_STRUCTURE
  });
}

/**
 * Invalidate all cache for a specific site
 */
export async function invalidateSiteCache(siteId: string): Promise<void> {
  try {
    await Promise.all([
      deleteCached(siteId, { namespace: CACHE_KEYS.SITE }),
      deleteCached(siteId, { namespace: CACHE_KEYS.PRODUCT_LIST }),
      deleteCached(siteId, { namespace: CACHE_KEYS.SITE_STRUCTURE }),
    ]);
  } catch (error) {
    console.error('Error invalidating site cache:', error);
  }
}

/**
 * Invalidate product cache
 */
export async function invalidateProductCache(productId: string, siteId?: string): Promise<void> {
  try {
    await deleteCached(productId, { namespace: CACHE_KEYS.PRODUCT });
    
    // Also invalidate the product list cache for the site if provided
    if (siteId) {
      await deleteCached(siteId, { namespace: CACHE_KEYS.PRODUCT_LIST });
    }
  } catch (error) {
    console.error('Error invalidating product cache:', error);
  }
}

/**
 * Invalidate user sites cache
 */
export async function invalidateUserSitesCache(userId: string): Promise<void> {
  try {
    await deleteCached(userId, { namespace: CACHE_KEYS.USER_SITES });
  } catch (error) {
    console.error('Error invalidating user sites cache:', error);
  }
}

/**
 * Invalidate all product list cache keys for a given siteId
 * This should be called after adding, updating, or deleting a product
 */
export async function invalidateProductListCache(siteId: string): Promise<void> {
  // The cache key pattern is products:{...}, so we match all keys containing this siteId
  // Note: Upstash Redis supports the KEYS command, but use with care in production
  const pattern = `products:%7B%22siteId%22%3A%22${siteId}%22*`;
  // This pattern matches keys like products:{"siteId":"..."
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    // console.log('[Redis] DEL (product list cache keys):', keys);
    await redis.del(...keys);
  }
}

/**
 * Get or set cached data with a fallback function
 */
export async function getOrSetCached<T>(
  key: string,
  fallbackFn: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  // Try to get from cache first
  const cached = await getCached<T>(key, options);
  if (cached !== null) {
    return cached;
  }

  // If not in cache, execute fallback function
  const result = await fallbackFn();
  
  // Cache the result
  await setCached(key, result, options);
  
  return result;
} 