# AI Chat Integration with Template Components Context

This document describes the integration of template components context into the AI chat system, providing the AI agent with complete knowledge of all template components.

## Overview

The AI chat system now has access to the complete source code of all template components, including:

- All theme components (skincare, fashion, fitness, performance, tavi, minimalist, drinks)
- Component interfaces and props definitions
- Section editor components
- Type definitions and default data

## Integration Details

### Files Modified

1. **`src/app/api/builder/ai-chat/route.ts`**

   - Added import of template components context from `@/builder/template-context`
   - Integrated context loading with caching (5-minute refresh)
   - Added template components context to AI prompt

2. **`src/app/api/builder/ai-chat/prompts.ts`**

   - Updated general instructions to include template components context
   - Added component analysis guidance
   - Enhanced prompts with context usage examples

3. **`src/builder/template-context.ts`** (New)

   - Created dedicated TypeScript module for template context loading
   - Provides all utility functions for component analysis
   - Uses proper TypeScript types and error handling

### Context Loading Strategy

```typescript
// Cached loading with 5-minute refresh
let templateComponentsContext: string =
  "Template components context not available";
let contextLoadTime: number = 0;

async function getTemplateComponentsContext(): Promise<string> {
  const now = Date.now();

  if (
    templateComponentsContext === "Template components context not available" ||
    now - contextLoadTime > 5 * 60 * 1000
  ) {
    try {
      const context = loadTemplateContext("compact");
      templateComponentsContext =
        typeof context === "string" ? context : JSON.stringify(context);
      contextLoadTime = now;
    } catch (error) {
      console.error("Failed to load template components context:", error);
      templateComponentsContext = "Template components context not available";
    }
  }

  return templateComponentsContext;
}
```

### AI Prompt Enhancement

The AI prompt now includes a dedicated section for template components context:

```
=== TEMPLATE COMPONENTS CONTEXT ===
[Complete template components context with interfaces and source code]

=== CURRENT PAGE DATA ===
[Existing page data and context]
```

## Benefits

### 1. **Accurate Component Information**

- AI can provide exact prop information for any component
- Knows component capabilities and limitations
- Can reference specific interfaces and implementations

### 2. **Better User Guidance**

- Can explain component features in detail
- Can suggest appropriate modifications
- Can provide context-aware recommendations

### 3. **Enhanced Debugging**

- AI can understand component structure
- Can identify potential issues
- Can suggest fixes based on actual implementation

### 4. **Template-Aware Responses**

- AI understands template-specific components
- Can provide theme-appropriate suggestions
- Knows template restrictions and capabilities

## Usage Examples

### User: "What props are available for the skincare header?"

**AI Response (with context):**

```
Based on the SkincareHeaderProps interface, the skincare header component supports:

- title?: string - The site title
- logo?: { text?: string; image?: string | { alt: string; src: string } } - Logo configuration
- navigation?: Array<{ name: string; href: string }> - Navigation links
- showCart?: boolean - Whether to show cart icon
- showAccount?: boolean - Whether to show account icon
- className?: string - Additional CSS classes

The component also supports color customization through backgroundColor, textColor, logoColor, etc.
```

### User: "How do I add a search bar to the header?"

**AI Response (with context):**

```
Looking at the skincare header component, I can see it has a `showSearch` prop. I'll add a search bar to your site header:

{
  "reply": "I've added a search bar to your site header.",
  "actions": [
    {
      "type": "update_site",
      "data": {
        "header": {
          "_type": "skincareHeader",
          "_key": "site-header",
          "showSearch": true
        }
      }
    }
  ]
}
```

### User: "What's the difference between the skincare and fashion headers?"

**AI Response (with context):**

```
Based on the template components context:

**Skincare Header:**
- Focused on beauty/skincare aesthetic
- Supports logo with text and image
- Has navigation, cart, and account icons
- Color customization for beauty theme

**Fashion Header:**
- Fashion-focused design
- Similar props but fashion-themed styling
- Different color schemes and layout
- Fashion-specific navigation patterns

Both support similar functionality but with theme-appropriate styling and layout.
```

## Testing

### Test Script

Run the integration test to verify everything is working:

```bash
node scripts/test-ai-chat-integration.js
```

### Expected Output

```
🧪 Testing Template Components Context Integration...

1. Testing compact context loading...
✅ Compact context loaded: 9121 characters

2. Testing JSON context loading...
✅ JSON context loaded: 7 themes
   Themes: skincare, fashion, fitness, performance, tavi, minimalist, drinks

3. Testing component source extraction...
✅ Skincare header component loaded: 189 lines
✅ Skincare header interface loaded: 129 characters

🎉 All tests passed!
```

## Performance Considerations

### Context Size

- **Compact context**: ~9KB (recommended for AI prompts)
- **Full context**: ~522KB (for detailed analysis)
- **JSON context**: ~555KB (for programmatic access)

### Caching Strategy

- Context is cached for 5 minutes to avoid repeated file reads
- Automatic refresh ensures context stays current
- Graceful fallback if context loading fails

### Memory Usage

- Minimal memory impact due to string-based context
- No large object retention
- Efficient caching mechanism

## Maintenance

### Updating Context

When template components are modified:

1. **Automatic**: Context refreshes every 5 minutes
2. **Manual**: Re-run extraction script:
   ```bash
   node scripts/extract-template-components.js
   ```

### Monitoring

- Check console logs for context loading status
- Monitor for context loading errors
- Verify context freshness in AI responses

## Troubleshooting

### Context Not Loading

```bash
# Check if context files exist
ls -la scripts/template-components-*.txt

# Regenerate context files
node scripts/extract-template-components.js

# Test context loading
node scripts/test-ai-chat-integration.js
```

### AI Not Using Context

- Verify context is included in prompt logs
- Check for context loading errors
- Ensure prompt includes template components section

### Performance Issues

- Monitor context size and loading time
- Consider using compact context only
- Check for memory leaks in context caching

## Future Enhancements

### Potential Improvements

1. **Selective Context Loading**: Load only relevant theme components
2. **Context Compression**: Compress context for faster loading
3. **Smart Caching**: Cache based on template type
4. **Context Analytics**: Track which context sections are most used

### Integration Opportunities

1. **Component Documentation**: Auto-generate docs from context
2. **Code Analysis**: Use context for static analysis
3. **Migration Tools**: Use context for component migrations
4. **Testing**: Use context for automated testing

## Conclusion

The template components context integration significantly enhances the AI chat system's capabilities by providing complete knowledge of all template components. This enables more accurate, helpful, and context-aware responses to user queries about component features, capabilities, and modifications.

The integration is designed to be efficient, maintainable, and scalable, with proper caching and error handling to ensure reliable operation.
