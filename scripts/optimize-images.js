#!/usr/bin/env node

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '../public');
const optimizedDir = path.join(publicDir, 'optimized');

// Create optimized directory if it doesn't exist
if (!fs.existsSync(optimizedDir)) {
    fs.mkdirSync(optimizedDir, { recursive: true });
}

// Image optimization settings
const jpegQuality = 80;
const pngQuality = 80;
const webpQuality = 80;

async function optimizeImage(filePath, outputDir) {
    const fileName = path.basename(filePath, path.extname(filePath));
    const ext = path.extname(filePath).toLowerCase();

    console.log(`Optimizing: ${fileName}${ext}`);

    try {
        const image = sharp(filePath);
        const metadata = await image.metadata();

        // Skip if file is already small
        const stats = fs.statSync(filePath);
        if (stats.size < 100 * 1024) { // 100KB
            console.log(`  Skipping ${fileName} - already small (${Math.round(stats.size / 1024)}KB)`);
            return;
        }

        // Create WebP version (best compression)
        await image
            .webp({ quality: webpQuality })
            .toFile(path.join(outputDir, `${fileName}.webp`));

        // Create optimized original format
        if (ext === '.jpg' || ext === '.jpeg') {
            await image
                .jpeg({ quality: jpegQuality, progressive: true })
                .toFile(path.join(outputDir, `${fileName}-optimized.jpg`));
        } else if (ext === '.png') {
            await image
                .png({ quality: pngQuality, compressionLevel: 9 })
                .toFile(path.join(outputDir, `${fileName}-optimized.png`));
        }

        // Create different sizes for responsive images
        const sizes = [400, 800, 1200, 1600];
        for (const size of sizes) {
            if (metadata.width > size) {
                await image
                    .resize(size, null, { withoutEnlargement: true })
                    .webp({ quality: webpQuality })
                    .toFile(path.join(outputDir, `${fileName}-${size}w.webp`));
            }
        }

        const originalSize = Math.round(stats.size / 1024);
        const optimizedStats = fs.statSync(path.join(outputDir, `${fileName}.webp`));
        const optimizedSize = Math.round(optimizedStats.size / 1024);
        const savings = Math.round(((stats.size - optimizedStats.size) / stats.size) * 100);

        console.log(`  ✓ ${originalSize}KB → ${optimizedSize}KB (${savings}% savings)`);

    } catch (error) {
        console.error(`  ✗ Error optimizing ${fileName}:`, error.message);
    }
}

async function optimizeAllImages() {
    console.log('🖼️  Starting image optimization...\n');

    const files = fs.readdirSync(publicDir);
    const imageFiles = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
    });

    console.log(`Found ${imageFiles.length} images to optimize\n`);

    for (const file of imageFiles) {
        const filePath = path.join(publicDir, file);
        await optimizeImage(filePath, optimizedDir);
    }

    console.log('\n✅ Image optimization complete!');
    console.log(`\nOptimized images saved to: ${optimizedDir}`);
    console.log('\n📝 Next steps:');
    console.log('1. Review the optimized images');
    console.log('2. Replace original images with optimized versions');
    console.log('3. Update image paths in your code to use .webp when supported');
}

optimizeAllImages().catch(console.error); 