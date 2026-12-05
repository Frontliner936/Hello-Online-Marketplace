/** Build a direct WhatsApp chat URL from an expert's saved phone number. */
export function getWhatsAppUrl(phone: string | null | undefined): string | null {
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
  return `https://wa.me/${digits}`;
}
