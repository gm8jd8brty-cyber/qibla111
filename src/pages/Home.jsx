import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Navigation, Sparkles } from "lucide-react";
import MapView from "@/components/MapView";
import MosqueCard from "@/components/MosqueCard";
import { mosques, getRecommendation, USER_DEFAULT_LOCATION } from "@/lib/mosqueData";

const FILTERS = [
  { key: "elderly", label: "كبار السن" },
  { key: "accessibility", label: "سهولة الوصول" },
  { key: "ac", label: "تكييف" },
];

export default function Home() {
  const navigate = useNavigate();
  const [userLocation, setUserLocation] = useState(USER_DEFAULT_LOCATION);
  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState([]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { timeout: 5000 }
    );
  }, []);

  const recommendations = getRecommendation(
    userLocation.lat,
    userLocation.lng,
    Object.fromEntries(activeFilters.map((k) => [k, true]))
  );
  const best = recommendations[0];

  const filtered = mosques.filter((m) => {
    if (!search) return true;
    return m.name.includes(search) || m.area.includes(search);
  });

  const toggleFilter = (key) =>
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  return (
    <div className="flex flex-col h-full">
      {/* شريط البحث */}
      <div className="shrink-0 bg-qibla-bg/95 backdrop-blur px-4 pt-4 pb-3 border-b border-gray-100">
        <div className="relative">
          <Search
            size={20}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-qibla-muted"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المسجد أو المنطقة"
            className="w-full h-12 pr-11 pl-4 rounded-2xl bg-white border border-gray-200 text-base text-qibla-primary placeholder:text-qibla-muted focus:outline-none focus:border-qibla-gold"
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
                  : "bg-white text-qibla-muted border-gray-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* الخريطة */}
      <div className="relative h-[40vh] shrink-0">
        <MapView
          userLocation={userLocation}
          onSelectMosque={(m) => navigate(`/mosque/${m.id}`)}
        />
        {/* بانر الاقتراح العائم */}
        {best && (
          <div className="absolute bottom-3 left-3 right-3 z-[500]">
            <button
              onClick={() => navigate(`/mosque/${best.mosque.id}`)}
              className="w-full flex items-center gap-3 bg-white/90 backdrop-blur-md rounded-2xl p-3 shadow-lg border border-qibla-gold/40 text-right"
            >
              <div className="shrink-0 w-10 h-10 rounded-full bg-qibla-gold/15 flex items-center justify-center">
                <Sparkles size={20} className="text-qibla-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-qibla-muted">أفضل خيار لك الآن</p>
                <p className="text-sm font-bold text-qibla-primary truncate">
                  {best.mosque.name}
                </p>
                <p className="text-xs text-qibla-muted">
                  {best.distance.toFixed(1)} كم • {best.status.label}
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-1 text-qibla-gold text-sm font-bold">
                <Navigation size={16} />
                <span>اتجاهات</span>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* قائمة المساجد */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        <h2 className="text-lg font-bold text-qibla-primary font-amiri">
          المساجد القريبة
        </h2>
        {filtered.map((m) => (
          <MosqueCard key={m.id} mosque={m} userLocation={userLocation} compact />
        ))}
      </div>
    </div>
  );
}