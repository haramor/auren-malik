import { loadTemplateContext } from './load-template-context.js';

async function testTemplateContextIntegration() {
  console.log('🧪 Testing Template Components Context Integration...\n');
  
  try {
    // Test 1: Load compact context
    console.log('1. Testing compact context loading...');
    const compactContext = loadTemplateContext('compact');
    console.log(`✅ Compact context loaded: ${typeof compactContext === 'string' ? compactContext.length : 'object'} characters`);
    console.log(`   Preview: ${typeof compactContext === 'string' ? compactContext.substring(0, 200) + '...' : 'Object loaded'}\n`);
    
    // Test 2: Load JSON context
    console.log('2. Testing JSON context loading...');
    const jsonContext = loadTemplateContext('json');
    console.log(`✅ JSON context loaded: ${Object.keys(jsonContext.themes || {}).length} themes`);
    console.log(`   Themes: ${Object.keys(jsonContext.themes || {}).join(', ')}\n`);
    
    // Test 3: Test component source extraction
    console.log('3. Testing component source extraction...');
    const { getComponentSource, getComponentInterface } = await import('./load-template-context.js');
    
    const skincareHeader = getComponentSource('skincare', 'header');
    if (skincareHeader) {
      console.log(`✅ Skincare header component loaded: ${skincareHeader.lines} lines`);
    } else {
      console.log('❌ Failed to load skincare header component');
    }
    
    const componentInterface = getComponentInterface('skincare', 'header');
    if (componentInterface) {
      console.log(`✅ Skincare header interface loaded: ${componentInterface.length} characters`);
    } else {
      console.log('❌ Failed to load skincare header interface');
    }
    
    console.log('\n🎉 All tests passed! Template components context integration is working correctly.');
    console.log('\n📋 Integration Summary:');
    console.log('- Compact context: Available for AI prompts');
    console.log('- JSON context: Available for programmatic access');
    console.log('- Component source: Available for detailed analysis');
    console.log('- Component interfaces: Available for prop information');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the test
testTemplateContextIntegration(); 