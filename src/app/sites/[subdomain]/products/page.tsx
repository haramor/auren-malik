"use client";

import { useEffect, use, useState } from "react";
import { builderAPI } from "@/lib/api";
import { Section as SectionComponent } from "@/builder/components/section";

interface ProductsPageProps {
  params: Promise<{
    subdomain: string;
  }>;
}

export default function ProductsPage({ params }: ProductsPageProps) {
  const { subdomain } = use(params);
  const [site, setSite] = useState<any>(null);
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
      } catch (error) {
        console.error("Failed to load site:", error);
        setError("Site not found");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [subdomain]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (error || !site) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Products not available</h1>
          <p className="text-gray-600 mb-4">
            {error || "This site is not available."}
          </p>
        </div>
      </div>
    );
  }

  // Default sections for products listing page
  const defaultSections = [
    { _type: "header", _key: "products-header" },
    {
      _type: "productGrid",
      _key: "products-grid",
      title: "All Products",
      showTitle: true,
      showViewAllButton: false,
      gridCols: 4,
    },
    { _type: "footer", _key: "products-footer" },
  ];

  const sections = site.productsPageTemplate?.sections || defaultSections;

  return (
    <div
      className="min-h-screen"
      style={
        {
          "--primary-color": site.primaryColor,
          "--secondary-color": site.secondaryColor,
          backgroundColor: site.backgroundColor || "#ffffff",
        } as any
      }
    >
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
          />
        ))}
      </div>
    </div>
  );
}
