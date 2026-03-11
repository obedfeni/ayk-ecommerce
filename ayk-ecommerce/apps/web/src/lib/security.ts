export function validateGhanaPhone(phone: string): boolean {
  const clean = phone.replace(/\s/g, '');
  return /^(0)(20|23|24|25|26|27|28|50|54|55|56|57|59)\d{7}$/.test(clean);
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>'"]/g, '')
    .replace(/javascript:/gi, '')
    .slice(0, 200);
}

export function generateCsrfToken(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}
