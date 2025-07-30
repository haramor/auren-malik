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

// Field configuration types
export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "color"
  | "image"
  | "linkArray"
  | "productSelector"
  | "colorGrid";

export interface FieldConfig {
  type: FieldType;
  key: string;
  label: string;
  placeholder?: string;
  showToggle?: boolean;
  toggleKey?: string; // Key for the show/hide boolean property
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
  siteId?: string;
  className?: string;
}

export interface SectionConfig {
  fields: FieldConfig[];
  defaultValues?: Record<string, any>;
}

interface UnifiedSectionEditorProps<T = any> {
  section: T;
  config: SectionConfig;
  onUpdate: (section: T) => void;
  siteId?: string;
}

export function UnifiedSectionEditor<T = any>({
  section,
  config,
  onUpdate,
  siteId,
}: UnifiedSectionEditorProps<T>) {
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
    return localSection[key as keyof T] || config.defaultValues?.[key] || "";
  };

  const renderField = (field: FieldConfig) => {
    const value = getFieldValue(field.key);
    const showValue = field.toggleKey ? getFieldValue(field.toggleKey) : true;

    switch (field.type) {
      case "text":
        return (
          <TextField
            key={field.key}
            label={field.label}
            value={value}
            onChange={(val) => updateField(field.key, val)}
            placeholder={field.placeholder}
            showToggle={field.showToggle}
            showValue={showValue}
            onToggleChange={
              field.toggleKey
                ? (show) => updateField(field.toggleKey!, show)
                : undefined
            }
            className={field.className}
          />
        );

      case "textarea":
        return (
          <TextField
            key={field.key}
            label={field.label}
            value={value}
            onChange={(val) => updateField(field.key, val)}
            placeholder={field.placeholder}
            showToggle={field.showToggle}
            showValue={showValue}
            onToggleChange={
              field.toggleKey
                ? (show) => updateField(field.toggleKey!, show)
                : undefined
            }
            rows={field.rows || 3}
            className={field.className}
          />
        );

      case "number":
        return (
          <NumberField
            key={field.key}
            label={field.label}
            value={value}
            onChange={(val) => updateField(field.key, val)}
            min={field.min}
            max={field.max}
            step={field.step}
            className={field.className}
          />
        );

      case "select":
        return (
          <SelectField
            key={field.key}
            label={field.label}
            value={value}
            onChange={(val) => updateField(field.key, val)}
            options={field.options || []}
            className={field.className}
          />
        );

      case "color":
        return (
          <ColorField
            key={field.key}
            label={field.label}
            value={value}
            onChange={(val) => updateField(field.key, val)}
            className={field.className}
          />
        );

      case "image":
        return (
          <ImageField
            key={field.key}
            label={field.label}
            value={value}
            onChange={(val) => updateField(field.key, val)}
            heightClass={field.heightClass}
            maxSizeMB={field.maxSizeMB}
            className={field.className}
          />
        );

      case "linkArray":
        return (
          <LinkArrayField
            key={field.key}
            label={field.label}
            value={value || []}
            onChange={(val) => updateField(field.key, val)}
            showIcon={field.showIcon}
            iconOptions={field.iconOptions || []}
            className={field.className}
          />
        );

      case "productSelector":
        return siteId ? (
          <div key={field.key} className={field.className}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}
            </label>
            <ProductSelector
              siteId={siteId}
              selectedProductIds={value || []}
              onProductsChange={(productIds) =>
                updateField(field.key, productIds)
              }
            />
          </div>
        ) : null;

      case "colorGrid":
        if (!field.colors) return null;
        const colorFields = field.colors.map((color) => ({
          label: color.label,
          value: getFieldValue(color.key) || color.defaultValue,
          onChange: (val: string) => updateField(color.key, val),
        }));
        return (
          <ColorGrid
            key={field.key}
            colors={colorFields}
            className={field.className}
          />
        );

      default:
        return null;
    }
  };

  return <div className="space-y-6">{config.fields.map(renderField)}</div>;
}

// Helper function to create common field configurations
export const createFieldConfig = {
  // Text fields
  title: (showToggle = true): FieldConfig => ({
    type: "text",
    key: "title",
    label: "Section Title",
    placeholder: "Enter title...",
    showToggle,
    toggleKey: "showTitle",
  }),

  description: (showToggle = true, rows = 3): FieldConfig => ({
    type: "textarea",
    key: "description",
    label: "Description",
    placeholder: "Enter description...",
    showToggle,
    toggleKey: "showDescription",
    rows,
  }),

  logo: (): FieldConfig => ({
    type: "text",
    key: "logo.text",
    label: "Logo Text (if no image)",
    placeholder: "COMPANY",
    showToggle: true,
    toggleKey: "showLogoText",
  }),

  logoImage: (): FieldConfig => ({
    type: "image",
    key: "logo.image",
    label: "Logo Image (optional)",
    heightClass: "h-12",
    maxSizeMB: 5,
  }),

  copyright: (showToggle = true): FieldConfig => ({
    type: "text",
    key: "copyright",
    label: "Copyright Text",
    placeholder: "© 2024 Company. All rights reserved.",
    showToggle,
    toggleKey: "showCopyright",
  }),

  // Layout fields
  gridCols: (): FieldConfig => ({
    type: "select",
    key: "gridCols",
    label: "Grid Columns",
    options: [
      { value: 1, label: "1 Column" },
      { value: 2, label: "2 Columns" },
      { value: 3, label: "3 Columns" },
      { value: 4, label: "4 Columns" },
      { value: 5, label: "5 Columns" },
      { value: 6, label: "6 Columns" },
    ],
  }),

  maxProducts: (): FieldConfig => ({
    type: "number",
    key: "maxProducts",
    label: "Maximum Products",
    min: 1,
    max: 50,
  }),

  // Button fields
  viewAllButton: (): FieldConfig => ({
    type: "text",
    key: "viewAllText",
    label: "View All Button Text",
    placeholder: "VIEW ALL",
    showToggle: true,
    toggleKey: "showViewAllButton",
  }),

  viewAllLink: (): FieldConfig => ({
    type: "text",
    key: "viewAllLink",
    label: "View All Button Link",
    placeholder: "/shop",
  }),

  // Link arrays
  socialLinks: (): FieldConfig => ({
    type: "linkArray",
    key: "socialLinks",
    label: "Social Media Links",
    showIcon: true,
    iconOptions: [
      { value: "instagram", label: "Instagram" },
      { value: "twitter", label: "Twitter" },
      { value: "facebook", label: "Facebook" },
      { value: "youtube", label: "YouTube" },
    ],
    showToggle: true,
    toggleKey: "showSocialLinks",
  }),

  legalLinks: (): FieldConfig => ({
    type: "linkArray",
    key: "legalLinks",
    label: "Legal Links",
    showToggle: true,
    toggleKey: "showLegalLinks",
  }),

  companyLinks: (): FieldConfig => ({
    type: "linkArray",
    key: "companyLinks",
    label: "Company Links",
  }),

  supportLinks: (): FieldConfig => ({
    type: "linkArray",
    key: "supportLinks",
    label: "Support Links",
  }),

  // Product selector
  productSelector: (): FieldConfig => ({
    type: "productSelector",
    key: "selectedProducts",
    label: "Select Products",
  }),

  // Color grids
  footerColors: (): FieldConfig => ({
    type: "colorGrid",
    key: "colors",
    label: "Color Customization",
    colors: [
      {
        key: "backgroundColor",
        label: "Background Color",
        defaultValue: "#1E3A8A",
      },
      { key: "textColor", label: "Text Color", defaultValue: "#FFFFFF" },
      { key: "logoColor", label: "Logo Color", defaultValue: "#FBBF24" },
      {
        key: "descriptionColor",
        label: "Description Color",
        defaultValue: "#E2E8F0",
      },
      { key: "headingColor", label: "Heading Color", defaultValue: "#FFFFFF" },
      { key: "linkColor", label: "Link Color", defaultValue: "#E2E8F0" },
      {
        key: "linkHoverColor",
        label: "Link Hover Color",
        defaultValue: "#FBBF24",
      },
      {
        key: "socialIconColor",
        label: "Social Icon Color",
        defaultValue: "#E2E8F0",
      },
      {
        key: "socialIconHoverColor",
        label: "Social Icon Hover Color",
        defaultValue: "#FBBF24",
      },
      { key: "borderColor", label: "Border Color", defaultValue: "#1E40AF" },
    ],
  }),
};
