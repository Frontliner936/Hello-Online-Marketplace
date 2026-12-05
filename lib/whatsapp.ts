/** Normalize expert phone numbers to WhatsApp's international digits-only format. */
export function normalizeWhatsAppPhone(phone: string | null | undefined): string | null {
  if (!phone?.trim()) return null;

  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);

  // Treat local Tanzanian numbers as country code 255, while preserving
  // numbers that already include a country code.
  if (digits.startsWith("2550")) {
    digits = `255${digits.slice(4)}`;
  } else if (digits.startsWith("0")) {
    digits = `255${digits.slice(1)}`;
  } else if (digits.length === 9) {
    digits = `255${digits}`;
  }

  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

/** Build an HTTPS WhatsApp chat URL for links that may use WhatsApp Web. */
export function getWhatsAppUrl(phone: string | null | undefined): string | null {
  const digits = normalizeWhatsAppPhone(phone);
  return digits ? `https://wa.me/${digits}` : null;
}

/** Build a native-app deep link; it intentionally does not fall back to WhatsApp Web. */
export function getWhatsAppAppUrl(phone: string | null | undefined, message?: string): string | null {
  const digits = normalizeWhatsAppPhone(phone);
  if (!digits) return null;
  const text = message ? `&text=${encodeURIComponent(message)}` : "";
  return `whatsapp://send?phone=${digits}${text}`;
}
