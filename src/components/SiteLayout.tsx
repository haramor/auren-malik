"use client";

import React from "react";
import { Section as SectionComponent } from "@/builder/components/section";
import { Site, Section } from "@/types/builder";

interface SiteLayoutProps {
  site: Site;
  children: React.ReactNode;
  currentProduct?: unknown;
  onHeaderClick?: () => void;
  onFooterClick?: () => void;
}

export default function SiteLayout({
  site,
  children,
  currentProduct,
  onHeaderClick,
  onFooterClick,
}: SiteLayoutProps) {
  const baseProps = {
    isPreview: false,
    primaryColor: site.primaryColor,
    secondaryColor: site.secondaryColor,
    siteId: site.id,
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Fixed Header - always render site-level header */}
      {site.header && (
        <SectionComponent
          section={site.header as Section}
          {...baseProps}
          products={site.products}
          site={{ subdomain: site.subdomain }}
          currentProduct={currentProduct}
          onSelect={onHeaderClick ? () => onHeaderClick() : undefined}
        />
      )}

      {/* Page Content */}
      <main>{children}</main>

      {/* Fixed Footer - always render site-level footer */}
      {site.footer && (
        <SectionComponent
          section={site.footer as Section}
          {...baseProps}
          products={site.products}
          site={{ subdomain: site.subdomain }}
          currentProduct={currentProduct}
          onSelect={onFooterClick ? () => onFooterClick() : undefined}
        />
      )}
    </div>
  );
}
