import { useState, useEffect } from "react";
import { X, Check, ChevronDown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { MOSQUE_TYPE_MARKERS } from "@/lib/mapIcons";
import { getMosqueTypeKeyFromCapacity, TYPE_CAPACITY_RANGES } from "@/lib/mosqueData";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

const DEFAULT_FORM = {
  name: "", name_en: "", mosque_type: "مسجد", classification_id: "",
  mosque_number: "", district: "",
  address: "", latitude: "", longitude: "",
  has_men_prayer_hall: false, has_women_prayer_hall: false, has_parking: false, quran_memorization: false,
  capacity_men: 0, capacity_women: 0, number_of_prayer_halls: 1, capacity_current: 0,
  quran_available: false, friday_sermon: false, eid_prayer: false, additional_services: "",
  men_prayer_halls: 0, men_wudu_facilities: false, men_bathrooms: 0, men_parking: false, men_special_needs: false,
  women_prayer_halls: 0, women_wudu_facilities: false, women_bathrooms: 0, women_parking: false, women_special_needs: false,
};

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-qibla-secondary mb-1">{label}</label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full h-11 px-3 rounded-lg bg-qibla-surface border border-gray-200 text-base focus:outline-none focus:border-qibla-gold"
    />
  );
}

/* قائمة اختيار تُفتح كدرج سفلي (Bottom Sheet) مناسب للمس على الجوال */
function SelectInput({ value, onChange, options, title }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <Drawer open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
      <DrawerTrigger asChild>
        <button
          type="button"
          className="w-full h-11 px-3 rounded-lg bg-qibla-surface border border-gray-200 text-base flex items-center justify-between gap-2"
        >
          <span className={selected ? "text-qibla-primary" : "text-qibla-muted"}>
            {selected?.label || "اختر"}
          </span>
          <ChevronDown size={18} className="text-qibla-muted shrink-0" />
        </button>
      </DrawerTrigger>

      <DrawerContent className="!z-[3000] mx-auto max-w-[480px] bg-qibla-surface border-gray-100">
        <DrawerHeader className="pb-2">
          <DrawerTitle className="text-base font-bold text-qibla-primary font-amiri text-center">
            {title || "اختر"}
          </DrawerTitle>
        </DrawerHeader>
        <div className="px-3 pb-8 space-y-1 max-h-[50vh] overflow-y-auto">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={`w-full min-h-[48px] px-4 rounded-xl text-right text-base flex items-center justify-between gap-2 ${
                option.value === value
                  ? "bg-qibla-primary/10 text-qibla-primary font-bold"
                  : "text-qibla-secondary"
              }`}
            >
              <span>{option.label}</span>
              {option.value === value && (
                <Check size={18} className="text-qibla-gold shrink-0" />
              )}
            </button>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between w-full h-11 px-3 rounded-lg border transition-colors ${
        checked ? "bg-qibla-primary/10 border-qibla-primary" : "bg-qibla-surface border-gray-200"
      }`}
    >
      <span className="text-sm text-qibla-secondary">{label}</span>
      <div className={`w-10 h-6 rounded-full relative transition-colors ${checked ? "bg-qibla-primary" : "bg-gray-300"}`}>
        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-qibla-surface transition-all ${checked ? "right-0.5" : "left-0.5"}`} />
      </div>
    </button>
  );
}

export default function MosqueForm({ mosque, classifications, onSave, onCancel }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (mosque) {
      setForm({ ...DEFAULT_FORM, ...mosque, latitude: String(mosque.latitude || ""), longitude: String(mosque.longitude || "") });
    }
  }, [mosque]);

  const totalCapacity = (Number(form.capacity_men) || 0) + (Number(form.capacity_women) || 0);
  const typeMarker =
    MOSQUE_TYPE_MARKERS[getMosqueTypeKeyFromCapacity(totalCapacity)] || MOSQUE_TYPE_MARKERS.small;

  const set = (key) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [key]: val }));
  };
  const setNum = (key) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [key]: val === "" ? 0 : Number(val) }));
  };
  const setBool = (key) => (val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setError("يرجى استكمال البيانات المطلوبة");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        mosque_type: typeMarker.label,
        latitude: form.latitude === "" ? null : Number(form.latitude),
        longitude: form.longitude === "" ? null : Number(form.longitude),
      };
      let result;
      if (mosque?.id) {
        result = await base44.entities.Mosques.update(mosque.id, payload);
      } else {
        result = await base44.entities.Mosques.create(payload);
      }
      onSave?.(result);
    } catch (err) {
      setError(
        !navigator.onLine
          ? "تحقق من اتصال الإنترنت"
          : err.response?.data?.error || err.message || "حدث خطأ أثناء الحفظ"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-qibla-bg rounded-t-3xl md:rounded-3xl p-5 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-qibla-primary font-amiri">
            {mosque ? "تعديل المسجد" : "إضافة مسجد جديد"}
          </h2>
          <button onClick={onCancel} className="p-2 rounded-full bg-qibla-surface">
            <X size={20} className="text-qibla-primary" />
          </button>
        </div>

        <div className="space-y-4">
          {/* البيانات الأساسية */}
          <div className="bg-qibla-surface rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-qibla-primary font-amiri">البيانات الأساسية</h3>
            <Field label="اسم المسجد *"><TextInput value={form.name} onChange={set("name")} placeholder="مسجد..." /></Field>
            <Field label="الاسم بالإنجليزية"><TextInput value={form.name_en} onChange={set("name_en")} placeholder="Mosque name" /></Field>
            <Field label="نوع المسجد (يُحدد تلقائياً حسب الطاقة)">
              <div className="h-11 px-3 rounded-lg bg-qibla-bg border border-gray-200 flex items-center justify-between gap-2">
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-bold border"
                  style={{
                    backgroundColor: typeMarker.bg,
                    color: typeMarker.text,
                    borderColor: typeMarker.border,
                  }}
                >
                  {typeMarker.label}
                </span>
                <span className="text-[11px] text-qibla-muted">
                  جامع من {TYPE_CAPACITY_RANGES.jami} • جامع كبير من {TYPE_CAPACITY_RANGES.grand}
                </span>
              </div>
            </Field>
            <Field label="التصنيف">
              <SelectInput
                value={form.classification_id || "none"}
                title="التصنيف"
                onChange={(val) =>
                  setForm((prev) => ({
                    ...prev,
                    classification_id: val === "none" ? "" : val,
                  }))
                }
                options={[
                  { value: "none", label: "بدون تصنيف" },
                  ...(classifications || []).map((c) => ({
                    value: c.id,
                    label: c.classification_name,
                  })),
                ]}
              />
            </Field>
            <Field label="رقم المسجد"><TextInput value={form.mosque_number} onChange={set("mosque_number")} placeholder="1" /></Field>
            <Field label="الحي"><TextInput value={form.district} onChange={set("district")} placeholder="الزاهر" /></Field>
            <Field label="الموقع / العنوان"><TextInput value={form.address} onChange={set("address")} placeholder="الحي، مكة المكرمة" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="خط العرض (اختياري)"><TextInput value={form.latitude} onChange={set("latitude")} placeholder="21.4225" /></Field>
              <Field label="خط الطول (اختياري)"><TextInput value={form.longitude} onChange={set("longitude")} placeholder="39.8262" /></Field>
            </div>
          </div>

          {/* الطاقة الاستيعابية */}
          <div className="bg-qibla-surface rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-qibla-primary font-amiri">الطاقة الاستيعابية</h3>
            <div className="grid grid-cols-2 gap-3">
              <Field label="طاقة الرجال"><TextInput type="number" value={form.capacity_men} onChange={setNum("capacity_men")} /></Field>
              <Field label="طاقة النساء"><TextInput type="number" value={form.capacity_women} onChange={setNum("capacity_women")} /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="عدد المصليات"><TextInput type="number" value={form.number_of_prayer_halls} onChange={setNum("number_of_prayer_halls")} /></Field>
              <Field label="العدد الحالي للمصلين"><TextInput type="number" value={form.capacity_current} onChange={setNum("capacity_current")} /></Field>
            </div>
          </div>

          {/* الخدمات العامة */}
          <div className="bg-qibla-surface rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-qibla-primary font-amiri">الخدمات العامة</h3>
            <Toggle label="مصلى الرجال" checked={form.has_men_prayer_hall} onChange={setBool("has_men_prayer_hall")} />
            <Toggle label="مصلى النساء" checked={form.has_women_prayer_hall} onChange={setBool("has_women_prayer_hall")} />
            <Toggle label="المواقف" checked={form.has_parking} onChange={setBool("has_parking")} />
            <Toggle label="خطبة الجمعة" checked={form.friday_sermon} onChange={setBool("friday_sermon")} />
            <Toggle label="صلاة وخطبة العيد" checked={form.eid_prayer} onChange={setBool("eid_prayer")} />
            <Toggle label="تحفيظ القرآن" checked={form.quran_memorization} onChange={setBool("quran_memorization")} />
            <Toggle label="مصاحف متوفرة" checked={form.quran_available} onChange={setBool("quran_available")} />
            <Field label="خدمات إضافية">
              <textarea value={form.additional_services} onChange={set("additional_services")} rows={2} placeholder="..." className="w-full p-3 rounded-lg bg-qibla-surface border border-gray-200 text-base focus:outline-none focus:border-qibla-gold resize-none" />
            </Field>
          </div>

          {/* مرافق الرجال */}
          <div className="bg-qibla-surface rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-qibla-primary font-amiri">مرافق الرجال</h3>
            <Field label="عدد المصليات"><TextInput type="number" value={form.men_prayer_halls} onChange={setNum("men_prayer_halls")} /></Field>
            <Toggle label="مرافق الوضوء" checked={form.men_wudu_facilities} onChange={setBool("men_wudu_facilities")} />
            <Field label="عدد دورات المياه"><TextInput type="number" value={form.men_bathrooms} onChange={setNum("men_bathrooms")} /></Field>
            <Toggle label="خدمات ذوي الاحتياجات الخاصة" checked={form.men_special_needs} onChange={setBool("men_special_needs")} />
          </div>

          {/* مرافق النساء */}
          <div className="bg-qibla-surface rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-qibla-primary font-amiri">مرافق النساء</h3>
            <Field label="عدد المصليات"><TextInput type="number" value={form.women_prayer_halls} onChange={setNum("women_prayer_halls")} /></Field>
            <Toggle label="مرافق الوضوء" checked={form.women_wudu_facilities} onChange={setBool("women_wudu_facilities")} />
            <Field label="عدد دورات المياه"><TextInput type="number" value={form.women_bathrooms} onChange={setNum("women_bathrooms")} /></Field>
            <Toggle label="خدمات ذوي الاحتياجات الخاصة" checked={form.women_special_needs} onChange={setBool("women_special_needs")} />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="flex-1 h-12 bg-qibla-primary text-white rounded-xl font-bold disabled:opacity-50"
            >
              {saving ? "جاري الحفظ..." : "حفظ"}
            </button>
            <button
              onClick={onCancel}
              className="flex-1 h-12 bg-qibla-surface text-qibla-muted rounded-xl font-medium border border-gray-200"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}