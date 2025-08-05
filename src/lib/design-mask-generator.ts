export interface DesignArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Predefined design areas for different product types
export const PRODUCT_DESIGN_AREAS: Record<string, DesignArea> = {
  'babytee-front': {
    x: 0.3,  // 30% from left
    y: 0.25, // 25% from top
    width: 0.4,  // 40% of image width
    height: 0.3  // 30% of image height
  },
  'tshirt-front': {
    x: 0.25,
    y: 0.2,
    width: 0.5,
    height: 0.4
  },
  'hoodie-front': {
    x: 0.25,
    y: 0.25,
    width: 0.5,
    height: 0.35
  },
  // Add more product types as needed
};

export async function generateMaskImage(
  baseImageUrl: string,
  productType: string,
  customArea?: DesignArea
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }
      
      // Fill with black (areas to keep)
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Get design area (use custom or predefined)
      const area = customArea || PRODUCT_DESIGN_AREAS[productType] || PRODUCT_DESIGN_AREAS['tshirt-front'];
      
      // Draw white rectangle (area to modify) based on percentages
      ctx.fillStyle = 'white';
      ctx.fillRect(
        area.x * canvas.width,
        area.y * canvas.height,
        area.width * canvas.width,
        area.height * canvas.height
      );
      
      // Add some blur to smooth edges
      ctx.filter = 'blur(5px)';
      ctx.drawImage(canvas, 0, 0);
      
      // Convert to blob
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          resolve(url);
        } else {
          reject(new Error('Failed to create mask blob'));
        }
      }, 'image/png');
    };
    
    img.onerror = () => reject(new Error('Failed to load base image'));
    img.src = baseImageUrl;
  });
}