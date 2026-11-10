// رموز وألوان تصنيفات المساجد
// مسجد: أبيض • جامع: أخضر فاتح • جامع كبير: أخضر غامق

const SMALL_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0D3B2E" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c-1.1 1-1.7 2-1.7 3.1h3.4C13.7 6 13.1 5 12 4Z"/><path d="M7.5 20.5v-5a4.5 4.5 0 0 1 9 0v5"/><path d="M4 20.5h16"/></svg>`;

const JAMI_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c-1.4 1.2-2.1 2.4-2.1 3.5h4.2c0-1.1-.7-2.3-2.1-3.5Z"/><path d="M7 20.5v-6.5a5 5 0 0 1 10 0v6.5"/><path d="M4.5 20.5V9.5"/><path d="M19.5 20.5V9.5"/><path d="M2.5 20.5h19"/></svg>`;

const GRAND_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1.8c-1.6 1.3-2.4 2.6-2.4 3.8h4.8c0-1.2-.8-2.5-2.4-3.8Z"/><path d="M8 21v-7a4 4 0 0 1 8 0v7"/><path d="M5 21v-9.5"/><path d="M19 21V11.5"/><path d="M3 21v-4"/><path d="M21 21v-4"/><path d="M1.5 21h21"/></svg>`;

export const MOSQUE_TYPE_MARKERS = {
  small: { label: "مسجد", size: 28, bg: "#FFFFFF", border: "#0D3B2E", text: "#0D3B2E", svg: SMALL_SVG },
  jami: { label: "جامع", size: 34, bg: "#4E9E76", border: "#FFFFFF", text: "#FFFFFF", svg: JAMI_SVG },
  grand: { label: "جامع كبير", size: 40, bg: "#0D3B2E", border: "#FFFFFF", text: "#FFFFFF", svg: GRAND_SVG },
};

export const TYPE_MARKER_ORDER = ["small", "jami", "grand"];