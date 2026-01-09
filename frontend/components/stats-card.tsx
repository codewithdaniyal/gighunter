"use client"

import * as React from "react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  title: string
  value: string | number
  icon: React.ElementType
  trend?: string
  trendUp?: boolean
  description?: string
  color?: "blue" | "purple" | "green" | "orange" | "default"
  className?: string
}

const colorMap = {
  blue: "from-blue-600/10 to-blue-700/5",
  purple: "from-purple-600/10 to-purple-700/5",
  green: "from-green-600/10 to-green-700/5",
  orange: "from-orange-600/10 to-orange-700/5",
  default: "from-primary/10 to-primary/5",
}

const iconColorMap = {
  blue: "text-blue-600",
  purple: "text-purple-600",
  green: "text-green-600",
  orange: "text-orange-600",
  default: "text-primary",
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
  description,
  color = "default",
  className,
}: StatsCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white transition-colors",
              colorMap[color]
            )}
          >
            <Icon className={cn("h-6 w-6", iconColorMap[color])} />
          </div>
          {trend && (
            <div
              className={cn(
                "flex items-center gap-1 text-xs font-medium",
                trendUp ? "text-green-600" : "text-red-600"
              )}
            >
              {trendUp ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {trend}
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
