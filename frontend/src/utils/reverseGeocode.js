const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

function buildReadableAddress(address = {}, fallback = '') {
  const parts = [
    address.road,
    address.neighbourhood,
    address.suburb,
    address.city || address.town || address.village,
    address.state_district,
    address.state,
    address.postcode,
    address.country,
  ].filter(Boolean);

  if (parts.length > 0) {
    return parts.join(', ');
  }

  return fallback;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Location service request failed');
    }

    return response.json();
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function reverseGeocode(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Invalid coordinates');
  }

  const url = `${NOMINATIM_BASE_URL}/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
  const data = await fetchJson(url);

  return {
    latitude,
    longitude,
    displayName: buildReadableAddress(data?.address, data?.display_name || ''),
    rawDisplayName: data?.display_name || '',
    address: data?.address || {},
  };
}

export async function geocodeAddress(query) {
  const normalizedQuery = String(query || '').trim();
  if (!normalizedQuery) {
    throw new Error('Location query is required');
  }

  const url = `${NOMINATIM_BASE_URL}/search?format=jsonv2&q=${encodeURIComponent(normalizedQuery)}&limit=1&addressdetails=1`;
  const data = await fetchJson(url);
  const first = Array.isArray(data) ? data[0] : null;

  if (!first) {
    throw new Error('No matching location found');
  }

  const latitude = Number(first.lat);
  const longitude = Number(first.lon);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Location coordinates were invalid');
  }

  return {
    latitude,
    longitude,
    displayName: buildReadableAddress(first.address, first.display_name || normalizedQuery),
    rawDisplayName: first.display_name || normalizedQuery,
    address: first.address || {},
  };
}
