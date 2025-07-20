#!/usr/bin/env node

/**
 * Test script to debug site management redirect issues in production
 * Run this script to test authentication and API calls
 */

const https = require('https');
const http = require('http');

const PRODUCTION_URL = 'https://tryelevyn.com';
const TEST_ENDPOINTS = [
  '/api/health',
  '/api/auth/session',
  '/api/builder',
];

async function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'User-Agent': 'Site-Management-Debug-Script/1.0',
        ...options.headers,
      },
    };

    const req = client.request(requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: data,
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (options.body) {
      req.write(options.body);
    }

    req.end();
  });
}

async function testEndpoints() {
  console.log('🔍 Testing production endpoints...\n');

  for (const endpoint of TEST_ENDPOINTS) {
    try {
      console.log(`Testing: ${endpoint}`);
      const response = await makeRequest(`${PRODUCTION_URL}${endpoint}`);
      
      console.log(`  Status: ${response.status}`);
      console.log(`  Content-Type: ${response.headers['content-type']}`);
      
      if (response.data) {
        try {
          const jsonData = JSON.parse(response.data);
          console.log(`  Response: ${JSON.stringify(jsonData, null, 2)}`);
        } catch (e) {
          console.log(`  Response: ${response.data.substring(0, 200)}...`);
        }
      }
      
      console.log('');
    } catch (error) {
      console.error(`  Error: ${error.message}`);
      console.log('');
    }
  }
}

async function testSiteAccess(siteId) {
  if (!siteId) {
    console.log('⚠️  No site ID provided. Skipping site access test.');
    return;
  }

  console.log(`🔍 Testing site access for site ID: ${siteId}\n`);

  try {
    const response = await makeRequest(`${PRODUCTION_URL}/api/builder?siteId=${siteId}`);
    
    console.log(`Status: ${response.status}`);
    console.log(`Content-Type: ${response.headers['content-type']}`);
    
    if (response.data) {
      try {
        const jsonData = JSON.parse(response.data);
        if (jsonData.error) {
          console.log(`Error: ${jsonData.error}`);
        } else {
          console.log(`Site found: ${jsonData.title}`);
          console.log(`Subdomain: ${jsonData.subdomain}`);
          console.log(`Pages: ${jsonData.pages?.length || 0}`);
        }
      } catch (e) {
        console.log(`Response: ${response.data.substring(0, 200)}...`);
      }
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const siteId = args[0];

  console.log('🚀 Site Management Debug Script');
  console.log('================================\n');

  await testEndpoints();
  
  if (siteId) {
    await testSiteAccess(siteId);
  } else {
    console.log('💡 To test a specific site, run: node scripts/test-site-management.js <siteId>');
  }

  console.log('✅ Debug script completed');
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { makeRequest, testEndpoints, testSiteAccess }; 