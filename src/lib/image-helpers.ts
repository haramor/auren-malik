import { uploadBase64ToS3 } from "@/actions/upload-base64";

/**
 * Checks if a URL is a base64 data URL
 */
export function isBase64DataUrl(url: string): boolean {
    return url.startsWith('data:image/');
}

/**
 * Processes product image URL - converts base64 to S3 if needed
 */
export async function processProductImageUrl(
    imageUrl: string | undefined,
    // productTitle: string
): Promise<string | undefined> {
    // console.log('=== processProductImageUrl called ===');
    // console.log('imageUrl length:', imageUrl?.length);
    // console.log('imageUrl preview:', imageUrl?.substring(0, 100));
    // console.log('productTitle:', productTitle);

    if (!imageUrl) {
        // console.log('No imageUrl provided, returning undefined');
        return undefined;
    }

    if (isBase64DataUrl(imageUrl)) {
        // console.log('✅ Detected base64 data URL, converting to S3...');
        const s3Url = await uploadBase64ToS3(imageUrl);
        // console.log('S3 upload result:', s3Url ? '✅ SUCCESS' : '❌ FAILED');
        // console.log('S3 URL:', s3Url);
        return s3Url || undefined;
    } else {
        // console.log('Not a base64 data URL, returning as-is:', imageUrl);
    }

    return imageUrl;
} 