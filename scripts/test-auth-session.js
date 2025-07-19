import { auth } from '../src/lib/auth.js';

async function testAuthSession() {
  try {
    console.log('🔍 Testing Auth Session...\n');

    // This won't work in a script context, but let's see what we can learn
    console.log('❌ Auth function requires a request context');
    console.log('The issue is likely that the current user session is not matching the user with orders');
    
    console.log('\n💡 Possible issues:');
    console.log('1. You might be logged in with a different account than the one that has orders');
    console.log('2. The session might be expired or invalid');
    console.log('3. There might be a mismatch between the user ID in the session and the user ID in the orders');
    
    console.log('\n🔧 To fix this:');
    console.log('1. Check which account you are currently logged in with');
    console.log('2. Make sure you are logged in with yanfei.fan@gmail.com (which has orders)');
    console.log('3. If you are logged in with a different account, log out and log in with the correct account');
    
    console.log('\n📊 From our database analysis:');
    console.log('- User yanfei.fan@gmail.com (ID: cmclb6ong0001l704acjhu6hg) has 10 orders in the last 30 days');
    console.log('- User mbooth1287@gmail.com has 10 orders in the last 30 days');
    console.log('- Total revenue for yanfei.fan@gmail.com: $796.65');
    console.log('- Total orders for yanfei.fan@gmail.com: 10');

  } catch (error) {
    console.error('❌ Error testing auth session:', error);
  }
}

testAuthSession(); 