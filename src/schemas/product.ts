// Lightweight type for Sanity validation chain – extends as needed
interface ValidationRule {
  required(): ValidationRule;
  min(n: number): ValidationRule;
  max(n: number): ValidationRule;
  custom<T = unknown>(
    fn: (value: T, context: { document?: Record<string, unknown> }) => true | string
  ): ValidationRule;
}

const productSchema = {
    name: 'product',
    title: 'Product',
    type: 'document',
    fields: [
        {
            name: 'title',
            title: 'Title',
            type: 'string',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: {
                source: 'title',
                maxLength: 96
            },
            validation: (rule: ValidationRule) => rule.required()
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
            validation: (rule: ValidationRule) => rule.min(0).required(),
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
                            validation: (rule: ValidationRule) => rule.required()
                        },
                        {
                            name: 'alt',
                            title: 'Alt Text',
                            type: 'string',
                            validation: (rule: ValidationRule) => rule.required()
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
                        prepare(selection: { [key: string]: unknown }) {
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
            validation: (rule: ValidationRule) => rule.min(1).max(10).required(),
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
            validation: (rule: ValidationRule) => rule.required()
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
                    validation: (rule: ValidationRule) => rule.min(0),
                    hidden: ({ parent }: { parent?: Record<string, unknown> }) => !parent?.trackQuantity,
                    initialValue: 0
                },
                {
                    name: 'lowStockAlert',
                    title: 'Low Stock Alert Threshold',
                    type: 'number',
                    validation: (rule: ValidationRule) => rule.min(0),
                    hidden: ({ parent }: { parent?: Record<string, unknown> }) => !parent?.trackQuantity,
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
            name: 'variantDimensions',
            title: 'Variant Dimensions',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        {
                            name: 'name',
                            title: 'Dimension Name',
                            type: 'string',
                            validation: (rule: ValidationRule) => rule.required(),
                            description: 'e.g., Size, Color, Material'
                        },
                        {
                            name: 'options',
                            title: 'Available Options',
                            type: 'array',
                            of: [{ type: 'string' }],
                            validation: (rule: ValidationRule) => rule.min(1).required(),
                            description: 'e.g., Small, Medium, Large or Red, Blue, Green'
                        }
                    ],
                    preview: {
                        select: {
                            name: 'name',
                            options: 'options'
                        },
                        prepare({ name, options }: { name?: string; options?: string[] }) {
                            return {
                                title: name,
                                subtitle: options ? options.join(', ') : 'No options'
                            }
                        }
                    }
                }
            ],
            hidden: ({ document }: { document?: Record<string, unknown> }) => !document?.hasVariants,
            validation: (rule: ValidationRule) => rule.custom<unknown[]>((dimensions, context) => {
                const hasVariants = context.document?.hasVariants
                if (hasVariants && (!dimensions || dimensions.length === 0)) {
                    return 'At least one variant dimension is required when product has variants'
                }
                return true
            }),
            description: 'Define the different types of variants (e.g., Size and Color)'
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
                            validation: (rule: ValidationRule) => rule.required(),
                            description: 'e.g., Small-Red, Medium-Blue'
                        },
                        {
                            name: 'dimensions',
                            title: 'Variant Dimensions',
                            type: 'object',
                            description: 'The specific values for each dimension (e.g., size: "Small", color: "Red")'
                        },
                        {
                            name: 'price',
                            title: 'Price (in cents)',
                            type: 'number',
                            validation: (rule: ValidationRule) => rule.min(0),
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
                            name: 'images',
                            title: 'Variant Images',
                            type: 'array',
                            of: [
                                {
                                    type: 'object',
                                    fields: [
                                        {
                                            name: 'src',
                                            title: 'Image URL',
                                            type: 'url',
                                            validation: (rule: ValidationRule) => rule.required()
                                        },
                                        {
                                            name: 'alt',
                                            title: 'Alt Text',
                                            type: 'string',
                                            validation: (rule: ValidationRule) => rule.required()
                                        }
                                    ]
                                }
                            ],
                            description: 'Specific images for this variant (optional)'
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
                                    validation: (rule: ValidationRule) => rule.min(0),
                                    initialValue: 0
                                },
                                {
                                    name: 'lowStockAlert',
                                    title: 'Low Stock Alert',
                                    type: 'number',
                                    validation: (rule: ValidationRule) => rule.min(0),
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
                        prepare({ name, price, available }: { name?: string; price?: number; available?: boolean }) {
                            return {
                                title: name,
                                subtitle: `${price ? `$${(price / 100).toFixed(2)}` : 'Base price'} - ${available ? 'Available' : 'Unavailable'}`
                            }
                        }
                    }
                }
            ],
            hidden: ({ document }: { document?: Record<string, unknown> }) => !document?.hasVariants,
            validation: (rule: ValidationRule) => rule.custom<unknown[]>((variants, context) => {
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
                            validation: (rule: ValidationRule) => rule.required()
                        },
                        {
                            name: 'value',
                            title: 'Value',
                            type: 'string',
                            validation: (rule: ValidationRule) => rule.required()
                        }
                    ],
                    preview: {
                        select: {
                            name: 'name',
                            value: 'value'
                        },
                        prepare({ name, value }: { name?: string; value?: string }) {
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
            validation: (rule: ValidationRule) => rule.required()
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
            validation: (rule: ValidationRule) => rule.max(60),
            description: 'Optimized title for search engines (max 60 characters)'
        },
        {
            name: 'seoDescription',
            title: 'SEO Description',
            type: 'text',
            validation: (rule: ValidationRule) => rule.max(160),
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
        prepare(selection: { title?: string; media?: unknown; price?: number; category?: string; available?: boolean }) {
            const { title, media, price, category, available } = selection
            return {
                title: `${title} ${!available ? '(Unavailable)' : ''}`,
                media,
                subtitle: `${category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Uncategorized'} • ${price ? `$${(price / 100).toFixed(2)}` : 'No price set'}`
            }
        }
    }
}

export default productSchema; 