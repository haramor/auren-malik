"use client";

import { CategoryGridSection } from '@/types/builder'
import CategoryGrid from './category-grid'

interface CategoryGridSectionProps extends CategoryGridSection {
  isPreview?: boolean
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

export function CategoryGridSectionComponent({ 
  // isPreview = false,
  // primaryColor,
  // secondaryColor,
  ...section 
}: CategoryGridSectionProps) {
  const category = {
    name: section.categoryName,
    slug: section.categorySlug,
    description: section.categoryDescription
  }

  return (
    <CategoryGrid
      category={category}
      products={mockProducts}
      availableCategories={mockCategories}
      showBreadcrumb={section.showBreadcrumb}
      showCategoryNavigation={section.showCategoryNavigation}
      gridCols={section.gridCols}
      currentCategorySlug={section.categorySlug}
    />
  )
} 