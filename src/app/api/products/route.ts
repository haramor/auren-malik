import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { 
    cacheProduct,
    invalidateProductCache,
    invalidateSiteCache,
    getOrSetCached,
    CACHE_TTL
} from '@/lib/cache'

type WhereClause = {
    siteId?: string;
    category?: string;
    featured?: boolean;
    available?: boolean;
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const siteId = searchParams.get('siteId')
        const category = searchParams.get('category')
        const featured = searchParams.get('featured') === 'true'
        const available = searchParams.get('available')
        const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined

        console.log('🔍 API GET /api/products:', { siteId, category, featured, available, limit })

        // Create cache key based on query parameters
        const cacheKey = `products:${JSON.stringify({ siteId, category, featured, available, limit })}`
        
        // Try to get from cache first
        const products = await getOrSetCached(
            cacheKey,
            async () => {
                // Build where clause
                const whereClause: WhereClause = {}
                
                if (siteId) {
                    whereClause.siteId = siteId
                }
                
                if (category) {
                    whereClause.category = category
                }
                
                if (featured) {
                    whereClause.featured = featured
                }
                
                if (available !== null) {
                    whereClause.available = available === 'true'
                }

                // Fetch products from database
                const dbProducts = await db.product.findMany({
                    where: whereClause,
                    include: {
                        site: {
                            select: { subdomain: true, title: true }
                        }
                    },
                    orderBy: { createdAt: 'desc' },
                    take: limit
                })

                console.log('✅ Products fetched from DB:', dbProducts.length)
                return dbProducts
            },
            {
                ttl: CACHE_TTL.PRODUCT_LIST
            }
        )

        console.log('✅ Products returned (cached or fresh):', products.length)
        return NextResponse.json(products)

    } catch (error) {
        console.error('GET /api/products error:', error)
        return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const {
            siteId,
            title,
            slug,
            shortDescription,
            description,
            basePrice,
            price, // legacy field
            images,
            category,
            sku,
            available,
            inventory,
            hasVariants,
            variants,
            variantDimensions,
            specifications,
            featured,
            tags,
            seoTitle,
            seoDescription
        } = body

        console.log('🔍 API POST /api/products:', { siteId, title, slug, basePrice, price })

        // Validate required fields
        if (!siteId || !title || !slug) {
            return NextResponse.json({ error: 'Missing required fields: siteId, title, slug' }, { status: 400 })
        }

        // Verify site ownership
        const site = await db.site.findFirst({
            where: { 
                id: siteId,
                userId: session.user.id
            }
        })

        if (!site) {
            return NextResponse.json({ error: 'Site not found or access denied' }, { status: 404 })
        }

        // Check if product with same slug already exists for this site
        const existingProduct = await db.product.findFirst({
            where: { 
                siteId: siteId,
                slug: slug
            }
        })

        if (existingProduct) {
            return NextResponse.json({ error: 'Product with this slug already exists' }, { status: 409 })
        }

        // Create product
        const product = await db.product.create({
            data: {
                siteId: siteId,
                title,
                slug,
                shortDescription: shortDescription || '',
                description: description || '',
                basePrice: basePrice || price || 0,
                images: images || [],
                category: category || 'other',
                sku: sku || '',
                available: available !== false,
                inventory: inventory,
                hasVariants: hasVariants || false,
                variants: hasVariants ? (variants || []) : [],
                variantDimensions: hasVariants ? (variantDimensions || []) : [],
                specifications: specifications,
                featured: featured || false,
                tags: tags,
                seoTitle: seoTitle || title,
                seoDescription: seoDescription || description || '',
            }
        })

        // Cache the new product and invalidate product list cache
        await cacheProduct(product.id, product)
        await invalidateSiteCache(siteId) // This will invalidate product lists for the site

        console.log('✅ Product created:', product.id)
        return NextResponse.json(product)

    } catch (error) {
        console.error('POST /api/products error:', error)
        return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { id, ...updateData } = body

        console.log('🔍 API PUT /api/products:', { id, keys: Object.keys(updateData) })

        if (!id) {
            return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
        }

        // Define valid fields that can be updated for Product model
        const validProductFields = [
            'title', 'slug', 'shortDescription', 'description', 'basePrice', 
            'images', 'category', 'sku', 'available', 'inventory', 
            'hasVariants', 'variantDimensions', 'variants', 'specifications', 
            'featured', 'tags', 'seoTitle', 'seoDescription'
        ]

        // Filter updateData to only include valid Product fields
        const filteredUpdateData = Object.keys(updateData)
            .filter(key => validProductFields.includes(key))
            .reduce((obj: any, key) => {
                obj[key] = updateData[key]
                return obj
            }, {})

        // Log filtered out fields for debugging
        const filteredOutFields = Object.keys(updateData).filter(key => !validProductFields.includes(key))
        if (filteredOutFields.length > 0) {
            console.log('🔍 Filtered out invalid Product fields:', filteredOutFields)
        }

        // Verify product ownership
        const product = await db.product.findFirst({
            where: { 
                id: id,
                site: { userId: session.user.id }
            }
        })

        if (!product) {
            return NextResponse.json({ error: 'Product not found or access denied' }, { status: 404 })
        }

        // Update product
        const updatedProduct = await db.product.update({
            where: { id: id },
            data: filteredUpdateData
        })

        // Invalidate product cache and site cache
        await invalidateProductCache(id, product.siteId)
        await invalidateSiteCache(product.siteId)

        console.log('✅ Product updated:', updatedProduct.id)
        return NextResponse.json(updatedProduct)

    } catch (error) {
        console.error('PUT /api/products error:', error)
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        console.log('🔍 API DELETE /api/products:', { id })

        if (!id) {
            return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
        }

        // Verify product ownership
        const product = await db.product.findFirst({
            where: { 
                id: id,
                site: { userId: session.user.id }
            }
        })

        if (!product) {
            return NextResponse.json({ error: 'Product not found or access denied' }, { status: 404 })
        }

        // Delete product
        await db.product.delete({
            where: { id: id }
        })

        // Invalidate product cache and site cache
        await invalidateProductCache(id, product.siteId)
        await invalidateSiteCache(product.siteId)

        console.log('✅ Product deleted:', id)
        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('DELETE /api/products error:', error)
        return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
    }
} 