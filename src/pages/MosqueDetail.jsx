import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapPin, Navigation, ArrowRight, Check, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { getStatus, getDistance, getTotalCapacity, getMosqueTypeMarker, USER_DEFAULT_LOCATION, hasCoordinates, formatDistance } from "@/lib/mosqueData";
import StarRating from "@/components/StarRating";
import CapacityBar from "@/components/CapacityBar";
import MapView from "@/components/MapView";
import NearbyServices from "@/components/NearbyServices";

const MOSQUE_IMG = "https://media.base44.com/images/public/6aa1100ce2c8d364457398fc/ab6f9f5b8_generated_f94ee5b4.jpg";

function FacilityRow({ label, available, icon }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-zinc-800 last:border-0">
      <span className="text-sm text-qibla-muted">{label}</span>
      {available ? (
        <Check size={18} className="text-qibla-available" />
      ) : (
        <X size={18} className="text-gray-300" />
      )}
    </div>
  );
}

export default function MosqueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mosque, setMosque] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [ratings, setRatings] = useState([]);
  const [newRating, setNewRating] = useState({ user_name: "", rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);
  const [ratingError, setRatingError] = useState("");

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    Promise.all([
      base44.entities.Mosques.get(id),
      base44.entities.UserRatings.filter({ mosque_id: id }, { sort: "-created_date", limit: 50 }),
    ])
      .then(([m, rPage]) => {
        setMosque(m);
        setRatings(rPage.items || rPage);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-qibla-muted">جاري التحميل...</p>
      </div>
    );
  }

  if (notFound || !mosque) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 p-6">
        <p className="text-lg text-qibla-muted">المسجد غير موجود</p>
        <button onClick={() => navigate("/mosques")} className="text-qibla-gold font-bold">
          العودة للقائمة
        </button>
      </div>
    );
  }

  const status = getStatus(mosque);
  const typeMarker = getMosqueTypeMarker(mosque);
  const totalCapacity = getTotalCapacity(mosque);
  const hasCoords = hasCoordinates(mosque);
  const distance = getDistance(USER_DEFAULT_LOCATION.lat, USER_DEFAULT_LOCATION.lng, mosque.latitude, mosque.longitude);
  const avgRating =
    ratings.length > 0 ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : 0;

  const submitRating = async () => {
    if (!newRating.user_name.trim() || !newRating.comment.trim()) return;
    const payload = {
      mosque_id: id,
      user_name: newRating.user_name,
      rating: newRating.rating,
      comment: newRating.comment,
    };
    // عرض المراجعة فوراً قبل تأكيد الطلب (Optimistic UI)
    const draft = { ...payload, id: `temp-${Date.now()}` };
    setRatings((prev) => [draft, ...prev]);
    setNewRating({ user_name: "", rating: 5, comment: "" });
    setRatingError("");
    setSubmitting(true);
    try {
      const created = await base44.entities.UserRatings.create(payload);
      setRatings((prev) => prev.map((r) => (r.id === draft.id ? created : r)));
    } catch (err) {
      // التراجع عن العرض المؤقت وإعادة بيانات النموذج عند فشل الطلب
      setRatings((prev) => prev.filter((r) => r.id !== draft.id));
      setNewRating({ user_name: payload.user_name, rating: payload.rating, comment: payload.comment });
      setRatingError(
        err?.response?.data?.error || err?.message || "تعذّر إرسال المراجعة، حاول مرة أخرى"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openDirections = () => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${mosque.latitude},${mosque.longitude}`,
      "_blank"
    );
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="relative h-52 shrink-0">
        <Image src={MOSQUE_IMG} fittingType="fill" className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-qibla-primary/90 via-qibla-primary/30 to-transparent" />
        <button onClick={() => navigate(-1)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur flex items-center justify-center" aria-label="رجوع">
          <ArrowRight size={22} className="text-qibla-primary" />
        </button>
        <div className="absolute bottom-4 right-4 left-4">
          <span
            className="inline-block mb-1 ml-1 px-2 py-0.5 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: typeMarker.bg,
              color: typeMarker.text,
              borderColor: typeMarker.border,
            }}
          >
            {typeMarker.label}
          </span>
          {mosque.mosque_number && (
            <span className="inline-block mb-1 px-2 py-0.5 rounded-full bg-white/20 text-white text-xs">
              رقم {mosque.mosque_number}
            </span>
          )}
          <h1 className="text-2xl font-bold text-white font-amiri">{mosque.name}</h1>
          <div className="flex items-center gap-1 text-white/90 text-sm mt-1 select-text">
            <MapPin size={14} />
            <span>{[mosque.district, mosque.address].filter(Boolean).join(" • ") || "غير محدد"}</span>
            <span>•</span>
            <span>{formatDistance(distance)}</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {hasCoords && (
          <button onClick={openDirections} className="w-full h-14 bg-qibla-gold text-qibla-primary text-lg font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
            <Navigation size={20} />
            ابدأ الاتجاهات
          </button>
        )}

        {/* الطاقة الاستيعابية */}
        {totalCapacity > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
            <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">الطاقة الاستيعابية</h2>
            <div className="flex justify-between text-sm text-qibla-muted mb-2">
              <span>الطاقة الكلية: {totalCapacity.toLocaleString("en-US")} مصلٍ</span>
              <span>الحالي: ~{(mosque.capacity_current || 0).toLocaleString("en-US")}</span>
            </div>
            <CapacityBar ratio={status.ratio} color={status.color} />
            <div className="flex items-center justify-between mt-3">
              <span className="text-sm text-qibla-muted">نسبة الازدحام: {Math.round(status.ratio * 100)}%</span>
              <span className="px-3 py-1 rounded-full text-sm font-bold text-white" style={{ backgroundColor: status.color }}>
                {status.label}
              </span>
            </div>
          </div>
        )}

        {/* مرافق الرجال */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">مرافق الرجال</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="p-2 rounded-lg bg-qibla-bg text-center">
              <p className="text-xs text-qibla-muted">الطاقة</p>
              <p className="text-lg font-bold text-qibla-primary">{(mosque.capacity_men || 0).toLocaleString("en-US")}</p>
            </div>
            <div className="p-2 rounded-lg bg-qibla-bg text-center">
              <p className="text-xs text-qibla-muted">المصليات</p>
              <p className="text-lg font-bold text-qibla-primary">{mosque.men_prayer_halls || 0}</p>
            </div>
          </div>
          <FacilityRow label="مرافق الوضوء" available={mosque.men_wudu_facilities} />
          <FacilityRow label={`دورات المياه (${mosque.men_bathrooms || 0})`} available={(mosque.men_bathrooms || 0) > 0} />
          <FacilityRow label="خدمات ذوي الاحتياجات الخاصة" available={mosque.men_special_needs} />
        </div>

        {/* مرافق النساء */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">مرافق النساء</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="p-2 rounded-lg bg-qibla-bg text-center">
              <p className="text-xs text-qibla-muted">الطاقة</p>
              <p className="text-lg font-bold text-qibla-primary">{(mosque.capacity_women || 0).toLocaleString("en-US")}</p>
            </div>
            <div className="p-2 rounded-lg bg-qibla-bg text-center">
              <p className="text-xs text-qibla-muted">المصليات</p>
              <p className="text-lg font-bold text-qibla-primary">{mosque.women_prayer_halls || 0}</p>
            </div>
          </div>
          <FacilityRow label="مرافق الوضوء" available={mosque.women_wudu_facilities} />
          <FacilityRow label={`دورات المياه (${mosque.women_bathrooms || 0})`} available={(mosque.women_bathrooms || 0) > 0} />
          <FacilityRow label="خدمات ذوي الاحتياجات الخاصة" available={mosque.women_special_needs} />
        </div>

        {/* الخدمات العامة */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">الخدمات العامة</h2>
          <FacilityRow label="مصلى الرجال" available={mosque.has_men_prayer_hall} />
          <FacilityRow label="مصلى النساء" available={mosque.has_women_prayer_hall} />
          <FacilityRow label="المواقف" available={mosque.has_parking} />
          <FacilityRow label="خطبة الجمعة" available={mosque.friday_sermon} />
          <FacilityRow label="صلاة وخطبة العيد" available={mosque.eid_prayer} />
          <FacilityRow label="تحفيظ القرآن" available={mosque.quran_memorization} />
          <FacilityRow label="مصاحف متوفرة" available={mosque.quran_available} />
          {mosque.additional_services && (
            <p className="text-sm text-qibla-muted mt-2 pt-2 border-t border-gray-50 dark:border-zinc-800 select-text">{mosque.additional_services}</p>
          )}
        </div>

        {/* خدمات حول المسجد */}
        <NearbyServices mosqueId={id} />

        {/* الموقع على الخريطة */}
        {hasCoords && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
            <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">الموقع على الخريطة</h2>
            <div className="h-44 rounded-xl overflow-hidden">
              <MapView userLocation={{ lat: mosque.latitude, lng: mosque.longitude }} mosques={[mosque]} height="100%" />
            </div>
          </div>
        )}

        {/* التقييمات */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-qibla-primary font-amiri">التقييمات والمراجعات</h2>
            {avgRating > 0 && (
              <div className="flex items-center gap-1">
                <StarRating value={avgRating} size={16} />
                <span className="text-sm text-qibla-muted">{avgRating.toFixed(1)}</span>
              </div>
            )}
          </div>

          <div className="space-y-3 mb-4 p-3 rounded-xl bg-qibla-bg">
            <input
              value={newRating.user_name}
              onChange={(e) => setNewRating({ ...newRating, user_name: e.target.value })}
              placeholder="اسمك"
              className="w-full h-11 px-3 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-base focus:outline-none focus:border-qibla-gold"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm text-qibla-muted">تقييمك:</span>
              <StarRating value={newRating.rating} size={24} interactive onChange={(v) => setNewRating({ ...newRating, rating: v })} />
            </div>
            <textarea
              value={newRating.comment}
              onChange={(e) => setNewRating({ ...newRating, comment: e.target.value })}
              placeholder="اكتب مراجعتك..."
              rows={3}
              className="w-full p-3 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-base focus:outline-none focus:border-qibla-gold resize-none"
            />
            {ratingError && <p className="text-sm text-red-600">{ratingError}</p>}
            <button
              onClick={submitRating}
              disabled={submitting || !newRating.user_name.trim() || !newRating.comment.trim()}
              className="w-full h-11 bg-qibla-primary text-white rounded-lg font-bold disabled:opacity-50"
            >
              {submitting ? "جاري الإرسال..." : "إرسال المراجعة"}
            </button>
          </div>

          {ratings.length === 0 ? (
            <p className="text-sm text-qibla-muted text-center py-4">لا توجد مراجعات بعد. كن أول من يراجع!</p>
          ) : (
            <div className="space-y-3">
              {ratings.map((r) => (
                <div key={r.id} className="p-3 rounded-xl border border-gray-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-qibla-primary">{r.user_name || "مستخدم"}</span>
                    <StarRating value={r.rating} size={14} />
                  </div>
                  <p className="text-sm text-qibla-muted leading-relaxed select-text">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}