"use client";

import Image, { ImageProps } from "next/image";
import { useState } from "react";

interface OptimizedImageProps extends Omit<ImageProps, 'src'> {
  src: string;
  fallbackSrc?: string;
  sizes?: string;
}

export default function OptimizedImage({ 
  src, 
  fallbackSrc, 
  alt, 
  ...props 
}: OptimizedImageProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  // Generate WebP version path
  const getOptimizedSrc = (originalSrc: string) => {
    if (originalSrc.startsWith('http') || originalSrc.includes('.webp')) {
      return originalSrc;
    }
    
    const pathParts = originalSrc.split('.');
    const _extension = pathParts.pop();
    const basePath = pathParts.join('.');
    
    return `${basePath}.webp`;
  };

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      // Try fallback or original format
      if (fallbackSrc) {
        setImgSrc(fallbackSrc);
      } else if (imgSrc.includes('.webp')) {
        // Fallback from WebP to original format
        setImgSrc(src);
      }
    }
  };

  const finalSrc = hasError ? (fallbackSrc || src) : getOptimizedSrc(imgSrc);

  return (
    <Image
      {...props}
      src={finalSrc}
      alt={alt}
      onError={handleError}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
    />
  );
} 