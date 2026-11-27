export interface LiveDeliveryLocation {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number;
  formattedAddress: string;
  source: 'gps' | 'manual';
  capturedAt: string;
}

const STORAGE_KEY = 'siyavastra_live_location';

export const locationService = {
  getSavedLocation(): LiveDeliveryLocation | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as LiveDeliveryLocation;
    } catch {
      return null;
    }
  },

  saveLocation(location: LiveDeliveryLocation): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(location));
    } catch {
      // Ignore storage quota errors
    }
  },

  clearLocation(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  async detectLiveLocation(): Promise<LiveDeliveryLocation> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      throw new Error('Live GPS location is not supported by your browser.');
    }

    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      });
    }).catch((geoErr: GeolocationPositionError) => {
      if (geoErr?.code === 1) {
        throw new Error('Location permission was denied. Please allow location access or enter your address manually.');
      }
      if (geoErr?.code === 3) {
        throw new Error('Location lookup timed out. Please retry or enter your PIN code manually.');
      }
      throw new Error('Unable to read live GPS coordinates from your device.');
    });

    const { latitude, longitude, accuracy } = position.coords;
    const accuracyMeters = Math.round(accuracy);
    const capturedAt = new Date().toISOString();

    // Primary reverse geocoding via OpenStreetMap Nominatim
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          latitude
        )}&lon=${encodeURIComponent(longitude)}&addressdetails=1`,
        { headers: { Accept: 'application/json' } }
      );
      if (resp.ok) {
        const data = (await resp.json()) as {
          display_name?: string;
          address?: Record<string, string>;
        };
        const addr = data.address || {};
        const line1Parts = [addr.house_number, addr.road || addr.pedestrian || addr.neighbourhood]
          .filter(Boolean)
          .join(', ');
        const locality = addr.suburb || addr.city_district || addr.town || addr.village || '';
        const city = addr.city || addr.town || addr.state_district || addr.county || locality || '';
        const state = addr.state || '';
        const postalCode = addr.postcode || '';
        const country = addr.country || 'India';
        const formattedAddress =
          data.display_name ||
          [line1Parts, locality, city, state, postalCode, country].filter(Boolean).join(', ');

        const detected: LiveDeliveryLocation = {
          addressLine1: line1Parts || locality || `Near ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          addressLine2: locality && locality !== line1Parts ? locality : `GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          city,
          state,
          postalCode,
          country,
          latitude,
          longitude,
          accuracyMeters,
          formattedAddress,
          source: 'gps',
          capturedAt,
        };
        this.saveLocation(detected);
        return detected;
      }
    } catch {
      // Fall through to secondary reverse geocoder
    }

    // Secondary reverse geocoding via BigDataCloud
    try {
      const resp = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
          latitude
        )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`
      );
      if (resp.ok) {
        const data = (await resp.json()) as {
          locality?: string;
          city?: string;
          principalSubdivision?: string;
          postcode?: string;
          countryName?: string;
        };
        const city = data.city || data.locality || '';
        const state = data.principalSubdivision || '';
        const postalCode = data.postcode || '';
        const country = data.countryName || 'India';
        const formattedAddress = [data.locality, city, state, postalCode, country]
          .filter(Boolean)
          .join(', ');

        const detected: LiveDeliveryLocation = {
          addressLine1: data.locality || `GPS Pin (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
          addressLine2: `GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          city,
          state,
          postalCode,
          country,
          latitude,
          longitude,
          accuracyMeters,
          formattedAddress: formattedAddress || `GPS (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`,
          source: 'gps',
          capturedAt,
        };
        this.saveLocation(detected);
        return detected;
      }
    } catch {
      // Fall through to coordinate-only result
    }

    // Coordinate-only fallback if reverse geocoding services are unreachable
    const fallback: LiveDeliveryLocation = {
      addressLine1: `Live GPS Pin (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`,
      addressLine2: `GPS coordinates ±${accuracyMeters}m`,
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      latitude,
      longitude,
      accuracyMeters,
      formattedAddress: `Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)} (±${accuracyMeters}m)`,
      source: 'gps',
      capturedAt,
    };
    this.saveLocation(fallback);
    return fallback;
  },
};
