import { Outlet, NavLink } from "react-router-dom";
import { Map, List, Sparkles, Heart } from "lucide-react";

const NAV_ITEMS = [
  { to: "/home", label: "الخريطة", Icon: Map },
  { to: "/mosques", label: "القائمة", Icon: List },
  { to: "/recommendation", label: "اقتراح", Icon: Sparkles },
  { to: "/saved", label: "المحفوظات", Icon: Heart },
];

export default function Layout() {
  return (
    <div
      className="relative h-screen w-full flex items-center justify-center md:p-6 overflow-hidden"
      style={{ backgroundColor: "#0D3B2E" }}
    >
      {/* خلفية مكّة الجوية لسطح المكتب */}
      <div className="hidden md:block absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, #135D48 0%, #0D3B2E 55%, #061a12 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            background:
              "radial-gradient(circle at 50% 40%, #C5A059 0%, transparent 45%)",
          }}
        />
      </div>

      {/* إطار الجوال */}
      <div className="relative w-full max-w-[480px] h-full md:h-[92vh] bg-qibla-bg md:rounded-[2.5rem] md:shadow-2xl md:border-[6px] md:border-qibla-primary overflow-hidden flex flex-col z-10">
        <main className="flex-1 min-h-0 overflow-hidden">
          <Outlet />
        </main>
        <nav className="shrink-0 bg-white border-t border-gray-100 flex items-center justify-around px-1 py-2">
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="flex flex-col items-center gap-1 px-3 py-2 min-w-[64px]"
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={24}
                    className={isActive ? "text-qibla-primary" : "text-qibla-muted"}
                  />
                  <span
                    className={`text-xs font-medium ${
                      isActive ? "text-qibla-primary" : "text-qibla-muted"
                    }`}
                  >
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}