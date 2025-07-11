import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { serverSanityClient } from '@/lib/sanity'
import { v4 as uuidv4 } from 'uuid'
// import { normalizePriceToCents } from '@/lib/utils'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const siteId = searchParams.get('siteId')
        const productId = searchParams.get('productId')
        const category = searchParams.get('category')
        const featured = searchParams.get('featured')

        if (productId) {
            // Get specific product (no auth required)
            const product = await serverSanityClient.fetch(
                `*[_type == "product" && _id == $productId][0] {
          _id,
          title,
          slug,
          shortDescription,
          description,
          basePrice,
          "images": images[]{
            src,
            alt,
            caption
          },
          category,
          sku,
          available,
          hasVariants,
          variants,
          variantDimensions,
          siteId,
          featured,
          seoTitle,
          seoDescription,
          _createdAt,
          _updatedAt
        }`,
                { productId }
            )

            if (!product) {
                return NextResponse.json({ error: 'Product not found' }, { status: 404 })
            }

            return NextResponse.json(product)
        }

        if (siteId) {
            // Get products for a specific site (no auth required)
            let query = `*[_type == "product" && references($siteId)]`
            const params: Record<string, string> = { siteId }

            if (category && category !== 'all') {
                query += ` && category == $category`
                params.category = category
            }

            if (featured === 'true') {
                query += ` && featured == true`
            }

            query += ` | order(_createdAt desc) {
        _id,
        title,
        slug,
        shortDescription,
        description,
        basePrice,
        "images": images[]{
          src,
          alt,
          caption
        },
        category,
        sku,
        available,
        hasVariants,
        variants,
        variantDimensions,
        featured,
        _createdAt,
        _updatedAt
      }`

            const products = await serverSanityClient.fetch(query, params)
            return NextResponse.json(products || [])
        }

        // Only require auth for 'all products for the user' query
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get all products for the user (across all their sites)
        const products = await serverSanityClient.fetch(
            `*[_type == "product" && siteId->userId == $userId] | order(_createdAt desc) {
        _id,
        title,
        slug,
        shortDescription,
        description,
        basePrice,
        "images": images[]{
          src,
          alt,
          caption
        },
        category,
        sku,
        available,
        hasVariants,
        variants,
        variantDimensions,
        featured,
        "siteName": siteId->title,
        _createdAt,
        _updatedAt
      }`,
            { userId: session.user.id }
        )

        return NextResponse.json(products || [])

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
        console.log('🔍 API: Product creation request body:', { price: body.price, basePrice: body.basePrice, title: body.title })
        const { siteId, title, shortDescription, description, price, basePrice, category, sku, available, hasVariants, variants, variantDimensions, images, featured, seoTitle, seoDescription } = body

        // Verify the user owns the site
        const site = await serverSanityClient.fetch(
            `*[_type == "site" && _id == $siteId && userId == $userId][0]`,
            { siteId, userId: session.user.id }
        )

        if (!site) {
            return NextResponse.json({ error: 'Site not found or unauthorized' }, { status: 404 })
        }

        // Generate slug from title
        const slug = title.toLowerCase()
            .replace(/[^a-z0-9 -]/g, '')
            .replace(/\s+/g, '-')
            .trim()

        // API expects cents, so just store as-is
        const productData = {
            _type: 'product',
            _id: uuidv4(),
            title,
            slug: {
                current: slug,
                _type: 'slug'
            },
            shortDescription: shortDescription || '',
            description: description || '',
            basePrice: basePrice || price || 0,
            category: category || 'other',
            sku: sku || '',
            available: available !== false,
            hasVariants: hasVariants || false,
            variants: hasVariants ? (variants || []) : [],
            variantDimensions: hasVariants ? (variantDimensions || []) : [],
            siteId: {
                _type: 'reference',
                _ref: siteId
            },
            featured: featured || false,
            seoTitle: seoTitle || title,
            seoDescription: seoDescription || description || '',
            images: images || []
        }

        const product = await serverSanityClient.create(productData)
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
        const { productId, ...updates } = body

        // Verify the user owns the product through the site
        const product = await serverSanityClient.fetch(
            `*[_type == "product" && _id == $productId && siteId->userId == $userId][0]`,
            { productId, userId: session.user.id }
        )

        if (!product) {
            return NextResponse.json({ error: 'Product not found or unauthorized' }, { status: 404 })
        }

        // If title is being updated, also update the slug
        if (updates.title && updates.title !== product.title) {
            const slug = updates.title.toLowerCase()
                .replace(/[^a-z0-9 -]/g, '')
                .replace(/\s+/g, '-')
                .trim()

            updates.slug = {
                current: slug,
                _type: 'slug'
            }
        }

        const updatedProduct = await serverSanityClient
            .patch(productId)
            .set(updates)
            .commit()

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
        const productId = searchParams.get('productId')

        if (!productId) {
            return NextResponse.json({ error: 'Product ID required' }, { status: 400 })
        }

        // Verify the user owns the product through the site
        const product = await serverSanityClient.fetch(
            `*[_type == "product" && _id == $productId && siteId->userId == $userId][0]`,
            { productId, userId: session.user.id }
        )

        if (!product) {
            return NextResponse.json({ error: 'Product not found or unauthorized' }, { status: 404 })
        }

        await serverSanityClient.delete(productId)
        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('DELETE /api/products error:', error)
        return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
    }
} 