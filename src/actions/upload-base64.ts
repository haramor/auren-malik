"use server";

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";

/**
 * Uploads a base64 data URL directly to S3 using the S3 SDK
 */
export async function uploadBase64ToS3(
    base64DataUrl: string,
): Promise<string | null> {
    // console.log('=== uploadBase64ToS3 called ===');
    // console.log('Base64 URL length:', base64DataUrl?.length);
    // console.log('Base64 URL preview:', base64DataUrl?.substring(0, 100));

    try {
        // Extract the base64 data and MIME type
        const arr = base64DataUrl.split(',');
        // console.log('Split parts:', arr.length);

        if (arr.length !== 2) {
            console.error('❌ Invalid base64 data URL format - expected 2 parts, got:', arr.length);
            return null;
        }

        const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
        const base64Data = arr[1];

        // console.log('MIME type:', mime);
        // console.log('Base64 data length:', base64Data?.length);

        // Convert base64 to buffer
        const imageBuffer = Buffer.from(base64Data, 'base64');
        // console.log('Buffer size:', imageBuffer.length, 'bytes');

        // Validate environment variables
        const requiredEnvs = {
            AWS_REGION: process.env.AWS_REGION,
            S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID,
            S3_SECRET_ACCESS_KEY: process.env.S3_SECRET_ACCESS_KEY,
            S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,
            CLOUDFRONT_DOMAIN: process.env.CLOUDFRONT_DOMAIN,
        };

        const missingEnvs = Object.entries(requiredEnvs).filter(([_, value]) => !value);
        if (missingEnvs.length > 0) {
            console.error('❌ Missing environment variables:', missingEnvs.map(([key]) => key));
            return null;
        }

        // console.log('✅ Environment variables validated');

        // Upload directly to S3 using the S3 SDK
        const s3 = new S3Client({
            region: process.env.AWS_REGION,
            credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
            },
        });

        // Generate unique key for S3
        const fileExtension = mime.split('/')[1] || 'png';
        const key = `dev/images/${uuidv4()}.${fileExtension}`;
        // console.log('S3 key:', key);

        // Upload to S3
        const command = new PutObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: key,
            Body: imageBuffer,
            ContentType: mime,
        });

        // console.log('🚀 Uploading to S3...');
        await s3.send(command);
        // console.log('✅ S3 upload successful');

        // Generate CloudFront URL
        const s3Url = `https://${process.env.CLOUDFRONT_DOMAIN}/${key}`;

        // console.log(`✅ Successfully converted base64 to S3 URL: ${s3Url}`);
        return s3Url;
    } catch (error) {
        console.error('❌ Error converting base64 to S3 URL:', error);
        console.error('Error details:', error instanceof Error ? error.message : error);
        return null;
    }
} 