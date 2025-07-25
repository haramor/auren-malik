import React from "react";
import { DrinksEcommerceHeroSection } from "@/types/builder";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function DrinksEcommerceHero({
  title = "Just really good coffee and matcha.",
  subtitle = "Stock up on your favorites.",
  primaryButton = { text: "Shop now", href: "/shop", variant: "default" },
  backgroundColor = "radial-gradient(ellipse at center top, #F5DEB3 0%, #DEB887 20%, #CD853F 40%, #A0522D 70%, #8B4513 100%)", // eslint-disable-line @typescript-eslint/no-unused-vars
  textColor = "text-white", // eslint-disable-line @typescript-eslint/no-unused-vars
  layout = "split",
  showTitle = true,
  showSubtitle = true,
  showPrimaryButton = true,
  showHeroImage = true,
  backgroundImage,
  heroImage = {
    src: "/api/placeholder/600/800",
    alt: "Upload your product image",
    width: 600,
    height: 800,
  },
  useImageAsBackground = false,
}: DrinksEcommerceHeroSection) {
  const getBackgroundStyle = () => {
    if (useImageAsBackground && (backgroundImage?.src || heroImage?.src)) {
      const imageUrl = backgroundImage?.src || heroImage?.src;
      return {
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      };
    }
    return {
      background:
        "radial-gradient(ellipse at center top, #F5DEB3 0%, #DEB887 20%, #CD853F 40%, #A0522D 70%, #8B4513 100%)",
    };
  };

  const textColorClass = "text-white";

  return (
    <section
      className={`${textColorClass} min-h-[90vh] flex items-center relative`}
      style={getBackgroundStyle()}
    >
      {layout === "split" && !useImageAsBackground ? (
        <div className="container mx-auto px-6 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="space-y-8 text-left">
              {showTitle && (
                <h1
                  className="text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight whitespace-nowrap"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {title}
                </h1>
              )}

              {showSubtitle && subtitle && (
                <h2
                  className="text-xl lg:text-2xl xl:text-3xl font-medium text-white/90 leading-relaxed"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {subtitle}
                </h2>
              )}

              {showPrimaryButton && primaryButton && (
                <div className="pt-2">
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="border-white text-white hover:bg-white/20 bg-transparent font-medium px-20 py-8 text-xl rounded-2xl transition-colors min-w-[320px] border-2"
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    <a href={primaryButton.href}>{primaryButton.text}</a>
                  </Button>
                </div>
              )}
            </div>

            {/* Hero Image */}
            {showHeroImage && heroImage?.src && heroImage.src.trim() !== "" && (
              <div className="flex justify-center lg:justify-end">
                <div className="relative">
                  <Image
                    src={heroImage?.src || "/api/placeholder/600/800"}
                    alt={heroImage?.alt || "Upload your product image"}
                    width={heroImage?.width || 600}
                    height={heroImage?.height || 800}
                    className="relative z-10 max-w-sm lg:max-w-md xl:max-w-lg h-auto object-contain transform hover:scale-105 transition-transform duration-300"
                    unoptimized={(
                      heroImage?.src || "/api/placeholder/600/800"
                    ).includes("api/placeholder")}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // Centered layout for full background or no image
        <div className="px-6 lg:px-12 xl:px-16">
          <div className="space-y-8 text-left max-w-4xl">
            {showTitle && (
              <h1
                className="text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight whitespace-nowrap"
                style={{ fontFamily: "Georgia, serif" }}
              >
                {title}
              </h1>
            )}

            {showSubtitle && subtitle && (
              <h2
                className="text-xl lg:text-2xl xl:text-3xl font-medium text-white/90 leading-relaxed"
                style={{ fontFamily: "Georgia, serif" }}
              >
                {subtitle}
              </h2>
            )}

            {showPrimaryButton && primaryButton && (
              <div className="pt-2">
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-white text-white hover:bg-white/20 bg-transparent font-medium px-20 py-8 text-xl rounded-2xl transition-colors min-w-[320px] border-2"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  <a href={primaryButton.href}>{primaryButton.text}</a>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
