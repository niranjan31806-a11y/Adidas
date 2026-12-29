import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
// Guard against accidental /rest/v1/ suffix in .env
export const SUPABASE_URL = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
export const PRODUCT_IMAGE_BUCKET = 'adidas_images';

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('YOUR_PROJECT_REF') &&
  !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/**
 * Upload a product image File to the Supabase Storage bucket `adidas_images`
 * and return its public URL.
 */
export async function uploadProductImage(file) {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured. Check your .env file.' };
  }
  if (!file) {
    return { ok: false, error: 'No image file selected.' };
  }
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Please upload a valid image file (JPG, PNG, WEBP).' };
  }
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    return { ok: false, error: 'Image must be 5 MB or smaller.' };
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'product';
  const filePath = `products/${Date.now()}-${safeBase}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    return { ok: false, error: uploadError.message || 'Image upload failed.' };
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl) {
    return { ok: false, error: 'Could not retrieve public URL for uploaded image.' };
  }

  return { ok: true, url: data.publicUrl, path: filePath };
}

/**
 * Upload a customer review photo to the Supabase Storage bucket `adidas_images`
 * under `reviews/` and fall back to a local data URL if offline/restricted.
 */
export async function uploadReviewImage(file) {
  if (!file || !file.type.startsWith('image/')) {
    return { ok: false, error: 'Please choose a valid image file.' };
  }
  const maxBytes = 4 * 1024 * 1024;
  if (file.size > maxBytes) {
    return { ok: false, error: 'Each review photo must be 4 MB or smaller.' };
  }

  if (supabase) {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const filePath = `reviews/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from(PRODUCT_IMAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      });

    if (!upErr) {
      const { data } = supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(filePath);
      if (data?.publicUrl) return { ok: true, url: data.publicUrl };
    }
  }

  // Graceful fallback to local data URL so review photos always display immediately
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ ok: true, url: String(reader.result) });
    reader.onerror = () => resolve({ ok: false, error: 'Could not read image file.' });
    reader.readAsDataURL(file);
  });
}
