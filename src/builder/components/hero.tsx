import { HeroSection } from '@/types/builder'
import Image from 'next/image'
import { Button } from '@/components/ui/button'

interface HeroProps extends HeroSection {
  isPreview?: boolean
  primaryColor?: string
  secondaryColor?: string
}

export function Hero({ 
  headline, 
  subheadline, 
  backgroundImage, 
  ctaText, 
  ctaLink, 
  layout = 'center',
  isPreview = false,
  primaryColor = '#000000',
  secondaryColor = '#ffffff'
}: HeroProps) {
  const layoutClass = {
    center: 'text-center items-center',
    left: 'text-left items-start',
    right: 'text-right items-end'
  }[layout]

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      {backgroundImage?.src && (
        <div className="absolute inset-0 z-0">
          <Image
            src={backgroundImage.src}
            alt={backgroundImage.alt || "Hero background"}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
      )}
      
      {/* Content */}
      <div 
        className={`relative z-10 max-w-4xl mx-auto px-6 flex flex-col ${layoutClass}`}
        style={{ color: backgroundImage ? '#ffffff' : primaryColor }}
      >
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          {headline || 'Your Amazing Headline'}
        </h1>
        
        {subheadline && (
          <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-2xl">
            {subheadline}
          </p>
        )}
        
        {ctaText && (
          <div className={layout === 'center' ? 'flex justify-center' : ''}>
            <Button
              asChild
              size="lg"
              className="px-8 py-4 text-lg font-semibold"
              style={{ 
                backgroundColor: backgroundImage ? '#ffffff' : primaryColor,
                color: backgroundImage ? primaryColor : secondaryColor
              }}
            >
              {ctaLink ? (
                <a href={ctaLink} target={isPreview ? '_blank' : undefined}>
                  {ctaText}
                </a>
              ) : (
                <span>{ctaText}</span>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div 
          className="w-6 h-10 border-2 rounded-full flex justify-center"
          style={{ borderColor: backgroundImage ? '#ffffff' : primaryColor }}
        >
          <div 
            className="w-1 h-3 rounded-full mt-2"
            style={{ backgroundColor: backgroundImage ? '#ffffff' : primaryColor }}
          />
        </div>
      </div>
    </section>
  )
} 