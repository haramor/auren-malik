import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
});

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, type } = await request.json();

    // Check if we have S3 configuration
    if (!process.env.S3_BUCKET_NAME) {
      // Fallback: return the original image URL if S3 is not configured
      console.log('S3 not configured, returning original image URL');
      return NextResponse.json({
        url: imageUrl,
        fileName: `design-${Date.now()}.png`,
        message: 'Image URL returned (S3 not configured)',
      });
    }

    // Fetch the image from the external URL
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch image');
    }

    const imageBuffer = Buffer.from(await response.arrayBuffer());
    const contentType = response.headers.get('content-type') || 'image/png';
    const fileExtension = contentType.split('/')[1] || 'png';
    
    // Generate unique filename
    const fileName = `designs/${type}/${uuidv4()}.${fileExtension}`;

    // Upload to S3
    const uploadParams = {
      Bucket: process.env.S3_BUCKET_NAME!,
      Key: fileName,
      Body: imageBuffer,
      ContentType: contentType,
      // Make it publicly readable
      ACL: 'public-read' as const,
      // Add metadata
      Metadata: {
        type: type || 'custom',
        createdAt: new Date().toISOString(),
      },
    };

    await s3Client.send(new PutObjectCommand(uploadParams));

    // Return the S3 URL
    const s3Url = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${fileName}`;

    return NextResponse.json({
      url: s3Url,
      fileName,
      message: 'Image saved successfully',
    });

  } catch (error) {
    console.error('Image save error:', error);
    return NextResponse.json(
      { error: 'Failed to save image' },
      { status: 500 }
    );
  }
}