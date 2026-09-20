import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, MapPin, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Admin() {
  const navigate = useNavigate();
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSync = async () => {
    setSyncing(true);
    setError(null);
    setResult(null);
    try {
      const res = await base44.functions.invoke("syncMosquesFromGoogle", {});
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          "حدث خطأ أثناء المزامنة"
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-5">
      <div className="flex items-center gap-2 pt-2">
        <button
          onClick={() => navigate("/home")}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm"
          aria-label="رجوع"
        >
          <ArrowRight size={20} className="text-qibla-primary" />
        </button>
        <h1 className="text-2xl font-bold text-qibla-primary font-amiri">
          لوحة المسؤول
        </h1>
      </div>

      {/* بطاقة المزامنة */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100">
        <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-2">
          مزامنة المساجد من Google
        </h2>
        <p className="text-sm text-qibla-muted mb-4 leading-relaxed">
          يجلب أحدث بيانات المساجد القريبة من المسجد الحرام عبر Google Places API
          ويحدّثها في قاعدة البيانات، دون المساس ببياناتك الخاصة (الطاقة والخدمات).
        </p>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="w-full h-14 bg-qibla-primary text-white text-lg font-bold rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98] transition-transform"
        >
          <RefreshCw size={20} className={syncing ? "animate-spin" : ""} />
          {syncing ? "جاري التحديث..." : "تحديث المساجد من Google"}
        </button>

        {result && (
          <div className="mt-4 p-4 rounded-xl bg-qibla-available/10 border border-qibla-available/30">
            <p className="text-sm text-qibla-available font-bold">
              تم التحديث بنجاح!
            </p>
            <p className="text-sm text-qibla-secondary mt-1">
              مضاف: {result.added} • محدّث: {result.updated} • الإجمالي:{" "}
              {result.total}
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 rounded-xl bg-qibla-full/10 border border-qibla-full/30">
            <p className="text-sm text-qibla-full font-bold">حدث خطأ</p>
            <p className="text-sm text-qibla-muted mt-1 break-words">{error}</p>
          </div>
        )}
      </div>

      {/* بطاقة استعراض المساجد */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100">
        <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-2">
          المساجد من Google
        </h2>
        <p className="text-sm text-qibla-muted mb-4">
          استعرض المساجد المجلوبة من Google وابحث عن بدائل عند امتلاء أي مسجد.
        </p>
        <button
          onClick={() => navigate("/google-mosques")}
          className="w-full h-12 bg-qibla-gold text-qibla-primary font-bold rounded-xl flex items-center justify-center gap-2"
        >
          <MapPin size={18} />
          استعراض المساجد
        </button>
      </div>
    </div>
  );
}