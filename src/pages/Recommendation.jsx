import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Navigation, MapPin, RefreshCw } from "lucide-react";
import { getRecommendation, USER_DEFAULT_LOCATION, MOSQUE_FETCH_LIMIT, formatDistance, hasCoordinates } from "@/lib/mosqueData";
import MosqueCard from "@/components/MosqueCard";
import StateNotice from "@/components/StateNotice";
import PullToRefresh from "@/components/PullToRefresh";
import { base44 } from "@/api/base44Client";

const FILTERS = [
  { key: "special_needs", label: "ذوي الاحتياجات" },
  { key: "women_prayer", label: "مصلى نساء" },
  { key: "friday", label: "خطبة جمعة" },
];

export default function Recommendation() {
  const navigate = useNavigate();
  const [userLocation, setUserLocation] = useState(USER_DEFAULT_LOCATION);
  const [activeFilters, setActiveFilters] = useState([]);
  const [mosques, setMosques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { timeout: 5000 }
    );
  }, []);

  const loadMosques = () => {
    setLoading(true);
    setLoadFailed(false);
    return base44.entities.Mosques.filter({}, { sort: "-updated_date", limit: MOSQUE_FETCH_LIMIT })
      .then((page) => setMosques(page.items || page))
      .catch(() => {
        setMosques([]);
        setLoadFailed(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMosques();
  }, []);

  // ترتيب الاقتراحات محسوب مرة واحدة لكل تغيير في البيانات أو الموقع أو المرشحات
  const recommendations = useMemo(
    () =>
      getRecommendation(
        mosques,
        userLocation.lat,
        userLocation.lng,
        Object.fromEntries(activeFilters.map((k) => [k, true]))
      ),
    [mosques, userLocation, activeFilters]
  );
  const best = recommendations[0];
  const rest = recommendations.slice(1, 4);

  const toggleFilter = (key) =>
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <RefreshCw className="animate-spin text-qibla-gold" size={28} />
      </div>
    );
  }

  if (!best) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <StateNotice
          state={loadFailed && !navigator.onLine ? "offline" : "no_data"}
          onRetry={loadMosques}
          className="w-full"
        />
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={loadMosques} className="p-4">
      <div className="space-y-5">
        <div className="text-center pt-2 pb-1">
          <div className="w-16 h-16 rounded-full bg-qibla-gold/15 flex items-center justify-center mx-auto mb-3">
            <Sparkles size={32} className="text-qibla-gold" />
          </div>
          <h1 className="text-2xl font-bold text-qibla-primary font-amiri">الاقتراح الذكي</h1>
          <p className="text-sm text-qibla-muted mt-1">أنسب مسجد لك الآن بناءً على القرب والازدحام والخدمات</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => toggleFilter(f.key)}
              className={`shrink-0 h-10 px-4 rounded-full text-sm font-medium border transition-colors ${
                activeFilters.includes(f.key)
                  ? "bg-qibla-primary text-white border-qibla-primary"
                  : "bg-qibla-surface text-qibla-muted border-gray-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="bg-qibla-surface rounded-2xl border-2 border-qibla-gold p-4 shadow-md">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2.5 py-1 rounded-full bg-qibla-gold text-white text-xs font-bold">الأفضل لك</span>
          </div>
          <h2 className="text-xl font-bold text-qibla-primary font-amiri mb-1">{best.mosque.name}</h2>
          <div className="flex items-center gap-1 text-sm text-qibla-muted mb-3 flex-wrap">
            <MapPin size={14} />
            <span>{best.mosque.address || "غير محدد"}</span>
            <span>•</span>
            <span>{formatDistance(best.distance)}</span>
            <span>•</span>
            <span style={{ color: best.status.color }} className="font-bold">{best.status.label}</span>
          </div>
          <p className="text-sm text-qibla-secondary bg-qibla-bg rounded-xl p-3 mb-3 leading-relaxed">
            أفضل خيار لك الآن: مسجد {best.mosque.name}، وحالته {best.status.label}{typeof best.distance === "number" ? ` (يبعد ${best.distance.toFixed(1)} كم)` : ""}.
          </p>
          <div className="flex gap-2">
            <button onClick={() => navigate(`/mosque/${best.mosque.id}`)} className="flex-1 h-12 bg-qibla-primary text-white rounded-xl font-bold">
              التفاصيل
            </button>
            {hasCoordinates(best.mosque) && (
              <button
                onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${best.mosque.latitude},${best.mosque.longitude}`, "_blank")}
                className="flex-1 h-12 bg-qibla-gold text-qibla-primary rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <Navigation size={18} />
                ابدأ الاتجاهات
              </button>
            )}
          </div>
        </div>

        {rest.length > 0 && (
          <div>
            <h3 className="text-lg font-bold text-qibla-primary font-amiri mb-3">خيارات أخرى مناسبة</h3>
            <div className="space-y-3">
              {rest.map((r) => (
                <MosqueCard key={r.mosque.id} mosque={r.mosque} userLocation={userLocation} compact />
              ))}
            </div>
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}