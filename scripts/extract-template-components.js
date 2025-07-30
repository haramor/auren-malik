import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define the directories to scan
const themeDirectories = [
  'src/builder/themes/skincare',
  'src/builder/themes/fashion', 
  'src/builder/themes/fitness',
  'src/builder/themes/performance',
  'src/builder/themes/tavi',
  'src/builder/themes/minimalist',
  'src/builder/themes/drinks'
];

// Define default ecomm theme components (from src/builder/components/)
const defaultEcommComponents = [
  'src/builder/components/header.tsx',
  'src/builder/components/footer.tsx', 
  'src/builder/components/ecommerce-hero.tsx',
  'src/builder/components/product-grid.tsx'
];

// Define component types to extract
const componentTypes = [
  'header.tsx',
  'footer.tsx', 
  'ecommerce-hero.tsx',
  'product-grid.tsx'
];

// Define additional files to include
const additionalFiles = [
  'src/builder/components/section.tsx',
  'src/builder/components/section-editor.tsx',
  'src/types/builder.ts',
  'src/builder/defaultSectionData.generated.ts',
  'src/builder/sectionProps.json'
];

// Define section editor files to include
const sectionEditorFiles = [
  'src/builder/components/section-editor/SkincareHeaderSectionEditor.tsx',
  'src/builder/components/section-editor/SkincareFooterSectionEditor.tsx',
  'src/builder/components/section-editor/SkincareEcommerceHeroSectionEditor.tsx',
  'src/builder/components/section-editor/SkincareProductGridSectionEditor.tsx',
  'src/builder/components/section-editor/FashionHeaderSectionEditor.tsx',
  'src/builder/components/section-editor/FashionFooterSectionEditor.tsx',
  'src/builder/components/section-editor/FashionEcommerceHeroSectionEditor.tsx',
  'src/builder/components/section-editor/FashionProductGridSectionEditor.tsx',
  'src/builder/components/section-editor/MinimalistHeaderSectionEditor.tsx',
  'src/builder/components/section-editor/MinimalistFooterSectionEditor.tsx',
  'src/builder/components/section-editor/MinimalistEcommerceHeroSectionEditor.tsx',
  'src/builder/components/section-editor/MinimalistProductGridSectionEditor.tsx',
  'src/builder/components/section-editor/DrinksHeaderSectionEditor.tsx',
  'src/builder/components/section-editor/DrinksFooterSectionEditor.tsx',
  'src/builder/components/section-editor/DrinksEcommerceHeroSectionEditor.tsx',
  'src/builder/components/section-editor/DrinksProductGridSectionEditor.tsx'
];

function extractComponentInfo(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const fileName = path.basename(filePath);
    const relativePath = path.relative(process.cwd(), filePath);
    
    return {
      fileName,
      filePath: relativePath,
      content,
      size: content.length,
      lines: content.split('\n').length
    };
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error.message);
    return null;
  }
}

function scanThemeDirectory(themeDir) {
  const themeName = path.basename(themeDir);
  const components = {};
  
  // Scan for component files
  componentTypes.forEach(componentType => {
    const componentPath = path.join(themeDir, componentType);
    if (fs.existsSync(componentPath)) {
      const componentInfo = extractComponentInfo(componentPath);
      if (componentInfo) {
        components[componentType.replace('.tsx', '')] = componentInfo;
      }
    }
  });
  
  return {
    themeName,
    themePath: path.relative(process.cwd(), themeDir),
    components
  };
}

function extractAllComponents() {
  const extractionData = {
    timestamp: new Date().toISOString(),
    totalThemes: themeDirectories.length + 1, // +1 for ecomm theme
    themes: {},
    additionalFiles: {},
    sectionEditors: {},
    summary: {
      totalFiles: 0,
      totalLines: 0,
      totalSize: 0
    }
  };
  
  // Extract theme components
  themeDirectories.forEach(themeDir => {
    if (fs.existsSync(themeDir)) {
      const themeData = scanThemeDirectory(themeDir);
      extractionData.themes[themeData.themeName] = themeData;
      
      // Update summary
      Object.values(themeData.components).forEach(component => {
        extractionData.summary.totalFiles++;
        extractionData.summary.totalLines += component.lines;
        extractionData.summary.totalSize += component.size;
      });
    }
  });
  
  // Extract default ecomm theme components
  const ecommTheme = {
    themeName: 'ecomm',
    themePath: 'src/builder/components',
    components: {}
  };
  
  defaultEcommComponents.forEach(componentPath => {
    if (fs.existsSync(componentPath)) {
      const componentInfo = extractComponentInfo(componentPath);
      if (componentInfo) {
        const componentName = path.basename(componentPath, '.tsx');
        ecommTheme.components[componentName] = componentInfo;
        
        // Update summary
        extractionData.summary.totalFiles++;
        extractionData.summary.totalLines += componentInfo.lines;
        extractionData.summary.totalSize += componentInfo.size;
      }
    }
  });
  
  // Add ecomm theme to themes object
  extractionData.themes['ecomm'] = ecommTheme;
  
  // Extract additional files
  additionalFiles.forEach(filePath => {
    if (fs.existsSync(filePath)) {
      const fileInfo = extractComponentInfo(filePath);
      if (fileInfo) {
        const fileName = path.basename(filePath);
        extractionData.additionalFiles[fileName] = fileInfo;
        
        // Update summary
        extractionData.summary.totalFiles++;
        extractionData.summary.totalLines += fileInfo.lines;
        extractionData.summary.totalSize += fileInfo.size;
      }
    }
  });
  
  // Extract section editor files
  sectionEditorFiles.forEach(filePath => {
    if (fs.existsSync(filePath)) {
      const fileInfo = extractComponentInfo(filePath);
      if (fileInfo) {
        const fileName = path.basename(filePath);
        extractionData.sectionEditors[fileName] = fileInfo;
        
        // Update summary
        extractionData.summary.totalFiles++;
        extractionData.summary.totalLines += fileInfo.lines;
        extractionData.summary.totalSize += fileInfo.size;
      }
    }
  });
  
  return extractionData;
}

function generateComponentContext(extractionData) {
  let context = `# Template Components Context\n\n`;
  context += `Generated on: ${extractionData.timestamp}\n`;
  context += `Total Files: ${extractionData.summary.totalFiles}\n`;
  context += `Total Lines: ${extractionData.summary.totalLines}\n`;
  context += `Total Size: ${(extractionData.summary.totalSize / 1024).toFixed(2)} KB\n\n`;
  
  context += `## Available Themes\n\n`;
  Object.keys(extractionData.themes).forEach(themeName => {
    const theme = extractionData.themes[themeName];
    context += `### ${themeName.charAt(0).toUpperCase() + themeName.slice(1)} Theme\n`;
    context += `Path: ${theme.themePath}\n`;
    context += `Components: ${Object.keys(theme.components).join(', ')}\n\n`;
  });
  
  context += `## Theme Components\n\n`;
  
  Object.entries(extractionData.themes).forEach(([themeName, theme]) => {
    context += `### ${themeName.charAt(0).toUpperCase() + themeName.slice(1)} Theme Components\n\n`;
    
    Object.entries(theme.components).forEach(([componentName, component]) => {
      context += `#### ${componentName}.tsx\n`;
      context += `Path: ${component.filePath}\n`;
      context += `Lines: ${component.lines}\n`;
      context += `Size: ${(component.size / 1024).toFixed(2)} KB\n\n`;
      context += '```tsx\n';
      context += component.content;
      context += '\n```\n\n';
    });
  });
  
  context += `## Section Editors\n\n`;
  
  Object.entries(extractionData.sectionEditors).forEach(([fileName, fileInfo]) => {
    context += `### ${fileName}\n`;
    context += `Path: ${fileInfo.filePath}\n`;
    context += `Lines: ${fileInfo.lines}\n`;
    context += `Size: ${(fileInfo.size / 1024).toFixed(2)} KB\n\n`;
    context += '```tsx\n';
    context += fileInfo.content;
    context += '\n```\n\n';
  });
  
  context += `## Additional Files\n\n`;
  
  Object.entries(extractionData.additionalFiles).forEach(([fileName, fileInfo]) => {
    context += `### ${fileName}\n`;
    context += `Path: ${fileInfo.filePath}\n`;
    context += `Lines: ${fileInfo.lines}\n`;
    context += `Size: ${(fileInfo.size / 1024).toFixed(2)} KB\n\n`;
    context += '```tsx\n';
    context += fileInfo.content;
    context += '\n```\n\n';
  });
  
  return context;
}

function generateCompactContext(extractionData) {
  let context = `# Template Components - Compact Context\n\n`;
  context += `Generated on: ${extractionData.timestamp}\n`;
  context += `Total Files: ${extractionData.summary.totalFiles}\n`;
  context += `Total Lines: ${extractionData.summary.totalLines}\n\n`;
  
  context += `## Theme Structure\n\n`;
  
  Object.entries(extractionData.themes).forEach(([themeName, theme]) => {
    context += `### ${themeName.charAt(0).toUpperCase() + themeName.slice(1)} Theme\n`;
    context += `Path: ${theme.themePath}\n`;
    context += `Components: ${Object.keys(theme.components).join(', ')}\n\n`;
    
    // Add component interfaces and key props
    Object.entries(theme.components).forEach(([componentName, component]) => {
      context += `#### ${componentName}.tsx\n`;
      context += `Path: ${component.filePath}\n`;
      
      // Extract interface/props from the component
      const interfaceMatch = component.content.match(/interface\s+\w+Props\s*\{[\s\S]*?\}/);
      if (interfaceMatch) {
        context += '**Props Interface:**\n```tsx\n';
        context += interfaceMatch[0];
        context += '\n```\n\n';
      }
      
      // Extract key functions/props
      const propsMatch = component.content.match(/export default function \w+\([^)]*\)\s*\{[\s\S]*?\}/);
      if (propsMatch) {
        context += '**Component Signature:**\n```tsx\n';
        context += propsMatch[0].split('\n').slice(0, 3).join('\n') + '...';
        context += '\n```\n\n';
      }
    });
  });
  
  context += `## Key Files Summary\n\n`;
  
  Object.entries(extractionData.additionalFiles).forEach(([fileName, fileInfo]) => {
    context += `### ${fileName}\n`;
    context += `Path: ${fileInfo.filePath}\n`;
    context += `Lines: ${fileInfo.lines}\n`;
    context += `Purpose: ${getFilePurpose(fileName)}\n\n`;
  });
  
  return context;
}

function getFilePurpose(fileName) {
  const purposes = {
    'section.tsx': 'Main section rendering logic and component mapping',
    'section-editor.tsx': 'Section editor component and editor mapping',
    'builder.ts': 'TypeScript type definitions for all sections and components',
    'defaultSectionData.generated.ts': 'Default data for all section types',
    'sectionProps.json': 'Section properties configuration'
  };
  return purposes[fileName] || 'Component file';
}

function main() {
  console.log('🔍 Extracting template components...');
  
  const extractionData = extractAllComponents();
  
  // Generate JSON file
  const jsonOutputPath = 'src/builder/template-components.json';
  fs.writeFileSync(jsonOutputPath, JSON.stringify(extractionData, null, 2));
  console.log(`✅ JSON file generated: ${jsonOutputPath}`);
  
  // Generate TypeScript data file for direct import
  const tsDataOutputPath = 'src/builder/template-components-data.generated.ts';
  const tsDataContent = `// Auto-generated template components data
// Generated on: ${extractionData.timestamp}

export const templateComponentsData = ${JSON.stringify(extractionData, null, 2)} as const;

export type TemplateComponentsData = typeof templateComponentsData;
`;
  fs.writeFileSync(tsDataOutputPath, tsDataContent);
  console.log(`✅ TypeScript data file generated: ${tsDataOutputPath}`);
  
  // Generate TypeScript context file for direct import
  const tsContextOutputPath = 'src/builder/template-components-context.generated.ts';
  const context = generateComponentContext(extractionData);
  const tsContextContent = `// Auto-generated template components context
// Generated on: ${extractionData.timestamp}

export const templateComponentsContext = ${JSON.stringify(context)} as const;

export const templateComponentsCompact = ${JSON.stringify(generateCompactContext(extractionData))} as const;
`;
  fs.writeFileSync(tsContextOutputPath, tsContextContent);
  console.log(`✅ TypeScript context file generated: ${tsContextOutputPath}`);
  
  // Generate full text context file
  const contextOutputPath = 'src/builder/template-components-context.txt';
  fs.writeFileSync(contextOutputPath, context);
  console.log(`✅ Full context file generated: ${contextOutputPath}`);
  
  // Generate compact context file
  const compactOutputPath = 'src/builder/template-components-compact.txt';
  const compactContext = generateCompactContext(extractionData);
  fs.writeFileSync(compactOutputPath, compactContext);
  console.log(`✅ Compact context file generated: ${compactOutputPath}`);
  
  // Generate summary
  console.log('\n📊 Extraction Summary:');
  console.log(`Total Themes: ${extractionData.totalThemes}`);
  console.log(`Total Files: ${extractionData.summary.totalFiles}`);
  console.log(`Total Lines: ${extractionData.summary.totalLines}`);
  console.log(`Total Size: ${(extractionData.summary.totalSize / 1024).toFixed(2)} KB`);
  
  console.log('\n🎯 Usage:');
  console.log('1. JSON file: Use for programmatic access to component data');
  console.log('2. Full context file: Complete source code for AI agent context');
  console.log('3. Compact context file: Summary with interfaces and key info');
  
  return extractionData;
}

// Run the script
main(); 