import { eq, and, gte, lte } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "./db";
import {
  users,
  serviceTypes,
  slots,
  bookings,
  type ServiceType,
  type InsertServiceType,
  type Slot,
  type InsertSlot,
  type Booking,
  type InsertBooking,
  type BookingWithDetails,
  type User,
  type InsertUser
} from "@shared/schema";
import { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Service Type methods
  async getServiceTypes(): Promise<ServiceType[]> {
    return db.select().from(serviceTypes);
  }

  async getServiceType(id: number): Promise<ServiceType | undefined> {
    const [serviceType] = await db.select().from(serviceTypes).where(eq(serviceTypes.id, id));
    return serviceType || undefined;
  }

  async createServiceType(insertServiceType: InsertServiceType): Promise<ServiceType> {
    const [serviceType] = await db
      .insert(serviceTypes)
      .values(insertServiceType)
      .returning();
    return serviceType;
  }

  // Slot methods
  async getSlots(): Promise<Slot[]> {
    return db.select().from(slots);
  }

  async getActiveSlots(): Promise<Slot[]> {
    return db.select().from(slots).where(eq(slots.isActive, true));
  }

  async getSlot(id: number): Promise<Slot | undefined> {
    const [slot] = await db.select().from(slots).where(eq(slots.id, id));
    return slot || undefined;
  }

  async createSlot(insertSlot: InsertSlot): Promise<Slot> {
    // Set isActive to true if not provided
    const slotToInsert = {
      ...insertSlot,
      isActive: insertSlot.isActive ?? true
    };

    const [slot] = await db
      .insert(slots)
      .values(slotToInsert)
      .returning();
    return slot;
  }

  // Booking methods
  async getBookings(): Promise<BookingWithDetails[]> {
    const bookingsList = await db.select().from(bookings);
    return Promise.all(bookingsList.map(booking => this.enrichBooking(booking)));
  }

  async getBookingsByDate(date: Date): Promise<BookingWithDetails[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const bookingsList = await db
      .select()
      .from(bookings)
      .where(
        and(
          gte(bookings.date, startOfDay),
          lte(bookings.date, endOfDay)
        )
      );
      
    return Promise.all(bookingsList.map(booking => this.enrichBooking(booking)));
  }

  async getBooking(id: number): Promise<BookingWithDetails | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    if (!booking) return undefined;
    
    return this.enrichBooking(booking);
  }

  async createBooking(insertBooking: InsertBooking): Promise<BookingWithDetails> {
    const reference = `BK${nanoid(6).toUpperCase()}`;
    
    // Prepare complete booking data with defaults for required fields
    const bookingData = {
      ...insertBooking,
      reference,
      status: "confirmed",
      notes: insertBooking.notes || '' // Ensure notes is a string
    };
    
    console.log('Creating booking with data:', JSON.stringify(bookingData, null, 2));
    
    try {
      const [booking] = await db
        .insert(bookings)
        .values(bookingData)
        .returning();
      
      return this.enrichBooking(booking);
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  }

  async cancelBooking(id: number): Promise<boolean> {
    const [booking] = await db
      .update(bookings)
      .set({ status: "cancelled" })
      .where(eq(bookings.id, id))
      .returning();
    
    return !!booking;
  }

  async isSlotAvailableOnDate(slotId: number, date: Date, serviceTypeId: number): Promise<boolean> {
    // Get the service type to know how many hours it takes
    const serviceType = await this.getServiceType(serviceTypeId);
    if (!serviceType) return false;
    
    // Calculate how many business days needed for this service
    // Assuming 8 working hours per day (9am-5pm)
    const daysNeeded = Math.ceil(serviceType.duration / 8);
    
    // Check availability for each day needed
    for (let i = 0; i < daysNeeded; i++) {
      // Create a new date for each day (skip weekends)
      const checkDate = new Date(date);
      
      // Add business days (skip weekends)
      if (i > 0) {
        let daysToAdd = 1;
        checkDate.setDate(checkDate.getDate() + daysToAdd);
        
        // Skip weekends
        while (checkDate.getDay() === 0 || checkDate.getDay() === 6) {
          checkDate.setDate(checkDate.getDate() + 1);
        }
      }
      
      // Check if there are any bookings for this slot on this date
      const bookingsOnDate = await this.getBookingsByDate(checkDate);
      const existingBooking = bookingsOnDate.find(
        booking => booking.slotId === slotId && booking.status !== "cancelled"
      );
      
      if (existingBooking) {
        return false; // Slot is booked on one of the required days
      }
    }
    
    return true; // Available for all required days
  }

  // Helper method to enrich booking with slot and service type details
  private async enrichBooking(booking: Booking): Promise<BookingWithDetails> {
    const slot = await this.getSlot(booking.slotId);
    const serviceType = await this.getServiceType(booking.serviceTypeId);
    
    return {
      ...booking,
      slotName: slot?.name || "Unknown Slot",
      serviceName: serviceType?.name || "Unknown Service",
      date: new Date(booking.date),
    };
  }
}