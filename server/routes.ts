import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Service Types API
  app.get("/api/service-types", async (req, res) => {
    try {
      const serviceTypes = await storage.getServiceTypes();
      res.json(serviceTypes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch service types" });
    }
  });

  // Slots API
  app.get("/api/slots", async (req, res) => {
    try {
      const slots = await storage.getActiveSlots();
      res.json(slots);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch slots" });
    }
  });

  // Bookings API
  app.get("/api/bookings", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get("/api/bookings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid booking ID" });
      }

      const booking = await storage.getBooking(id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      res.json(booking);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch booking" });
    }
  });

  app.get("/api/bookings/date/:date", async (req, res) => {
    try {
      const dateStr = req.params.date;
      const date = new Date(dateStr);
      
      if (isNaN(date.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }

      const bookings = await storage.getBookingsByDate(date);
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bookings for date" });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      console.log('Received booking request:', JSON.stringify(req.body, null, 2));

      // Validate request body
      const validatedData = insertBookingSchema.parse(req.body);
      console.log('Validated data:', JSON.stringify(validatedData, null, 2));
      
      // Convert date string to Date object if it's a string
      const bookingDate = new Date(validatedData.date);
      if (isNaN(bookingDate.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }
      
      // Check if the slot is available on this date
      const isAvailable = await storage.isSlotAvailableOnDate(
        validatedData.slotId,
        bookingDate,
        validatedData.serviceTypeId
      );
      
      if (!isAvailable) {
        return res.status(409).json({ message: "This slot is not available on this date" });
      }
      
      // Create the booking
      const booking = await storage.createBooking({
        ...validatedData,
        date: bookingDate
      });
      
      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        console.error('Validation error:', JSON.stringify(validationError.details, null, 2));
        return res.status(400).json({ 
          message: "Validation error", 
          errors: validationError.details
        });
      }
      
      console.error('Booking creation error:', error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.post("/api/bookings/:id/cancel", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid booking ID" });
      }

      const success = await storage.cancelBooking(id);
      if (!success) {
        return res.status(404).json({ message: "Booking not found" });
      }

      res.json({ message: "Booking cancelled successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to cancel booking" });
    }
  });
  
  // Availability API
  app.get("/api/availability", async (req, res) => {
    try {
      const { date, serviceTypeId } = req.query;
      
      if (!date) {
        return res.status(400).json({ message: "Date is required" });
      }
      
      const bookingDate = new Date(date as string);
      if (isNaN(bookingDate.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }
      
      // Get all active slots
      const slots = await storage.getActiveSlots();
      
      // Get bookings for this date
      const bookingsOnDate = await storage.getBookingsByDate(bookingDate);
      
      // Map slots to availability status
      const availability = await Promise.all(
        slots.map(async (slot) => {
          const isBooked = bookingsOnDate.some(
            booking => booking.slotId === slot.id && booking.status !== "cancelled"
          );
          
          // Check availability for specific service type if provided
          let isAvailableForService = true;
          if (serviceTypeId) {
            isAvailableForService = await storage.isSlotAvailableOnDate(
              slot.id,
              bookingDate,
              parseInt(serviceTypeId as string)
            );
          }
          
          return {
            slot,
            isAvailable: !isBooked && isAvailableForService,
            booking: isBooked 
              ? bookingsOnDate.find(booking => booking.slotId === slot.id && booking.status !== "cancelled")
              : null
          };
        })
      );
      
      res.json(availability);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch availability" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
