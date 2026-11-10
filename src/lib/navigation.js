// الرجوع خطوة للخلف، وإن لم يوجد سجل تنقّل كافٍ نعود إلى الشاشة الرئيسية
export function goBack(navigate, fallback = "/home") {
  if (typeof window !== "undefined" && window.history.length <= 1) {
    navigate(fallback, { replace: true });
    return;
  }
  navigate(-1);
}