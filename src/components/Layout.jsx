import { Suspense } from "react";
import { NavLink, useLocation, useNavigate, useNavigationType, useOutlet } from "react-router-dom";
import { Map, List, Sparkles, Heart, Settings as SettingsIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import PageLoader from "@/components/PageLoader";

const NAV_ITEMS = [
  { to: "/home", label: "الخريطة", Icon: Map },
  { to: "/mosques", label: "القائمة", Icon: List },
  { to: "/recommendation", label: "اقتراح", Icon: Sparkles },
  { to: "/saved", label: "المحفوظات", Icon: Heart },
  { to: "/settings", label: "الإعدادات", Icon: SettingsIcon },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const outlet = useOutlet();
  const reduceMotion = useReducedMotion();

  // النقر على التبويب النشط يعيد ضبط الشاشة من البداية
  const handleTabClick = (event, to) => {
    if (location.pathname !== to) return;
    event.preventDefault();
    navigate(to, { replace: true });
  };

  // في الواجهة العربية (RTL) يبدأ الانتقال للأمام من اليسار، والرجوع من اليمين
  const isBack = navigationType === "POP";
  const offset = reduceMotion ? 0 : 28;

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
        <main
          className="relative flex-1 min-h-0 overflow-hidden"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.key}
              className="h-full"
              initial={{ x: isBack ? offset : -offset, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: isBack ? -offset : offset, opacity: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.26,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Suspense fallback={<PageLoader />}>{outlet}</Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
        <nav
          className="shrink-0 bg-white border-t border-gray-100 flex items-center justify-around px-1 pt-2"
          style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.5rem)" }}
        >
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={(event) => handleTabClick(event, to)}
              className="flex flex-col items-center gap-1 px-1.5 py-2 min-w-[56px]"
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={23}
                    className={isActive ? "text-qibla-primary" : "text-qibla-muted"}
                  />
                  <span
                    className={`text-[11px] font-medium ${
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