# Image Upload Refactor Documentation

## Overview

Your image upload system has been successfully refactored to use S3 storage with CloudFront CDN for all images, instead of storing images directly in Sanity. All images are now stored as URLs in your database, making the system more scalable and cost-effective.

## What Changed

### 1. Schema Updates

**Before (Sanity native image type):**
```typescript
{
  name: 'images',
  type: 'array',
  of: [{ type: 'image' }]  // Sanity native image
}
```

**After (S3 URL storage):**
```typescript
{
  name: 'images',
  type: 'array',
  of: [{
    type: 'object',
    fields: [
      { name: 'src', type: 'url' },      // S3/CloudFront URL
      { name: 'alt', type: 'string' },   // Alt text for accessibility
      { name: 'caption', type: 'string' } // Optional caption
    ]
  }]
}
```

### 2. Updated Schemas

The following schemas have been updated to use S3 URLs:

- **Product Images**: `src/schemas/product.ts`
- **Section Images**: `src/schemas/section.ts` (hero, about, portfolio, testimonials, blog)
- **Site Logo**: `src/schemas/site.ts`

### 3. New Components

#### Single Image Upload
```typescript
import { ImageUpload } from '@/components/ui/image-upload'

<ImageUpload
  label="Upload Logo"
  value={logoUrl}
  onChange={(url) => setLogoUrl(url)}
  required
  maxSizeMB={5}
/>
```

#### Multi-Image Upload (for Products)
```typescript
import { MultiImageUpload } from '@/components/ui/multi-image-upload'

<MultiImageUpload
  value={productImages}
  onChange={(images) => setProductImages(images)}
  maxImages={10}
  required
/>
```

## How to Use

### 1. Single Image Upload

For simple single image uploads (logos, hero images, etc.):

```typescript
import { ImageUpload } from '@/components/ui/image-upload'

function MyComponent() {
  const [imageUrl, setImageUrl] = useState('')
  
  return (
    <ImageUpload
      label="Hero Background"
      value={imageUrl}
      onChange={setImageUrl}
      required
    />
  )
}
```

### 2. Multiple Images with Metadata

For product images with alt text and captions:

```typescript
import { MultiImageUpload, ImageWithMetadata } from '@/components/ui/multi-image-upload'

function ProductForm() {
  const [images, setImages] = useState<ImageWithMetadata[]>([])
  
  return (
    <MultiImageUpload
      label="Product Images"
      value={images}
      onChange={setImages}
      maxImages={10}
      required
    />
  )
}
```

### 3. Direct Upload Action

For custom implementations:

```typescript
import { uploadImage, uploadImageWithMetadata } from '@/actions/upload'

async function handleUpload(file: File) {
  const formData = new FormData()
  formData.append('image', file)
  
  const result = await uploadImage(formData)
  
  if (result.success) {
    console.log('Image URL:', result.fileInfo.url)
    // Use result.fileInfo.url in your component
  }
}

// With metadata
async function handleUploadWithMetadata(file: File, alt: string, caption?: string) {
  const formData = new FormData()
  formData.append('image', file)
  
  const result = await uploadImageWithMetadata(formData, { alt, caption })
  
  if (result.success) {
    console.log('Image with metadata:', result.image)
    // result.image contains { src, alt, caption, name, size, etc. }
  }
}
```

### 4. Image Validation Utilities

For validating image data before saving to database:

```typescript
import { 
  validateImageData, 
  generateDefaultAltText, 
  isValidImageUrl 
} from '@/utils/image-validation'

// Validate array of images
const validation = validateImageData(productImages)
if (!validation.isValid) {
  console.error('Validation errors:', validation.errors)
}

// Generate alt text
const altText = generateDefaultAltText({
  productTitle: "Developer T-Shirt",
  imageIndex: 0
})
// Returns: "Developer T-Shirt - Main product image"

// Validate URL
if (isValidImageUrl(imageUrl)) {
  // URL is valid
}
```

## Data Structure

### Image Object Format

All images now follow this consistent structure:

```typescript
interface ImageWithMetadata {
  src: string      // S3/CloudFront URL
  alt: string      // Required for accessibility
  caption?: string // Optional description
}
```

### Example Product with Images

```typescript
const product = {
  title: "Developer T-Shirt",
  images: [
    {
      src: "https://your-cloudfront-domain.com/dev/images/abc123.jpg",
      alt: "Front view of developer t-shirt",
      caption: "Comfortable cotton t-shirt perfect for coding"
    },
    {
      src: "https://your-cloudfront-domain.com/dev/images/def456.jpg", 
      alt: "Back view of developer t-shirt",
      caption: "Shows the back design with code snippets"
    }
  ]
}
```

## Updated Components

### Product Creation Form

The product creation form now includes the new image upload component:

```typescript
<MultiImageUpload
  value={newProduct.images}
  onChange={(images) => setNewProduct({ ...newProduct, images })}
  maxImages={10}
  required={true}
  disabled={loading}
/>
```

### Builder Components

All builder components (About, Hero, Portfolio, etc.) have been updated to use the new image structure:

```typescript
// Before
{image?.asset?.url && (
  <Image src={image.asset.url} alt={title} />
)}

// After  
{image?.src && (
  <Image src={image.src} alt={image.alt || title} />
)}
```

## Migration Notes

### For Existing Data

If you have existing data with Sanity assets, you'll need to migrate them. Here's a migration pattern:

```typescript
// Migration function example
function migrateImageAsset(sanityImage: any): ImageWithMetadata | null {
  if (!sanityImage?.asset?.url) return null
  
  return {
    src: sanityImage.asset.url,
    alt: sanityImage.alt || '',
    caption: sanityImage.caption || ''
  }
}
```

### Environment Variables

Ensure your S3 and CloudFront environment variables are set:

```env
AWS_REGION=your-region
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=your-bucket-name
CLOUDFRONT_DOMAIN=your-cloudfront-domain.com
```

## Benefits

1. **Cost Effective**: No longer paying for Sanity asset storage
2. **Performance**: Direct CloudFront CDN delivery
3. **Scalability**: S3 can handle unlimited storage
4. **Consistency**: Uniform image handling across the app
5. **Control**: Direct control over image processing and optimization
6. **Robust Error Handling**: Graceful fallbacks for empty/invalid image URLs

## File Structure

```
src/
├── actions/
│   └── upload.ts                    # Enhanced S3 upload actions
├── components/ui/
│   ├── image-upload.tsx            # Single image upload component
│   └── multi-image-upload.tsx      # Multi-image upload component
├── schemas/
│   ├── image-url.ts                # Reusable image URL field type
│   ├── product.ts                  # Updated product schema
│   ├── section.ts                  # Updated section schemas
│   └── site.ts                     # Updated site schema
├── types/
│   └── builder.ts                  # Updated TypeScript interfaces
└── utils/
    └── image-validation.ts         # Image validation utilities
```

## Next Steps

1. **Test the new upload components** in your product creation flow
2. **Update any remaining components** that might use the old image structure
3. **Consider migrating existing data** if you have Sanity assets
4. **Optimize images** using CloudFront transformations if needed

The system is now fully refactored to use S3 + CloudFront for all image storage! 