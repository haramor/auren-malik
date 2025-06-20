import { AboutSection } from '@/types/builder'
import Image from 'next/image'

interface AboutProps extends AboutSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

interface BlockContent {
  _type: string;
  children?: Array<{ text: string }>;
}

export function About({ 
  title, 
  content, 
  image, 
  layout = 'image-left',
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor: _secondaryColor = '#ffffff'
}: AboutProps) {
  const _isImageLeft = layout === 'image-left'
  const isImageRight = layout === 'image-right'
  const isImageTop = layout === 'image-top'

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        {isImageTop ? (
          // Image Top Layout
          <div className="space-y-12">
            {image?.asset?.url && (
              <div className="flex justify-center">
                <div className="relative w-full max-w-2xl aspect-video rounded-lg overflow-hidden">
                  <Image
                    src={image.asset.url}
                    alt={title}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            )}
            <div className="text-center max-w-4xl mx-auto">
              <h2 
                className="text-4xl md:text-5xl font-bold mb-8"
                style={{ color: primaryColor }}
              >
                {title || 'About Us'}
              </h2>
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
            </div>
          </div>
        ) : (
          // Side by Side Layout
          <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${
            isImageRight ? 'lg:grid-flow-col' : ''
          }`}>
            {/* Text Content */}
            <div className={isImageRight ? 'lg:order-1' : 'lg:order-2'}>
              <h2 
                className="text-4xl md:text-5xl font-bold mb-8"
                style={{ color: primaryColor }}
              >
                {title || 'About Us'}
              </h2>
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
            </div>

            {/* Image */}
            {image?.asset?.url && (
              <div className={isImageRight ? 'lg:order-2' : 'lg:order-1'}>
                <div className="relative aspect-square rounded-lg overflow-hidden">
                  <Image
                    src={image.asset.url}
                    alt={title}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            {/* Placeholder if no image */}
            {!image?.asset?.url && (
              <div className={`${isImageRight ? 'lg:order-2' : 'lg:order-1'} ${!isPreview ? 'block' : 'hidden'}`}>
                <div 
                  className="aspect-square rounded-lg border-2 border-dashed flex items-center justify-center"
                  style={{ borderColor: primaryColor + '40' }}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-2">📷</div>
                    <p style={{ color: primaryColor + '80' }}>Add an image</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
} 