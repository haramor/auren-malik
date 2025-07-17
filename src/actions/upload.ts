"use server";

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
  },
});

export async function uploadImage(formData: FormData) {
  try {
    const file = formData.get("image") as File;

    if (!file) {
      return { error: "No file uploaded" };
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      return { error: "Invalid file type. Please upload an image file." };
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      return { error: "File size exceeds 5MB limit" };
    }

    // Log the file size
    // console.log(`Uploaded file: ${file.name}`);
    // console.log(
    //   `File size: ${file.size} bytes (${(file.size / 1024 / 1024).toFixed(
    //     2
    //   )} MB)`
    // );
    // console.log(`File type: ${file.type}`);

    // Convert file to buffer
    const imageFileBuffer = Buffer.from(await file.arrayBuffer());

    // Generate unique key for S3
    const fileExtension = file.name.split('.').pop() || 'jpg';
    const key = `dev/images/${uuidv4()}.${fileExtension}`;

    // Upload to S3
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key,
      Body: imageFileBuffer,
      ContentType: file.type,
    });

    await s3.send(command);

    // Generate CloudFront URL
    const src = `https://${process.env.CLOUDFRONT_DOMAIN}/${key}`;

    // console.log(`Image uploaded successfully to: ${src}`);

    return {
      success: true,
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type,
        sizeInMB: parseFloat((file.size / 1024 / 1024).toFixed(2)),
        url: src,
        key: key,
      },
    };
  } catch (error) {
    console.error("Error uploading image:", error);
    return { error: "Failed to upload image" };
  }
}

// Helper function for uploading image with metadata
export async function uploadImageWithMetadata(
  formData: FormData,
  metadata?: {
    alt?: string;
    caption?: string;
    category?: string;
  }
) {
  const uploadResult = await uploadImage(formData);

  if (uploadResult.success && uploadResult.fileInfo) {
    return {
      success: true,
      image: {
        src: uploadResult.fileInfo.url,
        alt: metadata?.alt || "",
        caption: metadata?.caption || "",
        ...uploadResult.fileInfo,
      }
    };
  }

  return uploadResult;
}


