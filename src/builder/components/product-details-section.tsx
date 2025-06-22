"use client";

import { useState, useEffect } from 'react'
import { ProductDetailsSection } from '@/types/builder'
import ProductDetails from './product-details'
import { builderAPI } from '@/lib/api'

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

// Function to convert API product to component format
const convertApiProductToComponentFormat = (apiProduct: any): any => {
  // Handle both basePrice (from Type definition) and price (from API)
  console.log('🔍 Price Debug - Raw API Product:', {
    basePrice: apiProduct.basePrice,
    price: apiProduct.price,
    title: apiProduct.title
  })
  
  const productPrice = apiProduct.basePrice || apiProduct.price || 0
  console.log('🔍 Price Debug - Calculated productPrice:', productPrice, 'type:', typeof productPrice)
  
  const priceInCents = Math.round(productPrice * 100) // Convert dollars to cents
  console.log('🔍 Price Debug - Final priceInCents:', priceInCents, 'isNaN:', isNaN(priceInCents))
  
  return {
    id: apiProduct._id,
    name: apiProduct.title,
    description: apiProduct.description,
    priceInCents: priceInCents,
    sku: apiProduct.sku,
    images: apiProduct.images?.map((img: any) => ({
      src: img.src,
      altText: img.alt || apiProduct.title
    })) || [],
    category: apiProduct.category,
    hasVariants: apiProduct.hasVariants,
    variants: apiProduct.variants?.map((variant: any, index: number) => ({
      id: variant._key || `variant-${index}`,
      option: variant.name,
      priceInCents: variant.price ? Math.round(variant.price * 100) : priceInCents,
      sku: variant.sku,
      imageSrc: null,
      imageIndex: null
    })) || [],
    variantName: apiProduct.variantName || 'Option'
  }
}

export function ProductDetailsSectionComponent({ 
  isPreview = false,
  productId,
  // primaryColor,
  // secondaryColor,
  ...section 
}: ProductDetailsSectionProps) {
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(!isPreview)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isPreview && productId) {
      loadProduct()
    }
  }, [isPreview, productId])

  const loadProduct = async () => {
    if (!productId) {
      setError('No product ID provided')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      console.log('Loading product with ID:', productId)
      const apiProduct = await builderAPI.getProduct(productId)
      console.log('API Product Response:', apiProduct)
      const convertedProduct = convertApiProductToComponentFormat(apiProduct)
      console.log('Converted Product:', convertedProduct)
      setProduct(convertedProduct)
    } catch (err) {
      console.error('Error loading product:', err)
      setError('Failed to load product')
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = (item: any) => {
    if (isPreview) {
      console.log('Builder preview - Add to cart:', item)
      return
    }
    
    console.log('Adding to cart:', item)
    // Here you would integrate with your cart system
    // For now, just show an alert
    alert(`Added ${item.productName} to cart!`)
  }

  // Show loading state
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p>Loading product details...</p>
          </div>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Failed to Load Product</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={loadProduct}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Use real product data or fallback to mock data for preview
  const displayProduct = isPreview ? mockProduct : (product || mockProduct)

  return (
    <ProductDetails
      product={displayProduct}
      onAddToCart={handleAddToCart}
      showQuantitySelector={section.showQuantitySelector}
      showWishlistButton={section.showWishlistButton}
      showToastNotifications={section.showToastNotifications}
      enableCartRedirect={section.enableCartRedirect}
      className=""
    />
  )
} 