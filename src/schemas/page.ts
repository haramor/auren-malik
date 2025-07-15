interface ValidationRule {
  required(): ValidationRule;
}

const pageSchema = {
    name: 'page',
    type: 'document',
    title: 'Page',
    fields: [
        {
            name: 'title',
            type: 'string',
            title: 'Page Title',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'slug',
            type: 'slug',
            title: 'Slug',
            options: {
                source: 'title',
                maxLength: 96
            },
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'description',
            type: 'text',
            title: 'Page Description'
        },
        {
            name: 'sections',
            type: 'array',
            title: 'Page Sections',
            of: [
                { type: 'hero' },
                { type: 'about' },
                { type: 'services' },
                { type: 'portfolio' },
                { type: 'testimonials' },
                { type: 'contact' },
                { type: 'blog' },
                { type: 'custom' },
                { type: 'ecommerceHero' },
            ]
        },
        {
            name: 'seoTitle',
            type: 'string',
            title: 'SEO Title'
        },
        {
            name: 'seoDescription',
            type: 'text',
            title: 'SEO Description'
        },
        {
            name: 'isHomePage',
            type: 'boolean',
            title: 'Is Home Page',
            initialValue: false
        }
    ]
}

export default pageSchema; 