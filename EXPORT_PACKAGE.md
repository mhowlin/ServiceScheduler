# Service Booking System - Export Package

This export package contains all the files needed to recreate the Service Booking System in a new Replit instance.

## Overview

A full-stack web application for booking automotive services with:
- 10-hour and 40-hour service types
- 10 available booking slots
- Calendar overview with multi-day booking visualization
- PostgreSQL database integration
- Modern React frontend with TypeScript

## Quick Setup Instructions

1. Create a new Replit project with Node.js template
2. Copy all files from this export to your new project
3. Install dependencies: The packages will be installed automatically
4. Set up PostgreSQL database (Replit will provision automatically)
5. Run the application: `npm run dev`

## File Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/ (shadcn/ui components)
│   │   │   └── booking/ (booking-specific components)
│   │   ├── pages/
│   │   ├── lib/
│   │   └── hooks/
│   └── index.html
├── server/
│   ├── index.ts (main server file)
│   ├── routes.ts (API endpoints)
│   ├── db.ts (database connection)
│   ├── storage.ts (storage interface)
│   ├── database-storage.ts (PostgreSQL implementation)
│   ├── initialize-db.ts (database seeding)
│   └── vite.ts (Vite integration)
├── shared/
│   └── schema.ts (shared types and schemas)
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── theme.json (color theme)
└── drizzle.config.ts (database configuration)
```

## Key Features

- **Service Types**: 10-hour and 40-hour automotive services
- **Booking Slots**: 10 available time slots during business hours
- **Calendar Views**: 
  - Booking form with date selection
  - Calendar overview with availability checking
  - Current bookings list
- **Multi-day Services**: 40-hour services span 5 business days
- **Database**: PostgreSQL with Drizzle ORM
- **Validation**: Comprehensive form validation with Zod
- **UI**: Modern interface with shadcn/ui components

## Database Schema

- **Service Types**: Predefined 10h and 40h services
- **Slots**: 10 configurable booking slots
- **Bookings**: Complete booking records with contact info
- **Users**: Basic authentication structure

## Environment Requirements

- Node.js 20+
- PostgreSQL database
- Environment variables: DATABASE_URL (automatically set by Replit)

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Build**: Vite
- **Validation**: Zod schemas
- **State Management**: TanStack Query

Created: January 30, 2025
Version: 1.0 (10 slots)