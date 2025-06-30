export default {
    name: 'site',
    type: 'document',
    title: 'Site',
    fields: [
        {
            name: 'userId',
            type: 'string',
            title: 'User ID',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'subdomain',
            type: 'string',
            title: 'Subdomain',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'template',
            type: 'string',
            title: 'Template',
            options: {
                list: [
                    { title: 'E-commerce (Generic)', value: 'ecomm' },
                    { title: 'Fashion Store', value: 'fashion' },
                    { title: 'Beauty & Wellness', value: 'skincare' },
                    { title: 'Portfolio', value: 'portfolio' },
                    { title: 'Business Services', value: 'business' },
                    { title: 'Blog', value: 'blog' }
                ]
            },
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'title',
            type: 'string',
            title: 'Site Title',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'description',
            type: 'text',
            title: 'Site Description'
        },
        {
            name: 'logo',
            type: 'object',
            title: 'Logo',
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
                }
            ]
        },
        {
            name: 'primaryColor',
            type: 'string',
            title: 'Primary Color',
            initialValue: '#000000'
        },
        {
            name: 'secondaryColor',
            type: 'string',
            title: 'Secondary Color',
            initialValue: '#ffffff'
        },
        {
            name: 'pages',
            type: 'array',
            title: 'Pages',
            of: [{ type: 'reference', to: [{ type: 'page' }] }]
        },
        {
            name: 'isPublished',
            type: 'boolean',
            title: 'Published',
            initialValue: false
        },
        {
            name: 'customDomain',
            type: 'string',
            title: 'Custom Domain'
        }
    ]
} 