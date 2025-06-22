"use client";

import { useEffect, useState } from 'react'
import { CategoryGridSection } from '@/types/builder'
import CategoryGrid from './category-grid'
import { builderAPI } from '@/lib/api'
import { useProducts } from '@/hooks/useProducts'

interface CategoryGridSectionProps extends CategoryGridSection {
  isPreview?: boolean
  siteId?: string
  primaryColor?: string
  secondaryColor?: string
}

export function CategoryGridSectionComponent({ 
  isPreview = false,
  siteId,
  // primaryColor,
  // secondaryColor,
  ...section 
}: CategoryGridSectionProps) {
  const { products } = useProducts(
    siteId,
    section.selectedProducts,
    isPreview
  )
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    if (!isPreview && siteId) {
      loadCategories()
    }
  }, [isPreview, siteId])

  const loadCategories = async () => {
    if (!siteId) return
    
    try {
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
      setCategories([])
    }
  }

  const category = {
    name: section.categoryName,
    slug: section.categorySlug,
    description: section.categoryDescription
  }

  // Always use fetched data; if none, component will render its empty state.
  const displayProducts = products
  const displayCategories = categories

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