import React from 'react';
import { DrinksEcommerceHeroSection } from '@/types/builder';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export default function DrinksEcommerceHero({
  badge = { text: "NEW FLAVOR", color: "#F6FF54" },
  title = "Refreshing Energy",
  subtitle = "Premium Crafted Beverages",
  description = "Discover the perfect blend of premium ingredients and sparkling refreshment. Naturally flavored, zero sugar, maximum enjoyment for every moment.",
  primaryButton = { text: "SHOP NOW", href: "/shop", variant: "default" },
  secondaryButton = { text: "LEARN MORE", href: "/about", variant: "outline" },
  heroImage = { 
    src: "/api/placeholder/600/800", 
    alt: "Upload your product image",
    width: 600,
    height: 800
  },
  backgroundColor = "bg-blue-900",
  textColor = "text-white",
  layout = "split",
  showGlowEffects = true,
  showTitle = true,
  showBadge = true,
  showSubtitle = true,
  showDescription = true,
  showPrimaryButton = true,
  showSecondaryButton = true,
  showHeroImage = true,
}: DrinksEcommerceHeroSection) {
  const gradientClass = backgroundColor.startsWith('from-') 
    ? `bg-gradient-to-br ${backgroundColor}` 
    : backgroundColor || 'bg-blue-900';

  return (
    <section className={`${gradientClass} ${textColor || 'text-white'} min-h-[90vh] flex items-center overflow-hidden relative`}>
      {/* Background Effects */}
      {showGlowEffects && (
        <>
          <div className="absolute top-20 left-20 w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-300/10 rounded-full blur-3xl"></div>
        </>
      )}

      <div className="container mx-auto px-6 pt-8 pb-16 relative z-10">
        {layout === "split" ? (
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-8">
              {showBadge && badge && (
                <Badge 
                  variant="secondary" 
                  className="text-blue-900 font-bold uppercase tracking-wider px-4 py-2"
                  style={{ backgroundColor: badge.color || "#F6FF54" }}
                >
                  {badge.text}
                </Badge>
              )}
              
              <div className="space-y-6">
                {showTitle && (
                  <h1 className="text-5xl lg:text-7xl font-bold tracking-normal leading-relaxed">
                    {title}
                  </h1>
                )}
                
                {showSubtitle && subtitle && (
                  <h2 className="text-2xl lg:text-3xl font-medium text-yellow-300">
                    {subtitle}
                  </h2>
                )}
                
                {showDescription && description && (
                  <p className="text-lg lg:text-xl text-blue-100 max-w-lg leading-relaxed font-normal">
                    {description}
                  </p>
                )}
              </div>

              {(showPrimaryButton || showSecondaryButton) && (
                <div className="flex flex-col sm:flex-row gap-4">
                  {showPrimaryButton && primaryButton && (
                    <Button 
                      asChild
                      size="lg"
                      className="bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-semibold px-8 py-4 text-lg tracking-wide rounded-full"
                    >
                      <a href={primaryButton.href}>{primaryButton.text}</a>
                    </Button>
                  )}
                  
                  {showSecondaryButton && secondaryButton && (
                    <Button 
                      asChild
                      variant="outline" 
                      size="lg"
                      className="border-white text-white hover:bg-white hover:text-blue-900 font-semibold px-8 py-4 text-lg tracking-wide bg-transparent rounded-full"
                    >
                      <a href={secondaryButton.href}>{secondaryButton.text}</a>
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Hero Image */}
            {showHeroImage && heroImage && (
              <div className="flex justify-center lg:justify-end">
                <div className="relative">
                  {showGlowEffects && (
                    <div className="absolute inset-0 bg-gradient-to-t from-yellow-400/30 to-pink-400/30 rounded-3xl blur-2xl transform scale-110"></div>
                  )}
                  <Image
                    src={heroImage.src}
                    alt={heroImage.alt}
                    width={heroImage.width || 600}
                    height={heroImage.height || 800}
                    className="relative z-10 max-w-sm lg:max-w-md xl:max-w-lg h-auto object-contain transform hover:scale-105 transition-transform duration-500"
                    unoptimized={heroImage.src.includes('api/placeholder')}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          // Centered layout
          <div className="text-center max-w-4xl mx-auto space-y-8">
            {showBadge && badge && (
              <Badge 
                variant="secondary" 
                className="text-blue-900 font-bold uppercase tracking-wider px-4 py-2"
                style={{ backgroundColor: badge.color || "#F6FF54" }}
              >
                {badge.text}
              </Badge>
            )}
            
            <div className="space-y-6">
              {showTitle && (
                <h1 className="text-5xl lg:text-8xl font-bold tracking-normal leading-relaxed">
                  {title}
                </h1>
              )}
              
              {showSubtitle && subtitle && (
                <h2 className="text-2xl lg:text-4xl font-medium text-yellow-300">
                  {subtitle}
                </h2>
              )}
              
              {showDescription && description && (
                <p className="text-lg lg:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed font-normal">
                  {description}
                </p>
              )}
            </div>

            {(showPrimaryButton || showSecondaryButton) && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {showPrimaryButton && primaryButton && (
                  <Button 
                    asChild
                    size="lg"
                    className="bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-semibold px-8 py-4 text-lg tracking-wide rounded-full"
                  >
                    <a href={primaryButton.href}>{primaryButton.text}</a>
                  </Button>
                )}
                
                {showSecondaryButton && secondaryButton && (
                  <Button 
                    asChild
                    variant="outline" 
                    size="lg"
                    className="border-white text-white hover:bg-white hover:text-blue-900 font-semibold px-8 py-4 text-lg tracking-wide bg-transparent rounded-full"
                  >
                    <a href={secondaryButton.href}>{secondaryButton.text}</a>
                  </Button>
                )}
              </div>
            )}

            {showHeroImage && heroImage && (
              <div className="flex justify-center mt-12">
                <div className="relative">
                  {showGlowEffects && (
                    <div className="absolute inset-0 bg-gradient-to-t from-yellow-400/30 to-pink-400/30 rounded-3xl blur-2xl transform scale-110"></div>
                  )}
                  <Image
                    src={heroImage.src}
                    alt={heroImage.alt}
                    width={heroImage.width || 600}
                    height={heroImage.height || 800}
                    className="relative z-10 max-w-sm lg:max-w-lg h-auto object-contain transform hover:scale-105 transition-transform duration-500"
                    unoptimized={heroImage.src.includes('api/placeholder')}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}