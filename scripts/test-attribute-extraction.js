// Test script for product attribute extraction
// Run with: node scripts/test-attribute-extraction.js

const { extractProductAttributes, testAttributeExtraction } = require('../src/lib/product-attribute-extractor.ts');

console.log('🧪 Testing Product Attribute Extraction');
console.log('=====================================\n');

// Test cases that should work well
const testCases = [
  "Premium T-Shirt - Red - M",
  "Blue Jeans - 32",
  "Black Hoodie (L)",
  "White Sneakers Size 10",
  "Red Dress",
  "M Blue Shirt",
  "T-Shirt in Navy Blue",
  "Hoodie Black XL",
  "Jeans 34x32",
  "Shoes Size 9.5",
  "One Size Fits All Hat",
  "Custom Made Suit",
  "Baby Onesie 0-3m",
  "Maternity Dress M",
  "Youth Soccer Jersey L",
  "Heather Gray Sweatshirt",
  "Rose Gold Phone Case",
  "Multi-Color T-Shirt",
  "Striped Polo Shirt",
  "Denim Jacket Blue"
];

console.log('Test Results:');
console.log('-------------');

testCases.forEach((testCase, index) => {
  try {
    const result = extractProductAttributes(testCase);
    console.log(`${index + 1}. "${testCase}"`);
    console.log(`   → Color: "${result.color}"`);
    console.log(`   → Size: "${result.size}"`);
    console.log('');
  } catch (error) {
    console.log(`${index + 1}. "${testCase}" - ERROR: ${error.message}`);
    console.log('');
  }
});

console.log('✅ Attribute extraction test completed!'); 