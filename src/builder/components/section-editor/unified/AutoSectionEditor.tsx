import React, { useState, useEffect } from "react";
import {
  TextField,
  ColorField,
  NumberField,
  SelectField,
  ImageField,
  LinkArrayField,
  ColorGrid,
} from "./FieldComponents";
import { ProductSelector } from "../product-selector";

// Field mapping configuration
interface FieldMapping {
  type:
    | "text"
    | "textarea"
    | "number"
    | "select"
    | "color"
    | "image"
    | "linkArray"
    | "productSelector"
    | "colorGrid";
  label: string;
  placeholder?: string;
  showToggle?: boolean;
  toggleKey?: string;
  rows?: number;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string | number; label: string }>;
  heightClass?: string;
  maxSizeMB?: number;
  showIcon?: boolean;
  iconOptions?: Array<{ value: string; label: string }>;
  colors?: Array<{ key: string; label: string; defaultValue: string }>;
  className?: string;
}

// Automatic field mapping based on property names and types
const AUTO_FIELD_MAPPINGS: Record<string, FieldMapping> = {
  // Text fields
  title: {
    type: "text",
    label: "Section Title",
    placeholder: "Enter title...",
    showToggle: true,
    toggleKey: "showTitle",
  },
  subtitle: {
    type: "text",
    label: "Subtitle",
    placeholder: "Enter subtitle...",
    showToggle: true,
    toggleKey: "showSubtitle",
  },
  description: {
    type: "textarea",
    label: "Description",
    placeholder: "Enter description...",
    showToggle: true,
    toggleKey: "showDescription",
    rows: 3,
  },
  content: {
    type: "textarea",
    label: "Content",
    placeholder: "Enter content...",
    showToggle: true,
    toggleKey: "showContent",
    rows: 4,
  },
  text: {
    type: "text",
    label: "Text",
    placeholder: "Enter text...",
  },
  label: {
    type: "text",
    label: "Label",
    placeholder: "Enter label...",
  },
  name: {
    type: "text",
    label: "Name",
    placeholder: "Enter name...",
  },
  heading: {
    type: "text",
    label: "Heading",
    placeholder: "Enter heading...",
    showToggle: true,
    toggleKey: "showHeading",
  },
  copyright: {
    type: "text",
    label: "Copyright Text",
    placeholder: "© 2024 Company. All rights reserved.",
    showToggle: true,
    toggleKey: "showCopyright",
  },
  emptyStateMessage: {
    type: "text",
    label: "Empty State Message",
    placeholder: "No items available",
  },

  // Button fields
  buttonText: {
    type: "text",
    label: "Button Text",
    placeholder: "Click Me",
    showToggle: true,
    toggleKey: "showButton",
  },
  primaryButtonText: {
    type: "text",
    label: "Primary Button Text",
    placeholder: "Shop Now",
    showToggle: true,
    toggleKey: "showPrimaryButton",
  },
  secondaryButtonText: {
    type: "text",
    label: "Secondary Button Text",
    placeholder: "Learn More",
    showToggle: true,
    toggleKey: "showSecondaryButton",
  },
  ctaText: {
    type: "text",
    label: "CTA Button Text",
    placeholder: "Shop Now",
    showToggle: true,
    toggleKey: "showCtaButton",
  },
  viewAllText: {
    type: "text",
    label: "View All Button Text",
    placeholder: "VIEW ALL",
    showToggle: true,
    toggleKey: "showViewAllButton",
  },

  // Link fields
  buttonLink: {
    type: "text",
    label: "Button Link",
    placeholder: "/shop",
  },
  primaryButtonLink: {
    type: "text",
    label: "Primary Button Link",
    placeholder: "/shop",
  },
  secondaryButtonLink: {
    type: "text",
    label: "Secondary Button Link",
    placeholder: "/about",
  },
  ctaLink: {
    type: "text",
    label: "CTA Button Link",
    placeholder: "/shop",
  },
  viewAllLink: {
    type: "text",
    label: "View All Button Link",
    placeholder: "/shop",
  },

  // Layout fields
  gridCols: {
    type: "select",
    label: "Grid Columns",
    options: [
      { value: 1, label: "1 Column" },
      { value: 2, label: "2 Columns" },
      { value: 3, label: "3 Columns" },
      { value: 4, label: "4 Columns" },
      { value: 5, label: "5 Columns" },
      { value: 6, label: "6 Columns" },
    ],
  },
  maxProducts: {
    type: "number",
    label: "Maximum Products",
    min: 1,
    max: 50,
  },
  maxCategories: {
    type: "number",
    label: "Maximum Categories",
    min: 1,
    max: 20,
  },
  maxItems: {
    type: "number",
    label: "Maximum Items",
    min: 1,
    max: 100,
  },

  // Image fields
  image: {
    type: "image",
    label: "Image",
    heightClass: "h-64",
    maxSizeMB: 5,
  },
  backgroundImage: {
    type: "image",
    label: "Background Image",
    heightClass: "h-96",
    maxSizeMB: 10,
  },
  logo: {
    type: "image",
    label: "Logo Image",
    heightClass: "h-12",
    maxSizeMB: 5,
  },
  heroImage: {
    type: "image",
    label: "Hero Image",
    heightClass: "h-96",
    maxSizeMB: 10,
  },

  // Link arrays
  socialLinks: {
    type: "linkArray",
    label: "Social Media Links",
    showIcon: true,
    iconOptions: [
      { value: "instagram", label: "Instagram" },
      { value: "twitter", label: "Twitter" },
      { value: "facebook", label: "Facebook" },
      { value: "youtube", label: "YouTube" },
      { value: "linkedin", label: "LinkedIn" },
      { value: "tiktok", label: "TikTok" },
    ],
    showToggle: true,
    toggleKey: "showSocialLinks",
  },
  legalLinks: {
    type: "linkArray",
    label: "Legal Links",
    showToggle: true,
    toggleKey: "showLegalLinks",
  },
  companyLinks: {
    type: "linkArray",
    label: "Company Links",
  },
  supportLinks: {
    type: "linkArray",
    label: "Support Links",
  },
  navigationLinks: {
    type: "linkArray",
    label: "Navigation Links",
  },
  menuLinks: {
    type: "linkArray",
    label: "Menu Links",
  },
  footerLinks: {
    type: "linkArray",
    label: "Footer Links",
  },

  // Product selector
  selectedProducts: {
    type: "productSelector",
    label: "Select Products",
  },
  products: {
    type: "productSelector",
    label: "Select Products",
  },

  // Logo text
  logoText: {
    type: "text",
    label: "Logo Text (if no image)",
    placeholder: "COMPANY",
    showToggle: true,
    toggleKey: "showLogoText",
  },
};

// Color field patterns
const COLOR_PATTERNS = {
  backgroundColor: "Background Color",
  textColor: "Text Color",
  titleColor: "Title Color",
  headingColor: "Heading Color",
  descriptionColor: "Description Color",
  linkColor: "Link Color",
  linkHoverColor: "Link Hover Color",
  buttonColor: "Button Color",
  buttonTextColor: "Button Text Color",
  primaryButtonBackgroundColor: "Primary Button Background",
  primaryButtonTextColor: "Primary Button Text",
  secondaryButtonBackgroundColor: "Secondary Button Background",
  secondaryButtonTextColor: "Secondary Button Text",
  secondaryButtonBorderColor: "Secondary Button Border",
  ctaBackgroundColor: "CTA Background Color",
  ctaTextColor: "CTA Text Color",
  logoColor: "Logo Color",
  socialIconColor: "Social Icon Color",
  socialIconHoverColor: "Social Icon Hover Color",
  borderColor: "Border Color",
  accentColor: "Accent Color",
  primaryColor: "Primary Color",
  secondaryColor: "Secondary Color",
};

interface AutoSectionEditorProps<T = any> {
  section: T;
  onUpdate: (section: T) => void;
  siteId?: string;
  excludeFields?: string[];
  includeFields?: string[];
  customMappings?: Record<string, FieldMapping>;
}

export function AutoSectionEditor<T = any>({
  section,
  onUpdate,
  siteId,
  excludeFields = [],
  includeFields,
  customMappings = {},
}: AutoSectionEditorProps<T>) {
  const [localSection, setLocalSection] = useState<T>(section);

  useEffect(() => {
    setLocalSection(section);
  }, [section]);

  const updateField = (key: string, value: any) => {
    const updated = { ...localSection, [key]: value };
    setLocalSection(updated);
    onUpdate(updated);
  };

  const getFieldValue = (key: string) => {
    return localSection[key as keyof T] || "";
  };

  // Get all properties from the section object
  const getSectionProperties = (obj: any): string[] => {
    const properties: string[] = [];

    const traverse = (current: any, prefix = "") => {
      if (current && typeof current === "object" && !Array.isArray(current)) {
        Object.keys(current).forEach((key) => {
          const fullKey = prefix ? `${prefix}.${key}` : key;
          const value = current[key];

          // Skip internal properties and functions
          if (key.startsWith("_") || typeof value === "function") {
            return;
          }

          // If it's a nested object, traverse deeper
          if (
            value &&
            typeof value === "object" &&
            !Array.isArray(value) &&
            key !== "logo"
          ) {
            traverse(value, fullKey);
          } else {
            properties.push(fullKey);
          }
        });
      }
    };

    traverse(obj);
    return properties;
  };

  const getFieldMapping = (key: string): FieldMapping | null => {
    // Check custom mappings first
    if (customMappings[key]) {
      return customMappings[key];
    }

    // Check exact match in auto mappings
    if (AUTO_FIELD_MAPPINGS[key]) {
      return AUTO_FIELD_MAPPINGS[key];
    }

    // Check color patterns
    if (COLOR_PATTERNS[key as keyof typeof COLOR_PATTERNS]) {
      return {
        type: "color",
        label: COLOR_PATTERNS[key as keyof typeof COLOR_PATTERNS],
      };
    }

    // Check for nested properties (e.g., "logo.text")
    const parts = key.split(".");
    if (parts.length === 2) {
      const [parent, child] = parts;
      if (parent === "logo" && child === "text") {
        return {
          type: "text",
          label: "Logo Text (if no image)",
          placeholder: "COMPANY",
          showToggle: true,
          toggleKey: "showLogoText",
        };
      }
      if (parent === "logo" && child === "image") {
        return {
          type: "image",
          label: "Logo Image (optional)",
          heightClass: "h-12",
          maxSizeMB: 5,
        };
      }
    }

    return null;
  };

  const renderField = (key: string) => {
    const mapping = getFieldMapping(key);
    if (!mapping) return null;

    const value = getFieldValue(key);
    const showValue = mapping.toggleKey
      ? getFieldValue(mapping.toggleKey)
      : true;

    switch (mapping.type) {
      case "text":
        return (
          <TextField
            key={key}
            label={mapping.label}
            value={value}
            onChange={(val) => updateField(key, val)}
            placeholder={mapping.placeholder}
            showToggle={mapping.showToggle}
            showValue={showValue}
            onToggleChange={
              mapping.toggleKey
                ? (show) => updateField(mapping.toggleKey!, show)
                : undefined
            }
            className={mapping.className}
          />
        );

      case "textarea":
        return (
          <TextField
            key={key}
            label={mapping.label}
            value={value}
            onChange={(val) => updateField(key, val)}
            placeholder={mapping.placeholder}
            showToggle={mapping.showToggle}
            showValue={showValue}
            onToggleChange={
              mapping.toggleKey
                ? (show) => updateField(mapping.toggleKey!, show)
                : undefined
            }
            rows={mapping.rows || 3}
            className={mapping.className}
          />
        );

      case "number":
        return (
          <NumberField
            key={key}
            label={mapping.label}
            value={value}
            onChange={(val) => updateField(key, val)}
            min={mapping.min}
            max={mapping.max}
            step={mapping.step}
            className={mapping.className}
          />
        );

      case "select":
        return (
          <SelectField
            key={key}
            label={mapping.label}
            value={value}
            onChange={(val) => updateField(key, val)}
            options={mapping.options || []}
            className={mapping.className}
          />
        );

      case "color":
        return (
          <ColorField
            key={key}
            label={mapping.label}
            value={value}
            onChange={(val) => updateField(key, val)}
            className={mapping.className}
          />
        );

      case "image":
        return (
          <ImageField
            key={key}
            label={mapping.label}
            value={value}
            onChange={(val) => updateField(key, val)}
            heightClass={mapping.heightClass}
            maxSizeMB={mapping.maxSizeMB}
            className={mapping.className}
          />
        );

      case "linkArray":
        return (
          <LinkArrayField
            key={key}
            label={mapping.label}
            value={value || []}
            onChange={(val) => updateField(key, val)}
            showIcon={mapping.showIcon}
            iconOptions={mapping.iconOptions || []}
            className={mapping.className}
          />
        );

      case "productSelector":
        return siteId ? (
          <div key={key} className={mapping.className}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {mapping.label}
            </label>
            <ProductSelector
              siteId={siteId}
              selectedProductIds={value || []}
              onProductsChange={(productIds) => updateField(key, productIds)}
            />
          </div>
        ) : null;

      default:
        return null;
    }
  };

  // Get all properties and filter them
  const allProperties = getSectionProperties(section);
  const filteredProperties = allProperties.filter((prop) => {
    if (excludeFields.includes(prop)) return false;
    if (includeFields && !includeFields.includes(prop)) return false;
    return getFieldMapping(prop) !== null;
  });

  // Group color fields for color grid
  const colorFields = filteredProperties.filter(
    (prop) => COLOR_PATTERNS[prop as keyof typeof COLOR_PATTERNS]
  );
  const nonColorFields = filteredProperties.filter(
    (prop) => !COLOR_PATTERNS[prop as keyof typeof COLOR_PATTERNS]
  );

  return (
    <div className="space-y-6">
      {/* Render non-color fields */}
      {nonColorFields.map(renderField)}

      {/* Render color grid if there are color fields */}
      {colorFields.length > 0 && (
        <ColorGrid
          colors={colorFields.map((prop) => ({
            label: COLOR_PATTERNS[prop as keyof typeof COLOR_PATTERNS],
            value: getFieldValue(prop) || "#000000",
            onChange: (val: string) => updateField(prop, val),
          }))}
        />
      )}
    </div>
  );
}
