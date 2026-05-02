import { createClient } from '@/lib/supabase/server';
import sharp from 'sharp';
import { randomUUID } from 'crypto';

/**
 * Supabase Storage for Images
 * No credit card required - uses Supabase free tier
 * 1GB storage, 2GB bandwidth/month
 */

const STORAGE_BUCKET = 'product-images';

/**
 * Allowed image MIME types
 */
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

/**
 * Maximum file size: 5MB
 */
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Image upload options
 */
interface UploadOptions {
  folder?: string; // e.g., 'products', 'categories', 'banners'
  generateThumbnail?: boolean;
  thumbnailWidth?: number;
  generateBlurPlaceholder?: boolean;
}

/**
 * Upload result
 */
interface UploadResult {
  url: string;
  path: string;
  thumbnailUrl?: string;
  thumbnailPath?: string;
  blurDataUrl?: string;
}

/**
 * Validate image file
 */
function validateImage(file: File): void {
  // Check file type
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(
      `Invalid file type. Allowed types: ${ALLOWED_IMAGE_TYPES.join(', ')}`
    );
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`);
  }
}

/**
 * Generate a unique file path
 */
function generateFilePath(originalName: string, folder?: string): string {
  const uuid = randomUUID();
  const extension = originalName.split('.').pop()?.toLowerCase() || 'jpg';
  const timestamp = Date.now();
  const fileName = `${timestamp}-${uuid}.${extension}`;

  return folder ? `${folder}/${fileName}` : fileName;
}

/**
 * Generate blur placeholder data URL
 */
async function generateBlurPlaceholder(buffer: Buffer): Promise<string> {
  const blurBuffer = await sharp(buffer)
    .resize(20, 20, { fit: 'inside' })
    .blur(10)
    .webp({ quality: 20 })
    .toBuffer();

  return `data:image/webp;base64,${blurBuffer.toString('base64')}`;
}

/**
 * Get public URL for a file in Supabase Storage
 */
export function getPublicUrl(path: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not defined');
  }
  
  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
}

/**
 * Upload image to Supabase Storage
 */
export async function uploadImageToStorage(
  file: File,
  options: UploadOptions = {}
): Promise<UploadResult> {
  // Validate image
  validateImage(file);

  const supabase = await createClient();

  // Convert File to Buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Optimize image with sharp
  const optimizedBuffer = await sharp(buffer)
    .webp({ quality: 85 }) // Convert to WebP for better compression
    .toBuffer();

  // Generate file path
  const path = generateFilePath(file.name, options.folder);

  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, optimizedBuffer, {
      contentType: 'image/webp',
      cacheControl: '31536000', // Cache for 1 year
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  const result: UploadResult = {
    url: getPublicUrl(path),
    path,
  };

  // Generate thumbnail if requested
  if (options.generateThumbnail) {
    const thumbnailWidth = options.thumbnailWidth || 300;
    const thumbnailBuffer = await sharp(buffer)
      .resize(thumbnailWidth, null, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    const thumbnailPath = path.replace(/\.[^.]+$/, '-thumb.webp');

    const { error: thumbError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(thumbnailPath, thumbnailBuffer, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });

    if (!thumbError) {
      result.thumbnailUrl = getPublicUrl(thumbnailPath);
      result.thumbnailPath = thumbnailPath;
    }
  }

  // Generate blur placeholder if requested
  if (options.generateBlurPlaceholder) {
    result.blurDataUrl = await generateBlurPlaceholder(buffer);
  }

  return result;
}

/**
 * Upload multiple images to Supabase Storage
 */
export async function uploadMultipleImagesToStorage(
  files: File[],
  options: UploadOptions = {}
): Promise<UploadResult[]> {
  const uploadPromises = files.map((file) => uploadImageToStorage(file, options));
  return Promise.all(uploadPromises);
}

/**
 * Delete image from Supabase Storage
 */
export async function deleteImageFromStorage(path: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([path]);

  if (error) {
    throw new Error(`Failed to delete image: ${error.message}`);
  }
}

/**
 * Delete multiple images from Supabase Storage
 */
export async function deleteMultipleImagesFromStorage(paths: string[]): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove(paths);

  if (error) {
    throw new Error(`Failed to delete images: ${error.message}`);
  }
}

/**
 * Upload image from URL (useful for migrations or scraping)
 */
export async function uploadImageFromUrl(
  imageUrl: string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  // Fetch image
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch image from URL: ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Optimize image
  const optimizedBuffer = await sharp(buffer)
    .webp({ quality: 85 })
    .toBuffer();

  const supabase = await createClient();

  // Generate file path
  const fileName = imageUrl.split('/').pop() || 'image.jpg';
  const path = generateFilePath(fileName, options.folder);

  // Upload to Supabase Storage
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, optimizedBuffer, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  const result: UploadResult = {
    url: getPublicUrl(path),
    path,
  };

  // Generate blur placeholder if requested
  if (options.generateBlurPlaceholder) {
    result.blurDataUrl = await generateBlurPlaceholder(buffer);
  }

  return result;
}

/**
 * Initialize storage bucket (run once during setup)
 */
export async function initializeStorageBucket(): Promise<void> {
  const supabase = await createClient();

  // Check if bucket exists
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some((b) => b.name === STORAGE_BUCKET);

  if (!bucketExists) {
    // Create bucket
    const { error } = await supabase.storage.createBucket(STORAGE_BUCKET, {
      public: true,
      fileSizeLimit: MAX_FILE_SIZE,
      allowedMimeTypes: ALLOWED_IMAGE_TYPES,
    });

    if (error) {
      throw new Error(`Failed to create storage bucket: ${error.message}`);
    }
  }
}
