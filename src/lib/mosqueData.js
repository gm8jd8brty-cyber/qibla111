// أدوات مساعدة للتعامل مع بيانات المساجد من قاعدة البيانات
import { MOSQUE_TYPE_MARKERS } from "@/lib/mapIcons";

export const USER_DEFAULT_LOCATION = { lat: 21.4225, lng: 39.8262 }; // قرب الكعبة المشرفة

export const NEARBY_RADIUS_KM = 10; // نطاق عرض المساجد القريبة حول المستخدم

// أقصى عدد مساجد يُجلب في الطلب الواحد لتقليل زمن الترتيب والحساب على الجوال
export const MOSQUE_FETCH_LIMIT = 120;

// نطاقات الطاقة الاستيعابية التي تحدد تصنيف المسجد
export const TYPE_CAPACITY_RANGES = {
  jami: 500, // من 500 مصلٍ يُعد جامعاً
  grand: 2000, // من 2000 مصلٍ يُعد جامعاً كبيراً
};

// تصنيف المسجد حسب الطاقة الاستيعابية
export function getMosqueTypeKeyFromCapacity(totalCapacity) {
  const total = Number(totalCapacity) || 0;
  if (total >= TYPE_CAPACITY_RANGES.grand) return "grand";
  if (total >= TYPE_CAPACITY_RANGES.jami) return "jami";
  return "small";
}

// مفتاح نوع المسجد لاختيار الرمز على الخريطة
export function getMosqueTypeKey(mosque) {
  const total = getTotalCapacity(mosque);
  if (total > 0) return getMosqueTypeKeyFromCapacity(total);
  const type = mosque?.mosque_type;
  if (type === "جامع كبير") return "grand";
  if (type === "جامع") return "jami";
  return "small";
}

// رمز ولون تصنيف المسجد
export function getMosqueTypeMarker(mosque) {
  return MOSQUE_TYPE_MARKERS[getMosqueTypeKey(mosque)] || MOSQUE_TYPE_MARKERS.small;
}

export function hasCoordinates(mosque) {
  return typeof mosque?.latitude === "number" && typeof mosque?.longitude === "number";
}

export function formatDistance(distance) {
  return typeof distance === "number" ? `${distance.toFixed(1)} كم` : "غير محدد";
}

export function getDistance(lat1, lng1, lat2, lng2) {
  if ([lat1, lng1, lat2, lng2].some((v) => typeof v !== "number" || Number.isNaN(v))) return null;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getTotalCapacity(mosque) {
  return (mosque.capacity_men || 0) + (mosque.capacity_women || 0);
}

export function getStatus(mosque) {
  const total = getTotalCapacity(mosque);
  if (!total) return { key: "unknown", label: "السعة غير محددة", color: "#9CA3AF", ratio: 0 };
  const ratio = (mosque.capacity_current || 0) / total;
  if (ratio < 0.6) return { key: "available", label: "متاح", color: "#2E7D32", ratio };
  if (ratio < 0.85) return { key: "moderate", label: "ازدحام متوسط", color: "#ED6C02", ratio };
  return { key: "full", label: "مزدحم", color: "#D32F2F", ratio };
}

export function getRecommendation(mosques, userLat, userLng, preferences = {}) {
  return mosques
    .map((m) => {
      const distance = getDistance(userLat, userLng, m.latitude, m.longitude);
      const status = getStatus(m);
      const totalCap = getTotalCapacity(m);
      const availabilityScore = (1 - status.ratio) * totalCap;
      const distanceScore = distance === null ? 0 : 1 / (1 + distance);
      let serviceBonus = 0;
      if (preferences.special_needs && (m.men_special_needs || m.women_special_needs)) serviceBonus += 0.3;
      if (preferences.women_prayer && (m.has_women_prayer_hall || m.women_prayer_halls > 0)) serviceBonus += 0.2;
      if (preferences.friday && m.friday_sermon) serviceBonus += 0.2;
      const score =
        distanceScore * 0.4 +
        (availabilityScore / 10000) * 0.35 +
        serviceBonus + 0.1;
      return { mosque: m, distance, status, score };
    })
    .sort((a, b) => b.score - a.score);
}