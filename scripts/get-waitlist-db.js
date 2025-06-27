#!/usr/bin/env node

/**
 * Direct database script to fetch waitlist entries
 * Run with: node scripts/get-waitlist-db.js
 * Requires database access and .env file
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();
const OUTPUT_FILE = path.join(__dirname, 'waitlist-export-db.json');

function formatDate(date) {
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
    });
}

function displayResults(entries) {
    console.log('\n📊 WAITLIST DATABASE EXPORT');
    console.log('='.repeat(60));
    console.log(`Total entries: ${entries.length}`);
    console.log(`Exported at: ${new Date().toLocaleString()}`);
    console.log('='.repeat(60));

    if (entries.length > 0) {
        console.log('\n👥 WAITLIST ENTRIES:');
        console.log('-'.repeat(80));

        entries.forEach((entry, index) => {
            console.log(`${(index + 1).toString().padStart(3)}. ${entry.email.padEnd(35)} | ${entry.option || 'unspecified'.padEnd(10)} | ${formatDate(entry.createdAt)}`);
        });

        // Analytics
        const byOption = entries.reduce((acc, entry) => {
            const option = entry.option || 'unspecified';
            acc[option] = (acc[option] || 0) + 1;
            return acc;
        }, {});

        const byDate = entries.reduce((acc, entry) => {
            const date = entry.createdAt.toISOString().split('T')[0];
            acc[date] = (acc[date] || 0) + 1;
            return acc;
        }, {});

        console.log('\n📈 ANALYTICS:');
        console.log('-'.repeat(40));

        console.log('\nBy Option:');
        Object.entries(byOption).forEach(([option, count]) => {
            const percentage = ((count / entries.length) * 100).toFixed(1);
            console.log(`  ${option}: ${count} (${percentage}%)`);
        });

        console.log('\nRecent Signups (Last 7 days):');
        const recentDates = Object.entries(byDate)
            .sort(([a], [b]) => b.localeCompare(a))
            .slice(0, 7);

        recentDates.forEach(([date, count]) => {
            console.log(`  ${date}: ${count} signups`);
        });

        console.log(`\nFirst signup: ${formatDate(entries[entries.length - 1].createdAt)}`);
        console.log(`Latest signup: ${formatDate(entries[0].createdAt)}`);
    }
}

function exportToFile(entries) {
    try {
        const exportData = {
            exportedAt: new Date().toISOString(),
            source: 'database_direct',
            totalCount: entries.length,
            entries: entries.map(entry => ({
                id: entry.id,
                email: entry.email,
                option: entry.option,
                createdAt: entry.createdAt.toISOString(),
                updatedAt: entry.updatedAt.toISOString()
            }))
        };

        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(exportData, null, 2));
        console.log(`\n💾 Data exported to: ${OUTPUT_FILE}`);

        // Also create a simple CSV
        const csvFile = OUTPUT_FILE.replace('.json', '.csv');
        const csvContent = [
            'Email,Option,Created At,ID',
            ...entries.map(entry =>
                `"${entry.email}","${entry.option || ''}","${entry.createdAt.toISOString()}","${entry.id}"`
            )
        ].join('\n');

        fs.writeFileSync(csvFile, csvContent);
        console.log(`📄 CSV exported to: ${csvFile}`);

    } catch (error) {
        console.error(`❌ Failed to export data: ${error.message}`);
    }
}

async function main() {
    try {
        console.log('🚀 Connecting to database...');

        const entries = await prisma.waitlist.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                email: true,
                option: true,
                createdAt: true,
                updatedAt: true
            }
        });

        displayResults(entries);
        exportToFile(entries);

        console.log('\n✅ Database export completed successfully!');

    } catch (error) {
        console.error(`❌ Database Error: ${error.message}`);

        if (error.message.includes('Environment variable not found')) {
            console.log('\n💡 Make sure your .env file contains the DATABASE_URL');
        } else if (error.message.includes('Can\'t reach database')) {
            console.log('\n💡 Check your database connection and ensure it\'s running');
        }

        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}

export { main, displayResults, exportToFile }; 