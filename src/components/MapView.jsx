import { useEffect, useRef, useState } from "react";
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
import StateNotice from "@/components/StateNotice";
import { MOSQUE_TYPE_MARKERS } from "@/lib/mapIcons";
import {
  getDistance,
  getMosqueTypeKey,
  hasCoordinates,
  USER_DEFAULT_LOCATION,
  NEARBY_RADIUS_KM,
} from "@/lib/mosqueData";

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

// إعادة ضبط أبعاد الخريطة عند ظهورها بعد إخفاء التبويب
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);
  return null;
}

// شكل العلامة وحجمها ولونها بحسب تصنيف المسجد
function buildIcon(mosque) {
  const marker = MOSQUE_TYPE_MARKERS[getMosqueTypeKey(mosque)] || MOSQUE_TYPE_MARKERS.small;
  const size = marker.size;
  const html = `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${marker.bg};border:3px solid ${marker.border};box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center">${marker.svg}</div>`;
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
  // متابعة فشل تحميل بلاطات الخريطة لعرض حالة "تعذر تحميل الخريطة"
  const [tileFailed, setTileFailed] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  const tileErrors = useRef(0);

  const handleTileError = () => {
    tileErrors.current += 1;
    if (tileErrors.current >= 3) setTileFailed(true);
  };

  const retryMap = () => {
    tileErrors.current = 0;
    setTileFailed(false);
    setMapKey((k) => k + 1);
  };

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
        key={mapKey}
        center={center}
        zoom={14}
        style={{ height, width: "100%", zIndex: 0 }}
        scrollWheelZoom
      >
        <Recenter center={center} zoom={14} />
        <AutoResize />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
          eventHandlers={{ tileerror: handleTileError }}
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

      {tileFailed && (
        <div className="absolute inset-0 z-[900] flex items-center justify-center bg-qibla-bg/95 p-4">
          <StateNotice
            state={navigator.onLine ? "map_error" : "offline"}
            onRetry={retryMap}
          />
        </div>
      )}

      {showLocationControls && getLocation && (
        <div className="absolute top-3 right-3 z-[800]">
          <MapLocationControls getLocation={getLocation} />
        </div>
      )}

      {hasUserLocation && nearby.length === 0 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[800] px-4 py-2 rounded-full bg-qibla-surface/95 shadow text-xs text-qibla-muted border border-gray-100 whitespace-nowrap">
          لا توجد مساجد مسجّلة ضمن {radiusKm} كم من موقعك
        </div>
      )}
    </div>
  );
}