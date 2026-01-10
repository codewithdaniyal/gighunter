'use client';

import { useState, useEffect } from 'react';
import { fetchAnalytics } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AnalyticsData } from '@/lib/types';

const STATUS_COLORS: Record<string, string> = {
  Applied: '#6b7280',
  Screening: '#8b5cf6',
  Interview: '#3b82f6',
  Offer: '#22c55e',
  Accepted: '#10b981',
  Rejected: '#ef4444',
};

const PLATFORM_COLORS: Record<string, string> = {
  LinkedIn: '#0077b5',
  Upwork: '#14a800',
  Fiverr: '#1dbf73',
  Indeed: '#2557a7',
  Direct: '#f59e0b',
  Other: '#6b7280',
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const data = await fetchAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Failed to load analytics data</p>
      </div>
    );
  }

  // Prepare data for status distribution
  const statusData = Object.entries(analytics.byStatus)
    .filter(([_, count]) => count > 0)
    .map(([status, count]) => ({
      name: status,
      value: count,
    }));

  // Prepare data for platform distribution
  const platformData = Object.entries(analytics.byPlatform)
    .filter(([_, count]) => count > 0)
    .map(([platform, count]) => ({
      name: platform,
      value: count,
    }));

  // Prepare data for platform success rates
  const successRateData = Object.entries(analytics.platformSuccessRates)
    .map(([platform, rates]) => ({
      name: platform,
      interviewRate: Number(rates.interview_rate.toFixed(1)),
      offerRate: Number(rates.offer_rate.toFixed(1)),
      total: rates.total,
    }))
    .filter(d => d.total > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Insights and statistics about your job applications
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Salaries Listed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.salaryStats.count}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Salary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.salaryStats.avg > 0
                ? `$${analytics.salaryStats.avg.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}`
                : 'N/A'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Salary Range</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.salaryStats.min > 0 && analytics.salaryStats.max > 0
                ? `$${analytics.salaryStats.min.toLocaleString()} - $${analytics.salaryStats.max.toLocaleString()}`
                : 'N/A'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
            <CardDescription>Breakdown of applications by status</CardDescription>
          </CardHeader>
          <CardContent>
            {statusData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <div className="space-y-3">
                {statusData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[item.name] }}
                      />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${(item.value / analytics.total) * 100}%`,
                            backgroundColor: STATUS_COLORS[item.name],
                          }}
                        />
                      </div>
                      <span className="font-bold w-8 text-right">{item.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Platform Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Distribution</CardTitle>
            <CardDescription>Applications by platform</CardDescription>
          </CardHeader>
          <CardContent>
            {platformData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <div className="space-y-3">
                {platformData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: PLATFORM_COLORS[item.name] || '#3b82f6' }}
                      />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${(item.value / analytics.total) * 100}%`,
                            backgroundColor: PLATFORM_COLORS[item.name] || '#3b82f6',
                          }}
                        />
                      </div>
                      <span className="font-bold w-8 text-right">{item.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Platform Success Rates */}
      {successRateData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Platform Success Rates</CardTitle>
            <CardDescription>Interview and offer rates by platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {successRateData.map((platform) => (
                <div key={platform.name} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: PLATFORM_COLORS[platform.name] || '#6b7280' }}
                      />
                      <span className="font-medium">{platform.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{platform.total} applications</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Interview Rate</span>
                      <span className="font-medium">{platform.interviewRate}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${platform.interviewRate}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Offer Rate</span>
                      <span className="font-medium">{platform.offerRate}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all"
                        style={{ width: `${platform.offerRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Status Breakdown</CardTitle>
          <CardDescription>Detailed count of applications by status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(analytics.byStatus)
              .filter(([_, count]) => count > 0)
              .map(([status, count]) => {
                const percentage = ((count / analytics.total) * 100).toFixed(1);
                return (
                  <div key={status} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[status] }}
                      />
                      <div>
                        <p className="font-medium">{status}</p>
                        <p className="text-sm text-muted-foreground">{percentage}% of total</p>
                      </div>
                    </div>
                    <div className="text-2xl font-bold">{count}</div>
                  </div>
                );
              })}
            {Object.values(analytics.byStatus).every((count) => count === 0) && (
              <div className="text-center py-8 text-muted-foreground">
                No applications yet
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
