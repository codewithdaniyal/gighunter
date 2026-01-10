import { Status } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

const statusColors: Record<Status, string> = {
  Applied: 'default',
  Screening: 'secondary',
  Interview: 'default',
  Offer: 'default',
  Accepted: 'default',
  Rejected: 'destructive',
};

const statusStyles: Record<Status, string> = {
  Applied: '',
  Screening: '',
  Interview: 'bg-blue-500 hover:bg-blue-600',
  Offer: 'bg-green-500 hover:bg-green-600',
  Accepted: 'bg-emerald-600 hover:bg-emerald-700',
  Rejected: '',
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const customStyle = statusStyles[status];

  return (
    <Badge
      variant={statusColors[status] as any}
      className={`${customStyle} ${className || ''}`}
    >
      {status}
    </Badge>
  );
}
