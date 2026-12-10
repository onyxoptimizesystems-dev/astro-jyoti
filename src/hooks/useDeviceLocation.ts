import { useEffect, useState } from 'react';
import { DeviceLocation, getDeviceLocation } from '@/utils/location';

/**
 * The device location, asked for once when `enabled` (on mount by default).
 * undefined = still asking (or not enabled yet); null = none (refused, off or no fix in time).
 */
export function useDeviceLocation(
  enabled = true,
): DeviceLocation | null | undefined {
  const [location, setLocation] = useState<DeviceLocation | null | undefined>(
    undefined,
  );
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    getDeviceLocation().then(l => live && setLocation(l));
    return () => {
      live = false;
    };
  }, [enabled]);
  return location;
}
