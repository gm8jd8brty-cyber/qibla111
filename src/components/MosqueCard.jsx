import { Link } from "react-router-dom";
import { MapPin, Heart } from "lucide-react";
import { getStatus, getDistance, getTotalCapacity, getMosqueTypeMarker } from "@/lib/mosqueData";
import ServiceBadges from "./ServiceBadges";
import CapacityBar from "./CapacityBar";
import { useSavedMosques } from "@/hooks/useSavedMosques";

export default function MosqueCard({ mosque, userLocation, compact = false }) {
  const status = getStatus(mosque);
  const type = getMosqueTypeMarker(mosque);
  const totalCapacity = getTotalCapacity(mosque);
  const distance = userLocation
    ? getDistance(userLocation.lat, userLocation.lng, mosque.latitude, mosque.longitude)
    : null;
  const { isSaved, toggle } = useSavedMosques();
  const saved = isSaved(mosque.id);

  return (
    <div className="bg-qibla-surface rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-2">
        <Link to={`/mosque/${mosque.id}`} className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-qibla-primary font-amiri leading-tight">
            {mosque.name}
          </h3>
          <span
            className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold border"
            style={{ backgroundColor: type.bg, color: type.text, borderColor: type.border }}
          >
            {type.label}
          </span>
          <div className="flex items-center gap-1 text-sm text-qibla-muted mt-1">
            <MapPin size={14} className="shrink-0" />
            <span className="truncate select-text">{mosque.address || "غير محدد"}</span>
            {distance !== null && (
              <>
                <span className="text-qibla-gold">•</span>
                <span>{distance.toFixed(1)} كم</span>
              </>
            )}
          </div>
        </Link>
        <div className="flex flex-col items-end gap-2">
          <span
            className="px-2.5 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap"
            style={{ backgroundColor: status.color }}
          >
            {status.label}
          </span>
          <button
            onClick={() => toggle(mosque.id)}
            className="w-11 h-11 rounded-full flex items-center justify-center active:bg-qibla-bg"
            aria-label={saved ? "إزالة من المحفوظات" : "حفظ المسجد"}
          >
            <Heart
              size={20}
              className={saved ? "fill-qibla-gold text-qibla-gold" : "text-gray-300"}
            />
          </button>
        </div>
      </div>

      {totalCapacity > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-xs text-qibla-muted mb-1.5">
            <span>الطاقة: {totalCapacity.toLocaleString("en-US")} مصلٍ</span>
            <span>الحالي: ~{(mosque.capacity_current || 0).toLocaleString("en-US")}</span>
          </div>
          <CapacityBar ratio={status.ratio} color={status.color} />
          <div className="text-xs text-qibla-muted mt-1.5">
            نسبة الازدحام: {Math.round(status.ratio * 100)}%
          </div>
        </div>
      )}

      {!compact && <ServiceBadges mosque={mosque} />}
    </div>
  );
}