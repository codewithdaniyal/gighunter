import { Application } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/status-badge';
import { format } from 'date-fns';
import { Briefcase, DollarSign, Calendar, ExternalLink, MoreVertical } from 'lucide-react';
import Link from 'next/link';

interface ApplicationCardProps {
  application: Application;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function ApplicationCard({ application, onEdit, onDelete }: ApplicationCardProps) {
  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return null;
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const formatSalary = (min?: number | null, max?: number | null, currency?: string) => {
    if (!min && !max) return null;
    if (min && max && min === max) {
      return `${currency} ${min.toLocaleString()}`;
    }
    if (min && max) {
      return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()}`;
    }
    return `${currency} ${(min || max)?.toLocaleString()}`;
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{application.company}</CardTitle>
            <CardDescription className="mt-1 flex items-center gap-2">
              <Briefcase className="h-3 w-3" />
              {application.position}
            </CardDescription>
          </div>
          {application.url && (
            <a
              href={application.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline">{application.platform}</Badge>
          <StatusBadge status={application.status} />
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Applied: {formatDate(application.date_applied)}
          </div>
          {formatSalary(application.salary_min, application.salary_max, application.currency) && (
            <div className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {formatSalary(application.salary_min, application.salary_max, application.currency)}
            </div>
          )}
        </div>

        {(application.follow_up_date || application.notes) && (
          <div className="pt-2 border-t">
            {application.follow_up_date && (
              <div className="text-sm">
                <span className="text-muted-foreground">Follow-up: </span>
                <span className={new Date(application.follow_up_date) < new Date() ? 'text-red-500 font-medium' : ''}>
                  {formatDate(application.follow_up_date)}
                </span>
              </div>
            )}
            {application.notes && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {application.notes}
              </p>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center pt-3">
        <Link href={`/applications/${application.id}`}>
          <Button variant="outline" size="sm">
            View Details
          </Button>
        </Link>
        {(onEdit || onDelete) && (
          <div className="flex gap-2">
            {onEdit && (
              <Button variant="ghost" size="sm" onClick={onEdit}>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button variant="ghost" size="sm" onClick={onDelete} className="text-destructive">
                Delete
              </Button>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
