export const COLORS = {
  primary: '#d97706',
  primaryDark: '#b45309',
  primaryLight: '#fef3c7',
  accent: '#f59e0b',
  danger: '#dc2626',
  success: '#16a34a',
  bg: '#fffbf5',
  surface: '#fff8ee',
  border: '#fde68a',
  text: '#1c1917',
  textSoft: '#57534e',
  textMuted: '#a8a29e',
} as const;

export const FONTS = {
  serif: "'Cormorant Garamond', Georgia, serif",
  sans: "'Inter', system-ui, sans-serif",
} as const;

export const BUSINESS = {
  name: 'AYK Jewelry',
  currency: 'GHS ',
  whatsapp: '+233000000000',
  email: 'hello@aykjewelry.com',
  maxImages: 3,
  maxQuantity: 50,
} as const;

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787';
