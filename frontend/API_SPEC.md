# GigHunter Next.js API Routes Specification

## Overview

All API routes must read/write to: `../data/applications.json` (relative to the frontend directory)

## Data Model

### Application Entity
```typescript
interface Application {
  id: string;                           // UUID v4
  company: string;                      // Company name
  position: string;                     // Job position/title
  platform: Platform;                   // Platform enum
  salary_min?: number | null;           // Minimum salary
  salary_max?: number | null;           // Maximum salary
  currency: string;                     // Currency code (default: "USD")
  salary_type?: SalaryType;             // Salary type enum
  status: Status;                       // Application status enum
  date_applied: string;                 // ISO date string (YYYY-MM-DD)
  follow_up_date?: string | null;       // ISO date string (YYYY-MM-DD)
  application_deadline?: string | null; // ISO date string (YYYY-MM-DD)
  notes?: string | null;                // General notes
  url?: string | null;                  // Job posting URL
  interview_prep?: string | null;       // Interview preparation notes
  research_notes?: string | null;       // Company research notes
  tags?: string[];                      // Array of tag strings
  created_at: string;                   // ISO datetime string
  updated_at: string;                   // ISO datetime string
}
```

### Enums
```typescript
type Platform = "LinkedIn" | "Upwork" | "Fiverr" | "Indeed" | "Direct" | "Other";
type Status = "Applied" | "Screening" | "Interview" | "Offer" | "Accepted" | "Rejected";
type SalaryType = "hourly" | "daily" | "monthly" | "yearly";
```

### JSON File Structure
```json
{
  "applications": [
    { ...application objects... }
  ],
  "metadata": {
    "version": "1.0.0",
    "last_updated": "ISO datetime",
    "total_applications": number
  }
}
```

---

## API Routes

### 1. GET /api/applications

**Purpose**: Fetch all applications with optional filtering and search

**Method**: `GET`

**File Operation**: Read from `../data/applications.json`

**Query Parameters**:
- `search` (string, optional): Search by company or position (case-insensitive)
- `status` (Status, optional): Filter by application status

**Request Example**:
```
GET /api/applications
GET /api/applications?search=google
GET /api/applications?status=Interview
GET /api/applications?search=engineer&status=Applied
```

**Success Response** (200):
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "company": "Acme Corp",
    "position": "Senior Developer",
    "platform": "LinkedIn",
    "salary_min": 80000,
    "salary_max": 120000,
    "currency": "USD",
    "salary_type": "yearly",
    "status": "Interview",
    "date_applied": "2024-01-15",
    "follow_up_date": "2024-01-22",
    "application_deadline": null,
    "notes": "First round completed",
    "url": "https://example.com/job",
    "interview_prep": null,
    "research_notes": null,
    "tags": [],
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-16T14:20:00.000Z"
  }
]
```

**Error Response** (500):
```json
{
  "error": "Failed to fetch applications"
}
```

---

### 2. GET /api/applications/[id]

**Purpose**: Fetch a single application by ID

**Method**: `GET`

**File Operation**: Read from `../data/applications.json`

**URL Parameter**:
- `id` (string, required): Application UUID

**Request Example**:
```
GET /api/applications/550e8400-e29b-41d4-a716-446655440000
```

**Success Response** (200):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "company": "Acme Corp",
  "position": "Senior Developer",
  "platform": "LinkedIn",
  "salary_min": 80000,
  "salary_max": 120000,
  "currency": "USD",
  "salary_type": "yearly",
  "status": "Interview",
  "date_applied": "2024-01-15",
  "follow_up_date": "2024-01-22",
  "application_deadline": null,
  "notes": "First round completed",
  "url": "https://example.com/job",
  "interview_prep": null,
  "research_notes": null,
  "tags": [],
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-16T14:20:00.000Z"
}
```

**Error Response** (404):
```json
{
  "error": "Application not found"
}
```

**Error Response** (500):
```json
{
  "error": "Failed to fetch application"
}
```

---

### 3. POST /api/applications

**Purpose**: Create a new application

**Method**: `POST`

**File Operation**: Read from `../data/applications.json`, append new application, write back to `../data/applications.json`

**Request Body**:
```json
{
  "company": "string (required)",
  "position": "string (required)",
  "platform": "Platform enum (required)",
  "date_applied": "ISO date string (required)",
  "salary_min": "number (optional)",
  "salary_max": "number (optional)",
  "currency": "string (optional, default: 'USD')",
  "salary_type": "SalaryType enum (optional)",
  "status": "Status enum (optional, default: 'Applied')",
  "follow_up_date": "ISO date string (optional)",
  "application_deadline": "ISO date string (optional)",
  "notes": "string (optional)",
  "url": "string (optional)",
  "interview_prep": "string (optional)",
  "research_notes": "string (optional)",
  "tags": "string[] (optional, default: [])"
}
```

**Request Example**:
```bash
POST /api/applications
Content-Type: application/json

{
  "company": "Tech Startup",
  "position": "Full Stack Developer",
  "platform": "LinkedIn",
  "date_applied": "2024-01-20",
  "salary_min": 90000,
  "salary_max": 130000,
  "currency": "USD",
  "salary_type": "yearly",
  "status": "Applied",
  "url": "https://example.com/job",
  "notes": "Referred by John"
}
```

**Server-side Processing**:
1. Validate required fields (company, position, platform, date_applied)
2. Generate new UUID for `id` field
3. Set `created_at` to current ISO datetime
4. Set `updated_at` to current ISO datetime
5. Append to applications array
6. Update metadata (last_updated, total_applications)
7. Write back to file

**Success Response** (201):
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "company": "Tech Startup",
  "position": "Full Stack Developer",
  "platform": "LinkedIn",
  "salary_min": 90000,
  "salary_max": 130000,
  "currency": "USD",
  "salary_type": "yearly",
  "status": "Applied",
  "date_applied": "2024-01-20",
  "follow_up_date": null,
  "application_deadline": null,
  "notes": "Referred by John",
  "url": "https://example.com/job",
  "interview_prep": null,
  "research_notes": null,
  "tags": [],
  "created_at": "2024-01-20T15:45:00.000Z",
  "updated_at": "2024-01-20T15:45:00.000Z"
}
```

**Error Response** (400):
```json
{
  "error": "Missing required fields: company, position, platform, date_applied"
}
```

**Error Response** (500):
```json
{
  "error": "Failed to create application"
}
```

---

### 4. PUT /api/applications/[id]

**Purpose**: Update an existing application

**Method**: `PUT`

**File Operation**: Read from `../data/applications.json`, update application, write back to `../data/applications.json`

**URL Parameter**:
- `id` (string, required): Application UUID

**Request Body**: All fields optional
```json
{
  "company": "string (optional)",
  "position": "string (optional)",
  "platform": "Platform enum (optional)",
  "salary_min": "number (optional)",
  "salary_max": "number (optional)",
  "currency": "string (optional)",
  "salary_type": "SalaryType enum (optional)",
  "status": "Status enum (optional)",
  "date_applied": "ISO date string (optional)",
  "follow_up_date": "ISO date string (optional)",
  "application_deadline": "ISO date string (optional)",
  "notes": "string (optional)",
  "url": "string (optional)",
  "interview_prep": "string (optional)",
  "research_notes": "string (optional)",
  "tags": "string[] (optional)"
}
```

**Request Example**:
```bash
PUT /api/applications/550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json

{
  "status": "Offer",
  "salary_max": 140000,
  "notes": "Offer received, negotiating terms"
}
```

**Server-side Processing**:
1. Verify application exists
2. Merge provided fields with existing data
3. **Do not update**: `id`, `created_at`
4. **Always update**: `updated_at` to current ISO datetime
5. Update metadata (last_updated)
6. Write back to file

**Success Response** (200):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "company": "Acme Corp",
  "position": "Senior Developer",
  "platform": "LinkedIn",
  "salary_min": 80000,
  "salary_max": 140000,
  "currency": "USD",
  "salary_type": "yearly",
  "status": "Offer",
  "date_applied": "2024-01-15",
  "follow_up_date": "2024-01-22",
  "application_deadline": null,
  "notes": "Offer received, negotiating terms",
  "url": "https://example.com/job",
  "interview_prep": null,
  "research_notes": null,
  "tags": [],
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-20T16:30:00.000Z"
}
```

**Error Response** (404):
```json
{
  "error": "Application not found"
}
```

**Error Response** (500):
```json
{
  "error": "Failed to update application"
}
```

---

### 5. DELETE /api/applications/[id]

**Purpose**: Delete an application

**Method**: `DELETE`

**File Operation**: Read from `../data/applications.json`, remove application, write back to `../data/applications.json`

**URL Parameter**:
- `id` (string, required): Application UUID

**Request Example**:
```bash
DELETE /api/applications/550e8400-e29b-41d4-a716-446655440000
```

**Server-side Processing**:
1. Verify application exists
2. Remove from applications array
3. Update metadata (last_updated, total_applications)
4. Write back to file

**Success Response** (200):
```json
{
  "success": true
}
```

**Error Response** (404):
```json
{
  "error": "Application not found"
}
```

**Error Response** (500):
```json
{
  "error": "Failed to delete application"
}
```

---

### 6. GET /api/analytics

**Purpose**: Get analytics and statistics

**Method**: `GET`

**File Operation**: Read from `../data/applications.json`

**Query Parameters**: None

**Request Example**:
```
GET /api/analytics
```

**Success Response** (200):
```json
{
  "total": 15,
  "byStatus": {
    "Applied": 5,
    "Screening": 3,
    "Interview": 4,
    "Offer": 2,
    "Accepted": 1,
    "Rejected": 0
  },
  "byPlatform": {
    "LinkedIn": 8,
    "Upwork": 3,
    "Fiverr": 2,
    "Indeed": 1,
    "Direct": 1,
    "Other": 0
  },
  "salaryStats": {
    "avg": 95000,
    "min": 60000,
    "max": 150000,
    "count": 12
  },
  "platformSuccessRates": {
    "LinkedIn": {
      "total": 8,
      "interview_rate": 37.5,
      "offer_rate": 12.5
    },
    "Upwork": {
      "total": 3,
      "interview_rate": 33.3,
      "offer_rate": 33.3
    },
    "Fiverr": {
      "total": 2,
      "interview_rate": 50.0,
      "offer_rate": 50.0
    },
    "Indeed": {
      "total": 1,
      "interview_rate": 0,
      "offer_rate": 0
    },
    "Direct": {
      "total": 1,
      "interview_rate": 100.0,
      "offer_rate": 100.0
    }
  },
  "recentApplications": [
    // Last 5 applications sorted by date_applied descending
    {
      "id": "...",
      "company": "Tech Startup",
      "position": "Full Stack Developer",
      ...
    }
  ]
}
```

**Server-side Processing**:
1. Count total applications
2. Group by status
3. Group by platform
4. Calculate salary statistics (collect all salary_min and salary_max values)
5. Calculate platform success rates:
   - interview_rate = (interviews + offers + accepted) / total * 100
   - offer_rate = (offers + accepted) / total * 100
6. Get recent 5 applications sorted by date_applied descending

**Error Response** (500):
```json
{
  "error": "Failed to fetch analytics"
}
```

---

### 7. GET /api/dashboard

**Purpose**: Get dashboard-specific statistics

**Method**: `GET`

**File Operation**: Read from `../data/applications.json`

**Query Parameters**: None

**Request Example**:
```
GET /api/dashboard
```

**Success Response** (200):
```json
{
  "total": 15,
  "byStatus": {
    "Applied": 5,
    "Screening": 3,
    "Interview": 4,
    "Offer": 2,
    "Accepted": 1,
    "Rejected": 0
  },
  "followUpsDue": [
    // Applications with follow_up_date <= today
    {
      "id": "...",
      "company": "Acme Corp",
      "position": "Senior Developer",
      ...
    }
  ],
  "recentApplicationsCount": 3,
  "interviews": 4,
  "offers": 2,
  "interviewRate": 26.67,
  "offerRate": 13.33
}
```

**Server-side Processing**:
1. Count total applications
2. Count by status
3. Find follow-ups due (follow_up_date <= today)
4. Count applications from last 7 days
5. Count interviews (status = "Interview")
6. Count offers (status = "Offer" or "Accepted")
7. Calculate interview_rate = interviews / total * 100
8. Calculate offer_rate = offers / total * 100

**Error Response** (500):
```json
{
  "error": "Failed to fetch dashboard data"
}
```

---

## File Operations Summary

| Route | Operation | File Path |
|-------|-----------|-----------|
| GET /api/applications | Read | ../data/applications.json |
| GET /api/applications/[id] | Read | ../data/applications.json |
| POST /api/applications | Read → Write | ../data/applications.json |
| PUT /api/applications/[id] | Read → Write | ../data/applications.json |
| DELETE /api/applications/[id] | Read → Write | ../data/applications.json |
| GET /api/analytics | Read | ../data/applications.json |
| GET /api/dashboard | Read | ../data/applications.json |

## Error Handling

All routes must return appropriate HTTP status codes:

- `200 OK`: Successful GET request
- `201 Created`: Successful POST request
- `400 Bad Request`: Invalid input/missing required fields
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error (file I/O errors, etc.)

## Data Validation Rules

### Required Fields for POST
- `company`: Non-empty string
- `position`: Non-empty string
- `platform`: Valid Platform enum value
- `date_applied`: Valid ISO date string (YYYY-MM-DD)

### Optional Fields
- All numeric fields accept `null`
- URL fields accept empty string or `null`
- String fields accept `null`
- Arrays default to empty array `[]`

### Enum Validation
- `platform`: Must be one of: "LinkedIn", "Upwork", "Fiverr", "Indeed", "Direct", "Other"
- `status`: Must be one of: "Applied", "Screening", "Interview", "Offer", "Accepted", "Rejected"
- `salary_type`: Must be one of: "hourly", "daily", "monthly", "yearly"

## Timestamp Handling

- `created_at`: Set once on creation, never modified
- `updated_at`: Set on creation, updated on every PUT operation
- `last_updated` (metadata): Updated on every write operation
- Format: ISO 8601 datetime string (e.g., "2024-01-20T15:45:00.000Z")

## UUID Generation

- Use UUID v4 for all new application IDs
- ID cannot be changed after creation
- ID is immutable

## CLI Compatibility

This API must maintain compatibility with the Python CLI backend:

1. **Same file path**: Both frontend and CLI must access the same `../data/applications.json` file
2. **Same structure**: Preserve the wrapper with `applications` array and `metadata` object
3. **Same field names**: Use exact field names from the Python Application model
4. **Same enum values**: Use exact Platform and Status enum values
5. **Null handling**: Use `null` for empty/missing values (not empty strings)
6. **Timestamp format**: Use ISO datetime format for `created_at` and `updated_at`

## Performance Considerations

1. File I/O is synchronous in Node.js (using `fs` module)
2. Consider adding file locking if CLI and frontend write simultaneously
3. Small datasets (< 10,000 applications) should have minimal performance impact
4. For larger datasets, consider:
   - Implementing pagination
   - Adding in-memory caching with file watching
   - Using a proper database (PostgreSQL, MongoDB, etc.)

## Security Considerations

1. **Input Validation**: All input must be validated before writing to file
2. **XSS Prevention**: Sanitize HTML content in notes fields if rendering
3. **CORS**: Not applicable for same-origin requests
4. **Rate Limiting**: Consider implementing for production use
5. **File Permissions**: Ensure proper read/write permissions on data directory

## Testing

Test cases should cover:

1. **CRUD Operations**: Create, Read, Update, Delete
2. **Validation**: Required fields, enum values, data types
3. **Search/Filter**: By company, position, status
4. **Analytics**: Correct calculations for all metrics
5. **Edge Cases**:
   - Empty applications array
   - Non-existent ID
   - Invalid date formats
   - Null/undefined values
   - Special characters in company/position names
