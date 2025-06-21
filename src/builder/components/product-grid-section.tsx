"use client";

import { useEffect, useState } from 'react'
import { ProductGridSection } from '@/types/builder'
import ProductGrid from './product-grid'
import { builderAPI, Product } from '@/lib/api'

interface ProductGridSectionProps extends ProductGridSection {
  isPreview?: boolean
  siteId?: string
  primaryColor?: string
  secondaryColor?: string
}

// Mock product data for the builder preview
const mockProducts = [
  {
    id: '1',
    name: 'Developer T-Shirt',
    description: 'Comfortable cotton t-shirt for developers',
    priceInCents: 2999,
    images: [{ src: '/api/placeholder/400/400', altText: 'Developer T-Shirt' }],
    category: 'apparel',
    hasVariants: true,
    variants: [
      { id: '1a', option: 'Small', priceInCents: 2999 },
      { id: '1b', option: 'Medium', priceInCents: 2999 },
      { id: '1c', option: 'Large', priceInCents: 3299 }
    ]
  },
  {
    id: '2',
    name: 'Code Mug',
    description: 'Perfect mug for your morning coffee',
    priceInCents: 1599,
    images: [{ src: '/api/placeholder/400/400', altText: 'Code Mug' }],
    category: 'accessories',
    hasVariants: false,
    variants: []
  },
  {
    id: '3',
    name: 'Tech Stickers Pack',
    description: 'Collection of programming stickers',
    priceInCents: 999,
    images: [{ src: '/api/placeholder/400/400', altText: 'Tech Stickers' }],
    category: 'accessories',
    hasVariants: false,
    variants: []
  },
  {
    id: '4',
    name: 'Laptop Sleeve',
    description: 'Protective sleeve for your laptop',
    priceInCents: 4999,
    images: [{ src: '/api/placeholder/400/400', altText: 'Laptop Sleeve' }],
    category: 'accessories',
    hasVariants: true,
    variants: [
      { id: '4a', option: '13"', priceInCents: 4999 },
      { id: '4b', option: '15"', priceInCents: 5499 }
    ]
  }
]

// Convert API product to component product format
const convertApiProduct = (apiProduct: any) => {
  // Handle both basePrice (from type definition) and price (from API)
  const productPrice = apiProduct.basePrice || apiProduct.price || 0
  const priceInCents = Math.round(productPrice * 100) // Convert dollars to cents
  
  return {
    id: apiProduct._id,
    name: apiProduct.title || 'Untitled Product',
    description: apiProduct.description || '',
    priceInCents: priceInCents,
    images: apiProduct.images || [],
    category: apiProduct.category || '',
    hasVariants: apiProduct.hasVariants || false,
    variants: (apiProduct.variants || []).map((v: any) => ({
      id: v._key,
      option: v.name,
      priceInCents: v.price ? Math.round(v.price * 100) : priceInCents
    }))
  }
}

export function ProductGridSectionComponent({ 
  isPreview = false,
  siteId,
  // primaryColor,
  // secondaryColor,
  ...section 
}: ProductGridSectionProps) {
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    if (!isPreview && siteId) {
      loadProducts()
    }
  }, [isPreview, siteId, section.maxProducts])

  const loadProducts = async () => {
    try {
      // Always use manual product selection
      if (section.selectedProducts?.length) {
        // Load all products and filter by selected IDs
        const allApiProducts = await builderAPI.getProducts(siteId)
        if (!Array.isArray(allApiProducts)) {
          console.error('Expected array from getProducts, got:', allApiProducts)
          setProducts([])
          return
        }
        
        const filteredProducts = allApiProducts.filter(product => 
          section.selectedProducts!.includes(product._id)
        )
        // Maintain the order from selectedProducts array
        const orderedProducts = (section.selectedProducts || []).map(id => 
          filteredProducts.find(p => p._id === id)
        ).filter(Boolean) as Product[]
        
        const convertedProducts = orderedProducts.map(convertApiProduct)
        setProducts(convertedProducts)
      } else {
        // No products selected, show empty state
        setProducts([])
      }
    } catch (error) {
      console.error('Error loading products:', error)
      // Fallback to empty array on error
      setProducts([])
    }
  }

  // Use mock data for preview mode or when no real products are available
  const displayProducts = isPreview || products.length === 0 ? mockProducts : products

  return (
    <ProductGrid
      title={section.title}
      description={section.description}
      products={displayProducts}
      showTitle={section.showTitle}
      showDescription={section.showDescription}
      showViewAllButton={section.showViewAllButton}
      viewAllLink={section.viewAllLink}
      viewAllText={section.viewAllText}
      gridCols={section.gridCols}
      showCategory={section.showCategory}
      showWishlistButton={section.showWishlistButton}
      emptyStateMessage={section.emptyStateMessage}
      maxProducts={section.maxProducts}
    />
  )
} 