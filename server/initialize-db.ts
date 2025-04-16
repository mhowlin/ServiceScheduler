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
      // Create 8 slots
      const slotsToInsert = Array.from({ length: 8 }, (_, i) => ({ 
        name: `Slot #${i + 1}`,
        isActive: true 
      }));
      
      await db.insert(slots).values(slotsToInsert);
    }
    
    console.log('Database initialization complete.');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}