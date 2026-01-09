"use client"

import * as React from "react"
import Link from "next/link"
import {
  Search,
  Plus,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import type { Application, Status, Platform, PaginationState } from "@/types"
import { ApplicationCard } from "@/components/applications/application-card"

const statusOptions: Status[] = [
  "Applied",
  "Screening",
  "Interview",
  "Technical Test",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
]

const platformOptions: Platform[] = [
  "LinkedIn",
  "Upwork",
  "Fiverr",
  "Indeed",
  "Direct",
  "Other",
]

const PAGE_SIZE_OPTIONS = [6, 12, 24, 48]

export default function ApplicationsPage() {
  const [applications, setApplications] = React.useState<Application[]>([])
  const [loading, setLoading] = React.useState(true)
  const [view, setView] = React.useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<string>("all")
  const [platformFilter, setPlatformFilter] = React.useState<string>("all")
  const [sortBy, setSortBy] = React.useState<string>("date_desc")
  const [pageSize, setPageSize] = React.useState(12)
  const [currentPage, setCurrentPage] = React.useState(1)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [applicationToDelete, setApplicationToDelete] = React.useState<string | null>(null)

  React.useEffect(() => {
    fetch('/api/applications')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
            setApplications(data)
        } else {
            console.error("Failed to load applications", data)
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  const filteredApplications = React.useMemo(() => {
    let filtered = [...applications]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (app) =>
          app.company.toLowerCase().includes(query) ||
          app.position.toLowerCase().includes(query) ||
          app.tags?.some(tag => tag.toLowerCase().includes(query))
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((app) => app.status === statusFilter)
    }

    // Platform filter
    if (platformFilter !== "all") {
      filtered = filtered.filter((app) => app.platform === platformFilter)
    }

    // Sorting
    switch (sortBy) {
      case "date_desc":
        filtered.sort(
          (a, b) =>
            new Date(b.date_applied).getTime() -
            new Date(a.date_applied).getTime()
        )
        break
      case "date_asc":
        filtered.sort(
          (a, b) =>
            new Date(a.date_applied).getTime() -
            new Date(b.date_applied).getTime()
        )
        break
      case "salary_desc":
        filtered.sort(
          (a, b) =>
            (b.salary_max || 0) - (a.salary_max || 0)
        )
        break
      case "salary_asc":
        filtered.sort(
          (a, b) =>
            (a.salary_max || 0) - (b.salary_max || 0)
        )
        break
      case "company":
        filtered.sort((a, b) => a.company.localeCompare(b.company))
        break
      case "status":
        filtered.sort((a, b) => a.status.localeCompare(b.status))
        break
    }

    return filtered
  }, [applications, searchQuery, statusFilter, platformFilter, sortBy])

  const pagination: PaginationState = React.useMemo(() => {
    const total = filteredApplications.length
    const totalPages = Math.ceil(total / pageSize)
    return {
      page: currentPage,
      pageSize,
      total,
      totalPages,
    }
  }, [filteredApplications.length, pageSize, currentPage])

  const paginatedApplications = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredApplications.slice(start, start + pageSize)
  }, [filteredApplications, currentPage, pageSize])

  const handleDelete = (id: string) => {
    setApplicationToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!applicationToDelete) return
    try {
        const res = await fetch(`/api/applications/${applicationToDelete}`, { method: 'DELETE' })
        if (res.ok) {
            setApplications(prev => prev.filter(app => app.id !== applicationToDelete))
        } else {
            console.error("Failed to delete")
        }
    } catch (e) {
        console.error(e)
    }
    setDeleteDialogOpen(false)
    setApplicationToDelete(null)
  }

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, pagination.totalPages)))
  }

  const renderPagination = () => {
    const pages: (number | string)[] = []
    const totalPages = pagination.totalPages
    const current = pagination.page

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)
      if (current > 3) pages.push("...")

      const start = Math.max(2, current - 1)
      const end = Math.min(totalPages - 1, current + 1)
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (current < totalPages - 2) pages.push("...")
      pages.push(totalPages)
    }

    return pages
  }

  if (loading) {
      return <div className="p-8 text-center text-muted-foreground">Loading applications...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Applications</h1>
          <p className="text-muted-foreground mt-1">
            {pagination.total} applications found
          </p>
        </div>
        <Link href="/applications/new">
          <Button className="gap-2 w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Add Application
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by company, position, or tag..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1) }}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {statusOptions.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={platformFilter} onValueChange={(v) => { setPlatformFilter(v); setCurrentPage(1) }}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                {platformOptions.map((platform) => (
                  <SelectItem key={platform} value={platform}>
                    {platform}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date_desc">Newest first</SelectItem>
                <SelectItem value="date_asc">Oldest first</SelectItem>
                <SelectItem value="salary_desc">Highest salary</SelectItem>
                <SelectItem value="salary_asc">Lowest salary</SelectItem>
                <SelectItem value="company">Company A-Z</SelectItem>
                <SelectItem value="status">Status</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-1 border rounded-lg p-1">
              <Button
                variant={view === "grid" ? "default" : "ghost"}
                size="icon"
                className="h-8 w-8"
                onClick={() => setView("grid")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={view === "list" ? "default" : "ghost"}
                size="icon"
                className="h-8 w-8"
                onClick={() => setView("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pagination Controls */}
      {pagination.total > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-1">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Show</span>
            <Select
              value={String(pageSize)}
              onValueChange={(v) => {
                setPageSize(Number(v))
                setCurrentPage(1)
              }}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">per page</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground mr-2">
              Page {currentPage} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {renderPagination().map((page, idx) =>
              typeof page === "number" ? (
                <Button
                  key={idx}
                  variant={currentPage === page ? "default" : "outline"}
                  size="icon"
                  className="w-9"
                  onClick={() => goToPage(page)}
                >
                  {page}
                </Button>
              ) : (
                <span key={idx} className="px-2 text-muted-foreground">
                  {page}
                </span>
              )
            )}

            <Button
              variant="outline"
              size="icon"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === pagination.totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Applications Grid/List */}
      {paginatedApplications.length > 0 ? (
        <div
          className={cn(
            view === "grid"
              ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              : "flex flex-col gap-3"
          )}
        >
          {paginatedApplications.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              onDelete={handleDelete}
              layout={view}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No applications found</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchQuery || statusFilter !== "all" || platformFilter !== "all"
                ? "Try adjusting your filters or search query"
                : "Start by adding your first job application"}
            </p>
            <Link href="/applications/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Application
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Pagination Info */}
      {pagination.total > 0 && (
        <div className="text-center text-sm text-muted-foreground">
          Showing {(currentPage - 1) * pageSize + 1} to{" "}
          {Math.min(currentPage * pageSize, pagination.total)} of {pagination.total} applications
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Application</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this application? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
