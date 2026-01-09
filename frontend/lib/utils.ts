import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | null | undefined, currency: string = "USD"): string {
  if (amount === null || amount === undefined) return "Not specified";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "Not set";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function formatDateShort(date: string | Date | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(d);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    Applied: "bg-blue-500 text-white",
    Screening: "bg-purple-500 text-white",
    Interview: "bg-yellow-500 text-black",
    "Technical Test": "bg-orange-500 text-white",
    Offer: "bg-green-500 text-white",
    Accepted: "bg-emerald-500 text-white",
    Rejected: "bg-red-500 text-white",
    Withdrawn: "bg-gray-500 text-white",
  };
  return colors[status] || "bg-gray-500 text-white";
}

export function getStatusBgLight(status: string): string {
  const colors: Record<string, string> = {
    Applied: "bg-blue-50 text-blue-700 border-blue-200",
    Screening: "bg-purple-50 text-purple-700 border-purple-200",
    Interview: "bg-yellow-50 text-yellow-700 border-yellow-200",
    "Technical Test": "bg-orange-50 text-orange-700 border-orange-200",
    Offer: "bg-green-50 text-green-700 border-green-200",
    Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
    Withdrawn: "bg-gray-50 text-gray-700 border-gray-200",
  };
  return colors[status] || "bg-gray-50 text-gray-700 border-gray-200";
}

export function getStatusBgDark(status: string): string {
  const colors: Record<string, string> = {
    Applied: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    Screening: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    Interview: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    "Technical Test": "bg-orange-500/20 text-orange-400 border-orange-500/30",
    Offer: "bg-green-500/20 text-green-400 border-green-500/30",
    Accepted: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    Rejected: "bg-red-500/20 text-red-400 border-red-500/30",
    Withdrawn: "bg-gray-500/20 text-gray-400 border-gray-500/30",
  };
  return colors[status] || "bg-gray-500/20 text-gray-400 border-gray-500/30";
}

export function getPlatformIcon(platform: string): string {
  const icons: Record<string, string> = {
    LinkedIn: "linkedin",
    Upwork: "upwork",
    Fiverr: "fiverr",
    Indeed: "indeed",
    Direct: "building",
    Other: "globe",
  };
  return icons[platform] || "globe";
}

export function calculateDaysAgo(date: string | Date): number {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getDaysUntil(date: string | Date): number | null {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  if (diff < 0) return null;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}
