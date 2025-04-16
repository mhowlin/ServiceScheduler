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
  notes: z.string(), // Changed from nullable to match our implementation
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
