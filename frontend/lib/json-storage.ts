import fs from 'fs/promises';
import path from 'path';
import { Application, ApplicationFormData } from '@/types';

const DATA_FILE_PATH = path.join(process.cwd(), '..', 'data', 'applications.json');

export async function getApplications(): Promise<Application[]> {
  try {
    const data = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    console.error('Error reading applications file:', error);
    throw new Error('Failed to read applications data');
  }
}

export async function getApplication(id: string): Promise<Application | null> {
  const apps = await getApplications();
  return apps.find(app => app.id === id) || null;
}

export async function createApplication(data: ApplicationFormData): Promise<Application> {
  const apps = await getApplications();

  const newApp: Application = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    salary_min: data.salary_min ?? null,
    salary_max: data.salary_max ?? null,
    follow_up_date: data.follow_up_date ?? null,
    url: data.url ?? null,
    notes: data.notes ?? null,
    // Optional fields handling
    salary_type: data.salary_type,
    application_deadline: data.application_deadline ?? null,
    interview_prep: data.interview_prep ?? null,
    research_notes: data.research_notes ?? null,
    tags: data.tags
  };

  apps.push(newApp);
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(apps, null, 4));
  return newApp;
}

export async function updateApplication(id: string, updates: Partial<ApplicationFormData>): Promise<Application | null> {
  const apps = await getApplications();
  const index = apps.findIndex(app => app.id === id);

  if (index === -1) return null;

  const currentApp = apps[index];
  const updatedApp: Application = {
    ...currentApp,
    ...updates,
    id, // Ensure ID doesn't change
    updated_at: new Date().toISOString()
  };

  apps[index] = updatedApp;
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(apps, null, 4));
  return updatedApp;
}

export async function deleteApplication(id: string): Promise<boolean> {
  const apps = await getApplications();
  const filteredApps = apps.filter(app => app.id !== id);

  if (filteredApps.length === apps.length) return false;

  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(filteredApps, null, 4));
  return true;
}
