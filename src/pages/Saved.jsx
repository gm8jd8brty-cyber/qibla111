import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { mosques, USER_DEFAULT_LOCATION } from "@/lib/mosqueData";
import MosqueCard from "@/components/MosqueCard";
import { useSavedMosques } from "@/hooks/useSavedMosques";

export default function Saved() {
  const navigate = useNavigate();
  const { saved } = useSavedMosques();
  const savedMosques = mosques.filter((m) => saved.includes(m.id));

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <h1 className="text-2xl font-bold text-qibla-primary font-amiri pt-2">
        المحفوظات
      </h1>
      {savedMosques.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-qibla-bg flex items-center justify-center mb-4">
            <Heart size={28} className="text-gray-300" />
          </div>
          <p className="text-qibla-muted">لم تقم بحفظ أي مسجد بعد</p>
          <p className="text-sm text-qibla-muted mt-1">
            اضغط على أيقونة القلب بجانب أي مسجد لحفظه هنا
          </p>
          <button
            onClick={() => navigate("/mosques")}
            className="mt-4 h-11 px-6 bg-qibla-primary text-white rounded-xl font-bold"
          >
            تصفّح المساجد
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {savedMosques.map((m) => (
            <MosqueCard key={m.id} mosque={m} userLocation={USER_DEFAULT_LOCATION} />
          ))}
        </div>
      )}

      <button
        onClick={() => navigate("/admin")}
        className="w-full text-sm text-qibla-muted py-3 mt-2"
      >
        لوحة الإدارة
      </button>
    </div>
  );
}