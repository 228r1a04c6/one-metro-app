import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '@/firebase';

export const LOCAL_METRO_MAP_ASSET =
  '/assets/aistudio/Hyderabad-Metro-Rail-Network-Map-scaled-legend-bottom_e25a9d00.jpg';
export const STORAGE_METRO_MAP_PATH = 'assets/metro-map.jpg';

export async function resolveMetroMapAssetUrl(): Promise<{
  url: string;
  source: 'firebase-storage' | 'local-fallback';
}> {
  try {
    const assetRef = ref(storage, STORAGE_METRO_MAP_PATH);
    const url = await getDownloadURL(assetRef);
    return { url, source: 'firebase-storage' };
  } catch {
    // Graceful fallback to local static asset if Storage is not yet populated or enabled
    return { url: LOCAL_METRO_MAP_ASSET, source: 'local-fallback' };
  }
}

export async function uploadMetroAsset(
  file: File,
  storagePath = STORAGE_METRO_MAP_PATH
): Promise<string> {
  const assetRef = ref(storage, storagePath);
  await uploadBytes(assetRef, file, {
    contentType: file.type || 'image/jpeg',
  });
  return getDownloadURL(assetRef);
}
