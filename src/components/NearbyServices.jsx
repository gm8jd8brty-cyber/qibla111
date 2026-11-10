import { useState, useEffect } from "react";
import { Plus, Trash2, Wrench } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

export default function NearbyServices({ mosqueId }) {
  const { toast } = useToast();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [form, setForm] = useState({ service_name: "", service_type: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      base44.entities.MosqueServices.filter({ mosque_id: mosqueId }, { sort: "-created_date", limit: 100 }),
      base44.auth.me().then((me) => setIsAdmin(me?.role === "admin")).catch(() => {}),
    ])
      .then(([sPage]) => setServices(sPage.items || sPage))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [mosqueId]);

  const addService = async () => {
    if (!form.service_name.trim() || !form.service_type.trim()) return;
    const payload = {
      mosque_id: mosqueId,
      service_name: form.service_name.trim(),
      service_type: form.service_type.trim(),
      status: "متاح",
    };
    // عرض الخدمة فوراً قبل تأكيد الطلب (Optimistic UI)
    const draft = { ...payload, id: `temp-${Date.now()}` };
    setServices((prev) => [draft, ...prev]);
    setForm({ service_name: "", service_type: "" });
    setSaving(true);
    try {
      const created = await base44.entities.MosqueServices.create(payload);
      setServices((prev) => prev.map((s) => (s.id === draft.id ? created : s)));
    } catch (err) {
      // التراجع عن العرض المؤقت وإعادة بيانات النموذج عند فشل الطلب
      setServices((prev) => prev.filter((s) => s.id !== draft.id));
      setForm({ service_name: payload.service_name, service_type: payload.service_type });
      toast({
        variant: "destructive",
        title: "تعذّر إضافة الخدمة",
        description:
          err?.response?.data?.error || err?.message || "حدث خطأ أثناء الإضافة، حاول مرة أخرى",
      });
    } finally {
      setSaving(false);
    }
  };

  const removeService = async (serviceId) => {
    const previous = services;
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    try {
      await base44.entities.MosqueServices.delete(serviceId);
    } catch (err) {
      // التراجع عن الحذف عند فشل الطلب
      setServices(previous);
      toast({
        variant: "destructive",
        title: "تعذّر حذف الخدمة",
        description:
          err?.response?.data?.error || err?.message || "حدث خطأ أثناء الحذف، تمت استعادة الخدمة",
      });
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
      <div className="flex items-center gap-2 mb-3">
        <Wrench size={20} className="text-qibla-gold" />
        <h2 className="text-lg font-bold text-qibla-primary font-amiri">خدمات حول المسجد</h2>
      </div>

      {loading ? (
        <p className="text-sm text-qibla-muted py-3">جاري التحميل...</p>
      ) : services.length === 0 ? (
        <p className="text-sm text-qibla-muted text-center py-3">لا توجد خدمات مسجلة بعد</p>
      ) : (
        <div className="space-y-2">
          {services.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-qibla-bg">
              <div>
                <p className="font-bold text-qibla-primary">{s.service_name}</p>
                <p className="text-sm text-qibla-muted">{s.service_type}</p>
              </div>
              {isAdmin && (
                <button
                  onClick={() => removeService(s.id)}
                  className="w-11 h-11 rounded-full bg-white dark:bg-zinc-800 flex items-center justify-center text-red-400"
                  aria-label="حذف الخدمة"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {isAdmin && (
        <div className="mt-3 p-3 rounded-xl bg-qibla-bg space-y-2">
          <p className="text-sm font-bold text-qibla-primary">إضافة خدمة</p>
          <input
            value={form.service_name}
            onChange={(e) => setForm({ ...form, service_name: e.target.value })}
            placeholder="اسم الخدمة (مثال: بقالة)"
            className="w-full h-11 px-3 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-base focus:outline-none focus:border-qibla-gold"
          />
          <input
            value={form.service_type}
            onChange={(e) => setForm({ ...form, service_type: e.target.value })}
            placeholder="نوع الخدمة (مثال: خدمات تجارية)"
            className="w-full h-11 px-3 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-base focus:outline-none focus:border-qibla-gold"
          />
          <button
            onClick={addService}
            disabled={saving || !form.service_name.trim() || !form.service_type.trim()}
            className="w-full h-11 bg-qibla-gold text-qibla-primary rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus size={18} />
            {saving ? "جاري الحفظ..." : "إضافة الخدمة"}
          </button>
        </div>
      )}
    </div>
  );
}