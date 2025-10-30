"use client";

import React from "react";
import { io, Socket } from "socket.io-client";
import MapView, { MapMarker } from "../../components/MapView";
import { siteConfig } from "../../config/site";
import { publicApi } from "../../lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";
const SOCKET_BASE = API_BASE.replace(/\/?api$/, "");

interface DriverLocationUpdate {
  latitude: number;
  longitude: number;
  speed?: number;
  timestamp?: string;
}

const TrackPage = () => {
  const [jobId, setJobId] = React.useState("");
  const [lookupLoading, setLookupLoading] = React.useState(false);
  const [jobData, setJobData] = React.useState<any>(null);
  const [driverLocation, setDriverLocation] =
    React.useState<DriverLocationUpdate | null>(null);
  const socketRef = React.useRef<Socket | null>(null);

  React.useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const connectSocket = (jobIdentifier: string) => {
    socketRef.current?.disconnect();
    const socket = io(`${SOCKET_BASE}/customer`, {
      transports: ["websocket"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("trackJob", jobIdentifier);
    });

    socket.on("driverLocationUpdate", (payload: any) => {
      if (payload.jobId === jobIdentifier || payload.jobId === jobData?.jobId) {
        setDriverLocation({
          latitude: payload.location.latitude,
          longitude: payload.location.longitude,
          speed: payload.location.speed,
          timestamp: payload.location.timestamp,
        });
      }
    });

    socket.on("jobStatusUpdate", (payload: any) => {
      if (payload.jobId === jobIdentifier) {
        setJobData((prev: any) => ({ ...prev, status: payload.status }));
      }
    });
  };

  const handleLookup = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!jobId) return;

    try {
      setLookupLoading(true);
      const response = await publicApi.getJobStatus(jobId.trim());
      setJobData(response.data);
      setDriverLocation(null);
      connectSocket(response.data.jobId);
    } catch (error: any) {
      alert(error.message || "Failed to fetch job status");
      setJobData(null);
      socketRef.current?.disconnect();
    } finally {
      setLookupLoading(false);
    }
  };

  const markers: MapMarker[] = React.useMemo(() => {
    if (!driverLocation) {
      return [];
    }

    return [
      {
        position: {
          lat: driverLocation.latitude,
          lng: driverLocation.longitude,
        },
        title: "Driver location",
      },
    ];
  }, [driverLocation]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-3xl px-4">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900">Track your ride</h1>
          <p className="mt-2 text-gray-600">
            Enter your booking ID to see live job status and driver location
            powered by Google Maps.
          </p>
        </div>

        <form onSubmit={handleLookup} className="card-lg mb-8">
          <label className="form-label">Booking ID</label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={jobId}
              onChange={(event) => setJobId(event.target.value)}
              className="input flex-1"
              placeholder="e.g. JOB_20241010_ABC123"
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={lookupLoading}
            >
              {lookupLoading ? "Loading..." : "Track Ride"}
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            You can find the booking ID in your confirmation message or the
            booking success screen.
          </p>
        </form>

        {!jobData ? (
          <div className="text-center text-sm text-gray-500">
            Enter your booking reference above to load tracking information.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Ride status
              </h2>
              <div className="grid grid-cols-1 gap-4 text-sm text-gray-600 sm:grid-cols-2">
                <div>
                  <p className="text-gray-500">Job ID</p>
                  <p className="font-semibold text-gray-900">{jobData.jobId}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <p className="font-semibold text-gray-900">
                    {jobData.status}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Driver</p>
                  <p className="font-semibold text-gray-900">
                    {jobData.driver
                      ? `${jobData.driver.firstName} ${jobData.driver.lastName}`
                      : "Assigning..."}
                  </p>
                  {jobData.driver?.phone && (
                    <p className="text-xs text-gray-500">
                      {jobData.driver.phone}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-gray-500">Pickup</p>
                  <p className="text-sm text-gray-900">
                    {jobData.trip?.pickup?.address || "Pending"}
                  </p>
                </div>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Driver location
              </h2>
              {driverLocation ? (
                <>
                  <MapView
                    markers={markers}
                    center={siteConfig.map.defaultCenter}
                    zoom={siteConfig.map.defaultZoom}
                  />
                  <div className="text-sm text-gray-600">
                    <p>
                      Lat: {driverLocation.latitude.toFixed(5)} · Lng:{" "}
                      {driverLocation.longitude.toFixed(5)}
                    </p>
                    {driverLocation.speed !== undefined && (
                      <p>Speed: {driverLocation.speed.toFixed(1)} km/h</p>
                    )}
                    {driverLocation.timestamp && (
                      <p className="text-xs text-gray-400">
                        Updated at{" "}
                        {new Date(
                          driverLocation.timestamp
                        ).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  Waiting for driver location updates...
                </p>
              )}
              <p className="text-xs text-gray-400">
                Map defaults to company HQ ({siteConfig.company.address}) until
                live telemetry arrives.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackPage;
