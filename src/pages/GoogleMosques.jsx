import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  ArrowRight,
  Navigation,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import StarRating from "@/components/StarRating";

function getStatus(mosque) {
  if (!mosque.capacity || mosque.capacity === 0) {
    return { label: "السعة غير محددة", color: "#9CA3AF" };
  }
  const ratio = mosque.capacity_current / mosque.capacity;
  if (ratio >= 1) return { label: "ممتلئ", color: "#D32F2F" };
  if (ratio >= 0.6) return { label: "ازدحام متوسط", color: "#ED6C02" };
  return { label: "متاح", color: "#2E7D32" };
}

export default function GoogleMosques() {
  const navigate = useNavigate();
  const [mosques, setMosques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [altResult, setAltResult] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    base44.entities.Mosques.filter({}, { sort: "-updated_date", limit: 300 })
      .then((page) => setMosques(page.items || page))
      .catch(() => setMosques([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = async (mosque) => {
    setSelected(mosque);
    setAltResult(null);
    setChecking(true);
    try {
      const res = await base44.functions.invoke("findAlternativeMosque", {
        mosqueId: mosque.id,
      });
      setAltResult(res.data);
    } catch (err) {
      setAltResult({
        error: err.response?.data?.error || err.message || "حدث خطأ",
      });
    } finally {
      setChecking(false);
    }
  };

  const closeDialog = () => {
    setSelected(null);
    setAltResult(null);
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="flex items-center gap-2 pt-2">
        <button
          onClick={() => navigate("/admin")}
          className="w-10 h-10 rounded-full bg-qibla-surface flex items-center justify-center shadow-sm"
          aria-label="رجوع"
        >
          <ArrowRight size={20} className="text-qibla-primary" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-qibla-primary font-amiri">
            مساجد Google
          </h1>
          <p className="text-sm text-qibla-muted">
            بيانات حقيقية من Google Places API
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="animate-spin text-qibla-gold" size={28} />
        </div>
      ) : mosques.length === 0 ? (
        <div className="text-center py-20">
          <MapPin size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-qibla-muted">
            لا توجد مساجد بعد. اطلب من المسؤول تحديث المساجد من Google.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {mosques.map((m) => {
            const status = getStatus(m);
            return (
              <button
                key={m.id}
                onClick={() => handleSelect(m)}
                className="w-full text-right bg-qibla-surface rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-qibla-primary font-amiri">
                      {m.name}
                    </h3>
                    <p className="text-sm text-qibla-muted mt-1 flex items-center gap-1">
                      <MapPin size={14} className="shrink-0" />
                      <span className="truncate">{m.address}</span>
                    </p>
                    {m.rating > 0 && (
                      <div className="flex items-center gap-1 mt-2">
                        <StarRating value={m.rating} size={14} />
                        <span className="text-xs text-qibla-muted">
                          ({m.reviews_count || 0})
                        </span>
                      </div>
                    )}
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap"
                    style={{ backgroundColor: status.color }}
                  >
                    {status.label}
                  </span>
                </div>
                {m.capacity > 0 && (
                  <div className="mt-3 text-xs text-qibla-muted">
                    السعة: {m.capacity} • الحالي: ~{m.capacity_current} • متاح:{" "}
                    {Math.max(m.capacity - m.capacity_current, 0)}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* نافذة الاقتراح البديل */}
      {selected && (
        <div
          className="fixed inset-0 z-[1000] flex items-end"
          onClick={closeDialog}
        >
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="relative w-full bg-qibla-surface rounded-t-3xl p-5 pb-8 max-h-[80%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-4" />
            <h2 className="text-xl font-bold text-qibla-primary font-amiri mb-1">
              {selected.name}
            </h2>
            <p className="text-sm text-qibla-muted mb-4">{selected.address}</p>

            {checking ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="animate-spin text-qibla-gold" size={28} />
              </div>
            ) : altResult?.error ? (
              <div className="p-4 rounded-xl bg-qibla-full/10 border border-qibla-full/30">
                <p className="text-sm text-qibla-full">{altResult.error}</p>
              </div>
            ) : !altResult?.isFull ? (
              <div>
                <div className="p-4 rounded-xl bg-qibla-available/10 border border-qibla-available/30 mb-4">
                  <p className="text-sm font-bold text-qibla-available">
                    المسجد متاح حاليًا
                  </p>
                </div>
                {selected.google_maps_url && (
                  <a
                    href={selected.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-12 bg-qibla-gold text-qibla-primary rounded-xl font-bold flex items-center justify-center gap-2"
                  >
                    <Navigation size={18} /> عرض الموقع
                  </a>
                )}
              </div>
            ) : (
              <div>
                <div className="p-4 rounded-xl bg-qibla-full/10 border border-qibla-full/30 mb-4">
                  <p className="text-sm font-bold text-qibla-full flex items-center gap-2">
                    <AlertCircle size={18} /> المسجد ممتلئ حاليًا
                  </p>
                </div>
                {altResult.alternative ? (
                  <div className="p-4 rounded-xl bg-qibla-available/10 border-2 border-qibla-gold">
                    <p className="text-xs text-qibla-muted mb-1">
                      المسجد المقترح
                    </p>
                    <h3 className="text-lg font-bold text-qibla-primary font-amiri">
                      {altResult.alternative.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-2 text-sm text-qibla-secondary">
                      <span>المسافة: {altResult.alternative.distance} كم</span>
                      <span>•</span>
                      <span>
                        أماكن متاحة: {altResult.alternative.available_spots}
                      </span>
                    </div>
                    {altResult.alternative.google_maps_url && (
                      <a
                        href={altResult.alternative.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 w-full h-12 bg-qibla-gold text-qibla-primary rounded-xl font-bold flex items-center justify-center gap-2"
                      >
                        <Navigation size={18} /> عرض الموقع
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-qibla-bg border border-gray-200">
                    <p className="text-sm text-qibla-muted">
                      {altResult.message ||
                        "لا يوجد حاليًا مسجد قريب لديه سعة متاحة."}
                    </p>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={closeDialog}
              className="mt-4 w-full h-11 text-qibla-muted font-medium"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}