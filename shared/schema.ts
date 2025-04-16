import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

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

// Service Types
export const serviceTypes = pgTable("service_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  duration: integer("duration").notNull(), // Duration in hours
});

export const insertServiceTypeSchema = createInsertSchema(serviceTypes);

// Slots
export const slots = pgTable("slots", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., "Slot #1"
  isActive: boolean("is_active").notNull().default(true),
});

export const insertSlotSchema = createInsertSchema(slots);

// Bookings
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  date: timestamp("date").notNull(),
  slotId: integer("slot_id").notNull(),
  serviceTypeId: integer("service_type_id").notNull(),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone").notNull(),
  vin: text("vin").notNull(),
  dealerCode: text("dealer_code").notNull(),
  notes: text("notes").notNull().default(''),
  status: text("status").notNull().default("confirmed"), // confirmed, pending, cancelled
  reference: text("reference").notNull(), // booking reference number
});

export const insertBookingSchema = createInsertSchema(bookings, {
  contactName: z.string().min(2, "Name is required"),
  contactEmail: z.string().email("Invalid email address"),
  contactPhone: z.string().min(5, "Phone number is required"),
  vin: z.string().length(17, "VIN must be 17 characters"),
  dealerCode: z.string().min(2, "Dealer code is required"),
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
