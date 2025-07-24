import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, addDays, startOfWeek, isWeekend, isSameDay } from "date-fns";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, PlusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { BookingWithDetails, ServiceType, Slot } from "@shared/schema";
import BookingForm from "./BookingForm";

interface BookingsCalendarViewProps {
  onBookingSuccess?: (booking: BookingWithDetails) => void;
}

export default function BookingsCalendarView({ onBookingSuccess }: BookingsCalendarViewProps) {
  const { toast } = useToast();
  const [startDate, setStartDate] = useState<Date>(() => {
    // Start from the current week
    const today = new Date();
    return startOfWeek(today, { weekStartsOn: 1 }); // Start from Monday
  });
  
  // State for booking dialog
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [selectedServiceTypeId, setSelectedServiceTypeId] = useState<number>(1); // Default to first service type
  
  // Generate an array of 5 business days (Mon-Fri) starting from startDate
  const weekDays = Array.from({ length: 5 }, (_, i) => {
    let date = addDays(startDate, i);
    // Skip weekends
    while (isWeekend(date)) {
      date = addDays(date, 1);
    }
    return date;
  });

  // Fetch all bookings
  const bookingsQuery = useQuery({
    queryKey: ['/api/bookings'],
    queryFn: async (): Promise<BookingWithDetails[]> => {
      const res = await fetch('/api/bookings');
      if (!res.ok) {
        throw new Error('Failed to fetch bookings');
      }
      return res.json();
    }
  });

  // Fetch service types
  const serviceTypesQuery = useQuery({
    queryKey: ['/api/service-types'],
    queryFn: async (): Promise<ServiceType[]> => {
      const res = await fetch('/api/service-types');
      if (!res.ok) {
        throw new Error('Failed to fetch service types');
      }
      return res.json();
    }
  });

  // Calculate service durations in days (assuming 8-hour workdays)
  const getServiceDurationDays = (serviceTypeId: number) => {
    if (!serviceTypesQuery.data) return 1;
    const serviceType = serviceTypesQuery.data.find(st => st.id === serviceTypeId);
    return serviceType ? Math.ceil(serviceType.duration / 8) : 1;
  };

  // Calculate the end date for a booking (considering business days only)
  const calculateEndDate = (startDate: Date, durationDays: number) => {
    let endDate = new Date(startDate);
    let daysAdded = 0;
    
    while (daysAdded < durationDays - 1) {
      endDate = addDays(endDate, 1);
      // Skip weekends
      if (!isWeekend(endDate)) {
        daysAdded++;
      }
    }
    
    return endDate;
  };

  // Check if a slot is booked on a specific date
  const isSlotBookedOnDate = (slotId: number, date: Date) => {
    if (!bookingsQuery.data) return false;
    
    return bookingsQuery.data.some(booking => {
      // Skip cancelled bookings
      if (booking.status === 'cancelled') return false;
      
      // Calculate service duration in days
      const durationDays = getServiceDurationDays(booking.serviceTypeId);
      
      // Calculate the end date for this booking
      const bookingEndDate = calculateEndDate(new Date(booking.date), durationDays);
      
      // Check if this slot is booked on the given date
      const bookingStartDate = new Date(booking.date);
      return booking.slotId === slotId && 
        (isSameDay(bookingStartDate, date) || 
         (date >= bookingStartDate && date <= bookingEndDate));
    });
  };
  
  // Check if a slot would be available for selected service type
  const isSlotAvailableForSelectedService = (slotId: number, date: Date) => {
    if (!serviceTypesQuery.data) return true; // Default to available if data is loading
    
    // Get selected service type
    const serviceType = serviceTypesQuery.data.find(st => st.id === selectedServiceTypeId);
    if (!serviceType) return true; // Default to available if service type not found
    
    // Calculate duration in days
    const durationDays = Math.ceil(serviceType.duration / 8);
    
    // For multi-day service, we need to check all days
    let isAvailable = true;
    let currentDate = new Date(date);
    
    // If it's just a one-day service, simply check if the slot is booked on this date
    if (durationDays <= 1) {
      return !isSlotBookedOnDate(slotId, currentDate);
    }
    
    // For multi-day services
    for (let i = 0; i < durationDays; i++) {
      // Skip weekends
      while (isWeekend(currentDate)) {
        currentDate = addDays(currentDate, 1);
      }
      
      // Check if slot is booked on this date
      if (isSlotBookedOnDate(slotId, currentDate)) {
        isAvailable = false;
        break;
      }
      
      // Move to next day
      currentDate = addDays(currentDate, 1);
    }
    
    return isAvailable;
  };

  // Get booking details for a slot on a specific date
  const getBookingForSlot = (slotId: number, date: Date) => {
    if (!bookingsQuery.data) return null;
    
    return bookingsQuery.data.find(booking => {
      if (booking.status === 'cancelled') return false;
      
      const durationDays = getServiceDurationDays(booking.serviceTypeId);
      const bookingEndDate = calculateEndDate(new Date(booking.date), durationDays);
      const bookingStartDate = new Date(booking.date);
      
      return booking.slotId === slotId && 
        (isSameDay(bookingStartDate, date) || 
         (date >= bookingStartDate && date <= bookingEndDate));
    });
  };

  // Navigate to previous week
  const previousWeek = () => {
    setStartDate(prev => addDays(prev, -7));
  };

  // Navigate to next week
  const nextWeek = () => {
    setStartDate(prev => addDays(prev, 7));
  };

  // Fetch slots from API
  const slotsQuery = useQuery({
    queryKey: ['/api/slots'],
    queryFn: async (): Promise<Slot[]> => {
      const res = await fetch('/api/slots');
      if (!res.ok) {
        throw new Error('Failed to fetch slots');
      }
      return res.json();
    }
  });

  // Use slots data from API
  const slotsData: Slot[] = slotsQuery.data || [];
  
  // Handle opening the booking dialog
  const handleOpenBooking = (slot: Slot, date: Date) => {
    setSelectedSlot(slot);
    setSelectedDate(date);
    setBookingDialogOpen(true);
  };
  
  // Handle booking success
  const handleBookingSuccess = (booking: BookingWithDetails) => {
    setBookingDialogOpen(false);
    bookingsQuery.refetch();
    
    toast({
      title: "Booking Successful",
      description: `Your booking for ${booking.serviceName} on ${format(new Date(booking.date), 'MMMM d, yyyy')} was successful.`,
    });
    
    // Pass the booking to parent component if callback is provided
    if (onBookingSuccess) {
      onBookingSuccess(booking);
    }
  };

  if (bookingsQuery.isLoading || serviceTypesQuery.isLoading || slotsQuery.isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bookings Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (bookingsQuery.isError || serviceTypesQuery.isError || slotsQuery.isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bookings Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 text-center">
            <p className="text-red-500">Failed to load booking data</p>
            <Button 
              onClick={() => {
                bookingsQuery.refetch();
                serviceTypesQuery.refetch();
                slotsQuery.refetch();
              }}
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-row items-center justify-between">
            <CardTitle>Bookings Calendar</CardTitle>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={previousWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="py-2 px-1">
                {format(weekDays[0], "MMM d")} - {format(weekDays[4], "MMM d, yyyy")}
              </span>
              <Button variant="outline" size="sm" onClick={nextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-muted-foreground">
            <div className="flex items-center justify-between">
              <div>
                View and book services directly from the calendar overview.
                Click on any available slot to create a new booking.
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Service Type:</span>
                <Select 
                  value={selectedServiceTypeId.toString()} 
                  onValueChange={(value) => setSelectedServiceTypeId(parseInt(value))}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select Service Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceTypesQuery.data?.map((serviceType) => (
                      <SelectItem 
                        key={serviceType.id} 
                        value={serviceType.id.toString()}
                      >
                        {serviceType.name} ({serviceType.duration} hours)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-2 border text-left">Slot</th>
                  {weekDays.map((day, index) => (
                    <th key={index} className="p-2 border text-center min-w-[150px]">
                      <div className="font-bold">{format(day, "EEEE")}</div>
                      <div className="text-sm">{format(day, "MMMM d")}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {slotsData.map(slot => (
                  <tr key={slot.id}>
                    <td className="p-2 border font-medium">{slot.name}</td>
                    {weekDays.map((day, dayIndex) => {
                      const isBooked = isSlotBookedOnDate(slot.id, day);
                      const booking = getBookingForSlot(slot.id, day);
                      const isStartDay = booking && isSameDay(new Date(booking.date), day);
                      
                      // Check if this slot is available for the selected service type
                      const isAvailableForSelectedService = !isBooked && isSlotAvailableForSelectedService(slot.id, day);
                      
                      // Get service type 
                      const serviceType = serviceTypesQuery.data?.find(st => st.id === selectedServiceTypeId);
                      
                      // Get the duration in days for display
                      const durationDays = booking && isStartDay 
                        ? getServiceDurationDays(booking.serviceTypeId) 
                        : (serviceType ? Math.ceil(serviceType.duration / 8) : 1);
                      
                      return (
                        <td 
                          key={dayIndex} 
                          className={`p-2 border text-center ${
                            isBooked 
                              ? 'bg-blue-50' 
                              : isAvailableForSelectedService 
                                ? 'hover:bg-green-50 cursor-pointer' 
                                : 'bg-gray-50'
                          }`}
                          onClick={() => isAvailableForSelectedService && handleOpenBooking(slot, day)}
                        >
                          {isBooked ? (
                            <div>
                              {isStartDay ? (
                                <>
                                  <Badge className="mb-1 bg-primary">
                                    {booking.serviceName}
                                  </Badge>
                                  <div className="text-xs">
                                    {booking.contactName}
                                  </div>
                                  <div className="text-xs">
                                    {durationDays > 1 
                                      ? `${durationDays} days service` 
                                      : '1 day service'}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Ref: {booking.reference}
                                  </div>
                                </>
                              ) : (
                                <div className="text-xs italic">
                                  {booking 
                                    ? `Continuation of ${booking.serviceName}` 
                                    : 'Booked'}
                                </div>
                              )}
                            </div>
                          ) : isAvailableForSelectedService ? (
                            <div className="group relative">
                              <div className="text-xs text-gray-500 group-hover:text-primary">
                                Available for {serviceType?.name}
                              </div>
                              <div className="text-xs text-gray-400">
                                {durationDays > 1 ? `(${durationDays} days)` : '(1 day)'}
                              </div>
                              <PlusCircle className="h-4 w-4 opacity-0 group-hover:opacity-100 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-primary" />
                            </div>
                          ) : (
                            <div className="text-xs text-gray-400">
                              Not available for {durationDays} day service
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-medium mb-2">Legend</h3>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-white hover:bg-green-50 border mr-1"></div>
                <span className="text-sm">Available for Selected Service</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-50 border mr-1"></div>
                <span className="text-sm">Not Available for Selected Service</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-blue-50 border mr-1"></div>
                <span className="text-sm">Booked</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Booking Dialog */}
      <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Book Service</DialogTitle>
            <DialogDescription asChild>
              {selectedDate && selectedSlot && (
                <span className="text-sm text-gray-500 mt-1">
                  Booking for {selectedSlot.name} on {format(selectedDate, 'MMMM d, yyyy')}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          {selectedDate && selectedSlot && serviceTypesQuery.data && (
            <div className="grid md:grid-cols-1 gap-4">
              <BookingForm
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
                selectedServiceTypeId={selectedServiceTypeId}
                serviceTypes={serviceTypesQuery.data}
                onBookingSuccess={handleBookingSuccess}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}