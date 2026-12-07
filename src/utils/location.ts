import Geolocation from '@react-native-community/geolocation';

/** How long to wait for a fix before asking without one (the server then uses the profile city). */
const LOCATION_TIMEOUT_MS = 8000;
/** A fix this recent (ms) is good enough: a Prashna chart needs the town, not the street. */
const MAX_AGE_MS = 10 * 60 * 1000;

export interface DeviceLocation {
  latitude: number;
  longitude: number;
}

Geolocation.setRNConfiguration({ skipPermissionRequests: false, authorizationLevel: 'whenInUse' });

/**
 * The device's current position, or null if permission is refused, location is off or no
 * fix arrives in time. Never rejects, so callers can always fall back.
 */
export function getDeviceLocation(): Promise<DeviceLocation | null> {
  return new Promise(resolve => {
    Geolocation.getCurrentPosition(
      pos => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: LOCATION_TIMEOUT_MS, maximumAge: MAX_AGE_MS },
    );
  });
}
