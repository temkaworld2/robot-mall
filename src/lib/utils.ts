import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function isValidUrl(url?: string | null) { if (!url) return false; try { new URL(url); return true; } catch { return false; } }
export function formatPrice(amount: number) { const value = Math.round(Number.isFinite(amount) ? amount : 0); const sign = value < 0 ? '-' : ''; const digits = Math.abs(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); return `${sign}${digits}₮`; }
export function fileUrl(url?: string | null) { if (!url) return ''; if (url.startsWith('http') || url.startsWith('data:')) return url; const base = (process.env.NEXT_PUBLIC_ERXES_API_URL || process.env.NEXT_PUBLIC_ERXES_ENDPOINT || '').replace('/gateway/graphql', ''); return base ? base + '/read-file?key=' + url : url; }
