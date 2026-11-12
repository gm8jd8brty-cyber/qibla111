import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, RefreshCw } from "lucide-react";
import MosqueCard from "@/components/MosqueCard";
import PullToRefresh from "@/components/PullToRefresh";
import StateNotice from "@/components/StateNotice";
import { useSavedMosques } from "@/hooks/useSavedMosques";
import { USER_DEFAULT_LOCATION } from "@/lib/mosqueData";
import { base44 } from "@/api/base44Client";

export default function Saved() {
  const navigate = useNavigate();
  const { saved } = useSavedMosques();
  const [mosques, setMosques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    setLoadFailed(false);
    if (saved.length === 0) {
      setMosques([]);
      return;
    }
    const page = await base44.entities.Mosques.filter({ id: { $in: saved } }, { limit: 100 });
    setMosques(page.items || page);
  }, [saved]);

  const handleFailure = () => {
    setMosques([]);
    setLoadFailed(true);
  };

  useEffect(() => {
    if (saved.length === 0) {
      setMosques([]);
      setLoading(false);
      return;
    }
    load()
      .catch(handleFailure)
      .finally(() => setLoading(false));
  }, [load, saved]);

  const refresh = useCallback(() => load().catch(handleFailure), [load]);

  return (
    <PullToRefresh onRefresh={refresh} className="p-4">
      <div className="space-y-4">
      <h1 className="text-2xl font-bold text-qibla-primary font-amiri pt-2">المحفوظات</h1>
      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="animate-spin text-qibla-gold" size={28} />
        </div>
      ) : loadFailed ? (
        <StateNotice
          state={navigator.onLine ? "no_data" : "offline"}
          onRetry={refresh}
        />
      ) : mosques.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-qibla-bg flex items-center justify-center mb-4">
            <Heart size={28} className="text-gray-300" />
          </div>
          <p className="text-qibla-muted">لم تقم بحفظ أي مسجد بعد</p>
          <p className="text-sm text-qibla-muted mt-1">اضغط على أيقونة القلب بجانب أي مسجد لحفظه هنا</p>
          <button onClick={() => navigate("/mosques")} className="mt-4 h-11 px-6 bg-qibla-primary text-white rounded-xl font-bold">
            تصفّح المساجد
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {mosques.map((m) => (
            <MosqueCard key={m.id} mosque={m} userLocation={USER_DEFAULT_LOCATION} />
          ))}
        </div>
      )}

      <button onClick={() => navigate("/admin")} className="w-full text-sm text-qibla-muted py-3 mt-2">
        لوحة الإدارة
      </button>
      </div>
    </PullToRefresh>
  );
}