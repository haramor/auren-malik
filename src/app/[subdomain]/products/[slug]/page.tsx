'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { builderAPI, Product } from '@/lib/api'
import { ProductDetailsSectionComponent } from '@/builder/components/product-details-section'
import { Section as SectionComponent } from '@/builder/components/section'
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
  const [headerSection, setHeaderSection] = useState<any>(null)
  const [footerSection, setFooterSection] = useState<any>(null)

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
      
      // Extract header and footer sections from the site's pages
      const allSections = siteData.pages?.flatMap((page: any) => page.sections || []) || []
      const headerSec = allSections.find((section: any) => section._type === 'header')
      const footerSec = allSections.find((section: any) => section._type === 'footer')
      
      setHeaderSection(headerSec)
      setFooterSection(footerSec)
      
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
    <div className="min-h-screen bg-white" style={{ '--primary-color': site.primaryColor, '--secondary-color': site.secondaryColor } as any}>
      {/* Dynamic Header - Use site's configured header section if available */}
      {headerSection ? (
        <SectionComponent
          section={headerSection}
          isPreview={true}
          primaryColor={site.primaryColor}
          secondaryColor={site.secondaryColor}
          siteId={site._id}
        />
      ) : (
        /* Fallback header if no header section is configured */
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <img
                  src={site.logo?.asset?.url || '/next.svg'}
                  alt={site.title}
                  className="h-8 w-auto"
                />
                <span className="ml-2 text-xl font-semibold" style={{ color: site.primaryColor }}>
                  {site.title}
                </span>
              </div>
              <nav className="flex space-x-4">
                <a href={`/${site.subdomain}`} className="text-gray-600 hover:text-gray-900">
                  Home
                </a>
                <a href={`/${site.subdomain}/products`} className="text-gray-600 hover:text-gray-900">
                  Products
                </a>
              </nav>
            </div>
          </div>
        </header>
      )}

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

      {/* Dynamic Footer - Use site's configured footer section if available */}
      {footerSection ? (
        <SectionComponent
          section={footerSection}
          isPreview={true}
          primaryColor={site.primaryColor}
          secondaryColor={site.secondaryColor}
          siteId={site._id}
        />
      ) : (
        /* Fallback footer if no footer section is configured */
        <footer className="bg-gray-50 border-t">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center">
              <p className="text-sm text-gray-600">
                © 2024 {site.title}. Powered by Ave.
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
} 