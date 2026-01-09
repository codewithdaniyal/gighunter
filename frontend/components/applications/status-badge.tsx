import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { cn, getStatusBgLight } from "@/lib/utils"
import { Status } from "@/types"

interface StatusBadgeProps {
  status: Status | string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "capitalize font-medium border-transparent",
        getStatusBgLight(status as string),
        className
      )}
    >
      {status}
    </Badge>
  )
}
