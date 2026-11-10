import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  CircleMarker,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import MosqueMapPopup from "@/components/MosqueMapPopup";
import MapLocationControls from "@/components/MapLocationControls";
import {
  getStatus,
  getDistance,
  getMosqueTypeKey,
  hasCoordinates,
  USER_DEFAULT_LOCATION,
  NEARBY_RADIUS_KM,
} from "@/lib/mosqueData";

// رمز الجامع (قبة ومنارتان)
const JAMI_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c-1.4 1.2-2.1 2.4-2.1 3.5h4.2c0-1.1-.7-2.3-2.1-3.5Z"/><path d="M7 20.5v-6.5a5 5 0 0 1 10 0v6.5"/><path d="M4.5 20.5V9.5"/><path d="M19.5 20.5V9.5"/><path d="M2.5 20.5h19"/></svg>`;

// رمز المسجد الصغير (قبة واحدة)
const SMALL_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c-1.1 1-1.7 2-1.7 3.1h3.4C13.7 6 13.1 5 12 4Z"/><path d="M7.5 20.5v-5a4.5 4.5 0 0 1 9 0v5"/><path d="M4 20.5h16"/></svg>`;

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

function buildIcon(mosque) {
  const isJami = getMosqueTypeKey(mosque) === "jami";
  const size = isJami ? 34 : 28;
  const html = `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${getStatus(mosque).color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center">${
    isJami ? JAMI_SVG : SMALL_SVG
  }</div>`;
  return L.divIcon({
    className: "mosque-pin",
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export default function MapView({
  userLocation,
  mosques = [],
  height = "100%",
  radiusKm = NEARBY_RADIUS_KM,
  showLocationControls = false,
  getLocation,
}) {
  const hasUserLocation =
    typeof userLocation?.lat === "number" && typeof userLocation?.lng === "number";
  const center = hasUserLocation
    ? [userLocation.lat, userLocation.lng]
    : [USER_DEFAULT_LOCATION.lat, USER_DEFAULT_LOCATION.lng];

  const withCoords = mosques.filter(hasCoordinates);
  const nearby = hasUserLocation
    ? withCoords.filter((m) => {
        const d = getDistance(center[0], center[1], m.latitude, m.longitude);
        return d !== null && d <= radiusKm;
      })
    : withCoords;

  return (
    <div className="relative w-full h-full">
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
          <>
            {/* نطاق المساجد القريبة */}
            <Circle
              center={center}
              radius={radiusKm * 1000}
              pathOptions={{ color: "#C5A059", weight: 1, fillColor: "#C5A059", fillOpacity: 0.05 }}
            />
            {/* موقع المستخدم */}
            <CircleMarker
              center={center}
              radius={9}
              pathOptions={{ color: "#FFFFFF", weight: 3, fillColor: "#0D3B2E", fillOpacity: 1 }}
            >
              <Popup>موقعك الحالي</Popup>
            </CircleMarker>
          </>
        )}

        {nearby.map((m) => (
          <Marker key={m.id} position={[m.latitude, m.longitude]} icon={buildIcon(m)}>
            <Popup minWidth={220}>
              <MosqueMapPopup
                mosque={m}
                distance={
                  hasUserLocation
                    ? getDistance(center[0], center[1], m.latitude, m.longitude)
                    : null
                }
              />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {showLocationControls && getLocation && (
        <div className="absolute top-3 right-3 z-[800]">
          <MapLocationControls getLocation={getLocation} />
        </div>
      )}

      {hasUserLocation && nearby.length === 0 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[800] px-4 py-2 rounded-full bg-white/95 shadow text-xs text-qibla-muted border border-gray-100 whitespace-nowrap">
          لا توجد مساجد مسجّلة ضمن {radiusKm} كم من موقعك
        </div>
      )}
    </div>
  );
}