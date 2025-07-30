# Two-Agent AI Architecture for Website Editing

## Overview

The AI chat system now uses a **two-agent architecture** to provide more efficient and intelligent website editing:

1. **Intent Agent** (Gemini 2.0 Flash Exp) - Analyzes user requests and determines what context is needed
2. **Action Agent** (Gemini 2.0 Flash) - Receives only essential context and performs the update

## Ground Truth Principle

### Why Source Code is Always Included

The **actual source code of affected sections is always included** because it represents the **ground truth** of what can be modified:

1. **Accurate Property Definitions**: Source code shows exactly what properties exist and their types
2. **Behavior Understanding**: Source code reveals how the section behaves and what can be changed
3. **Validation**: Current data can be validated against the source code definition
4. **Reliability**: Source code doesn't change based on user modifications, providing a stable reference

### Implementation Details

- **Affected Sections**: Always receive the actual source code from `template-components.json`
- **Current Data**: Shows the actual values that can be modified
- **Available Props**: Lists all properties that can be updated
- **Source Code**: The complete TypeScript/React component code that defines the section

### Source Code Loading

The system loads source code directly from the `template-components.json` file:

```typescript
// Example: For a skincare theme ecommerceHero section
const sourceCode =
  templateComponentsData.themes.skincare.components["ecommerce-hero"].content;
```

This provides the AI with the complete, up-to-date source code including:

- Component interfaces and props
- Default values and behaviors
- Styling and layout logic
- All available customization options

This ensures the AI always has the most accurate and up-to-date information about what can be modified, leading to better and more reliable updates.

## Architecture Flow

```
User Request → Intent Agent → Context Analysis → Action Agent → Response
```

### 1. Intent Agent (Smarter Model)

- **Model**: `gemini-2.0-flash-exp`
- **Purpose**: Analyze the user's request and determine what context is needed
- **Input**: User message, current page data, conversation history
- **Output**: Intent analysis with required context flags

### 2. Action Agent (Flash Model)

- **Model**: `gemini-2.0-flash`
- **Purpose**: Perform the actual website updates
- **Input**: Targeted context + user request
- **Output**: JSON response with actions to execute

## Context Analysis

The Intent Agent determines what context to include:

### Context Flags

- `affectedSections`: Which sections are being modified **(ALWAYS included with source code)**
- `needsProducts`: Whether product data is needed
- `needsHeaderFooter`: Whether header/footer context is needed
- `needsTemplateContext`: Whether template component source code is needed

### Smart Context Selection

- **Affected Sections**: **ALWAYS included with source code** - this is the ground truth for what can be modified
- **Products**: Only included if user mentions products, product grids, or e-commerce features
- **Header/Footer**: Only included if user mentions navigation, header, or footer
- **Template Context**: Only included if user wants to add new sections or needs component details
- **Sections**: Only includes sections that are actually being modified, but **always includes their source code**

## Benefits

### 1. **Reduced Token Usage**

- Intent Agent: ~200-500 tokens
- Action Agent: ~500-2000 tokens (vs 15,000+ before)
- **Total**: ~700-2500 tokens (vs 15,000+ before)
- **Savings**: 80-95% reduction in token usage

### 2. **Faster Response Times**

- Less context to process
- More focused AI responses
- Reduced API latency

### 3. **Lower Costs**

- Fewer tokens per request
- More efficient model usage
- Better cost-to-performance ratio

### 4. **Better Performance**

- Intent Agent uses smarter model for analysis
- Action Agent uses faster model for execution
- Optimal model selection for each task

### 5. **Improved Accuracy**

- More focused context leads to better responses
- Intent analysis helps prevent context confusion
- Targeted updates reduce errors

## Example Workflow

### User Request: "Change the hero title to 'Welcome to our store'"

1. **Intent Agent Analysis**:

   ```json
   {
     "intent": "update_section",
     "affectedSections": ["hero-section-key"],
     "needsProducts": false,
     "needsHeaderFooter": false,
     "needsTemplateContext": false,
     "reasoning": "User wants to update text in existing hero section"
   }
   ```

2. **Targeted Context for Action Agent**:

   ````
   === TARGETED CONTEXT ===
   CURRENT PAGE: "Home" (home) [HOME PAGE]

   AFFECTED SECTIONS (GROUND TRUTH):
   ecommerceHero (key: hero-section-key):
   Current data: {"title": "Current Title", "subtitle": "..."}
   Available props:
     - title: string
     - subtitle: string
     - description: string
   SOURCE CODE (GROUND TRUTH):
   ```tsx
   "use client";

   import { SkincareEcommerceHeroSection } from "@/types/builder";
   import { Button } from "@/components/ui/button";
   import { ArrowRight, Leaf } from "lucide-react";
   import Image from "next/image";
   import Link from "next/link";

   interface SkincareEcommerceHeroProps extends SkincareEcommerceHeroSection {
     showBadge?: boolean;
     showTitle?: boolean;
     showSubtitle?: boolean;
     showDescription?: boolean;
     showPrimaryButton?: boolean;
     showSecondaryButton?: boolean;
     showImage?: boolean;
     heroImageUpload?: string;
     className?: string;
     primaryButtonColor?: string;
     secondaryButtonColor?: string;
     badgeBackgroundColor?: string;
     badgeTextColor?: string;
   }

   export default function SkincareEcommerceHero({
     badge = { text: "New Arrival" },
     title = "Radiant Skincare Collection",
     subtitle,
     description = "Discover our exclusive collection of premium skincare essentials.",
     primaryButton = { text: "Shop Now", href: "/products" },
     secondaryButton = { text: "Learn More", href: "/about" },
     heroImage,
     backgroundColor = "#F0FDF4",
     textColor = "#1F2937",
     layout = "split",
     // ... rest of component implementation
   }: SkincareEcommerceHeroProps) {
     // Component implementation
   }
   ````

   === END CONTEXT ===

   ```

   ```

3. **Action Agent Response**:
   ```json
   {
     "reply": "I've updated the hero title to 'Welcome to our store'",
     "actions": [
       {
         "type": "update_section",
         "target": "hero-section-key",
         "data": { "title": "Welcome to our store" }
       }
     ]
   }
   ```

## Implementation Details

### Files Modified

- `src/app/api/builder/ai-chat/route.ts` - Main implementation
- `src/app/api/builder/ai-chat/intent.ts` - Intent detection (existing)
- `src/app/api/builder/ai-chat/prompts.ts` - Prompt templates (existing)

### Key Functions

- `analyzeIntentAndContext()` - Intent Agent logic
- `buildTargetedContext()` - Context building for Action Agent
- `executeAction()` - Action execution (existing)

### Error Handling

- Fallback to conservative defaults if intent analysis fails
- Graceful degradation to full context if needed
- Comprehensive logging for debugging

## Monitoring and Debugging

### Console Logs

- Intent Analysis Result
- Targeted Context for Action Agent
- Action Agent Prompt
- Raw AI Response

### Performance Metrics

- Token usage per request
- Response times
- Context size reduction
- Success rates

## Future Enhancements

1. **Caching**: Cache intent analysis results for similar requests
2. **Learning**: Use feedback to improve intent detection
3. **Customization**: Allow users to configure context preferences
4. **Analytics**: Track which context types are most useful
5. **Optimization**: Further reduce context based on usage patterns

## Migration Notes

This architecture is **backward compatible** with existing functionality. The system will:

- Continue to work with all existing features
- Maintain the same API interface
- Provide the same user experience
- Offer better performance and lower costs

The main changes are internal optimizations that improve efficiency without affecting functionality.
