import type { GpsLocation } from '../types/attendance';

export interface LocationResult {
  gps: GpsLocation;
  address: string;
  accuracyMeters: number;
}

const geocodeCache = new Map<string, string>();

export function getCurrentLocationWithAccuracy(): Promise<LocationResult> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        gps: { latitude: 28.6139, longitude: 77.2090 }, // Default New Delhi coords
        address: 'New Delhi Field Office (GPS Unavailable)',
        accuracyMeters: 50
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const gps: GpsLocation = {
          latitude: Number(latitude.toFixed(6)),
          longitude: Number(longitude.toFixed(6))
        };

        const address = await reverseGeocode(latitude, longitude);

        resolve({
          gps,
          address,
          accuracyMeters: Math.round(accuracy || 10)
        });
      },
      (error) => {
        console.warn('High-accuracy GPS request error:', error.message);
        resolve({
          gps: { latitude: 28.6139, longitude: 77.2090 },
          address: 'Field Location (GPS Permission Required)',
          accuracyMeters: 100
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  });
}

export async function getCurrentLocation(): Promise<{ gps: GpsLocation; address: string }> {
  const result = await getCurrentLocationWithAccuracy();
  return { gps: result.gps, address: result.address };
}

export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey)!;
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'BetterLifeFoundationIndia-Attendance/2.0'
        }
      }
    );

    if (response.ok) {
      const data = await response.json();
      if (data && data.display_name) {
        const address = data.display_name;
        geocodeCache.set(cacheKey, address);
        return address;
      }
    }
  } catch (e) {
    console.warn('Reverse geocoding error:', e);
  }

  const fallbackAddress = `Lat: ${lat.toFixed(5)}, Lon: ${lon.toFixed(5)} (Coordinates Recorded)`;
  geocodeCache.set(cacheKey, fallbackAddress);
  return fallbackAddress;
}
