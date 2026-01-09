import * as React from "react"
import { TrendingUp, TrendingDown, LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  change?: string
  changeUp?: boolean
  description?: string
  className?: string
  color?: "blue" | "purple" | "green" | "orange"
}

export function StatCard({
  title,
  value,
  icon: Icon,
  change,
  changeUp,
  description,
  className,
  color = "blue",
}: StatCardProps) {
  const colorClasses = {
    blue: "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400",
    purple: "text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400",
    green: "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400",
    orange: "text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400",
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", colorClasses[color])}>
            <Icon className="h-6 w-6" />
          </div>
          {change && (
            <div
              className={cn(
                "flex items-center gap-1 text-xs font-medium",
                changeUp ? "text-green-600" : "text-red-600"
              )}
            >
              {changeUp ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {change}
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{title}</p>
          {description && (
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
