# Template Components Context Extraction

This directory contains scripts to extract and manage template component source code for AI agent context.

## Overview

The template system consists of multiple themes (skincare, fashion, fitness, performance, tavi, minimalist, drinks) with components (header, footer, ecommerce-hero, product-grid) and their corresponding section editors.

## Scripts

### 1. `extract-template-components.js`

**Purpose**: Extracts all template component source code and generates context files.

**Usage**:

```bash
node scripts/extract-template-components.js
```

**Output Files**:

- `template-components.json` (555KB) - Structured JSON data with all component information
- `template-components-context.txt` (522KB) - Full source code context for AI agents
- `template-components-compact.txt` (8.9KB) - Compact summary with interfaces and key info

**What it extracts**:

- All theme components (header, footer, ecommerce-hero, product-grid)
- Section editor components
- Type definitions (`src/types/builder.ts`)
- Default section data
- Section properties configuration

### 2. `load-template-context.js`

**Purpose**: Utility script to programmatically access and search template component data.

**Usage Examples**:

#### Get available themes and components:

```bash
node scripts/load-template-context.js themes
```

#### Get specific component source code:

```bash
node scripts/load-template-context.js component skincare header
```

#### Get component interface/props:

```bash
node scripts/load-template-context.js interface skincare header
```

#### Search for patterns in components:

```bash
node scripts/load-template-context.js search "showCart" skincare
```

#### Generate summary:

```bash
node scripts/load-template-context.js summary
```

#### Load full context:

```bash
node scripts/load-template-context.js full
```

#### Load compact context:

```bash
node scripts/load-template-context.js compact
```

## Programmatic Usage

You can also import and use the functions in your own scripts:

```javascript
import {
  loadTemplateContext,
  getComponentSource,
  getAvailableThemes,
  searchInComponents,
  getComponentInterface,
  generateComponentsSummary,
} from "./scripts/load-template-context.js";

// Load JSON data
const data = loadTemplateContext("json");

// Get specific component
const headerComponent = getComponentSource("skincare", "header");

// Get all themes
const themes = getAvailableThemes();

// Search for patterns
const matches = searchInComponents("showCart", "skincare");

// Get component interface
const interface = getComponentInterface("skincare", "header");
```

## Available Themes and Components

| Theme       | Components                                   | Total Lines |
| ----------- | -------------------------------------------- | ----------- |
| skincare    | header, footer, ecommerce-hero, product-grid | 887         |
| fashion     | header, footer, ecommerce-hero, product-grid | 707         |
| fitness     | header, footer, ecommerce-hero, product-grid | 585         |
| performance | header, footer, ecommerce-hero, product-grid | 679         |
| tavi        | header, footer, ecommerce-hero, product-grid | 740         |
| minimalist  | header, footer, ecommerce-hero, product-grid | 979         |
| drinks      | header, footer, ecommerce-hero, product-grid | 748         |

**Total**: 7 themes, 28 components, 15,427 lines, 515.26 KB

## File Structure

```
scripts/
├── extract-template-components.js          # Main extraction script
├── load-template-context.js               # Utility loader script
├── template-components.json               # Structured JSON data
├── template-components-context.txt        # Full source code context
├── template-components-compact.txt        # Compact summary
└── TEMPLATE_COMPONENTS_README.md          # This file
```

## Use Cases

### 1. AI Agent Context

Copy the content of `template-components-context.txt` or `template-components-compact.txt` to provide your AI agent with full context about all template components.

**✅ INTEGRATED**: The AI chat system in this project now automatically includes template components context! See `AI_CHAT_INTEGRATION_README.md` for details.

### 2. Programmatic Analysis

Use the JSON file or utility functions to:

- Analyze component patterns
- Find specific functionality
- Compare themes
- Generate documentation

### 3. Development Tools

Use the scripts to:

- Search for specific props or patterns
- Get component interfaces for development
- Understand theme structure
- Debug component issues

## Updating Context

When you make changes to template components, re-run the extraction script:

```bash
node scripts/extract-template-components.js
```

This will regenerate all context files with the latest source code.

## Integration with AI Agents

### For ChatGPT/Claude:

1. Run the extraction script
2. Copy the content of `template-components-compact.txt` for a summary
3. Copy the content of `template-components-context.txt` for full context
4. Paste into your AI agent conversation

### For Programmatic AI:

1. Use the JSON file for structured data access
2. Use the utility functions for specific queries
3. Integrate with your AI agent's context loading system

## Example AI Prompt

```
Here is the complete source code for all template components in my e-commerce site builder:

[Paste content from template-components-context.txt]

Please help me:
1. Understand the component structure
2. Add new features to specific components
3. Debug issues
4. Optimize the code
```

## Troubleshooting

### Script not found

Make sure you're in the project root directory when running scripts.

### ES Module errors

The scripts use ES modules. Make sure your Node.js version supports them.

### File not found errors

Run `extract-template-components.js` first to generate the context files.

### Large context files

Use the compact version (`template-components-compact.txt`) for AI agents with context limits.

## Contributing

When adding new themes or components:

1. Add them to the `themeDirectories` array in `extract-template-components.js`
2. Add component types to the `componentTypes` array
3. Add section editors to the `sectionEditorFiles` array
4. Re-run the extraction script
5. Update this README if needed
