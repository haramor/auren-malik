import React from "react";
import { AutoSectionEditor } from "./AutoSectionEditor";

// Universal section editor that works with any section type
interface UniversalSectionEditorProps<T = any> {
  section: T;
  onUpdate: (section: T) => void;
  siteId?: string;
  excludeFields?: string[];
  includeFields?: string[];
  customMappings?: Record<string, any>;
}

export function UniversalSectionEditor<T = any>({
  section,
  onUpdate,
  siteId,
  excludeFields = ["_type", "_key"],
  includeFields,
  customMappings = {},
}: UniversalSectionEditorProps<T>) {
  return (
    <AutoSectionEditor
      section={section}
      onUpdate={onUpdate}
      siteId={siteId}
      excludeFields={excludeFields}
      includeFields={includeFields}
      customMappings={customMappings}
    />
  );
}

// Helper function to create a section editor for any section type
export function createSectionEditor<T = any>(
  excludeFields: string[] = ["_type", "_key"],
  customMappings: Record<string, any> = {}
) {
  return function SectionEditor({
    section,
    onUpdate,
    siteId,
  }: {
    section: T;
    onUpdate: (section: T) => void;
    siteId?: string;
  }) {
    return (
      <UniversalSectionEditor
        section={section}
        onUpdate={onUpdate}
        siteId={siteId}
        excludeFields={excludeFields}
        customMappings={customMappings}
      />
    );
  };
}

// Pre-configured section editors for common types
export const DrinksFooterSectionEditor = createSectionEditor();
export const DrinksHeaderSectionEditor = createSectionEditor();
export const DrinksProductGridSectionEditor = createSectionEditor();
export const DrinksEcommerceHeroSectionEditor = createSectionEditor();

// For sections that need custom mappings
export const CustomSectionEditor = createSectionEditor(["_type", "_key"], {
  // Add any custom field mappings here
  customField: {
    type: "text",
    label: "Custom Field",
    placeholder: "Enter custom value...",
  },
});
