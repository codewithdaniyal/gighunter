import type { Application, ApplicationFormData, ApplicationStats, DashboardData, PaginationState } from "@/types"
import { API_URL, API_ENDPOINTS, API_TIMEOUT, API_RETRY } from "@/config/api"

// Helper function for making API requests
async function fetchApi<T>(
  url: string,
  options: RequestInit = {},
  retries: number = API_RETRY.maxAttempts
): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT)

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "An error occurred" }))
      throw new Error(error.message || `HTTP error! status: ${response.status}`)
    }

    return response.json()
  } catch (error) {
    clearTimeout(timeoutId)

    if (retries > 0 && !(error instanceof TypeError)) {
      await new Promise((resolve) => setTimeout(resolve, API_RETRY.delay))
      return fetchApi(url, options, retries - 1)
    }

    throw error
  }
}

// Applications API
export const applicationsApi = {
  // Get all applications with optional filters
  async getAll(params?: {
    page?: number
    limit?: number
    status?: string
    platform?: string
    search?: string
    sortBy?: string
    sortOrder?: "asc" | "desc"
  }): Promise<{ data: Application[]; pagination: PaginationState }> {
    const searchParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value))
        }
      })
    }

    const url = `${API_URL}${API_ENDPOINTS.applications}?${searchParams.toString()}`
    return fetchApi(url)
  },

  // Get single application by ID
  async getById(id: string): Promise<Application> {
    const url = `${API_URL}${API_ENDPOINTS.application(id)}`
    return fetchApi(url)
  },

  // Create new application
  async create(data: ApplicationFormData): Promise<Application> {
    return fetchApi(API_URL + API_ENDPOINTS.applications, {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  // Update existing application
  async update(id: string, data: Partial<ApplicationFormData>): Promise<Application> {
    return fetchApi(API_URL + API_ENDPOINTS.application(id), {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  // Delete application
  async delete(id: string): Promise<void> {
    await fetchApi(API_URL + API_ENDPOINTS.application(id), {
      method: "DELETE",
    })
  },

  // Update application status
  async updateStatus(id: string, status: string, notes?: string): Promise<Application> {
    return fetchApi(API_URL + API_ENDPOINTS.application(id), {
      method: "PATCH",
      body: JSON.stringify({ status, notes }),
    })
  },

  // Bulk delete applications
  async bulkDelete(ids: string[]): Promise<void> {
    await fetchApi(API_URL + API_ENDPOINTS.applications + "/bulk", {
      method: "DELETE",
      body: JSON.stringify({ ids }),
    })
  },
}

// Analytics API
export const analyticsApi = {
  // Get overall stats
  async getStats(): Promise<ApplicationStats> {
    return fetchApi(API_URL + API_ENDPOINTS.analytics)
  },

  // Get dashboard data
  async getDashboard(): Promise<DashboardData> {
    return fetchApi(API_URL + API_ENDPOINTS.dashboard)
  },

  // Get platform breakdown
  async getPlatformBreakdown(): Promise<Record<string, number>> {
    return fetchApi(API_URL + API_ENDPOINTS.analytics + "/platforms")
  },

  // Get salary trends
  async getSalaryTrends(period?: string): Promise<{ month: string; avgSalary: number }[]> {
    const url = period
      ? `${API_URL}${API_ENDPOINTS.analytics}/salary?period=${period}`
      : API_URL + API_ENDPOINTS.analytics + "/salary"
    return fetchApi(url)
  },

  // Export data
  async export(format: "csv" | "json" = "csv"): Promise<Blob> {
    const response = await fetch(`${API_URL}${API_ENDPOINTS.export}?format=${format}`)
    return response.blob()
  },
}

// Utility functions
export async function withLoading<T>(
  promise: Promise<T>,
  setLoading: (loading: boolean) => void
): Promise<T> {
  setLoading(true)
  try {
    return await promise
  } finally {
    setLoading(false)
  }
}

export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  return "An unexpected error occurred"
}
