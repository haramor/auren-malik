import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Price formatting utilities
export function formatPrice(priceInCents: number): string {
  // Handle invalid prices
  if (!priceInCents || isNaN(priceInCents) || priceInCents < 0) {
    return "Price unavailable"
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(priceInCents / 100)
}

export function formatPriceRange(product: {
  priceInCents?: number | null;
  price?: number | null;
  basePrice?: number | null;
  hasVariants?: boolean;
  variants?: Array<{
    priceInCents?: number | null;
    price?: number | null;
  }>;
}): string {
  // Handle both priceInCents and price (in dollars) formats
  const productPrice = product.priceInCents || (product.price ? product.price * 100 : null) || (product.basePrice ? product.basePrice * 100 : null)

  if (!productPrice && (!product.variants || product.variants.length === 0)) {
    return "Price unavailable"
  }

  if (!product.hasVariants || !product.variants || product.variants.length === 0) {
    return productPrice ? formatPrice(productPrice) : "Price unavailable"
  }

  // Get all variant prices (handle both formats)
  const variantPrices = product.variants
    .map(v => v.priceInCents || (v.price ? v.price * 100 : null))
    .filter((price): price is number => price !== null && price !== undefined)

  // Include base price if it exists
  if (productPrice) {
    variantPrices.push(productPrice)
  }

  if (variantPrices.length === 0) {
    return "Price unavailable"
  }

  const minPrice = Math.min(...variantPrices)
  const maxPrice = Math.max(...variantPrices)

  if (minPrice === maxPrice) {
    return formatPrice(minPrice)
  }

  return `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`
}
