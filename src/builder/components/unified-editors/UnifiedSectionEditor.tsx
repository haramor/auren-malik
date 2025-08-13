import { useState, useEffect } from "react";
import { Section, Page } from "@/types/builder";
import { ProductSelector } from "../product-selector";
import LinkPicker from "../link-picker";
import {
  ColorEditor,
  TextEditor,
  ImageEditor,
  CheckboxEditor,
  SelectEditor,
  NavigationLinksEditor,
} from "./index";

// Import component-specific configurations for all templates
// Performance
import { PERFORMANCE_HEADER_EDITOR_CONFIG } from "../../themes/performance/header";
import { PERFORMANCE_FOOTER_EDITOR_CONFIG } from "../../themes/performance/footer";
import { PERFORMANCE_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/performance/ecommerce-hero";
import { PERFORMANCE_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/performance/product-grid";

// Fashion
import { FASHION_HEADER_EDITOR_CONFIG } from "../../themes/fashion/header";
import { FASHION_FOOTER_EDITOR_CONFIG } from "../../themes/fashion/footer";
import { FASHION_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/fashion/ecommerce-hero";
import { FASHION_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/fashion/product-grid";

// Skincare
import { SKINCARE_HEADER_EDITOR_CONFIG } from "../../themes/skincare/header";
import { SKINCARE_FOOTER_EDITOR_CONFIG } from "../../themes/skincare/footer";
import { SKINCARE_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/skincare/ecommerce-hero";
import { SKINCARE_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/skincare/product-grid";

// Fitness
import { FITNESS_HEADER_EDITOR_CONFIG } from "../../themes/fitness/header";
import { FITNESS_FOOTER_EDITOR_CONFIG } from "../../themes/fitness/footer";
import { FITNESS_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/fitness/ecommerce-hero";
import { FITNESS_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/fitness/product-grid";

// Tavi
import { TAVI_HEADER_EDITOR_CONFIG } from "../../themes/tavi/header";
import { TAVI_FOOTER_EDITOR_CONFIG } from "../../themes/tavi/footer";
import { TAVI_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/tavi/ecommerce-hero";
import { TAVI_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/tavi/product-grid";

// Minimalist
import { MINIMALIST_HEADER_EDITOR_CONFIG } from "../../themes/minimalist/header";
import { MINIMALIST_FOOTER_EDITOR_CONFIG } from "../../themes/minimalist/footer";
import { MINIMALIST_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/minimalist/ecommerce-hero";
import { MINIMALIST_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/minimalist/product-grid";

// Drinks
import { DRINKS_HEADER_EDITOR_CONFIG } from "../../themes/drinks/header";
import { DRINKS_FOOTER_EDITOR_CONFIG } from "../../themes/drinks/footer";
import { DRINKS_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/drinks/ecommerce-hero";
import { DRINKS_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/drinks/product-grid";

// Ecommerce (default template)
import { ECOMMERCE_HEADER_EDITOR_CONFIG } from "../sections/header-section";
import { ECOMMERCE_FOOTER_EDITOR_CONFIG } from "../sections/footer-section";
import { ECOMMERCE_HERO_EDITOR_CONFIG } from "../ecommerce-hero-section";
import { ECOMMERCE_PRODUCT_GRID_EDITOR_CONFIG } from "../product-grid-section";

// Basalt
import { BASALT_HEADER_EDITOR_CONFIG } from "../../themes/basalt/header";
import { BASALT_FOOTER_EDITOR_CONFIG } from "../../themes/basalt/footer";
import { BASALT_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/basalt/ecommerce-hero";
import { BASALT_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/basalt/components/product-grid";

// AUE SOBOL
import { AUE_SOBOL_HEADER_EDITOR_CONFIG } from "../../themes/aue-sobol/header";
import { AUE_SOBOL_FOOTER_EDITOR_CONFIG } from "../../themes/aue-sobol/footer";
import { AUE_SOBOL_ECOMMERCE_HERO_EDITOR_CONFIG } from "../../themes/aue-sobol/ecommerce-hero";
import { AUE_SOBOL_PRODUCT_GRID_EDITOR_CONFIG } from "../../themes/aue-sobol/product-grid";
import { AUE_SOBOL_GALLERY_EDITOR_CONFIG } from "../../themes/aue-sobol/gallery";

// Define the structure for editor field configurations
export interface EditorField {
  type:
    | "text"
    | "color"
    | "image"
    | "checkbox"
    | "select"
    | "navigation"
    | "productSelector"
    | "linkPicker"
    | "custom";
  key: string; // Path to the property (e.g., 'logo.src', 'backgroundColor')
  label: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  options?: { value: string | number; label: string }[];
  showAltText?: boolean;
  addButtonText?: string;
  className?: string;
  group?: string; // Group fields together under a heading
  condition?: (section: Section) => boolean; // Conditional rendering
  customComponent?: React.ComponentType<Record<string, unknown>>; // For special cases
  defaultValue?: unknown; // Default value for the field
}

interface UnifiedSectionEditorProps {
  section: Section;
  onUpdate: (section: Section) => void;
  pages?: Page[];
  siteId?: string;
}

// Helper to migrate old button data format
const migrateButtonData = (section: Section) => {
  const migrated = { ...section } as Record<string, unknown>;

  // Check if primaryButton is a string and migrate it
  if (typeof migrated.primaryButton === "string") {
    migrated.primaryButton = {
      text: "Button",
      href: migrated.primaryButton,
      variant: "default",
    };
  }

  // Check if secondaryButton is a string and migrate it
  if (typeof migrated.secondaryButton === "string") {
    migrated.secondaryButton = {
      text: "Button",
      href: migrated.secondaryButton,
      variant: "outline",
    };
  }

  return migrated as unknown as Section;
};

export function UnifiedSectionEditor({
  section,
  onUpdate,
  pages = [],
  siteId,
}: UnifiedSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  // Get the field configuration for this section type
  const getFieldConfig = (sectionType: string): EditorField[] => {
    // Handle all template sections with component-specific configs
    switch (sectionType) {
      // Performance
      case "performanceHeader":
        return PERFORMANCE_HEADER_EDITOR_CONFIG;
      case "performanceFooter":
        return PERFORMANCE_FOOTER_EDITOR_CONFIG;
      case "performanceEcommerceHero":
        return PERFORMANCE_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "performanceProductGrid":
        return PERFORMANCE_PRODUCT_GRID_EDITOR_CONFIG;

      // Fashion
      case "fashionHeader":
        return FASHION_HEADER_EDITOR_CONFIG;
      case "fashionFooter":
        return FASHION_FOOTER_EDITOR_CONFIG;
      case "fashionEcommerceHero":
        return FASHION_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "fashionProductGrid":
        return FASHION_PRODUCT_GRID_EDITOR_CONFIG;

      // Skincare
      case "skincareHeader":
        return SKINCARE_HEADER_EDITOR_CONFIG;
      case "skincareFooter":
        return SKINCARE_FOOTER_EDITOR_CONFIG;
      case "skincareEcommerceHero":
        return SKINCARE_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "skincareProductGrid":
        return SKINCARE_PRODUCT_GRID_EDITOR_CONFIG;

      // Fitness
      case "fitnessHeader":
        return FITNESS_HEADER_EDITOR_CONFIG;
      case "fitnessFooter":
        return FITNESS_FOOTER_EDITOR_CONFIG;
      case "fitnessEcommerceHero":
        return FITNESS_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "fitnessProductGrid":
        return FITNESS_PRODUCT_GRID_EDITOR_CONFIG;

      // Tavi
      case "taviHeader":
        return TAVI_HEADER_EDITOR_CONFIG;
      case "taviFooter":
        return TAVI_FOOTER_EDITOR_CONFIG;
      case "taviEcommerceHero":
        return TAVI_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "taviProductGrid":
        return TAVI_PRODUCT_GRID_EDITOR_CONFIG;

      // Minimalist
      case "minimalistHeader":
        return MINIMALIST_HEADER_EDITOR_CONFIG;
      case "minimalistFooter":
        return MINIMALIST_FOOTER_EDITOR_CONFIG;
      case "minimalistEcommerceHero":
        return MINIMALIST_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "minimalistProductGrid":
        return MINIMALIST_PRODUCT_GRID_EDITOR_CONFIG;

      // Drinks
      case "drinksHeader":
        return DRINKS_HEADER_EDITOR_CONFIG;
      case "drinksFooter":
        return DRINKS_FOOTER_EDITOR_CONFIG;
      case "drinksEcommerceHero":
        return DRINKS_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "drinksProductGrid":
        return DRINKS_PRODUCT_GRID_EDITOR_CONFIG;

      // Ecommerce (default template)
      case "header":
        return ECOMMERCE_HEADER_EDITOR_CONFIG;
      case "footer":
        return ECOMMERCE_FOOTER_EDITOR_CONFIG;
      case "ecommerceHero":
        return ECOMMERCE_HERO_EDITOR_CONFIG;
      case "productGrid":
        return ECOMMERCE_PRODUCT_GRID_EDITOR_CONFIG;

      // Basalt
      case "basaltHeader":
        return BASALT_HEADER_EDITOR_CONFIG;
      case "basaltFooter":
        return BASALT_FOOTER_EDITOR_CONFIG;
      case "basaltEcommerceHero":
        return BASALT_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "basaltProductGrid":
        return BASALT_PRODUCT_GRID_EDITOR_CONFIG;

      // AUE SOBOL
      case "aueSobolHeader":
        return AUE_SOBOL_HEADER_EDITOR_CONFIG;
      case "aueSobolFooter":
        return AUE_SOBOL_FOOTER_EDITOR_CONFIG;
      case "aueSobolEcommerceHero":
        return AUE_SOBOL_ECOMMERCE_HERO_EDITOR_CONFIG;
      case "aueSobolProductGrid":
        return AUE_SOBOL_PRODUCT_GRID_EDITOR_CONFIG;
      case "aueSobolGallery":
        return AUE_SOBOL_GALLERY_EDITOR_CONFIG;
    }

    return [];
  };

  const fieldConfig = getFieldConfig(section._type);

  // Helper to get/set nested object properties
  const getNestedValue = (
    obj: Record<string, unknown>,
    path: string
  ): unknown => {
    return path.split(".").reduce((current: unknown, key) => {
      if (!current || typeof current !== "object" || Array.isArray(current)) {
        return undefined;
      }
      return (current as Record<string, unknown>)[key];
    }, obj);
  };

  const setNestedValue = (
    obj: Record<string, unknown>,
    path: string,
    value: unknown
  ) => {
    const keys = path.split(".");
    const lastKey = keys.pop()!;
    const target = keys.reduce((current: Record<string, unknown>, key) => {
      // If the current value is not an object (e.g., it's a string), replace it with an empty object
      if (
        !current[key] ||
        typeof current[key] !== "object" ||
        Array.isArray(current[key])
      ) {
        current[key] = {};
      }
      return current[key] as Record<string, unknown>;
    }, obj);
    target[lastKey] = value;
  };

  const handleFieldChange = (field: EditorField, value: unknown) => {
    let updated = { ...localSection };

    // Only migrate if we're trying to set a button property and the button is currently a string
    if (
      field.key.includes("Button.") &&
      typeof (updated as Record<string, unknown>)[field.key.split(".")[0]] ===
        "string"
    ) {
      updated = migrateButtonData(updated);
    }

    setNestedValue(
      updated as unknown as Record<string, unknown>,
      field.key,
      value
    );
    setLocalSection(updated);
    onUpdate(updated);
  };

  const renderField = (field: EditorField) => {
    const value = getNestedValue(
      localSection as unknown as Record<string, unknown>,
      field.key
    );

    // Check condition if provided
    if (field.condition && !field.condition(localSection)) {
      return null;
    }

    switch (field.type) {
      case "text":
        return (
          <TextEditor
            key={field.key}
            label={field.label}
            value={(value as string) || ""}
            onChange={(val) => handleFieldChange(field, val)}
            placeholder={field.placeholder}
            multiline={field.multiline}
            rows={field.rows}
            className={field.className}
          />
        );

      case "color":
        return (
          <ColorEditor
            key={field.key}
            label={field.label}
            value={(value as string) || "#000000"}
            onChange={(val) => handleFieldChange(field, val)}
            className={field.className}
          />
        );

      case "image":
        const rawValue = getNestedValue(
          localSection as unknown as Record<string, unknown>,
          field.key
        );

        // Handle different image value formats
        let imageUrl: string = "";
        let altText: string = "";

        if (typeof rawValue === "string") {
          // Direct string URL
          imageUrl = rawValue;
        } else if (rawValue && typeof rawValue === "object") {
          // Object with src/alt properties
          const imgObj = rawValue as Record<string, unknown>;
          imageUrl =
            (imgObj.src as string) ||
            ((imgObj.image as Record<string, unknown>)?.src as string) ||
            "";
          altText =
            (imgObj.alt as string) ||
            ((imgObj.image as Record<string, unknown>)?.alt as string) ||
            "";
        }

        // Try to get alt text from a separate field if not found in the image object
        if (!altText) {
          const altKey = field.key.replace(/\.(src|image)$/, ".alt");
          altText =
            (getNestedValue(
              localSection as unknown as Record<string, unknown>,
              altKey
            ) as string) || "";
        }

        return (
          <ImageEditor
            key={field.key}
            label={field.label}
            imageUrl={imageUrl}
            altText={altText}
            onImageChange={(url) => {
              // Update the image URL, preserving the object structure if it exists
              if (typeof rawValue === "object" && rawValue) {
                const updatedImage = {
                  ...(rawValue as Record<string, unknown>),
                  src: url,
                };
                handleFieldChange(field, updatedImage);
              } else {
                handleFieldChange(field, url);
              }
            }}
            onAltChange={
              field.showAltText
                ? (alt) => {
                    const updated = { ...localSection };
                    if (typeof rawValue === "object" && rawValue) {
                      const updatedImage = {
                        ...(rawValue as Record<string, unknown>),
                        alt,
                      };
                      setNestedValue(
                        updated as unknown as Record<string, unknown>,
                        field.key,
                        updatedImage
                      );
                    } else {
                      const altKey = field.key.replace(
                        /\.(src|image)$/,
                        ".alt"
                      );
                      setNestedValue(
                        updated as unknown as Record<string, unknown>,
                        altKey,
                        alt
                      );
                    }
                    setLocalSection(updated);
                    onUpdate(updated);
                  }
                : undefined
            }
            showAltText={field.showAltText}
            className={field.className}
          />
        );

      case "checkbox":
        return (
          <CheckboxEditor
            key={field.key}
            label={field.label}
            checked={
              (value as boolean) ?? (field.defaultValue as boolean) ?? false
            }
            onChange={(val) => handleFieldChange(field, val)}
            className={field.className}
          />
        );

      case "select":
        return (
          <SelectEditor
            key={field.key}
            label={field.label}
            value={
              (value as string | number) || field.options?.[0]?.value || ""
            }
            options={field.options || []}
            onChange={(val) => handleFieldChange(field, val)}
            className={field.className}
          />
        );

      case "navigation":
        return (
          <NavigationLinksEditor
            key={field.key}
            label={field.label}
            links={
              (value as Array<{
                name: string;
                href: string;
                external?: boolean;
              }>) || []
            }
            onChange={(val) => handleFieldChange(field, val)}
            addButtonText={field.addButtonText}
            className={field.className}
          />
        );

      case "productSelector":
        if (!siteId) return null;
        return (
          <ProductSelector
            key={field.key}
            siteId={siteId}
            selectedProductIds={(value as string[]) || []}
            onProductsChange={(productIds) =>
              handleFieldChange(field, productIds)
            }
            maxProducts={
              getNestedValue(
                localSection as unknown as Record<string, unknown>,
                "maxProducts"
              ) as number
            }
            label={field.label}
          />
        );

      case "linkPicker":
        return (
          <div key={field.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}
            </label>
            <LinkPicker
              value={(value as string) || ""}
              onChange={(link) => handleFieldChange(field, link)}
              pages={pages}
            />
          </div>
        );

      case "custom":
        if (field.customComponent) {
          const CustomComponent = field.customComponent;
          return (
            <CustomComponent
              key={field.key}
              value={value}
              onChange={(val: unknown) => handleFieldChange(field, val)}
              section={localSection}
              {...(((field as unknown as Record<string, unknown>)
                .customProps as Record<string, unknown>) || {})}
            />
          );
        }
        return null;

      default:
        return null;
    }
  };

  // Group fields by their group property
  const groupedFields = fieldConfig.reduce((groups, field) => {
    const group = field.group || "General";
    if (!groups[group]) groups[group] = [];
    groups[group].push(field);
    return groups;
  }, {} as Record<string, EditorField[]>);

  if (fieldConfig.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Configuration for {section._type} sections coming soon!</p>
        <p className="text-sm mt-2">
          Add field configuration to SECTION_FIELD_CONFIGS to enable editing.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedFields).map(([groupName, fields]) => (
        <div key={groupName}>
          {groupName !== "General" && (
            <div className="border-t pt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">
                {groupName}
              </h3>
            </div>
          )}
          <div className="space-y-4">{fields.map(renderField)}</div>
        </div>
      ))}
    </div>
  );
}
