import { Accessibility, TrendingUp, Snowflake, Droplet, Car } from "lucide-react";

export const SERVICES = [
  { key: "has_wheelchair_ramp", label: "منحدر للكراسي", Icon: Accessibility },
  { key: "has_stairs", label: "درج", Icon: TrendingUp },
  { key: "has_ac", label: "تكييف", Icon: Snowflake },
  { key: "has_women_washroom", label: "دورات مياه للنساء", Icon: Droplet },
  { key: "has_men_washroom", label: "دورات مياه للرجال", Icon: Droplet },
  { key: "has_parking", label: "مواقف سيارات", Icon: Car },
];

export default function ServiceBadges({ mosque, size = "sm" }) {
  const active = SERVICES.filter((s) => mosque[s.key]);
  if (active.length === 0)
    return <p className="text-sm text-qibla-muted">لا توجد خدمات مسجّلة</p>;

  const iconSize = size === "sm" ? 16 : 20;
  const padding = size === "sm" ? "px-2.5 py-1.5" : "px-3 py-2";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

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