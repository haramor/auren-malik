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

// Helper function to convert dollars to cents
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100)
}

// Helper function to convert cents to dollars
export function centsToDollars(cents: number): number {
  return cents / 100
}

// Helper function to normalize price to cents regardless of input format
export function normalizePriceToCents(price: number | null | undefined, isInCents: boolean = false): number {
  if (!price || isNaN(price) || price < 0) {
    return 0
  }
  return isInCents ? Math.round(price) : Math.round(price * 100)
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
  // Normalize all prices to cents
  // const productPrice = normalizePriceToCents(
  //   product.priceInCents || product.price || product.basePrice,
  //   !!product.priceInCents
  // )
  const productPrice = product.basePrice || product.priceInCents || product.price

  if (!productPrice && (!product.variants || product.variants.length === 0)) {
    return "Price unavailable"
  }

  if (!product.hasVariants || !product.variants || product.variants.length === 0) {
    return productPrice ? formatPrice(productPrice) : "Price unavailable"
  }

  // Get all variant prices (normalize to cents)
  const variantPrices = product.variants
    .map(v =>
      v.priceInCents ?? v.price ?? product.basePrice ?? null
    )
    .filter((price): price is number => price !== null && price !== undefined && price > 0)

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



export function getVariantByDimensions(variants: Array<{ name: string; dimensions: Record<string, string> }>, selectedDimensions: Record<string, string>) {
  return variants.find(variant => {
    return Object.keys(selectedDimensions).every(key => 
      variant.dimensions[key] === selectedDimensions[key]
    )
  })
}

export function getAvailableVariants(variants: Array<{ name: string; dimensions: Record<string, string>; available?: boolean }>) {
  return variants.filter(variant => variant.available !== false)
}

export function getVariantPrice(variant: { price?: number }, basePrice: number): number {
  return variant.price || basePrice
}

export function formatVariantName(dimensions: Record<string, string>): string {
  return Object.values(dimensions).join(' - ')
}
