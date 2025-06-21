'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { builderAPI, Product } from '@/lib/api'
import { ProductDetailsSectionComponent } from '@/builder/components/product-details-section'
import Header from '@/builder/components/header'
// import { formatPrice } from '@/lib/utils'

interface ProductPageProps {
  params: Promise<{
    subdomain: string
    slug: string
  }>
}

export default function ProductPage({ params }: ProductPageProps) {
  const { subdomain, slug } = use(params)
  const router = useRouter()
  
  const [product, setProduct] = useState<Product | null>(null)
  const [site, setSite] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [subdomain, slug])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // First, get the site data by subdomain
      const siteData = await builderAPI.getSiteBySubdomain(subdomain)
      setSite(siteData)
      
      // Then get all products for this site and find the one with matching slug
      const products = await builderAPI.getProducts(siteData._id)
      const foundProduct = products.find(p => p.slug.current === slug)
      
      if (!foundProduct) {
        setError('Product not found')
        return
      }
      
      setProduct(foundProduct)
      
    } catch (err) {
      console.error('Error loading product:', err)
      setError('Failed to load product')
    } finally {
      setLoading(false)
    }
  }

//   const handleAddToCart = (item: any) => {
//     console.log('Adding to cart:', item)
//     // Here you would integrate with your cart system
//     // For now, just show an alert
//     alert(`Added ${item.productName} to cart!`)
//   }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading product...</p>
        </div>
      </div>
    )
  }

  if (error || !product || !site) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error || 'The product you are looking for does not exist.'}
          </p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  // Convert API product to component format
//   const componentProduct = {
//     id: product._id,
//     name: product.title,
//     description: product.description,
//     priceInCents: product.price,
//     sku: product.sku,
//     images: product.images || [],
//     category: product.category,
//     hasVariants: product.hasVariants,
//     variants: product.variants?.map(v => ({
//       id: v.id,
//       option: v.option,
//       priceInCents: v.price || product.price,
//       sku: v.sku,
//       imageSrc: null,
//       imageIndex: null
//     })) || [],
//     variantName: product.variantName
//   }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <Header
        logo={{
          src: site.logo?.asset?.url || '/cluelyBlack.png',
          alt: site.title,
          width: 110,
          height: 110
        }}
        showSearch={true}
        showWishlist={true}
        showCart={true}
        isSticky={true}
        isPreview={false}
        siteId={site._id}
        externalLinks={[]}
        primaryColor={site.primaryColor}
        secondaryColor={site.secondaryColor}
      />

      {/* Product Details */}
      <ProductDetailsSectionComponent
        _type="productDetails"
        _key="productDetails"
        productId={product._id}
        showQuantitySelector={true}
        showWishlistButton={true}
        showToastNotifications={true}
        enableCartRedirect={false}
        isPreview={false}
        primaryColor={site.primaryColor}
        secondaryColor={site.secondaryColor}
      />

      {/* Simple Footer */}
      <footer className="bg-gray-50 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-sm text-gray-600">
              © 2024 {site.title}. Powered by Ave.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
} 