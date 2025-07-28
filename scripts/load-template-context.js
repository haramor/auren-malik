import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load template components context data
 * @param {string} type - 'json', 'full', or 'compact'
 * @returns {Object|string} The loaded context data
 */
export function loadTemplateContext(type = 'json') {
  const basePath = path.join(__dirname);
  
  switch (type) {
    case 'json':
      const jsonPath = path.join(process.cwd(), 'src/builder/template-components.json');
      if (fs.existsSync(jsonPath)) {
        const data = fs.readFileSync(jsonPath, 'utf8');
        return JSON.parse(data);
      }
      throw new Error('Template components JSON file not found. Run extract-template-components.js first.');
      
    case 'full':
      const fullPath = path.join(process.cwd(), 'src/builder/template-components-context.txt');
      if (fs.existsSync(fullPath)) {
        return fs.readFileSync(fullPath, 'utf8');
      }
      throw new Error('Full template context file not found. Run extract-template-components.js first.');
      
    case 'compact':
      const compactPath = path.join(process.cwd(), 'src/builder/template-components-compact.txt');
      if (fs.existsSync(compactPath)) {
        return fs.readFileSync(compactPath, 'utf8');
      }
      throw new Error('Compact template context file not found. Run extract-template-components.js first.');
      
    default:
      throw new Error('Invalid type. Use "json", "full", or "compact"');
  }
}

/**
 * Get specific component source code
 * @param {string} themeName - Theme name (e.g., 'skincare', 'fashion')
 * @param {string} componentName - Component name (e.g., 'header', 'footer')
 * @returns {Object|null} Component data or null if not found
 */
export function getComponentSource(themeName, componentName) {
  try {
    const data = loadTemplateContext('json');
    const theme = data.themes[themeName];
    
    if (!theme) {
      console.error(`Theme "${themeName}" not found. Available themes:`, Object.keys(data.themes));
      return null;
    }
    
    const component = theme.components[componentName];
    if (!component) {
      console.error(`Component "${componentName}" not found in theme "${themeName}". Available components:`, Object.keys(theme.components));
      return null;
    }
    
    return component;
  } catch (error) {
    console.error('Error loading component source:', error.message);
    return null;
  }
}

/**
 * Get all available themes and their components
 * @returns {Object} Object with theme names as keys and their components as values
 */
export function getAvailableThemes() {
  try {
    const data = loadTemplateContext('json');
    const themes = {};
    
    Object.entries(data.themes).forEach(([themeName, theme]) => {
      themes[themeName] = {
        path: theme.themePath,
        components: Object.keys(theme.components)
      };
    });
    
    return themes;
  } catch (error) {
    console.error('Error loading themes:', error.message);
    return {};
  }
}

/**
 * Search for specific patterns in component source code
 * @param {string} pattern - Regex pattern to search for
 * @param {string} themeName - Optional theme name to limit search
 * @returns {Array} Array of matches with file info
 */
export function searchInComponents(pattern, themeName = null) {
  try {
    const data = loadTemplateContext('json');
    const matches = [];
    const regex = new RegExp(pattern, 'gi');
    
    Object.entries(data.themes).forEach(([theme, themeData]) => {
      if (themeName && theme !== themeName) return;
      
      Object.entries(themeData.components).forEach(([componentName, component]) => {
        const componentMatches = component.content.match(regex);
        if (componentMatches) {
          matches.push({
            theme,
            component: componentName,
            filePath: component.filePath,
            matches: componentMatches,
            lineCount: component.lines
          });
        }
      });
    });
    
    return matches;
  } catch (error) {
    console.error('Error searching components:', error.message);
    return [];
  }
}

/**
 * Get component interface/props definition
 * @param {string} themeName - Theme name
 * @param {string} componentName - Component name
 * @returns {string|null} Interface definition or null if not found
 */
export function getComponentInterface(themeName, componentName) {
  const component = getComponentSource(themeName, componentName);
  if (!component) return null;
  
  const interfaceMatch = component.content.match(/interface\s+\w+Props\s*\{[\s\S]*?\}/);
  return interfaceMatch ? interfaceMatch[0] : null;
}

/**
 * Get component export function signature
 * @param {string} themeName - Theme name
 * @param {string} componentName - Component name
 * @returns {string|null} Function signature or null if not found
 */
export function getComponentSignature(themeName, componentName) {
  const component = getComponentSource(themeName, componentName);
  if (!component) return null;
  
  const signatureMatch = component.content.match(/export default function \w+\([^)]*\)/);
  return signatureMatch ? signatureMatch[0] : null;
}

/**
 * Generate a summary of all available components
 * @returns {string} Formatted summary
 */
export function generateComponentsSummary() {
  try {
    const data = loadTemplateContext('json');
    let summary = `# Template Components Summary\n\n`;
    summary += `Generated on: ${data.timestamp}\n`;
    summary += `Total Themes: ${data.totalThemes}\n`;
    summary += `Total Files: ${data.summary.totalFiles}\n`;
    summary += `Total Lines: ${data.summary.totalLines}\n`;
    summary += `Total Size: ${(data.summary.totalSize / 1024).toFixed(2)} KB\n\n`;
    
    summary += `## Available Components by Theme\n\n`;
    
    Object.entries(data.themes).forEach(([themeName, theme]) => {
      summary += `### ${themeName.charAt(0).toUpperCase() + themeName.slice(1)} Theme\n`;
      summary += `Path: ${theme.themePath}\n\n`;
      
      Object.entries(theme.components).forEach(([componentName, component]) => {
        summary += `- **${componentName}.tsx** (${component.lines} lines, ${(component.size / 1024).toFixed(2)} KB)\n`;
      });
      summary += '\n';
    });
    
    return summary;
  } catch (error) {
    console.error('Error generating summary:', error.message);
    return 'Error generating summary';
  }
}

// Example usage and CLI interface
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Template Context Loader - Usage Examples:');
    console.log('');
    console.log('1. Get available themes:');
    console.log('   node load-template-context.js themes');
    console.log('');
    console.log('2. Get component source:');
    console.log('   node load-template-context.js component <theme> <component>');
    console.log('   Example: node load-template-context.js component skincare header');
    console.log('');
    console.log('3. Get component interface:');
    console.log('   node load-template-context.js interface <theme> <component>');
    console.log('');
    console.log('4. Search in components:');
    console.log('   node load-template-context.js search <pattern> [theme]');
    console.log('');
    console.log('5. Generate summary:');
    console.log('   node load-template-context.js summary');
    console.log('');
    console.log('6. Load full context:');
    console.log('   node load-template-context.js full');
    console.log('');
    console.log('7. Load compact context:');
    console.log('   node load-template-context.js compact');
    return;
  }
  
  const command = args[0];
  
  try {
    switch (command) {
      case 'themes':
        const themes = getAvailableThemes();
        console.log(JSON.stringify(themes, null, 2));
        break;
        
      case 'component':
        if (args.length < 3) {
          console.error('Usage: node load-template-context.js component <theme> <component>');
          return;
        }
        const component = getComponentSource(args[1], args[2]);
        if (component) {
          console.log(JSON.stringify(component, null, 2));
        }
        break;
        
      case 'interface':
        if (args.length < 3) {
          console.error('Usage: node load-template-context.js interface <theme> <component>');
          return;
        }
        const componentInterface = getComponentInterface(args[1], args[2]);
        if (componentInterface) {
          console.log(componentInterface);
        }
        break;
        
      case 'search':
        if (args.length < 2) {
          console.error('Usage: node load-template-context.js search <pattern> [theme]');
          return;
        }
        const matches = searchInComponents(args[1], args[2]);
        console.log(JSON.stringify(matches, null, 2));
        break;
        
      case 'summary':
        const summary = generateComponentsSummary();
        console.log(summary);
        break;
        
      case 'full':
        const fullContext = loadTemplateContext('full');
        console.log(fullContext);
        break;
        
      case 'compact':
        const compactContext = loadTemplateContext('compact');
        console.log(compactContext);
        break;
        
      default:
        console.error(`Unknown command: ${command}`);
        break;
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
} 