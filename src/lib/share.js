// أدوات المشاركة والنسخ والاتجاهات

export function locationMapUrl(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function mosqueShareUrl(mosque) {
  return `${window.location.origin}/mosque/${mosque.id}`;
}

export function formatLocationText(lat, lng) {
  return `موقعي الحالي: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return "copied";
  } catch {
    return "failed";
  }
}

// يفتح نافذة المشاركة إن توفرت، وإلا ينسخ النص والرابط
export async function shareText({ title, text, url }) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (err) {
      if (err?.name === "AbortError") return "cancelled";
    }
  }
  return copyText([text, url].filter(Boolean).join("\n"));
}