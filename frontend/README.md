# GigHunter Frontend

A modern, user-friendly web interface for the GigHunter job application tracker built with Next.js 14, React, and Tailwind CSS.

## Features

- **Dashboard** - Overview of your job search with key metrics and quick actions
- **Applications** - List and manage all your job applications with search, filter, and sort
- **Add/Edit Forms** - Multi-step forms with validation for adding new applications
- **Application Details** - Full view of each application with status timeline and notes
- **Analytics** - Comprehensive charts and metrics to track your job search performance

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **Icons**: Lucide React
- **Charts**: Recharts
- **Forms**: React Hook Form with Zod validation

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The app will be available at `http://localhost:3000`

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Dashboard page
│   ├── globals.css         # Global styles
│   ├── applications/
│   │   ├── page.tsx        # Applications list
│   │   ├── new/page.tsx    # Add application form
│   │   └── [id]/
│   │       ├── page.tsx    # Application detail
│   │       └── edit/page.tsx # Edit application
│   ├── analytics/
│   │   └── page.tsx        # Analytics page
│   └── api/
│       └── ...             # API routes
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── layout/             # Layout components
│   └── ...                 # Feature components
├── hooks/                  # Custom React hooks
├── lib/                    # Utility functions
└── types/                  # TypeScript types
```

## Color System

The app uses a status-based color coding system:

| Status | Color |
|--------|-------|
| Applied | Blue |
| Screening | Purple |
| Interview | Yellow |
| Technical Test | Orange |
| Offer | Green |
| Accepted | Emerald |
| Rejected | Red |
| Withdrawn | Gray |

## Keyboard Shortcuts

- `n` - New application
- `/` - Search
- `Esc` - Close modal/dialog

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```
