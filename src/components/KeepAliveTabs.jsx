import { Suspense, useRef } from "react";
import { useNavigationType } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import PageLoader from "@/components/PageLoader";

// شاشات التبويب السفلية — تبقى محمّلة بعد أول زيارة
export const TAB_PATHS = ["/home", "/mosques", "/recommendation", "/saved", "/settings"];

export default function KeepAliveTabs({ activePath, outlet }) {
  const cache = useRef(new Map());
  const navigationType = useNavigationType();
  const reduceMotion = useReducedMotion();

  const isTab = TAB_PATHS.includes(activePath);

  // تُحفظ نسخة الشاشة عند أول فتحها وتبقى محمّلة (بحالتها وسجل تمريرها)
  if (isTab && outlet) cache.current.set(activePath, outlet);

  // في الواجهة العربية (RTL) يبدأ انتقال الرجوع من اليمين
  const offset = reduceMotion ? 0 : 28;
  const isBack = navigationType === "POP";

  return (
    <>
      {[...cache.current.entries()].map(([path, element]) => {
        const isActive = path === activePath;
        return (
          <div
            key={path}
            className={`h-full${isActive ? "" : " hidden"}`}
            aria-hidden={!isActive}
          >
            <Suspense fallback={<PageLoader />}>{element}</Suspense>
          </div>
        );
      })}

      {!isTab && outlet && (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePath}
            className="h-full"
            initial={{ x: isBack ? offset : -offset, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.26,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Suspense fallback={<PageLoader />}>{outlet}</Suspense>
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}