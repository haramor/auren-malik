"use client";

import { useEffect, use, useState } from "react";
import { builderAPI } from "@/lib/api";
import { Section as SectionComponent } from "@/builder/components/section";

interface ProductPageProps {
  params: Promise<{
    subdomain: string;
    productSlug: string;
  }>;
}

export default function ProductPage({ params }: ProductPageProps) {
  const { subdomain, productSlug } = use(params);
  const [site, setSite] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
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
          (p: any) =>
            (typeof p.slug === "string" ? p.slug : p.slug?.current) ===
              productSlug || p._id === productSlug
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

  // Get product page template sections, or use default sections if none exist
  const defaultSections = [
    { _type: "header", _key: "product-header" },
    {
      _type: "productDetails",
      _key: "product-details",
      layout: "side-by-side",
    },
    { _type: "footer", _key: "product-footer" },
  ];

  const sections = site.productPageTemplate?.sections || defaultSections;

  return (
    <div
      className="min-h-screen"
      style={
        {
          "--primary-color": site.primaryColor,
          "--secondary-color": site.secondaryColor,
          backgroundColor:
            site.productPageSettings?.backgroundColor || "#ffffff",
        } as any
      }
    >
      {/* Render the product page sections */}
      <div
        style={
          {
            "--primary-color": site.primaryColor,
            "--secondary-color": site.secondaryColor,
          } as any
        }
      >
        {sections.map((section: any, index: number) => (
          <SectionComponent
            key={section._key || `section-${index}`}
            section={section}
            isPreview={false}
            primaryColor={site.primaryColor}
            secondaryColor={site.secondaryColor}
            siteId={site._id}
            products={site.products}
            site={{ subdomain: site.subdomain }}
            currentProduct={product} // Pass the current product to sections
          />
        ))}
      </div>
    </div>
  );
}
