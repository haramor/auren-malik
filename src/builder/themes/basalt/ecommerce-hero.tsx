"use client";

import React from "react";
import { Button } from "@/components/ui/button";

import { BasaltEcommerceHeroProps } from "./types";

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
