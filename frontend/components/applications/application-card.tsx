import Link from "next/link"
import {
  Calendar,
  MoreHorizontal,
  ExternalLink,
  Trash2,
  Edit,
  Eye,
  ChevronRight
} from "lucide-react"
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
import { cn, formatCurrency, calculateDaysAgo } from "@/lib/utils"
import { Application } from "@/types"
import { StatusBadge } from "./status-badge"

interface ApplicationCardProps {
  application: Application
  onDelete: (id: string) => void
  layout?: "grid" | "list"
}

export function ApplicationCard({ application, onDelete, layout = "grid" }: ApplicationCardProps) {
  const daysAgo = calculateDaysAgo(application.date_applied)

  if (layout === "list") {
    return (
      <Card className="group hover:shadow-md transition-all duration-300">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="w-28 shrink-0">
              <StatusBadge status={application.status} />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                {application.position}
              </h3>
              <p className="text-sm text-muted-foreground">
                {application.company} • {application.platform}
              </p>
            </div>

            <div className="hidden md:block text-right shrink-0 min-w-[120px]">
              <p className="font-medium text-sm">
                {application.salary_min
                  ? `${formatCurrency(application.salary_min)} - ${formatCurrency(application.salary_max || application.salary_min)}`
                  : "Not specified"}
              </p>
              <p className="text-xs text-muted-foreground">
                {daysAgo === 0
                  ? "Today"
                  : daysAgo === 1
                  ? "Yesterday"
                  : `${daysAgo} days ago`}
              </p>
            </div>

            {application.tags && application.tags.length > 0 && (
              <div className="hidden lg:flex items-center gap-1 shrink-0 max-w-[150px] overflow-hidden">
                {application.tags.slice(0, 2).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <Link href={`/applications/${application.id}`}>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Eye className="h-4 w-4" />
                </Button>
              </Link>
              <ActionMenu id={application.id} url={application.url} onDelete={onDelete} />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden h-full flex flex-col">
      <CardContent className="p-5 flex flex-col h-full">
        <div className="flex items-start justify-between mb-3">
          <StatusBadge status={application.status} />
          <ActionMenu id={application.id} url={application.url} onDelete={onDelete} />
        </div>

        <h3 className="font-semibold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">
          {application.position}
        </h3>
        <p className="text-sm text-muted-foreground mb-3">{application.company}</p>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge variant="outline" className="text-xs">
            {application.platform}
          </Badge>
          {application.salary_min && (
            <Badge variant="outline" className="text-xs">
              {formatCurrency(application.salary_min)}
            </Badge>
          )}
        </div>

        {application.tags && application.tags.length > 0 && (
          <div className="flex items-center gap-1 mb-3 flex-wrap">
            {application.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {application.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{application.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {daysAgo === 0
              ? "Today"
              : daysAgo === 1
              ? "Yesterday"
              : `${daysAgo} days ago`}
          </div>
          <Link href={`/applications/${application.id}`}>
            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 px-2">
              View
              <ChevronRight className="h-3 w-3 ml-1 rotate-[-90deg]" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function ActionMenu({ id, url, onDelete }: { id: string, url: string | null, onDelete: (id: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => window.location.href = `/applications/${id}`}>
          <Eye className="h-4 w-4 mr-2" />
          View Details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.location.href = `/applications/${id}/edit`}>
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </DropdownMenuItem>
        {url && (
          <DropdownMenuItem asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              View Job Post
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => onDelete(id)}
          className="text-red-600 focus:text-red-600"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
