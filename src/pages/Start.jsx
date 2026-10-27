import { useNavigate } from "react-router-dom";
import { Image } from "@/components/ui/image";

const MAKKAH_BG = "https://media.base44.com/images/public/6aa1100ce2c8d364457398fc/703ffdb4f_generated_279acf68.jpg";

export default function Start() {
  const navigate = useNavigate();

  return (
    <div
      className="h-screen w-full flex items-center justify-center md:p-6 overflow-hidden"
      style={{ backgroundColor: "#0D3B2E" }}
    >
      <div className="relative w-full max-w-[480px] h-full md:h-[92vh] md:rounded-[2.5rem] md:shadow-2xl md:border-[6px] md:border-qibla-primary overflow-hidden">
        {/* الخلفية */}
        <div className="absolute inset-0">
          <Image src={MAKKAH_BG} fittingType="fill" className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-b from-qibla-primary/70 via-qibla-primary/55 to-qibla-primary/90" />
        </div>

        {/* المحتوى */}
        <div className="relative h-full flex flex-col items-center justify-center px-8 text-center">
          <div className="w-32 h-32 rounded-full border-2 border-qibla-gold flex items-center justify-center mb-8 bg-qibla-primary/40 backdrop-blur-sm shadow-2xl">
            <span className="font-amiri text-4xl text-qibla-gold leading-none">قِبلة</span>
          </div>
          <p className="text-xl text-white/95 font-medium tracking-wide">
            حيث تكون الصلاة أقرب
          </p>
        </div>

        {/* زر البداية */}
        <div
          className="absolute bottom-0 left-0 right-0 p-6"
          style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 2.5rem)" }}
        >
          <button
            onClick={() => navigate("/login")}
            className="w-full h-14 bg-qibla-gold text-qibla-primary text-lg font-bold rounded-2xl shadow-lg active:scale-[0.98] transition-transform"
          >
            ابحث عن أقرب مسجد
          </button>
        </div>
      </div>
    </div>
  );
}