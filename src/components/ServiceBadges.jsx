import { Accessibility, Car, Droplet, Book, Calendar, Users } from "lucide-react";

export const SERVICES = [
  { key: "quran_available", label: "مصاحف", Icon: Book },
  { key: "friday_sermon", label: "خطبة جمعة", Icon: Calendar },
  { key: "eid_prayer", label: "صلاة عيد", Icon: Calendar },
  { key: "men_special_needs", label: "وصول للجميع", Icon: Accessibility },
  { key: "men_parking", label: "مواقف", Icon: Car },
  { key: "men_wudu_facilities", label: "وضوء", Icon: Droplet },
];

export default function ServiceBadges({ mosque, size = "sm" }) {
  const active = SERVICES.filter((s) => mosque[s.key]);
  const hasWomen = (mosque.women_prayer_halls || 0) > 0;

  const iconSize = size === "sm" ? 16 : 20;
  const padding = size === "sm" ? "px-2.5 py-1.5" : "px-3 py-2";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  if (active.length === 0 && !hasWomen)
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
      {hasWomen && (
        <div
          className={`flex items-center gap-1.5 bg-qibla-bg border border-qibla-gold/30 rounded-lg ${padding}`}
        >
          <Users size={iconSize} className="text-qibla-secondary" />
          <span className={`${textSize} text-qibla-muted font-medium`}>مصلى نساء</span>
        </div>
      )}
    </div>
  );
}