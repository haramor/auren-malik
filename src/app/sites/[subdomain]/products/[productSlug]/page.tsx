"use client";

import { useEffect, use, useState } from "react";
import type { Site, Product, Section } from "@/lib/api";
import type React from "react";
import { builderAPI } from "@/lib/api";
import { Section as SectionComponent } from "@/builder/components/section";
import { ProductDetailsSection } from "@/types/builder";

interface ProductPageProps {
  params: Promise<{
    subdomain: string;
    productSlug: string;
  }>;
}

export default function ProductPage({ params }: ProductPageProps) {
  const { subdomain, productSlug } = use(params);

  // Extend the Site type with optional template/settings fields used here
  type ExtendedSite = Site & {
    productPageTemplate?: { sections: Section[] };
    productPageSettings?: { backgroundColor?: string };
    products?: Product[];
    header?: Section;
    footer?: Section;
  };

  const [site, setSite] = useState<ExtendedSite | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const siteData = await builderAPI.getSiteBySubdomain(subdomain);

        if (!siteData.isPublished) {
          setError("Site not published");
          return;
        }

        setSite(siteData);

        // Find the product by slug
        const targetProduct = siteData.products?.find(
          (p: Product) => p.slug === productSlug || p.id === productSlug
        );

        if (!targetProduct) {
          setError("Product not found");
          return;
        }

        setProduct(targetProduct);
      } catch (error) {
        console.error("Failed to load product:", error);
        setError("Product not found");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [subdomain, productSlug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !site || !product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <p className="text-gray-600 mb-4">
            {error || "This product is not available."}
          </p>
        </div>
      </div>
    );
  }

  // Helper functions to check section types
  const isHeaderSection = (section: Section) => {
    return (
      section._type === "header" ||
      section._type === "fashionHeader" ||
      section._type === "skincareHeader" ||
      section._type === "fitnessHeader" ||
      section._type === "performanceHeader" ||
      section._type === "taviHeader" ||
      section._type === "minimalistHeader" ||
      section._type === "drinksHeader" ||
      section._type === "basaltHeader"
    );
  };

  const isFooterSection = (section: Section) => {
    return (
      section._type === "footer" ||
      section._type === "fashionFooter" ||
      section._type === "skincareFooter" ||
      section._type === "fitnessFooter" ||
      section._type === "performanceFooter" ||
      section._type === "taviFooter" ||
      section._type === "minimalistFooter" ||
      section._type === "drinksFooter" ||
      section._type === "basaltFooter"
    );
  };

  // Build sections with site-level header/footer
  const buildProductPageSections = () => {
    const sections = [];

    // Add site-level header if it exists
    if (site.header) {
      sections.push({
        ...site.header,
        _key: "site-header",
      });
    }

    // Get product page template sections or use default
    const defaultProductSections: Section[] = [
      {
        _type: "productDetails",
        _key: "product-details",
        layout: "side-by-side",
      } as ProductDetailsSection,
    ];

    const templateSections =
      site.productPageTemplate?.sections || defaultProductSections;

    // Filter out any header/footer sections from template
    const contentSections = templateSections.filter(
      (section) => !isHeaderSection(section) && !isFooterSection(section)
    );

    sections.push(...contentSections);

    // Add site-level footer if it exists
    if (site.footer) {
      sections.push({
        ...site.footer,
        _key: "site-footer",
      });
    }

    return sections;
  };

  const sections = buildProductPageSections();

  // Styles with CSS custom properties – cast to React.CSSProperties to avoid `any`
  const pageStyle: React.CSSProperties = {
    "--primary-color": site.primaryColor,
    "--secondary-color": site.secondaryColor,
    backgroundColor: site.productPageSettings?.backgroundColor || "#ffffff",
  } as React.CSSProperties;

  return (
    <div className="min-h-screen" style={pageStyle}>
      {/* Render the product page sections */}
      <div
        style={
          {
            "--primary-color": site.primaryColor,
            "--secondary-color": site.secondaryColor,
          } as React.CSSProperties
        }
      >
        {sections.map((section, index) => (
          <SectionComponent
            key={section._key || `section-${index}`}
            section={section as Section}
            isPreview={false}
            primaryColor={site.primaryColor}
            secondaryColor={site.secondaryColor}
            siteId={site.id}
            products={site.products}
            site={{ subdomain: site.subdomain }}
            currentProduct={product} // Pass the current product to sections
          />
        ))}
      </div>
    </div>
  );
}
