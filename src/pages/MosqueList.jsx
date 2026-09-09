import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import MosqueCard from "@/components/MosqueCard";
import { mosques, getDistance, USER_DEFAULT_LOCATION } from "@/lib/mosqueData";

export default function MosqueList() {
  const [search, setSearch] = useState("");
  const [userLocation, setUserLocation] = useState(USER_DEFAULT_LOCATION);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { timeout: 5000 }
    );
  }, []);

  const filtered = mosques
    .filter((m) => !search || m.name.includes(search) || m.area.includes(search))
    .sort(
      (a, b) =>
        getDistance(userLocation.lat, userLocation.lng, a.lat, a.lng) -
        getDistance(userLocation.lat, userLocation.lng, b.lat, b.lng)
    );

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <h1 className="text-2xl font-bold text-qibla-primary font-amiri pt-2">
        قائمة المساجد
      </h1>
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
      <div className="space-y-3">
        {filtered.map((m) => (
          <MosqueCard key={m.id} mosque={m} userLocation={userLocation} />
        ))}
      </div>
    </div>
  );
}