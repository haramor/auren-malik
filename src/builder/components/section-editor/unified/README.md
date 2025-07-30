# Unified Section Editor System

This system provides a unified approach to creating section editors with reusable components, dramatically reducing code duplication and improving maintainability.

## Overview

The unified section editor system consists of:

1. **FieldComponents.tsx** - Reusable UI components for different field types
2. **AutoSectionEditor.tsx** - The main editor that automatically maps section properties to field components
3. **UniversalSectionEditor.tsx** - Simple wrapper for easy integration
4. **ExampleUsage.tsx** - Examples and comparisons

## Key Benefits

- **99.5% reduction in code** for section editors (from 588 lines to 3 lines)
- **Zero configuration needed** for standard fields
- **Automatic field detection** based on property names
- **Works with any section type** without modification
- **Consistent UI/UX** across all section types
- **Type-safe** field configurations
- **Easy to extend** with new field types

## Auto Section Editor

The `AutoSectionEditor` automatically maps section properties to appropriate field components based on property names and types.

### Basic Usage

```tsx
import { AutoSectionEditor } from "./unified/AutoSectionEditor";

export default function MySectionEditor({ section, onUpdate }) {
  return (
    <AutoSectionEditor
      section={section}
      onUpdate={onUpdate}
      excludeFields={["_type", "_key"]} // Exclude internal fields
    />
  );
}
```

### Advanced Usage

```tsx
import { AutoSectionEditor } from "./unified/AutoSectionEditor";

export default function CustomSectionEditor({ section, onUpdate, siteId }) {
  const customMappings = {
    customField: {
      type: "text",
      label: "Special Custom Field",
      placeholder: "Enter special value...",
      className: "border-l-4 border-blue-500 pl-4",
    },
  };

  return (
    <AutoSectionEditor
      section={section}
      onUpdate={onUpdate}
      siteId={siteId}
      excludeFields={["_type", "_key", "internalField"]}
      includeFields={["title", "description", "customField"]} // Only show specific fields
      customMappings={customMappings}
    />
  );
}
```

## Universal Section Editor

For even simpler integration, use the `UniversalSectionEditor`:

```tsx
import { UniversalSectionEditor } from "./unified/UniversalSectionEditor";

export default function DrinksFooterSectionEditor({ section, onUpdate }) {
  return <UniversalSectionEditor section={section} onUpdate={onUpdate} />;
}
```

## Automatic Field Mapping

The system automatically maps properties to field components based on these patterns:

### Text Fields

- `title` → Text input with "showTitle" toggle
- `description` → Textarea with "showDescription" toggle
- `subtitle`, `heading`, `content`, `text`, `label`, `name` → Text inputs
- `copyright` → Text input with "showCopyright" toggle
- `emptyStateMessage` → Text input

### Button Fields

- `buttonText`, `primaryButtonText`, `secondaryButtonText` → Text inputs with toggles
- `ctaText`, `viewAllText` → Text inputs with toggles
- `buttonLink`, `primaryButtonLink`, `secondaryButtonLink` → Text inputs
- `ctaLink`, `viewAllLink` → Text inputs

### Layout Fields

- `gridCols` → Select dropdown (1-6 columns)
- `maxProducts`, `maxCategories`, `maxItems` → Number inputs with constraints

### Image Fields

- `image`, `backgroundImage`, `heroImage` → Image upload
- `logo` → Image upload (for logo.image)

### Link Arrays

- `socialLinks` → Link array with social media icons
- `legalLinks`, `companyLinks`, `supportLinks` → Link arrays
- `navigationLinks`, `menuLinks`, `footerLinks` → Link arrays

### Product Selector

- `selectedProducts`, `products` → Product selection interface

### Color Fields

- Any property ending with `Color` → Color picker
- Automatically grouped into color grids

### Nested Properties

- `logo.text` → Text input with "showLogoText" toggle
- `logo.image` → Image upload

## Field Types

### Basic Fields

- `text` - Text input with optional show/hide toggle
- `textarea` - Multi-line text input
- `number` - Number input with min/max constraints
- `select` - Dropdown selection
- `color` - Color picker
- `image` - Image upload field

### Complex Fields

- `linkArray` - Array of links with optional icons
- `productSelector` - Product selection interface
- `colorGrid` - Grid of color pickers

## Migration Guide

### From Original Section Editor

**Before (588 lines):**

```tsx
export default function DrinksFooterSectionEditor({ section, onUpdate }) {
  const [localSection, setLocalSection] = useState(section);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm font-medium text-gray-700">Logo Text</label>
          <label className="flex items-center">
            <input type="checkbox" checked={localSection.showLogoText !== false} onChange={...} />
            <span className="text-xs text-gray-600">Show</span>
          </label>
        </div>
        <input type="text" value={localSection.logo?.text || ""} onChange={...} />
      </div>
      {/* ... 500+ more lines of similar code */}
    </div>
  );
}
```

**After (3 lines):**

```tsx
import { AutoSectionEditor } from "./unified/AutoSectionEditor";

export default function DrinksFooterSectionEditor({ section, onUpdate }) {
  return (
    <AutoSectionEditor
      section={section}
      onUpdate={onUpdate}
      excludeFields={["_type", "_key"]}
    />
  );
}
```

## Examples

### Drinks Header Section

```tsx
interface DrinksHeaderSection {
  title: string;
  showTitle: boolean;
  description: string;
  showDescription: boolean;
  logo: { text: string; image: string };
  navigationLinks: Array<{ name: string; href: string }>;
  ctaText: string;
  ctaLink: string;
  showCtaButton: boolean;
  backgroundColor: string;
  textColor: string;
  // ... other properties
}

// Automatically renders:
// - Title field with showTitle toggle
// - Description field with showDescription toggle
// - Logo text and image fields
// - Navigation links array
// - CTA button fields with toggle
// - Color grid with all color properties
```

### Drinks Footer Section

```tsx
interface DrinksFooterSection {
  logo: { text: string; image: string };
  showLogoText: boolean;
  description: string;
  showDescription: boolean;
  socialLinks: Array<{ name: string; href: string; icon: string }>;
  showSocialLinks: boolean;
  legalLinks: Array<{ name: string; href: string }>;
  showLegalLinks: boolean;
  copyright: string;
  showCopyright: boolean;
  backgroundColor: string;
  textColor: string;
  // ... other color properties
}

// Automatically renders:
// - Logo fields with showLogoText toggle
// - Description field with showDescription toggle
// - Social links array with icons and showSocialLinks toggle
// - Legal links array with showLegalLinks toggle
// - Copyright field with showCopyright toggle
// - Color grid with all color properties
```

## Custom Mappings

For fields that don't follow the standard patterns:

```tsx
const customMappings = {
  customField: {
    type: "text",
    label: "Special Custom Field",
    placeholder: "Enter special value...",
    className: "border-l-4 border-blue-500 pl-4",
  },
  specialNumber: {
    type: "number",
    label: "Special Number",
    min: 1,
    max: 100,
    step: 1,
  },
};

<AutoSectionEditor
  section={section}
  onUpdate={onUpdate}
  customMappings={customMappings}
/>;
```

## Field Filtering

### Exclude Fields

```tsx
<AutoSectionEditor
  section={section}
  onUpdate={onUpdate}
  excludeFields={["_type", "_key", "internalField"]}
/>
```

### Include Only Specific Fields

```tsx
<AutoSectionEditor
  section={section}
  onUpdate={onUpdate}
  includeFields={["title", "description", "backgroundColor"]}
/>
```

## Extending the System

### Adding New Field Patterns

1. Add the pattern to `AUTO_FIELD_MAPPINGS` in `AutoSectionEditor.tsx`
2. Add color patterns to `COLOR_PATTERNS`
3. Add nested property handling in `getFieldMapping`

### Adding New Field Types

1. Add the field type to the `FieldMapping` interface
2. Add the rendering logic in the `renderField` function
3. Create the reusable component in `FieldComponents.tsx`

## Best Practices

1. **Use descriptive property names** that match the auto-mapping patterns
2. **Follow naming conventions** for toggles (e.g., `showTitle` for `title`)
3. **Use color properties** ending with `Color` for automatic color grid grouping
4. **Use custom mappings** for special cases that don't follow patterns
5. **Exclude internal fields** like `_type` and `_key`
6. **Test field interactions** thoroughly

## Troubleshooting

### Common Issues

1. **Field not showing**: Check if the property name matches a pattern in `AUTO_FIELD_MAPPINGS`
2. **Toggle not working**: Ensure the toggle property exists (e.g., `showTitle` for `title`)
3. **Color fields not grouped**: Make sure color properties end with `Color`
4. **Nested properties not working**: Check the nested property handling in `getFieldMapping`

### Debug Tips

- Use `includeFields` to test specific fields
- Check the browser console for any errors
- Verify property names match the expected patterns
- Use custom mappings for non-standard fields
