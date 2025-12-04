# МПТ Терапевт Chatbot

## Overview

МПТ Терапевт is a therapeutic chatbot application designed for psychologists working with the Method of Positive Transformation (МПТ). The application provides AI-powered assistance across four modes: conducting therapeutic sessions, supervision, case analysis, and methodology consultation. Built with a focus on professional healthcare design principles, it combines therapeutic warmth with functional clarity to support mental health practitioners.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching

**UI Component Strategy**
- Shadcn/ui component library using Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Theme system supporting light/dark modes with CSS variables
- Component path aliases configured via TypeScript (`@/components`, `@/lib`, etc.)

**Design System**
- Custom color palette with HSL-based theming for healthcare-appropriate aesthetics
- Typography: Inter font family with specific weight and size scales
- Spacing system based on Tailwind units (3, 4, 6, 8, 12)
- Professional therapeutic design inspired by Linear, Notion, and BetterHelp

**State Management Pattern**
- React hooks for local component state
- React Query for server state with infinite stale time and disabled refetching
- Context API for theme management
- Session and message state lifted to App component for cross-page consistency

**Key UI Components**
- Chat interface with real-time message streaming
- Session sidebar with mode-based organization
- Mode selector for switching between therapeutic contexts
- Knowledge base manager for МПТ scripts and techniques
- Toast notifications for user feedback

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for REST API endpoints
- HTTP server for standard request/response and potential WebSocket upgrade
- Custom logging middleware for request tracking
- JSON body parsing with raw body preservation for webhooks

**API Design**
- RESTful endpoints for sessions, scripts, and chat operations
- Streaming chat responses using Cerebras Cloud SDK
- CRUD operations for knowledge base management
- Session persistence with message history

**AI Integration**
- Cerebras AI as the LLM provider for chat responses
- Mode-specific system prompts tailored to therapeutic contexts:
  - Session mode: Therapeutic session guidance using МПТ principles
  - Supervision mode: Professional feedback for therapists
  - Analysis mode: Case study examination
  - Consultation mode: Methodology questions and answers

**Data Storage Pattern**
- In-memory storage implementation (`MemStorage` class)
- Designed for Drizzle ORM integration with PostgreSQL schema defined
- Data models: Users, Sessions (with messages as JSONB), Scripts (knowledge base)
- Session messages stored as JSON arrays with role, content, and timestamp

**Knowledge Base System**
- Pre-initialized МПТ therapeutic scripts organized by category
- Categories: strategy, needs, emotions, identity, body, integration, projections, principles
- CRUD operations for therapists to manage their knowledge base

### Database Schema

**Drizzle ORM Configuration**
- PostgreSQL dialect configured for production deployment
- Schema-first approach with Zod validation integration
- Migrations output to `./migrations` directory

**Tables & Models**
- `sessions`: Session management with id, title, mode, messages (JSONB), timestamps
- `users`: User authentication (schema defined but not yet implemented)
- `scripts`: Knowledge base entries with title, category, content

**Type Safety**
- Drizzle-Zod integration for runtime validation
- TypeScript inference for database types
- Shared schema types between client and server

### Architectural Decisions

**Monorepo Structure**
- Shared types and schemas in `/shared` directory
- Client code in `/client` with Vite build output to `/dist/public`
- Server code in `/server` with esbuild bundling to `/dist/index.cjs`
- Type-safe imports across boundaries using path aliases

**Session Management**
- Sessions include full message history for context continuity
- Mode determines system prompt and interaction style
- Title auto-generation based on mode
- Messages include unique IDs, roles (user/assistant), content, and timestamps

**Development vs Production**
- Development: Vite middleware with HMR and dev tooling
- Production: Pre-built static files served by Express
- Environment-based configuration for Replit integration

**Build Strategy**
- Client: Vite builds React SPA to static assets
- Server: esbuild bundles Node.js application with selective dependencies
- Allowlist of bundled dependencies for reduced cold start times
- External dependencies for faster builds

## External Dependencies

### AI & ML Services
- **Cerebras Cloud SDK** (`@cerebras/cerebras_cloud_sdk`): LLM provider for chat completions with streaming support
- API key required via `CEREBRAS_API_KEY` environment variable

### Database & ORM
- **Drizzle ORM** (`drizzle-orm`): Type-safe PostgreSQL ORM with schema validation
- **Drizzle Kit** (`drizzle-kit`): Schema migrations and database push tooling
- **PostgreSQL** (via `pg`): Database driver for production persistence
- **DATABASE_URL** environment variable required for database connection

### UI Component Libraries
- **Radix UI**: Headless component primitives for accessibility and functionality
  - Dialog, Dropdown, Popover, Scroll Area, Select, Tabs, Toast, and 15+ other primitives
- **Shadcn/ui**: Pre-styled components built on Radix UI
- **Lucide React**: Icon library for UI elements
- **Embla Carousel**: Carousel component for potential content display

### Styling & Design
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **class-variance-authority**: Component variant management
- **clsx** & **tailwind-merge**: Conditional class composition

### Form & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation for forms and API
- **@hookform/resolvers**: Zod integration with React Hook Form

### Development Tools
- **Vite**: Frontend build tool and dev server
- **TypeScript**: Type safety across the stack
- **esbuild**: Fast server-side bundling for production
- **Replit plugins**: Development banner, cartographer, runtime error overlay

### Utilities
- **date-fns**: Date formatting and manipulation
- **nanoid**: Unique ID generation for cache busting and identifiers
- **wouter**: Lightweight routing for React