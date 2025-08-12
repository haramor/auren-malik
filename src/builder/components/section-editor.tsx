import {
  Section,
  Page,
} from "@/types/builder";
import { Button } from "@/components/ui/button";
import { Trash2, Copy } from "lucide-react";
import { UnifiedSectionEditor } from "./unified-editors/UnifiedSectionEditor";

// Legacy imports - keeping for backwards compatibility during transition
import HeroSectionEditor from "./section-editor/HeroSectionEditor";
import CategoryGridSectionEditor from "./section-editor/CategoryGridSectionEditor";
import ProductDetailsSectionEditor from "./section-editor/ProductDetailsSectionEditor";
import FooterSectionEditor from "./section-editor/FooterSectionEditor";

interface SectionEditorProps {
  section?: Section;
  onUpdate: (section: Section) => void;
  onDelete?: (sectionKey: string) => void;
  onDuplicate?: (sectionKey: string) => void;
  pages?: Page[];
  siteId?: string;
}

export function SectionEditor({
  section,
  onUpdate,
  onDelete,
  onDuplicate,
  pages = [],
  siteId,
}: SectionEditorProps) {
  if (!section) return null;

  const renderEditor = () => {
    // Try unified editor first - this handles most section types
    const unifiedSections = [
      'header', 'footer', 'ecommerceHero', 'productGrid',  // Basic ecommerce template
      'fashionHeader', 'fashionFooter', 'fashionEcommerceHero', 'fashionProductGrid',
      'fitnessHeader', 'fitnessFooter', 'fitnessEcommerceHero', 'fitnessProductGrid',
      'performanceHeader', 'performanceFooter', 'performanceEcommerceHero', 'performanceProductGrid',
      'taviHeader', 'taviFooter', 'taviEcommerceHero', 'taviProductGrid',
      'minimalistHeader', 'minimalistFooter', 'minimalistEcommerceHero', 'minimalistProductGrid',
      'drinksHeader', 'drinksFooter', 'drinksEcommerceHero', 'drinksProductGrid',
      'skincareHeader', 'skincareFooter', 'skincareEcommerceHero', 'skincareProductGrid',
      'basaltHeader', 'basaltFooter', 'basaltEcommerceHero', 'basaltProductGrid',
      'aueSobolHeader', 'aueSobolFooter', 'aueSobolEcommerceHero', 'aueSobolProductGrid', 'aueSobolGallery'
    ];
    
    // Check if this section type can be handled by the unified editor
    const canUseUnified = unifiedSections.includes(section._type);


    if (canUseUnified) {
      return (
        <UnifiedSectionEditor
          section={section}
          onUpdate={onUpdate}
          pages={pages}
          siteId={siteId}
        />
      );
    }

    // Fallback to legacy editors for sections not yet configured
    switch (section._type) {
      case "hero":
        return (
          <HeroSectionEditor
            section={section}
            onUpdate={onUpdate}
            pages={pages}
          />
        );
      case "categoryGrid":
        return (
          <CategoryGridSectionEditor
            section={section}
            onUpdate={onUpdate}
            pages={pages}
            siteId={siteId}
          />
        );
      case "productDetails":
        return (
          <ProductDetailsSectionEditor
            section={section}
            onUpdate={onUpdate}
          />
        );
      case "footer":
        return (
          <FooterSectionEditor
            section={section}
            onUpdate={onUpdate}
          />
        );
      default:
        return (
          <div className="text-center py-8 text-gray-500">
            <p>
              Editing for {section._type} sections coming soon!
            </p>
            <p className="text-sm mt-2">
              Add configuration to UnifiedSectionEditor to enable editing.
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