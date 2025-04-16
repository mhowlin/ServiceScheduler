import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, addDays, startOfWeek, isWeekend, isSameDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { BookingWithDetails, ServiceType } from "@shared/schema";

export default function BookingsCalendarView() {
  const { toast } = useToast();
  const [startDate, setStartDate] = useState<Date>(() => {
    // Start from the current week
    const today = new Date();
    return startOfWeek(today, { weekStartsOn: 1 }); // Start from Monday
  });
  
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

  // Generate slots (1-8)
  const slots = Array.from({ length: 8 }, (_, i) => i + 1);

  if (bookingsQuery.isLoading || serviceTypesQuery.isLoading) {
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

  if (bookingsQuery.isError || serviceTypesQuery.isError) {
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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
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
              {slots.map(slotId => (
                <tr key={slotId}>
                  <td className="p-2 border font-medium">Slot #{slotId}</td>
                  {weekDays.map((day, dayIndex) => {
                    const isBooked = isSlotBookedOnDate(slotId, day);
                    const booking = getBookingForSlot(slotId, day);
                    const isStartDay = booking && isSameDay(new Date(booking.date), day);
                    
                    // Get the duration only if this is the start day
                    const durationDays = booking && isStartDay 
                      ? getServiceDurationDays(booking.serviceTypeId) 
                      : 0;
                    
                    return (
                      <td 
                        key={dayIndex} 
                        className={`p-2 border text-center ${isBooked ? 'bg-blue-50' : ''}`}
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
                        ) : (
                          <div className="text-xs text-gray-400">Available</div>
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
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-white border mr-1"></div>
              <span className="text-sm">Available</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-blue-50 border mr-1"></div>
              <span className="text-sm">Booked</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}