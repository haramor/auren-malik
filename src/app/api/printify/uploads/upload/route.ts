import { NextRequest, NextResponse } from 'next/server';
import { uploadImage } from '@/actions/upload';

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.PRINTIFY_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Printify API key not configured' },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const imageUrl = formData.get('imageUrl') as string;
    
    // Check if we have either a file or an image URL
    if (!file && !imageUrl) {
      return NextResponse.json(
        { error: 'No file or image URL provided' },
        { status: 400 }
      );
    }

    // If we have both, prefer the image URL for files larger than 5MB
    if (file && imageUrl) {
      if (file.size > 5 * 1024 * 1024) { // 5MB
        console.log('File is larger than 5MB, using image URL instead of base64');
        // Continue with imageUrl, ignore file
      } else {
        console.log('File is smaller than 5MB, using base64 upload');
        // Continue with file, ignore imageUrl
      }
    }

    // Handle image URL upload (external URL)
    if (imageUrl && (!file || file.size > 5 * 1024 * 1024)) {
      // Validate image URL
      try {
        const url = new URL(imageUrl);
        if (!['http:', 'https:'].includes(url.protocol)) {
          return NextResponse.json(
            { error: 'Invalid image URL. Must be HTTP or HTTPS.' },
            { status: 400 }
          );
        }
      } catch (_e) {
        return NextResponse.json(
          { error: 'Invalid image URL format.' },
          { status: 400 }
        );
      }

      // Use the external URL directly for Printify
      const uploadData = {
        file_name: `image_${Date.now()}.jpg`,
        url: imageUrl
      };

      console.log('Uploading external URL to Printify:', {
        url: imageUrl,
        fileName: uploadData.file_name
      });

      const response = await fetch(`${PRINTIFY_API_BASE}/uploads/images.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Printify-Test-App/1.0'
        },
        body: JSON.stringify(uploadData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Printify API error (URL upload):', response.status, errorText);
        
        let errorDetails = `Printify API error: ${response.status}`;
        try {
          const errorData = JSON.parse(errorText);
          if (errorData.message) {
            errorDetails = errorData.message;
          }
          if (errorData.errors && errorData.errors.reason) {
            errorDetails += ` - ${errorData.errors.reason}`;
          }
        } catch (_e) {
          errorDetails = errorText;
        }
        
        return NextResponse.json(
          { error: errorDetails },
          { status: response.status }
        );
      }

      const data = await response.json();
      return NextResponse.json(data);
    }

    // Handle file upload (using our CDN first, then Printify)
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.' },
          { status: 400 }
        );
      }

      // Additional validation for file size (more conservative)
      const minSize = 1024; // 1KB minimum
      if (file.size < minSize) {
        return NextResponse.json(
          { error: 'File too small. Minimum size is 1KB.' },
          { status: 400 }
        );
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        return NextResponse.json(
          { error: 'File too large. Maximum size is 10MB.' },
          { status: 400 }
        );
      }

      console.log('Uploading file to our CDN first:', {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type
      });

      // First, upload to our CDN using the existing upload system
      const formData = new FormData();
      formData.append('image', file);
      
      const cdnUploadResult = await uploadImage(formData);
      
      if (!cdnUploadResult.success || !cdnUploadResult.fileInfo?.url) {
        console.error('CDN upload failed:', cdnUploadResult);
        return NextResponse.json(
          { error: 'Failed to upload image to CDN' },
          { status: 500 }
        );
      }

      const cdnUrl = cdnUploadResult.fileInfo.url;
      console.log('Successfully uploaded to CDN:', cdnUrl);

      // Now upload the CDN URL to Printify
      const uploadData = {
        file_name: file.name.replace(/[^a-zA-Z0-9.-]/g, '_'),
        url: cdnUrl
      };

      console.log('Uploading CDN URL to Printify:', {
        url: cdnUrl,
        fileName: uploadData.file_name
      });

      const response = await fetch(`${PRINTIFY_API_BASE}/uploads/images.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Printify-Test-App/1.0'
        },
        body: JSON.stringify(uploadData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Printify API error:', response.status, errorText);
        
        let errorDetails = `Printify API error: ${response.status}`;
        try {
          const errorData = JSON.parse(errorText);
          if (errorData.message) {
            errorDetails = errorData.message;
          }
          if (errorData.errors && errorData.errors.reason) {
            errorDetails += ` - ${errorData.errors.reason}`;
          }
        } catch (_e) {
          errorDetails = errorText;
        }
        
        return NextResponse.json(
          { error: errorDetails },
          { status: response.status }
        );
      }

      const data = await response.json();
      
      // Return both the Printify data and our CDN info
      return NextResponse.json({
        ...data,
        cdnUrl: cdnUrl,
        cdnInfo: cdnUploadResult.fileInfo
      });
    }

  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
} 