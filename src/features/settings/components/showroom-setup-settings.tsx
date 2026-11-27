/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useConfig } from "../hooks/use-config";
import { useUpdateGeofence } from "../hooks/use-update-geofence";
import { MapPin, Locate, Save, Loader2, Compass } from "lucide-react";
import { toast } from "sonner";

const DEFAULT_LAT = 10.0261;
const DEFAULT_LNG = 76.3125;
const DEFAULT_RADIUS = 120;

const ShowroomGeofenceMapInner = dynamic(
  () => import("./showroom-geofence-map-inner"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full animate-pulse flex-col items-center justify-center gap-2 rounded-xl border border-line bg-inset text-xs font-medium text-ink-muted">
        <Compass className="size-5 animate-spin text-accent" />
        <span>Loading map…</span>
      </div>
    ),
  }
);

export function ShowroomSetupSettings() {
  const { data: config, isLoading: isConfigLoading } = useConfig();
  const updateGeofenceMutation = useUpdateGeofence();

  const [lat, setLat] = useState<number>(DEFAULT_LAT);
  const [lng, setLng] = useState<number>(DEFAULT_LNG);
  const [radiusMeters, setRadiusMeters] = useState<number>(DEFAULT_RADIUS);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  useEffect(() => {
    if (config) {
      if (config.latitude !== null && config.longitude !== null) {
        setLat(config.latitude);
        setLng(config.longitude);
      }
      if (config.geofence_radius_meters) {
        setRadiusMeters(config.geofence_radius_meters);
      }
    }
  }, [config]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const newLat = Number(position.coords.latitude.toFixed(7));
        const newLng = Number(position.coords.longitude.toFixed(7));
        setLat(newLat);
        setLng(newLng);
        toast.success("Updated coordinates to your current location");
      },
      (error) => {
        setIsLocating(false);
        let errorMsg = "Unable to retrieve device location";
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = "Location permission denied by browser";
        }
        toast.error(errorMsg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSaveGeofence = () => {
    updateGeofenceMutation.mutate({
      latitude: lat,
      longitude: lng,
      geofence_radius_meters: radiusMeters,
    });
  };

  if (isConfigLoading) {
    return (
      <div className="w-full animate-pulse space-y-5 font-sans">
        <div className="h-[520px] rounded-2xl border border-line bg-canvas" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 font-sans select-none">
      <section className="space-y-5 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink">
              <MapPin className="size-4.5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="font-heading text-base font-bold tracking-tight text-ink">
                Showroom geofence
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Drag the pin or use GPS to set the allowed attendance check-in area.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
            className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-focus disabled:opacity-50 sm:self-auto"
          >
            {isLocating ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Locate className="size-3.5 text-accent" />
            )}
            <span>Use current location</span>
          </button>
        </div>

        {/* Interactive Leaflet Map */}
        <ShowroomGeofenceMapInner
          lat={lat}
          lng={lng}
          radiusMeters={radiusMeters}
          onPositionChange={(newLat, newLng) => {
            setLat(newLat);
            setLng(newLng);
          }}
        />

        {/* Coordinates & Radius Controls */}
        <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
              className="h-10 w-full rounded-xl border border-line bg-card px-3.5 font-mono text-xs font-semibold text-ink transition-colors focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-light"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
              className="h-10 w-full rounded-xl border border-line bg-card px-3.5 font-mono text-xs font-semibold text-ink transition-colors focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-light"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              <span>Radius</span>
              <span className="font-bold text-accent">{radiusMeters}m</span>
            </div>
            <div className="flex h-10 items-center gap-2.5">
              <input
                type="range"
                min="10"
                max="2000"
                step="5"
                value={radiusMeters}
                onChange={(e) =>
                  setRadiusMeters(parseInt(e.target.value, 10) || 120)
                }
                className="h-1.5 w-full cursor-pointer rounded-full bg-inset accent-accent"
              />
              <input
                type="number"
                min="10"
                max="2000"
                value={radiusMeters}
                onChange={(e) =>
                  setRadiusMeters(
                    Math.min(
                      2000,
                      Math.max(10, parseInt(e.target.value, 10) || 10)
                    )
                  )
                }
                className="h-10 w-20 shrink-0 rounded-xl border border-line bg-card px-2.5 text-center font-mono text-xs font-semibold text-ink transition-colors focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-light"
              />
            </div>
          </div>
        </div>

        {/* Save Row */}
        <div className="flex items-center justify-end border-t border-line pt-4">
          <button
            type="button"
            onClick={handleSaveGeofence}
            disabled={updateGeofenceMutation.isPending}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
          >
            {updateGeofenceMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            <span>Save geofence</span>
          </button>
        </div>
      </section>
    </div>
  );
}
