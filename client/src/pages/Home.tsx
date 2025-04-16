import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, ClipboardList, Grid3X3 } from "lucide-react";
import BookingCalendar from "@/components/booking/BookingCalendar";
import BookingsList from "@/components/booking/BookingsList";
import BookingsCalendarView from "@/components/booking/BookingsCalendarView";
import SuccessModal from "@/components/booking/SuccessModal";
import { BookingWithDetails } from "@shared/schema";

export default function Home() {
  const [successBooking, setSuccessBooking] = useState<BookingWithDetails | null>(null);
  
  const handleBookingSuccess = (booking: BookingWithDetails) => {
    setSuccessBooking(booking);
  };
  
  const handleCloseSuccessModal = () => {
    setSuccessBooking(null);
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary text-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Service Booking System</h1>
          <div className="flex items-center space-x-2">
            <span>Admin</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="calendar" className="w-full">
          <TabsList className="mb-6 border-b border-gray-200 w-full justify-start h-auto pb-0 bg-transparent">
            <TabsTrigger 
              value="calendar" 
              className="inline-block p-4 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-t-lg transition-none"
            >
              <CalendarDays className="h-4 w-4 mr-2 inline" />
              Book Service
            </TabsTrigger>
            <TabsTrigger 
              value="calendar-view" 
              className="inline-block p-4 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-t-lg transition-none"
            >
              <Grid3X3 className="h-4 w-4 mr-2 inline" />
              Calendar Overview
            </TabsTrigger>
            <TabsTrigger 
              value="bookings" 
              className="inline-block p-4 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-t-lg transition-none"
            >
              <ClipboardList className="h-4 w-4 mr-2 inline" />
              Current Bookings
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="calendar" className="mt-0">
            <BookingCalendar onBookingSuccess={handleBookingSuccess} />
          </TabsContent>
          
          <TabsContent value="calendar-view" className="mt-0">
            <BookingsCalendarView onBookingSuccess={handleBookingSuccess} />
          </TabsContent>
          
          <TabsContent value="bookings" className="mt-0">
            <BookingsList />
          </TabsContent>
        </Tabs>
      </main>

      {/* Success Modal */}
      {successBooking && (
        <SuccessModal 
          booking={successBooking} 
          onClose={handleCloseSuccessModal} 
        />
      )}
    </div>
  );
}
