import { db } from './db';
import { serviceTypes, slots } from '@shared/schema';

/**
 * This function seeds the database with initial data
 */
export async function initializeDatabase() {
  try {
    // Check if service types exist
    const existingServiceTypes = await db.select().from(serviceTypes);
    
    // Only seed if there are no service types
    if (existingServiceTypes.length === 0) {
      console.log('Seeding service types...');
      await db.insert(serviceTypes).values([
        { name: "10 Hour Service", duration: 10 },
        { name: "40 Hour Service", duration: 40 }
      ]);
    }
    
    // Check if slots exist
    const existingSlots = await db.select().from(slots);
    
    // Only seed if there are no slots
    if (existingSlots.length === 0) {
      console.log('Seeding slots...');
      // Create 10 slots
      const slotsToInsert = Array.from({ length: 10 }, (_, i) => ({ 
        name: `Slot #${i + 1}`,
        isActive: true 
      }));
      
      await db.insert(slots).values(slotsToInsert);
    } else if (existingSlots.length < 10) {
      console.log('Adding additional slots...');
      // Add slots to reach 10 total
      const currentSlotCount = existingSlots.length;
      const slotsToAdd = Array.from({ length: 10 - currentSlotCount }, (_, i) => ({ 
        name: `Slot #${currentSlotCount + i + 1}`,
        isActive: true 
      }));
      
      await db.insert(slots).values(slotsToAdd);
    }
    
    console.log('Database initialization complete.');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}