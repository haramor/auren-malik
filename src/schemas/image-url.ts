// Minimal validation rule interface for Sanity schemas
interface ValidationRule {
  required(): ValidationRule;
}

const imageUrlSchema = {
    name: 'imageUrl',
    title: 'Image URL',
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
        prepare(selection: { imageUrl?: string; title?: string }) {
            const { imageUrl, title } = selection
            return {
                title: title || 'Image',
                subtitle: imageUrl,
                media: imageUrl ? { url: imageUrl } : undefined
            }
        }
    }
}

export default imageUrlSchema; 