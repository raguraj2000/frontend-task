import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { LocationData } from '@/types';

// Figma B9 location states
export type LocationStatus =
  | 'loading' // Getting location...
  | 'captured' // Location captured
  | 'lastKnown' // Using last known location (shows how old it is)
  | 'weak' // GPS signal is weak
  | 'permissionOff' // Location permission is off
  | 'servicesOff'; // Location services are off

const GPS_TIMEOUT_MS = 15000; // first fix indoors can be slow

const toLocationData = (position: Location.LocationObject): LocationData => ({
  latitude: position.coords.latitude,
  longitude: position.coords.longitude,
  accuracy: Math.round(position.coords.accuracy ?? 0),
  recordedAt: new Date(position.timestamp).toISOString(),
});

// GPS works without internet. Saving never waits for this.
export function useLocation() {
  const [status, setStatus] = useState<LocationStatus>('loading');
  const [location, setLocation] = useState<LocationData | null>(null);

  const getLocation = async () => {
    setStatus('loading');

    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return setStatus('permissionOff');

    const servicesOn = await Location.hasServicesEnabledAsync();
    if (!servicesOn) return setStatus('servicesOff');

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      // Stop waiting after 15 seconds
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), GPS_TIMEOUT_MS);
      });
      const position = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
        timeout,
      ]);
      setLocation(toLocationData(position));
      setStatus('captured');
    } catch {
      // No fresh fix: use the last position the phone remembers, if any
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        setLocation(toLocationData(lastKnown));
        setStatus('lastKnown');
      } else {
        setStatus('weak');
      }
    } finally {
      clearTimeout(timer); // GPS answered: stop the 15s timer
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

  return { status, location, retry: getLocation };
}
