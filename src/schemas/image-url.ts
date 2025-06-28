export const imageUrl = {
    name: 'imageUrl',
    title: 'Image URL',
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

export default imageUrl 