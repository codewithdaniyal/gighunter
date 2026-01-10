'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { ApplicationFormData, Platform, Status, SalaryType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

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

export default function NewApplicationPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    defaultValues: {
      currency: 'USD',
      status: 'Applied',
      salary_min: '',
      salary_max: '',
      follow_up_date: '',
      application_deadline: '',
      notes: '',
      url: '',
      interview_prep: '',
      research_notes: '',
    },
  });

  const onSubmit = async (data: ApplicationFormValues) => {
    try {
      setIsSubmitting(true);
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
        tags: [],
      };

      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to create application');
      }

      router.push('/applications');
    } catch (err) {
      setError('An error occurred while creating the application');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/applications">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Application</h1>
          <p className="text-muted-foreground">Track a new job application</p>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-lg">
          {error}
        </div>
      )}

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
                <Input
                  id="company"
                  placeholder="Acme Inc."
                  {...register('company')}
                />
                {errors.company && (
                  <p className="text-sm text-destructive">{errors.company.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Position *</Label>
                <Input
                  id="position"
                  placeholder="Senior Developer"
                  {...register('position')}
                />
                {errors.position && (
                  <p className="text-sm text-destructive">{errors.position.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="platform">Platform *</Label>
                <Select
                  value={watch('platform')}
                  onValueChange={(value) => setValue('platform', value as Platform)}
                >
                  <SelectTrigger id="platform">
                    <SelectValue placeholder="Select platform" />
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
                {errors.platform && (
                  <p className="text-sm text-destructive">{errors.platform.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">Job URL</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://..."
                  {...register('url')}
                />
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
                <Input
                  id="date_applied"
                  type="date"
                  {...register('date_applied')}
                />
                {errors.date_applied && (
                  <p className="text-sm text-destructive">{errors.date_applied.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={watch('status')}
                  onValueChange={(value) => setValue('status', value as Status)}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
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
                <Input
                  id="follow_up_date"
                  type="date"
                  {...register('follow_up_date')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="application_deadline">Application Deadline</Label>
                <Input
                  id="application_deadline"
                  type="date"
                  {...register('application_deadline')}
                />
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
                <Input
                  id="salary_min"
                  type="number"
                  placeholder="50000"
                  {...register('salary_min')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary_max">Maximum Salary</Label>
                <Input
                  id="salary_max"
                  type="number"
                  placeholder="80000"
                  {...register('salary_max')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Input
                  id="currency"
                  placeholder="USD"
                  {...register('currency')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="salary_type">Salary Type</Label>
              <Select
                value={watch('salary_type')}
                onValueChange={(value) => setValue('salary_type', value as SalaryType)}
              >
                <SelectTrigger id="salary_type">
                  <SelectValue placeholder="Select salary type" />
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
              <Textarea
                id="notes"
                placeholder="Any additional notes about this application..."
                rows={3}
                {...register('notes')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="interview_prep">Interview Preparation</Label>
              <Textarea
                id="interview_prep"
                placeholder="Notes for interview preparation..."
                rows={3}
                {...register('interview_prep')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="research_notes">Research Notes</Label>
              <Textarea
                id="research_notes"
                placeholder="Company research and key points..."
                rows={3}
                {...register('research_notes')}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Link href="/applications">
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Saving...' : 'Save Application'}
          </Button>
        </div>
      </form>
    </div>
  );
}
