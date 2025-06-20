import { CustomSection } from '@/types/builder'

interface CustomProps extends CustomSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

interface BlockContent {
  _type: string;
  children?: Array<{ text: string }>;
}

export function Custom({ 
  content, 
  backgroundColor,
  isPreview = false,
  primaryColor: _primaryColor = '#000000',
  secondaryColor: _secondaryColor = '#ffffff'
}: CustomProps) {
  return (
    <section 
      className="py-20 px-6"
      style={{ backgroundColor: backgroundColor || 'transparent' }}
    >
      <div className="max-w-6xl mx-auto">
        {content && (
          <div className="prose prose-lg max-w-none">
            {content.map((block: BlockContent, index: number) => {
              if (block._type === 'block') {
                return (
                  <p key={index} className="mb-4 text-lg leading-relaxed">
                    {block.children?.map((child) => child.text).join('')}
                  </p>
                )
              }
              return null
            })}
          </div>
        )}
        
        {!content && !isPreview && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">✨</div>
            <p className="text-gray-500">Add custom content here</p>
          </div>
        )}
      </div>
    </section>
  )
} 