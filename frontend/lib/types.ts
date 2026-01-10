// Enum types matching the Python CLI
export type Platform = "LinkedIn" | "Upwork" | "Fiverr" | "Indeed" | "Direct" | "Other";
export type Status = "Applied" | "Screening" | "Interview" | "Offer" | "Accepted" | "Rejected";
export type SalaryType = "hourly" | "daily" | "monthly" | "yearly";

// Main Application interface
export interface Application {
  id: string;
  company: string;
  position: string;
  platform: Platform;
  salary_min?: number | null;
  salary_max?: number | null;
  currency: string;
  salary_type?: SalaryType;
  status: Status;
  date_applied: string; // ISO date format
  follow_up_date?: string | null; // ISO date format
  application_deadline?: string | null; // ISO date format
  notes?: string | null;
  url?: string | null;
  interview_prep?: string | null;
  research_notes?: string | null;
  tags?: string[];
  created_at: string; // ISO datetime format
  updated_at: string; // ISO datetime format
}

// JSON file structure
export interface ApplicationsData {
  applications: Application[];
  metadata: {
    version: string;
    last_updated: string;
    total_applications: number;
  };
}

// Form input types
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
  notes?: string;
  url?: string;
  interview_prep?: string;
  research_notes?: string;
  tags?: string[];
}

// Analytics types
export interface AnalyticsData {
  total: number;
  byStatus: Record<Status, number>;
  byPlatform: Record<Platform, number>;
  salaryStats: {
    avg: number;
    min: number;
    max: number;
    count: number;
  };
  platformSuccessRates: Record<string, {
    total: number;
    interview_rate: number;
    offer_rate: number;
  }>;
  recentApplications: Application[];
}
