import { useState, useEffect, useCallback } from "react";
import { Search, RefreshCw } from "lucide-react";
import MosqueCard from "@/components/MosqueCard";
import PullToRefresh from "@/components/PullToRefresh";
import StateNotice from "@/components/StateNotice";
import { getDistance, USER_DEFAULT_LOCATION } from "@/lib/mosqueData";
import { base44 } from "@/api/base44Client";

export default function MosqueList() {
  const [search, setSearch] = useState("");
  const [userLocation, setUserLocation] = useState(USER_DEFAULT_LOCATION);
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

  const load = useCallback(async () => {
    setLoadFailed(false);
    const page = await base44.entities.Mosques.filter(
      search ? { name: { $regex: search, $options: "i" } } : {},
      { sort: "-updated_date", limit: 300 }
    );
    setMosques(page.items || page);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    load()
      .catch(() => {
        setMosques([]);
        setLoadFailed(true);
      })
      .finally(() => setLoading(false));
  }, [load]);

  const refresh = useCallback(
    () =>
      load().catch(() => {
        setMosques([]);
        setLoadFailed(true);
      }),
    [load]
  );

  const sorted = [...mosques].sort(
    (a, b) =>
      (getDistance(userLocation.lat, userLocation.lng, a.latitude, a.longitude) ?? Infinity) -
      (getDistance(userLocation.lat, userLocation.lng, b.latitude, b.longitude) ?? Infinity)
  );

  return (
    <PullToRefresh onRefresh={refresh} className="p-4">
      <div className="space-y-4">
      <h1 className="text-2xl font-bold text-qibla-primary font-amiri pt-2">
        قائمة المساجد
      </h1>
      <div className="relative">
        <Search size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-qibla-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث باسم المسجد"
          className="w-full h-12 pr-11 pl-4 rounded-2xl bg-qibla-surface border border-gray-200 text-base text-qibla-primary placeholder:text-qibla-muted focus:outline-none focus:border-qibla-gold"
        />
      </div>
      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="animate-spin text-qibla-gold" size={28} />
        </div>
      ) : loadFailed ? (
        <StateNotice
          state={navigator.onLine ? "no_data" : "offline"}
          onRetry={refresh}
        />
      ) : sorted.length === 0 ? (
        <StateNotice state="no_data" onRetry={refresh} />
      ) : (
        <div className="space-y-3">
          {sorted.map((m) => (
            <MosqueCard key={m.id} mosque={m} userLocation={userLocation} />
          ))}
        </div>
      )}
      </div>
    </PullToRefresh>
  );
}