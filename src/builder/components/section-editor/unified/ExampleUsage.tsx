import React from "react";
import {
  UnifiedSectionEditor,
  createFieldConfig,
} from "./UnifiedSectionEditor";
import { createCustomSectionConfig } from "./SectionConfigs";

// Example: Custom section type
interface CustomSection {
  _type: "customSection";
  _key: string;
  title: string;
  showTitle: boolean;
  description: string;
  showDescription: boolean;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
  showButton: boolean;
  backgroundColor: string;
  textColor: string;
  customField: string;
}

// Example 1: Using predefined configuration
export function ExampleWithPredefinedConfig() {
  const [section, setSection] = React.useState<CustomSection>({
    _type: "customSection",
    _key: "example",
    title: "My Section",
    showTitle: true,
    description: "This is a description",
    showDescription: true,
    imageUrl: "",
    buttonText: "Click Me",
    buttonLink: "/example",
    showButton: true,
    backgroundColor: "#ffffff",
    textColor: "#000000",
    customField: "custom value",
  });

  // Using the hero config as an example
  const config = {
    fields: [
      createFieldConfig.title(),
      createFieldConfig.description(),
      {
        type: "image" as const,
        key: "imageUrl",
        label: "Section Image",
        heightClass: "h-64",
        maxSizeMB: 5,
      },
      {
        type: "text" as const,
        key: "buttonText",
        label: "Button Text",
        placeholder: "Click Me",
        showToggle: true,
        toggleKey: "showButton",
      },
      {
        type: "text" as const,
        key: "buttonLink",
        label: "Button Link",
        placeholder: "/example",
      },
      {
        type: "colorGrid" as const,
        key: "colors",
        label: "Color Customization",
        colors: [
          {
            key: "backgroundColor",
            label: "Background Color",
            defaultValue: "#ffffff",
          },
          { key: "textColor", label: "Text Color", defaultValue: "#000000" },
        ],
      },
    ],
    defaultValues: {
      showTitle: true,
      showDescription: true,
      showButton: true,
      backgroundColor: "#ffffff",
      textColor: "#000000",
    },
  };

  return (
    <UnifiedSectionEditor
      section={section}
      config={config}
      onUpdate={setSection}
    />
  );
}

// Example 2: Creating a completely custom configuration
export function ExampleWithCustomConfig() {
  const [section, setSection] = React.useState<CustomSection>({
    _type: "customSection",
    _key: "custom",
    title: "Custom Section",
    showTitle: true,
    description: "Custom description",
    showDescription: true,
    imageUrl: "",
    buttonText: "Custom Button",
    buttonLink: "/custom",
    showButton: true,
    backgroundColor: "#f0f0f0",
    textColor: "#333333",
    customField: "special value",
  });

  const customConfig = createCustomSectionConfig([
    // Custom field with special handling
    {
      type: "text" as const,
      key: "customField",
      label: "Special Custom Field",
      placeholder: "Enter special value...",
      className: "border-l-4 border-blue-500 pl-4",
    },
    // Standard fields
    createFieldConfig.title(),
    createFieldConfig.description(),
    {
      type: "select" as const,
      key: "buttonText",
      label: "Button Style",
      options: [
        { value: "Primary", label: "Primary Button" },
        { value: "Secondary", label: "Secondary Button" },
        { value: "Ghost", label: "Ghost Button" },
      ],
    },
    {
      type: "number" as const,
      key: "maxItems",
      label: "Maximum Items",
      min: 1,
      max: 10,
    },
    {
      type: "linkArray" as const,
      key: "featuredLinks",
      label: "Featured Links",
      showIcon: true,
      iconOptions: [
        { value: "star", label: "Star" },
        { value: "heart", label: "Heart" },
        { value: "check", label: "Check" },
      ],
    },
  ]);

  return (
    <UnifiedSectionEditor
      section={section}
      config={customConfig}
      onUpdate={setSection}
    />
  );
}

// Example 3: Comparison with original approach
export function ComparisonExample() {
  // Original approach (DrinksFooterSectionEditor.tsx - 588 lines)
  const originalApproach = `
// Original DrinksFooterSectionEditor.tsx - 588 lines
export default function DrinksFooterSectionEditor({
  section,
  onUpdate,
}: DrinksFooterSectionEditorProps) {
  const [localSection, setLocalSection] = useState(section);

  // ... lots of repetitive code for each field
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">
            Logo Text (if no image)
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={localSection.showLogoText !== false}
              onChange={(e) => {
                const updated = {
                  ...localSection,
                  showLogoText: e.target.checked,
                };
                setLocalSection(updated);
                onUpdate(updated);
              }}
              className="mr-2 h-4 w-4"
            />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <input
          type="text"
          value={localSection.logo?.text || ""}
          onChange={(e) => {
            const updated = {
              ...localSection,
              logo: {
                ...localSection.logo,
                text: e.target.value,
              },
            };
            setLocalSection(updated);
            onUpdate(updated);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          placeholder="COMPANY"
        />
      </div>
      // ... 500+ more lines of similar repetitive code
    </div>
  );
}
  `;

  // Unified approach (UnifiedDrinksFooterSectionEditor.tsx - 15 lines)
  const unifiedApproach = `
// UnifiedDrinksFooterSectionEditor.tsx - 15 lines
export default function UnifiedDrinksFooterSectionEditor({
  section,
  onUpdate,
}: UnifiedDrinksFooterSectionEditorProps) {
  return (
    <UnifiedSectionEditor
      section={section}
      config={footerSectionConfig}
      onUpdate={onUpdate}
    />
  );
}
  `;

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-4">Original Approach</h3>
        <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
          {originalApproach}
        </pre>
        <p className="text-sm text-gray-600 mt-2">
          <strong>588 lines</strong> of repetitive code with manual state
          management
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Unified Approach</h3>
        <pre className="bg-green-100 p-4 rounded text-sm overflow-x-auto">
          {unifiedApproach}
        </pre>
        <p className="text-sm text-gray-600 mt-2">
          <strong>15 lines</strong> using reusable components and configuration
        </p>
      </div>

      <div className="bg-blue-50 p-4 rounded">
        <h4 className="font-semibold mb-2">Benefits of Unified Approach:</h4>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>
            <strong>97% reduction in code</strong> for section editors
          </li>
          <li>
            <strong>Consistent UI/UX</strong> across all section types
          </li>
          <li>
            <strong>Easy to maintain</strong> - changes in one place affect all
          </li>
          <li>
            <strong>Type-safe</strong> field configurations
          </li>
          <li>
            <strong>Reusable components</strong> for common patterns
          </li>
          <li>
            <strong>Easy to extend</strong> with new field types
          </li>
        </ul>
      </div>
    </div>
  );
}
