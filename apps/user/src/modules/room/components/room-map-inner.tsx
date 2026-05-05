"use client";

import React from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "@/lib/utils";

const MarkerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapEvents({
  onClick,
}: {
  onClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ target }: { target: [number, number] | null }) {
  const map = useMap();
  React.useEffect(() => {
    if (!target) return;
    map.setView(target, Math.max(map.getZoom(), 15), { animate: true });
  }, [target?.[0], target?.[1], map]);
  return null;
}

export type RoomMapInnerProps = {
  className?: string;
  center: [number, number];
  marker: { lat: number; lng: number } | null;
  onPick: (lat: number, lng: number) => void;
  zoom?: number;
};

export function RoomMapInner({ className, center, marker, onPick, zoom = 15 }: RoomMapInnerProps) {
  return (
    <div className={cn("relative z-0 min-h-[14rem] w-full overflow-hidden rounded-2xl border border-border md:min-h-[18rem]", className)}>
      <MapContainer center={center} zoom={zoom} className="h-full min-h-[14rem] w-full md:min-h-[18rem]" scrollWheelZoom>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapEvents onClick={onPick} />
        <Recenter target={marker ? [marker.lat, marker.lng] : null} />
        {marker && (
          <Marker position={[marker.lat, marker.lng]} icon={MarkerIcon} />
        )}
      </MapContainer>
    </div>
  );
}
