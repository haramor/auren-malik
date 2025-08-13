import { Section as SectionType } from "@/types/builder";
import { EcommerceHeroSectionComponent } from "@/builder/components/ecommerce-hero-section";
import { ProductGridSectionComponent } from "@/builder/components/product-grid-section";
import { CategoryGridSectionComponent } from "@/builder/components/category-grid-section";
import { ProductDetailsSectionComponent } from "@/builder/components/product-details-section";
import HeaderSectionComponent from "@/builder/components/sections/header-section";
import FooterSectionComponent from "@/builder/components/sections/footer-section";
import { SearchResultsSection } from "@/builder/components/search-results-section";

type _Unused = unknown;

// Theme-specific imports
import FashionHeader from "@/builder/themes/fashion/header";
import FashionEcommerceHero from "@/builder/themes/fashion/ecommerce-hero";
import { FashionProductGridSectionComponent } from "@/builder/themes/fashion/product-grid";
import FashionFooter from "@/builder/themes/fashion/footer";
import SkincareHeader from "@/builder/themes/skincare/header";
import SkincareEcommerceHero from "@/builder/themes/skincare/ecommerce-hero";
import { SkincareProductGridSectionComponent } from "@/builder/themes/skincare/product-grid";
import SkincareFooter from "@/builder/themes/skincare/footer";
import FitnessHeader from "@/builder/themes/fitness/header";
import FitnessEcommerceHero from "@/builder/themes/fitness/ecommerce-hero";
import { FitnessProductGridSectionComponent } from "@/builder/themes/fitness/product-grid";
import FitnessFooter from "@/builder/themes/fitness/footer";
import PerformanceHeader from "@/builder/themes/performance/header";
import PerformanceEcommerceHero from "@/builder/themes/performance/ecommerce-hero";
import { PerformanceProductGridSectionComponent } from "@/builder/themes/performance/product-grid";
import PerformanceFooter from "@/builder/themes/performance/footer";
import TaviHeader from "@/builder/themes/tavi/header";
import TaviEcommerceHero from "@/builder/themes/tavi/ecommerce-hero";
import { TaviProductGridSectionComponent } from "@/builder/themes/tavi/product-grid";
import TaviFooter from "@/builder/themes/tavi/footer";
import MinimalistHeader from "@/builder/themes/minimalist/header";
import MinimalistEcommerceHero from "@/builder/themes/minimalist/ecommerce-hero";
import { MinimalistProductGridSectionComponent } from "@/builder/themes/minimalist/product-grid";
import MinimalistFooter from "@/builder/themes/minimalist/footer";
import DrinksHeader from "@/builder/themes/drinks/header";
import DrinksEcommerceHero from "@/builder/themes/drinks/ecommerce-hero";
import { DrinksProductGridSectionComponent } from "@/builder/themes/drinks/product-grid";
import DrinksFooter from "@/builder/themes/drinks/footer";
import BasaltHeader from "@/builder/themes/basalt/header";
import BasaltEcommerceHero from "@/builder/themes/basalt/ecommerce-hero";
import BasaltProducts from "@/builder/themes/basalt/products";
import BasaltBestSellers from "@/builder/themes/basalt/best-sellers";
import BasaltFooter from "@/builder/themes/basalt/footer";
import AueSobolHeader from "@/builder/themes/aue-sobol/header";
import AueSobolEcommerceHero from "@/builder/themes/aue-sobol/ecommerce-hero";
import { AueSobolProductGridSectionComponent } from "@/builder/themes/aue-sobol/product-grid";
import AueSobolGallery from "@/builder/themes/aue-sobol/gallery";
import AueSobolFooter from "@/builder/themes/aue-sobol/footer";

interface SectionProps {
  section: SectionType;
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  isSelected?: boolean;
  onSelect?: (sectionId: string) => void;
  siteId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  products?: any[];
  site?: { subdomain: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  currentProduct?: any;
}

export function Section({
  section,
  isPreview = false,
  primaryColor,
  secondaryColor,
  isSelected = false,
  onSelect,
  siteId,
  products,
  site,
  currentProduct,
}: SectionProps) {
  const handleClick = () => {
    if (!isPreview && onSelect) {
      onSelect(section._key);
    }
  };

  const baseProps = {
    isPreview,
    primaryColor,
    secondaryColor,
    siteId,
  };

  const renderSection = () => {
    switch (section._type) {
      case "ecommerceHero":
        return <EcommerceHeroSectionComponent {...section} {...baseProps} />;
      case "productGrid":
        return (
          <ProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
            currentProduct={currentProduct}
          />
        );
      case "categoryGrid":
        return <CategoryGridSectionComponent {...section} {...baseProps} />;
      case "productDetails":
        return (
          <ProductDetailsSectionComponent
            {...section}
            {...baseProps}
            currentProduct={currentProduct}
            site={site}
          />
        );
      case "header":
        return (
          <HeaderSectionComponent
            section={section}
            {...baseProps}
            site={site}
          />
        );
      case "footer":
        return <FooterSectionComponent section={section} {...baseProps} />;
      case "searchResults":
        return (
          <SearchResultsSection
            {...section}
            {...baseProps}
            site={site}
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
          />
        );
      // Fashion theme cases
      case "fashionHeader":
        return <FashionHeader {...section} {...baseProps} />;
      case "fashionEcommerceHero":
        return <FashionEcommerceHero {...section} {...baseProps} />;
      case "fashionProductGrid":
        return (
          <FashionProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "fashionFooter":
        return <FashionFooter {...section} {...baseProps} />;
      // Skincare theme cases
      case "skincareHeader":
        return <SkincareHeader {...section} {...baseProps} />;
      case "skincareEcommerceHero":
        return <SkincareEcommerceHero {...section} {...baseProps} />;
      case "skincareProductGrid":
        return (
          <SkincareProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "skincareFooter":
        return <SkincareFooter {...section} {...baseProps} />;
      // Fitness theme cases
      case "fitnessHeader":
        return <FitnessHeader {...section} {...baseProps} />;
      case "fitnessEcommerceHero":
        return <FitnessEcommerceHero {...section} {...baseProps} />;
      case "fitnessProductGrid":
        return (
          <FitnessProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "fitnessFooter":
        return <FitnessFooter {...section} {...baseProps} />;
      // Performance theme cases
      case "performanceHeader":
        return <PerformanceHeader {...section} {...baseProps} />;
      case "performanceEcommerceHero":
        return <PerformanceEcommerceHero {...section} {...baseProps} />;
      case "performanceProductGrid":
        return (
          <PerformanceProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "performanceFooter":
        return <PerformanceFooter {...section} {...baseProps} />;
      // Tavi theme cases
      case "taviHeader":
        return <TaviHeader {...section} {...baseProps} />;
      case "taviEcommerceHero":
        return <TaviEcommerceHero {...section} {...baseProps} />;
      case "taviProductGrid":
        return (
          <TaviProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "taviFooter":
        return <TaviFooter {...section} {...baseProps} />;
      // Minimalist theme cases
      case "minimalistHeader":
        return <MinimalistHeader {...section} {...baseProps} />;
      case "minimalistEcommerceHero":
        return <MinimalistEcommerceHero {...section} {...baseProps} />;
      case "minimalistProductGrid":
        return (
          <MinimalistProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "minimalistFooter":
        return <MinimalistFooter {...section} {...baseProps} />;
      // Drinks theme cases
      case "drinksHeader":
        return <DrinksHeader {...section} {...baseProps} />;
      case "drinksEcommerceHero":
        return <DrinksEcommerceHero {...section} {...baseProps} />;
      case "drinksProductGrid":
        return (
          <DrinksProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "drinksFooter":
        return <DrinksFooter {...section} {...baseProps} />;
      // Basalt theme cases
      case "basaltHeader":
        return <BasaltHeader {...section} {...baseProps} />;
      case "basaltEcommerceHero":
        return <BasaltEcommerceHero {...section} {...baseProps} />;
      case "basaltProductGrid":
        return (
          <BasaltProducts
            {...section}
            {...baseProps}
            products={products}
            site={site}
          />
        );
      case "basaltBestSellers":
        return (
          <BasaltBestSellers
            {...section}
            {...baseProps}
            products={
              products?.map((p) => ({
                id: p.id || p._id || "",
                name: p.name || p.title || "",
                price:
                  typeof p.price === "number" ? `$${p.price}` : p.price || "$0",
                image: p.image || p.images?.[0] || "",
              })) || []
            }
          />
        );
      case "basaltFooter":
        return <BasaltFooter {...section} {...baseProps} />;
      // AUE SOBOL theme cases
      case "aueSobolHeader":
        return <AueSobolHeader {...section} {...baseProps} />;
      case "aueSobolEcommerceHero":
        return <AueSobolEcommerceHero {...section} {...baseProps} />;
      case "aueSobolProductGrid":
        return (
          <AueSobolProductGridSectionComponent
            {...section}
            {...baseProps}
            products={products}
            site={site}
            currentProduct={currentProduct}
            getProductId={(p: any) => p.id}
            getProductName={(p: any) => p.name}
            getProductPrice={(p: any) => p.price}
            getProductImage={(p: any) => {
              // Handle different image formats
              if (typeof p.image === 'string') return p.image;
              if (p.image && typeof p.image === 'object' && p.image.src) return p.image.src;
              if (p.images && Array.isArray(p.images) && p.images.length > 0) {
                const firstImage = p.images[0];
                if (typeof firstImage === 'string') return firstImage;
                if (firstImage && typeof firstImage === 'object' && firstImage.src) return firstImage.src;
              }
              return "";
            }}
          />
        );
      case "aueSobolGallery":
        return <AueSobolGallery {...section} {...baseProps} />;
      case "aueSobolFooter":
        return <AueSobolFooter {...section} {...baseProps} />;
      default:
        return (
          <div className="min-h-[200px] flex items-center justify-center bg-gray-100">
            <p className="text-gray-500">
              Unknown section type: {(section as { _type?: string })?._type}
            </p>
          </div>
        );
    }
  };

  return (
    <div
      className={`relative ${!isPreview && onSelect ? "cursor-pointer" : ""} ${
        isSelected ? "ring-2 ring-blue-500" : ""
      }`}
      onClick={handleClick}
    >
      {renderSection()}

      {/* Edit Overlay (shown when not in preview AND onSelect is provided) */}
      {!isPreview && onSelect && (
        <div className="absolute inset-0 bg-blue-500/10 opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <div className="bg-white px-3 py-1 rounded-md shadow-md text-sm font-medium text-gray-700 z-10000">
            Click to edit {section._type}
          </div>
        </div>
      )}
    </div>
  );
}
