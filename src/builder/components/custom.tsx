import { CustomSection } from '@/types/builder'

interface CustomProps extends CustomSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Custom({ 
  title, 
  content,
  backgroundColor,
  textColor,
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor = '#ffffff'
}: CustomProps) {
  const bgColor = backgroundColor || '#ffffff'
  const color = textColor || primaryColor

  return (
    <section 
      className="py-20 px-6"
      style={{ backgroundColor: bgColor }}
    >
      <div className="max-w-4xl mx-auto">
        {title && (
          <h2 
            className="text-4xl md:text-5xl font-bold mb-8 text-center"
            style={{ color }}
          >
            {title}
          </h2>
        )}
        
        {content && content.length > 0 ? (
          <div 
            className="prose prose-lg max-w-none"
            style={{ color }}
          >
            {/* Simple content rendering - in a real app you'd use PortableText */}
            <div>
              {content.map((block: any, index: number) => {
                if (block._type === 'block') {
                  return (
                    <p key={index} className="mb-4">
                      {block.children?.map((child: any) => child.text).join('')}
                    </p>
                  )
                }
                return null
              })}
            </div>
          </div>
        ) : !isPreview ? (
          <div className="text-center py-16">
            <div 
              className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{ backgroundColor: primaryColor + '10' }}
            >
              <span className="text-2xl" style={{ color: primaryColor }}>✏️</span>
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: primaryColor }}>
              Add Custom Content
            </h3>
            <p className="text-gray-600">Create your own section with custom content</p>
          </div>
        ) : null}
      </div>
    </section>
  )
} 