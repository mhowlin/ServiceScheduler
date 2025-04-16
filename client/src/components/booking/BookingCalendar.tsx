import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import SlotList from "./SlotList";
import BookingForm from "./BookingForm";
import { ServiceType, Slot, BookingWithDetails } from "@shared/schema";
import { getWeekDays } from "@/lib/dates";

interface BookingCalendarProps {
  onBookingSuccess: (booking: BookingWithDetails) => void;
}

export default function BookingCalendar({ onBookingSuccess }: BookingCalendarProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedServiceType, setSelectedServiceType] = useState<number>(1); // Default to "10 Hour Service"
  const [selectedSlot, setSelectedSlot] = useState<{ slot: Slot; booking: BookingWithDetails | null } | null>(null);

  // Get service types
  const { data: serviceTypes = [] } = useQuery<ServiceType[]>({
    queryKey: ['/api/service-types'],
  });

  // Generate week days
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 }); // Week starts on Monday
  const weekDays = getWeekDays(weekStart);

  // Format for display
  const weekDisplayFormat = (start: Date): string => {
    const end = addDays(start, 4); // Monday to Friday (5 days)
    return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
  };

  // Navigation
  const goToPreviousWeek = () => {
    setSelectedDate(prev => addDays(prev, -7));
  };

  const goToNextWeek = () => {
    setSelectedDate(prev => addDays(prev, 7));
  };

  const handleDaySelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null); // Clear selected slot when changing date
  };

  const handleServiceTypeChange = (value: string) => {
    setSelectedServiceType(parseInt(value));
    setSelectedSlot(null); // Clear selected slot when changing service type
  };

  const handleSlotSelect = (slotData: { slot: Slot; booking: BookingWithDetails | null }) => {
    setSelectedSlot(slotData);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Left Panel: Calendar */}
      <Card className="md:col-span-1">
        <CardContent className="p-4">
          <h2 className="text-xl font-semibold mb-4">Select Date</h2>
          
          {/* Week Navigation */}
          <div className="flex justify-between items-center mb-4">
            <Button variant="ghost" size="icon" onClick={goToPreviousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="font-medium">
              {weekDisplayFormat(weekStart)}
            </h3>
            <Button variant="ghost" size="icon" onClick={goToNextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Calendar Days */}
          <div className="grid grid-cols-5 gap-2 mb-4">
            {weekDays.map((day) => {
              const isSelected = isSameDay(day.date, selectedDate);
              return (
                <div 
                  key={day.dateStr}
                  className={`calendar-day text-center p-2 rounded cursor-pointer hover:bg-gray-100 ${
                    isSelected ? 'bg-primary bg-opacity-10 border border-primary' : ''
                  }`}
                  onClick={() => handleDaySelect(day.date)}
                >
                  <div className={`text-sm ${isSelected ? 'text-primary' : 'text-gray-600'}`}>
                    {day.dayName}
                  </div>
                  <div className={`font-semibold ${isSelected ? 'text-primary' : ''}`}>
                    {day.dayNumber}
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Service Type Selection */}
          <div className="mb-4">
            <h3 className="text-lg font-medium mb-2">Service Type</h3>
            <RadioGroup 
              value={selectedServiceType.toString()} 
              onValueChange={handleServiceTypeChange}
              className="flex flex-col space-y-2"
            >
              {serviceTypes.map((serviceType) => (
                <div key={serviceType.id} className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value={serviceType.id.toString()} 
                    id={`service-${serviceType.id}`} 
                  />
                  <Label htmlFor={`service-${serviceType.id}`}>
                    {serviceType.name}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
          
          {/* Legend */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium mb-2">Legend</h3>
            <div className="flex flex-col space-y-2 text-sm">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-white border border-gray-300 rounded mr-2"></div>
                <span>Available</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-primary bg-opacity-10 border border-primary rounded mr-2"></div>
                <span>Selected</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-200 border border-gray-400 rounded mr-2"></div>
                <span>Booked</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Middle Panel: Available Slots */}
      <SlotList 
        selectedDate={selectedDate} 
        selectedServiceTypeId={selectedServiceType}
        selectedSlot={selectedSlot}
        onSelectSlot={handleSlotSelect}
      />
      
      {/* Right Panel: Booking Form */}
      <BookingForm
        selectedDate={selectedDate}
        selectedSlot={selectedSlot?.slot}
        selectedServiceTypeId={selectedServiceType}
        serviceTypes={serviceTypes}
        onBookingSuccess={onBookingSuccess}
      />
    </div>
  );
}
