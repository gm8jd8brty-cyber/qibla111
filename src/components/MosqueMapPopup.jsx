import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navigation, Share2, Check } from "lucide-react";
import { getStatus, getTotalCapacity, getMosqueTypeMarker, formatDistance } from "@/lib/mosqueData";
import { directionsUrl, mosqueShareUrl, shareText } from "@/lib/share";
import { SERVICES } from "@/components/ServiceBadges";

export default function MosqueMapPopup({ mosque, distance }) {
  const navigate = useNavigate();
  const [shareState, setShareState] = useState("idle");
  const status = getStatus(mosque);
  const type = getMosqueTypeMarker(mosque);
  const total = getTotalCapacity(mosque);
  const services = SERVICES.filter((s) => mosque[s.key]).map((s) => s.label);

  const share = async () => {
    const result = await shareText({
      title: mosque.name,
      text: `${mosque.name}${mosque.district ? ` - ${mosque.district}` : ""}`,
      url: mosqueShareUrl(mosque),
    });
    setShareState(result === "cancelled" ? "idle" : result === "failed" ? "failed" : "done");
  };

  return (
    <div dir="rtl" className="text-right" style={{ fontFamily: "Tajawal, sans-serif", minWidth: 210 }}>
      <p className="text-sm font-bold text-qibla-primary leading-tight">{mosque.name}</p>
      <div className="flex flex-wrap items-center gap-1 mt-1">
        <span
          className="text-[11px] px-2 py-0.5 rounded-full font-bold border"
          style={{
            backgroundColor: type.bg,
            color: type.text,
            borderColor: type.border,
          }}
        >
          {type.label}
        </span>
        <span
          className="text-[11px] px-2 py-0.5 rounded-full text-white font-bold"
          style={{ backgroundColor: status.color }}
        >
          {status.label}
        </span>
      </div>
      <p className="text-[12px] text-qibla-muted mt-1.5">
        السعة: {total.toLocaleString("en-US")} مصلٍ
        {total > 0 && ` • الحالي ~${(mosque.capacity_current || 0).toLocaleString("en-US")}`}
      </p>
      {typeof distance === "number" && (
        <p className="text-[12px] text-qibla-muted">المسافة: {formatDistance(distance)}</p>
      )}
      <p className="text-[11px] text-qibla-muted mt-1.5 leading-relaxed">
        {services.length ? services.join(" • ") : "لا توجد خدمات مسجّلة"}
      </p>

      <div className="flex gap-1.5 mt-2">
        <button
          onClick={() => window.open(directionsUrl(mosque.latitude, mosque.longitude), "_blank")}
          className="flex-1 h-8 rounded-lg bg-qibla-gold text-qibla-primary text-[11px] font-bold flex items-center justify-center gap-1"
        >
          <Navigation size={13} />
          الاتجاهات
        </button>
        <button
          onClick={share}
          className="flex-1 h-8 rounded-lg bg-qibla-primary text-white text-[11px] font-bold flex items-center justify-center gap-1"
        >
          {shareState === "done" ? <Check size={13} /> : <Share2 size={13} />}
          {shareState === "done" ? "تم النسخ" : shareState === "failed" ? "تعذّر" : "مشاركة"}
        </button>
      </div>
      <button
        onClick={() => navigate(`/mosque/${mosque.id}`)}
        className="w-full h-8 mt-1.5 rounded-lg border border-qibla-gold/50 text-qibla-primary text-[11px] font-bold"
      >
        تفاصيل المسجد
      </button>
    </div>
  );
}