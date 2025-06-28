// Utility functions for image validation and processing

export interface ImageWithMetadata {
    src: string;
    alt: string;
    caption?: string;
}

// Helper function to validate and prepare image data for database storage
export function validateImageData(images: Array<{ src: string; alt: string; caption?: string }>) {
    const errors: string[] = [];

    images.forEach((image, index) => {
        if (!image.src) {
            errors.push(`Image ${index + 1}: URL is required`);
        }
        if (!image.alt) {
            errors.push(`Image ${index + 1}: Alt text is required`);
        }
    });

    return {
        isValid: errors.length === 0,
        errors,
        data: images
    };
}

// Helper function to generate default alt text based on context
export function generateDefaultAltText(
    context: {
        productTitle?: string;
        imageIndex?: number;
        category?: string;
    }
): string {
    const { productTitle, imageIndex, category } = context;

    if (productTitle) {
        if (typeof imageIndex === 'number') {
            return imageIndex === 0
                ? `${productTitle} - Main product image`
                : `${productTitle} - Additional view ${imageIndex + 1}`;
        }
        return productTitle;
    }

    if (category) {
        return `${category} image`;
    }

    return 'Product image';
}

// Helper function to validate a single image URL
export function isValidImageUrl(url: string): boolean {
    try {
        const validUrl = new URL(url);
        return validUrl.protocol === 'http:' || validUrl.protocol === 'https:';
    } catch {
        return false;
    }
}

// Helper function to extract file extension from URL
export function getFileExtensionFromUrl(url: string): string | null {
    try {
        const pathname = new URL(url).pathname;
        const match = pathname.match(/\.([a-zA-Z0-9]+)$/);
        return match ? match[1].toLowerCase() : null;
    } catch {
        return null;
    }
} 