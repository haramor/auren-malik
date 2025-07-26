import {
  Section,
  HeroSection,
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
  PerformanceHeaderSection,
  PerformanceEcommerceHeroSection,
  PerformanceProductGridSection,
  PerformanceFooterSection,
  TaviHeaderSection,
  TaviEcommerceHeroSection,
  TaviProductGridSection,
  TaviFooterSection,
  MinimalistHeaderSection,
  MinimalistEcommerceHeroSection,
  MinimalistProductGridSection,
  MinimalistFooterSection,
  FitnessProductGridSection,
  FitnessFooterSection,
  FitnessHeaderSection,
  FitnessEcommerceHeroSection,
  DrinksHeaderSection,
  DrinksEcommerceHeroSection,
  DrinksProductGridSection,
  DrinksFooterSection,
  SkincareHeaderSection,
  SkincareEcommerceHeroSection,
  SkincareProductGridSection,
  SkincareFooterSection,
} from "@/types/builder";
import { Button } from "@/components/ui/button";
// import { useState, useEffect } from "react";
import { Trash2, Copy } from "lucide-react";
// import LinkPicker from "./link-picker";
// import { ProductSelector } from "./product-selector";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Label } from "@/components/ui/label";
// import { ImageUpload } from "@/components/ui/image-upload";
import HeroSectionEditor from "./section-editor/HeroSectionEditor";

import EcommerceHeroSectionEditor from "./section-editor/EcommerceHeroSectionEditor";
import ProductGridSectionEditor from "./section-editor/ProductGridSectionEditor";
import CategoryGridSectionEditor from "./section-editor/CategoryGridSectionEditor";
import ProductDetailsSectionEditor from "./section-editor/ProductDetailsSectionEditor";
import HeaderSectionEditor from "./section-editor/HeaderSectionEditor";
import FooterSectionEditor from "./section-editor/FooterSectionEditor";
import FashionHeaderSectionEditor from "./section-editor/FashionHeaderSectionEditor";
import FashionEcommerceHeroSectionEditor from "./section-editor/FashionEcommerceHeroSectionEditor";
import FashionProductGridSectionEditor from "./section-editor/FashionProductGridSectionEditor";
import FashionFooterSectionEditor from "./section-editor/FashionFooterSectionEditor";
import FitnessHeaderSectionEditor from "./section-editor/FitnessHeaderSectionEditor";
import FitnessEcommerceHeroSectionEditor from "./section-editor/FitnessEcommerceHeroSectionEditor";
import PerformanceHeaderSectionEditor from "./section-editor/PerformanceHeaderSectionEditor";
import PerformanceEcommerceHeroSectionEditor from "./section-editor/PerformanceEcommerceHeroSectionEditor";
import PerformanceProductGridSectionEditor from "./section-editor/PerformanceProductGridSectionEditor";
import PerformanceFooterSectionEditor from "./section-editor/PerformanceFooterSectionEditor";
import TaviHeaderSectionEditor from "./section-editor/TaviHeaderSectionEditor";
import TaviEcommerceHeroSectionEditor from "./section-editor/TaviEcommerceHeroSectionEditor";
import TaviProductGridSectionEditor from "./section-editor/TaviProductGridSectionEditor";
import TaviFooterSectionEditor from "./section-editor/TaviFooterSectionEditor";
import MinimalistHeaderSectionEditor from "./section-editor/MinimalistHeaderSectionEditor";
import MinimalistEcommerceHeroSectionEditor from "./section-editor/MinimalistEcommerceHeroSectionEditor";
import MinimalistProductGridSectionEditor from "./section-editor/MinimalistProductGridSectionEditor";
import MinimalistFooterSectionEditor from "./section-editor/MinimalistFooterSectionEditor";
import FitnessProductGridSectionEditor from "./section-editor/FitnessProductGridSectionEditor";
import FitnessFooterSectionEditor from "./section-editor/FitnessFooterSectionEditor";
import DrinksHeaderSectionEditor from "./section-editor/DrinksHeaderSectionEditor";
import DrinksEcommerceHeroSectionEditor from "./section-editor/DrinksEcommerceHeroSectionEditor";
import DrinksProductGridSectionEditor from "./section-editor/DrinksProductGridSectionEditor";
import DrinksFooterSectionEditor from "./section-editor/DrinksFooterSectionEditor";
import SkincareHeaderSectionEditor from "./section-editor/SkincareHeaderSectionEditor";
import SkincareEcommerceHeroSectionEditor from "./section-editor/SkincareEcommerceHeroSectionEditor";
import SkincareProductGridSectionEditor from "./section-editor/SkincareProductGridSectionEditor";
import SkincareFooterSectionEditor from "./section-editor/SkincareFooterSectionEditor";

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
  // Removed localSection state and useEffect

  if (!section) return null;

  // const handleSave = () => {
  //   onUpdate({
  //     ...(section as Section),
  //     _type: section._type,
  //   } as Section);
  // };

  const renderEditor = () => {
    switch (section._type) {
      case "hero":
        return (
          <HeroSectionEditor
            section={section as HeroSection}
            onUpdate={onUpdate}
            pages={pages}
          />
        );

      case "ecommerceHero":
        return (
          <EcommerceHeroSectionEditor
            section={section as EcommerceHeroSection}
            onUpdate={onUpdate}
            pages={pages}
          />
        );
      case "productGrid":
        return (
          <ProductGridSectionEditor
            section={section as ProductGridSection}
            onUpdate={onUpdate}
            pages={pages}
            siteId={siteId}
          />
        );
      case "categoryGrid":
        return (
          <CategoryGridSectionEditor
            section={section as CategoryGridSection}
            onUpdate={onUpdate}
            pages={pages}
            siteId={siteId}
          />
        );
      case "productDetails":
        return (
          <ProductDetailsSectionEditor
            section={section as ProductDetailsSection}
            onUpdate={onUpdate}
          />
        );
      case "header":
        return (
          <HeaderSectionEditor
            section={section as HeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "footer":
        return (
          <FooterSectionEditor
            section={section as FooterSection}
            onUpdate={onUpdate}
          />
        );
      case "fashionHeader":
        return (
          <FashionHeaderSectionEditor
            section={section as FashionHeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "fashionEcommerceHero":
        return (
          <FashionEcommerceHeroSectionEditor
            section={section as FashionEcommerceHeroSection}
            onUpdate={onUpdate}
            pages={pages}
          />
        );
      case "fashionProductGrid":
        return (
          <FashionProductGridSectionEditor
            section={section as FashionProductGridSection}
            onUpdate={onUpdate}
            pages={pages}
            siteId={siteId}
          />
        );
      case "fashionFooter":
        return (
          <FashionFooterSectionEditor
            section={section as FashionFooterSection}
            onUpdate={onUpdate}
          />
        );
      case "fitnessHeader":
        return (
          <FitnessHeaderSectionEditor
            section={section as FitnessHeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "fitnessEcommerceHero":
        return (
          <FitnessEcommerceHeroSectionEditor
            section={section as FitnessEcommerceHeroSection}
            onUpdate={onUpdate}
          />
        );
      case "fitnessProductGrid":
        return (
          <FitnessProductGridSectionEditor
            section={section as FitnessProductGridSection}
            onUpdate={onUpdate}
            pages={pages}
            siteId={siteId}
          />
        );
      case "fitnessFooter":
        return (
          <FitnessFooterSectionEditor
            section={section as FitnessFooterSection}
            onUpdate={onUpdate}
          />
        );
      // Performance Theme Cases
      case "performanceHeader":
        return (
          <PerformanceHeaderSectionEditor
            section={section as PerformanceHeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "performanceEcommerceHero":
        return (
          <PerformanceEcommerceHeroSectionEditor
            section={section as PerformanceEcommerceHeroSection}
            onUpdate={onUpdate}
          />
        );
      case "performanceProductGrid":
        return (
          <PerformanceProductGridSectionEditor
            section={section as PerformanceProductGridSection}
            onUpdate={onUpdate}
          />
        );
      case "performanceFooter":
        return (
          <PerformanceFooterSectionEditor
            section={section as PerformanceFooterSection}
            onUpdate={onUpdate}
          />
        );
      // Tavi Theme Cases
      case "taviHeader":
        return (
          <TaviHeaderSectionEditor
            section={section as TaviHeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "taviEcommerceHero":
        return (
          <TaviEcommerceHeroSectionEditor
            section={section as TaviEcommerceHeroSection}
            onUpdate={onUpdate}
          />
        );
      case "taviProductGrid":
        return (
          <TaviProductGridSectionEditor
            section={section as TaviProductGridSection}
            onUpdate={onUpdate}
            pages={pages}
            siteId={siteId}
          />
        );
      case "taviFooter":
        return (
          <TaviFooterSectionEditor
            section={section as TaviFooterSection}
            onUpdate={onUpdate}
          />
        );
      case "minimalistHeader":
        return (
          <MinimalistHeaderSectionEditor
            section={section as MinimalistHeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "minimalistEcommerceHero":
        return (
          <MinimalistEcommerceHeroSectionEditor
            section={section as MinimalistEcommerceHeroSection}
            onUpdate={onUpdate}
            pages={pages}
          />
        );
      case "minimalistProductGrid":
        return (
          <MinimalistProductGridSectionEditor
            section={section as MinimalistProductGridSection}
            onUpdate={onUpdate}
            siteId={siteId}
          />
        );
      case "minimalistFooter":
        return (
          <MinimalistFooterSectionEditor
            section={section as MinimalistFooterSection}
            onUpdate={onUpdate}
          />
        );
      case "drinksHeader":
        return (
          <DrinksHeaderSectionEditor
            section={section as DrinksHeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "drinksEcommerceHero":
        return (
          <DrinksEcommerceHeroSectionEditor
            section={section as DrinksEcommerceHeroSection}
            onUpdate={onUpdate}
          />
        );
      case "drinksProductGrid":
        return (
          <DrinksProductGridSectionEditor
            section={section as DrinksProductGridSection}
            onUpdate={onUpdate}
            siteId={siteId}
          />
        );
      case "drinksFooter":
        return (
          <DrinksFooterSectionEditor
            section={section as DrinksFooterSection}
            onUpdate={onUpdate}
          />
        );
      // Skincare Theme Cases
      case "skincareHeader":
        return (
          <SkincareHeaderSectionEditor
            section={section as SkincareHeaderSection}
            onUpdate={onUpdate}
          />
        );
      case "skincareEcommerceHero":
        return (
          <SkincareEcommerceHeroSectionEditor
            section={section as SkincareEcommerceHeroSection}
            onUpdate={onUpdate}
            pages={pages}
          />
        );
      case "skincareProductGrid":
        return (
          <SkincareProductGridSectionEditor
            section={section as SkincareProductGridSection}
            onUpdate={onUpdate}
            pages={pages}
            siteId={siteId}
          />
        );
      case "skincareFooter":
        return (
          <SkincareFooterSectionEditor
            section={section as SkincareFooterSection}
            onUpdate={onUpdate}
          />
        );
      default:
        return (
          <div className="text-center py-8 text-gray-500">
            <p>
              Editing for
              {typeof section === "object" && section && "_type" in section
                ? (section as Section)._type
                : "Unknown"}
              sections coming soon!
            </p>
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
        {/* Removed Update Section button for instant apply */}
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
