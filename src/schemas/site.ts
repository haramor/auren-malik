interface ValidationRule {
    required(): ValidationRule;
}

const siteSchema = {
    name: 'site',
    type: 'document',
    title: 'Site',
    fields: [
        {
            name: 'userId',
            type: 'string',
            title: 'User ID',
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'subdomain',
            type: 'string',
            title: 'Subdomain',
            validation: (rule: ValidationRule) => rule.required()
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
                    { title: 'Fitness Store', value: 'fitness' },
                    { title: 'Performance', value: 'performance' },
                    { title: 'Tavi', value: 'tavi' },
                    { title: 'Minimalist', value: 'minimalist' },
                    { title: 'Drinks & Beverages', value: 'drinks' },
                    { title: 'Basalt', value: 'basalt' },
                    { title: 'AUE SOBOL', value: 'aue-sobol' },
                    { title: 'Portfolio', value: 'portfolio' },
                    { title: 'Business Services', value: 'business' },
                    { title: 'Blog', value: 'blog' }
                ]
            },
            validation: (rule: ValidationRule) => rule.required()
        },
        {
            name: 'title',
            type: 'string',
            title: 'Site Title',
            validation: (rule: ValidationRule) => rule.required()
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
};

export default siteSchema; 