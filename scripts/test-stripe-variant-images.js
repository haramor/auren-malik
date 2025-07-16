// Test script for Stripe checkout variant image selection
// Run with: npm run test:stripe-variant-images

const { selectVariantImage } = require('../src/lib/variant-image-selector.ts');

console.log('💳 Testing Stripe Checkout Variant Image Selection');
console.log('================================================\n');

// Mock product images (similar to what would be in database)
const productImages = [
  { src: '/images/hoodie-black.jpg', alt: 'Black', caption: 'Black Hoodie' },
  { src: '/images/hoodie-red.jpg', alt: 'Red', caption: 'Red Hoodie' },
  { src: '/images/hoodie-light-blue.jpg', alt: 'Light Blue', caption: 'Light Blue Hoodie' },
  { src: '/images/hoodie-navy.jpg', alt: 'Navy', caption: 'Navy Hoodie' },
  { src: '/images/hoodie-white.jpg', alt: 'White', caption: 'White Hoodie' }
];

// Test cases for Stripe checkout
const testCases = [
  {
    name: 'Light Blue Hoodie Selection',
    selectedOptions: { Color: 'Light Blue', Size: 'S' },
    expectedImage: '/images/hoodie-light-blue.jpg',
    description: 'Should select Light Blue image for Stripe checkout'
  },
  {
    name: 'Red Hoodie Selection',
    selectedOptions: { Color: 'Red', Size: 'M' },
    expectedImage: '/images/hoodie-red.jpg',
    description: 'Should select Red image for Stripe checkout'
  },
  {
    name: 'Black Hoodie Selection',
    selectedOptions: { Color: 'Black', Size: 'L' },
    expectedImage: '/images/hoodie-black.jpg',
    description: 'Should select Black image for Stripe checkout'
  },
  {
    name: 'Case Insensitive Matching',
    selectedOptions: { Color: 'light blue', Size: 'XL' },
    expectedImage: '/images/hoodie-light-blue.jpg',
    description: 'Should match Light Blue even with lowercase input'
  },
  {
    name: 'No Color Selection',
    selectedOptions: { Size: 'M' },
    expectedImage: '/images/hoodie-black.jpg',
    description: 'Should fallback to first image when no color selected'
  },
  {
    name: 'Non-existent Color',
    selectedOptions: { Color: 'Green', Size: 'S' },
    expectedImage: '/images/hoodie-black.jpg',
    description: 'Should fallback to first image for non-existent color'
  }
];

console.log('Test Results:');
console.log('=============\n');

testCases.forEach((testCase, index) => {
  console.log(`${index + 1}. ${testCase.name}`);
  console.log(`   Description: ${testCase.description}`);
  
  const result = selectVariantImage(
    productImages,
    testCase.selectedOptions
  );
  
  const success = result && result.src === testCase.expectedImage;
  const status = success ? '✅ PASS' : '❌ FAIL';
  
  console.log(`   Input: ${JSON.stringify(testCase.selectedOptions)}`);
  console.log(`   Expected: ${testCase.expectedImage}`);
  console.log(`   Got: ${result ? result.src : 'null'}`);
  console.log(`   Status: ${status}\n`);
});

console.log('🎯 How Stripe Checkout Image Selection Works:');
console.log('============================================');
console.log('1. When creating Stripe checkout session:');
console.log('   - System calls selectVariantImage() with cart item options');
console.log('   - Finds image with matching alt text (case-insensitive)');
console.log('   - Passes only the selected image to Stripe (not all images)');
console.log('   - Stripe displays the variant-specific image in checkout');
console.log('');
console.log('2. Image Selection Logic:');
console.log('   - Exact match: alt="Light Blue" matches Color="Light Blue"');
console.log('   - Case insensitive: alt="light blue" matches Color="Light Blue"');
console.log('   - Fallback: First image if no match found');
console.log('');
console.log('3. Stripe Integration:');
console.log('   - Only the selected variant image is sent to Stripe');
console.log('   - Reduces confusion in checkout UI');
console.log('   - Ensures customers see the correct variant image');
console.log('');
console.log('💡 To use this feature:');
console.log('- Ensure product images have descriptive alt text');
console.log('- Alt text should match variant option values exactly');
console.log('- Use simple, clear color names: "Red", "Light Blue", "Black"');
console.log('- System handles case-insensitive matching automatically'); 