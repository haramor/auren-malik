"use client";

import React from "react";
import { Section as SectionComponent } from "@/builder/components/section";
import { Site, Section } from "@/types/builder";

interface SiteLayoutProps {
  site: Site;
  children: React.ReactNode;
  currentProduct?: unknown;
}

export default function SiteLayout({
  site,
  children,
  currentProduct,
}: SiteLayoutProps) {
  const baseProps = {
    isPreview: false,
    primaryColor: site.primaryColor,
    secondaryColor: site.secondaryColor,
    siteId: site.id,
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Fixed Header */}
      {site.header && (
        <SectionComponent
          section={site.header as Section}
          {...baseProps}
          products={site.products}
          site={{ subdomain: site.subdomain }}
          currentProduct={currentProduct}
        />
      )}

      {/* Page Content */}
      <main>{children}</main>

      {/* Fixed Footer */}
      {site.footer && (
        <SectionComponent
          section={site.footer as Section}
          {...baseProps}
          products={site.products}
          site={{ subdomain: site.subdomain }}
          currentProduct={currentProduct}
        />
      )}
    </div>
  );
}
