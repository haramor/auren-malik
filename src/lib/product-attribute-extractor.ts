// Product Attribute Extractor
// Used to extract color and size information from product names when exporting to spreadsheets

// Comprehensive color library
export const COLOR_LIBRARY = [
  // Basic colors
  'black', 'white', 'red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'brown', 'gray', 'grey',
  
  // Extended colors
  'navy', 'navy blue', 'royal blue', 'sky blue', 'light blue', 'dark blue', 'baby blue', 'powder blue',
  'crimson', 'scarlet', 'burgundy', 'maroon', 'dark red', 'light red', 'pink red',
  'forest green', 'olive green', 'sage green', 'mint green', 'emerald green', 'dark green', 'light green',
  'gold', 'golden', 'yellow gold', 'rose gold', 'white gold',
  'silver', 'platinum', 'chrome', 'gunmetal', 'charcoal', 'dark gray', 'light gray',
  'beige', 'cream', 'ivory', 'off-white', 'bone', 'tan', 'khaki', 'camel',
  'purple', 'lavender', 'lilac', 'violet', 'plum', 'mauve', 'magenta', 'fuchsia',
  'orange', 'coral', 'peach', 'salmon', 'apricot', 'amber', 'rust', 'terracotta',
  'pink', 'rose', 'blush', 'dusty rose', 'hot pink', 'bubblegum pink', 'pastel pink',
  'brown', 'chocolate', 'coffee', 'caramel', 'mocha', 'espresso', 'walnut', 'mahogany',
  
  // Patterned/multi colors
  'multi', 'multicolor', 'multi-color', 'colorful', 'rainbow', 'tie dye', 'tie-dye', 'tiedye',
  'striped', 'stripes', 'polka dot', 'polkadot', 'floral', 'geometric', 'abstract',
  
  // Metallic/glitter
  'metallic', 'glitter', 'sparkle', 'shimmer', 'iridescent', 'holographic',
  
  // Seasonal/trendy
  'neon', 'pastel', 'vintage', 'retro', 'classic', 'modern', 'minimalist',
  
  // Material-based colors
  'denim', 'leather', 'suede', 'velvet', 'satin', 'silk', 'cotton', 'wool', 'linen',
  
  // Brand-specific colors
  'heather', 'heather gray', 'heather grey', 'stone', 'sand', 'taupe', 'mushroom',
  'blush pink', 'dusty blue', 'sage', 'olive', 'mustard', 'coral', 'teal', 'turquoise',
  'indigo', 'periwinkle', 'dusty rose', 'rose gold', 'copper', 'bronze'
];

// Comprehensive size library
export const SIZE_LIBRARY = [
  // Standard sizes
  'xs', 'x-small', 'extra small', 'extra-small',
  's', 'small',
  'm', 'medium',
  'l', 'large',
  'xl', 'x-large', 'extra large', 'extra-large',
  'xxl', 'xx-large', '2xl', '2x', '2x-large', 'extra extra large',
  'xxxl', 'xxx-large', '3xl', '3x', '3x-large',
  'xxxxl', 'xxxx-large', '4xl', '4x', '4x-large',
  'xxxxxl', 'xxxxx-large', '5xl', '5x', '5x-large',
  
  // Numeric sizes
  '0', '00', '000', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
  '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40',
  '41', '42', '43', '44', '45', '46', '47', '48', '49', '50',
  
  // Shoe sizes
  '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12', '12.5', '13', '13.5', '14', '14.5', '15',
  
  // European sizes
  '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '50',
  
  // UK sizes
  '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16',
  
  // One size
  'one size', 'one-size', 'onesize', 'os', 'o/s', 'universal', 'free size', 'free-size',
  
  // Petite/Plus sizes
  'petite', 'p', 'plus', 'plus size', 'plus-size', 'tall', 't', 'regular', 'reg',
  
  // Baby/Toddler sizes
  'newborn', 'nb', '0-3m', '3-6m', '6-9m', '9-12m', '12-18m', '18-24m', '2t', '3t', '4t', '5t',
  
  // Youth sizes
  'youth', 'y', 'kids', 'children', 'child', 'boy', 'girl',
  
  // Maternity sizes
  'maternity', 'm', 'pre-pregnancy', 'prepregnancy',
  
  // Custom/measurement sizes
  'custom', 'made to measure', 'made-to-measure', 'mtm', 'bespoke'
];

// Common patterns for extracting attributes from product names
const COLOR_PATTERNS = [
  // Pattern: "Product Name - Color"
  /^(.+?)\s*-\s*([^-]+)$/i,
  // Pattern: "Product Name - Size - Color"
  /^(.+?)\s*-\s*([^-]+)\s*-\s*([^-]+)$/i,
  // Pattern: "Product Name (Color)"
  /^(.+?)\s*\(([^)]+)\)$/i,
  // Pattern: "Color Product Name"
  /^([a-z\s]+)\s+(.+)$/i,
  // Pattern: "Product Name in Color"
  /^(.+?)\s+in\s+([a-z\s]+)$/i,
  // Pattern: "Product Name Color"
  /^(.+?)\s+([a-z\s]+)$/i,
];

const SIZE_PATTERNS = [
  // Pattern: "Product Name - Size"
  /^(.+?)\s*-\s*([^-]+)$/i,
  // Pattern: "Product Name - Size - Color"
  /^(.+?)\s*-\s*([^-]+)\s*-\s*([^-]+)$/i,
  // Pattern: "Product Name (Size)"
  /^(.+?)\s*\(([^)]+)\)$/i,
  // Pattern: "Size Product Name"
  /^([a-z0-9\s]+)\s+(.+)$/i,
];

/**
 * Extracts color and size from a product name
 * @param productName - The product name to analyze
 * @returns Object with extracted color and size, or empty strings if not found
 */
export function extractProductAttributes(productName: string): { color: string; size: string } {
  if (!productName || typeof productName !== 'string') {
    return { color: '', size: '' };
  }

  const normalizedName = productName.toLowerCase().trim();
  let extractedColor = '';
  let extractedSize = '';

  // First, try to find exact matches in our libraries
  const words = normalizedName.split(/[\s\-_()]+/);
  
  // Look for color matches
  for (const word of words) {
    const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
    if (COLOR_LIBRARY.includes(cleanWord)) {
      extractedColor = word;
      break;
    }
  }

  // Look for size matches
  for (const word of words) {
    const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
    if (SIZE_LIBRARY.includes(cleanWord)) {
      extractedSize = word;
      break;
    }
  }

  // If we found both, return them
  if (extractedColor && extractedSize) {
    return { color: extractedColor, size: extractedSize };
  }

  // Try pattern matching for more complex cases
  for (const pattern of COLOR_PATTERNS) {
    const match = normalizedName.match(pattern);
    if (match) {
      const [, _productPart, attribute1, attribute2] = match;
      
      // Check if the extracted parts are valid colors/sizes
      const attr1Clean = attribute1.trim().toLowerCase();
      const attr2Clean = attribute2?.trim().toLowerCase() || '';
      
      if (!extractedColor && COLOR_LIBRARY.includes(attr1Clean)) {
        extractedColor = attribute1.trim();
      }
      if (!extractedColor && attr2Clean && COLOR_LIBRARY.includes(attr2Clean)) {
        extractedColor = attribute2.trim();
      }
      
      if (!extractedSize && SIZE_LIBRARY.includes(attr1Clean)) {
        extractedSize = attribute1.trim();
      }
      if (!extractedSize && attr2Clean && SIZE_LIBRARY.includes(attr2Clean)) {
        extractedSize = attribute2.trim();
      }
    }
  }

  // Try size patterns if we haven't found size yet
  if (!extractedSize) {
    for (const pattern of SIZE_PATTERNS) {
      const match = normalizedName.match(pattern);
      if (match) {
        const [, _productPart, attribute1, attribute2] = match;
        
        const attr1Clean = attribute1.trim().toLowerCase();
        const attr2Clean = attribute2?.trim().toLowerCase() || '';
        
        if (SIZE_LIBRARY.includes(attr1Clean)) {
          extractedSize = attribute1.trim();
        }
        if (attr2Clean && SIZE_LIBRARY.includes(attr2Clean)) {
          extractedSize = attribute2.trim();
        }
      }
    }
  }

  // Additional heuristic: look for common size indicators
  if (!extractedSize) {
    const sizeIndicators = ['xs', 's', 'm', 'l', 'xl', 'xxl', 'xxxl', '2xl', '3xl', '4xl', '5xl'];
    for (const indicator of sizeIndicators) {
      if (normalizedName.includes(indicator)) {
        extractedSize = indicator.toUpperCase();
        break;
      }
    }
  }

  // Additional heuristic: look for numeric sizes
  if (!extractedSize) {
    const numericMatch = normalizedName.match(/\b(\d+(?:\.\d+)?)\b/);
    if (numericMatch) {
      const number = numericMatch[1];
      // Check if it's a reasonable size number
      const num = parseFloat(number);
      if (num >= 0 && num <= 50) {
        extractedSize = number;
      }
    }
  }

  return {
    color: extractedColor,
    size: extractedSize
  };
}

/**
 * Extracts color and size from a product name with variant information
 * @param productName - The product name to analyze
 * @param selectedOptions - Optional variant options (e.g., { Color: "Red", Size: "M" })
 * @returns Object with extracted color and size
 */
export function extractProductAttributesWithVariants(
  productName: string, 
  selectedOptions?: Record<string, string>
): { color: string; size: string } {
  // If we have variant options, use them first
  if (selectedOptions) {
    const color = selectedOptions['Color'] || selectedOptions['color'] || '';
    const size = selectedOptions['Size'] || selectedOptions['size'] || '';
    
    if (color || size) {
      return { color, size };
    }
  }

  // Fall back to name extraction
  return extractProductAttributes(productName);
}

/**
 * Tests the attribute extraction with sample product names
 * Useful for debugging and validation
 */
export function testAttributeExtraction(): void {
  const testCases = [
    "Premium T-Shirt - Red - M",
    "Blue Jeans - 32",
    "Black Hoodie (L)",
    "White Sneakers Size 10",
    "Red Dress",
    "M Blue Shirt",
    "T-Shirt in Navy Blue",
    "Hoodie Black XL",
    "Jeans 34x32",
    "Shoes Size 9.5",
    "One Size Fits All Hat",
    "Custom Made Suit",
    "Baby Onesie 0-3m",
    "Maternity Dress M",
    "Youth Soccer Jersey L"
  ];

  // console.log('Testing Product Attribute Extraction:');
  // console.log('=====================================');
  
  testCases.forEach(testCase => {
    const result = extractProductAttributes(testCase);
    console.log(`"${testCase}" -> Color: "${result.color}", Size: "${result.size}"`);
  });
} 