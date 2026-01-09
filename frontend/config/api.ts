// API Configuration
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export const API_ENDPOINTS = {
  applications: "/api/applications",
  application: (id: string) => `/api/applications/${id}`,
  analytics: "/api/analytics",
  dashboard: "/api/dashboard",
  export: "/api/export",
} as const

// Request timeout in milliseconds
export const API_TIMEOUT = 10000

// Retry configuration
export const API_RETRY = {
  maxAttempts: 3,
  delay: 1000,
}
