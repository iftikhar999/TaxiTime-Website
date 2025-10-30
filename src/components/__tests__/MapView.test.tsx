import { render, screen, waitFor } from '@testing-library/react';
import MapView from '../MapView';

const MockMap = function () {
  this.setCenter = jest.fn();
  this.setZoom = jest.fn();
  this.fitBounds = jest.fn();
};

const MockMarker = function () {
  this.setMap = jest.fn();
};

const MockBounds = function () {
  this.extend = jest.fn();
};

jest.mock('../../lib/maps', () => {
  const loadGoogleMaps = jest.fn();
  return {
    __esModule: true,
    loadGoogleMaps,
    defaultMapOptions: {
      center: { lat: 0, lng: 0 },
      zoom: 12,
    },
  };
});

const { loadGoogleMaps } = jest.requireMock('../../lib/maps') as {
  loadGoogleMaps: jest.Mock;
};

beforeEach(() => {
  loadGoogleMaps.mockResolvedValue({
    maps: {
      Map: MockMap as unknown as any,
      Marker: MockMarker as unknown as any,
      LatLngBounds: MockBounds as unknown as any,
      places: {
        PlacesService: function () {
          return {};
        } as unknown as any,
        AutocompleteService: function () {
          return {};
        } as unknown as any,
      },
      Geocoder: function () {
        return {};
      } as unknown as any,
    },
  });
});

describe('MapView', () => {
  it('renders the map container', () => {
    render(<MapView markers={[]} />);
    expect(screen.getByTestId('map-view')).toBeInTheDocument();
  });

  it('invokes the Google Maps loader', async () => {
    render(<MapView markers={[]} />);
    await waitFor(() => {
      expect(loadGoogleMaps).toHaveBeenCalled();
    });
  });
});
