// بيانات تجريبية قابلة للتعديل للمساجد القريبة من المسجد الحرام

export const USER_DEFAULT_LOCATION = { lat: 21.4225, lng: 39.8262 }; // قرب الكعبة المشرفة

export const mosques = [
  {
    id: "rayah",
    name: "مسجد الراية",
    area: "العزيزية",
    lat: 21.4305,
    lng: 39.8315,
    capacity: 5000,
    current_count: 2100,
    rating: 4.6,
    has_wheelchair_ramp: true,
    has_stairs: true,
    has_ac: true,
    has_women_washroom: true,
    has_men_washroom: true,
    has_parking: true,
    elderly_accessible: true,
  },
  {
    id: "bayyad",
    name: "مسجد البياض",
    area: "الشبيكة",
    lat: 21.4168,
    lng: 39.8188,
    capacity: 3000,
    current_count: 2600,
    rating: 4.3,
    has_wheelchair_ramp: false,
    has_stairs: true,
    has_ac: true,
    has_women_washroom: true,
    has_men_washroom: true,
    has_parking: false,
    elderly_accessible: false,
  },
  {
    id: "aisha",
    name: "مسجد عائشة (التنعيم)",
    area: "التنعيم",
    lat: 21.448,
    lng: 39.793,
    capacity: 8000,
    current_count: 3200,
    rating: 4.8,
    has_wheelchair_ramp: true,
    has_stairs: true,
    has_ac: true,
    has_women_washroom: true,
    has_men_washroom: true,
    has_parking: true,
    elderly_accessible: true,
  },
  {
    id: "khadija",
    name: "مسجد خديجة",
    area: "العزيزية",
    lat: 21.415,
    lng: 39.84,
    capacity: 2500,
    current_count: 2300,
    rating: 4.1,
    has_wheelchair_ramp: true,
    has_stairs: false,
    has_ac: false,
    has_women_washroom: false,
    has_men_washroom: true,
    has_parking: false,
    elderly_accessible: true,
  },
  {
    id: "jin",
    name: "مسجد الجن",
    area: "الشبيكة",
    lat: 21.45,
    lng: 39.81,
    capacity: 1500,
    current_count: 600,
    rating: 4.4,
    has_wheelchair_ramp: true,
    has_stairs: true,
    has_ac: true,
    has_women_washroom: true,
    has_men_washroom: true,
    has_parking: true,
    elderly_accessible: true,
  },
  {
    id: "kabir",
    name: "مسجد الكبير",
    area: "المسفلة",
    lat: 21.41,
    lng: 39.82,
    capacity: 6000,
    current_count: 5700,
    rating: 4.2,
    has_wheelchair_ramp: false,
    has_stairs: true,
    has_ac: true,
    has_women_washroom: true,
    has_men_washroom: true,
    has_parking: false,
    elderly_accessible: false,
  },
  {
    id: "fahd",
    name: "مسجد الملك فهد",
    area: "العزيزية",
    lat: 21.435,
    lng: 39.845,
    capacity: 10000,
    current_count: 4500,
    rating: 4.7,
    has_wheelchair_ramp: true,
    has_stairs: true,
    has_ac: true,
    has_women_washroom: true,
    has_men_washroom: true,
    has_parking: true,
    elderly_accessible: true,
  },
  {
    id: "numrah",
    name: "مسجد نمرة",
    area: "عرفات",
    lat: 21.377,
    lng: 39.9,
    capacity: 20000,
    current_count: 8000,
    rating: 4.5,
    has_wheelchair_ramp: true,
    has_stairs: true,
    has_ac: false,
    has_women_washroom: true,
    has_men_washroom: true,
    has_parking: true,
    elderly_accessible: true,
  },
];

export function getStatus(mosque) {
  const ratio = mosque.current_count / mosque.capacity;
  if (ratio < 0.6) return { key: "available", label: "متاح", color: "#2E7D32", ratio };
  if (ratio < 0.85) return { key: "moderate", label: "ازدحام متوسط", color: "#ED6C02", ratio };
  return { key: "full", label: "مزدحم", color: "#D32F2F", ratio };
}

export function getDistance(lat1, lng1, lat2, lng2) {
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

export function getMosqueById(id) {
  return mosques.find((m) => m.id === id);
}

export function getRecommendation(userLat, userLng, preferences = {}) {
  return mosques
    .map((m) => {
      const distance = getDistance(userLat, userLng, m.lat, m.lng);
      const status = getStatus(m);
      const availabilityScore = (1 - status.ratio) * m.capacity;
      const distanceScore = 1 / (1 + distance);
      let serviceBonus = 0;
      if (preferences.elderly && m.elderly_accessible) serviceBonus += 0.3;
      if (preferences.accessibility && m.has_wheelchair_ramp) serviceBonus += 0.3;
      if (preferences.ac && m.has_ac) serviceBonus += 0.2;
      const score =
        distanceScore * 0.4 +
        (availabilityScore / 10000) * 0.35 +
        serviceBonus +
        (m.rating / 5) * 0.1;
      return { mosque: m, distance, status, score };
    })
    .sort((a, b) => b.score - a.score);
}