import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getStatus, getTotalCapacity, USER_DEFAULT_LOCATION } from "@/lib/mosqueData";

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function MapView({ userLocation, mosques = [], onSelectMosque, height = "100%" }) {
  const hasUserLocation =
    typeof userLocation?.lat === "number" && typeof userLocation?.lng === "number";
  const center = hasUserLocation
    ? [userLocation.lat, userLocation.lng]
    : [USER_DEFAULT_LOCATION.lat, USER_DEFAULT_LOCATION.lng];
  const located = mosques.filter(
    (m) => typeof m.latitude === "number" && typeof m.longitude === "number"
  );

  return (
    <MapContainer
      center={center}
      zoom={14}
      style={{ height, width: "100%", zIndex: 0 }}
      scrollWheelZoom
    >
      <Recenter center={center} zoom={14} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap"
      />
      {hasUserLocation && (
        <CircleMarker
          center={center}
          radius={10}
          pathOptions={{
            color: "#0D3B2E",
            fillColor: "#135D48",
            fillOpacity: 0.7,
            weight: 3,
          }}
        >
          <Popup>موقعك الحالي</Popup>
        </CircleMarker>
      )}
      {located.map((m) => {
        const status = getStatus(m);
        const total = getTotalCapacity(m);
        const icon = L.divIcon({
          className: "mosque-pin",
          html: `<div style="width:22px;height:22px;border-radius:50%;background:${status.color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35)"></div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });
        return (
          <Marker
            key={m.id}
            position={[m.latitude, m.longitude]}
            icon={icon}
            eventHandlers={{ click: () => onSelectMosque?.(m) }}
          >
            <Popup>
              <div
                style={{
                  fontFamily: "Tajawal, sans-serif",
                  textAlign: "right",
                  direction: "rtl",
                }}
              >
                <strong style={{ color: "#0D3B2E", fontSize: "14px" }}>{m.name}</strong>
                <br />
                <span style={{ color: status.color, fontWeight: "bold" }}>
                  {status.label}
                </span>
                <br />
                <span style={{ fontSize: "12px", color: "#5A6B65" }}>
                  {m.capacity_current || 0} / {total} مصلٍ
                </span>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}