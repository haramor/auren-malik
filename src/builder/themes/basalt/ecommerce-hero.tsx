"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

import { BasaltEcommerceHeroProps } from "./types";

// Editor configuration - includes properties this component actually supports and uses
export const BASALT_ECOMMERCE_HERO_EDITOR_CONFIG: EditorField[] = [
  // Content
  { type: 'text', key: 'title', label: 'Title', placeholder: 'Discover Our Collection' },
  { type: 'text', key: 'description', label: 'Description', multiline: true, rows: 2, placeholder: 'Explore our curated selection of premium products designed for modern living.' },
  
  // Media
  { type: 'image', key: 'imageSrc', label: 'Background Image', showAltText: false },
  { type: 'text', key: 'videoSrc', label: 'Background Video URL (optional)', placeholder: 'https://example.com/video.mp4' },
  
  // Button
  { type: 'text', key: 'buttonText', label: 'Button Text', placeholder: 'Shop Now' },
  { type: 'linkPicker', key: 'buttonHref', label: 'Button Link' },
  
  // Note: Uses fixed styling with overlay - no color customization available
];

const BasaltEcommerceHero = ({
  videoSrc,
  imageSrc,
  title = "Discover Our Collection",
  description = "Explore our curated selection of premium products designed for modern living.",
  buttonText = "Shop Now",
  buttonHref,
  onButtonClick,
  isPreview = false,
  className = "",
}: BasaltEcommerceHeroProps) => {
  const handleButtonClick = () => {
    if (onButtonClick) {
      onButtonClick();
    }
  };

  return (
    <section
      className={`relative min-h-[100vh] w-full overflow-hidden ${className}`}
    >
      {videoSrc ? (
        <video
          src={videoSrc}
          className="absolute top-0 left-0 w-full h-full object-cover z-0"
          autoPlay
          muted
          loop
          playsInline
        />
      ) : imageSrc ? (
        <div
          className="absolute top-0 left-0 w-full h-full bg-cover bg-center z-0"
          style={{ backgroundImage: `url(${imageSrc})` }}
        />
      ) : (
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-900 to-gray-700 z-0" />
      )}

      <div className="absolute top-0 left-0 w-full h-full bg-black/30 z-10" />
      <div className="relative z-20 flex flex-col items-center mt-20 justify-center text-center text-white h-full px-6">
        <h1 className="text-5xl md:text-6xl font-light leading-tight">
          {title}
        </h1>
        <p className="mt-6 max-w-xl text-lg text-gray-200">{description}</p>

        {isPreview && buttonHref ? (
          <Button
            asChild
            className="mt-8 px-6 py-3 bg-white text-black rounded-md font-medium hover:bg-gray-100 transition"
          >
            <a href={buttonHref}>{buttonText} →</a>
          </Button>
        ) : (
          <Button
            onClick={handleButtonClick}
            className="mt-8 px-6 py-3 bg-white text-black rounded-md font-medium hover:bg-gray-100 transition"
          >
            {buttonText} →
          </Button>
        )}

        <p className="mt-12 text-sm tracking-wide">SCROLL DOWN</p>
      </div>
    </section>
  );
};

export default BasaltEcommerceHero;
