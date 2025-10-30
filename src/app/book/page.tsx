"use client";

import React from "react";
import MapView, { MapMarker } from "../../components/MapView";
import { siteConfig } from "../../config/site";
import { publicApi } from "../../lib/api";
import {
  createAutocompleteService,
  createPlacesService,
  loadGoogleMaps,
} from "../../lib/maps";

/// <reference types="google.maps" />

interface AddressSelection {
  label: string;
  latitude: number;
  longitude: number;
}

interface AddressSuggestion {
  description: string;
  placeId: string;
}

const useAddressSearch = () => {
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<AddressSelection | null>(null);
  const [suggestions, setSuggestions] = React.useState<AddressSuggestion[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [mapsError, setMapsError] = React.useState<string | null>(null);
  const [mapsReady, setMapsReady] = React.useState(false);

  const autocompleteRef =
    React.useRef<google.maps.places.AutocompleteService | null>(null);
  const placesServiceRef =
    React.useRef<google.maps.places.PlacesService | null>(null);
  const geocoderRef = React.useRef<google.maps.Geocoder | null>(null);
  const mapsRef = React.useRef<typeof google | null>(null);

  React.useEffect(() => {
    let active = true;

    loadGoogleMaps()
      .then((maps) => {
        if (!active) return;
        mapsRef.current = maps;
        autocompleteRef.current = createAutocompleteService(maps);
        placesServiceRef.current = createPlacesService(maps);
        geocoderRef.current = new maps.maps.Geocoder();
        setMapsReady(true);
      })
      .catch((error) => {
        console.error(
          "Failed to initialise Google Maps places services",
          error
        );
        setMapsError(
          "Unable to connect to Google Maps. You can still enter addresses manually."
        );
      });

    return () => {
      active = false;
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
    const componentRestrictions = (() => {
      const restriction = process.env.NEXT_PUBLIC_MAP_COUNTRY;
      if (!restriction) return undefined;
      const countries = restriction
        .split(",")
        .map((code) => code.trim())
        .filter(Boolean);
      if (!countries.length) return undefined;
      return countries.length === 1
        ? { country: countries[0] }
        : { country: countries as string[] };
    })();

    autocompleteRef.current.getPlacePredictions(
      {
        input: query,
        types: ["geocode"],
        componentRestrictions,
      },
      (predictions, status) => {
        setLoading(false);

        if (
          status !== google.maps.places.PlacesServiceStatus.OK ||
          !predictions
        ) {
          setSuggestions([]);
          return;
        }

        setSuggestions(
          predictions
            .filter((prediction) => Boolean(prediction.place_id))
            .map((prediction) => ({
              description: prediction.description || "",
              placeId: prediction.place_id as string,
            }))
        );
      }
    );
  }, [mapsReady, query, selected]);

  const resolveSuggestion = React.useCallback(
    (suggestion: AddressSuggestion) => {
      if (!placesServiceRef.current && !geocoderRef.current) {
        setMapsError("Maps service not initialised yet.");
        return;
      }

      const setSelection = (
        formattedAddress: string,
        location: google.maps.LatLng
      ) => {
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
        geocoderRef.current.geocode(
          { placeId: suggestion.placeId },
          (results, status) => {
            if (
              status === google.maps.GeocoderStatus.OK &&
              results?.[0]?.geometry?.location
            ) {
              setSelection(
                results[0].formatted_address || suggestion.description,
                results[0].geometry.location
              );
            } else {
              setMapsError(
                "Unable to resolve the selected address. Please refine your search."
              );
            }
          }
        );
      };

      placesServiceRef.current?.getDetails(
        {
          placeId: suggestion.placeId,
          fields: ["geometry", "formatted_address", "name"],
        },
        (result, status) => {
          if (
            status === google.maps.places.PlacesServiceStatus.OK &&
            result?.geometry?.location
          ) {
            setSelection(
              result.formatted_address || result.name || suggestion.description,
              result.geometry.location
            );
          } else {
            fallbackGeocode();
          }
        }
      );
    },
    []
  );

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
    reset: () => {
      setQuery("");
      setSelected(null);
      setSuggestions([]);
    },
  };
};

const AddressField: React.FC<{
  label: string;
  search: ReturnType<typeof useAddressSearch>;
}> = ({ label, search }) => (
  <div className="relative">
    <label className="form-label">{label}</label>
    <input
      type="text"
      className="input"
      value={search.query}
      onChange={(event) => {
        search.setQuery(event.target.value);
        if (search.selected && event.target.value !== search.selected.label) {
          search.setSelected(null);
        }
      }}
      placeholder="Start typing an address"
    />
    {search.loading && (
      <div className="absolute right-3 top-11 text-xs text-gray-400">
        Searching...
      </div>
    )}
    {search.suggestions.length > 0 && (
      <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
        {search.suggestions.map((suggestion) => (
          <li
            key={suggestion.placeId}
            className="cursor-pointer px-3 py-2 text-sm text-gray-700 hover:bg-primary-50"
            onClick={() => search.resolveSuggestion(suggestion)}
          >
            {suggestion.description}
          </li>
        ))}
      </ul>
    )}
    {search.mapsError && (
      <p className="mt-2 text-xs text-danger-600">{search.mapsError}</p>
    )}
    {search.selected && (
      <p className="mt-1 text-xs text-gray-500">
        Lat: {search.selected.latitude.toFixed(5)} · Lng:{" "}
        {search.selected.longitude.toFixed(5)}
      </p>
    )}
  </div>
);

const vehicleOptions = [
  { label: "Standard", value: "SEDAN" },
  { label: "Premium", value: "SUV" },
  { label: "Van / XL", value: "VAN" },
];

const BookPage = () => {
  const pickupSearch = useAddressSearch();
  const dropoffSearch = useAddressSearch();

  const [rideDetails, setRideDetails] = React.useState({
    datetime: "",
    vehicleType: "SEDAN",
    companyId: "",
    passengerName: "",
    passengerEmail: "",
    passengerPhone: "",
  });

  const [estimate, setEstimate] = React.useState<any>(null);
  const [bookingResult, setBookingResult] = React.useState<any>(null);
  const [estimating, setEstimating] = React.useState(false);
  const [booking, setBooking] = React.useState(false);

  const markers = React.useMemo<MapMarker[]>(() => {
    const result: MapMarker[] = [];
    if (pickupSearch.selected) {
      result.push({
        position: {
          lat: pickupSearch.selected.latitude,
          lng: pickupSearch.selected.longitude,
        },
        title: "Pickup",
      });
    }
    if (dropoffSearch.selected) {
      result.push({
        position: {
          lat: dropoffSearch.selected.latitude,
          lng: dropoffSearch.selected.longitude,
        },
        title: "Drop-off",
      });
    }
    return result;
  }, [pickupSearch.selected, dropoffSearch.selected]);

  const handleEstimate = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!pickupSearch.selected || !dropoffSearch.selected) {
      alert("Select pickup and drop-off addresses");
      return;
    }

    try {
      setEstimating(true);
      setEstimate(null);
      const response = await publicApi.estimateRide({
        companyId:
          siteConfig.booking.allowCompanySelection && rideDetails.companyId
            ? rideDetails.companyId
            : undefined,
        pickupLatitude: pickupSearch.selected.latitude,
        pickupLongitude: pickupSearch.selected.longitude,
        dropoffLatitude: dropoffSearch.selected.latitude,
        dropoffLongitude: dropoffSearch.selected.longitude,
        vehicleType: rideDetails.vehicleType,
        jobType: "TAXI",
        scheduledTime: rideDetails.datetime || undefined,
      });

      setEstimate(response.data);
    } catch (error: any) {
      alert(error.message || "Failed to calculate estimate");
    } finally {
      setEstimating(false);
    }
  };

  const handleBooking = async () => {
    if (!estimate) {
      alert("Request an estimate first");
      return;
    }
    if (!pickupSearch.selected || !dropoffSearch.selected) {
      alert("Missing pickup or drop-off coordinates");
      return;
    }
    if (!rideDetails.passengerEmail && !rideDetails.passengerPhone) {
      alert("Provide passenger email or phone so we can contact you");
      return;
    }

    try {
      setBooking(true);
      const response = await publicApi.createPublicJob({
        companyId:
          siteConfig.booking.allowCompanySelection && rideDetails.companyId
            ? rideDetails.companyId
            : undefined,
        jobType: "TAXI",
        pickupAddress: pickupSearch.selected.label,
        pickupLatitude: pickupSearch.selected.latitude,
        pickupLongitude: pickupSearch.selected.longitude,
        dropoffAddress: dropoffSearch.selected.label,
        dropoffLatitude: dropoffSearch.selected.latitude,
        dropoffLongitude: dropoffSearch.selected.longitude,
        vehicleType: rideDetails.vehicleType,
        scheduledTime: rideDetails.datetime || null,
        paymentMethod: "CARD",
        specialRequests: "",
        customer: {
          firstName: rideDetails.passengerName.split(" ")[0] || "Guest",
          lastName:
            rideDetails.passengerName.split(" ").slice(1).join(" ") || "Rider",
          email: rideDetails.passengerEmail,
          phone: rideDetails.passengerPhone,
        },
      });
      setBookingResult(response.data);
    } catch (error: any) {
      alert(error.message || "Failed to create booking");
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Book a Ride</h1>
          <p className="text-gray-600">
            Instant pricing, transparent fares, and professional drivers powered
            by A&amp;B Taxi.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card-lg">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Trip Details
            </h2>
            <form className="space-y-6" onSubmit={handleEstimate}>
              <AddressField label="Pickup Address" search={pickupSearch} />
              <AddressField label="Drop-off Address" search={dropoffSearch} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Pickup Time</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={rideDetails.datetime}
                    onChange={(event) =>
                      setRideDetails((prev) => ({
                        ...prev,
                        datetime: event.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="form-label">Vehicle Type</label>
                  <select
                    className="input"
                    value={rideDetails.vehicleType}
                    onChange={(event) =>
                      setRideDetails((prev) => ({
                        ...prev,
                        vehicleType: event.target.value,
                      }))
                    }
                  >
                    {vehicleOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {siteConfig.booking.allowCompanySelection && (
                <div>
                  <label className="form-label">Company ID (optional)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Leave blank to use default operator"
                    value={rideDetails.companyId}
                    onChange={(event) =>
                      setRideDetails((prev) => ({
                        ...prev,
                        companyId: event.target.value,
                      }))
                    }
                  />
                </div>
              )}

              <div className="border-t border-gray-200 pt-4 space-y-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  Passenger
                </h3>
                <input
                  type="text"
                  className="input"
                  placeholder="Full name"
                  value={rideDetails.passengerName}
                  onChange={(event) =>
                    setRideDetails((prev) => ({
                      ...prev,
                      passengerName: event.target.value,
                    }))
                  }
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="email"
                    className="input"
                    placeholder="Email"
                    value={rideDetails.passengerEmail}
                    onChange={(event) =>
                      setRideDetails((prev) => ({
                        ...prev,
                        passengerEmail: event.target.value,
                      }))
                    }
                  />
                  <input
                    type="tel"
                    className="input"
                    placeholder="Phone"
                    value={rideDetails.passengerPhone}
                    onChange={(event) =>
                      setRideDetails((prev) => ({
                        ...prev,
                        passengerPhone: event.target.value,
                      }))
                    }
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Provide at least one contact method so our dispatch team can
                  reach you.
                </p>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={estimating}
              >
                {estimating ? "Calculating..." : "Get Price Estimate"}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Trip Preview
              </h2>
              <MapView
                markers={markers}
                center={siteConfig.map.defaultCenter}
                zoom={siteConfig.map.defaultZoom}
              />
              <p className="mt-3 text-xs text-gray-500">
                Map preview uses Google Maps. Configure
                `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to enable.
              </p>
            </div>

            <div className="card space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Estimate</h2>
              {!estimate ? (
                <p className="text-sm text-gray-500">
                  Fill in trip details to see an instant fare estimate backed by
                  live tariffs.
                </p>
              ) : (
                <>
                  <div>
                    <p className="text-sm text-gray-500">Estimated Fare</p>
                    <p className="text-3xl font-semibold text-gray-900">
                      ${estimate.finalPrice.toFixed(2)}{" "}
                      <span className="text-base text-gray-500">
                        {estimate.currency}
                      </span>
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <p className="font-medium text-gray-800">Distance</p>
                      <p>{estimate.distance.toFixed(2)} km</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">ETA</p>
                      <p>{estimate.estimatedTime} mins</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">Subtotal</p>
                      <p>${estimate.subtotal.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">
                        Taxes &amp; Fees
                      </p>
                      <p>
                        ${(estimate.taxes + estimate.serviceFee).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleBooking}
                    className="btn-success w-full"
                    disabled={booking}
                  >
                    {booking ? "Confirming..." : "Confirm &amp; Book Ride"}
                  </button>
                </>
              )}
            </div>

            {bookingResult && (
              <div className="card border-success-200 bg-success-50">
                <h2 className="text-lg font-semibold text-success-900 mb-1">
                  Booking Confirmed
                </h2>
                <p className="text-sm text-success-800 mb-2">
                  Thank you! Your booking details:
                </p>
                <ul className="text-sm text-success-800 space-y-1">
                  <li>
                    <span className="font-medium">Job ID:</span>{" "}
                    {bookingResult.job.jobId}
                  </li>
                  <li>
                    <span className="font-medium">Status:</span>{" "}
                    {bookingResult.job.status}
                  </li>
                  <li>
                    <span className="font-medium">Company:</span>{" "}
                    {bookingResult.job.company?.brandName ||
                      bookingResult.job.companyId}
                  </li>
                </ul>
                <p className="mt-3 text-xs text-success-900">
                  Track your ride anytime with the code above at{" "}
                  <span className="font-semibold">/track</span>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookPage;
