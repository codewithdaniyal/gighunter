import fs from 'fs';
import path from 'path';
import { Application, ApplicationsData, Platform, Status } from './types';
import { v4 as uuidv4 } from 'uuid';

// Path to the shared JSON file (same as Python CLI)
const DATA_FILE_PATH = path.resolve(process.cwd(), '..', 'data', 'applications.json');

/**
 * Ensures the data directory and file exist
 */
function ensureDataFileExists(): void {
  const dataDir = path.dirname(DATA_FILE_PATH);

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE_PATH)) {
    const initialData: ApplicationsData = {
      applications: [],
      metadata: {
        version: "1.0.0",
        last_updated: new Date().toISOString(),
        total_applications: 0,
      },
    };
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

/**
 * Reads all applications from the JSON file
 */
export function getAllApplications(): Application[] {
  ensureDataFileExists();

  try {
    const fileContent = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
    const data: ApplicationsData = JSON.parse(fileContent);
    return data.applications || [];
  } catch (error) {
    console.error('Error reading applications file:', error);
    return [];
  }
}

/**
 * Writes applications to the JSON file
 */
export function saveApplications(applications: Application[]): void {
  ensureDataFileExists();

  const data: ApplicationsData = {
    applications,
    metadata: {
      version: "1.0.0",
      last_updated: new Date().toISOString(),
      total_applications: applications.length,
    },
  };

  fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

/**
 * Gets a single application by ID
 */
export function getApplicationById(id: string): Application | null {
  const applications = getAllApplications();
  return applications.find(app => app.id === id) || null;
}

/**
 * Creates a new application
 */
export function createApplication(data: Omit<Application, 'id' | 'created_at' | 'updated_at'>): Application {
  const applications = getAllApplications();

  const newApplication: Application = {
    ...data,
    id: uuidv4(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  applications.push(newApplication);
  saveApplications(applications);

  return newApplication;
}

/**
 * Updates an existing application
 */
export function updateApplication(id: string, data: Partial<Application>): Application | null {
  const applications = getAllApplications();
  const index = applications.findIndex(app => app.id === id);

  if (index === -1) {
    return null;
  }

  const updatedApplication: Application = {
    ...applications[index],
    ...data,
    id, // Ensure ID cannot be changed
    updated_at: new Date().toISOString(),
  };

  applications[index] = updatedApplication;
  saveApplications(applications);

  return updatedApplication;
}

/**
 * Deletes an application
 */
export function deleteApplication(id: string): boolean {
  const applications = getAllApplications();
  const filteredApps = applications.filter(app => app.id !== id);

  if (filteredApps.length === applications.length) {
    return false; // No application was deleted
  }

  saveApplications(filteredApps);
  return true;
}

/**
 * Searches applications by company or position
 */
export function searchApplications(query: string): Application[] {
  const applications = getAllApplications();
  const lowerQuery = query.toLowerCase();

  return applications.filter(
    app =>
      app.company.toLowerCase().includes(lowerQuery) ||
      app.position.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Gets data file path (for debugging)
 */
export function getDataFilePath(): string {
  return DATA_FILE_PATH;
}
