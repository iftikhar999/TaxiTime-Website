import { Loader } from '@googlemaps/js-api-loader';
import { getGoogleMapsApiKey, siteConfig } from '../config/site';

type GoogleMapsInstance = typeof google;

let loaderPromise: Promise<GoogleMapsInstance> | null = null;

export const loadGoogleMaps = async () => {
  if (typeof window === 'undefined') {
    throw new Error('Google Maps can only be loaded in the browser');
  }

  if (loaderPromise) {
    return loaderPromise;
  }

  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    throw new Error('Google Maps API key missing.');
  }

  const loader = new Loader({
    apiKey,
    libraries: ['places'],
    region: process.env.NEXT_PUBLIC_GOOGLE_MAPS_REGION,
    language: process.env.NEXT_PUBLIC_GOOGLE_MAPS_LANGUAGE,
  });

  loaderPromise = loader.load();
  return loaderPromise;
};

export const createPlacesService = (maps: GoogleMapsInstance) =>
  new maps.maps.places.PlacesService(document.createElement('div'));

export const createAutocompleteService = (maps: GoogleMapsInstance) =>
  new maps.maps.places.AutocompleteService();

export const defaultMapOptions: google.maps.MapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  gestureHandling: 'greedy',
  clickableIcons: false,
  styles: [
    {
      featureType: 'poi',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'transit.station',
      stylers: [{ visibility: 'off' }],
    },
  ],
  center: siteConfig.map.defaultCenter,
  zoom: siteConfig.map.defaultZoom,
};
