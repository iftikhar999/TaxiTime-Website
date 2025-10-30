'use client';

import React from 'react';
import { loadGoogleMaps, defaultMapOptions } from '../lib/maps';

type GoogleMapsInstance = typeof google;

export interface MapMarker {
  position: google.maps.LatLngLiteral;
  title?: string;
  icon?: google.maps.Symbol | string;
}

interface MapViewProps {
  markers?: MapMarker[];
  center?: google.maps.LatLngLiteral;
  zoom?: number;
  className?: string;
  onMapReady?: (map: google.maps.Map) => void;
}

const MapView: React.FC<MapViewProps> = ({
  markers = [],
  center,
  zoom,
  className,
  onMapReady,
}) => {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<google.maps.Map | null>(null);
  const markerInstances = React.useRef<google.maps.Marker[]>([]);
  const mapsRef = React.useRef<GoogleMapsInstance | null>(null);

  const clearMarkers = React.useCallback(() => {
    markerInstances.current.forEach((marker) => marker.setMap(null));
    markerInstances.current = [];
  }, []);

  const renderMarkers = React.useCallback(
    (maps: GoogleMapsInstance, map: google.maps.Map, markerData: MapMarker[]) => {
      const mapsNamespace = maps.maps;
      clearMarkers();

      if (!markerData.length) {
        map.setCenter(center ?? defaultMapOptions.center);
        map.setZoom(zoom ?? defaultMapOptions.zoom ?? 12);
        return;
      }

      markerInstances.current = markerData.map((markerInfo) =>
        new mapsNamespace.Marker({
          map,
          position: markerInfo.position,
          title: markerInfo.title,
          icon: markerInfo.icon,
        })
      );

      if (markerData.length === 1) {
        map.setCenter(markerData[0].position);
        map.setZoom(zoom ?? 14);
      } else {
        const bounds = new mapsNamespace.LatLngBounds();
        markerData.forEach((marker) => bounds.extend(marker.position));
        map.fitBounds(bounds, 80);
      }
    },
    [center, clearMarkers, zoom]
  );

  React.useEffect(() => {
    let isMounted = true;

    loadGoogleMaps()
      .then((maps) => {
        if (!isMounted || !containerRef.current) {
          return;
        }

        mapsRef.current = maps;
        const mapsNamespace = maps.maps;
        const map = new mapsNamespace.Map(containerRef.current, {
          ...defaultMapOptions,
          center: center ?? defaultMapOptions.center,
          zoom: zoom ?? defaultMapOptions.zoom ?? 12,
        });
        mapRef.current = map;

        renderMarkers(maps, map, markers);
        onMapReady?.(map);
      })
      .catch((error) => {
        console.error('Failed to load Google Maps', error);
      });

    return () => {
      isMounted = false;
      clearMarkers();
      mapRef.current = null;
      mapsRef.current = null;
    };
  }, [center, markers, onMapReady, renderMarkers, zoom, clearMarkers]);

  React.useEffect(() => {
    const maps = mapsRef.current;
    const map = mapRef.current;

    if (!maps || !map) {
      return;
    }

    renderMarkers(maps, map, markers);
  }, [markers, renderMarkers]);

  return (
    <div
      data-testid="map-view"
      ref={containerRef}
      className={
        className ||
        'h-64 w-full rounded-2xl border border-gray-200 shadow-sm overflow-hidden'
      }
    />
  );
};

export default MapView;
