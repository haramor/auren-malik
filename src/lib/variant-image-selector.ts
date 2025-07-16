// Utility functions for selecting variant-specific images

interface ProductImage {
  src?: string;
  alt?: string;
  caption?: string;
}

/**
 * Selects the most appropriate image for a product variant based on selected options
 * Prioritizes color matches in alt text, then falls back to first image
 */
export function selectVariantImage(
  productImages: ProductImage[],
  selectedOptions?: Record<string, string>,
): ProductImage | null {
  if (!productImages || productImages.length === 0) {
    return null;
  }

  // Filter out images without src
  const validImages = productImages.filter(img => img.src);

  // If no variant options, return the first valid image
  if (!selectedOptions || Object.keys(selectedOptions).length === 0) {
    return validImages[0] || null;
  }

  // Check if there's a color option selected
  const selectedColor = selectedOptions['Color'] || selectedOptions['color'];
  
  if (selectedColor) {
    // Try to find an image with alt text that matches the color (case-insensitive)
    const colorMatchImage = validImages.find(img => 
      img.alt && img.alt.toLowerCase() === selectedColor.toLowerCase()
    );
    
    if (colorMatchImage) {
      return colorMatchImage;
    }

    // Try partial match - if alt contains the color
    const partialColorMatch = validImages.find(img => 
      img.alt && img.alt.toLowerCase().includes(selectedColor.toLowerCase())
    );
    
    if (partialColorMatch) {
      return partialColorMatch;
    }
  }

  // Check other dimensions for potential matches
  for (const [dimension, value] of Object.entries(selectedOptions)) {
    if (dimension.toLowerCase() !== 'color') {
      const dimensionMatch = validImages.find(img => 
        img.alt && img.alt.toLowerCase().includes(value.toLowerCase())
      );
      
      if (dimensionMatch) {
        return dimensionMatch;
      }
    }
  }

  // Fallback to first valid image
  return validImages[0] || null;
}

/**
 * Gets the display image for a cart item with variant selection
 */
export function getCartItemImage(
  productImages: ProductImage[],
  selectedOptions?: Record<string, string>,
): ProductImage | null {
  return selectVariantImage(productImages, selectedOptions);
}

/**
 * Updates cart item with appropriate image based on variant selection
 */
export function enhanceCartItemWithVariantImage<T extends { 
  product: { images: ProductImage[] }, 
  selectedOptions?: Record<string, string>,
  variantId?: string 
}>(cartItem: T): T & { selectedImage?: ProductImage } {
  const selectedImage = selectVariantImage(
    cartItem.product.images,
    cartItem.selectedOptions,
  );

  return {
    ...cartItem,
    selectedImage: selectedImage || undefined
  };
} 