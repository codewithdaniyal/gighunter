"use client"

import * as React from "react"
import { applicationsApi, withLoading, handleApiError } from "@/lib/api"
import type { Application, ApplicationFormData, PaginationState } from "@/types"

interface UseApplicationsOptions {
  initialLoad?: boolean
  pageSize?: number
}

interface UseApplicationsReturn {
  applications: Application[]
  pagination: PaginationState
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
  createApplication: (data: ApplicationFormData) => Promise<Application | null>
  updateApplication: (id: string, data: Partial<ApplicationFormData>) => Promise<Application | null>
  deleteApplication: (id: string) => Promise<boolean>
  setPage: (page: number) => void
  setFilters: (filters: Record<string, string>) => void
}

export function useApplications(options: UseApplicationsOptions = {}): UseApplicationsReturn {
  const { initialLoad = true, pageSize: defaultPageSize = 12 } = options

  const [applications, setApplications] = React.useState<Application[]>([])
  const [pagination, setPagination] = React.useState<PaginationState>({
    page: 1,
    pageSize: defaultPageSize,
    total: 0,
    totalPages: 0,
  })
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [filters, setFilters] = React.useState<Record<string, string>>({})

  const fetchApplications = React.useCallback(async () => {
    setError(null)
    const result = await withLoading(
      applicationsApi.getAll({
        page: pagination.page,
        limit: pagination.pageSize,
        ...filters,
      }),
      setIsLoading
    )

    setApplications(result.data)
    setPagination(result.pagination)
  }, [pagination.page, pagination.pageSize, filters])

  React.useEffect(() => {
    if (initialLoad) {
      fetchApplications()
    }
  }, [initialLoad, fetchApplications])

  const createApplication = async (data: ApplicationFormData): Promise<Application | null> => {
    setError(null)
    try {
      const newApp = await withLoading(
        applicationsApi.create(data),
        setIsLoading
      )
      setApplications((prev) => [newApp, ...prev])
      setPagination((prev) => ({ ...prev, total: prev.total + 1 }))
      return newApp
    } catch (err) {
      setError(handleApiError(err))
      return null
    }
  }

  const updateApplication = async (
    id: string,
    data: Partial<ApplicationFormData>
  ): Promise<Application | null> => {
    setError(null)
    try {
      const updated = await withLoading(
        applicationsApi.update(id, data),
        setIsLoading
      )
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? updated : app))
      )
      return updated
    } catch (err) {
      setError(handleApiError(err))
      return null
    }
  }

  const deleteApplication = async (id: string): Promise<boolean> => {
    setError(null)
    try {
      await withLoading(applicationsApi.delete(id), setIsLoading)
      setApplications((prev) => prev.filter((app) => app.id !== id))
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }))
      return true
    } catch (err) {
      setError(handleApiError(err))
      return false
    }
  }

  const setPage = (page: number) => {
    setPagination((prev) => ({ ...prev, page }))
  }

  const setFiltersInner = (newFilters: Record<string, string>) => {
    setFilters(newFilters)
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  return {
    applications,
    pagination,
    isLoading,
    error,
    refetch: fetchApplications,
    createApplication,
    updateApplication,
    deleteApplication,
    setPage,
    setFilters: setFiltersInner,
  }
}

// Hook for single application
export function useApplication(id: string | null) {
  const [application, setApplication] = React.useState<Application | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const fetchApplication = React.useCallback(async () => {
    if (!id) return

    setError(null)
    setIsLoading(true)
    try {
      const data = await applicationsApi.getById(id)
      setApplication(data)
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setIsLoading(false)
    }
  }, [id])

  React.useEffect(() => {
    fetchApplication()
  }, [fetchApplication])

  return { application, isLoading, error, refetch: fetchApplication }
}
