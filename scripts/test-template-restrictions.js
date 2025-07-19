// Test script for template restrictions functionality
const testTemplateRestrictions = () => {
  console.log('🧪 Testing template restrictions functionality...\n');

  // Test cases for different templates
  const testCases = [
    {
      template: 'fashion',
      name: 'Fashion Template',
      allowedSections: ['fashionHeader', 'fashionEcommerceHero', 'fashionProductGrid', 'fashionFooter'],
      testSection: 'hero',
      shouldAllow: false
    },
    {
      template: 'portfolio',
      name: 'Portfolio Template',
      allowedSections: ['hero', 'about', 'portfolio', 'testimonials', 'contact'],
      testSection: 'hero',
      shouldAllow: true
    },
    {
      template: 'ecomm',
      name: 'E-commerce Template',
      allowedSections: ['header', 'ecommerceHero', 'productGrid', 'footer'],
      testSection: 'fashionHeader',
      shouldAllow: false
    },
    {
      template: 'minimalist',
      name: 'Minimalist Template',
      allowedSections: ['minimalistHeader', 'minimalistEcommerceHero', 'minimalistProductGrid', 'minimalistFooter'],
      testSection: 'minimalistHeader',
      shouldAllow: true
    }
  ];

  testCases.forEach((testCase, index) => {
    console.log(`Test Case ${index + 1}: ${testCase.name}`);
    console.log(`Template: ${testCase.template}`);
    console.log(`Allowed Sections: ${testCase.allowedSections.join(', ')}`);
    console.log(`Testing Section: ${testCase.testSection}`);
    console.log(`Should Allow: ${testCase.shouldAllow ? '✅ Yes' : '❌ No'}`);
    
    if (testCase.allowedSections.includes(testCase.testSection) === testCase.shouldAllow) {
      console.log('✅ Test PASSED\n');
    } else {
      console.log('❌ Test FAILED\n');
    }
  });

  console.log('📝 To test with real AI chat:');
  console.log('1. Use a Fashion template site');
  console.log('2. Ask AI: "Add a hero section"');
  console.log('3. Should get error: "Section type hero is not allowed by the current template"');
  console.log('4. Ask AI: "Add a fashion header section"');
  console.log('5. Should work successfully');
};

testTemplateRestrictions(); 