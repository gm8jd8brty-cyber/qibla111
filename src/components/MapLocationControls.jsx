import { useState, useEffect } from "react";
import { Share2, Copy, Loader2 } from "lucide-react";
import { shareText, copyText, locationMapUrl, formatLocationText } from "@/lib/share";

const MESSAGES = {
  shared: "تمت مشاركة موقعك",
  copied: "تم نسخ رابط الموقع",
  failed: "تعذّر النسخ، حاول مرة أخرى",
  cancelled: "",
};

export default function MapLocationControls({ getLocation }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const run = async (mode) => {
    setBusy(true);
    setMessage("");
    try {
      const loc = await getLocation();
      const url = locationMapUrl(loc.lat, loc.lng);
      const text = formatLocationText(loc.lat, loc.lng);
      const result =
        mode === "copy"
          ? await copyText(`${text}\n${url}`)
          : await shareText({ title: "موقعي الحالي", text, url });
      setMessage(MESSAGES[result] ?? "");
    } catch (err) {
      setMessage(
        err?.code === 1
          ? "يرجى السماح بالوصول إلى موقعك من إعدادات المتصفح"
          : "تعذّر تحديد موقعك حالياً"
      );
    } finally {
      setBusy(false);
    }
  };

  const buttonClass =
    "h-11 px-3 flex items-center gap-1.5 rounded-full bg-qibla-surface/95 backdrop-blur shadow-md border border-qibla-gold/40 text-xs font-bold text-qibla-primary active:scale-95 transition-transform disabled:opacity-60";

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <button onClick={() => run("share")} disabled={busy} className={buttonClass}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Share2 size={16} />}
          مشاركة موقعي
        </button>
        <button onClick={() => run("copy")} disabled={busy} className={buttonClass}>
          <Copy size={16} />
          نسخ الرابط
        </button>
      </div>
      {message && (
        <span className="px-3 py-1 rounded-full bg-qibla-primary/95 text-white text-[11px] shadow">
          {message}
        </span>
      )}
    </div>
  );
}