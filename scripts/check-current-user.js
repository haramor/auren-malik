#!/usr/bin/env node

/**
 * Script to check current user session
 * Run this script to see which user is currently logged in
 */

async function checkCurrentUser() {
  console.log('🔍 Checking Current User Session');
  console.log('================================\n');
  
  try {
    // Test the session endpoint
    const sessionResponse = await fetch('https://tryelevyn.com/api/auth/session');
    console.log('Session API response status:', sessionResponse.status);
    
    if (sessionResponse.ok) {
      const sessionData = await sessionResponse.json();
      console.log('Session data:', JSON.stringify(sessionData, null, 2));
      
      if (sessionData.user) {
        console.log('\n✅ User is logged in:');
        console.log(`   Email: ${sessionData.user.email}`);
        console.log(`   Name: ${sessionData.user.name}`);
        console.log(`   ID: ${sessionData.user.id}`);
      } else {
        console.log('\n❌ No user session found');
      }
    } else {
      console.log('Session API error:', sessionResponse.statusText);
    }
    
  } catch (error) {
    console.error('❌ Error checking session:', error.message);
  }
}

async function testBuilderAPIWithAuth() {
  console.log('\n🔍 Testing Builder API with Auth');
  console.log('================================\n');
  
  try {
    // This will fail without proper auth, but we can see the response
    const builderResponse = await fetch('https://tryelevyn.com/api/builder', {
      headers: {
        'Cookie': 'next-auth.session-token=test' // This won't work, but shows the attempt
      }
    });
    
    console.log('Builder API response status:', builderResponse.status);
    console.log('Builder API response headers:', Object.fromEntries(builderResponse.headers.entries()));
    
    if (builderResponse.status === 401) {
      console.log('Builder API requires valid authentication');
    } else {
      const builderData = await builderResponse.text();
      console.log('Builder API response:', builderData.substring(0, 200) + '...');
    }
    
  } catch (error) {
    console.error('❌ Error testing builder API:', error.message);
  }
}

async function main() {
  await checkCurrentUser();
  await testBuilderAPIWithAuth();
  console.log('\n✅ User check completed');
}

main().catch(console.error); 