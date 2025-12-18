# ResumeIQ - AI Resume Analyzer

## Overview

ResumeIQ is an AI-powered resume analysis tool that allows users to upload PDF resumes, select a target job role, and receive detailed feedback including a score out of 100, strengths, missing skills, improvement suggestions, and ATS compatibility tips. The analysis results are displayed in the UI and sent via email to the user.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Forms**: React Hook Form with Zod validation
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens defined in CSS variables
- **Build Tool**: Vite with React plugin

The frontend follows a single-page application pattern with the main functionality on the home page. Components are organized with reusable UI primitives in `client/src/components/ui/` and page components in `client/src/pages/`.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for development, esbuild for production bundling
- **File Uploads**: Multer with memory storage for PDF handling
- **PDF Processing**: pdf-parse for text extraction from uploaded resumes

The server follows a simple route-based architecture with the main API endpoint at `/api/analyze` handling the complete workflow: file upload, text extraction, AI analysis, and email delivery.

### AI Integration
- **Provider**: Replit AI Integrations (OpenAI-compatible API)
- **Purpose**: Resume analysis, scoring, and feedback generation
- **Error Handling**: Implements retry logic with p-retry and rate limiting with p-limit

### Email Integration
- **Provider**: Gmail via Replit Connectors
- **Authentication**: OAuth2 through Replit's connection system
- **Purpose**: Sending formatted analysis reports to users

### Database
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema Location**: `shared/schema.ts`
- **Current State**: Schema defined but database primarily used for session storage; main functionality is stateless

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/ui/  # shadcn/ui components
│       ├── pages/          # Page components
│       ├── hooks/          # Custom React hooks
│       └── lib/            # Utilities and query client
├── server/           # Express backend
│   ├── routes.ts     # API endpoints
│   ├── openai.ts     # AI analysis logic
│   ├── gmail.ts      # Email sending
│   └── static.ts     # Static file serving
├── shared/           # Shared types and schemas
└── migrations/       # Database migrations
```

## External Dependencies

### AI Services
- **Replit AI Integrations**: OpenAI-compatible API accessed via `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` environment variables

### Email Services  
- **Gmail API**: Connected through Replit Connectors for sending analysis reports. Requires Gmail connection to be configured in Replit.

### Database
- **PostgreSQL**: Connected via `DATABASE_URL` environment variable. Used with Drizzle ORM for schema management.

### Key NPM Packages
- `pdf-parse`: PDF text extraction
- `googleapis`: Gmail API client
- `openai`: OpenAI-compatible API client
- `multer`: File upload handling
- `zod`: Schema validation (shared between frontend and backend)