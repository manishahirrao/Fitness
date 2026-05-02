import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { uploadImageToStorage, uploadMultipleImagesToStorage } from '@/lib/supabase/storage';

/**
 * POST /api/admin/upload
 * Upload single or multiple images to Cloudflare R2
 * Protected route - requires admin authentication
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || !['admin', 'manager'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse form data
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const folder = (formData.get('folder') as string) || 'products';
    const generateThumbnail = formData.get('generateThumbnail') === 'true';
    const generateBlurPlaceholder = formData.get('generateBlurPlaceholder') === 'true';

    if (files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    // Upload images to Supabase Storage
    let results;
    if (files.length === 1) {
      results = [
        await uploadImageToStorage(files[0], {
          folder,
          generateThumbnail,
          generateBlurPlaceholder,
        }),
      ];
    } else {
      results = await uploadMultipleImagesToStorage(files, {
        folder,
        generateThumbnail,
        generateBlurPlaceholder,
      });
    }

    return NextResponse.json({
      success: true,
      data: results,
      message: `Successfully uploaded ${results.length} image(s)`,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to upload images',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/upload
 * Delete image from Cloudflare R2
 * Protected route - requires admin authentication
 */
export async function DELETE(request: NextRequest) {
  try {
    // Check authentication
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || !['admin', 'manager'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get key from request body
    const { key } = await request.json();

    if (!key) {
      return NextResponse.json({ error: 'No key provided' }, { status: 400 });
    }

    // Delete from Supabase Storage
    const { deleteImageFromStorage } = await import('@/lib/supabase/storage');
    await deleteImageFromStorage(key);

    return NextResponse.json({
      success: true,
      message: 'Image deleted successfully',
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to delete image',
      },
      { status: 500 }
    );
  }
}
