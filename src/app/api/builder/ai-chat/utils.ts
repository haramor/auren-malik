import sectionProps from '@/builder/sectionProps.json';
import type { Section } from '@/types/builder';

// Standardized base interfaces for common section features
interface StandardButton {
  text: string;
  href: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
}

interface StandardBadge {
  text: string;
  variant?: "default" | "secondary" | "destructive" | "outline";
  color?: string;
  textColor?: string;
}

interface StandardImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

// Base interfaces for different section capabilities
interface HasButtons {
  primaryButton?: StandardButton;
  secondaryButton?: StandardButton;
  // Legacy CTA support
  ctaText?: string;
  ctaLink?: string;
}

interface HasColors {
  backgroundColor?: string;
  textColor?: string;
  titleColor?: string;
  subtitleColor?: string;
  descriptionColor?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

interface HasContent {
  title?: string;
  subtitle?: string;
  description?: string;
  headline?: string;
  subheadline?: string;
}

interface HasBadge {
  badge?: StandardBadge;
}

interface HasImages {
  backgroundImage?: StandardImage;
  heroImage?: StandardImage;
  image?: StandardImage;
  logo?: StandardImage;
}

// Unified section type that combines all possible features
type UnifiedSection = Section & Partial<HasButtons & HasColors & HasContent & HasBadge & HasImages>;

// Function to get section props by section type
export function getSectionProps(sectionType: string): Record<string, string> | undefined {
  // Create a mapping from section type to file path
  const sectionTypeToPath: Record<string, string> = {
    // Drinks theme
    drinksEcommerceHero: "builder/themes/drinks/ecommerce-hero.tsx",
    drinksFooter: "builder/themes/drinks/footer.tsx",
    drinksHeader: "builder/themes/drinks/header.tsx",
    drinksProductGrid: "builder/themes/drinks/product-grid.tsx",
    
    // Fashion theme
    fashionEcommerceHero: "builder/themes/fashion/ecommerce-hero.tsx",
    fashionFooter: "builder/themes/fashion/footer.tsx",
    fashionHeader: "builder/themes/fashion/header.tsx",
    fashionProductGrid: "builder/themes/fashion/product-grid.tsx",
    
    // Fitness theme
    fitnessEcommerceHero: "builder/themes/fitness/ecommerce-hero.tsx",
    fitnessFooter: "builder/themes/fitness/footer.tsx",
    fitnessHeader: "builder/themes/fitness/header.tsx",
    fitnessProductGrid: "builder/themes/fitness/product-grid.tsx",
    
    // Minimalist theme
    minimalistEcommerceHero: "builder/themes/minimalist/ecommerce-hero.tsx",
    minimalistFooter: "builder/themes/minimalist/footer.tsx",
    minimalistHeader: "builder/themes/minimalist/header.tsx",
    minimalistProductGrid: "builder/themes/minimalist/product-grid.tsx",
    
    // Performance theme
    performanceEcommerceHero: "builder/themes/performance/ecommerce-hero.tsx",
    performanceFooter: "builder/themes/performance/footer.tsx",
    performanceHeader: "builder/themes/performance/header.tsx",
    performanceProductGrid: "builder/themes/performance/product-grid.tsx",
    
    // Skincare theme
    skincareEcommerceHero: "builder/themes/skincare/ecommerce-hero.tsx",
    skincareFooter: "builder/themes/skincare/footer.tsx",
    skincareHeader: "builder/themes/skincare/header.tsx",
    skincareProductGrid: "builder/themes/skincare/product-grid.tsx",
    
    // Tavi theme
    taviEcommerceHero: "builder/themes/tavi/ecommerce-hero.tsx",
    taviFooter: "builder/themes/tavi/footer.tsx",
    taviHeader: "builder/themes/tavi/header.tsx",
    taviProductGrid: "builder/themes/tavi/product-grid.tsx",
    
    // Base components
    ecommerceHero: "builder/components/ecommerce-hero.tsx",
    footer: "builder/components/footer.tsx",
    header: "builder/components/header.tsx",
    productGrid: "builder/components/product-grid.tsx",
    categoryGrid: "builder/components/category-grid.tsx",
  };

  const filePath = sectionTypeToPath[sectionType];
  if (filePath && sectionProps[filePath as keyof typeof sectionProps]) {
    return sectionProps[filePath as keyof typeof sectionProps];
  }
  
  return undefined;
}

// Utility to convert color to hex if possible
export function toHexColor(color: string | undefined): string | undefined {
  if (!color) return color;
  // If already hex, return as is
  if (/^#([0-9a-fA-F]{3}){1,2}$/.test(color)) return color;
  // If it's a named color or rgb(a), try to convert (basic support)
  // For now, just fallback to #000000 for invalid
  // You can expand this with a color library if needed
  return '#000000';
}

// Standardized button migration function
function migrateButtons(section: UnifiedSection): Partial<HasButtons> {
  const result: Partial<HasButtons> = {};
  
  // If section already has primaryButton, use it, otherwise migrate from CTA
  if (section.primaryButton) {
    result.primaryButton = { ...section.primaryButton };
  } else if (section.ctaText || section.ctaLink) {
    result.primaryButton = {
      text: section.ctaText || "Shop Now",
      href: section.ctaLink || "/products"
    };
  }
  
  // Preserve secondaryButton if it exists
  if (section.secondaryButton) {
    result.secondaryButton = { ...section.secondaryButton };
  }
  
  return result;
}

// Standardized color migration function
function migrateColors(section: UnifiedSection): Partial<HasColors> {
  const colorFields: (keyof HasColors)[] = [
    'backgroundColor', 'textColor', 'titleColor', 'subtitleColor', 
    'descriptionColor', 'primaryColor', 'secondaryColor'
  ];
  
  const result: Partial<HasColors> = {};
  
  for (const field of colorFields) {
    if (section[field]) {
      result[field] = toHexColor(section[field]);
    }
  }
  
  return result;
}

// Robust, standardized conformSectionData function
export function conformSectionData<T extends Section>(section: T, sectionProps: Record<string, string>): T {
  const unifiedSection = section as UnifiedSection;
  const conformed = { ...section } as T;
  const conformedUnified = conformed as UnifiedSection;
  
  for (const key in sectionProps) {
    switch (key) {
      case 'primaryButton':
      case 'secondaryButton': {
        const migratedButtons = migrateButtons(unifiedSection);
        Object.assign(conformedUnified, migratedButtons);
        break;
      }
      
      case 'backgroundColor':
      case 'textColor':
      case 'titleColor':
      case 'subtitleColor':
      case 'descriptionColor':
      case 'primaryColor':
      case 'secondaryColor': {
        const migratedColors = migrateColors(unifiedSection);
        Object.assign(conformedUnified, migratedColors);
        break;
      }
      
             default: {
         // Copy over any other properties that exist
         const sectionRecord = section as unknown as Record<string, unknown>;
         const conformedRecord = conformed as unknown as Record<string, unknown>;
         if (sectionRecord[key] !== undefined) {
           conformedRecord[key] = sectionRecord[key];
         }
       }
    }
  }
  
  return conformed;
} 