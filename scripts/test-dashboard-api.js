#!/usr/bin/env node

/**
 * Test script to simulate dashboard API calls
 * Run this script to see what data is being returned
 */

import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '..', '.env.local') });

const prisma = new PrismaClient();

async function testDashboardData() {
  console.log('🔍 Testing Dashboard Data');
  console.log('========================\n');
  
  try {
    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        _count: {
          select: {
            sites: true,
            orders: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log('Users in database:');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.name || 'No name'})`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Sites: ${user._count.sites}`);
      console.log(`   Orders: ${user._count.orders}`);
      console.log(`   Created: ${user.createdAt.toISOString()}`);
      console.log('');
    });
    
    // Test with a specific user (first user)
    if (users.length > 0) {
      const testUser = users[0];
      console.log(`Testing dashboard data for user: ${testUser.email}`);
      console.log('===============================================\n');
      
      // Get user's sites
      const userSites = await prisma.site.findMany({
        where: { userId: testUser.id },
        include: {
          pages: {
            orderBy: { createdAt: 'asc' }
          },
          _count: {
            select: { pages: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      
      console.log(`Sites for user ${testUser.email}:`);
      userSites.forEach((site, index) => {
        console.log(`${index + 1}. ${site.title} (${site.subdomain})`);
        console.log(`   ID: ${site.id}`);
        console.log(`   Pages: ${site._count.pages}`);
        console.log(`   Published: ${site.isPublished}`);
        console.log(`   Created: ${site.createdAt.toISOString()}`);
        console.log('');
      });
      
      // Get user's orders
      const userOrders = await prisma.order.findMany({
        where: { siteOwnerId: testUser.id },
        select: {
          id: true,
          orderConfirmation: true,
          totalAmount: true,
          status: true,
          customerEmail: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      });
      
      console.log(`Recent orders for user ${testUser.email}:`);
      userOrders.forEach((order, index) => {
        console.log(`${index + 1}. Order ${order.orderConfirmation}`);
        console.log(`   Amount: $${(order.totalAmount / 100).toFixed(2)}`);
        console.log(`   Status: ${order.status}`);
        console.log(`   Customer: ${order.customerEmail}`);
        console.log(`   Created: ${order.createdAt.toISOString()}`);
        console.log('');
      });
    }
    
  } catch (error) {
    console.error('❌ Error testing dashboard data:', error.message);
  }
}

async function testProductionAPI() {
  console.log('🔍 Testing Production API');
  console.log('========================\n');
  
  try {
    // Test the health endpoint
    const healthResponse = await fetch('https://tryelevyn.com/api/health');
    const healthData = await healthResponse.json();
    
    console.log('Production health data:', healthData);
    console.log('');
    
    // Test the builder API (this will fail without auth, but we can see the response)
    try {
      const builderResponse = await fetch('https://tryelevyn.com/api/builder');
      console.log('Builder API response status:', builderResponse.status);
      
      if (builderResponse.status === 401) {
        console.log('Builder API requires authentication (expected)');
      } else {
        const builderData = await builderResponse.json();
        console.log('Builder API data:', builderData);
      }
    } catch (error) {
      console.log('Builder API error (expected without auth):', error.message);
    }
    
  } catch (error) {
    console.error('❌ Error testing production API:', error.message);
  }
}

async function main() {
  console.log('🚀 Dashboard API Test Script');
  console.log('============================\n');
  
  await testDashboardData();
  await testProductionAPI();
  
  console.log('✅ Test script completed');
  
  await prisma.$disconnect();
}

main().catch(console.error); 