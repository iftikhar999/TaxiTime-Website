import React from 'react';
import { loadGoogleMaps, createAutocompleteService, createPlacesService } from '../lib/maps';

type GoogleMapsInstance = typeof google;

export interface AddressSelection {
  label: string;
  latitude: number;
  longitude: number;
}

export interface AddressSuggestion {
  description: string;
  placeId: string;
}

interface UseAddressSearchOptions {
  countries?: string[];
}

const readCountries = (override?: string[]) => {
  if (override?.length) {
    return override;
  }

  const envValue = process.env.NEXT_PUBLIC_MAP_COUNTRY;
  if (envValue) {
    return envValue.split(',').map((code) => code.trim()).filter(Boolean);
  }

  // Default restriction to Qatar and New Zealand
  return ['QA', 'NZ'];
};

export const useAddressSearch = (options?: UseAddressSearchOptions) => {
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<AddressSelection | null>(null);
  const [suggestions, setSuggestions] = React.useState<AddressSuggestion[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [mapsError, setMapsError] = React.useState<string | null>(null);
  const [mapsReady, setMapsReady] = React.useState(false);

  const autocompleteRef = React.useRef<google.maps.places.AutocompleteService | null>(null);
  const placesServiceRef = React.useRef<google.maps.places.PlacesService | null>(null);
  const geocoderRef = React.useRef<google.maps.Geocoder | null>(null);
  const mapsRef = React.useRef<GoogleMapsInstance | null>(null);

  React.useEffect(() => {
    let subscribed = true;

    loadGoogleMaps()
      .then((maps) => {
        if (!subscribed) return;
        mapsRef.current = maps;
        autocompleteRef.current = createAutocompleteService(maps);
        placesServiceRef.current = createPlacesService(maps);
        geocoderRef.current = new maps.maps.Geocoder();
        setMapsReady(true);
      })
      .catch((error) => {
        console.error('Failed to initialise Google Maps places services', error);
        if (subscribed) {
          setMapsError('Unable to connect to Google Maps. You can still enter addresses manually.');
        }
      });

    return () => {
      subscribed = false;
      autocompleteRef.current = null;
      placesServiceRef.current = null;
      geocoderRef.current = null;
      mapsRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    if (!mapsReady || !autocompleteRef.current) {
      return;
    }

    if (!query || (selected && selected.label === query)) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    const countries = readCountries(options?.countries);
    const componentRestrictions = countries.length
      ? countries.length === 1
        ? { country: countries[0] }
        : { country: countries }
      : undefined;

    autocompleteRef.current.getPlacePredictions(
      {
        input: query,
        types: ['geocode'],
        componentRestrictions,
      },
      (predictions, status) => {
        setLoading(false);

        if (status !== google.maps.places.PlacesServiceStatus.OK || !predictions) {
          setSuggestions([]);
          return;
        }

        setSuggestions(
          predictions
            .filter((prediction) => Boolean(prediction.place_id))
            .map((prediction) => ({
              description: prediction.description || '',
              placeId: prediction.place_id as string,
            }))
        );
      }
    );
  }, [mapsReady, options?.countries, query, selected]);

  const resolveSuggestion = React.useCallback(
    (suggestion: AddressSuggestion) => {
      if (!placesServiceRef.current && !geocoderRef.current) {
        setMapsError('Maps service not initialised yet.');
        return;
      }

      const selectAddress = (formattedAddress: string, location: google.maps.LatLng) => {
        setSelected({
          label: formattedAddress,
          latitude: location.lat(),
          longitude: location.lng(),
        });
        setQuery(formattedAddress);
        setSuggestions([]);
      };

      const fallbackGeocode = () => {
        if (!geocoderRef.current) return;
        geocoderRef.current.geocode({ placeId: suggestion.placeId }, (results, status) => {
          if (status === google.maps.GeocoderStatus.OK && results?.[0]?.geometry?.location) {
            selectAddress(results[0].formatted_address || suggestion.description, results[0].geometry.location);
          } else {
            setMapsError('Unable to resolve the selected address. Please refine your search.');
          }
        });
      };

      placesServiceRef.current?.getDetails(
        {
          placeId: suggestion.placeId,
          fields: ['geometry', 'formatted_address', 'name'],
        },
        (result, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && result?.geometry?.location) {
            selectAddress(result.formatted_address || result.name || suggestion.description, result.geometry.location);
          } else {
            fallbackGeocode();
          }
        }
      );
    },
    []
  );

  const reset = React.useCallback(() => {
    setQuery('');
    setSelected(null);
    setSuggestions([]);
  }, []);

  return {
    query,
    setQuery,
    selected,
    setSelected,
    suggestions,
    loading,
    mapsError,
    mapsReady,
    resolveSuggestion,
    reset,
  };
};

export type UseAddressSearchReturn = ReturnType<typeof useAddressSearch>;
