"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Section as SectionComponent } from "@/builder/components/section";
import SiteLayout from "@/components/SiteLayout";
import {
  builderAPI,
  Site,
  type Page,
  type Section as BuilderSection,
} from "@/lib/api";

// Extend Site type to include header and footer properties
type ExtendedSite = Site & {
  header?: BuilderSection;
  footer?: BuilderSection;
};

interface SubdomainClientProps {
  subdomain: string;
  initialData?: ExtendedSite | null;
}

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Subdomain client error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

// Loading Component
function LoadingState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto"></div>
        <div className="text-gray-600 font-medium">Loading site...</div>
        <div className="text-sm text-gray-400">
          Please wait while we load your content
        </div>
      </div>
    </div>
  );
}

// Error Component
function ErrorState({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-8">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
          <svg
            className="w-8 h-8 text-red-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">
            Site Not Available
          </h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={onRetry}
            className="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}

// Empty State Component
function EmptyState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-8">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012 2v2M7 7h10"
            />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">
            Site Under Construction
          </h1>
          <p className="text-gray-600">
            This site is being built and will be available soon.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SubdomainClient({
  subdomain,
  initialData,
}: SubdomainClientProps) {
  const [site, setSite] = useState<ExtendedSite | null>(initialData || null);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const loadSiteData = useCallback(
    async (retryAttempt = 0) => {
      try {
        setLoading(true);
        setError(null);

        // console.log(
        //   `Loading site data for subdomain: ${subdomain} (attempt ${
        //     retryAttempt + 1
        //   })`
        // );

        const response = (await builderAPI.getSiteBySubdomain(
          subdomain
        )) as ExtendedSite;

        if (!response) {
          throw new Error(
            "Site not found. This subdomain may not exist or is not published yet."
          );
        }

        if (!response.pages || response.pages.length === 0) {
          throw new Error("No pages found for this site.");
        }

        // console.log("Site data loaded successfully:", {
        //   siteName: response.title,
        //   pageCount: response.pages.length,
        //   hasHomePage: response.pages.some((p: Page) => p.isHomePage),
        // });

        setSite(response);
        setRetryCount(0);
      } catch (err) {
        console.error("Error loading site data:", err);

        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to load site. Please try again later.";

        // Retry logic for network errors
        if (
          retryAttempt < 2 &&
          (errorMessage.includes("fetch") ||
            errorMessage.includes("network") ||
            errorMessage.includes("timeout"))
        ) {
          // console.log(`Retrying in ${(retryAttempt + 1) * 1000}ms...`);
          setTimeout(() => {
            loadSiteData(retryAttempt + 1);
          }, (retryAttempt + 1) * 1000);
          return;
        }

        setError(errorMessage);
        setRetryCount(retryAttempt);
      } finally {
        setLoading(false);
      }
    },
    [subdomain]
  );

  const handleRetry = useCallback(() => {
    loadSiteData(retryCount);
  }, [loadSiteData, retryCount]);

  useEffect(() => {
    if (!initialData) {
      loadSiteData();
    }
  }, [loadSiteData, initialData]);

  // Loading state
  if (loading) {
    return <LoadingState />;
  }

  // Error state
  if (error) {
    return <ErrorState error={error} onRetry={handleRetry} />;
  }

  // No data state
  if (!site || !site.pages) {
    return <EmptyState />;
  }

  // Find home page
  const homePage = site.pages.find((page: Page) => page.isHomePage);

  if (!homePage) {
    return (
      <ErrorState
        error="No home page found. The site owner needs to set a home page."
        onRetry={handleRetry}
      />
    );
  }

  if (!homePage.sections || homePage.sections.length === 0) {
    return <EmptyState />;
  }

  // Helper function to check if a section is a header or footer
  const isHeaderSection = (section: BuilderSection) => {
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

  const isFooterSection = (section: BuilderSection) => {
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

  // Build the sections array with site-level header/footer
  const buildSectionsToRender = () => {
    const sections: BuilderSection[] = [];

    // Add site-level header if it exists
    if (site.header) {
      sections.push({
        ...site.header,
        _key: "site-header",
      } as BuilderSection);
    }

    // Add page sections (excluding any remaining header/footer sections)
    const contentSections = homePage.sections.filter(
      (section) => !isHeaderSection(section) && !isFooterSection(section)
    );
    sections.push(...contentSections);

    // Add site-level footer if it exists
    if (site.footer) {
      sections.push({
        ...site.footer,
        _key: "site-footer",
      } as BuilderSection);
    }

    return sections;
  };

  const sectionsToRender = buildSectionsToRender();

  // Render the site
  return (
    <ErrorBoundary
      fallback={
        <ErrorState
          error="Something went wrong while rendering the site."
          onRetry={handleRetry}
        />
      }
    >
      <SiteLayout site={site}>
        <div className="w-full">
          {homePage.sections
            .filter(
              (section: BuilderSection) =>
                // Filter out header and footer sections since they're now handled by SiteLayout
                !section._type.includes("header") &&
                !section._type.includes("Header") &&
                !section._type.includes("footer") &&
                !section._type.includes("Footer")
            )
            .map((section: BuilderSection, index: number) => (
              <ErrorBoundary
                key={section._key || `section-${index}`}
                fallback={
                  <div className="min-h-[200px] flex items-center justify-center bg-gray-50 border-l-4 border-yellow-400">
                    <div className="text-center space-y-2">
                      <div className="text-yellow-600 font-medium">
                        Section Error
                      </div>
                      <div className="text-sm text-gray-600">
                        Failed to render {section._type || "unknown"} section
                      </div>
                    </div>
                  </div>
                }
              >
                <SectionComponent
                  section={section}
                  isPreview={false}
                  primaryColor={site.primaryColor}
                  secondaryColor={site.secondaryColor}
                  siteId={site.id}
                  products={site.products}
                  site={{ subdomain: site.subdomain }}
                />
              </ErrorBoundary>
            ))}
        </div>

        {/* Debug info in development */}
        {process.env.NODE_ENV === "development" && (
          <div className="fixed bottom-4 right-4 bg-black text-white text-xs p-2 rounded opacity-50 max-w-xs">
            <div>Subdomain: {subdomain}</div>
            <div>Site: {site.title}</div>
            <div>Sections: {homePage.sections.length}</div>
            <div>Pages: {site.pages.length}</div>
            <div>Header: {site.header ? "Yes" : "No"}</div>
            <div>Footer: {site.footer ? "Yes" : "No"}</div>
          </div>
        )}
      </SiteLayout>
    </ErrorBoundary>
  );
}
