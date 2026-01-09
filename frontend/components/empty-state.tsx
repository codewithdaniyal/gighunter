"use client"

import Link from "next/link"
import { Plus, Search, Briefcase } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: React.ReactNode
  action?: {
    label: string
    href: string
  }
}

export function EmptyState({
  title = "No items found",
  description = "Get started by adding your first item.",
  icon = <Briefcase className="h-12 w-12 text-muted-foreground" />,
  action,
}: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16 px-4">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground text-center mb-4 max-w-sm">
          {description}
        </p>
        {action && (
          <Link href={action.href}>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {action.label}
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  )
}

export function EmptyApplications({
  searchQuery,
  onClearSearch,
}: {
  searchQuery?: string
  onClearSearch?: () => void
}) {
  return (
    <EmptyState
      title="No applications found"
      description={
        searchQuery
          ? `No applications match "${searchQuery}". Try a different search term or clear your filters.`
          : "Start by adding your first job application to track your job search progress."
      }
      icon={<Search className="h-12 w-12 text-muted-foreground" />}
      action={{
        label: "Add Application",
        href: "/applications/new",
      }}
    />
  )
}

export function EmptyDashboard() {
  return (
    <EmptyState
      title="Welcome to GigHunter!"
      description="Track and manage your job applications all in one place. Start by adding your first application."
      icon={<Briefcase className="h-12 w-12 text-muted-foreground" />}
      action={{
        label: "Add Application",
        href: "/applications/new",
      }}
    />
  )
}
