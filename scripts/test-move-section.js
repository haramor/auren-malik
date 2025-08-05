// Test script for move_section functionality
const testMoveSection = () => {
  console.log('🧪 Testing move_section functionality...\n');

  // Test case 1: Move section from position 0 to position 2
  const testCase1 = {
    type: 'move_section',
    sourceIndex: 0,
    targetIndex: 2
  };

  console.log('Test Case 1: Move first section to third position');
  console.log('Action:', testCase1);
  console.log('Expected: Section at index 0 moves to index 2\n');

  // Test case 2: Move section from position 2 to position 0
  const testCase2 = {
    type: 'move_section',
    sourceIndex: 2,
    targetIndex: 0
  };

  console.log('Test Case 2: Move third section to first position');
  console.log('Action:', testCase2);
  console.log('Expected: Section at index 2 moves to index 0\n');

  // Test case 3: Invalid indices
  const testCase3 = {
    type: 'move_section',
    sourceIndex: 5,
    targetIndex: 0
  };

  console.log('Test Case 3: Invalid source index');
  console.log('Action:', testCase3);
  console.log('Expected: No action taken (validation should fail)\n');

  console.log('✅ Move section test cases defined');
  console.log('📝 To test with real data, use the AI chat with commands like:');
  console.log('   - "Move the hero section to the bottom of the page"');
  console.log('   - "Move the about section to the top"');
  console.log('   - "Reorder sections so the product grid comes first"');
};

testMoveSection(); 