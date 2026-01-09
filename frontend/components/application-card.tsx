"use client"

import * as React from "react"
import Link from "next/link"
import { Calendar, ChevronRight, ExternalLink, MoreHorizontal } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn, formatCurrency, formatDate, getStatusBgLight, calculateDaysAgo } from "@/lib/utils"
import type { Application } from "@/types"

interface ApplicationCardProps {
  application: Application
  view?: "grid" | "list"
  onDelete?: (id: string) => void
}

export function ApplicationCard({ application, view = "grid", onDelete }: ApplicationCardProps) {
  const daysAgo = calculateDaysAgo(application.date_applied)

  if (view === "list") {
    return (
      <Card className="group hover:shadow-md transition-all duration-300">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Badge className={cn("w-28 justify-center shrink-0", getStatusBgLight(application.status))}>
              {application.status}
            </Badge>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                {application.position}
              </h3>
              <p className="text-sm text-muted-foreground">
                {application.company} • {application.platform}
              </p>
            </div>

            <div className="hidden md:block text-right shrink-0">
              <p className="font-medium">
                {application.salary_min
                  ? `${formatCurrency(application.salary_min)} - ${formatCurrency(application.salary_max)}`
                  : "Not specified"}
              </p>
              <p className="text-xs text-muted-foreground">
                {daysAgo === 0 ? "Today" : daysAgo === 1 ? "Yesterday" : `${daysAgo} days ago`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link href={`/applications/${application.id}`}>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => window.location.href = `/applications/${application.id}`}>
                    View Details
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.location.href = `/applications/${application.id}/edit`}>
                    Edit
                  </DropdownMenuItem>
                  {application.url && (
                    <DropdownMenuItem asChild>
                      <a href={application.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View Job Post
                      </a>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  {onDelete && (
                    <DropdownMenuItem
                      onClick={() => onDelete(application.id)}
                      className="text-red-600 focus:text-red-600"
                    >
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <Badge className={cn(getStatusBgLight(application.status))}>
            {application.status}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => window.location.href = `/applications/${application.id}`}>
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.location.href = `/applications/${application.id}/edit`}>
                Edit
              </DropdownMenuItem>
              {application.url && (
                <DropdownMenuItem asChild>
                  <a href={application.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Job Post
                  </a>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(application.id)}
                  className="text-red-600 focus:text-red-600"
                >
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <h3 className="font-semibold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">
          {application.position}
        </h3>
        <p className="text-sm text-muted-foreground mb-3">{application.company}</p>

        <div className="flex items-center gap-2 mb-3">
          <Badge variant="outline" className="text-xs">
            {application.platform}
          </Badge>
          {application.salary_min && (
            <Badge variant="outline" className="text-xs">
              {formatCurrency(application.salary_min)} - {formatCurrency(application.salary_max)}
            </Badge>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {daysAgo === 0
              ? "Today"
              : daysAgo === 1
              ? "Yesterday"
              : `${daysAgo} days ago`}
          </div>
          <Link href={`/applications/${application.id}`}>
            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
              View
              <ChevronRight className="h-3 w-3 ml-1 rotate-[-90deg]" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
