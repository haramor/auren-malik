interface ValidationRule {
    required(): ValidationRule;
}

// Hero Section
export const hero = {
    name: 'hero',
    type: 'object',
    title: 'Hero Section',
    fields: [
        {
            name: 'headline',
            type: 'string',
            title: 'Headline',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'subheadline',
            type: 'text',
            title: 'Subheadline'
        },
        {
            name: 'backgroundImage',
            type: 'object',
            title: 'Background Image',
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
        },
        {
            name: 'ctaText',
            type: 'string',
            title: 'Call to Action Text'
        },
        {
            name: 'ctaLink',
            type: 'string',
            title: 'Call to Action Link'
        },
        {
            name: 'layout',
            type: 'string',
            title: 'Layout',
            options: {
                list: [
                    { title: 'Center', value: 'center' },
                    { title: 'Left', value: 'left' },
                    { title: 'Right', value: 'right' }
                ]
            },
            initialValue: 'center'
        },
        { name: 'showGlowEffects', type: 'boolean', title: 'Show Glow Effects' },
        { name: 'backgroundColor', type: 'string', title: 'Background Color' },
        { name: 'titleColor', type: 'string', title: 'Title Color' },
        { name: 'subtitleColor', type: 'string', title: 'Subtitle Color' },
        { name: 'descriptionColor', type: 'string', title: 'Description Color' },
    ]
}

// About Section
export const about = {
    name: 'about',
    type: 'object',
    title: 'About Section',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Title',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'content',
            type: 'array',
            title: 'Content',
            of: [{ type: 'block' }]
        },
        {
            name: 'image',
            type: 'object',
            title: 'Image',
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
        },
        {
            name: 'layout',
            type: 'string',
            title: 'Layout',
            options: {
                list: [
                    { title: 'Image Left', value: 'image-left' },
                    { title: 'Image Right', value: 'image-right' },
                    { title: 'Image Top', value: 'image-top' }
                ]
            },
            initialValue: 'image-left'
        }
    ]
}

// Services Section
export const services = {
    name: 'services',
    type: 'object',
    title: 'Services Section',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Title',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'description',
            type: 'text',
            title: 'Description'
        },
        {
            name: 'services',
            type: 'array',
            title: 'Services',
            of: [
                {
                    type: 'object',
                    fields: [
                        { name: 'title', type: 'string', title: 'Service Title' },
                        { name: 'description', type: 'text', title: 'Service Description' },
                        { name: 'icon', type: 'string', title: 'Icon (Lucide icon name)' },
                        { name: 'price', type: 'string', title: 'Price' }
                    ]
                }
            ]
        }
    ]
}

// Portfolio Section
export const portfolio = {
    name: 'portfolio',
    type: 'object',
    title: 'Portfolio Section',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Title',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'description',
            type: 'text',
            title: 'Description'
        },
        {
            name: 'projects',
            type: 'array',
            title: 'Projects',
            of: [
                {
                    type: 'object',
                    fields: [
                        { name: 'title', type: 'string', title: 'Project Title' },
                        { name: 'description', type: 'text', title: 'Project Description' },
                        {
                            name: 'image',
                            type: 'object',
                            title: 'Project Image',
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
                        },
                        { name: 'link', type: 'string', title: 'Project Link' },
                        { name: 'tags', type: 'array', of: [{ type: 'string' }], title: 'Tags' }
                    ]
                }
            ]
        }
    ]
}

// Testimonials Section
export const testimonials = {
    name: 'testimonials',
    type: 'object',
    title: 'Testimonials Section',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Title',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'testimonials',
            type: 'array',
            title: 'Testimonials',
            of: [
                {
                    type: 'object',
                    fields: [
                        { name: 'name', type: 'string', title: 'Client Name' },
                        { name: 'role', type: 'string', title: 'Client Role' },
                        { name: 'company', type: 'string', title: 'Company' },
                        { name: 'testimonial', type: 'text', title: 'Testimonial' },
                        {
                            name: 'avatar',
                            type: 'object',
                            title: 'Avatar',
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
                        },
                        { name: 'rating', type: 'number', title: 'Rating (1-5)' }
                    ]
                }
            ]
        }
    ]
}

// Contact Section
export const contact = {
    name: 'contact',
    type: 'object',
    title: 'Contact Section',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Title',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'description',
            type: 'text',
            title: 'Description'
        },
        {
            name: 'email',
            type: 'string',
            title: 'Email'
        },
        {
            name: 'phone',
            type: 'string',
            title: 'Phone'
        },
        {
            name: 'address',
            type: 'text',
            title: 'Address'
        },
        {
            name: 'showForm',
            type: 'boolean',
            title: 'Show Contact Form',
            initialValue: true
        }
    ]
}

// Custom Section
export const custom = {
    name: 'custom',
    type: 'object',
    title: 'Custom Section',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Title'
        },
        {
            name: 'content',
            type: 'array',
            title: 'Content',
            of: [{ type: 'block' }]
        },
        {
            name: 'backgroundColor',
            type: 'string',
            title: 'Background Color'
        },
        {
            name: 'textColor',
            type: 'string',
            title: 'Text Color'
        }
    ]
}

// Blog Section
export const blog = {
    name: 'blog',
    type: 'object',
    title: 'Blog Section',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Title',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'description',
            type: 'text',
            title: 'Description'
        },
        {
            name: 'posts',
            type: 'array',
            title: 'Featured Posts',
            of: [
                {
                    type: 'object',
                    fields: [
                        { name: 'title', type: 'string', title: 'Post Title' },
                        { name: 'excerpt', type: 'text', title: 'Excerpt' },
                        {
                            name: 'image',
                            type: 'object',
                            title: 'Featured Image',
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
                        },
                        { name: 'date', type: 'datetime', title: 'Publish Date' },
                        { name: 'slug', type: 'string', title: 'Slug' }
                    ]
                }
            ]
        }
    ]
} 