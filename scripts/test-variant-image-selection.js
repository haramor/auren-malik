// Test script for variant image selection
// Run with: npm run test:variant-images

const { selectVariantImage } = require('../src/lib/variant-image-selector.ts');

console.log('🖼️  Testing Variant Image Selection');
console.log('===================================\n');

// Mock product images
const productImages = [
  { src: '/images/hoodie-black.jpg', alt: 'Black', caption: 'Black Hoodie' },
  { src: '/images/hoodie-red.jpg', alt: 'Red', caption: 'Red Hoodie' },
  { src: '/images/hoodie-blue.jpg', alt: 'Blue', caption: 'Blue Hoodie' },
  { src: '/images/hoodie-white.jpg', alt: 'White', caption: 'White Hoodie' },
  { src: '/images/hoodie-main.jpg', alt: 'Premium Hoodie', caption: 'Main Product Image' }
];

// Test cases
const testCases = [
  {
    name: 'Red Color Selection',
    selectedOptions: { Color: 'Red', Size: 'M' },
    expectedAlt: 'Red'
  },
  {
    name: 'Blue Color Selection (case insensitive)',
    selectedOptions: { Color: 'blue', Size: 'L' },
    expectedAlt: 'Blue'
  },
  {
    name: 'Black Color Selection',
    selectedOptions: { Color: 'Black', Size: 'S' },
    expectedAlt: 'Black'
  },
  {
    name: 'White Color Selection',
    selectedOptions: { Color: 'White', Size: 'XL' },
    expectedAlt: 'White'
  },
  {
    name: 'No Color Selection (should return first image)',
    selectedOptions: { Size: 'M' },
    expectedAlt: 'Black'
  },
  {
    name: 'Non-existent Color (should fallback to first)',
    selectedOptions: { Color: 'Green', Size: 'M' },
    expectedAlt: 'Black'
  },
  {
    name: 'No variant options (should return first image)',
    selectedOptions: {},
    expectedAlt: 'Black'
  },
  {
    name: 'Legacy variant ID (should return first image)',
    selectedOptions: undefined,
    variantId: 'red-medium',
    expectedAlt: 'Black'
  }
];

console.log('Test Results:');
console.log('=============\n');

testCases.forEach((testCase, index) => {
  console.log(`${index + 1}. ${testCase.name}`);
  
  const result = selectVariantImage(
    productImages,
    testCase.selectedOptions,
    testCase.variantId
  );
  
  const success = result && result.alt === testCase.expectedAlt;
  const status = success ? '✅ PASS' : '❌ FAIL';
  
  console.log(`   Input: ${JSON.stringify(testCase.selectedOptions || { variantId: testCase.variantId })}`);
  console.log(`   Expected: ${testCase.expectedAlt}`);
  console.log(`   Got: ${result ? result.alt : 'null'}`);
  console.log(`   Status: ${status}`);
  console.log(`   Image: ${result ? result.src : 'none'}\n`);
});

console.log('🎯 How it works:');
console.log('================');
console.log('1. When adding a hoodie with Color: "Red" to cart');
console.log('2. System looks for image with alt="Red" (case insensitive)');
console.log('3. If found, that image is selected for the cart item');
console.log('4. If not found, falls back to first available image');
console.log('5. Cart sidebar and checkout will show the selected image');
console.log('\n💡 To use this feature:');
console.log('- Make sure product images have alt text matching color names');
console.log('- Alt text should be simple: "Red", "Blue", "Black", etc.');
console.log('- System handles case-insensitive matching automatically'); 