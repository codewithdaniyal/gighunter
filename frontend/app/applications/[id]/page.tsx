'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Application, ApplicationFormData, Platform, Status, SalaryType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Trash2, ExternalLink, Calendar, Briefcase, DollarSign, MapPin, Building2 } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

// Simplified schema for form inputs - all string types
const applicationSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  position: z.string().min(1, 'Position is required'),
  platform: z.enum(['LinkedIn', 'Upwork', 'Fiverr', 'Indeed', 'Direct', 'Other']),
  salary_min: z.string().optional(),
  salary_max: z.string().optional(),
  currency: z.string().optional(),
  salary_type: z.enum(['hourly', 'daily', 'monthly', 'yearly']).optional(),
  status: z.enum(['Applied', 'Screening', 'Interview', 'Offer', 'Accepted', 'Rejected']),
  date_applied: z.string().min(1, 'Date applied is required'),
  follow_up_date: z.string().optional(),
  application_deadline: z.string().optional(),
  notes: z.string().optional(),
  url: z.string().optional(),
  interview_prep: z.string().optional(),
  research_notes: z.string().optional(),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
  });

  useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  useEffect(() => {
    if (resolvedParams) {
      loadApplication(resolvedParams.id);
    }
  }, [resolvedParams]);

  const loadApplication = async (id: string) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/applications/${id}`);
      if (!response.ok) {
        throw new Error('Application not found');
      }
      const data = await response.json();
      setApplication(data);
      // Reset form with application data, converting numbers to strings
      reset({
        company: data.company || '',
        position: data.position || '',
        platform: data.platform || 'Other',
        salary_min: data.salary_min?.toString() || '',
        salary_max: data.salary_max?.toString() || '',
        currency: data.currency || 'USD',
        salary_type: data.salary_type,
        status: data.status || 'Applied',
        date_applied: data.date_applied || '',
        follow_up_date: data.follow_up_date || '',
        application_deadline: data.application_deadline || '',
        notes: data.notes || '',
        url: data.url || '',
        interview_prep: data.interview_prep || '',
        research_notes: data.research_notes || '',
      });
    } catch (err) {
      setError('Failed to load application');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: ApplicationFormValues) => {
    if (!resolvedParams) return;

    try {
      setIsSaving(true);
      setError(null);

      const formData: ApplicationFormData = {
        company: data.company,
        position: data.position,
        platform: data.platform,
        date_applied: data.date_applied,
        salary_min: data.salary_min ? parseFloat(data.salary_min) : undefined,
        salary_max: data.salary_max ? parseFloat(data.salary_max) : undefined,
        currency: data.currency || 'USD',
        salary_type: data.salary_type,
        status: data.status,
        follow_up_date: data.follow_up_date || undefined,
        application_deadline: data.application_deadline || undefined,
        notes: data.notes || undefined,
        url: data.url || undefined,
        interview_prep: data.interview_prep || undefined,
        research_notes: data.research_notes || undefined,
        tags: application?.tags || [],
      };

      const response = await fetch(`/api/applications/${resolvedParams.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update application');
      }

      const updated = await response.json();
      setApplication(updated);
      setIsEditing(false);
    } catch (err) {
      setError('An error occurred while updating the application');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!resolvedParams) return;

    if (window.confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
      try {
        const response = await fetch(`/api/applications/${resolvedParams.id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          router.push('/applications');
        } else {
          setError('Failed to delete application');
        }
      } catch (err) {
        setError('An error occurred while deleting the application');
        console.error(err);
      }
    }
  };

  const handleCancel = () => {
    if (application) {
      reset({
        company: application.company || '',
        position: application.position || '',
        platform: application.platform || 'Other',
        salary_min: application.salary_min?.toString() || '',
        salary_max: application.salary_max?.toString() || '',
        currency: application.currency || 'USD',
        salary_type: application.salary_type,
        status: application.status || 'Applied',
        date_applied: application.date_applied || '',
        follow_up_date: application.follow_up_date || '',
        application_deadline: application.application_deadline || '',
        notes: application.notes || '',
        url: application.url || '',
        interview_prep: application.interview_prep || '',
        research_notes: application.research_notes || '',
      });
    }
    setIsEditing(false);
    setError(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading application...</p>
      </div>
    );
  }

  if (error && !application) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-destructive mb-4">{error}</p>
        <Link href="/applications">
          <Button variant="outline">Back to Applications</Button>
        </Link>
      </div>
    );
  }

  if (!application) {
    return null;
  }

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'Not set';
    return format(new Date(dateString), 'MMMM d, yyyy');
  };

  const formatSalary = (min?: number | null, max?: number | null, currency?: string) => {
    if (!min && !max) return 'Not specified';
    if (min && max && min === max) {
      return `${currency} ${min.toLocaleString()}`;
    }
    if (min && max) {
      return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()}`;
    }
    return `${currency} ${(min || max)?.toLocaleString()}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/applications">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{application.company}</h1>
            <p className="text-muted-foreground">{application.position}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-lg">
          {error}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Details about the job and company</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="company">Company *</Label>
                  <Input id="company" {...register('company')} />
                  {errors.company && (
                    <p className="text-sm text-destructive">{errors.company.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position *</Label>
                  <Input id="position" {...register('position')} />
                  {errors.position && (
                    <p className="text-sm text-destructive">{errors.position.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="platform">Platform *</Label>
                  <Select value={watch('platform')} onValueChange={(value) => setValue('platform', value as Platform)}>
                    <SelectTrigger id="platform">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                      <SelectItem value="Upwork">Upwork</SelectItem>
                      <SelectItem value="Fiverr">Fiverr</SelectItem>
                      <SelectItem value="Indeed">Indeed</SelectItem>
                      <SelectItem value="Direct">Direct</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="url">Job URL</Label>
                  <Input id="url" type="url" {...register('url')} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Application Details</CardTitle>
              <CardDescription>Dates and status of your application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="date_applied">Date Applied *</Label>
                  <Input id="date_applied" type="date" {...register('date_applied')} />
                  {errors.date_applied && (
                    <p className="text-sm text-destructive">{errors.date_applied.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={watch('status')} onValueChange={(value) => setValue('status', value as Status)}>
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Applied">Applied</SelectItem>
                      <SelectItem value="Screening">Screening</SelectItem>
                      <SelectItem value="Interview">Interview</SelectItem>
                      <SelectItem value="Offer">Offer</SelectItem>
                      <SelectItem value="Accepted">Accepted</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="follow_up_date">Follow-up Date</Label>
                  <Input id="follow_up_date" type="date" {...register('follow_up_date')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="application_deadline">Application Deadline</Label>
                  <Input id="application_deadline" type="date" {...register('application_deadline')} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Salary Information</CardTitle>
              <CardDescription>Optional compensation details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="salary_min">Minimum Salary</Label>
                  <Input id="salary_min" type="number" {...register('salary_min')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary_max">Maximum Salary</Label>
                  <Input id="salary_max" type="number" {...register('salary_max')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Input id="currency" {...register('currency')} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="salary_type">Salary Type</Label>
                <Select value={watch('salary_type')} onValueChange={(value) => setValue('salary_type', value as SalaryType)}>
                  <SelectTrigger id="salary_type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notes & Research</CardTitle>
              <CardDescription>Additional information about this application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" rows={3} {...register('notes')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="interview_prep">Interview Preparation</Label>
                <Textarea id="interview_prep" rows={3} {...register('interview_prep')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="research_notes">Research Notes</Label>
                <Textarea id="research_notes" rows={3} {...register('research_notes')} />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button variant="outline" type="button" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Overview Card */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Overview</CardTitle>
                  <CardDescription>Application summary</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{application.platform}</Badge>
                  <StatusBadge status={application.status} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Company</p>
                  <p className="font-medium">{application.company}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Briefcase className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Position</p>
                  <p className="font-medium">{application.position}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Date Applied</p>
                  <p className="font-medium">{formatDate(application.date_applied)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Salary</p>
                  <p className="font-medium">{formatSalary(application.salary_min, application.salary_max, application.currency)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dates Card */}
          <Card>
            <CardHeader>
              <CardTitle>Important Dates</CardTitle>
              <CardDescription>Timeline for this application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Date Applied</p>
                  <p className="font-medium">{formatDate(application.date_applied)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Follow-up Date</p>
                  <p className={`font-medium ${application.follow_up_date && new Date(application.follow_up_date) < new Date() ? 'text-red-500' : ''}`}>
                    {formatDate(application.follow_up_date)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Application Deadline</p>
                  <p className="font-medium">{formatDate(application.application_deadline)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Created</p>
                  <p className="font-medium">{formatDate(application.created_at)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes Card */}
          {(application.notes || application.interview_prep || application.research_notes) && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
                <CardDescription>Additional information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {application.notes && (
                  <div>
                    <p className="text-sm font-medium mb-2">General Notes</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{application.notes}</p>
                  </div>
                )}
                {application.interview_prep && (
                  <div>
                    <p className="text-sm font-medium mb-2">Interview Preparation</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{application.interview_prep}</p>
                  </div>
                )}
                {application.research_notes && (
                  <div>
                    <p className="text-sm font-medium mb-2">Research Notes</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{application.research_notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* External Link */}
          {application.url && (
            <Card>
              <CardContent className="pt-6">
                <a
                  href={application.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  View Job Posting
                </a>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
