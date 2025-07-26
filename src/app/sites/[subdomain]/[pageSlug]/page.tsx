"use client";

import { useEffect, use, useState } from "react";
import { builderAPI, type Site, type Page, type Section } from "@/lib/api";
import type React from "react";
import { Section as SectionComponent } from "@/builder/components/section";

interface PublicPageProps {
  params: Promise<{
    subdomain: string;
    pageSlug: string;
  }>;
}

export default function PublicPage({ params }: PublicPageProps) {
  const { subdomain, pageSlug } = use(params);

  type ExtendedSite = Site & {
    products?: unknown;
    header?: Section;
    footer?: Section;
  };

  const [site, setSite] = useState<ExtendedSite | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const siteData = (await builderAPI.getSiteBySubdomain(
          subdomain
        )) as ExtendedSite;

        if (!siteData.isPublished) {
          setError("Site not published");
          return;
        }

        setSite(siteData);

        // Find the page by slug
        const targetPage = siteData.pages?.find((p: Page) => {
          return p.slug === pageSlug;
        });
        if (!targetPage) {
          setError("Page not found");
          return;
        }

        setPage(targetPage);
      } catch (error) {
        console.error("Failed to load page:", error);
        setError("Page not found");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [subdomain, pageSlug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading page...</p>
        </div>
      </div>
    );
  }

  if (error || !site || !page) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Page not found</h1>
          <p className="text-gray-600 mb-4">
            {error || "This page is not available."}
          </p>
          <a
            href={`https://${subdomain}.auren.co`}
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Site
          </a>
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
      section._type === "drinksHeader"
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
      section._type === "drinksFooter"
    );
  };

  // Build sections with site-level header/footer
  const buildPageSections = () => {
    const sections: Section[] = [];

    // Add site-level header if it exists
    if (site.header) {
      sections.push({
        ...site.header,
        _key: "site-header",
      } as Section);
    }

    // Add page sections (excluding any header/footer sections)
    const contentSections = (page.sections || []).filter(
      (section) => !isHeaderSection(section) && !isFooterSection(section)
    );
    sections.push(...contentSections);

    // Add site-level footer if it exists
    if (site.footer) {
      sections.push({
        ...site.footer,
        _key: "site-footer",
      } as Section);
    }

    return sections;
  };

  const sectionsToRender = buildPageSections();

  return (
    <div className="min-h-screen bg-white">
      {/* Render the page sections */}
      {/* Apply CSS custom properties with proper typing */}
      <div
        style={
          {
            "--primary-color": site.primaryColor,
            "--secondary-color": site.secondaryColor,
          } as React.CSSProperties
        }
      >
        {sectionsToRender.map((section: Section, index: number) => (
          <SectionComponent
            key={section._key || `section-${index}`}
            section={section as Section}
            isPreview={false}
            primaryColor={site.primaryColor}
            secondaryColor={site.secondaryColor}
            siteId={site.id}
            products={site.products}
            site={{ subdomain: site.subdomain }}
          />
        ))}

        {/* Footer */}
        {/* <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-sm opacity-75">
              Powered by{" "}
              <a href="https://auren.co" className="hover:underline">
                Elevyn
              </a>
            </p>
          </div>
        </footer> */}
      </div>
    </div>
  );
}
