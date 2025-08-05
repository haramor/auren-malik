import type { LegacyCartItem, SecureCartItem } from "@/types/cart";

const CART_STORAGE_KEY = "secure_cart_items";
const LEGACY_CART_STORAGE_KEY = "cart_items";

/**
 * Migrates legacy cart items to secure cart format for a specific site
 * This function can be called on app startup or when cart is accessed
 */
export function migrateLegacyCartToSecure(siteId?: string, subdomain?: string): boolean {
  try {
    const siteCartKey = getSiteCartKey(siteId, subdomain);
    const siteLegacyCartKey = getSiteLegacyCartKey(siteId, subdomain);
    
    // Check if we already have secure cart items for this site
    const existingSecureCart = localStorage.getItem(siteCartKey);
    if (existingSecureCart) {
      // Already migrated, nothing to do
      return false;
    }

    // First try site-specific legacy cart
    let legacyCart = localStorage.getItem(siteLegacyCartKey);
    let isGlobalMigration = false;
    
    // If no site-specific legacy cart and we have site info, try global legacy cart
    if (!legacyCart && (siteId || subdomain)) {
      legacyCart = localStorage.getItem(LEGACY_CART_STORAGE_KEY);
      isGlobalMigration = true;
    }
    
    if (!legacyCart) {
      // No legacy cart to migrate
      return false;
    }

    const legacyItems: LegacyCartItem[] = JSON.parse(legacyCart);
    if (!Array.isArray(legacyItems) || legacyItems.length === 0) {
      // Empty or invalid legacy cart
      if (!isGlobalMigration) {
        localStorage.removeItem(siteLegacyCartKey);
      }
      return false;
    }

    // Convert legacy items to secure format
    const secureItems: SecureCartItem[] = legacyItems.map(item => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      timestamp: item.timestamp,
    }));

    // Save in new site-specific format
    localStorage.setItem(siteCartKey, JSON.stringify(secureItems));
    
    // Remove legacy cart (only if it was site-specific)
    if (!isGlobalMigration) {
      localStorage.removeItem(siteLegacyCartKey);
    }
    
    // console.log(`Migrated ${legacyItems.length} cart items to secure format for site ${siteId || subdomain || 'global'}`);
    return true;
  } catch (error) {
    console.error("Error migrating legacy cart:", error);
    return false;
  }
}

// Helper functions for generating storage keys
function getSiteCartKey(siteId?: string, subdomain?: string): string {
  if (siteId) return `${CART_STORAGE_KEY}_${siteId}`;
  if (subdomain) return `${CART_STORAGE_KEY}_${subdomain}`;
  return CART_STORAGE_KEY; // Fallback for global cart
}

function getSiteLegacyCartKey(siteId?: string, subdomain?: string): string {
  if (siteId) return `${LEGACY_CART_STORAGE_KEY}_${siteId}`;
  if (subdomain) return `${LEGACY_CART_STORAGE_KEY}_${subdomain}`;
  return LEGACY_CART_STORAGE_KEY; // Fallback for global cart
}

/**
 * Gets cart count for display purposes without full cart details for a specific site
 */
export function getCartCount(siteId?: string, subdomain?: string): number {
  try {
    const siteCartKey = getSiteCartKey(siteId, subdomain);
    const siteLegacyCartKey = getSiteLegacyCartKey(siteId, subdomain);
    
    // Try secure cart first
    const secureCart = localStorage.getItem(siteCartKey);
    if (secureCart) {
      const items: SecureCartItem[] = JSON.parse(secureCart);
      return Array.isArray(items) 
        ? items.reduce((total, item) => total + item.quantity, 0)
        : 0;
    }

    // Fallback to legacy cart
    const legacyCart = localStorage.getItem(siteLegacyCartKey);
    if (legacyCart) {
      const items: LegacyCartItem[] = JSON.parse(legacyCart);
      return Array.isArray(items)
        ? items.reduce((total, item) => total + item.quantity, 0)
        : 0;
    }

    // If no site-specific cart, try global legacy cart
    if (siteId || subdomain) {
      const globalLegacyCart = localStorage.getItem(LEGACY_CART_STORAGE_KEY);
      if (globalLegacyCart) {
        const items: LegacyCartItem[] = JSON.parse(globalLegacyCart);
        return Array.isArray(items)
          ? items.reduce((total, item) => total + item.quantity, 0)
          : 0;
      }
    }

    return 0;
  } catch (error) {
    console.error("Error getting cart count:", error);
    return 0;
  }
}

/**
 * Clears both legacy and secure cart data for a specific site or all sites
 */
export function clearAllCartData(siteId?: string, subdomain?: string): void {
  try {
    if (siteId || subdomain) {
      // Clear site-specific cart data
      const siteCartKey = getSiteCartKey(siteId, subdomain);
      const siteLegacyCartKey = getSiteLegacyCartKey(siteId, subdomain);
      localStorage.removeItem(siteCartKey);
      localStorage.removeItem(siteLegacyCartKey);
      // console.log(`Cleared cart data for site ${siteId || subdomain}`);
    } else {
      // Clear all cart data (global fallback)
      localStorage.removeItem(CART_STORAGE_KEY);
      localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
      
      // Also clear any site-specific carts we can find
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith(CART_STORAGE_KEY) || key.startsWith(LEGACY_CART_STORAGE_KEY))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      // console.log("Cleared all cart data");
    }
  } catch (error) {
    console.error("Error clearing cart data:", error);
  }
} 