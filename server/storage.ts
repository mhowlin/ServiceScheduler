import { 
  users, type User, type InsertUser,
  serviceTypes, type ServiceType, type InsertServiceType,
  slots, type Slot, type InsertSlot,
  bookings, type Booking, type InsertBooking, 
  type BookingWithDetails
} from "@shared/schema";
import { nanoid } from "nanoid";

// modify the interface with any CRUD methods
// you might need
export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Service Types
  getServiceTypes(): Promise<ServiceType[]>;
  getServiceType(id: number): Promise<ServiceType | undefined>;
  createServiceType(serviceType: InsertServiceType): Promise<ServiceType>;

  // Slots
  getSlots(): Promise<Slot[]>;
  getActiveSlots(): Promise<Slot[]>;
  getSlot(id: number): Promise<Slot | undefined>;
  createSlot(slot: InsertSlot): Promise<Slot>;
  
  // Bookings
  getBookings(): Promise<BookingWithDetails[]>;
  getBookingsByDate(date: Date): Promise<BookingWithDetails[]>;
  getBooking(id: number): Promise<BookingWithDetails | undefined>;
  createBooking(booking: InsertBooking): Promise<BookingWithDetails>;
  cancelBooking(id: number): Promise<boolean>;
  isSlotAvailableOnDate(slotId: number, date: Date, serviceTypeId: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private serviceTypes: Map<number, ServiceType>;
  private slots: Map<number, Slot>;
  private bookings: Map<number, Booking>;
  
  private userId: number;
  private serviceTypeId: number;
  private slotId: number;
  private bookingId: number;

  constructor() {
    this.users = new Map();
    this.serviceTypes = new Map();
    this.slots = new Map();
    this.bookings = new Map();
    
    this.userId = 1;
    this.serviceTypeId = 1;
    this.slotId = 1;
    this.bookingId = 1;
    
    // Initialize with service types
    this.createServiceType({ name: "10 Hour Service", duration: 10 });
    this.createServiceType({ name: "40 Hour Service", duration: 40 });
    
    // Initialize with slots (5-10 slots)
    for (let i = 1; i <= 8; i++) {
      this.createSlot({ name: `Slot #${i}`, isActive: true });
    }
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  // Service Type methods
  async getServiceTypes(): Promise<ServiceType[]> {
    return Array.from(this.serviceTypes.values());
  }
  
  async getServiceType(id: number): Promise<ServiceType | undefined> {
    return this.serviceTypes.get(id);
  }
  
  async createServiceType(insertServiceType: InsertServiceType): Promise<ServiceType> {
    const id = this.serviceTypeId++;
    const serviceType: ServiceType = { ...insertServiceType, id };
    this.serviceTypes.set(id, serviceType);
    return serviceType;
  }
  
  // Slot methods
  async getSlots(): Promise<Slot[]> {
    return Array.from(this.slots.values());
  }
  
  async getActiveSlots(): Promise<Slot[]> {
    return Array.from(this.slots.values()).filter(slot => slot.isActive);
  }
  
  async getSlot(id: number): Promise<Slot | undefined> {
    return this.slots.get(id);
  }
  
  async createSlot(insertSlot: InsertSlot): Promise<Slot> {
    const id = this.slotId++;
    const slot: Slot = { 
      ...insertSlot, 
      id,
      isActive: insertSlot.isActive ?? true // Ensure isActive is always set
    };
    this.slots.set(id, slot);
    return slot;
  }
  
  // Booking methods
  async getBookings(): Promise<BookingWithDetails[]> {
    const bookingsList = Array.from(this.bookings.values());
    return Promise.all(bookingsList.map(booking => this.enrichBooking(booking)));
  }
  
  async getBookingsByDate(date: Date): Promise<BookingWithDetails[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const bookingsList = Array.from(this.bookings.values())
      .filter(booking => {
        const bookingDate = new Date(booking.date);
        return bookingDate >= startOfDay && bookingDate <= endOfDay;
      });
      
    return Promise.all(bookingsList.map(booking => this.enrichBooking(booking)));
  }
  
  async getBooking(id: number): Promise<BookingWithDetails | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    return this.enrichBooking(booking);
  }
  
  async createBooking(insertBooking: InsertBooking): Promise<BookingWithDetails> {
    const id = this.bookingId++;
    const reference = `BK${nanoid(6).toUpperCase()}`;
    
    const booking: Booking = { 
      ...insertBooking, 
      id, 
      reference, 
      status: "confirmed",
      notes: insertBooking.notes || '' // Use empty string instead of null
    };
    
    this.bookings.set(id, booking);
    return this.enrichBooking(booking);
  }
  
  async cancelBooking(id: number): Promise<boolean> {
    const booking = this.bookings.get(id);
    if (!booking) return false;
    
    booking.status = "cancelled";
    this.bookings.set(id, booking);
    return true;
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

// Import the DatabaseStorage implementation
import { DatabaseStorage } from './database-storage';

// Use DatabaseStorage instead of MemStorage
export const storage = new DatabaseStorage();
