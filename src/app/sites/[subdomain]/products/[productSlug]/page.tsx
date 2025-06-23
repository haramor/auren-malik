'use client'

import { useEffect, use, useState } from 'react'
import { builderAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
// import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Heart, ShoppingCart, ArrowLeft} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

interface ProductPageProps {
  params: Promise<{
    subdomain: string
    productSlug: string
  }>
}

export default function ProductPage({ params }: ProductPageProps) {
  const { subdomain, productSlug } = use(params)
  const [site, setSite] = useState<any>(null)
  const [product, setProduct] = useState<any>(null)
  const [selectedVariant, setSelectedVariant] = useState<any>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const siteData = await builderAPI.getSiteBySubdomain(subdomain)
        
        if (!siteData.isPublished) {
          setError('Site not published')
          return
        }
        
        setSite(siteData)
        
        // Find the product by slug
        const targetProduct = siteData.products?.find((p: any) => 
          (typeof p.slug === 'string' ? p.slug : p.slug?.current) === productSlug ||
          p._id === productSlug
        )
        
        if (!targetProduct) {
          setError('Product not found')
          return
        }
        
        setProduct(targetProduct)
        
        // Set default variant if product has variants
        if (targetProduct.hasVariants && targetProduct.variants?.length > 0) {
          setSelectedVariant(targetProduct.variants[0])
        }
      } catch (error) {
        console.error('Failed to load product:', error)
        setError('Product not found')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [subdomain, productSlug])

  const formatPrice = (priceInCents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(priceInCents / 100)
  }

  const getCurrentPrice = () => {
    if (selectedVariant && selectedVariant.price) {
      return selectedVariant.price
    }
    return product?.basePrice || product?.price || 0
  }

  const addToCart = () => {
    // TODO: Implement cart functionality
    console.log('Adding to cart:', {
      product: product._id,
      variant: selectedVariant?._key,
      quantity
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading product...</p>
        </div>
      </div>
    )
  }

  if (error || !site || !product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <p className="text-gray-600 mb-4">{error || 'This product is not available.'}</p>
          <Link href={`/sites/${subdomain}`}>
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Store
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen"
      style={{ 
        '--primary-color': site.primaryColor, 
        '--secondary-color': site.secondaryColor,
        backgroundColor: site.productPageSettings?.backgroundColor || '#ffffff'
      } as any}
    >
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href={`/sites/${subdomain}`} className="text-lg font-semibold">
              {site.title}
            </Link>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm">
                <Heart className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm">
                <ShoppingCart className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center space-x-2 text-sm">
          <Link href={`/sites/${subdomain}`} className="text-gray-500 hover:text-gray-700">
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <Link href={`/sites/${subdomain}/products`} className="text-gray-500 hover:text-gray-700">
            Products
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900">{product.title}</span>
        </div>
      </nav>

      {/* Product Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={product.images[0].src || '/api/placeholder/600/600'}
                  alt={product.images[0].alt || product.title}
                  width={600}
                  height={600}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <span className="text-6xl text-gray-400">📦</span>
                </div>
              )}
            </div>
            
            {/* Additional Images */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.slice(1, 5).map((image: any, index: number) => (
                  <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer">
                    <Image
                      src={image.src || '/api/placeholder/150/150'}
                      alt={image.alt || `${product.title} ${index + 2}`}
                      width={150}
                      height={150}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {product.title}
              </h1>
              
              {product.category && (
                <Badge variant="secondary" className="mb-4">
                  {product.category}
                </Badge>
              )}
              
              <div className="flex items-center gap-4 mb-4">
                <span className="text-3xl font-bold text-gray-900">
                  {formatPrice(getCurrentPrice() * 100)}
                </span>
                {product.basePrice && selectedVariant?.price && selectedVariant.price !== product.basePrice && (
                  <span className="text-lg text-gray-500 line-through">
                    {formatPrice(product.basePrice * 100)}
                  </span>
                )}
              </div>
            </div>

            {/* Variants */}
            {product.hasVariants && product.variants && product.variants.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3">{product.variantName || 'Options'}</h3>
                <div className="grid grid-cols-3 gap-3">
                  {product.variants.map((variant: any) => (
                    <button
                      key={variant._key}
                      onClick={() => setSelectedVariant(variant)}
                      className={`p-3 border rounded-lg text-center transition-colors ${
                        selectedVariant?._key === variant._key
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium">{variant.name}</div>
                      {variant.price && variant.price !== product.basePrice && (
                        <div className="text-sm text-gray-600">
                          {formatPrice(variant.price * 100)}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="block text-lg font-medium mb-3">Quantity</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50"
                >
                  -
                </button>
                <span className="w-16 text-center text-lg font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Button 
                onClick={addToCart}
                className="w-full h-12 text-lg"
                style={{ backgroundColor: site.primaryColor }}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart - {formatPrice(getCurrentPrice() * quantity * 100)}
              </Button>
              
              <Button variant="outline" className="w-full h-12">
                <Heart className="w-5 h-5 mr-2" />
                Add to Wishlist
              </Button>
            </div>

            {/* Product Description */}
            {product.description && (
              <div>
                <h3 className="text-lg font-medium mb-3">Description</h3>
                <div className="prose prose-sm max-w-none text-gray-600">
                  {product.description}
                </div>
              </div>
            )}

            {/* Specifications */}
            {product.specifications && product.specifications.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-3">Specifications</h3>
                <div className="space-y-2">
                  {product.specifications.map((spec: any) => (
                    <div key={spec._key} className="flex justify-between py-2 border-b border-gray-100">
                      <span className="font-medium">{spec.name}</span>
                      <span className="text-gray-600">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-sm opacity-75">
            Powered by <a href="https://getelevyn.com" className="hover:underline">Elevyn</a>
          </p>
        </div>
      </footer>
    </div>
  )
} 