import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Settings } from "lucide-react";

export default function Admin() {
  const navigate = useNavigate();

  return (
    <div className="h-full overflow-y-auto p-4 space-y-5">
      <div className="flex items-center gap-2 pt-2">
        <button onClick={() => navigate("/home")} className="w-10 h-10 rounded-full bg-qibla-surface flex items-center justify-center shadow-sm" aria-label="رجوع">
          <ArrowRight size={20} className="text-qibla-primary" />
        </button>
        <h1 className="text-2xl font-bold text-qibla-primary font-amiri">لوحة المسؤول</h1>
      </div>

      <div className="bg-qibla-surface rounded-2xl p-5 border border-gray-100">
        <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-2">إدارة المساجد</h2>
        <p className="text-sm text-qibla-muted mb-4 leading-relaxed">
          إضافة المساجد وتعديلها وحذفها، مع بيانات المرافق الكاملة للرجال والنساء.
        </p>
        <button
          onClick={() => navigate("/mosque-management")}
          className="w-full h-14 bg-qibla-primary text-white text-lg font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        >
          <Building2 size={20} />
          إدارة المساجد
        </button>
      </div>

      <div className="bg-qibla-surface rounded-2xl p-5 border border-gray-100">
        <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-2">مساجد Google</h2>
        <p className="text-sm text-qibla-muted mb-4">
          استعرض المساجد المجلوبة من Google (تتطلب تفعيل الدوال الخلفية).
        </p>
        <button
          onClick={() => navigate("/google-mosques")}
          className="w-full h-12 bg-qibla-gold text-qibla-primary font-bold rounded-xl flex items-center justify-center gap-2"
        >
          <Settings size={18} />
          استعراض مساجد Google
        </button>
      </div>
    </div>
  );
}