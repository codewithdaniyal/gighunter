"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge, BadgeProps } from "@/components/ui/badge"
import type { Status } from "@/types"

interface StatusBadgeProps {
  status: Status
  variant?: BadgeProps["variant"] | "light" | "dark"
  className?: string
  showDot?: boolean
}

const statusConfig: Record<Status, { light: string; dark: string; solid: string }> = {
  Applied: {
    light: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800",
    dark: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    solid: "bg-blue-500 text-white",
  },
  Screening: {
    light: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800",
    dark: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    solid: "bg-purple-500 text-white",
  },
  Interview: {
    light: "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800",
    dark: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    solid: "bg-yellow-500 text-black",
  },
  "Technical Test": {
    light: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800",
    dark: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    solid: "bg-orange-500 text-white",
  },
  Offer: {
    light: "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
    dark: "bg-green-500/20 text-green-400 border-green-500/30",
    solid: "bg-green-500 text-white",
  },
  Accepted: {
    light: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800",
    dark: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    solid: "bg-emerald-500 text-white",
  },
  Rejected: {
    light: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
    dark: "bg-red-500/20 text-red-400 border-red-500/30",
    solid: "bg-red-500 text-white",
  },
  Withdrawn: {
    light: "bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/30 dark:text-gray-400 dark:border-gray-800",
    dark: "bg-gray-500/20 text-gray-400 border-gray-500/30",
    solid: "bg-gray-500 text-white",
  },
}

export function StatusBadge({
  status,
  variant = "light",
  className,
  showDot = false,
}: StatusBadgeProps) {
  const config = statusConfig[status]
  const colorClass =
    variant === "light"
      ? config.light
      : variant === "dark"
      ? config.dark
      : config.solid

  return (
    <Badge
      variant="outline"
      className={cn("inline-flex items-center gap-1", colorClass, className)}
    >
      {showDot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            variant === "solid" ? "bg-white/50" : "bg-current"
          )}
        />
      )}
      {status}
    </Badge>
  )
}

interface StatusSelectProps {
  value: string
  onValueChange: (value: string) => void
  className?: string
  disabled?: boolean
}

export function StatusSelect({ value, onValueChange, className, disabled }: StatusSelectProps) {
  const statuses: Status[] = [
    "Applied",
    "Screening",
    "Interview",
    "Technical Test",
    "Offer",
    "Accepted",
    "Rejected",
    "Withdrawn",
  ]

  return (
    <select
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      disabled={disabled}
      className={cn(
        "flex h-10 w-full items-center justify-between rounded-lg border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
        className
      )}
    >
      {statuses.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  )
}
