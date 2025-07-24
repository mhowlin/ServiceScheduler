# Service Booking System

## Overview

This is a full-stack web application for a service booking system that allows users to book automotive services (10-hour and 40-hour services) across 8 different slots. The application features a modern React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration using Drizzle ORM.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration
- **State Management**: React Query (TanStack Query) for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Pattern**: RESTful API endpoints
- **Session Management**: Express sessions with PostgreSQL session store
- **Validation**: Zod schemas for request/response validation

### Database Design
- **Users**: Authentication and user management
- **Service Types**: 10-hour and 40-hour service offerings
- **Slots**: 8 available booking slots
- **Bookings**: Core booking entity with relationships to users, service types, and slots

## Key Components

### Data Models
- **Users**: Basic user authentication with username/password
- **Service Types**: Predefined service durations (10 and 40 hours)
- **Slots**: Fixed set of 8 booking slots with active/inactive status
- **Bookings**: Comprehensive booking records with contact info, VIN numbers, and scheduling details

### Frontend Components
- **BookingCalendar**: Main booking interface with week-based calendar view
- **SlotList**: Display and selection of available time slots
- **BookingForm**: Complete booking form with validation
- **BookingsList**: Administrative view of all bookings
- **BookingsCalendarView**: Calendar overview of all scheduled bookings
- **SuccessModal**: Booking confirmation display

### API Endpoints
- `GET /api/service-types`: Retrieve available service types
- `GET /api/slots`: Get active booking slots
- `GET /api/bookings`: List all bookings with details
- `GET /api/bookings/:id`: Get specific booking
- `POST /api/bookings`: Create new booking
- `POST /api/bookings/:id/cancel`: Cancel existing booking
- `GET /api/availability`: Check slot availability for specific dates

## Data Flow

1. **Booking Creation Flow**:
   - User selects service type (10 or 40 hour service)
   - User navigates calendar to select desired date
   - System fetches slot availability for selected date/service
   - User selects available slot and fills booking form
   - Form validation occurs client-side with Zod schemas
   - Booking submitted to backend with conflict checking
   - Success confirmation displayed with booking reference

2. **Availability Checking**:
   - Frontend queries availability endpoint with date and service type
   - Backend checks existing bookings against slots for the date
   - Considers service duration for multi-day availability blocking
   - Returns slot availability status with existing booking details

3. **Administrative Views**:
   - Calendar overview displays all bookings across dates
   - Booking list provides searchable table of all bookings
   - Real-time updates through React Query cache invalidation

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Headless UI component primitives
- **react-hook-form**: Form state management
- **zod**: Runtime type validation
- **date-fns**: Date manipulation and formatting

### Development Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production
- **tailwindcss**: Utility-first CSS framework
- **@replit/vite-plugin-shadcn-theme-json**: Theme configuration integration

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js 20 with TypeScript support
- **Database**: PostgreSQL 16 with automatic provisioning
- **Development Server**: Vite dev server with HMR
- **Process Management**: npm scripts with tsx for TypeScript execution

### Production Build
- **Frontend**: Vite build outputting to `dist/public`
- **Backend**: esbuild bundling server code to `dist/index.js`
- **Database Migrations**: Drizzle Kit for schema management
- **Deployment Target**: Replit autoscale deployment
- **Environment**: Production Node.js with compiled JavaScript

### Database Management
- **Schema Definition**: Centralized in `shared/schema.ts`
- **Migrations**: Generated and managed through Drizzle Kit
- **Seeding**: Automatic initialization of service types and slots
- **Connection**: Environment-based DATABASE_URL configuration

### User Preferences

Preferred communication style: Simple, everyday language.

### Changelog

Changelog:
- June 26, 2025. Initial setup
- January 30, 2025. Expanded booking system from 8 to 10 slots