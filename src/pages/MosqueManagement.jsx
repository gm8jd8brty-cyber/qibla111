import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MosqueForm from "@/components/MosqueForm";
import StateNotice from "@/components/StateNotice";
import { getTotalCapacity, getMosqueTypeMarker } from "@/lib/mosqueData";

export default function MosqueManagement() {
  const navigate = useNavigate();
  const [mosques, setMosques] = useState([]);
  const [classifications, setClassifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const [mosquePage, classList] = await Promise.all([
        base44.entities.Mosques.filter({}, { sort: "-updated_date", limit: 300 }),
        base44.entities.MosqueClassifications.list(),
      ]);
      setMosques(mosquePage.items || mosquePage);
      setClassifications(classList || []);
    } catch {
      setMosques([]);
      setClassifications([]);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = () => {
    setShowForm(false);
    setEditing(null);
    loadData();
  };

  const handleDelete = async () => {
    try {
      await base44.entities.Mosques.delete(confirmDelete.id);
      setConfirmDelete(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || err.message || "لا يمكن حذف هذا المسجد");
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="flex items-center gap-2 pt-2">
        <button onClick={() => navigate("/admin")} className="w-10 h-10 rounded-full bg-qibla-surface flex items-center justify-center shadow-sm" aria-label="رجوع">
          <ArrowRight size={20} className="text-qibla-primary" />
        </button>
        <h1 className="text-2xl font-bold text-qibla-primary font-amiri">إدارة المساجد</h1>
      </div>

      <button
        onClick={() => { setEditing(null); setShowForm(true); }}
        className="w-full h-14 bg-qibla-primary text-white text-lg font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
      >
        <Plus size={22} />
        إضافة مسجد جديد
      </button>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="animate-spin text-qibla-gold" size={28} />
        </div>
      ) : loadFailed ? (
        <StateNotice
          state={navigator.onLine ? "no_data" : "offline"}
          onRetry={loadData}
        />
      ) : mosques.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-qibla-muted">لا توجد مساجد بعد. أضف مسجدًا جديدًا للبدء.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {mosques.map((m) => (
            <div key={m.id} className="bg-qibla-surface rounded-2xl border border-gray-100 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-qibla-primary font-amiri">
                    {m.mosque_number ? `${m.mosque_number}. ` : ""}
                    {m.name}
                  </h3>
                  <p className="text-sm text-qibla-muted mt-0.5">
                    {[m.district, m.address].filter(Boolean).join(" • ") || "بدون عنوان"}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-qibla-muted">
                    <span
                      className="px-2 py-0.5 rounded-full font-bold border"
                      style={{
                        backgroundColor: getMosqueTypeMarker(m).bg,
                        color: getMosqueTypeMarker(m).text,
                        borderColor: getMosqueTypeMarker(m).border,
                      }}
                    >
                      {getMosqueTypeMarker(m).label}
                    </span>
                    <span>الطاقة: {getTotalCapacity(m).toLocaleString("en-US")}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditing(m); setShowForm(true); }} className="w-11 h-11 rounded-full bg-qibla-bg flex items-center justify-center" aria-label="تعديل">
                    <Pencil size={18} className="text-qibla-secondary" />
                  </button>
                  <button onClick={() => setConfirmDelete(m)} className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center" aria-label="حذف">
                    <Trash2 size={18} className="text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <MosqueForm
          mosque={editing}
          classifications={classifications}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-qibla-surface rounded-2xl p-6 max-w-sm w-full text-center">
            <h3 className="text-lg font-bold text-qibla-primary mb-2">تأكيد الحذف</h3>
            <p className="text-sm text-qibla-muted mb-5">هل أنت متأكد من حذف «{confirmDelete.name}»؟ لا يمكن التراجع عن هذا الإجراء.</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 h-11 bg-red-500 text-white rounded-xl font-bold">حذف</button>
              <button onClick={() => setConfirmDelete(null)} className="flex-1 h-11 bg-qibla-bg text-qibla-muted rounded-xl font-medium">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}