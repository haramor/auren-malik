#!/usr/bin/env node

/**
 * Debug script to check database connection and environment variables
 * Run this script to identify database connection issues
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

async function checkEnvironment() {
  console.log('🔍 Environment Check');
  console.log('==================');
  console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
  console.log(`DATABASE_URL exists: ${!!process.env.DATABASE_URL}`);
  console.log(`DIRECT_URL exists: ${!!process.env.DIRECT_URL}`);
  
  if (process.env.DATABASE_URL) {
    const dbUrl = process.env.DATABASE_URL;
    // Mask sensitive parts of the URL
    const maskedUrl = dbUrl.replace(/:([^:@]+)@/, ':****@');
    console.log(`DATABASE_URL: ${maskedUrl}`);
    
    // Extract database name
    const dbNameMatch = dbUrl.match(/\/\/([^:]+):[^@]+@[^:]+:\d+\/([^?]+)/);
    if (dbNameMatch) {
      console.log(`Database: ${dbNameMatch[2]}`);
      console.log(`Host: ${dbNameMatch[1]}`);
    }
  }
  
  if (process.env.DIRECT_URL) {
    const directUrl = process.env.DIRECT_URL;
    const maskedDirectUrl = directUrl.replace(/:([^:@]+)@/, ':****@');
    console.log(`DIRECT_URL: ${maskedDirectUrl}`);
  }
  
  console.log('');
}

async function testDatabaseConnection() {
  console.log('🔍 Database Connection Test');
  console.log('==========================');
  
  try {
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Get database info
    const result = await prisma.$queryRaw`SELECT current_database(), current_user, version()`;
    console.log('Database Info:', result);
    
    // Test site count
    const siteCount = await prisma.site.count();
    console.log(`Total sites in database: ${siteCount}`);
    
    // Test user count
    const userCount = await prisma.user.count();
    console.log(`Total users in database: ${userCount}`);
    
    // Get recent sites
    const recentSites = await prisma.site.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        subdomain: true,
        createdAt: true,
        user: {
          select: {
            email: true
          }
        }
      }
    });
    
    console.log('\nRecent sites:');
    recentSites.forEach((site, index) => {
      console.log(`${index + 1}. ${site.title} (${site.subdomain}) - ${site.user.email} - ${site.createdAt.toISOString()}`);
    });
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    
    if (error.message.includes('Environment variable not found')) {
      console.log('\n💡 Make sure your .env.local file contains DATABASE_URL');
    } else if (error.message.includes('Can\'t reach database')) {
      console.log('\n💡 Check your database connection and ensure it\'s running');
    } else if (error.message.includes('authentication failed')) {
      console.log('\n💡 Check your database credentials');
    }
  }
}

async function checkProductionHealth() {
  console.log('\n🔍 Production Health Check');
  console.log('==========================');
  
  try {
    const response = await fetch('https://tryelevyn.com/api/health');
    const healthData = await response.json();
    
    console.log('Production health status:', healthData.status);
    console.log('Environment:', healthData.environment);
    console.log('Database connection:', healthData.databaseConnection);
    console.log('Auth session:', healthData.authSession);
    
    if (healthData.checks) {
      console.log('\nEnvironment checks:');
      Object.entries(healthData.checks).forEach(([key, value]) => {
        console.log(`  ${key}: ${value ? '✅' : '❌'}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Failed to check production health:', error.message);
  }
}

async function main() {
  console.log('🚀 Database Debug Script');
  console.log('========================\n');
  
  await checkEnvironment();
  await testDatabaseConnection();
  await checkProductionHealth();
  
  console.log('\n✅ Debug script completed');
  
  await prisma.$disconnect();
}

main().catch(console.error); 