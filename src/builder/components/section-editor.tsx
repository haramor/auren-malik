/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Section,
  HeroSection,
  AboutSection,
  EcommerceHeroSection,
  ProductGridSection,
  CategoryGridSection,
  ProductDetailsSection,
  HeaderSection,
  FooterSection,
  FashionHeaderSection,
  FashionEcommerceHeroSection,
  FashionProductGridSection,
  FashionFooterSection,
  Page,
} from "@/types/builder";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Trash2, Copy } from "lucide-react";
import LinkPicker from "./link-picker";
import { ProductSelector } from "./product-selector";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ImageUpload } from "@/components/ui/image-upload";

interface SectionEditorProps {
  section?: Section;
  onUpdate: (section: Section) => void;
  onDelete?: (sectionKey: string) => void;
  onDuplicate?: (sectionKey: string) => void;
  pages?: Page[];
  siteId?: string; // Add siteId for product loading
}

export function SectionEditor({
  section,
  onUpdate,
  onDelete,
  onDuplicate,
  pages = [],
  siteId,
}: SectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  // Update local section when section prop changes
  useEffect(() => {
    if (section) {
      setLocalSection(section);
    }
  }, [section]);

  if (!section) return null;

  const handleSave = () => {
    if (localSection) {
      onUpdate({
        ...(localSection as Section),
        _type: section._type,
      } as Section);
    }
  };

  const renderEditor = () => {
    switch (section._type) {
      case "hero":
        const heroSection = localSection as HeroSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Headline
              </label>
              <input
                type="text"
                value={heroSection.headline || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...heroSection,
                    headline: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subheadline
              </label>
              <textarea
                value={heroSection.subheadline || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...heroSection,
                    subheadline: e.target.value,
                  })
                }
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Call to Action Text
              </label>
              <input
                type="text"
                value={heroSection.ctaText || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...heroSection,
                    ctaText: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CTA Link
              </label>
              <LinkPicker
                pages={pages}
                value={heroSection.ctaLink || ""}
                onChange={(val) =>
                  setLocalSection({
                    ...heroSection,
                    ctaLink: val,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={heroSection.layout}
                onChange={(e) =>
                  setLocalSection({
                    ...heroSection,
                    layout: e.target.value as "center" | "left" | "right",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="center">Center</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>
        );

      case "about":
        const aboutSection = localSection as AboutSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={aboutSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...aboutSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content
              </label>
              <textarea
                value={aboutSection.content?.[0]?.children?.[0]?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...aboutSection,
                    content: [
                      {
                        _type: "block",
                        children: [{ _type: "span", text: e.target.value }],
                      },
                    ],
                  })
                }
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={aboutSection.layout}
                onChange={(e) =>
                  setLocalSection({
                    ...aboutSection,
                    layout: e.target.value as
                      | "image-left"
                      | "image-right"
                      | "image-top",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="image-left">Image Left</option>
                <option value="image-right">Image Right</option>
                <option value="image-top">Image Top</option>
              </select>
            </div>
          </div>
        );

      case "ecommerceHero":
        const ecommerceHeroSection = localSection as EcommerceHeroSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={ecommerceHeroSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={ecommerceHeroSection.subtitle || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    subtitle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={ecommerceHeroSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    description: e.target.value,
                  })
                }
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Badge Text
              </label>
              <input
                type="text"
                value={ecommerceHeroSection.badge?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    badge: {
                      text: ecommerceHeroSection.badge?.text || "",
                      ...ecommerceHeroSection.badge,
                      color: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Button Text
              </label>
              <input
                type="text"
                value={ecommerceHeroSection.primaryButton?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    primaryButton: {
                      ...ecommerceHeroSection.primaryButton,
                      text: e.target.value,
                      href:
                        ecommerceHeroSection.primaryButton?.href || "/products",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Button Link
              </label>
              <LinkPicker
                pages={pages}
                value={ecommerceHeroSection.primaryButton?.href || ""}
                onChange={(val) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    primaryButton: {
                      ...ecommerceHeroSection.primaryButton,
                      text:
                        ecommerceHeroSection.primaryButton?.text || "Shop Now",
                      href: val,
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={ecommerceHeroSection.layout}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    layout: e.target.value as "centered" | "split",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="split">Split</option>
                <option value="centered">Centered</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Background Color
              </label>
              <input
                type="color"
                value={ecommerceHeroSection.backgroundColor || "#111111"}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    backgroundColor: e.target.value,
                  })
                }
                className="w-16 h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Badge Color
              </label>
              <input
                type="color"
                value={ecommerceHeroSection.badge?.color || "#3b82f6"}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    badge: {
                      text: ecommerceHeroSection.badge?.text || "",
                      ...ecommerceHeroSection.badge,
                      color: e.target.value,
                    },
                  })
                }
                className="w-16 h-10 border border-gray-300 rounded-md"
              />
            </div>
            {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Text Color
              </label>
              <input
                type="color"
                value={ecommerceHeroSection.textColor || "#ffffff"}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    textColor: e.target.value,
                  })
                }
                className="w-16 h-10 border border-gray-300 rounded-md"
              />
            </div> */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title Color
              </label>
              <input
                type="color"
                value={ecommerceHeroSection.titleColor || "#ffffff"}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    titleColor: e.target.value,
                  })
                }
                className="w-16 h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle Color
              </label>
              <input
                type="color"
                value={ecommerceHeroSection.subtitleColor || "#cccccc"}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    subtitleColor: e.target.value,
                  })
                }
                className="w-16 h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description Color
              </label>
              <input
                type="color"
                value={ecommerceHeroSection.descriptionColor || "#bbbbbb"}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    descriptionColor: e.target.value,
                  })
                }
                className="w-16 h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Font Family
              </label>
              <select
                value={ecommerceHeroSection.fontFamily || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    fontFamily: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-2"
              >
                <option value="">Default</option>
                <option value="Arial">Arial</option>
                <option value="Georgia">Georgia</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Verdana">Verdana</option>
                <option value="Tahoma">Tahoma</option>
                <option value="Trebuchet MS">Trebuchet MS</option>
                <option value="Impact">Impact</option>
                <option value="google:Roboto">Google: Roboto</option>
                <option value="google:Open Sans">Google: Open Sans</option>
                <option value="google:Montserrat">Google: Montserrat</option>
                <option value="google:Lato">Google: Lato</option>
                <option value="google:Oswald">Google: Oswald</option>
                <option value="google:Playfair Display">
                  Google: Playfair Display
                </option>
                <option value="google:Poppins">Google: Poppins</option>
                <option value="google:Raleway">Google: Raleway</option>
                <option value="google:Merriweather">
                  Google: Merriweather
                </option>
                <option value="google:Inter">Google: Inter</option>
              </select>
              <input
                type="text"
                placeholder="Custom Google Font (e.g. google:DM Sans)"
                value={ecommerceHeroSection.fontFamily || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...ecommerceHeroSection,
                    fontFamily: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
          </div>
        );

      case "productGrid":
        const productGridSection = localSection as ProductGridSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={productGridSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...productGridSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={productGridSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...productGridSection,
                    description: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>

            {/* Manual Product Selection */}
            {siteId && (
              <ProductSelector
                siteId={siteId}
                selectedProductIds={productGridSection.selectedProducts || []}
                onProductsChange={(productIds) =>
                  setLocalSection({
                    ...productGridSection,
                    selectedProducts: productIds,
                  })
                }
                maxProducts={productGridSection.maxProducts}
                label="Select Products for Grid"
              />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grid Columns
              </label>
              <select
                value={productGridSection.gridCols}
                onChange={(e) =>
                  setLocalSection({
                    ...productGridSection,
                    gridCols: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={1}>1 Column</option>
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
                <option value={5}>5 Columns</option>
                <option value={6}>6 Columns</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Products (0 for all)
              </label>
              <input
                type="number"
                value={productGridSection.maxProducts || 0}
                onChange={(e) =>
                  setLocalSection({
                    ...productGridSection,
                    maxProducts: parseInt(e.target.value) || undefined,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                View All Link
              </label>
              <LinkPicker
                pages={pages}
                value={productGridSection.viewAllLink || ""}
                onChange={(val) =>
                  setLocalSection({
                    ...productGridSection,
                    viewAllLink: val,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productGridSection.showTitle ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productGridSection,
                      showTitle: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Title
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productGridSection.showViewAllButton ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productGridSection,
                      showViewAllButton: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show View All Button
              </label>
            </div>
          </div>
        );

      case "categoryGrid":
        const categoryGridSection = localSection as CategoryGridSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category Name
              </label>
              <input
                type="text"
                value={categoryGridSection.categoryName || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...categoryGridSection,
                    categoryName: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category Slug
              </label>
              <input
                type="text"
                value={categoryGridSection.categorySlug || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...categoryGridSection,
                    categorySlug: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="e.g., apparel, accessories"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category Description
              </label>
              <textarea
                value={categoryGridSection.categoryDescription || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...categoryGridSection,
                    categoryDescription: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>

            {/* Manual Product Selection */}
            {siteId && (
              <ProductSelector
                siteId={siteId}
                selectedProductIds={categoryGridSection.selectedProducts || []}
                onProductsChange={(productIds) =>
                  setLocalSection({
                    ...categoryGridSection,
                    selectedProducts: productIds,
                  })
                }
                label="Select Products for Category"
              />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grid Columns
              </label>
              <select
                value={categoryGridSection.gridCols}
                onChange={(e) =>
                  setLocalSection({
                    ...categoryGridSection,
                    gridCols: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={1}>1 Column</option>
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
                <option value={5}>5 Columns</option>
                <option value={6}>6 Columns</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={categoryGridSection.showBreadcrumb ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...categoryGridSection,
                      showBreadcrumb: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Breadcrumb
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={categoryGridSection.showCategoryNavigation ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...categoryGridSection,
                      showCategoryNavigation: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Category Navigation
              </label>
            </div>
          </div>
        );

      case "productDetails":
        const productDetailsSection = localSection as ProductDetailsSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={productDetailsSection.layout || "side-by-side"}
                onChange={(e) =>
                  setLocalSection({
                    ...productDetailsSection,
                    layout: e.target.value as
                      | "side-by-side"
                      | "stacked"
                      | "full-width",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="side-by-side">Side by Side</option>
                <option value="stacked">Stacked</option>
                <option value="full-width">Full Width</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productDetailsSection.showQuantitySelector !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      showQuantitySelector: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Quantity Selector
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productDetailsSection.showAddToCartButton !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      showAddToCartButton: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Add to Cart Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productDetailsSection.showVariantSelector !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      showVariantSelector: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Variant Selector
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productDetailsSection.showDescription !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      showDescription: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Description
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productDetailsSection.showSpecifications !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      showSpecifications: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Specifications
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={productDetailsSection.showBreadcrumbs !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      showBreadcrumbs: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Breadcrumbs
              </label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Background Color
                </label>
                <input
                  type="color"
                  value={productDetailsSection.backgroundColor || "#ffffff"}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      backgroundColor: e.target.value,
                    })
                  }
                  className="w-full h-10 px-1 py-1 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Text Color
                </label>
                <input
                  type="color"
                  value={productDetailsSection.textColor || "#000000"}
                  onChange={(e) =>
                    setLocalSection({
                      ...productDetailsSection,
                      textColor: e.target.value,
                    })
                  }
                  className="w-full h-10 px-1 py-1 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>
        );

      case "header":
        const headerSection = localSection as HeaderSection;
        return (
          <div className="space-y-4">
            <div>
              <ImageUpload
                value={headerSection.logo?.src || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...headerSection,
                    logo: {
                      ...headerSection.logo,
                      src: url,
                      alt: headerSection.logo?.alt || "Logo",
                    },
                  })
                }
                label="Logo"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Alt Text
              </Label>
              <Input
                type="text"
                value={headerSection.logo?.alt || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...headerSection,
                    logo: {
                      ...headerSection.logo,
                      src: headerSection.logo?.src || "",
                      alt: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Logo"
              />
            </div>
            {/* Navigation Links */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Navigation Links
              </label>
              <div className="space-y-2">
                {(headerSection.externalLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(headerSection.externalLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...headerSection,
                            externalLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Link name (e.g., About)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(headerSection.externalLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...headerSection,
                            externalLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/about or https://..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            headerSection.externalLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...headerSection,
                            externalLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...headerSection,
                      externalLinks: [
                        ...(headerSection.externalLinks || []),
                        { name: "", href: "", external: false },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Navigation Link
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={headerSection.showSearch ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...headerSection,
                      showSearch: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Search Bar
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={headerSection.showCart ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...headerSection,
                      showCart: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Cart Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={headerSection.isSticky ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...headerSection,
                      isSticky: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Sticky Header
              </label>
            </div>
          </div>
        );

      case "footer":
        const footerSection = localSection as FooterSection;
        return (
          <div className="space-y-4">
            <div>
              <ImageUpload
                value={footerSection.logo?.src || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...footerSection,
                    logo: {
                      ...footerSection.logo,
                      src: url,
                      alt: footerSection.logo?.alt || "Logo",
                    },
                  })
                }
                label="Logo"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Alt Text
              </Label>
              <Input
                type="text"
                value={footerSection.logo?.alt || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...footerSection,
                    logo: {
                      ...footerSection.logo,
                      src: footerSection.logo?.src || "",
                      alt: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Logo"
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </Label>
              <Textarea
                value={footerSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...footerSection,
                    description: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Store powered by Elevyn."
              />
            </div>

            {/* Social Links Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Social Links
              </label>
              <div className="space-y-2">
                {(footerSection.socialLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(footerSection.socialLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...footerSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Platform name (e.g., Twitter)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(footerSection.socialLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...footerSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="https://twitter.com/..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            footerSection.socialLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...footerSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...footerSection,
                      socialLinks: [
                        ...(footerSection.socialLinks || []),
                        { name: "", href: "", icon: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Social Link
                </button>
              </div>
            </div>

            {/* Company Links Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Links
              </label>
              <div className="space-y-2">
                {(footerSection.companyLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(footerSection.companyLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...footerSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Link name (e.g., About Us)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(footerSection.companyLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...footerSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/about"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            footerSection.companyLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...footerSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...footerSection,
                      companyLinks: [
                        ...(footerSection.companyLinks || []),
                        { name: "", href: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Company Link
                </button>
              </div>
            </div>
          </div>
        );

      // Fashion theme section editors
      case "fashionHeader":
        const fashionHeaderSection = localSection as FashionHeaderSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand Title
              </label>
              <input
                type="text"
                value={fashionHeaderSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionHeaderSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="LUXE"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text (if no image)
              </label>
              <input
                type="text"
                value={fashionHeaderSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionHeaderSection,
                    logo: {
                      ...fashionHeaderSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="LUXE"
              />
            </div>

            <div>
              <ImageUpload
                value={fashionHeaderSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...fashionHeaderSection,
                    logo: {
                      ...fashionHeaderSection.logo,
                      image: url,
                    },
                  })
                }
                label="Logo Image (optional)"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>

            {/* Navigation Links */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Navigation Menu
              </label>
              <div className="space-y-2">
                {(fashionHeaderSection.navigation || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fashionHeaderSection.navigation || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fashionHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Menu item (e.g., New)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fashionHeaderSection.navigation || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fashionHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/new"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fashionHeaderSection.navigation || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fashionHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fashionHeaderSection,
                      navigation: [
                        ...(fashionHeaderSection.navigation || []),
                        { name: "", href: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Menu Item
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionHeaderSection.showSearch ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionHeaderSection,
                      showSearch: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Search Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionHeaderSection.showAccount ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionHeaderSection,
                      showAccount: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Account Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionHeaderSection.showCart ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionHeaderSection,
                      showCart: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Cart Button
              </label>
            </div>
          </div>
        );

      case "fashionEcommerceHero":
        const fashionEcommerceHeroSection =
          localSection as FashionEcommerceHeroSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={fashionEcommerceHeroSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Luxury Fashion Collection"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={fashionEcommerceHeroSection.subtitle || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    subtitle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Autumn/Winter 2024"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={fashionEcommerceHeroSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    description: e.target.value,
                  })
                }
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Discover our exclusive collection of premium fashion pieces."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Badge Text
              </label>
              <input
                type="text"
                value={fashionEcommerceHeroSection.badge?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    badge: {
                      text: ecommerceHeroSection.badge?.text || "",
                      ...fashionEcommerceHeroSection.badge,
                      color: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="New Collection"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Button Text
              </label>
              <input
                type="text"
                value={fashionEcommerceHeroSection.primaryButton?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    primaryButton: {
                      ...fashionEcommerceHeroSection.primaryButton,
                      text: e.target.value,
                      href:
                        fashionEcommerceHeroSection.primaryButton?.href ||
                        "/products",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Shop Now"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Button Link
              </label>
              <LinkPicker
                pages={pages}
                value={fashionEcommerceHeroSection.primaryButton?.href || ""}
                onChange={(val) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    primaryButton: {
                      ...fashionEcommerceHeroSection.primaryButton,
                      text:
                        fashionEcommerceHeroSection.primaryButton?.text ||
                        "Shop Now",
                      href: val,
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Secondary Button Text
              </label>
              <input
                type="text"
                value={fashionEcommerceHeroSection.secondaryButton?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    secondaryButton: {
                      ...fashionEcommerceHeroSection.secondaryButton,
                      text: e.target.value,
                      href:
                        fashionEcommerceHeroSection.secondaryButton?.href ||
                        "/lookbook",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="View Lookbook"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hero Image URL
              </label>
              <input
                type="text"
                value={fashionEcommerceHeroSection.heroImage?.src || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    heroImage: {
                      ...fashionEcommerceHeroSection.heroImage,
                      src: e.target.value,
                      alt:
                        fashionEcommerceHeroSection.heroImage?.alt ||
                        "Fashion hero image",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/fashion-hero.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={fashionEcommerceHeroSection.layout}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionEcommerceHeroSection,
                    layout: e.target.value as "centered" | "split",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="split">Split</option>
                <option value="centered">Centered</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionEcommerceHeroSection.showGlowEffects ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionEcommerceHeroSection,
                      showGlowEffects: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Glow Effects
              </label>
            </div>
          </div>
        );

      case "fashionProductGrid":
        const fashionProductGridSection =
          localSection as FashionProductGridSection;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={fashionProductGridSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionProductGridSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Featured Products"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={fashionProductGridSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionProductGridSection,
                    description: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Curated selection from our latest collection"
              />
            </div>

            {/* Manual Product Selection */}
            {siteId && (
              <ProductSelector
                siteId={siteId}
                selectedProductIds={
                  fashionProductGridSection.selectedProducts || []
                }
                onProductsChange={(productIds) =>
                  setLocalSection({
                    ...fashionProductGridSection,
                    selectedProducts: productIds,
                  })
                }
                maxProducts={fashionProductGridSection.maxProducts}
                label="Select Products for Fashion Grid"
              />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grid Columns
              </label>
              <select
                value={fashionProductGridSection.gridCols}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionProductGridSection,
                    gridCols: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns (Recommended)</option>
                <option value={5}>5 Columns</option>
                <option value={6}>6 Columns</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Products (0 for all)
              </label>
              <input
                type="number"
                value={fashionProductGridSection.maxProducts || 0}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionProductGridSection,
                    maxProducts: parseInt(e.target.value) || undefined,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                View All Link
              </label>
              <LinkPicker
                pages={pages}
                value={fashionProductGridSection.viewAllLink || ""}
                onChange={(val) =>
                  setLocalSection({
                    ...fashionProductGridSection,
                    viewAllLink: val,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                View All Button Text
              </label>
              <input
                type="text"
                value={fashionProductGridSection.viewAllText || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionProductGridSection,
                    viewAllText: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="View all"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionProductGridSection.showTitle ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionProductGridSection,
                      showTitle: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Section Title
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionProductGridSection.showDescription ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionProductGridSection,
                      showDescription: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Description
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionProductGridSection.showViewAllButton ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionProductGridSection,
                      showViewAllButton: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show View All Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fashionProductGridSection.showCategory ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fashionProductGridSection,
                      showCategory: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Product Categories
              </label>
            </div>
          </div>
        );

      case "fashionFooter":
        const fashionFooterSection = localSection as FashionFooterSection;
        return (
          <div className="space-y-4">
            <div>
              <ImageUpload
                value={fashionFooterSection.logo?.src || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...fashionFooterSection,
                    logo: {
                      ...fashionFooterSection.logo,
                      src: url,
                      alt: fashionFooterSection.logo?.alt || "Logo",
                    },
                  })
                }
                label="Logo"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Alt Text
              </Label>
              <Input
                type="text"
                value={fashionFooterSection.logo?.alt || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionFooterSection,
                    logo: {
                      ...fashionFooterSection.logo,
                      src: fashionFooterSection.logo?.src || "",
                      alt: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Fashion Brand Logo"
              />
            </div>
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </Label>
              <Textarea
                value={fashionFooterSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fashionFooterSection,
                    description: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Luxury fashion powered by Elevyn."
              />
            </div>

            {/* Social Links Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Social Links
              </label>
              <div className="space-y-2">
                {(fashionFooterSection.socialLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fashionFooterSection.socialLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fashionFooterSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Platform (e.g., Instagram)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fashionFooterSection.socialLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fashionFooterSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="https://instagram.com/..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fashionFooterSection.socialLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fashionFooterSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fashionFooterSection,
                      socialLinks: [
                        ...(fashionFooterSection.socialLinks || []),
                        { name: "", href: "", icon: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Social Link
                </button>
              </div>
            </div>

            {/* Company Links Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Links
              </label>
              <div className="space-y-2">
                {(fashionFooterSection.companyLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fashionFooterSection.companyLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fashionFooterSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Link name (e.g., Our Story)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fashionFooterSection.companyLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fashionFooterSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/about"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fashionFooterSection.companyLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fashionFooterSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fashionFooterSection,
                      companyLinks: [
                        ...(fashionFooterSection.companyLinks || []),
                        { name: "", href: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Company Link
                </button>
              </div>
            </div>
          </div>
        );

      // Fitness theme section editors
      case "fitnessHeader":
        const fitnessHeaderSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand Title
              </label>
              <input
                type="text"
                value={fitnessHeaderSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessHeaderSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="FITLIFE"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text (if no image)
              </label>
              <input
                type="text"
                value={fitnessHeaderSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessHeaderSection,
                    logo: {
                      ...fitnessHeaderSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="FITLIFE"
              />
            </div>
            <div>
              <ImageUpload
                value={fitnessHeaderSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...fitnessHeaderSection,
                    logo: {
                      ...fitnessHeaderSection.logo,
                      image: url,
                    },
                  })
                }
                label="Logo Image (optional)"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Navigation Menu
              </label>
              <div className="space-y-2">
                {(fitnessHeaderSection.navigation || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessHeaderSection.navigation || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fitnessHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Menu item (e.g., Shop)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessHeaderSection.navigation || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fitnessHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/shop"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fitnessHeaderSection.navigation || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fitnessHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fitnessHeaderSection,
                      navigation: [
                        ...(fitnessHeaderSection.navigation || []),
                        { name: "", href: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Menu Item
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessHeaderSection.showSearch ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessHeaderSection,
                      showSearch: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Search Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessHeaderSection.showAccount ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessHeaderSection,
                      showAccount: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Account Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessHeaderSection.showCart ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessHeaderSection,
                      showCart: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Cart Button
              </label>
            </div>
          </div>
        );
      case "fitnessEcommerceHero":
        const fitnessEcommerceHeroSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={fitnessEcommerceHeroSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Unleash Your Potential"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={fitnessEcommerceHeroSection.subtitle || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    subtitle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Gear for Every Athlete"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={fitnessEcommerceHeroSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    description: e.target.value,
                  })
                }
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Shop the latest in fitness apparel and equipment. Built for performance, designed for you."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Badge Text
              </label>
              <input
                type="text"
                value={fitnessEcommerceHeroSection.badge?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    badge: {
                      text: ecommerceHeroSection.badge?.text || "",
                      ...fitnessEcommerceHeroSection.badge,
                      color: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="NEW"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Button Text
              </label>
              <input
                type="text"
                value={fitnessEcommerceHeroSection.primaryButton?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    primaryButton: {
                      ...fitnessEcommerceHeroSection.primaryButton,
                      text: e.target.value,
                      href:
                        fitnessEcommerceHeroSection.primaryButton?.href ||
                        "/products",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Shop Fitness Gear"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Button Link
              </label>
              <input
                type="text"
                value={fitnessEcommerceHeroSection.primaryButton?.href || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    primaryButton: {
                      ...fitnessEcommerceHeroSection.primaryButton,
                      href: e.target.value,
                      text:
                        fitnessEcommerceHeroSection.primaryButton?.text ||
                        "Shop Fitness Gear",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/products"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Secondary Button Text
              </label>
              <input
                type="text"
                value={fitnessEcommerceHeroSection.secondaryButton?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    secondaryButton: {
                      ...fitnessEcommerceHeroSection.secondaryButton,
                      text: e.target.value,
                      href:
                        fitnessEcommerceHeroSection.secondaryButton?.href ||
                        "/programs",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Explore Programs"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hero Image URL
              </label>
              <input
                type="text"
                value={fitnessEcommerceHeroSection.heroImage?.src || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    heroImage: {
                      ...fitnessEcommerceHeroSection.heroImage,
                      src: e.target.value,
                      alt:
                        fitnessEcommerceHeroSection.heroImage?.alt ||
                        "Fitness Hero",
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="/fitness-hero.png"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={fitnessEcommerceHeroSection.layout}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessEcommerceHeroSection,
                    layout: e.target.value as "centered" | "split",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="split">Split Layout</option>
                <option value="centered">Centered Layout</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessEcommerceHeroSection.showGlowEffects ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessEcommerceHeroSection,
                      showGlowEffects: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Glow Effects
              </label>
            </div>
          </div>
        );
      case "fitnessProductGrid":
        const fitnessProductGridSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={fitnessProductGridSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessProductGridSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Featured Fitness Gear"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={fitnessProductGridSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessProductGridSection,
                    description: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Top picks for your workout journey."
              />
            </div>
            {/* Manual Product Selection */}
            {siteId && (
              <ProductSelector
                siteId={siteId}
                selectedProductIds={
                  fitnessProductGridSection.selectedProducts || []
                }
                onProductsChange={(productIds) =>
                  setLocalSection({
                    ...fitnessProductGridSection,
                    selectedProducts: productIds,
                  })
                }
                maxProducts={fitnessProductGridSection.maxProducts}
                label="Select Products for Fitness Grid"
              />
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grid Columns
              </label>
              <select
                value={fitnessProductGridSection.gridCols}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessProductGridSection,
                    gridCols: parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns (Recommended)</option>
                <option value={5}>5 Columns</option>
                <option value={6}>6 Columns</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Products (0 for all)
              </label>
              <input
                type="number"
                value={fitnessProductGridSection.maxProducts || 0}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessProductGridSection,
                    maxProducts: parseInt(e.target.value) || undefined,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                View All Link
              </label>
              <LinkPicker
                pages={pages}
                value={fitnessProductGridSection.viewAllLink || ""}
                onChange={(val) =>
                  setLocalSection({
                    ...fitnessProductGridSection,
                    viewAllLink: val,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                View All Button Text
              </label>
              <input
                type="text"
                value={fitnessProductGridSection.viewAllText || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessProductGridSection,
                    viewAllText: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="View all"
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessProductGridSection.showTitle ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessProductGridSection,
                      showTitle: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Section Title
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessProductGridSection.showDescription ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessProductGridSection,
                      showDescription: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Description
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessProductGridSection.showViewAllButton ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessProductGridSection,
                      showViewAllButton: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show View All Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fitnessProductGridSection.showCategory ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...fitnessProductGridSection,
                      showCategory: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Product Categories
              </label>
            </div>
          </div>
        );
      case "fitnessFooter":
        const fitnessFooterSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text
              </label>
              <input
                type="text"
                value={fitnessFooterSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessFooterSection,
                    logo: {
                      ...fitnessFooterSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="FITLIFE"
              />
            </div>
            <div>
              <ImageUpload
                value={fitnessFooterSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...fitnessFooterSection,
                    logo: {
                      ...fitnessFooterSection.logo,
                      image: url,
                    },
                  })
                }
                label="Logo Image (optional)"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={fitnessFooterSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...fitnessFooterSection,
                    description: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Elevate your fitness journey. Gear up with FITLIFE."
              />
            </div>
            {/* Social Links */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Social Links
              </label>
              <div className="space-y-2">
                {(fitnessFooterSection.socialLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.socialLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Platform (e.g., Instagram)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.socialLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="https://instagram.com/..."
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fitnessFooterSection.socialLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fitnessFooterSection,
                            socialLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fitnessFooterSection,
                      socialLinks: [
                        ...(fitnessFooterSection.socialLinks || []),
                        { name: "", href: "", icon: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Social Link
                </button>
              </div>
            </div>
            {/* Company Links */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Links
              </label>
              <div className="space-y-2">
                {(fitnessFooterSection.companyLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.companyLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Link name (e.g., About)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.companyLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/about"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fitnessFooterSection.companyLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fitnessFooterSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fitnessFooterSection,
                      companyLinks: [
                        ...(fitnessFooterSection.companyLinks || []),
                        { name: "", href: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Company Link
                </button>
              </div>
            </div>
            {/* Support Links */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Support Links
              </label>
              <div className="space-y-2">
                {(fitnessFooterSection.supportLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.supportLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            supportLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Link name (e.g., FAQ)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.supportLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            supportLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/faq"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fitnessFooterSection.supportLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fitnessFooterSection,
                            supportLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fitnessFooterSection,
                      supportLinks: [
                        ...(fitnessFooterSection.supportLinks || []),
                        { name: "", href: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Support Link
                </button>
              </div>
            </div>
            {/* Legal Links */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Legal Links
              </label>
              <div className="space-y-2">
                {(fitnessFooterSection.legalLinks || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.legalLinks || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            legalLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Link name (e.g., Terms)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(fitnessFooterSection.legalLinks || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...fitnessFooterSection,
                            legalLinks: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/terms"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            fitnessFooterSection.legalLinks || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...fitnessFooterSection,
                            legalLinks: newLinks,
                          });
                        }}
                        className="px-2 py-2 text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalSection({
                      ...fitnessFooterSection,
                      legalLinks: [
                        ...(fitnessFooterSection.legalLinks || []),
                        { name: "", href: "" },
                      ],
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Legal Link
                </button>
              </div>
            </div>
          </div>
        );

      // Performance Theme Cases
      case "performanceHeader":
        const performanceHeaderSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text
              </label>
              <input
                type="text"
                value={performanceHeaderSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceHeaderSection,
                    logo: {
                      ...performanceHeaderSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="yourbrand"
              />
            </div>
            <div>
              <ImageUpload
                value={performanceHeaderSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...performanceHeaderSection,
                    logo: {
                      ...performanceHeaderSection.logo,
                      image: url,
                    },
                  })
                }
                label="Logo Image (optional)"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Navigation Menu
              </label>
              <div className="space-y-2">
                {(performanceHeaderSection.navigation || []).map(
                  (link: any, index: number) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={link.name || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(performanceHeaderSection.navigation || []),
                          ];
                          newLinks[index] = { ...link, name: e.target.value };
                          setLocalSection({
                            ...performanceHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Menu item (e.g., WOMEN)"
                      />
                      <input
                        type="text"
                        value={link.href || ""}
                        onChange={(e) => {
                          const newLinks = [
                            ...(performanceHeaderSection.navigation || []),
                          ];
                          newLinks[index] = { ...link, href: e.target.value };
                          setLocalSection({
                            ...performanceHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/women"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newLinks = (
                            performanceHeaderSection.navigation || []
                          ).filter((_: any, i: number) => i !== index);
                          setLocalSection({
                            ...performanceHeaderSection,
                            navigation: newLinks,
                          });
                        }}
                        className="px-3 py-2 text-red-600 hover:text-red-800"
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    const newLinks = [
                      ...(performanceHeaderSection.navigation || []),
                      { name: "", href: "" },
                    ];
                    setLocalSection({
                      ...performanceHeaderSection,
                      navigation: newLinks,
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  + Add Menu Item
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceHeaderSection.showCart !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceHeaderSection,
                      showCart: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Cart
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceHeaderSection.showAccount !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceHeaderSection,
                      showAccount: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Account
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceHeaderSection.showSearch !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceHeaderSection,
                      showSearch: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Search
              </label>
            </div>
          </div>
        );

      case "performanceEcommerceHero":
        const performanceHeroSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={performanceHeroSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceHeroSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="UNLOCK YOUR POTENTIAL"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={performanceHeroSection.subtitle || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceHeroSection,
                    subtitle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Performance Apparel"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={performanceHeroSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceHeroSection,
                    description: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows={3}
                placeholder="Elevate your training with premium athletic wear designed for peak performance."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Badge Text
              </label>
              <input
                type="text"
                value={performanceHeroSection.badge?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceHeroSection,
                    badge: {
                      text: ecommerceHeroSection.badge?.text || "",
                      ...performanceHeroSection.badge,
                      color: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="NEW COLLECTION"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={performanceHeroSection.primaryButton?.text || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceHeroSection,
                      primaryButton: {
                        ...performanceHeroSection.primaryButton,
                        text: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="SHOP NOW"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primary Button Link
                </label>
                <input
                  type="text"
                  value={performanceHeroSection.primaryButton?.href || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceHeroSection,
                      primaryButton: {
                        ...performanceHeroSection.primaryButton,
                        href: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/products"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Secondary Button Text
                </label>
                <input
                  type="text"
                  value={performanceHeroSection.secondaryButton?.text || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceHeroSection,
                      secondaryButton: {
                        ...performanceHeroSection.secondaryButton,
                        text: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="EXPLORE"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Secondary Button Link
                </label>
                <input
                  type="text"
                  value={performanceHeroSection.secondaryButton?.href || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceHeroSection,
                      secondaryButton: {
                        ...performanceHeroSection.secondaryButton,
                        href: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/collections"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={performanceHeroSection.layout || "split"}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceHeroSection,
                    layout: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="split">Split Layout</option>
                <option value="centered">Centered Layout</option>
              </select>
            </div>
          </div>
        );

      case "performanceProductGrid":
        const performanceGridSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={performanceGridSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceGridSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="FEATURED PRODUCTS"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={performanceGridSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceGridSection,
                    description: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows={2}
                placeholder="Discover our latest high-performance athletic wear"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grid Columns
              </label>
              <select
                value={performanceGridSection.gridCols || 4}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceGridSection,
                    gridCols: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Products
              </label>
              <input
                type="number"
                value={performanceGridSection.maxProducts || 8}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceGridSection,
                    maxProducts: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                min="1"
                max="20"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  View All Button Text
                </label>
                <input
                  type="text"
                  value={performanceGridSection.viewAllText || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceGridSection,
                      viewAllText: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="VIEW ALL"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  View All Link
                </label>
                <input
                  type="text"
                  value={performanceGridSection.viewAllLink || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceGridSection,
                      viewAllLink: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/products"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceGridSection.showTitle !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceGridSection,
                      showTitle: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Title
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceGridSection.showDescription !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceGridSection,
                      showDescription: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Description
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceGridSection.showViewAllButton !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceGridSection,
                      showViewAllButton: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show View All Button
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceGridSection.showCategory !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceGridSection,
                      showCategory: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Category
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={performanceGridSection.showFeaturedOnly === true}
                  onChange={(e) =>
                    setLocalSection({
                      ...performanceGridSection,
                      showFeaturedOnly: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Featured Products Only
              </label>
            </div>
          </div>
        );

      case "performanceFooter":
        const performanceFooterSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text
              </label>
              <input
                type="text"
                value={performanceFooterSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceFooterSection,
                    logo: {
                      ...performanceFooterSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="yourbrand"
              />
            </div>
            <div>
              <ImageUpload
                value={performanceFooterSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...performanceFooterSection,
                    logo: {
                      ...performanceFooterSection.logo,
                      image: url,
                    },
                  })
                }
                label="Logo Image (optional)"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={performanceFooterSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...performanceFooterSection,
                    description: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows={3}
                placeholder="Unlock your potential with premium athletic wear designed for peak performance."
              />
            </div>
          </div>
        );

      // Tavi Theme Cases
      case "taviHeader":
        const taviHeaderSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text
              </label>
              <input
                type="text"
                value={taviHeaderSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviHeaderSection,
                    logo: {
                      ...taviHeaderSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Lazy Rani"
              />
            </div>
            <div>
              <ImageUpload
                value={taviHeaderSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...taviHeaderSection,
                    logo: {
                      ...taviHeaderSection.logo,
                      image: url,
                    },
                  })
                }
                label="Logo Image (optional)"
                className="h-16"
                heightClass="h-12"
                maxSizeMB={5}
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={taviHeaderSection.showCart !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeaderSection,
                      showCart: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Cart
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={taviHeaderSection.showAccount !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeaderSection,
                      showAccount: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Account
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={taviHeaderSection.showSearch !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeaderSection,
                      showSearch: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Search
              </label>
            </div>
          </div>
        );

      case "taviEcommerceHero":
        const taviHeroSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={taviHeroSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviHeroSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Summer Staples"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={taviHeroSection.subtitle || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviHeroSection,
                    subtitle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Effortless elegance for every occasion"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={taviHeroSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviHeroSection,
                    description: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows={3}
                placeholder="Discover our curated collection of feminine pieces that blend comfort with sophisticated style."
              />
            </div>
            <div>
              <label className="flex items-center mb-4">
                <input
                  type="checkbox"
                  checked={taviHeroSection.showBadge !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeroSection,
                      showBadge: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Badge
              </label>
              {taviHeroSection.showBadge !== false && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    value={taviHeroSection.badge?.text || ""}
                    onChange={(e) =>
                      setLocalSection({
                        ...taviHeroSection,
                        badge: {
                          text: ecommerceHeroSection.badge?.text || "",
                          ...taviHeroSection.badge,
                          color: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="New Collection"
                  />
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={taviHeroSection.primaryButton?.text || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeroSection,
                      primaryButton: {
                        ...taviHeroSection.primaryButton,
                        text: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Shop Now"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primary Button Link
                </label>
                <input
                  type="text"
                  value={taviHeroSection.primaryButton?.href || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeroSection,
                      primaryButton: {
                        ...taviHeroSection.primaryButton,
                        href: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/products"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Secondary Button Text
                </label>
                <input
                  type="text"
                  value={taviHeroSection.secondaryButton?.text || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeroSection,
                      secondaryButton: {
                        ...taviHeroSection.secondaryButton,
                        text: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="View Lookbook"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Secondary Button Link
                </label>
                <input
                  type="text"
                  value={taviHeroSection.secondaryButton?.href || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviHeroSection,
                      secondaryButton: {
                        ...taviHeroSection.secondaryButton,
                        href: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="/lookbook"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layout
              </label>
              <select
                value={taviHeroSection.layout || "centered"}
                onChange={(e) =>
                  setLocalSection({
                    ...taviHeroSection,
                    layout: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="centered">Centered</option>
                <option value="split">Split</option>
              </select>
            </div>
          </div>
        );

      case "taviProductGrid":
        const taviGridSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={taviGridSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviGridSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Featured Products"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={taviGridSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviGridSection,
                    description: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows={3}
                placeholder="Discover our curated selection of elegant pieces"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grid Columns
              </label>
              <select
                value={taviGridSection.gridCols || 4}
                onChange={(e) =>
                  setLocalSection({
                    ...taviGridSection,
                    gridCols: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </div>
            {/* Manual Product Selection */}
            {siteId && (
              <ProductSelector
                siteId={siteId}
                selectedProductIds={taviGridSection.selectedProducts || []}
                onProductsChange={(productIds) =>
                  setLocalSection({
                    ...taviGridSection,
                    selectedProducts: productIds,
                  })
                }
              />
            )}
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={taviGridSection.showTitle !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviGridSection,
                      showTitle: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Title
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={taviGridSection.showDescription !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviGridSection,
                      showDescription: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Description
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={taviGridSection.showViewAllButton !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviGridSection,
                      showViewAllButton: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show View All Button
              </label>
            </div>
          </div>
        );

      case "taviFooter":
        const taviFooterSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text
              </label>
              <input
                type="text"
                value={taviFooterSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviFooterSection,
                    logo: {
                      ...taviFooterSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Lazy Rani"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={taviFooterSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...taviFooterSection,
                    description: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows={3}
                placeholder="Effortless elegance for the modern woman. Discover pieces that blend comfort with sophisticated style."
              />
            </div>

            {/* Company Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="showCompanySection"
                  checked={taviFooterSection.showCompanySection !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviFooterSection,
                      showCompanySection: e.target.checked,
                    })
                  }
                  className="rounded border-gray-300"
                />
                <label
                  htmlFor="showCompanySection"
                  className="text-sm font-medium text-gray-700"
                >
                  Show Company Section
                </label>
              </div>
              {taviFooterSection.showCompanySection !== false && (
                <div className="ml-6 space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Section Title
                    </label>
                    <input
                      type="text"
                      value={taviFooterSection.companyTitle || "Company"}
                      onChange={(e) =>
                        setLocalSection({
                          ...taviFooterSection,
                          companyTitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="Company"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Links
                    </label>
                    <div className="space-y-3">
                      {(
                        taviFooterSection.companyLinks || [
                          { name: "About Us", href: "/about" },
                          { name: "Contact Us", href: "/contact" },
                        ]
                      ).map((link: any, index: number) => (
                        <div key={index} className="flex gap-2 items-start">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={link.name || ""}
                              onChange={(e) => {
                                const currentLinks =
                                  taviFooterSection.companyLinks || [
                                    { name: "About Us", href: "/about" },
                                    { name: "Contact Us", href: "/contact" },
                                  ];
                                const newLinks = [...currentLinks];
                                newLinks[index] = {
                                  ...newLinks[index],
                                  name: e.target.value,
                                };
                                setLocalSection({
                                  ...taviFooterSection,
                                  companyLinks: newLinks,
                                });
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="Link name"
                            />
                          </div>
                          <div className="flex-1">
                            <input
                              type="text"
                              value={link.href || ""}
                              onChange={(e) => {
                                const currentLinks =
                                  taviFooterSection.companyLinks || [
                                    { name: "About Us", href: "/about" },
                                    { name: "Contact Us", href: "/contact" },
                                  ];
                                const newLinks = [...currentLinks];
                                newLinks[index] = {
                                  ...newLinks[index],
                                  href: e.target.value,
                                };
                                setLocalSection({
                                  ...taviFooterSection,
                                  companyLinks: newLinks,
                                });
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="/about"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const currentLinks =
                                taviFooterSection.companyLinks || [
                                  { name: "About Us", href: "/about" },
                                  { name: "Contact Us", href: "/contact" },
                                ];
                              const newLinks = currentLinks.filter(
                                (_: any, i: number) => i !== index
                              );
                              setLocalSection({
                                ...taviFooterSection,
                                companyLinks: newLinks,
                              });
                            }}
                            className="px-2 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const currentLinks =
                            taviFooterSection.companyLinks || [
                              { name: "About Us", href: "/about" },
                              { name: "Contact Us", href: "/contact" },
                            ];
                          const newLinks = [
                            ...currentLinks,
                            { name: "", href: "" },
                          ];
                          setLocalSection({
                            ...taviFooterSection,
                            companyLinks: newLinks,
                          });
                        }}
                        className="w-full px-3 py-2 border border-dashed border-gray-300 rounded-md text-sm text-gray-600 hover:text-gray-800 hover:border-gray-400 transition-colors"
                      >
                        + Add Link
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Support Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="showSupportSection"
                  checked={taviFooterSection.showSupportSection !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviFooterSection,
                      showSupportSection: e.target.checked,
                    })
                  }
                  className="rounded border-gray-300"
                />
                <label
                  htmlFor="showSupportSection"
                  className="text-sm font-medium text-gray-700"
                >
                  Show Support Section
                </label>
              </div>
              {taviFooterSection.showSupportSection !== false && (
                <div className="ml-6 space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Support Section Title
                    </label>
                    <input
                      type="text"
                      value={taviFooterSection.supportTitle || "Support"}
                      onChange={(e) =>
                        setLocalSection({
                          ...taviFooterSection,
                          supportTitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="Support"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Support Links
                    </label>
                    <div className="space-y-3">
                      {(
                        taviFooterSection.supportLinks || [
                          { name: "Help Center", href: "/help" },
                          { name: "Size Guide", href: "/size-guide" },
                        ]
                      ).map((link: any, index: number) => (
                        <div key={index} className="flex gap-2 items-start">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={link.name || ""}
                              onChange={(e) => {
                                const currentLinks =
                                  taviFooterSection.supportLinks || [
                                    { name: "Help Center", href: "/help" },
                                    { name: "Size Guide", href: "/size-guide" },
                                  ];
                                const newLinks = [...currentLinks];
                                newLinks[index] = {
                                  ...newLinks[index],
                                  name: e.target.value,
                                };
                                setLocalSection({
                                  ...taviFooterSection,
                                  supportLinks: newLinks,
                                });
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="Link name"
                            />
                          </div>
                          <div className="flex-1">
                            <input
                              type="text"
                              value={link.href || ""}
                              onChange={(e) => {
                                const currentLinks =
                                  taviFooterSection.supportLinks || [
                                    { name: "Help Center", href: "/help" },
                                    { name: "Size Guide", href: "/size-guide" },
                                  ];
                                const newLinks = [...currentLinks];
                                newLinks[index] = {
                                  ...newLinks[index],
                                  href: e.target.value,
                                };
                                setLocalSection({
                                  ...taviFooterSection,
                                  supportLinks: newLinks,
                                });
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="/help"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const currentLinks =
                                taviFooterSection.supportLinks || [
                                  { name: "Help Center", href: "/help" },
                                  { name: "Size Guide", href: "/size-guide" },
                                ];
                              const newLinks = currentLinks.filter(
                                (_: any, i: number) => i !== index
                              );
                              setLocalSection({
                                ...taviFooterSection,
                                supportLinks: newLinks,
                              });
                            }}
                            className="px-2 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const currentLinks =
                            taviFooterSection.supportLinks || [
                              { name: "Help Center", href: "/help" },
                              { name: "Size Guide", href: "/size-guide" },
                            ];
                          const newLinks = [
                            ...currentLinks,
                            { name: "", href: "" },
                          ];
                          setLocalSection({
                            ...taviFooterSection,
                            supportLinks: newLinks,
                          });
                        }}
                        className="w-full px-3 py-2 border border-dashed border-gray-300 rounded-md text-sm text-gray-600 hover:text-gray-800 hover:border-gray-400 transition-colors"
                      >
                        + Add Link
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Legal Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="showLegalSection"
                  checked={taviFooterSection.showLegalSection !== false}
                  onChange={(e) =>
                    setLocalSection({
                      ...taviFooterSection,
                      showLegalSection: e.target.checked,
                    })
                  }
                  className="rounded border-gray-300"
                />
                <label
                  htmlFor="showLegalSection"
                  className="text-sm font-medium text-gray-700"
                >
                  Show Legal Section (Privacy Policy & Terms)
                </label>
              </div>
              {taviFooterSection.showLegalSection !== false && (
                <div className="ml-6 space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Legal Links
                    </label>
                    <div className="space-y-3">
                      {(
                        taviFooterSection.legalLinks || [
                          { name: "Privacy Policy", href: "/privacy" },
                          { name: "Terms of Service", href: "/terms" },
                        ]
                      ).map((link: any, index: number) => (
                        <div key={index} className="flex gap-2 items-start">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={link.name || ""}
                              onChange={(e) => {
                                const currentLinks =
                                  taviFooterSection.legalLinks || [
                                    {
                                      name: "Privacy Policy",
                                      href: "/privacy",
                                    },
                                    {
                                      name: "Terms of Service",
                                      href: "/terms",
                                    },
                                  ];
                                const newLinks = [...currentLinks];
                                newLinks[index] = {
                                  ...newLinks[index],
                                  name: e.target.value,
                                };
                                setLocalSection({
                                  ...taviFooterSection,
                                  legalLinks: newLinks,
                                });
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="Link name"
                            />
                          </div>
                          <div className="flex-1">
                            <input
                              type="text"
                              value={link.href || ""}
                              onChange={(e) => {
                                const currentLinks =
                                  taviFooterSection.legalLinks || [
                                    {
                                      name: "Privacy Policy",
                                      href: "/privacy",
                                    },
                                    {
                                      name: "Terms of Service",
                                      href: "/terms",
                                    },
                                  ];
                                const newLinks = [...currentLinks];
                                newLinks[index] = {
                                  ...newLinks[index],
                                  href: e.target.value,
                                };
                                setLocalSection({
                                  ...taviFooterSection,
                                  legalLinks: newLinks,
                                });
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="/privacy"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const currentLinks =
                                taviFooterSection.legalLinks || [
                                  { name: "Privacy Policy", href: "/privacy" },
                                  { name: "Terms of Service", href: "/terms" },
                                ];
                              const newLinks = currentLinks.filter(
                                (_: any, i: number) => i !== index
                              );
                              setLocalSection({
                                ...taviFooterSection,
                                legalLinks: newLinks,
                              });
                            }}
                            className="px-2 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const currentLinks = taviFooterSection.legalLinks || [
                            { name: "Privacy Policy", href: "/privacy" },
                            { name: "Terms of Service", href: "/terms" },
                          ];
                          const newLinks = [
                            ...currentLinks,
                            { name: "", href: "" },
                          ];
                          setLocalSection({
                            ...taviFooterSection,
                            legalLinks: newLinks,
                          });
                        }}
                        className="w-full px-3 py-2 border border-dashed border-gray-300 rounded-md text-sm text-gray-600 hover:text-gray-800 hover:border-gray-400 transition-colors"
                      >
                        + Add Link
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "minimalistHeader":
        const minimalistHeaderSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand Title
              </label>
              <input
                type="text"
                value={minimalistHeaderSection.title || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...minimalistHeaderSection,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Minimalist"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Image
              </label>
              <ImageUpload
                value={minimalistHeaderSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...minimalistHeaderSection,
                    logo: {
                      ...minimalistHeaderSection.logo,
                      image: url,
                    },
                  })
                }
                onRemove={() =>
                  setLocalSection({
                    ...minimalistHeaderSection,
                    logo: {
                      ...minimalistHeaderSection.logo,
                      image: "",
                    },
                  })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Navigation Menu
              </label>
              {(() => {
                // Ensure we have default navigation items if none exist
                const currentNav =
                  minimalistHeaderSection.navigation &&
                  minimalistHeaderSection.navigation.length > 0
                    ? minimalistHeaderSection.navigation
                    : [
                        { name: "Shop", href: "/products" },
                        { name: "Lookbook", href: "/lookbook" },
                        { name: "About", href: "/about" },
                        { name: "Contact", href: "/contact" },
                      ];

                return currentNav.map((item: any, index: number) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={item.name || ""}
                      onChange={(e) => {
                        const newNav = [...currentNav];
                        newNav[index] = { ...item, name: e.target.value };
                        setLocalSection({
                          ...minimalistHeaderSection,
                          navigation: newNav,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="Menu Item"
                    />
                    <input
                      type="text"
                      value={item.href || ""}
                      onChange={(e) => {
                        const newNav = [...currentNav];
                        newNav[index] = { ...item, href: e.target.value };
                        setLocalSection({
                          ...minimalistHeaderSection,
                          navigation: newNav,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="/link"
                    />
                    <Button
                      onClick={() => {
                        const newNav = currentNav.filter(
                          (_: any, i: number) => i !== index
                        );
                        setLocalSection({
                          ...minimalistHeaderSection,
                          navigation: newNav,
                        });
                      }}
                      variant="outline"
                      size="sm"
                    >
                      ×
                    </Button>
                  </div>
                ));
              })()}
              <Button
                onClick={() => {
                  const currentNav =
                    minimalistHeaderSection.navigation &&
                    minimalistHeaderSection.navigation.length > 0
                      ? minimalistHeaderSection.navigation
                      : [
                          { name: "Shop", href: "/products" },
                          { name: "Lookbook", href: "/lookbook" },
                          { name: "About", href: "/about" },
                          { name: "Contact", href: "/contact" },
                        ];
                  const newNav = [...currentNav, { name: "", href: "" }];
                  setLocalSection({
                    ...minimalistHeaderSection,
                    navigation: newNav,
                  });
                }}
                variant="outline"
                size="sm"
              >
                Add Menu Item
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={minimalistHeaderSection.instagramHandle || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...minimalistHeaderSection,
                      instagramHandle: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Twitter Handle
                </label>
                <input
                  type="text"
                  value={minimalistHeaderSection.twitterHandle || ""}
                  onChange={(e) =>
                    setLocalSection({
                      ...minimalistHeaderSection,
                      twitterHandle: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="username"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={minimalistHeaderSection.showCart ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...minimalistHeaderSection,
                      showCart: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Shopping Cart
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={minimalistHeaderSection.showSocial ?? true}
                  onChange={(e) =>
                    setLocalSection({
                      ...minimalistHeaderSection,
                      showSocial: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Social Icons
              </label>
            </div>
          </div>
        );

      case "minimalistEcommerceHero":
        const minimalistHeroSection = localSection as any;
        const currentNav =
          minimalistHeroSection.navigation &&
          minimalistHeroSection.navigation.length > 0
            ? minimalistHeroSection.navigation
            : [
                { name: "All", href: "/products" },
                { name: "Tops", href: "/products/tops" },
                { name: "Bottoms", href: "/products/bottoms" },
                { name: "Sale", href: "/products/sale" },
              ];

        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Navigation Links
              </label>
              <div className="space-y-3">
                {currentNav.map((item: any, index: number) => (
                  <div key={index} className="flex gap-2 items-end">
                    <div className="flex-1">
                      <label className="block text-xs text-gray-600 mb-1">
                        Link Text
                      </label>
                      <input
                        type="text"
                        value={item.name || ""}
                        onChange={(e) => {
                          const newNav = [...currentNav];
                          newNav[index] = {
                            ...newNav[index],
                            name: e.target.value,
                          };
                          setLocalSection({
                            ...minimalistHeroSection,
                            navigation: newNav,
                          });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Link name"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-gray-600 mb-1">
                        URL
                      </label>
                      <input
                        type="text"
                        value={item.href || ""}
                        onChange={(e) => {
                          const newNav = [...currentNav];
                          newNav[index] = {
                            ...newNav[index],
                            href: e.target.value,
                          };
                          setLocalSection({
                            ...minimalistHeroSection,
                            navigation: newNav,
                          });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="/products"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newNav = currentNav.filter(
                          (_: any, i: number) => i !== index
                        );
                        setLocalSection({
                          ...minimalistHeroSection,
                          navigation: newNav,
                        });
                      }}
                      className="px-2 py-2 text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newNav = [...currentNav, { name: "", href: "" }];
                    setLocalSection({
                      ...minimalistHeroSection,
                      navigation: newNav,
                    });
                  }}
                  className="w-full mt-2"
                >
                  Add Navigation Link
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Background Color
              </label>
              <select
                value={minimalistHeroSection.backgroundColor || "bg-white"}
                onChange={(e) =>
                  setLocalSection({
                    ...minimalistHeroSection,
                    backgroundColor: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="bg-white">White</option>
                <option value="bg-gray-50">Light Gray</option>
                <option value="bg-gray-100">Gray</option>
              </select>
            </div>
          </div>
        );

      case "minimalistProductGrid":
        const minimalistProductGridSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grid Columns
              </label>
              <select
                value={minimalistProductGridSection.gridCols || 4}
                onChange={(e) =>
                  setLocalSection({
                    ...minimalistProductGridSection,
                    gridCols: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
                <option value={5}>5 Columns</option>
                <option value={6}>6 Columns</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Products
              </label>
              <input
                type="number"
                value={minimalistProductGridSection.maxProducts || 8}
                onChange={(e) =>
                  setLocalSection({
                    ...minimalistProductGridSection,
                    maxProducts: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                min="1"
                max="20"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={minimalistProductGridSection.showCategory ?? false}
                  onChange={(e) =>
                    setLocalSection({
                      ...minimalistProductGridSection,
                      showCategory: e.target.checked,
                    })
                  }
                  className="mr-2"
                />
                Show Product Categories
              </label>
            </div>

            {siteId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Products
                </label>
                <ProductSelector
                  siteId={siteId}
                  selectedProductIds={
                    minimalistProductGridSection.selectedProducts || []
                  }
                  onProductsChange={(productIds) =>
                    setLocalSection({
                      ...minimalistProductGridSection,
                      selectedProducts: productIds,
                    })
                  }
                />
              </div>
            )}
          </div>
        );

      case "minimalistFooter":
        const minimalistFooterSection = localSection as any;
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Text
              </label>
              <input
                type="text"
                value={minimalistFooterSection.logo?.text || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...minimalistFooterSection,
                    logo: {
                      ...minimalistFooterSection.logo,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Minimalist"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Image
              </label>
              <ImageUpload
                value={minimalistFooterSection.logo?.image || ""}
                onChange={(url) =>
                  setLocalSection({
                    ...minimalistFooterSection,
                    logo: {
                      ...minimalistFooterSection.logo,
                      image: url,
                    },
                  })
                }
                onRemove={() =>
                  setLocalSection({
                    ...minimalistFooterSection,
                    logo: {
                      ...minimalistFooterSection.logo,
                      image: "",
                    },
                  })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={minimalistFooterSection.description || ""}
                onChange={(e) =>
                  setLocalSection({
                    ...minimalistFooterSection,
                    description: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows={2}
                placeholder="Clean design meets modern functionality."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Links
              </label>
              {minimalistFooterSection.companyLinks?.map(
                (link: any, index: number) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={link.name || ""}
                      onChange={(e) => {
                        const newLinks = [
                          ...(minimalistFooterSection.companyLinks || []),
                        ];
                        newLinks[index] = { ...link, name: e.target.value };
                        setLocalSection({
                          ...minimalistFooterSection,
                          companyLinks: newLinks,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="Link Name"
                    />
                    <input
                      type="text"
                      value={link.href || ""}
                      onChange={(e) => {
                        const newLinks = [
                          ...(minimalistFooterSection.companyLinks || []),
                        ];
                        newLinks[index] = { ...link, href: e.target.value };
                        setLocalSection({
                          ...minimalistFooterSection,
                          companyLinks: newLinks,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="/link"
                    />
                    <Button
                      onClick={() => {
                        const newLinks =
                          minimalistFooterSection.companyLinks?.filter(
                            (_: any, i: number) => i !== index
                          );
                        setLocalSection({
                          ...minimalistFooterSection,
                          companyLinks: newLinks,
                        });
                      }}
                      variant="outline"
                      size="sm"
                    >
                      ×
                    </Button>
                  </div>
                )
              )}
              <Button
                onClick={() => {
                  const newLinks = [
                    ...(minimalistFooterSection.companyLinks || []),
                    { name: "", href: "" },
                  ];
                  setLocalSection({
                    ...minimalistFooterSection,
                    companyLinks: newLinks,
                  });
                }}
                variant="outline"
                size="sm"
              >
                Add Company Link
              </Button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Support Links
              </label>
              {minimalistFooterSection.supportLinks?.map(
                (link: any, index: number) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={link.name || ""}
                      onChange={(e) => {
                        const newLinks = [
                          ...(minimalistFooterSection.supportLinks || []),
                        ];
                        newLinks[index] = { ...link, name: e.target.value };
                        setLocalSection({
                          ...minimalistFooterSection,
                          supportLinks: newLinks,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="Link Name"
                    />
                    <input
                      type="text"
                      value={link.href || ""}
                      onChange={(e) => {
                        const newLinks = [
                          ...(minimalistFooterSection.supportLinks || []),
                        ];
                        newLinks[index] = { ...link, href: e.target.value };
                        setLocalSection({
                          ...minimalistFooterSection,
                          supportLinks: newLinks,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="/link"
                    />
                    <Button
                      onClick={() => {
                        const newLinks =
                          minimalistFooterSection.supportLinks?.filter(
                            (_: any, i: number) => i !== index
                          );
                        setLocalSection({
                          ...minimalistFooterSection,
                          supportLinks: newLinks,
                        });
                      }}
                      variant="outline"
                      size="sm"
                    >
                      ×
                    </Button>
                  </div>
                )
              )}
              <Button
                onClick={() => {
                  const newLinks = [
                    ...(minimalistFooterSection.supportLinks || []),
                    { name: "", href: "" },
                  ];
                  setLocalSection({
                    ...minimalistFooterSection,
                    supportLinks: newLinks,
                  });
                }}
                variant="outline"
                size="sm"
              >
                Add Support Link
              </Button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Legal Links
              </label>
              {minimalistFooterSection.legalLinks?.map(
                (link: any, index: number) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={link.name || ""}
                      onChange={(e) => {
                        const newLinks = [
                          ...(minimalistFooterSection.legalLinks || []),
                        ];
                        newLinks[index] = { ...link, name: e.target.value };
                        setLocalSection({
                          ...minimalistFooterSection,
                          legalLinks: newLinks,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="Link Name"
                    />
                    <input
                      type="text"
                      value={link.href || ""}
                      onChange={(e) => {
                        const newLinks = [
                          ...(minimalistFooterSection.legalLinks || []),
                        ];
                        newLinks[index] = { ...link, href: e.target.value };
                        setLocalSection({
                          ...minimalistFooterSection,
                          legalLinks: newLinks,
                        });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                      placeholder="/link"
                    />
                    <Button
                      onClick={() => {
                        const newLinks =
                          minimalistFooterSection.legalLinks?.filter(
                            (_: any, i: number) => i !== index
                          );
                        setLocalSection({
                          ...minimalistFooterSection,
                          legalLinks: newLinks,
                        });
                      }}
                      variant="outline"
                      size="sm"
                    >
                      ×
                    </Button>
                  </div>
                )
              )}
              <Button
                onClick={() => {
                  const newLinks = [
                    ...(minimalistFooterSection.legalLinks || []),
                    { name: "", href: "" },
                  ];
                  setLocalSection({
                    ...minimalistFooterSection,
                    legalLinks: newLinks,
                  });
                }}
                variant="outline"
                size="sm"
              >
                Add Legal Link
              </Button>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8 text-gray-500">
            <p>Editing for {section._type} sections coming soon!</p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 capitalize">
          {section._type} Section
        </h3>
      </div>

      {renderEditor()}

      <div className="pt-4 border-t border-gray-200 space-y-3">
        <Button onClick={handleSave} className="w-full">
          Update Section
        </Button>

        <div className="flex gap-2">
          {onDuplicate && (
            <Button
              variant="outline"
              onClick={() => onDuplicate(section._key)}
              className="flex-1 flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Duplicate
            </Button>
          )}
          {onDelete && (
            <Button
              variant="outline"
              onClick={() => onDelete(section._key)}
              className="flex-1 flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
