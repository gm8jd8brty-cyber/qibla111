import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Mail, Trash2, User, AlertTriangle, Moon, Sun, Smartphone } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { goBack } from "@/lib/navigation";
import useTheme from "@/hooks/useTheme";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const THEME_OPTIONS = [
  { value: "system", label: "النظام", Icon: Smartphone },
  { value: "light", label: "فاتح", Icon: Sun },
  { value: "dark", label: "داكن", Icon: Moon },
];

export default function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    base44.auth
      .me()
      .then(setUser)
      .catch((err) => {
        if (err?.status === 401 || err?.response?.status === 401) {
          base44.auth.redirectToLogin(window.location.href);
        } else {
          throw err;
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setError("");
    try {
      const res = await base44.functions.invoke("deleteAccount", {});
      if (res?.data?.success !== true) {
        throw new Error(res?.data?.error || "delete failed");
      }
      await base44.auth.logout("/");
    } catch {
      setError("تعذّر حذف الحساب. الرجاء المحاولة مرة أخرى.");
      setDeleting(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <header className="sticky top-0 z-10 bg-qibla-surface border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => goBack(navigate)}
          className="w-10 h-10 rounded-full bg-qibla-bg flex items-center justify-center"
          aria-label="رجوع"
        >
          <ArrowRight size={20} className="text-qibla-primary" />
        </button>
        <h1 className="text-xl font-bold text-qibla-primary font-amiri">الإعدادات</h1>
      </header>

      <div className="p-4 space-y-5">
        {/* الحساب */}
        <div className="bg-qibla-surface rounded-2xl p-4 border border-gray-100">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri mb-3">الحساب</h2>
          {loading ? (
            <p className="text-sm text-qibla-muted">جاري التحميل...</p>
          ) : user ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-qibla-primary">
                <User size={18} className="text-qibla-gold" />
                <span className="font-medium">{user.full_name || "مستخدم"}</span>
              </div>
              <div className="flex items-center gap-2 text-qibla-muted">
                <Mail size={18} className="text-qibla-gold" />
                <span className="text-sm" dir="ltr">
                  {user.email}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-qibla-muted">تعذّر تحميل بيانات الحساب.</p>
          )}
        </div>

        {/* المظهر */}
        <div className="bg-qibla-surface rounded-2xl p-4 border border-gray-100">
          <h2 className="text-lg font-bold text-qibla-primary font-amiri">المظهر</h2>
          <p className="text-sm text-qibla-muted mt-1">
            اختر «النظام» ليتبع التطبيق وضع جهازك، أو ثبّت الوضع الفاتح أو الداكن.
          </p>
          <div
            role="group"
            aria-label="وضع المظهر"
            className="mt-3 grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-qibla-bg"
          >
            {THEME_OPTIONS.map(({ value, label, Icon }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  aria-pressed={active}
                  className={`h-12 rounded-lg flex items-center justify-center gap-1.5 text-sm font-bold transition-colors ${
                    active ? "bg-qibla-primary text-white shadow-sm" : "text-qibla-muted"
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* حذف الحساب */}
        <div className="bg-qibla-surface rounded-2xl p-4 border border-red-100">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={18} className="text-qibla-full" />
            <h2 className="text-lg font-bold text-qibla-primary font-amiri">حذف الحساب</h2>
          </div>
          <p className="text-sm text-qibla-muted leading-relaxed mb-4">
            سيتم حذف حسابك ومراجعاتك نهائيًا، ولا يمكن التراجع عن هذا الإجراء.
          </p>

          {error && <p className="text-sm text-qibla-full mb-3">{error}</p>}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                disabled={deleting || !user}
                className="w-full h-12 rounded-xl border border-qibla-full text-qibla-full font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Trash2 size={18} />
                {deleting ? "جاري الحذف..." : "حذف حسابي"}
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent dir="rtl" className="max-w-[420px] rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-amiri text-qibla-primary">
                  تأكيد حذف الحساب
                </AlertDialogTitle>
                <AlertDialogDescription className="leading-relaxed">
                  هل أنت متأكد؟ سيتم إنهاء جلستك وحذف حسابك ومراجعاتك بشكل نهائي.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel className="rounded-xl">إلغاء</AlertDialogCancel>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="h-10 px-4 rounded-xl bg-qibla-full text-white font-bold disabled:opacity-50"
                >
                  {deleting ? "جاري الحذف..." : "نعم، احذف حسابي"}
                </button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}