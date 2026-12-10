import { useEffect, useState } from 'react';
import { Image } from 'react-native';

/**
 * Width ÷ height of a remote image, or `fallback` until it loads (or if it
 * cannot be loaded, e.g. demo-mode URLs).
 */
export function useImageAspect(
  uri: string | null | undefined,
  fallback = 3 / 4,
): number {
  const [aspect, setAspect] = useState(fallback);
  useEffect(() => {
    if (!uri) return;
    let alive = true;
    Image.getSize(
      uri,
      (w, h) => alive && w > 0 && h > 0 && setAspect(w / h),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [uri]);
  return aspect;
}
