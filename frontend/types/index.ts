export type Platform =
  | "LinkedIn"
  | "Upwork"
  | "Fiverr"
  | "Indeed"
  | "Direct"
  | "Other";

export type Status =
  | "Applied"
  | "Screening"
  | "Interview"
  | "Technical Test"
  | "Offer"
  | "Accepted"
  | "Rejected"
  | "Withdrawn";

export type SalaryType = "hourly" | "yearly" | "project";

export interface Application {
  id: string;
  company: string;
  position: string;
  platform: Platform;
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  salary_type?: SalaryType;
  status: Status;
  date_applied: string;
  follow_up_date: string | null;
  application_deadline?: string | null;
  url: string | null;
  notes: string | null;
  interview_prep?: string | null;
  research_notes?: string | null;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface ApplicationFormData {
  company: string;
  position: string;
  platform: Platform;
  salary_min?: number;
  salary_max?: number;
  currency: string;
  salary_type?: SalaryType;
  status: Status;
  date_applied: string;
  follow_up_date?: string;
  application_deadline?: string;
  url?: string;
  notes?: string;
  interview_prep?: string;
  research_notes?: string;
  tags?: string[];
}

export interface ApplicationStats {
  total: number;
  active: number;
  avgSalary: number;
  successRate: number;
  byStatus: Record<Status, number>;
  byPlatform: Record<Platform, number>;
}

export interface TimeAnalytics {
  period: string;
  applications: number;
  interviews: number;
  offers: number;
}

export interface PlatformAnalytics {
  platform: Platform;
  total: number;
  interviews: number;
  offers: number;
  conversionRate: number;
}

export interface SalaryAnalytics {
  range: string;
  count: number;
  avgSalary: number;
}

export interface DashboardData {
  stats: ApplicationStats;
  recentApplications: Application[];
  timeAnalytics: TimeAnalytics[];
  upcomingFollowUps: Application[];
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface StatusHistory {
  id: string;
  application_id: string;
  from_status: Status | null;
  to_status: Status;
  changed_at: string;
  notes?: string;
}

export const STATUS_FLOW: Status[] = [
  "Applied",
  "Screening",
  "Interview",
  "Technical Test",
  "Offer",
  "Accepted",
];

export const STATUS_COLORS: Record<Status, { bg: string; text: string; border: string }> = {
  Applied: { bg: "bg-blue-500", text: "text-blue-600", border: "border-blue-500" },
  Screening: { bg: "bg-purple-500", text: "text-purple-600", border: "border-purple-500" },
  Interview: { bg: "bg-yellow-500", text: "text-yellow-600", border: "border-yellow-500" },
  "Technical Test": { bg: "bg-orange-500", text: "text-orange-600", border: "border-orange-500" },
  Offer: { bg: "bg-green-500", text: "text-green-600", border: "border-green-500" },
  Accepted: { bg: "bg-emerald-500", text: "text-emerald-600", border: "border-emerald-500" },
  Rejected: { bg: "bg-red-500", text: "text-red-600", border: "border-red-500" },
  Withdrawn: { bg: "bg-gray-500", text: "text-gray-600", border: "border-gray-500" },
};

export const PLATFORMS: Platform[] = ["LinkedIn", "Upwork", "Fiverr", "Indeed", "Direct", "Other"];

export const STATUSES: Status[] = [
  "Applied",
  "Screening",
  "Interview",
  "Technical Test",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

export const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "INR", "JRS", "PKR", "AED"];

export const SALARY_TYPES: SalaryType[] = ["hourly", "yearly", "project"];

export const COMMON_TAGS = [
  "Remote",
  "Hybrid",
  "On-site",
  "Full-time",
  "Part-time",
  "Contract",
  "Senior",
  "Junior",
  "Lead",
  "Manager",
  "Urgent",
  "High Priority",
  "Referral",
  "Direct Apply",
  "Recruiter",
];
