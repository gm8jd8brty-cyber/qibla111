import { Link } from "react-router-dom";
import { MapPin, Heart } from "lucide-react";
import { getStatus, getDistance } from "@/lib/mosqueData";
import ServiceBadges from "./ServiceBadges";
import StarRating from "./StarRating";
import CapacityBar from "./CapacityBar";
import { useSavedMosques } from "@/hooks/useSavedMosques";

export default function MosqueCard({ mosque, userLocation, compact = false }) {
  const status = getStatus(mosque);
  const distance = userLocation
    ? getDistance(userLocation.lat, userLocation.lng, mosque.lat, mosque.lng)
    : null;
  const { isSaved, toggle } = useSavedMosques();
  const saved = isSaved(mosque.id);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-2">
        <Link to={`/mosque/${mosque.id}`} className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-qibla-primary font-amiri leading-tight">
            {mosque.name}
          </h3>
          <div className="flex items-center gap-1 text-sm text-qibla-muted mt-1">
            <MapPin size={14} className="shrink-0" />
            <span>{mosque.area}</span>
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
            className="p-1"
            aria-label={saved ? "إزالة من المحفوظات" : "حفظ المسجد"}
          >
            <Heart
              size={20}
              className={saved ? "fill-qibla-gold text-qibla-gold" : "text-gray-300"}
            />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StarRating value={mosque.rating} size={16} />
        <span className="text-sm font-medium text-qibla-muted">{mosque.rating}</span>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-qibla-muted mb-1.5">
          <span>الطاقة: {mosque.capacity.toLocaleString("en-US")} مصلٍ</span>
          <span>الحالي: ~{mosque.current_count.toLocaleString("en-US")}</span>
        </div>
        <CapacityBar ratio={status.ratio} color={status.color} />
        <div className="text-xs text-qibla-muted mt-1.5">
          نسبة الازدحام: {Math.round(status.ratio * 100)}%
        </div>
      </div>

      {!compact && <ServiceBadges mosque={mosque} />}
    </div>
  );
}