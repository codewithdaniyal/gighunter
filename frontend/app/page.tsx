import * as React from "react"
import Link from "next/link"
import {
  Briefcase,
  TrendingUp,
  DollarSign,
  Target,
  Clock,
  Calendar,
  ChevronRight,
  Plus,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn, formatCurrency, formatDate, getStatusBgLight, getDaysUntil } from "@/lib/utils"
import { getDashboardData } from "@/lib/services"
import { StatCard } from "@/components/applications/stat-card"
import { StatusBadge } from "@/components/applications/status-badge"

export default async function DashboardPage() {
  const data = await getDashboardData()
  const { stats, recentApplications, upcomingFollowUps } = data

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, Gig Hunter!</h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s an overview of your job search progress
          </p>
        </div>
        <Link href="/applications/new">
          <Button className="gap-2 w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            New Application
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={stats.total}
          icon={Briefcase}
          change="+12%"
          changeUp
          description="vs last month"
          color="blue"
        />
        <StatCard
          title="Active Applications"
          value={stats.active}
          icon={Clock}
          change="+3"
          changeUp
          description="this week"
          color="purple"
        />
        <StatCard
          title="Avg. Salary"
          value={formatCurrency(stats.avgSalary)}
          icon={DollarSign}
          change="+8%"
          changeUp
          description="vs average"
          color="green"
        />
        <StatCard
          title="Success Rate"
          value={`${stats.successRate.toFixed(1)}%`}
          icon={Target}
          change="-2%"
          changeUp={false}
          description="interview rate"
          color="orange"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QuickActionCard
          title="Quick Add"
          description="Add a new application in seconds"
          icon={Plus}
          href="/applications/new"
          color="blue"
        />
        <QuickActionCard
          title="Update Status"
          description="Move applications forward"
          icon={TrendingUp}
          href="/applications"
          color="green"
        />
        <QuickActionCard
          title="View Analytics"
          description="See your performance metrics"
          icon={Target}
          href="/analytics"
          color="purple"
        />
        <QuickActionCard
          title="Schedule Follow-up"
          description="Set reminders for applications"
          icon={Calendar}
          href="/calendar"
          color="orange"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Applications */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              Recent Applications
            </CardTitle>
            <Link href="/applications">
              <Button variant="ghost" size="sm" className="gap-1">
                View all
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentApplications.length === 0 ? (
                 <div className="text-center py-8 text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No applications yet. Start hunting!</p>
                 </div>
              ) : (
              recentApplications.map((app) => (
                <Link
                  key={app.id}
                  href={`/applications/${app.id}`}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium truncate group-hover:text-primary transition-colors">
                        {app.position}
                      </h4>
                      <StatusBadge status={app.status} className="text-xs" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {app.company} • {app.platform}
                    </p>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium">
                      {app.salary_min ? formatCurrency(app.salary_min) : 'N/A'} - {app.salary_max ? formatCurrency(app.salary_max) : 'N/A'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(app.date_applied)}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 ml-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Follow-ups */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Upcoming Follow-ups
            </CardTitle>
            <Link href="/calendar">
              <Button variant="ghost" size="sm" className="gap-1">
                View all
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingFollowUps.length > 0 ? (
                upcomingFollowUps.map((app) => {
                  const daysUntil = app.follow_up_date
                    ? getDaysUntil(app.follow_up_date)
                    : null
                  return (
                    <div
                      key={app.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                    >
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full",
                          daysUntil !== null && daysUntil <= 3
                            ? "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
                            : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                        )}
                      >
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {app.company}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {app.position}
                        </p>
                        <p
                          className={cn(
                            "text-xs font-medium mt-1",
                            daysUntil !== null && daysUntil <= 3
                              ? "text-orange-600"
                              : "text-green-600"
                          )}
                        >
                          {daysUntil === 0
                            ? "Today"
                            : daysUntil === 1
                            ? "Tomorrow"
                            : daysUntil !== null
                            ? `In ${daysUntil} days`
                            : ""}
                        </p>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No upcoming follow-ups</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Application Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(stats.byStatus)
              .filter(([_, count]) => count > 0)
              .sort((a, b) => b[1] - a[1])
              .map(([status, count]) => (
                <div key={status} className="flex items-center gap-4">
                  <Badge className={cn("w-28 justify-center", getStatusBgLight(status as any))}>
                    {status}
                  </Badge>
                  <Progress
                    value={stats.total > 0 ? (count / stats.total) * 100 : 0}
                    className="flex-1 h-2"
                    indicatorClassName={cn(
                      status === "Applied" && "bg-blue-500",
                      status === "Screening" && "bg-purple-500",
                      status === "Interview" && "bg-yellow-500",
                      status === "Technical Test" && "bg-orange-500",
                      status === "Offer" && "bg-green-500",
                      status === "Accepted" && "bg-emerald-500",
                      status === "Rejected" && "bg-red-500",
                      status === "Withdrawn" && "bg-gray-500"
                    )}
                  />
                  <span className="text-sm font-medium w-8">{count}</span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Quick Action Card Component
interface QuickActionCardProps {
  title: string
  description: string
  icon: React.ElementType
  href: string
  color: "blue" | "green" | "purple" | "orange"
}

const colorClasses = {
  blue: "from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800",
  green: "from-green-600 to-green-700 hover:from-green-700 hover:to-green-800",
  purple: "from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800",
  orange: "from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800",
}

function QuickActionCard({
  title,
  description,
  icon: Icon,
  href,
  color,
}: QuickActionCardProps) {
  return (
    <Link href={href}>
      <Card className="h-full hover:shadow-lg transition-all duration-300 group cursor-pointer">
        <CardContent className="p-4">
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r text-white mb-3",
              colorClasses[color]
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <h4 className="font-medium group-hover:text-primary transition-colors">
            {title}
          </h4>
          <p className="text-sm text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </Link>
  )
}
