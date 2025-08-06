# Section Editor Configuration Guide

This guide explains how to create and configure section editors for the unified section editor system.

## Overview

The unified section editor system uses component-driven configurations where each template component exports its own editor configuration. This ensures that only functional properties have editors and prevents non-working editors from appearing.

## Quick Start

To add a section editor for a new component:

1. **Export editor configuration** from your component
2. **Import and map** the configuration in `UnifiedSectionEditor.tsx`
3. **Add section type** to the detection list in `section-editor.tsx`
4. **Follow naming conventions** for consistency

## Step 1: Export Editor Configuration

In your component file, export an editor configuration constant:

```typescript
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - includes properties this component actually supports and uses
export const YOUR_TEMPLATE_SECTION_EDITOR_CONFIG: EditorField[] = [
  // Your field configurations here
];
```

### Naming Convention

The configuration constant must follow this pattern:
```
{TEMPLATE}_{SECTION}_EDITOR_CONFIG
```

Examples:
- `PERFORMANCE_HEADER_EDITOR_CONFIG`
- `DRINKS_FOOTER_EDITOR_CONFIG`
- `ECOMMERCE_HERO_EDITOR_CONFIG`
- `BASALT_PRODUCT_GRID_EDITOR_CONFIG`

## Step 2: Field Configuration

Each field in your configuration array is an `EditorField` object:

```typescript
interface EditorField {
  type: 'text' | 'color' | 'image' | 'checkbox' | 'select' | 'navigation' | 'productSelector' | 'linkPicker' | 'custom';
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
  customComponent?: React.ComponentType<Record<string, unknown>>;
  defaultValue?: unknown;
}
```

### Field Types

#### Text Fields
```typescript
{ type: 'text', key: 'title', label: 'Section Title', placeholder: 'Enter title here' }
{ type: 'text', key: 'description', label: 'Description', multiline: true, rows: 3 }
```

#### Color Fields
```typescript
{ type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' }
```

#### Image Fields
```typescript
{ type: 'image', key: 'logo', label: 'Logo Image', showAltText: true }
{ type: 'image', key: 'heroImage', label: 'Hero Image', showAltText: true }
```

#### Checkbox Fields
```typescript
{ type: 'checkbox', key: 'showTitle', label: 'Show Title', defaultValue: true }
```

#### Select Fields
```typescript
{ 
  type: 'select', 
  key: 'layout', 
  label: 'Layout Style', 
  options: [
    { value: 'split', label: 'Split Layout' },
    { value: 'centered', label: 'Centered Layout' }
  ]
}
```

#### Navigation Fields
```typescript
{ type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' }
```

#### Product Selector Fields
```typescript
{ type: 'productSelector', key: 'selectedProducts', label: 'Select Products to Display' }
```

#### Link Picker Fields
```typescript
{ type: 'linkPicker', key: 'primaryButton.href', label: 'Button Link' }
```

### Field Grouping

Use the `group` property to organize fields under collapsible sections:

```typescript
{ type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
{ type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
{ type: 'checkbox', key: 'showTitle', label: 'Show Title', group: 'Visibility' },
```

### Property Keys

The `key` field supports nested properties using dot notation:

- `'title'` → `section.title`
- `'logo.src'` → `section.logo.src`
- `'primaryButton.text'` → `section.primaryButton.text`

## Step 3: Add to UnifiedSectionEditor

### Import the Configuration

Add your import to `src/builder/components/unified-editors/UnifiedSectionEditor.tsx`:

```typescript
// Your Template
import { YOUR_TEMPLATE_HEADER_EDITOR_CONFIG } from "../../themes/yourtemplate/header";
import { YOUR_TEMPLATE_FOOTER_EDITOR_CONFIG } from "../../themes/yourtemplate/footer";
```

### Add Switch Cases

Add cases to the `getFieldConfig` function:

```typescript
// Your Template
case 'yourtemplateHeader':
  return YOUR_TEMPLATE_HEADER_EDITOR_CONFIG;
case 'yourtemplateFooter':
  return YOUR_TEMPLATE_FOOTER_EDITOR_CONFIG;
```

## Section Type Naming Convention

Section types should follow this pattern:
```
{template}{SectionType}
```

Examples:
- `performanceHeader`
- `drinksFooter`
- `fashionEcommerceHero`
- `basaltProductGrid`

## Step 4: Add to Section Editor Detection

The unified section editor uses an explicit list of supported section types in `src/builder/components/section-editor.tsx`. When adding a new template, you need to add your section types to the `unifiedSections` array:

```typescript
const unifiedSections = [
  'header', 'footer', 'ecommerceHero', 'productGrid',  // Basic ecommerce template
  'fashionHeader', 'fashionFooter', 'fashionEcommerceHero', 'fashionProductGrid',
  // ... other templates
  'yourtemplateHeader', 'yourtemplateFooter', 'yourtemplateEcommerceHero', 'yourtemplateProductGrid'
];
```

This ensures your template's sections are recognized and use the unified editor instead of showing "Editing coming soon".

## Complete Example

Here's a complete example for a drinks header component:

```typescript
// src/builder/themes/drinks/header.tsx
import { EditorField } from "@/builder/components/unified-editors/UnifiedSectionEditor";

// Editor configuration - includes properties this component actually supports and uses
export const DRINKS_HEADER_EDITOR_CONFIG: EditorField[] = [
  // Brand
  { type: 'text', key: 'title', label: 'Brand Title', placeholder: 'COMPANY' },
  { type: 'text', key: 'logo.text', label: 'Logo Text', placeholder: 'COMPANY' },
  
  // Navigation
  { type: 'navigation', key: 'navigation', label: 'Navigation Menu', addButtonText: '+ Add Menu Item' },
  
  // Feature toggles
  { type: 'checkbox', key: 'showCart', label: 'Show Cart Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showAccount', label: 'Show Account Button', group: 'Features', defaultValue: true },
  { type: 'checkbox', key: 'showSearch', label: 'Show Search', group: 'Features', defaultValue: true },
  
  // Note: Colors are hardcoded - no color customization available
];

export default function DrinksHeader({
  title = "COMPANY",
  logo = { text: "COMPANY" },
  navigation,
  showCart = true,
  showAccount = true,
  showSearch = true,
  // ... other props
}) {
  // Component implementation
}
```

## Best Practices

### 1. Only Include Functional Properties
Only add editor fields for properties that your component actually uses and responds to.

```typescript
// ❌ Don't do this if your component doesn't use backgroundColor
{ type: 'color', key: 'backgroundColor', label: 'Background Color' }

// ✅ Add a comment explaining why certain editors aren't available
// Note: Uses hardcoded styling - no color customization available
```

### 2. Provide Helpful Placeholders
```typescript
{ type: 'text', key: 'title', label: 'Section Title', placeholder: 'Featured Products' }
```

### 3. Use Appropriate Default Values
```typescript
{ type: 'checkbox', key: 'showTitle', label: 'Show Title', defaultValue: true }
```

### 4. Group Related Fields
```typescript
{ type: 'color', key: 'backgroundColor', label: 'Background Color', group: 'Colors' },
{ type: 'color', key: 'textColor', label: 'Text Color', group: 'Colors' },
```

### 5. Document Limitations
```typescript
// Note: This component uses hardcoded styles - no color customization available
// Note: Colors are managed by the theme system - individual color control not supported
```

## Image Handling

The system automatically handles different image formats:

- **String URLs**: `"https://example.com/image.jpg"`
- **Image objects**: `{src: "url", alt: "text"}`
- **Nested objects**: `{image: {src: "url", alt: "text"}}`

Just use the appropriate key:
```typescript
{ type: 'image', key: 'logo', label: 'Logo Image', showAltText: true }        // for {src, alt}
{ type: 'image', key: 'logo.image', label: 'Logo Image', showAltText: true }  // for {image: {src, alt}}
```

## Troubleshooting

### "Editing coming soon" Message

If you see this message, check:

1. **Section type detection**: Is your section type included in the `unifiedSections` array in `section-editor.tsx`?
2. **Configuration export**: Is your `TEMPLATE_SECTION_EDITOR_CONFIG` exported?
3. **Import in UnifiedSectionEditor**: Is it imported correctly?
4. **Switch case**: Is there a case for your section type in the `getFieldConfig` function?

### Non-functional Editors

If editors appear but don't work:

1. **Check property keys**: Ensure the `key` matches your component's prop structure
2. **Verify component usage**: Make sure your component actually uses the property
3. **Check default values**: Ensure your component has appropriate defaults

### Type Errors

If you get TypeScript errors:

1. **Import EditorField**: Make sure you import the interface
2. **Check field types**: Ensure all required properties are provided
3. **Verify options format**: For select fields, check the options array format

## Migration from Legacy Editors

If you have existing section-specific editors, you can migrate them:

1. **Create the configuration**: Extract field definitions into the new format
2. **Export from component**: Add the export to your component file
3. **Import in UnifiedSectionEditor**: Add the import and switch case
4. **Test thoroughly**: Ensure all functionality works as expected
5. **Remove legacy editor**: Delete the old section editor file

## Template-Specific Considerations

### Ecommerce Template
The ecommerce template uses wrapper components. Make sure to re-export configurations:

```typescript
// In wrapper component
import { ECOMMERCE_HEADER_EDITOR_CONFIG } from "../header";
export { ECOMMERCE_HEADER_EDITOR_CONFIG };
```

### Custom Templates
For new templates, follow the established patterns:
- Component files in `src/builder/themes/{template}/`
- Section types like `{template}{SectionType}`
- Configuration exports with consistent naming

## Summary

The component-driven section editor system ensures:
- ✅ Only functional editors are shown
- ✅ Consistent editing experience across templates
- ✅ Easy maintenance and updates
- ✅ Type-safe configurations
- ✅ Scalable architecture for new templates

Follow this guide to create robust, maintainable section editors that provide a great user experience.