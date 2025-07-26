import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q')?.trim()
        const siteId = searchParams.get('siteId')
        const subdomain = searchParams.get('subdomain')
        const category = searchParams.get('category')
        const minPrice = searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : undefined
        const maxPrice = searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : undefined
        const featured = searchParams.get('featured') === 'true'
        const available = searchParams.get('available') !== 'false' // Default to true
        const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50
        const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0
        const sortBy = searchParams.get('sortBy') || 'relevance' // relevance, price_asc, price_desc, newest, oldest
        const tags = searchParams.get('tags')?.split(',').filter(Boolean)

        // Build where clause
        const whereClause: Prisma.ProductWhereInput = {
            available: available
        }

        // Site filtering
        if (siteId) {
            whereClause.siteId = siteId
        } else if (subdomain) {
            whereClause.site = {
                subdomain: subdomain
            }
        }

        // Category filtering
        if (category && category !== 'all') {
            whereClause.category = category
        }

        // Price filtering
        if (minPrice !== undefined || maxPrice !== undefined) {
            whereClause.basePrice = {}
            if (minPrice !== undefined) {
                whereClause.basePrice.gte = minPrice
            }
            if (maxPrice !== undefined) {
                whereClause.basePrice.lte = maxPrice
            }
        }

        // Featured filtering
        if (featured) {
            whereClause.featured = true
        }

        // Tags filtering
        if (tags && tags.length > 0) {
            whereClause.tags = {
                path: ['$'],
                array_contains: tags
            }
        }

        // Text search
        if (query) {
            whereClause.OR = [
                {
                    title: {
                        contains: query,
                        mode: 'insensitive'
                    }
                },
                {
                    description: {
                        contains: query,
                        mode: 'insensitive'
                    }
                },
                {
                    shortDescription: {
                        contains: query,
                        mode: 'insensitive'
                    }
                },
                {
                    sku: {
                        contains: query,
                        mode: 'insensitive'
                    }
                },
                {
                    tags: {
                        path: ['$'],
                        array_contains: [query]
                    }
                }
            ]
        }

        // Build order by clause
        let orderBy: Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[] = {}
        switch (sortBy) {
            case 'price_asc':
                orderBy.basePrice = 'asc'
                break
            case 'price_desc':
                orderBy.basePrice = 'desc'
                break
            case 'newest':
                orderBy.createdAt = 'desc'
                break
            case 'oldest':
                orderBy.createdAt = 'asc'
                break
            case 'relevance':
            default:
                // For relevance, we'll order by featured first, then by creation date
                orderBy = [
                    { featured: 'desc' },
                    { createdAt: 'desc' }
                ]
                break
        }

        // Fetch products with pagination
        const products = await db.product.findMany({
            where: whereClause,
            include: {
                site: {
                    select: { 
                        subdomain: true, 
                        title: true,
                        id: true
                    }
                }
            },
            orderBy: orderBy,
            take: limit,
            skip: offset
        })

        // Get total count for pagination
        const totalCount = await db.product.count({
            where: whereClause
        })

        // Calculate pagination info
        const totalPages = Math.ceil(totalCount / limit)
        const currentPage = Math.floor(offset / limit) + 1

        // Get category counts for filtering
        const categoryCounts = await db.product.groupBy({
            by: ['category'],
            where: whereClause,
            _count: {
                category: true
            }
        })

        // Get price range for filtering
        const priceRange = await db.product.aggregate({
            where: whereClause,
            _min: {
                basePrice: true
            },
            _max: {
                basePrice: true
            }
        })

        return NextResponse.json({
            products,
            pagination: {
                total: totalCount,
                totalPages,
                currentPage,
                limit,
                offset,
                hasNext: currentPage < totalPages,
                hasPrev: currentPage > 1
            },
            filters: {
                categories: categoryCounts.map(cat => ({
                    name: cat.category,
                    count: cat._count?.category || 0
                })),
                priceRange: {
                    min: priceRange._min?.basePrice || 0,
                    max: priceRange._max?.basePrice || 0
                }
            },
            query: query || '',
            searchParams: {
                siteId,
                subdomain,
                category,
                minPrice,
                maxPrice,
                featured,
                available,
                sortBy,
                tags
            }
        })

    } catch (error) {
        console.error('GET /api/search error:', error)
        return NextResponse.json({ error: 'Failed to search products' }, { status: 500 })
    }
} 