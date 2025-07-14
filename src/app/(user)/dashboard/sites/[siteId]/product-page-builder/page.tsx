"use client";

import React, { useState, useEffect, useCallback } from "react";
// import { useRouter } from 'next/navigation'
import { builderAPI, Site, Section } from "@/lib/api";
import { Section as SectionComponent } from "@/builder/components/section";
import { SectionEditor } from "@/builder/components/section-editor";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import useCurrentUser from "@/hooks/useCurrentUser";
// import { SectionType } from '@/types/builder'

interface ProductPageBuilderProps {
  params: Promise<{
    siteId: string;
  }>;
}

export default function ProductPageBuilder({
  params,
}: ProductPageBuilderProps) {
  const { siteId } = React.use(params);
  const user = useCurrentUser();
  // const router = useRouter()
  const [site, setSite] = useState<Site | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSectionKey, setSelectedSectionKey] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock product for preview
  const mockProduct = {
    _id: "preview-product",
    title: "Sample Product",
    description:
      "This is how your product pages will look. You can customize the layout, sections, and styling.",
    basePrice: 99.99,
    price: 99.99,
    category: "Sample Category",
    images: [{ src: "/api/placeholder/600/600", alt: "Sample Product" }],
    hasVariants: true,
    variants: [
      { _key: "variant-1", name: "Small", price: 99.99 },
      { _key: "variant-2", name: "Medium", price: 109.99 },
      { _key: "variant-3", name: "Large", price: 119.99 },
    ],
    variantName: "Size",
    specifications: [
      { _key: "spec-1", name: "Material", value: "Premium Cotton" },
      { _key: "spec-2", name: "Weight", value: "200g" },
      { _key: "spec-3", name: "Care", value: "Machine washable" },
    ],
  };

  const loadSite = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const siteData = await builderAPI.getSite(siteId);
      setSite(siteData);

      // Load existing product page template or use defaults
      const defaultSections: Section[] = [
        { _type: "header", _key: "product-header" },
        {
          _type: "productDetails",
          _key: "product-details",
          layout: "side-by-side",
        },
        { _type: "footer", _key: "product-footer" },
      ];

      setSections(siteData.productPageTemplate?.sections || defaultSections);
    } catch (err) {
      setError("Failed to load site");
      console.error("Error loading site:", err);
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    if (user && siteId) {
      loadSite();
    }
  }, [user, siteId, loadSite]);

  const handleSave = async () => {
    try {
      setSaving(true);
      await builderAPI.updateSite(siteId, {
        productPageTemplate: {
          sections: sections,
        },
      });
      alert("Product page template saved successfully!");
    } catch (err) {
      setError("Failed to save product page template");
      console.error("Error saving:", err);
    } finally {
      setSaving(false);
    }
  };

  const addSection = (sectionType: string) => {
    const newSection: Section = {
      _type: sectionType,
      _key: `${sectionType}-${Date.now()}`,
      // Add default properties based on section type
      ...(sectionType === "productDetails" && { layout: "side-by-side" }),
    } as Section;

    setSections([...sections, newSection]);
  };

  const removeSection = (sectionKey: string) => {
    setSections(sections.filter((section) => section._key !== sectionKey));
    if (selectedSectionKey === sectionKey) {
      setSelectedSectionKey(null);
    }
  };

  const updateSection = (updatedSection: Section) => {
    setSections(
      sections.map((section) =>
        section._key === updatedSection._key ? updatedSection : section
      )
    );
  };

  const handleDeleteSection = (sectionKey: string) => {
    setSections(sections.filter((section) => section._key !== sectionKey));
    if (selectedSectionKey === sectionKey) {
      setSelectedSectionKey(null);
    }
  };

  const handleDuplicateSection = (sectionKey: string) => {
    const sectionToDuplicate = sections.find((s) => s._key === sectionKey);
    if (sectionToDuplicate) {
      const duplicatedSection = {
        ...sectionToDuplicate,
        _key: `${sectionToDuplicate._type}-${Date.now()}`,
      };
      setSections([...sections, duplicatedSection]);
    }
  };

  // const moveSection = (fromIndex: number, toIndex: number) => {
  //   const newSections = [...sections]
  //   const [movedSection] = newSections.splice(fromIndex, 1)
  //   newSections.splice(toIndex, 0, movedSection)
  //   setSections(newSections)
  // }

  // const updateSection = (sectionKey: string, updates: Section) => {
  //   setSections(sections.map(section =>
  //     section._key === sectionKey
  //       ? { ...section, ...updates }
  //       : section
  //   ))
  // }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">
            Please sign in to access the builder
          </h2>
          <Link href="/auth/login" className="text-blue-600 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading product page builder...</p>
        </div>
      </div>
    );
  }

  if (error || !site) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error || "Site not found"}</p>
          <Link href="/dashboard" className="text-blue-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href={`/dashboard/sites/${siteId}`}>
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-semibold">Product Page Template</h1>
                <p className="text-sm text-gray-600">{site.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Template"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Builder Interface */}
      <div className="flex">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r h-screen overflow-y-auto">
          {/* Edit Section Panel */}
          {selectedSectionKey ? (
            <div className="p-4 border-b border-gray-200 overflow-y-auto flex-1">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-900">Edit Section</h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedSectionKey(null)}
                >
                  ✕
                </Button>
              </div>
              <SectionEditor
                section={sections.find((s) => s._key === selectedSectionKey)}
                pages={[]} // Product pages don't need page references
                siteId={site?._id}
                onUpdate={updateSection}
                onDelete={handleDeleteSection}
                onDuplicate={handleDuplicateSection}
              />
            </div>
          ) : (
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Add Sections</h2>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addSection("header")}
                >
                  Header
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addSection("productDetails")}
                >
                  Product Details
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addSection("productGrid")}
                >
                  Related Products
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addSection("footer")}
                >
                  Footer
                </Button>
              </div>

              <div className="mt-8">
                <h3 className="text-md font-semibold mb-4">Current Sections</h3>
                <div className="space-y-2">
                  {sections.map((section) => (
                    <div
                      key={section._key}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedSectionKey === section._key
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedSectionKey(section._key)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium capitalize">
                          {section._type}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSection(section._key);
                          }}
                          className="text-red-600 hover:text-red-700"
                        >
                          ×
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Preview Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div
                style={
                  {
                    "--primary-color": site.primaryColor,
                    "--secondary-color": site.secondaryColor,
                  } as React.CSSProperties
                }
              >
                {sections.map((section) => (
                  <SectionComponent
                    key={section._key}
                    section={section}
                    isPreview={false}
                    primaryColor={site.primaryColor}
                    secondaryColor={site.secondaryColor}
                    isSelected={selectedSectionKey === section._key}
                    onSelect={setSelectedSectionKey}
                    siteId={site._id}
                    products={site.products}
                    site={{ subdomain: site.subdomain }}
                    currentProduct={mockProduct}
                  />
                ))}
              </div>
            </div>

            {sections.length === 0 && (
              <div className="text-center py-16">
                <p className="text-gray-500 mb-4">No sections added yet</p>
                <p className="text-sm text-gray-400">
                  Add sections from the sidebar to start building your product
                  page template
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
