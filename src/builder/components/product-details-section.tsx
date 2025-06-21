"use client";

import { ProductDetailsSection } from '@/types/builder'
import ProductDetails from './product-details'

interface ProductDetailsSectionProps extends ProductDetailsSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

// Mock product data for the builder preview
const mockProduct = {
  id: '1',
  name: 'Developer T-Shirt',
  description: 'Comfortable cotton t-shirt perfect for long coding sessions. Made with premium materials and designed for developers who appreciate quality.',
  priceInCents: 2999,
  sku: 'DEV-TSHIRT-001',
  images: [
    { src: '/api/placeholder/600/600', altText: 'Developer T-Shirt Front' },
    { src: '/api/placeholder/600/600', altText: 'Developer T-Shirt Back' },
    { src: '/api/placeholder/600/600', altText: 'Developer T-Shirt Detail' }
  ],
  category: 'apparel',
  hasVariants: true,
  variants: [
    { 
      id: '1a', 
      option: 'Small', 
      priceInCents: 2999, 
      sku: 'DEV-TSHIRT-001-S',
      imageSrc: null,
      imageIndex: 0
    },
    { 
      id: '1b', 
      option: 'Medium', 
      priceInCents: 2999, 
      sku: 'DEV-TSHIRT-001-M',
      imageSrc: null,
      imageIndex: 0
    },
    { 
      id: '1c', 
      option: 'Large', 
      priceInCents: 3299, 
      sku: 'DEV-TSHIRT-001-L',
      imageSrc: null,
      imageIndex: 1
    },
    { 
      id: '1d', 
      option: 'X-Large', 
      priceInCents: 3299, 
      sku: 'DEV-TSHIRT-001-XL',
      imageSrc: null,
      imageIndex: 1
    }
  ],
  variantName: 'Size',
  variantOptions: ['Small', 'Medium', 'Large', 'X-Large']
}

export function ProductDetailsSectionComponent({ 
  isPreview = false,
  // primaryColor,
  // secondaryColor,
  ...section 
}: ProductDetailsSectionProps) {
  const handleAddToCart = (item: any) => {
    console.log('Builder preview - Add to cart:', item)
    // In builder preview, just log the action
  }

  return (
    <ProductDetails
      product={mockProduct}
      onAddToCart={isPreview ? handleAddToCart : undefined}
      showQuantitySelector={section.showQuantitySelector}
      showWishlistButton={section.showWishlistButton}
      showToastNotifications={section.showToastNotifications}
      enableCartRedirect={section.enableCartRedirect}
      className=""
    />
  )
} 