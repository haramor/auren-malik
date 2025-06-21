"use client";

import { useEffect, useState } from 'react'
import { CategoryGridSection } from '@/types/builder'
import CategoryGrid from './category-grid'
import { builderAPI, Product } from '@/lib/api'

interface CategoryGridSectionProps extends CategoryGridSection {
  isPreview?: boolean
  siteId?: string
  primaryColor?: string
  secondaryColor?: string
}

// Mock data for the builder preview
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
      { id: '1b', option: 'Medium', priceInCents: 2999 }
    ]
  },
  {
    id: '2',
    name: 'Code Hoodie',
    description: 'Warm hoodie for cold coding sessions',
    priceInCents: 4999,
    images: [{ src: '/api/placeholder/400/400', altText: 'Code Hoodie' }],
    category: 'apparel',
    hasVariants: true,
    variants: [
      { id: '2a', option: 'Medium', priceInCents: 4999 },
      { id: '2b', option: 'Large', priceInCents: 5299 }
    ]
  }
]

const mockCategories = [
  { name: 'Apparel', slug: 'apparel', count: 5 },
  { name: 'Accessories', slug: 'accessories', count: 8 },
  { name: 'Stickers', slug: 'stickers', count: 12 }
]

// Convert API product to component product format
const convertApiProduct = (apiProduct: Product) => ({
  id: apiProduct._id,
  name: apiProduct.title || 'Untitled Product',
  description: apiProduct.description || '',
  priceInCents: apiProduct.basePrice || 0,
  images: apiProduct.images || [],
  category: apiProduct.category || '',
  hasVariants: apiProduct.hasVariants || false,
  variants: (apiProduct.variants || []).map(v => ({
    id: v._key,
    option: v.name,
    priceInCents: v.price || apiProduct.basePrice || 0
  }))
})

export function CategoryGridSectionComponent({ 
  isPreview = false,
  siteId,
  // primaryColor,
  // secondaryColor,
  ...section 
}: CategoryGridSectionProps) {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    if (!isPreview && siteId) {
      loadData()
    }
  }, [isPreview, siteId, section.categorySlug])

  const loadData = async () => {
    if (!siteId) return
    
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
      
      // Load all categories for navigation
      const allCategories = await builderAPI.getProductCategories(siteId)
      if (Array.isArray(allCategories)) {
        setCategories(allCategories)
      } else {
        console.error('Expected array from getProductCategories, got:', allCategories)
        setCategories([])
      }
      
    } catch (error) {
      console.error('Error loading category data:', error)
      // Fallback to empty arrays on error
      setProducts([])
      setCategories([])
    }
  }

  const category = {
    name: section.categoryName,
    slug: section.categorySlug,
    description: section.categoryDescription
  }

  // Use mock data for preview mode or when no real data is available
  const displayProducts = isPreview || products.length === 0 ? mockProducts : products
  const displayCategories = isPreview || categories.length === 0 ? mockCategories : categories

  return (
    <CategoryGrid
      category={category}
      products={displayProducts}
      availableCategories={displayCategories}
      showBreadcrumb={section.showBreadcrumb}
      showCategoryNavigation={section.showCategoryNavigation}
      gridCols={section.gridCols}
      currentCategorySlug={section.categorySlug}
    />
  )
} 