'use client';

import { useState, useEffect } from 'react';
import { fetchApplications, fetchDashboardStats } from '@/lib/api';
import { Application } from '@/lib/types';
import { StatsCard } from '@/components/stats-card';
import { ApplicationCard } from '@/components/application-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, MessageSquare, TrendingUp, AlertCircle, Plus } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [allApplications, setAllApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const [statsData, applicationsData] = await Promise.all([
        fetchDashboardStats(),
        fetchApplications(),
      ]);
      setStats(statsData);
      setAllApplications(applicationsData);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
      </div>
    );
  }

  const recentApplications = allApplications
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's an overview of your job applications.
          </p>
        </div>
        <Link href="/applications/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Application
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Applications"
          value={stats.total}
          description="All time applications"
          icon={Briefcase}
        />
        <StatsCard
          title="Interviews"
          value={stats.interviews}
          description={`${stats.interviewRate?.toFixed(1) || 0}% of total`}
          icon={MessageSquare}
          trend={{ value: stats.interviewRate || 0, isPositive: true }}
        />
        <StatsCard
          title="Offers"
          value={stats.offers}
          description={`${stats.offerRate?.toFixed(1) || 0}% of total`}
          icon={TrendingUp}
          trend={{ value: stats.offerRate || 0, isPositive: true }}
        />
        <StatsCard
          title="Follow-ups Due"
          value={stats.followUpsDue?.length || 0}
          description={stats.followUpsDue?.length > 0 ? "Need attention" : "All caught up"}
          icon={AlertCircle}
        />
      </div>

      {/* Follow-ups Due Section */}
      {stats.followUpsDue && stats.followUpsDue.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Follow-ups Due Today or Overdue
            </CardTitle>
            <CardDescription>
              {stats.followUpsDue.length} application{stats.followUpsDue.length !== 1 ? 's' : ''} need{stats.followUpsDue.length === 1 ? 's' : ''} follow-up
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.followUpsDue.map((app: Application) => (
                <div key={app.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex-1">
                    <p className="font-medium">{app.company}</p>
                    <p className="text-sm text-muted-foreground">{app.position}</p>
                  </div>
                  <Link href={`/applications/${app.id}`}>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Applications */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Recent Applications</h2>
          <Link href="/applications">
            <Button variant="outline">View All</Button>
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No applications yet</h3>
              <p className="text-muted-foreground mb-4">
                Start tracking your job applications by adding your first one.
              </p>
              <Link href="/applications/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Application
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentApplications.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>
        )}
      </div>

      {/* Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Status Breakdown</CardTitle>
          <CardDescription>Distribution of your applications by status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.byStatus && Object.entries(stats.byStatus).map(([status, count]) => (
              Number(count) > 0 && (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${
                      status === 'Accepted' ? 'bg-emerald-600' :
                      status === 'Offer' ? 'bg-green-500' :
                      status === 'Interview' ? 'bg-blue-500' :
                      status === 'Rejected' ? 'bg-red-500' :
                      status === 'Screening' ? 'bg-secondary' :
                      'bg-muted-foreground'
                    }`} />
                    <span className="font-medium">{status}</span>
                  </div>
                  <span className="text-muted-foreground">{String(count)}</span>
                </div>
              )
            ))}
            {stats.byStatus && Object.values(stats.byStatus).every((count) => Number(count) === 0) && (
              <p className="text-center text-muted-foreground py-4">No applications yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
