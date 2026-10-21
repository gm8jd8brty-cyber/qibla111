import { Book, Calendar, Car, Users } from "lucide-react";

export const SERVICES = [
  { key: "has_men_prayer_hall", label: "مصلى رجال", Icon: Users },
  { key: "has_women_prayer_hall", label: "مصلى نساء", Icon: Users },
  { key: "has_parking", label: "مواقف", Icon: Car },
  { key: "friday_sermon", label: "خطبة جمعة", Icon: Calendar },
  { key: "eid_prayer", label: "صلاة عيد", Icon: Calendar },
  { key: "quran_memorization", label: "تحفيظ قرآن", Icon: Book },
];

export default function ServiceBadges({ mosque, size = "sm" }) {
  const active = SERVICES.filter((s) => mosque[s.key]);

  const iconSize = size === "sm" ? 16 : 20;
  const padding = size === "sm" ? "px-2.5 py-1.5" : "px-3 py-2";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  if (active.length === 0)
    return <p className="text-sm text-qibla-muted">لا توجد خدمات مسجّلة</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {active.map((s) => {
        const Icon = s.Icon;
        return (
          <div
            key={s.key}
            className={`flex items-center gap-1.5 bg-qibla-bg border border-qibla-gold/30 rounded-lg ${padding}`}
          >
            <Icon size={iconSize} className="text-qibla-secondary" />
            <span className={`${textSize} text-qibla-muted font-medium`}>{s.label}</span>
          </div>
        );
      })}
    </div>
  );
}