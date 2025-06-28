export default {
    name: 'product',
    title: 'Product',
    type: 'document',
    fields: [
        {
            name: 'title',
            title: 'Title',
            type: 'string',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: {
                source: 'title',
                maxLength: 96
            },
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'shortDescription',
            title: 'Short Description',
            type: 'string',
            description: 'Brief description for product cards and previews'
        },
        {
            name: 'description',
            title: 'Full Description',
            type: 'text',
            description: 'Detailed product description for product pages'
        },
        {
            name: 'basePrice',
            title: 'Base Price (in cents)',
            type: 'number',
            validation: (Rule: any) => Rule.min(0).required(),
            description: 'Starting price - will be overridden by variant prices if variants exist'
        },
        {
            name: 'images',
            title: 'Product Images',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        {
                            name: 'src',
                            title: 'Image URL',
                            type: 'url',
                            validation: (Rule: any) => Rule.required()
                        },
                        {
                            name: 'alt',
                            title: 'Alt Text',
                            type: 'string',
                            validation: (Rule: any) => Rule.required()
                        },
                        {
                            name: 'caption',
                            title: 'Caption',
                            type: 'string'
                        }
                    ],
                    preview: {
                        select: {
                            imageUrl: 'src',
                            title: 'alt'
                        },
                        prepare(selection: any) {
                            const { imageUrl, title } = selection
                            return {
                                title: title || 'Image',
                                subtitle: imageUrl,
                                media: imageUrl ? { url: imageUrl } : undefined
                            }
                        }
                    }
                }
            ],
            validation: (Rule: any) => Rule.min(1).max(10).required(),
            description: 'Add multiple product images - first image will be the main image'
        },
        {
            name: 'category',
            title: 'Category',
            type: 'string',
            options: {
                list: [
                    { title: 'Apparel', value: 'apparel' },
                    { title: 'Accessories', value: 'accessories' },
                    { title: 'Electronics', value: 'electronics' },
                    { title: 'Home & Garden', value: 'home-garden' },
                    { title: 'Sports & Fitness', value: 'sports-fitness' },
                    { title: 'Books & Media', value: 'books-media' },
                    { title: 'Art & Crafts', value: 'art-crafts' },
                    { title: 'Beauty & Health', value: 'beauty-health' },
                    { title: 'Toys & Games', value: 'toys-games' },
                    { title: 'Other', value: 'other' }
                ]
            },
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'sku',
            title: 'SKU',
            type: 'string',
            description: 'Stock Keeping Unit - unique product identifier'
        },
        {
            name: 'available',
            title: 'Available',
            type: 'boolean',
            initialValue: true
        },
        {
            name: 'inventory',
            title: 'Inventory Management',
            type: 'object',
            fields: [
                {
                    name: 'trackQuantity',
                    title: 'Track Quantity',
                    type: 'boolean',
                    initialValue: false
                },
                {
                    name: 'quantity',
                    title: 'Stock Quantity',
                    type: 'number',
                    validation: (Rule: any) => Rule.min(0),
                    hidden: ({ parent }: any) => !parent?.trackQuantity,
                    initialValue: 0
                },
                {
                    name: 'lowStockAlert',
                    title: 'Low Stock Alert Threshold',
                    type: 'number',
                    validation: (Rule: any) => Rule.min(0),
                    hidden: ({ parent }: any) => !parent?.trackQuantity,
                    initialValue: 5
                }
            ]
        },
        {
            name: 'hasVariants',
            title: 'Has Variants',
            type: 'boolean',
            initialValue: false
        },
        {
            name: 'variantType',
            title: 'Variant Type',
            type: 'string',
            options: {
                list: [
                    { title: 'Size', value: 'size' },
                    { title: 'Color', value: 'color' },
                    { title: 'Material', value: 'material' },
                    { title: 'Style', value: 'style' },
                    { title: 'Custom', value: 'custom' }
                ]
            },
            hidden: ({ document }: any) => !document?.hasVariants,
            validation: (Rule: any) => Rule.custom((variantType: string, context: any) => {
                const hasVariants = context.document?.hasVariants
                if (hasVariants && !variantType) {
                    return 'Variant type is required when product has variants'
                }
                return true
            })
        },
        {
            name: 'variantName',
            title: 'Custom Variant Name',
            type: 'string',
            hidden: ({ document }: any) => !document?.hasVariants || document?.variantType !== 'custom',
            validation: (Rule: any) => Rule.custom((variantName: string, context: any) => {
                const hasVariants = context.document?.hasVariants
                const variantType = context.document?.variantType
                if (hasVariants && variantType === 'custom' && !variantName) {
                    return 'Custom variant name is required'
                }
                return true
            })
        },
        {
            name: 'variants',
            title: 'Product Variants',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        {
                            name: 'name',
                            title: 'Variant Name',
                            type: 'string',
                            validation: (Rule: any) => Rule.required(),
                            description: 'e.g., Small, Medium, Large or Red, Blue, Green'
                        },
                        {
                            name: 'price',
                            title: 'Price (in cents)',
                            type: 'number',
                            validation: (Rule: any) => Rule.min(0),
                            description: 'Leave empty to use base price'
                        },
                        {
                            name: 'sku',
                            title: 'Variant SKU',
                            type: 'string',
                            description: 'Unique SKU for this variant'
                        },
                        {
                            name: 'available',
                            title: 'Available',
                            type: 'boolean',
                            initialValue: true
                        },
                        {
                            name: 'inventory',
                            title: 'Variant Inventory',
                            type: 'object',
                            fields: [
                                {
                                    name: 'quantity',
                                    title: 'Stock Quantity',
                                    type: 'number',
                                    validation: (Rule: any) => Rule.min(0),
                                    initialValue: 0
                                },
                                {
                                    name: 'lowStockAlert',
                                    title: 'Low Stock Alert',
                                    type: 'number',
                                    validation: (Rule: any) => Rule.min(0),
                                    initialValue: 5
                                }
                            ]
                        }
                    ],
                    preview: {
                        select: {
                            name: 'name',
                            price: 'price',
                            available: 'available'
                        },
                        prepare({ name, price, available }: any) {
                            return {
                                title: name,
                                subtitle: `${price ? `$${(price / 100).toFixed(2)}` : 'Base price'} - ${available ? 'Available' : 'Unavailable'}`
                            }
                        }
                    }
                }
            ],
            hidden: ({ document }: any) => !document?.hasVariants,
            validation: (Rule: any) => Rule.custom((variants: any[], context: any) => {
                const hasVariants = context.document?.hasVariants
                if (hasVariants && (!variants || variants.length === 0)) {
                    return 'At least one variant is required when product has variants'
                }
                return true
            })
        },
        {
            name: 'specifications',
            title: 'Product Specifications',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        {
                            name: 'name',
                            title: 'Specification Name',
                            type: 'string',
                            validation: (Rule: any) => Rule.required()
                        },
                        {
                            name: 'value',
                            title: 'Value',
                            type: 'string',
                            validation: (Rule: any) => Rule.required()
                        }
                    ],
                    preview: {
                        select: {
                            name: 'name',
                            value: 'value'
                        },
                        prepare({ name, value }: any) {
                            return {
                                title: name,
                                subtitle: value
                            }
                        }
                    }
                }
            ],
            description: 'Technical specifications, materials, dimensions, etc.'
        },
        {
            name: 'siteId',
            title: 'Site',
            type: 'reference',
            to: [{ type: 'site' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'featured',
            title: 'Featured Product',
            type: 'boolean',
            initialValue: false
        },
        {
            name: 'tags',
            title: 'Product Tags',
            type: 'array',
            of: [{ type: 'string' }],
            options: {
                layout: 'tags'
            },
            description: 'Add tags for better searchability and organization'
        },
        {
            name: 'seoTitle',
            title: 'SEO Title',
            type: 'string',
            validation: (Rule: any) => Rule.max(60),
            description: 'Optimized title for search engines (max 60 characters)'
        },
        {
            name: 'seoDescription',
            title: 'SEO Description',
            type: 'text',
            validation: (Rule: any) => Rule.max(160),
            description: 'Meta description for search engines (max 160 characters)'
        }
    ],
    preview: {
        select: {
            title: 'title',
            media: 'images.0',
            price: 'basePrice',
            category: 'category',
            available: 'available'
        },
        prepare(selection: any) {
            const { title, media, price, category, available } = selection
            return {
                title: `${title} ${!available ? '(Unavailable)' : ''}`,
                media,
                subtitle: `${category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Uncategorized'} • ${price ? `$${(price / 100).toFixed(2)}` : 'No price set'}`
            }
        }
    }
} 