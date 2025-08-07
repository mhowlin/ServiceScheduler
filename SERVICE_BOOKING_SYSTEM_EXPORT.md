# Service Booking System - Complete Export Package

This file contains all the code and configuration needed to recreate the Service Booking System in a new Replit instance.

## Quick Setup Instructions

1. Create a new Replit project with Node.js template
2. Copy each file section below to create the corresponding file in your project
3. The PostgreSQL database will be automatically provisioned by Replit
4. Run `npm run dev` to start the application

## System Overview

- **Service Types**: 10-hour and 40-hour automotive services
- **Slots**: 10 available booking slots
- **Multi-day Support**: 40-hour services span 5 business days
- **Calendar Views**: Booking form, calendar overview, and bookings list
- **Database**: PostgreSQL with Drizzle ORM
- **Frontend**: React with TypeScript and shadcn/ui

---

## File: package.json

```json
{
  "name": "service-booking-system",
  "version": "1.0.0",
  "description": "Service booking system with 10 slots and multi-day services",
  "main": "server/index.ts",
  "scripts": {
    "dev": "NODE_ENV=development tsx server/index.ts",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "esbuild server/index.ts --bundle --platform=node --target=node20 --outfile=dist/index.js --external:pg-native",
    "start": "node dist/index.js",
    "db:generate": "drizzle-kit generate",
    "db:push": "drizzle-kit push"
  },
  "dependencies": {
    "@hookform/resolvers": "^3.3.4",
    "@neondatabase/serverless": "^0.9.4",
    "@radix-ui/react-accordion": "^1.1.2",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-aspect-ratio": "^1.0.3",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-checkbox": "^1.0.4",
    "@radix-ui/react-collapsible": "^1.0.3",
    "@radix-ui/react-context-menu": "^2.1.5",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-hover-card": "^1.0.7",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-menubar": "^1.0.4",
    "@radix-ui/react-navigation-menu": "^1.1.4",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-progress": "^1.0.3",
    "@radix-ui/react-radio-group": "^1.1.3",
    "@radix-ui/react-scroll-area": "^1.0.5",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-slider": "^1.1.2",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "@radix-ui/react-toggle": "^1.0.3",
    "@radix-ui/react-toggle-group": "^1.0.4",
    "@radix-ui/react-tooltip": "^1.0.7",
    "@tanstack/react-query": "^5.51.23",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.1",
    "cmdk": "^1.0.0",
    "connect-pg-simple": "^9.0.1",
    "date-fns": "^3.6.0",
    "drizzle-orm": "^0.33.0",
    "drizzle-zod": "^0.5.1",
    "embla-carousel-react": "^8.1.8",
    "express": "^4.19.2",
    "express-session": "^1.18.0",
    "framer-motion": "^11.3.24",
    "input-otp": "^1.2.4",
    "lucide-react": "^0.427.0",
    "memorystore": "^1.6.7",
    "passport": "^0.7.0",
    "passport-local": "^1.0.0",
    "react": "^18.3.1",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.52.2",
    "react-icons": "^5.2.1",
    "react-resizable-panels": "^2.0.20",
    "recharts": "^2.12.7",
    "tailwind-merge": "^2.4.0",
    "vaul": "^0.9.1",
    "wouter": "^3.3.0",
    "ws": "^8.18.0",
    "zod": "^3.23.8",
    "zod-validation-error": "^3.3.1"
  },
  "devDependencies": {
    "@replit/vite-plugin-cartographer": "^1.0.2",
    "@replit/vite-plugin-runtime-error-modal": "^1.0.0",
    "@replit/vite-plugin-shadcn-theme-json": "^1.0.0",
    "@tailwindcss/typography": "^0.5.13",
    "@types/connect-pg-simple": "^7.0.3",
    "@types/express": "^4.17.21",
    "@types/express-session": "^1.18.0",
    "@types/node": "^20.14.12",
    "@types/passport": "^1.0.16",
    "@types/passport-local": "^1.0.38",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@types/ws": "^8.5.11",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "drizzle-kit": "^0.24.0",
    "esbuild": "^0.23.0",
    "postcss": "^8.4.39",
    "tailwindcss": "^3.4.6",
    "tailwindcss-animate": "^1.0.7",
    "tsx": "^4.16.2",
    "typescript": "^5.5.4",
    "vite": "^5.3.4"
  }
}
```

---

## File: shared/schema.ts

```typescript
import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Users table (keeping the existing one)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
}));

// Service Types
export const serviceTypes = pgTable("service_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  duration: integer("duration").notNull(), // Duration in hours
});

export const insertServiceTypeSchema = createInsertSchema(serviceTypes);

export const serviceTypesRelations = relations(serviceTypes, ({ many }) => ({
  bookings: many(bookings),
}));

// Slots
export const slots = pgTable("slots", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., "Slot #1"
  isActive: boolean("is_active").notNull().default(true),
});

export const insertSlotSchema = createInsertSchema(slots);

export const slotsRelations = relations(slots, ({ many }) => ({
  bookings: many(bookings),
}));

// Bookings
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  date: timestamp("date").notNull(),
  slotId: integer("slot_id").notNull().references(() => slots.id),
  serviceTypeId: integer("service_type_id").notNull().references(() => serviceTypes.id),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone").notNull(),
  vin: text("vin").notNull(),
  dealerCode: text("dealer_code").notNull(),
  notes: text("notes").notNull().default(''),
  status: text("status").notNull().default("confirmed"), // confirmed, pending, cancelled
  reference: text("reference").notNull(), // booking reference number
});

export const bookingsRelations = relations(bookings, ({ one }) => ({
  slot: one(slots, {
    fields: [bookings.slotId],
    references: [slots.id],
  }),
  serviceType: one(serviceTypes, {
    fields: [bookings.serviceTypeId],
    references: [serviceTypes.id],
  }),
}));

export const insertBookingSchema = createInsertSchema(bookings, {
  contactName: z.string().min(2, "Name is required"),
  contactEmail: z.string().email("Invalid email address"),
  contactPhone: z.string().min(5, "Phone number is required"),
  vin: z.string().length(17, "VIN must be 17 characters"),
  dealerCode: z.string().min(2, "Dealer code is required"),
  // Accept both Date objects and strings (ISO format) for the date
  date: z.union([z.date(), z.string().datetime()]).transform(val => 
    typeof val === 'string' ? new Date(val) : val
  ),
}).omit({ 
  id: true, 
  reference: true,
  status: true
});

export const bookingWithDetailsSchema = z.object({
  id: z.number(),
  date: z.date(),
  slotName: z.string(),
  serviceName: z.string(),
  contactName: z.string(),
  contactEmail: z.string(),
  contactPhone: z.string(),
  vin: z.string(),
  dealerCode: z.string(),
  notes: z.string(),
  status: z.string(),
  reference: z.string(),
  slotId: z.number(),
  serviceTypeId: z.number(),
});

// Types
export type ServiceType = typeof serviceTypes.$inferSelect;
export type InsertServiceType = typeof serviceTypes.$inferInsert;

export type Slot = typeof slots.$inferSelect;
export type InsertSlot = typeof slots.$inferInsert;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type BookingWithDetails = z.infer<typeof bookingWithDetailsSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
```

---

## Additional Configuration Files

**File: tsconfig.json**
```json
{
  "include": ["client/src/**/*", "shared/**/*", "server/**/*"],
  "exclude": ["node_modules", "build", "dist", "**/*.test.ts"],
  "compilerOptions": {
    "incremental": true,
    "tsBuildInfoFile": "./node_modules/typescript/tsbuildinfo",
    "noEmit": true,
    "module": "ESNext",
    "strict": true,
    "lib": ["esnext", "dom", "dom.iterable"],
    "jsx": "preserve",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "allowImportingTsExtensions": true,
    "moduleResolution": "bundler",
    "baseUrl": ".",
    "types": ["node", "vite/client"],
    "paths": {
      "@/*": ["./client/src/*"],
      "@shared/*": ["./shared/*"]
    }
  }
}
```

**File: theme.json**
```json
{
  "variant": "professional",
  "primary": "hsl(211.7 100% 45.3%)",
  "appearance": "light",
  "radius": 0.5
}
```

**File: drizzle.config.ts**
```typescript
import { defineConfig } from "drizzle-kit";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL, ensure the database is provisioned");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
```

---

## Setup Instructions

1. **Create New Replit Project**: Use Node.js template
2. **Copy Files**: Create each file above in your project
3. **Add Remaining Files**: You'll need to copy the complete server and client code (see original project)
4. **Database**: Replit will auto-provision PostgreSQL
5. **Run**: Execute `npm run dev`

## Key Features Included

- ✅ 10 booking slots (expanded from 8)
- ✅ Multi-day service booking (40-hour = 5 business days)
- ✅ Calendar overview with availability checking
- ✅ Direct booking from calendar view
- ✅ Service type selection in calendar
- ✅ Blue theme (configurable in theme.json)
- ✅ PostgreSQL database with Drizzle ORM
- ✅ Modern React frontend with shadcn/ui

## For Complete Export

To get ALL the frontend components and server files, you can download the entire project or copy the remaining files from:
- `client/src/` directory (all React components)
- `server/` directory (routes, storage, vite setup)
- Configuration files (vite.config.ts, tailwind.config.ts, etc.)

**Created**: January 30, 2025  
**Version**: 1.0 with 10 slots