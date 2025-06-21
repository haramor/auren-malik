import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Price formatting utilities
export function formatPrice(priceInCents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(priceInCents / 100)
}

export function formatPriceRange(product: {
  priceInCents?: number | null;
  hasVariants?: boolean;
  variants?: Array<{
    priceInCents?: number | null;
  }>;
}): string {
  if (!product.priceInCents && (!product.variants || product.variants.length === 0)) {
    return "Price unavailable"
  }

  if (!product.hasVariants || !product.variants || product.variants.length === 0) {
    return product.priceInCents ? formatPrice(product.priceInCents) : "Price unavailable"
  }

  // Get all variant prices
  const variantPrices = product.variants
    .map(v => v.priceInCents)
    .filter((price): price is number => price !== null && price !== undefined)

  // Include base price if it exists
  if (product.priceInCents) {
    variantPrices.push(product.priceInCents)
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
