#!/usr/bin/env node

import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const BASE_URL = process.env.SITE_URL || 'https://tryelevyn.com';
const OUTPUT_FILE = path.join(__dirname, 'waitlist-export.json');

async function fetchWaitlist() {
    return new Promise((resolve, reject) => {
        const url = `${BASE_URL}/api/waitlist`;

        console.log(`🔍 Fetching waitlist from: ${url}`);

        https.get(url, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve(jsonData);
                } catch (error) {
                    reject(new Error(`Failed to parse JSON: ${error.message}`));
                }
            });
        }).on('error', (error) => {
            reject(new Error(`Request failed: ${error.message}`));
        });
    });
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
    });
}

function displayWaitlist(data) {
    console.log('\n📊 WAITLIST SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total entries: ${data.count}`);
    console.log(`Exported at: ${new Date().toLocaleString()}`);
    console.log('='.repeat(50));

    if (data.entries && data.entries.length > 0) {
        console.log('\n👥 WAITLIST ENTRIES:');
        console.log('-'.repeat(50));

        data.entries.forEach((entry, index) => {
            console.log(`${index + 1}. ${entry.email}`);
            console.log(`   Option: ${entry.option || 'Not specified'}`);
            console.log(`   Joined: ${formatDate(entry.createdAt)}`);
            console.log('');
        });

        // Group by option
        const byOption = data.entries.reduce((acc, entry) => {
            const option = entry.option || 'unspecified';
            acc[option] = (acc[option] || 0) + 1;
            return acc;
        }, {});

        console.log('\n📈 BREAKDOWN BY OPTION:');
        console.log('-'.repeat(30));
        Object.entries(byOption).forEach(([option, count]) => {
            console.log(`${option}: ${count} (${((count / data.count) * 100).toFixed(1)}%)`);
        });
    }
}

function exportToFile(data) {
    try {
        const exportData = {
            exportedAt: new Date().toISOString(),
            totalCount: data.count,
            entries: data.entries.map(entry => ({
                email: entry.email,
                option: entry.option,
                joinedAt: entry.createdAt,
                id: entry.id
            }))
        };

        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(exportData, null, 2));
        console.log(`\n💾 Data exported to: ${OUTPUT_FILE}`);
    } catch (error) {
        console.error(`❌ Failed to export data: ${error.message}`);
    }
}

async function main() {
    try {
        console.log('🚀 Fetching waitlist data...\n');

        const data = await fetchWaitlist();

        if (data.error) {
            console.error(`❌ API Error: ${data.error}`);
            process.exit(1);
        }

        displayWaitlist(data);
        exportToFile(data);

        console.log('\n✅ Script completed successfully!');

    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        process.exit(1);
    }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}

export { fetchWaitlist, displayWaitlist, exportToFile }; 
//node scripts/get-waitlist.js