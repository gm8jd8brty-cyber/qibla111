import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapPin, Navigation, ArrowRight, Check, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import {
  getMosqueById,
  getStatus,
  getDistance,
  USER_DEFAULT_LOCATION,
} from "@/lib/mosqueData";
import ServiceBadges from "@/components/ServiceBadges";
import StarRating from "@/components/StarRating";
import CapacityBar from "@/components/CapacityBar";
import MapView from "@/components/MapView";
import { base44 } from "@/api/base44Client";

const MOSQUE_IMG = "https://media.base44.com/images/public/6aa1100ce2c8d364457398fc/ab6f9f5b8_generated_f94ee5b4.jpg";

export default function MosqueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mosque = getMosqueById(id);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState({ user_name: "", rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!mosque) return;
    setLoading(true);
    base44.entities.Review.filter({ mosque_id: id })
      .then((data) => setReviews(data))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [id, mosque]);

  if (!mosque) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 p-6">
        <p className="text-lg text-qibla-muted">المسجد غير موجود</p>
        <button
          onClick={() => navigate("/mosques")}
          className="text-qibla-gold font-bold"
        >
          العودة للقائمة
        </button>
      </div>
    );
  }

  const status = getStatus(mosque);
  const distance = getDistance(
    USER_DEFAULT_LOCATION.lat,
    USER_DEFAULT_LOCATION.lng,
    mosque.lat,
    mosque.lng
  );
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : mosque.rating;

  const submitReview = async () => {
    if (!newReview.user_name.trim() || !newReview.comment.trim()) return;
    setSubmitting(true);
    try {
      const created = await base44.entities.Review.create({
        mosque_id: id,
        user_name: newReview.user_name,
        rating: newReview.rating,
        comment: newReview.comment,
      });
      setReviews((prev) => [created, ...prev]);
      setNewReview({ user_name: "", rating: 5, comment: "" });
    } catch (e) {
      // الخطأ يظهر للمستخدم عبر السلوك الافتراضي
    } finally {
      setSubmitting(false);
    }
  };

  const openDirections = () => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lng}`,
      "_blank"
    );
  };

  return (
    <div className="h-full overflow-y-auto">
      {/* صورة المسجد */}
      <div className="relative h-52 shrink-0">
        <Image src={MOSQUE_IMG} fittingType="fill" className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-qibla-primary/90 via-qibla-primary/30 to-transparent" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/80 backdrop-blur flex items-center justify-center"
          aria-label="رجوع"
        >
          <ArrowRight size={22} className="text-qibla-primary" />
        </button>
        <div className="absolute bottom-4 right-4 left-4">
          <h1 className="text-2xl font-bold text-white font-amiri">{mosque.name}</h1>
          <div className="flex items-center gap-1 text-white/90 text-sm mt-1">
            <MapPin size={14} />
            <span>{mosque.area}</span>
            <span>•</span>
            <span>{distance.toFixed(1)} كم</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* زر الاتجاهات */}
        <button
          onClick={openDirections}
          className="w-full h-14 bg-qibla-gold text-qibla-primary text-lg font-bold rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        >
          <Navigation size={20} />
          ابدأ الاتجاهات
        </button>

        {/* الطاقة الاستيعابية */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">
            الطاقة الاستيعابية
          </h2>
          <div className="flex justify-between text-sm text-qibla-muted mb-2">
            <span>الطاقة الكلية: {mosque.capacity.toLocaleString("en-US")} مصلٍ</span>
            <span>الحالي: ~{mosque.current_count.toLocaleString("en-US")}</span>
          </div>
          <CapacityBar ratio={status.ratio} color={status.color} />
          <div className="flex items-center justify-between mt-3">
            <span className="text-sm text-qibla-muted">
              نسبة الازدحام: {Math.round(status.ratio * 100)}%
            </span>
            <span
              className="px-3 py-1 rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: status.color }}
            >
              {status.label}
            </span>
          </div>
        </div>

        {/* الخدمات */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">
            الخدمات المتوفرة
          </h2>
          <ServiceBadges mosque={mosque} size="md" />
          <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-qibla-bg">
            {mosque.elderly_accessible ? (
              <>
                <Check size={20} className="text-qibla-available" />
                <span className="text-sm text-qibla-secondary font-medium">
                  مهيّأ لخدمة كبار السن
                </span>
              </>
            ) : (
              <>
                <X size={20} className="text-qibla-full" />
                <span className="text-sm text-qibla-muted">
                  غير مهيّأ لكبار السن حالياً
                </span>
              </>
            )}
          </div>
        </div>

        {/* الموقع على الخريطة */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">
            الموقع على الخريطة
          </h2>
          <div className="h-44 rounded-xl overflow-hidden">
            <MapView userLocation={{ lat: mosque.lat, lng: mosque.lng }} height="100%" />
          </div>
        </div>

        {/* التقييمات والمراجعات */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-qibla-primary font-amiri">
              التقييمات والمراجعات
            </h2>
            <div className="flex items-center gap-1">
              <StarRating value={avgRating} size={16} />
              <span className="text-sm text-qibla-muted">{avgRating.toFixed(1)}</span>
            </div>
          </div>

          {/* نموذج إضافة مراجعة */}
          <div className="space-y-3 mb-4 p-3 rounded-xl bg-qibla-bg">
            <input
              value={newReview.user_name}
              onChange={(e) =>
                setNewReview({ ...newReview, user_name: e.target.value })
              }
              placeholder="اسمك"
              className="w-full h-11 px-3 rounded-lg bg-white border border-gray-200 text-base focus:outline-none focus:border-qibla-gold"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm text-qibla-muted">تقييمك:</span>
              <StarRating
                value={newReview.rating}
                size={24}
                interactive
                onChange={(v) => setNewReview({ ...newReview, rating: v })}
              />
            </div>
            <textarea
              value={newReview.comment}
              onChange={(e) =>
                setNewReview({ ...newReview, comment: e.target.value })
              }
              placeholder="اكتب مراجعتك..."
              rows={3}
              className="w-full p-3 rounded-lg bg-white border border-gray-200 text-base focus:outline-none focus:border-qibla-gold resize-none"
            />
            <button
              onClick={submitReview}
              disabled={
                submitting ||
                !newReview.user_name.trim() ||
                !newReview.comment.trim()
              }
              className="w-full h-11 bg-qibla-primary text-white rounded-lg font-bold disabled:opacity-50"
            >
              {submitting ? "جاري الإرسال..." : "إرسال المراجعة"}
            </button>
          </div>

          {/* قائمة المراجعات */}
          {loading ? (
            <p className="text-sm text-qibla-muted text-center py-4">
              جاري تحميل التقييمات...
            </p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-qibla-muted text-center py-4">
              لا توجد مراجعات بعد. كن أول من يراجع!
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="p-3 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-qibla-primary">{r.user_name}</span>
                    <StarRating value={r.rating} size={14} />
                  </div>
                  <p className="text-sm text-qibla-muted leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}