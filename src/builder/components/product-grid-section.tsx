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
  }, [isPreview, siteId, section.maxProducts, section.selectedProducts])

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

  // Always use the fetched/selected products; if none, component will render its empty state.
  const displayProducts = products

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