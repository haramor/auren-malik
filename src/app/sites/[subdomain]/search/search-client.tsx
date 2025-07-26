"use client";

import React, { useState, useCallback } from "react";
import { Section as SectionComponent } from "@/builder/components/section";
import { SearchResultsSection } from "@/builder/components/search-results-section";
import { Site, type Section as BuilderSection } from "@/lib/api";

// Extend Site type to include header and footer
type ExtendedSite = Site & {
  header?: BuilderSection;
  footer?: BuilderSection;
};

interface SearchResultsClientProps {
  subdomain: string;
  site: ExtendedSite;
  query: string;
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
    console.error("Search client error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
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
            Search Error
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

export default function SearchResultsClient({
  subdomain,
  site,
  query,
}: SearchResultsClientProps) {
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Get header and footer sections from site level, falling back to home page if needed
  const getTemplateSections = useCallback(() => {
    let headerSection: BuilderSection | undefined;
    let footerSection: BuilderSection | undefined;

    // First, try to get from site level
    if (site.header) {
      headerSection = {
        ...site.header,
        _key: "site-header",
      } as BuilderSection;
    }

    if (site.footer) {
      footerSection = {
        ...site.footer,
        _key: "site-footer",
      } as BuilderSection;
    }

    // If not found at site level, fall back to home page (for backward compatibility)
    if (!headerSection || !footerSection) {
      const homePage =
        site.pages?.find((page) => page.isHomePage) || site.pages?.[0];

      if (homePage?.sections) {
        // Find header section if not already found
        if (!headerSection) {
          headerSection = homePage.sections.find(
            (section) =>
              section._type === "header" ||
              section._type === "fashionHeader" ||
              section._type === "skincareHeader" ||
              section._type === "fitnessHeader" ||
              section._type === "performanceHeader" ||
              section._type === "taviHeader" ||
              section._type === "minimalistHeader" ||
              section._type === "drinksHeader"
          );
        }

        // Find footer section if not already found
        if (!footerSection) {
          footerSection = homePage.sections.find(
            (section) =>
              section._type === "footer" ||
              section._type === "fashionFooter" ||
              section._type === "skincareFooter" ||
              section._type === "fitnessFooter" ||
              section._type === "performanceFooter" ||
              section._type === "taviFooter" ||
              section._type === "minimalistFooter" ||
              section._type === "drinksFooter"
          );
        }
      }
    }

    return { headerSection, footerSection };
  }, [site.pages, site.header, site.footer]);

  const { headerSection, footerSection } = getTemplateSections();

  // Error state
  if (error) {
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          setError(null);
          setRetryCount(retryCount + 1);
        }}
      />
    );
  }

  // Render the search results page with site template
  return (
    <ErrorBoundary
      fallback={
        <ErrorState
          error="Something went wrong while rendering the search results."
          onRetry={() => {
            setError(null);
            setRetryCount(retryCount + 1);
          }}
        />
      }
    >
      <div className="min-h-screen bg-white">
        <div className="w-full">
          {/* Header Section */}
          {headerSection && (
            <ErrorBoundary
              key={headerSection._key || "header-section"}
              fallback={
                <div className="min-h-[200px] flex items-center justify-center bg-gray-50 border-l-4 border-yellow-400">
                  <div className="text-center space-y-2">
                    <div className="text-yellow-600 font-medium">
                      Header Error
                    </div>
                    <div className="text-sm text-gray-600">
                      Failed to render header section
                    </div>
                  </div>
                </div>
              }
            >
              <SectionComponent
                section={headerSection}
                isPreview={false}
                primaryColor={site.primaryColor}
                secondaryColor={site.secondaryColor}
                siteId={site.id}
                products={site.products}
                site={{ subdomain: subdomain }}
              />
            </ErrorBoundary>
          )}

          {/* Search Results Section */}
          <ErrorBoundary
            fallback={
              <div className="min-h-[200px] flex items-center justify-center bg-gray-50 border-l-4 border-yellow-400">
                <div className="text-center space-y-2">
                  <div className="text-yellow-600 font-medium">
                    Search Results Error
                  </div>
                  <div className="text-sm text-gray-600">
                    Failed to render search results
                  </div>
                </div>
              </div>
            }
          >
            <SearchResultsSection
              title={
                query ? `Search Results for "${query}"` : "Search Products"
              }
              description={
                query
                  ? `Find the best products matching "${query}" on ${site.title}`
                  : `Search for products on ${site.title}`
              }
              query={query}
              showFilters={true}
              showPagination={true}
              gridCols={4}
              maxProducts={20}
              isPreview={false}
              siteId={site.id}
              site={{ subdomain: subdomain }}
              primaryColor={site.primaryColor}
              secondaryColor={site.secondaryColor}
            />
          </ErrorBoundary>

          {/* Footer Section */}
          {footerSection && (
            <ErrorBoundary
              key={footerSection._key || "footer-section"}
              fallback={
                <div className="min-h-[200px] flex items-center justify-center bg-gray-50 border-l-4 border-yellow-400">
                  <div className="text-center space-y-2">
                    <div className="text-yellow-600 font-medium">
                      Footer Error
                    </div>
                    <div className="text-sm text-gray-600">
                      Failed to render footer section
                    </div>
                  </div>
                </div>
              }
            >
              <SectionComponent
                section={footerSection}
                isPreview={false}
                primaryColor={site.primaryColor}
                secondaryColor={site.secondaryColor}
                siteId={site.id}
                products={site.products}
                site={{ subdomain: subdomain }}
              />
            </ErrorBoundary>
          )}
        </div>

        {/* Debug info in development */}
        {process.env.NODE_ENV === "development" && (
          <div className="fixed bottom-4 right-4 bg-black text-white text-xs p-2 rounded opacity-50 max-w-xs">
            <div>Subdomain: {subdomain}</div>
            <div>Site: {site.title}</div>
            <div>Query: {query || "none"}</div>
            <div>Header: {headerSection ? "✓" : "✗"}</div>
            <div>Footer: {footerSection ? "✓" : "✗"}</div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
