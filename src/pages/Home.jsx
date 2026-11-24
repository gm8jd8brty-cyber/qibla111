import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Navigation, Sparkles, RefreshCw } from "lucide-react";
import LazyMapView from "@/components/LazyMapView";
import MapLegend from "@/components/MapLegend";
import MosqueCard from "@/components/MosqueCard";
import StateNotice from "@/components/StateNotice";
import MapErrorBoundary from "@/components/MapErrorBoundary";
import PullToRefresh from "@/components/PullToRefresh";
import {
  getRecommendation,
  USER_DEFAULT_LOCATION,
  MOSQUE_FETCH_LIMIT,
  formatDistance,
} from "@/lib/mosqueData";
import { requestUserLocation } from "@/lib/location";
import { base44 } from "@/api/base44Client";

const FILTERS = [
  { key: "special_needs", label: "ذوي الاحتياجات" },
  { key: "women_prayer", label: "مصلى نساء" },
  { key: "friday", label: "خطبة جمعة" },
];

export default function Home() {
  const navigate = useNavigate();
  const [userLocation, setUserLocation] = useState(USER_DEFAULT_LOCATION);
  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState([]);
  const [mosques, setMosques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasRealLocation, setHasRealLocation] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // طلب إذن الموقع وإرجاع الإحداثيات
  const locate = useCallback(async () => {
    try {
      const loc = await requestUserLocation();
      setUserLocation(loc);
      setHasRealLocation(true);
      setLocationDenied(false);
      return loc;
    } catch (err) {
      if (err?.code === 1) setLocationDenied(true);
      throw err;
    }
  }, []);

  const loadMosques = useCallback(() => {
    setLoading(true);
    setLoadFailed(false);
    return base44.entities.Mosques.filter({}, { sort: "-updated_date", limit: MOSQUE_FETCH_LIMIT })
      .then((page) => setMosques(page.items || page))
      .catch(() => {
        setMosques([]);
        setLoadFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    locate().catch(() => {});
  }, [locate]);

  useEffect(() => {
    loadMosques();
  }, [loadMosques]);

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

  const filtered = useMemo(
    () =>
      search
        ? mosques.filter((m) => m.name?.includes(search) || m.address?.includes(search))
        : mosques,
    [mosques, search]
  );

  const toggleFilter = (key) =>
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  return (
    <div className="flex flex-col h-full">
      <div className="shrink-0 bg-qibla-bg/95 backdrop-blur px-4 pt-4 pb-3 border-b border-gray-100">
        <div className="relative">
          <Search size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-qibla-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المسجد أو المنطقة"
            className="w-full h-12 pr-11 pl-4 rounded-2xl bg-qibla-surface border border-gray-200 text-base text-qibla-primary placeholder:text-qibla-muted focus:outline-none focus:border-qibla-gold"
          />
        </div>
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => toggleFilter(f.key)}
              className={`shrink-0 h-9 px-4 rounded-full text-sm font-medium border transition-colors ${
                activeFilters.includes(f.key)
                  ? "bg-qibla-primary text-white border-qibla-primary"
                  : "bg-qibla-surface text-qibla-muted border-gray-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <MapLegend />

      {locationDenied && (
        <div className="px-4 pt-3">
          <StateNotice state="location_denied" compact onRetry={() => locate().catch(() => {})} />
        </div>
      )}

      <div className="relative h-[40vh] shrink-0">
        <MapErrorBoundary>
          <LazyMapView
            userLocation={hasRealLocation ? userLocation : null}
            mosques={mosques}
            getLocation={locate}
            showLocationControls
          />
        </MapErrorBoundary>
        {best && (
          <div className="absolute bottom-3 left-3 right-3 z-[500]">
            <button
              onClick={() => navigate(`/mosque/${best.mosque.id}`)}
              className="w-full flex items-center gap-3 bg-qibla-surface/90 backdrop-blur-md rounded-2xl p-3 shadow-lg border border-qibla-gold/40 text-right"
            >
              <div className="shrink-0 w-10 h-10 rounded-full bg-qibla-gold/15 flex items-center justify-center">
                <Sparkles size={20} className="text-qibla-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-qibla-muted">أفضل خيار لك الآن</p>
                <p className="text-sm font-bold text-qibla-primary truncate">{best.mosque.name}</p>
                <p className="text-xs text-qibla-muted">{formatDistance(best.distance)} • {best.status.label}</p>
              </div>
              <div className="shrink-0 flex items-center gap-1 text-qibla-gold text-sm font-bold">
                <Navigation size={16} />
                <span>اتجاهات</span>
              </div>
            </button>
          </div>
        )}
      </div>

      <PullToRefresh onRefresh={loadMosques} className="flex-1 min-h-0 px-4 py-4">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri">المساجد القريبة</h2>
          {loading ? (
            <div className="flex justify-center py-10">
              <RefreshCw className="animate-spin text-qibla-gold" size={28} />
            </div>
          ) : loadFailed ? (
            <StateNotice
              state={navigator.onLine ? "no_data" : "offline"}
              onRetry={loadMosques}
            />
          ) : mosques.length === 0 ? (
            <StateNotice state="no_data" onRetry={loadMosques} />
          ) : filtered.length === 0 ? (
            <p className="text-center text-qibla-muted py-10">لا توجد مساجد مطابقة لبحثك.</p>
          ) : (
            filtered.map((m) => <MosqueCard key={m.id} mosque={m} userLocation={userLocation} compact />)
          )}
        </div>
      </PullToRefresh>
    </div>
  );
}