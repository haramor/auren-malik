#!/usr/bin/env node

/**
 * Script to clear Redis cache
 * Run this script to clear all cached data
 */

import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

async function clearCache() {
  console.log('🧹 Clearing Redis Cache');
  console.log('=======================\n');
  
  try {
    // Get all keys
    const keys = await redis.keys('*');
    console.log(`Found ${keys.length} cached items`);
    
    if (keys.length > 0) {
      // Delete all keys
      await redis.del(...keys);
      console.log('✅ All cached items cleared');
    } else {
      console.log('ℹ️  No cached items found');
    }
    
    // Verify cache is empty
    const remainingKeys = await redis.keys('*');
    console.log(`Remaining keys: ${remainingKeys.length}`);
    
  } catch (error) {
    console.error('❌ Error clearing cache:', error.message);
  }
}

async function main() {
  await clearCache();
  console.log('\n✅ Cache clearing completed');
}

main().catch(console.error); 